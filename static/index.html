<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <title>슬라임 멀티플레이 광장</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Malgun Gothic', sans-serif; }
        body {
            background-color: #1e272e;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            overflow: hidden;
        }
        #game-container {
            position: relative;
            width: 800px;
            height: 600px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            border-radius: 8px;
            overflow: hidden;
        }
        canvas {
            display: block;
            background-color: #78b159;
            image-rendering: pixelated;
        }

        /* 입장 닉네임 모달 */
        #login-overlay {
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.75);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 20;
            color: white;
        }
        #login-box {
            background: #2f3640;
            padding: 30px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 4px 15px rgba(0,0,0,0.4);
        }
        #login-box h2 { margin-bottom: 15px; color: #a3cb38; }
        #nickname-input {
            padding: 10px;
            font-size: 16px;
            border: none;
            border-radius: 6px;
            width: 220px;
            margin-bottom: 15px;
            text-align: center;
        }
        #join-btn {
            padding: 10px 24px;
            font-size: 16px;
            background: #4cd137;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
        }
        #join-btn:hover { background: #44bd32; }

        /* 상단 유튜브 주크박스 UI */
        #youtube-panel {
            position: absolute;
            top: 12px;
            right: 12px;
            background: rgba(30, 39, 46, 0.85);
            padding: 8px 12px;
            border-radius: 8px;
            border: 1px solid rgba(255, 255, 255, 0.2);
            z-index: 10;
            display: flex;
            flex-direction: column;
            gap: 6px;
            width: 260px;
            color: white;
        }
        #yt-controls {
            display: flex;
            gap: 4px;
        }
        #yt-url-input {
            flex: 1;
            padding: 5px 8px;
            border-radius: 4px;
            border: none;
            font-size: 12px;
            outline: none;
        }
        #yt-play-btn, #yt-stop-btn {
            padding: 5px 8px;
            border: none;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
            color: white;
        }
        #yt-play-btn { background: #e84118; }
        #yt-play-btn:hover { background: #c23616; }
        #yt-stop-btn { background: #718093; }
        #yt-stop-btn:hover { background: #576574; }
        #yt-status {
            font-size: 11px;
            color: #dcdde1;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        #yt-player-wrapper {
            width: 100%;
            height: 130px;
            border-radius: 4px;
            overflow: hidden;
            display: none;
            background: #000;
        }

        /* 상단 좌측 사운드 토글 */
        #sound-toggle {
            position: absolute;
            top: 12px;
            left: 12px;
            background: rgba(30, 39, 46, 0.85);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.2);
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            cursor: pointer;
            z-index: 10;
        }

        /* 하단 채팅창 */
        #chat-bar {
            position: absolute;
            bottom: 15px;
            left: 50%;
            transform: translateX(-50%);
            width: 500px;
            display: flex;
            gap: 8px;
            z-index: 10;
        }
        #chat-input {
            flex: 1;
            padding: 10px 14px;
            border-radius: 20px;
            border: 2px solid rgba(255,255,255,0.6);
            background: rgba(0, 0, 0, 0.65);
            color: white;
            font-size: 14px;
            outline: none;
        }
        #chat-input::placeholder { color: #ccc; }
        #chat-input:focus { border-color: #a3cb38; background: rgba(0, 0, 0, 0.85); }
    </style>
</head>
<body>

<div id="game-container">
    <canvas id="gameCanvas" width="800" height="600"></canvas>

    <!-- 효과음 ON/OFF 버튼 -->
    <button id="sound-toggle" style="display: none;">🔊 효과음 켜짐</button>

    <!-- 유튜브 주크박스 패널 -->
    <div id="youtube-panel" style="display: none;">
        <div id="yt-controls">
            <input type="text" id="yt-url-input" placeholder="유튜브 링크 붙여넣기...">
            <button id="yt-play-btn">재생</button>
            <button id="yt-stop-btn">끄기</button>
        </div>
        <div id="yt-status">🎵 재생 중인 노래가 없습니다</div>
        <div id="yt-player-wrapper">
            <iframe id="yt-iframe" width="100%" height="100%" src="" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
        </div>
    </div>

    <!-- 입장 화면 -->
    <div id="login-overlay">
        <div id="login-box">
            <h2>슬라임 월드 입장</h2>
            <input type="text" id="nickname-input" placeholder="이름을 입력하세요 (최대 12자)" maxlength="12" autofocus>
            <br>
            <button id="join-btn">입장하기</button>
        </div>
    </div>

    <!-- 하단 채팅창 -->
    <div id="chat-bar" style="display: none;">
        <input type="text" id="chat-input" placeholder="Enter를 눌러 채팅 입력... (이동: 방향키 또는 WASD)" maxlength="40">
    </div>
