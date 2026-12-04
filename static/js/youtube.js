// 유튜브 주크박스 제어
import { ytIframe, ytPlayBtn, ytStatus, ytStopBtn, ytUrlInput, ytWrapper } from "./dom.js";
import { state } from "./state.js";

export function extractYoutubeId(url) {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
}

export function setYoutubeVideo(videoId, senderName = null) {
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

export function initYoutube() {
    ytPlayBtn.addEventListener("click", () => {
        const url = ytUrlInput.value.trim();
        const videoId = extractYoutubeId(url);
        if (!videoId) {
            alert("올바른 유튜브 링크를 입력해주세요!");
            return;
        }
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({ type: "youtube", video_id: videoId }));
            ytUrlInput.value = "";
        }
    });

    ytStopBtn.addEventListener("click", () => {
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({ type: "youtube", video_id: null }));
        }
    });
}
