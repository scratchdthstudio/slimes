import json
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

# static 폴더 정적 파일 서빙
app.mount("/static", StaticFiles(directory="static"), name="static")

players = {}
connections = {}
current_youtube_id = None  # 현재 방에서 재생 중인 유튜브 영상 ID

@app.get("/")
async def get_index():
    return FileResponse("static/index.html")

async def broadcast(message: dict):
    """접속한 모든 클라이언트에게 메시지 브로드캐스트"""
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
                    "dir": 0,       # 0: 아래, 1: 위, 2: 왼쪽, 3: 오른쪽
                    "moving": False,
                    "chat": ""
                }
                # 본인에게 ID, 접속자 목록, 현재 재생 중인 유튜브 정보 전송
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players,
                    "youtube_id": current_youtube_id
                }))
                # 다른 유저들에게 신규 입장 알림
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
                    await broadcast({
                        "type": "player_moved",
                        "id": player_id,
                        "x": data["x"],
                        "y": data["y"],
                        "dir": data["dir"],
                        "moving": data["moving"]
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
