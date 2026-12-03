import json
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")

players = {}
connections = {}
foods = {}  # 바닥에 생성된 먹이 목록 {food_id: {id, x, y}}
current_youtube_id = None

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
                    "x": 400,
                    "y": 300,
                    "dir": 0,
                    "moving": False,
                    "digging": False,
                    "boosted": False,
                    "chat": ""
                }
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players,
                    "foods": foods,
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
                    players[player_id]["boosted"] = data.get("boosted", False)
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": data["x"],
                        "y": data["y"],
                        "dir": data["dir"],
                        "moving": data["moving"],
                        "digging": players[player_id]["digging"],
                        "boosted": players[player_id]["boosted"]
                    })

            elif msg_type == "spawn_food":
                # 땅 파기 완료 후 먹이 생성
                food_id = str(uuid.uuid4())
                food_item = {
                    "id": food_id,
                    "x": data["x"],
                    "y": data["y"]
                }
                foods[food_id] = food_item
                await broadcast({
                    "type": "food_spawned",
                    "food": food_item
                })

            elif msg_type == "eat_food":
                # 먹이 섭취 처리 (중복 섭취 방지)
                food_id = data.get("food_id")
                if food_id in foods:
                    eaten_food = foods.pop(food_id)
                    await broadcast({
                        "type": "food_eaten",
                        "food_id": food_id,
                        "player_id": player_id,
                        "x": eaten_food["x"],
                        "y": eaten_food["y"]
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
