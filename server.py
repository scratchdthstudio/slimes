import asyncio
import json
import uuid
import random
import time
import math
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

players = {}
connections = {}
# 개간된 밭 타일: {"gx,gy": {"gx": int, "gy": int, "stage": int, "watered": bool, "grow_chance": int}}
farmlands = {}
# 심어진 나무 타일: {"gx,gy": {"gx": int, "gy": int, "stage": int (1:묘목, 2:중간, 3:대형), "grow_chance": int}}
trees = {}
# 바닥에 버려진 아이템: {"gx,gy": {"log": 4, "berry": 1, ...}}
dropped_items = {}
# 완공된 건축물: {"gx,gy": {"gx": int, "gy": int, "type": "workbench" | "shop", "w": int, "h": int}}
structures = {}
# 배치된 설계도와 제작 진행 상태
blueprints = {}

current_youtube_id = None
map_seed = random.randint(1, 999999)

# 게임 시간 (day: 일차, hour: 0~24)
game_time = {
    "day": 1,
    "hour": 8.0
}
TICK_SECONDS = 0.25       # 월드 루프 주기(초)
HOURS_PER_TICK = 0.025    # 한 틱마다 흐르는 게임 시간(시), 하루 약 4분
TIME_SYNC_EVERY = 8       # 몇 틱마다 시간 동기화를 보낼지
GROWTH_INTERVAL_SECONDS = 24
WORLD_WIDTH = 1600
WORLD_HEIGHT = 1200
PLAYER_COLLISION_DISTANCE = 30

# 설계도 요구 조건 (설계도 기준 상대 좌표 dx, dy)
SHOP_REQUIREMENTS = [
    {"dx": 0, "dy": 0, "item": "log",   "count": 10},
    {"dx": 2, "dy": 0, "item": "log",   "count": 10},
    {"dx": 0, "dy": 2, "item": "log",   "count": 10},
    {"dx": 2, "dy": 2, "item": "log",   "count": 10},
    {"dx": 1, "dy": 1, "item": "berry", "count": 4},
]
MINE_REQUIREMENTS = [
    {"dx": 0, "dy": 0, "item": "berry", "count": 4},
    {"dx": 1, "dy": 0, "item": "berry", "count": 4},
    {"dx": 0, "dy": 1, "item": "log",   "count": 30},
    {"dx": 1, "dy": 1, "item": "log",   "count": 30},
]


async def broadcast(message: dict):
    """접속한 모든 클라이언트에게 메시지 전송"""
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass


def process_growth_tick():
    """낮 시간대의 성장 판정"""
    grew_any = False

    # 1. 밭 작물 성장 판정 (물이 주어져 있어야 성장)
    for key, tile in farmlands.items():
        if 1 <= tile["stage"] <= 3 and tile["watered"]:
            chance = tile.get("grow_chance", 50)
            if random.randint(1, 100) <= chance:
                tile["stage"] += 1
                tile["grow_chance"] = 50
                grew_any = True
            else:
                tile["grow_chance"] = min(100, chance + 10)
        # 성장 판정 후 물은 마름
        tile["watered"] = False

    # 2. 나무 성장 판정 (묘목 1 -> 중간 2 -> 대형 3)
    for key, tree in trees.items():
        if 1 <= tree["stage"] <= 2:
            chance = tree.get("grow_chance", 50)
            if random.randint(1, 100) <= chance:
                tree["stage"] += 1
                tree["grow_chance"] = 50
                grew_any = True
            else:
                tree["grow_chance"] = min(100, chance + 10)

    return grew_any


def is_tile_occupied(gx: int, gy: int) -> bool:
    key = f"{gx},{gy}"
    if key in farmlands or key in trees:
        return True
    for s in structures.values():
        if s["gx"] <= gx < s["gx"] + s["w"] and s["gy"] <= gy < s["gy"] + s["h"]:
            return True
    for bp in blueprints.values():
        if bp["gx"] <= gx < bp["gx"] + bp["w"] and bp["gy"] <= gy < bp["gy"] + bp["h"]:
            return True
    return False


