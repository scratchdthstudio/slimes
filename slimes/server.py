import json
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

app = FastAPI()

# static 폴더의 정적 파일(HTML, 이미지) 제공
app.mount("/static", StaticFiles(directory="static"), name="static")

# 접속 중인 플레이어 상태 저장 딕셔너리
players = {}
# 연결된 웹소켓 객체 저장 딕셔너리
connections = {}

@app.get("/")
async def get_index():
    return FileResponse("static/index.html")

async def broadcast(message: dict):
    """접속한 모든 클라이언트에게 메시지 전송"""
    data = json.dumps(message)
    for connection in list(connections.values()):
        try:
            await connection.send_text(data)
        except Exception:
            pass

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    player_id = str(uuid.uuid4())
    connections[player_id] = websocket

    try:
        while True:
            raw_data = await websocket.receive_text()
            data = json.loads(raw_data)
            msg_type = data.get("type")

            if msg_type == "join":
                # 플레이어 입장 처리
                players[player_id] = {
                    "id": player_id,
                    "name": data.get("name", "익명 슬라임")[:12],
                    "x": 400,
                    "y": 300,
                    "dir": 0,       # 0: 아래, 1: 위, 2: 왼쪽, 3: 오른쪽
                    "moving": False,
                    "chat": "",
                    "chat_time": 0
                }
                # 본인에게 ID와 현재 접속자 목록 전송
                await websocket.send_text(json.dumps({
                    "type": "init",
                    "id": player_id,
                    "players": players
                }))
                # 다른 플레이어들에게 신규 입장 알림
                await broadcast({
                    "type": "player_joined",
                    "player": players[player_id]
                })

            elif msg_type == "move":
                # 플레이어 위치 및 방향 업데이트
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
                # 채팅 메시지 처리
                if player_id in players:
                    chat_text = data.get("text", "").strip()[:40]
                    if chat_text:
                        players[player_id]["chat"] = chat_text
                        await broadcast({
                            "type": "player_chat",
                            "id": player_id,
                            "text": chat_text
                        })

    except WebSocketDisconnect:
        # 연결 종료 시 플레이어 제거
        if player_id in connections:
            del connections[player_id]
        if player_id in players:
            del players[player_id]
            await broadcast({
                "type": "player_left",
                "id": player_id
            })