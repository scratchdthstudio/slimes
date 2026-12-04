import json
import uuid
import random
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

players = {}
connections = {}
# 개간된 밭 타일 저장: {"gx,gy": {"gx": int, "gy": int, "has_seed": bool, "watered": bool}}
farmlands = {}
current_youtube_id = None
map_seed = random.randint(1, 999999)

@app.get("/")
async def get_index():
    return FileResponse("static/index.html")

async def broadcast(message: dict):
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass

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
                    "chat": ""
                }
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players,
                    "farmlands": farmlands,
                    "map_seed": map_seed,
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
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": data["x"],
                        "y": data["y"],
                        "dir": data["dir"],
                        "moving": data["moving"],
                        "digging": players[player_id]["digging"],
                        "watering": players[player_id]["watering"]
                    })

            elif msg_type == "till_soil":
                gx = int(data["gx"])
                gy = int(data["gy"])
                key = f"{gx},{gy}"
                if key not in farmlands:
                    farmlands[key] = {
                        "gx": gx,
                        "gy": gy,
                        "has_seed": False,
                        "watered": False
                    }
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "till"
                    })

            elif msg_type == "plant_seed":
                key = data.get("key")
                if key in farmlands and not farmlands[key]["has_seed"]:
                    farmlands[key]["has_seed"] = True
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "plant"
                    })

            elif msg_type == "water_soil":
                key = data.get("key")
                if key in farmlands and farmlands[key]["has_seed"] and not farmlands[key]["watered"]:
                    farmlands[key]["watered"] = True
                    await broadcast({
                        "type": "soil_updated",
                        "key": key,
                        "tile": farmlands[key],
                        "action": "water"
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