def is_player_position_free(x: float, y: float, exclude_id: str = None) -> bool:
    for other_id, player in players.items():
        if other_id == exclude_id:
            continue
        if math.hypot(x - player["x"], y - player["y"]) < PLAYER_COLLISION_DISTANCE:
            return False
    return True


def find_spawn_position():
    candidates = [(400, 300)]
    candidates.extend(
        (x, y)
        for y in range(40, WORLD_HEIGHT - 20, 40)
        for x in range(40, WORLD_WIDTH - 20, 40)
        if (x, y) != (400, 300)
    )
    candidates.sort(key=lambda point: (point[0] - 400) ** 2 + (point[1] - 300) ** 2)
    for x, y in candidates:
        if is_player_position_free(x, y):
            return x, y
    return 400, 300


async def check_blueprint_completion(bp_id: str):
    """설계도 범위 내 아이템이 모두 충족되면 아이템을 소모하고 제작 타이머 시작"""
    bp = blueprints.get(bp_id)
    if not bp or bp["crafting"]:
        return

    requirements = SHOP_REQUIREMENTS if bp["type"] == "shop" else MINE_REQUIREMENTS
    for req in requirements:
        tx = bp["gx"] + req["dx"]
        ty = bp["gy"] + req["dy"]
        tile_drops = dropped_items.get(f"{tx},{ty}", {})
        if tile_drops.get(req["item"], 0) < req["count"]:
            return

    for req in requirements:
        tx = bp["gx"] + req["dx"]
        ty = bp["gy"] + req["dy"]
        tkey = f"{tx},{ty}"
        dropped_items[tkey][req["item"]] -= req["count"]
        if dropped_items[tkey][req["item"]] <= 0:
            del dropped_items[tkey][req["item"]]
        if not dropped_items[tkey]:
            del dropped_items[tkey]

    bp["crafting"] = True
    bp["craft_start"] = time.time()
    bp["craft_duration"] = 5.0

    await broadcast({
        "type": "blueprint_crafting_started",
        "blueprint": bp,
        "dropped_items": dropped_items
    })


async def world_time_loop():
    tick = 0
    growth_elapsed = 0.0
    last_loop_time = time.monotonic()
    while True:
        await asyncio.sleep(TICK_SECONDS)
        try:
            now = time.time()
            monotonic_now = time.monotonic()
            elapsed = monotonic_now - last_loop_time
            last_loop_time = monotonic_now

            # 1. 제작 중인 설계도 게이지 완료 체크
            completed_bps = []
            for bp_id, bp in list(blueprints.items()):
                if bp["crafting"] and (now - bp["craft_start"] >= bp["craft_duration"]):
                    completed_bps.append(bp_id)

            for bp_id in completed_bps:
                bp = blueprints.pop(bp_id)
                s_key = f"{bp['gx']},{bp['gy']}"
                structures[s_key] = {
                    "gx": bp["gx"],
                    "gy": bp["gy"],
                    "type": bp["type"],
                    "w": bp["w"],
                    "h": bp["h"]
                }
                await broadcast({
                    "type": "structure_built",
                    "bp_id": bp_id,
                    "key": s_key,
                    "structure": structures[s_key]
                })

            # 2. 게임 시간 경과
            prev_hour = game_time["hour"]
            game_time["hour"] += HOURS_PER_TICK
            if game_time["hour"] >= 24.0:
                game_time["hour"] -= 24.0
                game_time["day"] += 1

            # 실제 경과 시간으로 낮에만 누적해 24초마다 성장 판정을 한다.
            if 5.0 <= game_time["hour"] < 20.0:
                growth_elapsed += elapsed
                if growth_elapsed >= GROWTH_INTERVAL_SECONDS:
                    growth_elapsed -= GROWTH_INTERVAL_SECONDS
                    process_growth_tick()
                    await broadcast({
                        "type": "growth_tick",
                        "farmlands": farmlands,
                        "trees": trees
                    })

            # 아침의 생존 상태 갱신과 주기적 시간 동기화
            if prev_hour < 6.0 <= game_time["hour"]:
                await broadcast({
                    "type": "new_day_growth",
                    "day": game_time["day"],
                    "hour": game_time["hour"],
                    "farmlands": farmlands,
                    "trees": trees
                })
            else:
                tick += 1
                if tick % TIME_SYNC_EVERY == 0:
                    await broadcast({
                        "type": "time_sync",
                        "day": game_time["day"],
                        "hour": game_time["hour"]
                    })
        except Exception as e:  # 루프가 죽지 않도록 보호
            print("world_time_loop error:", repr(e))


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(world_time_loop())
    yield
    task.cancel()