</div>

<script>
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    const slimeImg = new Image();
    slimeImg.src = "/static/Sprite-0003-Sheet.png";

    let ws = null;
    let myId = null;
    let players = {};
    const keys = {};

    // ==========================================
    // 1. Web Audio API 신디사이저 효과음 시스템
    // ==========================================
    let audioCtx = null;
    let soundEnabled = true;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === "suspended") {
            audioCtx.resume();
        }
    }

    // 슬라임 통통 튀는 소리
    function playBounceSound() {
        if (!soundEnabled || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(140, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.09);

        gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.09);
    }

    // 채팅 말풍선 팝업 소리
    function playChatSound() {
        if (!soundEnabled || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(780, audioCtx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    }

    // 입장 환영 멜로디
    function playJoinSound() {
        if (!soundEnabled || !audioCtx) return;
        const notes = [440, 554.37, 659.25];
        notes.forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = "sine";
            const startTime = audioCtx.currentTime + idx * 0.07;
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(0.1, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(startTime);
            osc.stop(startTime + 0.18);
        });
    }

    const soundToggleBtn = document.getElementById("sound-toggle");
    soundToggleBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundToggleBtn.textContent = soundEnabled ? "🔊 효과음 켜짐" : "🔇 효과음 꺼짐";
    });

    // ==========================================
    // 2. 이동 파티클 시스템
    // ==========================================
    const particles = [];

    function spawnMoveParticles(x, y) {
        const colors = ["#dcedc8", "#ffffff", "#aed581", "#f1f8e9"];
        for (let i = 0; i < 4; i++) {
            particles.push({
                x: x + (Math.random() - 0.5) * 16,
                y: y + 14 + (Math.random() - 0.5) * 6,
                vx: (Math.random() - 0.5) * 2.2,
                vy: -Math.random() * 1.5 - 0.4,
                size: Math.random() * 4 + 2.5,
                alpha: 1.0,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    function updateAndDrawParticles() {
        for (let i = particles.length - 1; i >= 0; i--) {
            const pt = particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.alpha -= 0.035;
            pt.size *= 0.96;

            if (pt.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.save();
            ctx.globalAlpha = pt.alpha;
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // ==========================================
    // 3. 유튜브 주크박스 제어
    // ==========================================
    const ytUrlInput = document.getElementById("yt-url-input");
    const ytPlayBtn = document.getElementById("yt-play-btn");
    const ytStopBtn = document.getElementById("yt-stop-btn");
    const ytStatus = document.getElementById("yt-status");
    const ytWrapper = document.getElementById("yt-player-wrapper");
    const ytIframe = document.getElementById("yt-iframe");

    // 다양한 형태의 유튜브 URL에서 11자리 Video ID 추출
    function extractYoutubeId(url) {
        const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(regExp);
        return match ? match[1] : null;
    }

    function setYoutubeVideo(videoId, senderName = null) {
        if (videoId) {
            ytWrapper.style.display = "block";
            ytIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}`;
            ytStatus.textContent = senderName
                ? `🎵 ${senderName}님이 노래를 틀었습니다`
                : `🎵 현재 방 배경음악 재생 중`;
        } else {
            ytWrapper.style.display = "none";
            ytIframe.src = "";
            ytStatus.textContent = "🎵 재생 중인 노래가 없습니다";
        }
    }

    ytPlayBtn.addEventListener("click", () => {
        const url = ytUrlInput.value.trim();
        const videoId = extractYoutubeId(url);
        if (!videoId) {
            alert("올바른 유튜브 링크를 입력해주세요!");
            return;
        }
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "youtube", video_id: videoId }));
            ytUrlInput.value = "";
        }
    });

    ytStopBtn.addEventListener("click", () => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "youtube", video_id: null }));
        }
    });

    // ==========================================
    // 4. 게임 초기화 및 웹소켓 통신
    // ==========================================
    const grassBlades = [];
    for (let i = 0; i < 120; i++) {
        grassBlades.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            type: Math.random() > 0.3 ? "grass" : "flower"
        });
    }

    const loginOverlay = document.getElementById("login-overlay");
    const nicknameInput = document.getElementById("nickname-input");
    const joinBtn = document.getElementById("join-btn");
    const chatBar = document.getElementById("chat-bar");
    const chatInput = document.getElementById("chat-input");
    const youtubePanel = document.getElementById("youtube-panel");

    function joinGame() {
        initAudio(); // 사용자 클릭 시점에 오디오 컨텍스트 활성화
        const name = nicknameInput.value.trim() || "슬라임";
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

        ws.onopen = () => {
            ws.send(JSON.stringify({ type: "join", name: name }));
            loginOverlay.style.display = "none";
            chatBar.style.display = "flex";
            youtubePanel.style.display = "flex";
            soundToggleBtn.style.display = "block";
            playJoinSound();
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

            if (data.type === "init") {
                myId = data.id;
                players = data.players;
                if (data.youtube_id) {
                    setYoutubeVideo(data.youtube_id);
                }
            } else if (data.type === "player_joined") {
                players[data.player.id] = data.player;
                if (data.player.id !== myId) playJoinSound();
            } else if (data.type === "player_moved") {
                if (players[data.id] && data.id !== myId) {
                    players[data.id].x = data.x;
                    players[data.id].y = data.y;
                    players[data.id].dir = data.dir;
                    players[data.id].moving = data.moving;
                }
            } else if (data.type === "player_chat") {
                if (players[data.id]) {
                    players[data.id].chat = data.text;
                    players[data.id].chatExpire = Date.now() + 4000;
                    playChatSound();
                }
            } else if (data.type === "play_youtube") {
                setYoutubeVideo(data.video_id, data.sender);
            } else if (data.type === "player_left") {
                delete players[data.id];
            }
        };
    }

    joinBtn.addEventListener("click", joinGame);
    nicknameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") joinGame();
    });

    // 키보드 입력 처리 (채팅창이나 유튜브 입력창 포커스 시 이동 방지)
    window.addEventListener("keydown", (e) => {
        if (document.activeElement === chatInput) {
            if (e.key === "Enter") {
                const text = chatInput.value.trim();
                if (text && ws && ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({ type: "chat", text: text }));
                }
                chatInput.value = "";
                chatInput.blur();
            }
            return;
        }

        if (document.activeElement === ytUrlInput) {
            if (e.key === "Enter") {
                ytPlayBtn.click();
                ytUrlInput.blur();
            }
            return;
        }

        if (e.key === "Enter" && loginOverlay.style.display === "none") {
            chatInput.focus();
            e.preventDefault();
            return;
        }

        keys[e.key.toLowerCase()] = true;
    });

    window.addEventListener("keyup", (e) => {
        keys[e.key.toLowerCase()] = false;
    });

    // 게임 상태 업데이트
    let lastSent = 0;
    function update() {
        if (!myId || !players[myId]) return;

        const me = players[myId];
        const speed = 3.2;
        let dx = 0;
        let dy = 0;

        if (keys["arrowdown"] || keys["s"]) { dy += 1; me.dir = 0; }
        if (keys["arrowup"] || keys["w"]) { dy -= 1; me.dir = 1; }
        if (keys["arrowleft"] || keys["a"]) { dx -= 1; me.dir = 2; }
        if (keys["arrowright"] || keys["d"]) { dx += 1; me.dir = 3; }

        const isMoving = (dx !== 0 || dy !== 0);

        if (isMoving) {
            const length = Math.hypot(dx, dy);
            me.x += (dx / length) * speed;
            me.y += (dy / length) * speed;

            me.x = Math.max(30, Math.min(canvas.width - 30, me.x));
            me.y = Math.max(40, Math.min(canvas.height - 30, me.y));
        }

        const now = Date.now();
        if ((isMoving || me.moving !== isMoving) && now - lastSent > 33) {
            me.moving = isMoving;
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                    type: "move",
                    x: me.x,
                    y: me.y,
                    dir: me.dir,
                    moving: me.moving
                }));
            }
            lastSent = now;
        }
    }

    function drawBackground() {
        ctx.fillStyle = "#78b159";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (const item of grassBlades) {
            if (item.type === "grass") {
                ctx.fillStyle = "#5c913b";
                ctx.fillRect(item.x, item.y, 4, 8);
                ctx.fillRect(item.x + 5, item.y + 3, 4, 6);
            } else {
                ctx.fillStyle = "#fff200";
                ctx.fillRect(item.x, item.y, 5, 5);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(item.x - 2, item.y, 2, 5);
                ctx.fillRect(item.x + 5, item.y, 2, 5);
            }
        }
    }

    function drawPlayers() {
        if (!slimeImg.complete || slimeImg.naturalWidth === 0) return;

        const frameCount = 5;
        const frameW = slimeImg.naturalWidth / frameCount;
        const frameH = slimeImg.naturalHeight;
        const drawScale = 2.2;
        const drawW = frameW * drawScale;
        const drawH = frameH * drawScale;

        const sortedPlayers = Object.values(players).sort((a, b) => a.y - b.y);
        const now = Date.now();

        for (const p of sortedPlayers) {
            // 1. 그림자
            ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + drawH * 0.35, drawW * 0.38, drawH * 0.15, 0, 0, Math.PI * 2);
            ctx.fill();

            // 2. 애니메이션 및 바운스 스텝 감지 (파티클 & 효과음 트리거)
            const animStep = Math.floor(now / 150) % 2;
            let frameIndex = p.dir || 0;

            if (p.moving) {
                if (animStep === 1) {
                    frameIndex = 4; // 찌그러진 프레임
                }
                // 스텝이 바뀔 때마다(땅을 박찰 때마다) 파티클 생성 및 효과음 재생
                if (p.lastAnimStep !== animStep) {
                    p.lastAnimStep = animStep;
                    if (animStep === 0) {
                        spawnMoveParticles(p.x, p.y);
                        if (p.id === myId) {
                            playBounceSound();
                        }
                    }
                }
            } else {
                p.lastAnimStep = -1;
            }

            ctx.drawImage(
                slimeImg,
                frameIndex * frameW, 0, frameW, frameH,
                p.x - drawW / 2, p.y - drawH / 2, drawW, drawH
            );

            // 3. 이름표
            ctx.font = "bold 13px 'Malgun Gothic', sans-serif";
            ctx.textAlign = "center";
            const nameY = p.y - drawH / 2 - 8;

            const nameWidth = ctx.measureText(p.name).width + 10;
            ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
            ctx.fillRect(p.x - nameWidth / 2, nameY - 13, nameWidth, 17);

            ctx.fillStyle = (p.id === myId) ? "#a3cb38" : "#ffffff";
            ctx.fillText(p.name, p.x, nameY);

            // 4. 채팅 말풍선
            if (p.chat && p.chatExpire && now < p.chatExpire) {
                ctx.font = "14px 'Malgun Gothic', sans-serif";
                const textWidth = ctx.measureText(p.chat).width;
                const boxW = textWidth + 18;
                const boxH = 26;
                const boxX = p.x - boxW / 2;
                const boxY = nameY - 42;

                ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
                ctx.beginPath();
                ctx.roundRect(boxX, boxY, boxW, boxH, 8);
                ctx.fill();
                ctx.strokeStyle = "#2f3640";
                ctx.lineWidth = 1.5;
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(p.x - 5, boxY + boxH);
                ctx.lineTo(p.x + 5, boxY + boxH);
                ctx.lineTo(p.x, boxY + boxH + 6);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#1e272e";
                ctx.fillText(p.chat, p.x, boxY + 18);
            }
        }
    }

    function gameLoop() {
        update();
        drawBackground();
        updateAndDrawParticles(); // 슬라임 발밑에 파티클이 깔리도록 먼저 렌더링
        drawPlayers();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
</script>
</body>
</html>
