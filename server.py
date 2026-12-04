import asyncio
import json
import uuid
import random
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

players = {}
connections = {}
# 개간된 밭 타일 저장:
# {"gx,gy": {"gx": int, "gy": int, "stage": int (0:빈밭, 1:씨앗, 2:새싹, 3:덤불, 4:열매덤불), "watered": bool, "grow_chance": int}}
farmlands = {}
current_youtube_id = None
map_seed = random.randint(1, 999999)

# 게임 내 시간 상태 (현실 1초 = 게임 1시간 -> 24초마다 하루 경과)
game_time = {
    "day": 1,
    "hour": 8.0  # 0.0 ~ 24.0 (08:00 아침 시작)
}

async def broadcast(message: dict):
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass

def process_daily_growth():
    """매일 아침 06:00에 모든 밭의 작물 성장 판정"""
    updated_tiles = {}
    for key, tile in farmlands.items():
        # 씨앗(1), 새싹(2), 덤불(3) 상태이고 물이 주어져 있을 때만 성장 판정
        if 1 <= tile["stage"] <= 3 and tile["watered"]:
            chance = tile.get("grow_chance", 50)
            roll = random.randint(1, 100)
            if roll <= chance:
                # 성장 성공 -> 다음 단계로 이동 & 확률 50%로 초기화 & 수분 소모
                tile["stage"] += 1
                tile["grow_chance"] = 50
                tile["watered"] = False
            else:
                # 성장 실패 -> 다음 날 성장 확률 +10% 증가 (최대 100%)
                tile["grow_chance"] = min(100, chance + 10)
            updated_tiles[key] = tile
    return updated_tiles

async def world_time_loop():
    """백그라운드에서 게임 시간 진행 및 일일 성장 처리"""
    while True:
        await asyncio.sleep(0.25)  # 0.25초마다 게임 시간 15분(0.25시간) 경과 -> 24초 = 1일
        prev_hour = game_time["hour"]
        game_time["hour"] += 0.25

        # 날짜 변경 (24:00 -> 00:00)
        if game_time["hour"] >= 24.0:
            game_time["hour"] -= 24.0
            game_time["day"] += 1

        # 매일 아침 06:00가 되는 순간 성장 판정 실행
        if prev_hour < 6.0 <= game_time["hour"]:
            updated_tiles = process_daily_growth()
            await broadcast({
                "type": "new_day_growth",
                "day": game_time["day"],
                "hour": game_time["hour"],
                "farmlands": farmlands,
                "grew": len(updated_tiles) > 0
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
                    "boosted": False,
                    "chat": ""
                }
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players,
                    "farmlands": farmlands,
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
                    players[player_id]["boosted"] = data.get("boosted", False)
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": data["x"],
                        "y": data["y"],
                        "dir": data["dir"],
                        "moving": data["moving"],
                        "digging": players[player_id]["digging"],
                        "watering": players[player_id]["watering"],
                        "boosted": players[player_id]["boosted"]
                    })

            elif msg_type == "till_soil":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                if key not in farmlands:
                    farmlands[key] = {
                        "gx": gx,
                        "gy": gy,
                        "stage": 0,        # 0: 빈 밭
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
                    farmlands[key]["stage"] = 1  # 1: 씨앗 심음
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
                    # 열매 수확 후 3단계(작은 덤불)로 돌아감
                    farmlands[key]["stage"] = 3
                    farmlands[key]["watered"] = False
                    farmlands[key]["grow_chance"] = 50
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "harvest",
                        "harvester_id": player_id
                    })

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
