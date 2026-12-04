// 완공된 건축물 렌더링 (제작대 / 상점)
import { TILE_SIZE } from "../config.js";
import { ctx } from "../dom.js";

export function drawStructureEntity(s) {
    const px = s.gx * TILE_SIZE;
    const py = s.gy * TILE_SIZE;

    if (s.type === "workbench") {
        const cx = px + TILE_SIZE / 2;
        const cy = py + TILE_SIZE / 2;

        // 바닥 그림자
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.beginPath();
        ctx.ellipse(cx, py + TILE_SIZE - 5, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // 1) 옆면이 평평하게 깎인 통나무 몸통 (밝은 속살 목재 톤)
        ctx.fillStyle = "#c68b59";
        ctx.fillRect(px + 6, py + 14, TILE_SIZE - 12, TILE_SIZE - 19);

        // 양끝 나무 껍질 테두리 (옆면만 깎은 디테일)
        ctx.fillStyle = "#5d4037";
        ctx.fillRect(px + 5, py + 14, 3, TILE_SIZE - 19);
        ctx.fillRect(px + TILE_SIZE - 8, py + 14, 3, TILE_SIZE - 19);

        // 깎인 옆면의 세로 결 & 작업 흔적
        ctx.fillStyle = "#a46b3e";
        ctx.fillRect(px + 12, py + 17, 2, TILE_SIZE - 23);
        ctx.fillRect(px + 25, py + 16, 2, TILE_SIZE - 22);

        // 2) 윗면 원형 절단면 (껍질 테두리 + 밝은 단면 + 선명한 나이테)
        ctx.fillStyle = "#4e342e";
        ctx.beginPath();
        ctx.ellipse(cx, py + 14, 15, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f3d5a5";
        ctx.beginPath();
        ctx.ellipse(cx, py + 14, 12.5, 6.8, 0, 0, Math.PI * 2);
        ctx.fill();

        // 나이테 동심원 3겹
        ctx.strokeStyle = "#b5834b";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(cx, py + 14, 9.2, 4.8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(cx, py + 14, 5.5, 2.8, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 중심 심재 점
        ctx.fillStyle = "#8d5b2c";
        ctx.beginPath();
        ctx.arc(cx, py + 14, 1.5, 0, Math.PI * 2);
        ctx.fill();

    } else if (s.type === "shop") {
        const pw = s.w * TILE_SIZE;
        const ph = s.h * TILE_SIZE;
        const cx = px + pw / 2;

        // 상점 전체 그림자
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(px + 6, py + ph - 10, pw - 12, 12);

        // 목조 건물 벽체
        ctx.fillStyle = "#d4a373";
        ctx.fillRect(px + 10, py + 36, pw - 20, ph - 44);
        ctx.strokeStyle = "#5d4037";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 10, py + 36, pw - 20, ph - 44);

        // 나무 기둥
        ctx.fillStyle = "#6d4c41";
        ctx.fillRect(px + 10, py + 36, 8, ph - 44);
        ctx.fillRect(px + pw - 18, py + 36, 8, ph - 44);

        // 진열대 & 열매 바구니
        ctx.fillStyle = "#8d6e63";
        ctx.fillRect(px + 22, py + ph - 32, pw - 44, 14);
        ctx.fillStyle = "#ff3f34";
        ctx.beginPath();
        ctx.arc(px + 34, py + ph - 34, 4, 0, Math.PI * 2);
        ctx.arc(px + 42, py + ph - 34, 4, 0, Math.PI * 2);
        ctx.arc(px + pw - 36, py + ph - 34, 4, 0, Math.PI * 2);
        ctx.fill();

        // 지붕 (청록색 & 크림색 스트라이프 차양)
        ctx.fillStyle = "#0097e6";
        ctx.beginPath();
        ctx.moveTo(px + 4, py + 40);
        ctx.lineTo(px + 18, py + 10);
        ctx.lineTo(px + pw - 18, py + 10);
        ctx.lineTo(px + pw - 4, py + 40);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#192a56";
        ctx.lineWidth = 2;
        ctx.stroke();

        // 차양 물결 장식
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = i % 2 === 0 ? "#00a8ff" : "#f5f6fa";
            ctx.fillRect(px + 8 + i * 17.3, py + 36, 17.3, 8);
        }

        // 상점 간판
        ctx.fillStyle = "#2f3640";
        ctx.fillRect(cx - 26, py + 16, 52, 16);
        ctx.strokeStyle = "#ffeaa7";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 26, py + 16, 52, 16);

        ctx.font = "bold 11px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffeaa7";
        ctx.fillText("SHOP", cx, py + 28);
    }
}
