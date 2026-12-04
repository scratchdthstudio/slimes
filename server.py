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
# 개간된 밭 타일: {"gx,gy": {"gx": int, "gy": int, "stage": int, "watered": bool, "grow_chance": int}}
farmlands = {}
# 심어진 나무 타일: {"gx,gy": {"gx": int, "gy": int, "stage": int (1:묘목, 2:중간, 3:대형), "grow_chance": int}}
trees = {}
current_youtube_id = None
map_seed = random.randint(1, 999999)

game_time = {
    "day": 1,
    "hour": 8.0
}

async def broadcast(message: dict):
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass

def process_daily_growth():
    """매일 아침 06:00에 밭 작물과 나무 성장 판정"""
    grew_any = False

    # 1. 밭 작물 성장 판정 (물이 주어져 있어야 성장)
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

async def world_time_loop():
    while True:
        await asyncio.sleep(0.25)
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
                # 밭도 없고 나무도 없는 곳만 개간 가능
                if key not in farmlands and key not in trees:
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
                    bonus_seeds = random.randint(1, 2)
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "harvest",
                        "harvester_id": player_id,
                        "bonus_seeds": bonus_seeds
                    })

            elif msg_type == "plant_tree":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                # 밭이 아니고 나무가 없는 곳에만 묘목 식재
                if key not in farmlands and key not in trees:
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
                    # 중간 나무(stage 2) -> 원목 2개, 대형 나무(stage 3) -> 원목 5개
                    logs_gained = 2 if chopped_tree["stage"] == 2 else 5
                    await broadcast({
                        "type": "tree_updated",
                        "key": key,
                        "tree": chopped_tree,
                        "action": "chop",
                        "chopper_id": player_id,
                        "logs_gained": logs_gained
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
