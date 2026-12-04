import asyncio
import json
import uuid
import random
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

players = {}
connections = {}
farmlands = {}
trees = {}
# 바닥에 버려진 아이템: {"gx,gy": {"log": 4, "berry": 1, ...}}
dropped_items = {}
# 완공된 건축물: {"gx,gy": {"gx": int, "gy": int, "type": "workbench" | "shop", "w": int, "h": int}}
structures = {}
# 배치된 설계도 & 제작 진행 상태: {"bp_id": {"id": str, "type": "shop", "gx": int, "gy": int, "w": 3, "h": 3, "crafting": bool, "craft_start": float, "craft_duration": float}}
blueprints = {}

current_youtube_id = None
map_seed = random.randint(1, 999999)

game_time = {
    "day": 1,
    "hour": 8.0
}

# 상점 설계도 요구 조건 (설계도 기준 상대 좌표 dx, dy)
SHOP_REQUIREMENTS = [
    {"dx": 0, "dy": 0, "item": "log",   "count": 10},
    {"dx": 2, "dy": 0, "item": "log",   "count": 10},
    {"dx": 0, "dy": 2, "item": "log",   "count": 10},
    {"dx": 2, "dy": 2, "item": "log",   "count": 10},
    {"dx": 1, "dy": 1, "item": "berry", "count": 4},
]

async def broadcast(message: dict):
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass

def process_daily_growth():
    grew_any = False
    for key, tile in farmlands.items():
        if 1 <= tile["stage"] <= 3 and tile["watered"]:
            chance = tile.get("grow_chance", 50)
            if random.randint(1, 100) <= chance:
                tile["stage"] += 1
                tile["grow_chance"] = 50
                tile["watered"] = False
                grew_any = True
            else:
                tile["grow_chance"] = min(100, chance + 10)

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

async def check_blueprint_completion(bp_id: str):
    """설계도 범위 내 아이템이 모두 충족되면 아이템을 소모하고 제작 타이머 시작"""
    bp = blueprints.get(bp_id)
    if not bp or bp["crafting"]:
        return

    if bp["type"] == "shop":
        for req in SHOP_REQUIREMENTS:
            tx = bp["gx"] + req["dx"]
            ty = bp["gy"] + req["dy"]
            tkey = f"{tx},{ty}"
            tile_drops = dropped_items.get(tkey, {})
            if tile_drops.get(req["item"], 0) < req["count"]:
                return  # 아직 조건 미달

        # 모든 재료가 충족됨 -> 해당 위치의 재료 차감
        for req in SHOP_REQUIREMENTS:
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
        bp["craft_duration"] = 5.0  # 5초간 제작 게이지 진행

        await broadcast({
            "type": "blueprint_crafting_started",
            "blueprint": bp,
            "dropped_items": dropped_items
        })

async def world_time_loop():
    while True:
        await asyncio.sleep(0.25)
        now = time.time()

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
        game_time["hour"] += 0.25

        if game_time["hour"] >= 24.0:
            game_time["hour"] -= 24.0
            game_time["day"] += 1

        if prev_hour < 6.0 <= game_time["hour"]:
            grew = process_daily_growth()
            await broadcast({
                "type": "new_day_growth",
                "day": game_time["day"],
                "hour": game_time["hour"],
                "farmlands": farmlands,
                "trees": trees,
                "grew": grew
            })
        else:
            await broadcast({
                "type": "time_sync",
                "day": game_time["day"],
                "hour": game_time["hour"]
            })

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(world_time_loop())
    yield
    task.cancel()

app = FastAPI(lifespan=lifespan)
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
            data = json.loads(raw_data)
            msg_type = data.get("type")

            if msg_type == "join":
                name = data.get("name", "익명 슬라임")[:12]
                players[player_id] = {
                    "id": player_id,
                    "name": name,
                    "x": 800,
                    "y": 600,
                    "dir": 0,
                    "moving": False,
                    "digging": False,
                    "watering": False,
                    "chopping": False,
                    "boosted": False,
                    "held_item": "bucket",
                    "chat": ""
                }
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
                await broadcast({
                    "type": "player_joined",
                    "player": players[player_id]
                })

            elif msg_type == "move":
                if player_id in players:
                    players[player_id]["x"] = data["x"]
                    players[player_id]["y"] = data["y"]
                    players[player_id]["dir"] = data["dir"]
                    players[player_id]["moving"] = data["moving"]
                    players[player_id]["digging"] = data.get("digging", False)
                    players[player_id]["watering"] = data.get("watering", False)
                    players[player_id]["chopping"] = data.get("chopping", False)
                    players[player_id]["boosted"] = data.get("boosted", False)
                    players[player_id]["held_item"] = data.get("held_item", None)
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": data["x"],
                        "y": data["y"],
                        "dir": data["dir"],
                        "moving": data["moving"],
                        "digging": players[player_id]["digging"],
                        "watering": players[player_id]["watering"],
                        "chopping": players[player_id]["chopping"],
                        "boosted": players[player_id]["boosted"],
                        "held_item": players[player_id]["held_item"]
                    })

            elif msg_type == "till_soil":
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
                key = data.get("key")
                if key in farmlands and farmlands[key]["stage"] == 0:
                    farmlands[key]["stage"] = 1
                    farmlands[key]["grow_chance"] = 50
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "plant"
                    })

            elif msg_type == "water_soil":
                key = data.get("key")
                if key in farmlands and 1 <= farmlands[key]["stage"] <= 3 and not farmlands[key]["watered"]:
                    farmlands[key]["watered"] = True
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "water"
                    })

            elif msg_type == "harvest_berry":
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
                if not is_tile_occupied(gx, gy):
                    trees[key] = {
                        "gx": gx,
                        "gy": gy,
                        "stage": 1,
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
                bp_type = data.get("bp_type", "shop")
                gx = int(data["gx"])
                gy = int(data["gy"])
                w, h = (3, 3) if bp_type == "shop" else (1, 1)

                # 범위 내 장애물/건축물/밭 중복 확인
                can_place = True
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

            elif msg_type == "chat":
                if player_id in players:
                    chat_text = data.get("text", "").strip()[:40]
                    if chat_text:
                        players[player_id]["chat"] = chat_text
                        await broadcast({
                            "type": "player_chat",
                            "id": player_id,
                            "text": chat_text
                        })

            elif msg_type == "youtube":
                video_id = data.get("video_id")
                current_youtube_id = video_id
                sender_name = players[player_id]["name"] if player_id in players else "누군가"
                await broadcast({
                    "type": "play_youtube",
                    "video_id": video_id,
                    "sender": sender_name
                })

    except WebSocketDisconnect:
        if player_id in connections:
            del connections[player_id]
        if player_id in players:
            del players[player_id]
            await broadcast({
                "type": "player_left",
                "id": player_id
            })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