app = FastAPI(lifespan=lifespan)

# static 폴더의 정적 파일(HTML, CSS, JS 모듈, 이미지) 제공
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def get_index():
    return FileResponse("static/index.html")


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global current_youtube_id
    await websocket.accept()
    player_id = str(uuid.uuid4())
    connections[player_id] = websocket

    try:
        while True:
            raw_data = await websocket.receive_text()
            try:
                data = json.loads(raw_data)
            except json.JSONDecodeError:
                continue
            msg_type = data.get("type")

            if msg_type == "join":
                # 플레이어 입장 처리
                spawn_x, spawn_y = find_spawn_position()
                players[player_id] = {
                    "id": player_id,
                    "name": str(data.get("name", "익명 슬라임"))[:12],
                    "x": spawn_x,
                    "y": spawn_y,
                    "dir": 0,       # 0: 아래, 1: 위, 2: 왼쪽, 3: 오른쪽
                    "moving": False,
                    "chat": "",
                    "chat_time": 0
                }
                # 본인에게 ID와 현재 월드 상태 전송
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players,
                    "farmlands": farmlands,
                    "trees": trees,
                    "dropped_items": dropped_items,
                    "structures": structures,
                    "blueprints": blueprints,
                    "map_seed": map_seed,
                    "game_time": game_time,
                    "youtube_id": current_youtube_id
                }))
                # 다른 플레이어들에게 신규 입장 알림
                await broadcast({
                    "type": "player_joined",
                    "player": players[player_id]
                })

            elif msg_type == "move":
                # 플레이어 위치 및 상태 업데이트
                if player_id in players:
                    p = players[player_id]
                    try:
                        x = float(data["x"])
                        y = float(data["y"])
                    except (KeyError, TypeError, ValueError):
                        continue
                    if not math.isfinite(x) or not math.isfinite(y):
                        continue
                    x = max(25, min(WORLD_WIDTH - 25, x))
                    y = max(30, min(WORLD_HEIGHT - 25, y))
                    corrected = not is_player_position_free(x, y, player_id)
                    if corrected:
                        x, y = p["x"], p["y"]
                    p["x"] = x
                    p["y"] = y
                    p["dir"] = data.get("dir", p["dir"])
                    p["moving"] = bool(data.get("moving", False))
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": x,
                        "y": y,
                        "dir": p["dir"],
                        "moving": p["moving"],
                        "corrected": corrected,
                        "digging": data.get("digging", False),
                        "watering": data.get("watering", False),
                        "chopping": data.get("chopping", False),
                        "boosted": data.get("boosted", False),
                        "held_item": data.get("held_item")
                    })

            elif msg_type == "till_soil":
                # 밭 개간
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                if not is_tile_occupied(gx, gy):
                    farmlands[key] = {
                        "gx": gx,
                        "gy": gy,
                        "stage": 0,
                        "watered": False,
                        "grow_chance": 50
                    }
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "till"
                    })

            elif msg_type == "plant_seed":
                # 씨앗 심기 (빈 밭 stage 0 -> 1)
                key = data.get("key")
                if key in farmlands and farmlands[key]["stage"] == 0:
                    farmlands[key]["stage"] = 1
                    farmlands[key]["watered"] = False
                    farmlands[key]["grow_chance"] = 50
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "plant"
                    })

            elif msg_type == "water_soil":
                # 물주기 (성장 중인 작물 stage 1~3)
                key = data.get("key")
                if key in farmlands:
                    tile = farmlands[key]
                    if 1 <= tile["stage"] <= 3 and not tile["watered"]:
                        tile["watered"] = True
                        await broadcast({
                            "type": "soil_updated",
                            "key": key,
                            "tile": tile,
                            "action": "water"
                        })

            elif msg_type == "harvest_berry":
                # 열매 수확 (stage 4 -> 3 으로 되돌아가 다시 자람)
                key = data.get("key")
                if key in farmlands and farmlands[key]["stage"] == 4:
                    farmlands[key]["stage"] = 3
                    farmlands[key]["watered"] = False
                    farmlands[key]["grow_chance"] = 50
                    berries_gained = random.randint(2, 3)
                    bonus_seeds = random.randint(1, 2)
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "harvest",
                        "harvester_id": player_id,
                        "berries_gained": berries_gained,
                        "bonus_seeds": bonus_seeds
                    })

            elif msg_type == "plant_tree":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                # 밭/나무/건축물/설계도가 없는 곳에만 묘목 식재
                if not is_tile_occupied(gx, gy):
                    trees[key] = {
                        "gx": gx,
                        "gy": gy,
                        "stage": 1,  # 1: 묘목, 2: 중간 나무, 3: 대형 나무
                        "grow_chance": 50
                    }
                    await broadcast({
                        "type": "tree_updated",
                        "key": key,
                        "tree": trees[key],
                        "action": "plant"
                    })

            elif msg_type == "chop_tree":
                key = data.get("key")
                if key in trees and trees[key]["stage"] >= 2:
                    chopped_tree = trees.pop(key)
                    if chopped_tree["stage"] == 2:
                        # 중간 나무: 원목 2개, 50% 확률로 묘목 1개
                        logs_gained = 2
                        saplings_gained = 1 if random.random() < 0.5 else 0
                    else:
                        # 대형 나무: 원목 5개, 묘목 1개 확정 + 50% 확률로 1개 추가
                        logs_gained = 5
                        saplings_gained = 1 + (1 if random.random() < 0.5 else 0)

                    await broadcast({
                        "type": "tree_updated",
                        "key": key,
                        "tree": chopped_tree,
                        "action": "chop",
                        "chopper_id": player_id,
                        "logs_gained": logs_gained,
                        "saplings_gained": saplings_gained
                    })

            elif msg_type == "mine_stone":
                key = data.get("key")
                structure = structures.get(key)
                player = players.get(player_id)
                if structure and structure["type"] == "mine" and player:
                    gx = int(player["x"] // 40)
                    gy = int((player["y"] + 10) // 40)
                    if (structure["gx"] <= gx < structure["gx"] + structure["w"] and
                            structure["gy"] <= gy < structure["gy"] + structure["h"]):
                        await broadcast({
                            "type": "stone_mined",
                            "miner_id": player_id,
                            "amount": 1
                        })

            # 아이템 바닥에 버리기
            elif msg_type == "drop_item":
                gx = int(data["gx"])
                gy = int(data["gy"])
                item_id = data.get("item_id")
                amount = int(data.get("amount", 1))
                key = f"{gx},{gy}"
                if item_id and amount > 0:
                    if key not in dropped_items:
                        dropped_items[key] = {}
                    dropped_items[key][item_id] = dropped_items[key].get(item_id, 0) + amount
                    await broadcast({
                        "type": "drops_updated",
                        "key": key,
                        "drops": dropped_items.get(key, {})
                    })
                    # 해당 위치에 설치된 설계도가 있다면 재료 충족 여부 검사
                    for bp_id, bp in list(blueprints.items()):
                        if bp["gx"] <= gx < bp["gx"] + bp["w"] and bp["gy"] <= gy < bp["gy"] + bp["h"]:
                            await check_blueprint_completion(bp_id)

            # 바닥 아이템 줍기
            elif msg_type == "pickup_items":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                if key in dropped_items and dropped_items[key]:
                    picked = dropped_items.pop(key)
                    await broadcast({
                        "type": "drops_picked",
                        "key": key,
                        "picker_id": player_id,
                        "items": picked
                    })

            # 제작대 건설 (한 칸에 원목 4개 버린 상태에서 상호작용)
            elif msg_type == "build_workbench":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                tile_drops = dropped_items.get(key, {})
                if not is_tile_occupied(gx, gy) and tile_drops.get("log", 0) >= 4:
                    tile_drops["log"] -= 4
                    if tile_drops["log"] <= 0:
                        del tile_drops["log"]
                    if not tile_drops:
                        del dropped_items[key]

                    structures[key] = {
                        "gx": gx,
                        "gy": gy,
                        "type": "workbench",
                        "w": 1,
                        "h": 1
                    }
                    await broadcast({
                        "type": "workbench_built",
                        "key": key,
                        "structure": structures[key],
                        "drops": dropped_items.get(key, {})
                    })

            # 설계도 배치
            elif msg_type == "place_blueprint":
                bp_type = data.get("bp_type")
                if bp_type not in ("shop", "mine"):
                    continue
                gx = int(data["gx"])
                gy = int(data["gy"])
                w, h = (3, 3) if bp_type == "shop" else (2, 2)

                # 범위 내 장애물/건축물/밭 중복 확인
                can_place = gx >= 0 and gy >= 0 and gx + w <= 40 and gy + h <= 30
                for dy in range(h):
                    for dx in range(w):
                        if is_tile_occupied(gx + dx, gy + dy):
                            can_place = False
                            break
                    if not can_place:
                        break

                if can_place:
                    bp_id = str(uuid.uuid4())[:8]
                    blueprints[bp_id] = {
                        "id": bp_id,
                        "type": bp_type,
                        "placer_id": player_id,
                        "gx": gx,
                        "gy": gy,
                        "w": w,
                        "h": h,
                        "crafting": False,
                        "craft_start": 0.0,
                        "craft_duration": 5.0
                    }
                    await broadcast({
                        "type": "blueprint_placed",
                        "blueprint": blueprints[bp_id]
                    })
                    # 이미 바닥에 아이템이 놓여있던 경우 즉시 체크
                    await check_blueprint_completion(bp_id)
                else:
                    await websocket.send_json({
                        "type": "blueprint_placement_failed",
                        "bp_type": bp_type
                    })

            elif msg_type == "chat":
                # 채팅 메시지 처리
                if player_id in players:
                    chat_text = str(data.get("text", "")).strip()[:40]
                    if chat_text:
                        players[player_id]["chat"] = chat_text
                        await broadcast({
                            "type": "player_chat",
                            "id": player_id,
                            "text": chat_text
                        })

            elif msg_type == "youtube":
                # 유튜브 주크박스: 모두에게 같은 영상 재생/정지
                video_id = data.get("video_id")
                current_youtube_id = video_id if video_id else None
                sender = players.get(player_id, {}).get("name", "익명")
                await broadcast({
                    "type": "play_youtube",
                    "video_id": current_youtube_id,
                    "sender": sender
                })

    except WebSocketDisconnect:
        pass
    finally:
        # 연결 종료 시 플레이어 제거
        connections.pop(player_id, None)
        if players.pop(player_id, None) is not None:
            await broadcast({
                "type": "player_left",
                "id": player_id
            })
