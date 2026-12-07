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

        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(px + 5, py + ph - 8, pw - 10, 12);

        // 통나무 벽과 나무 기둥
        ctx.fillStyle = "#bd8750";
        ctx.fillRect(px + 10, py + 38, pw - 20, ph - 46);
        ctx.fillStyle = "#80502f";
        ctx.fillRect(px + 9, py + 38, 9, ph - 46);
        ctx.fillRect(px + pw - 18, py + 38, 9, ph - 46);
        ctx.fillRect(px + 18, py + 42, pw - 36, 4);
        ctx.fillRect(px + 18, py + 57, pw - 36, 3);
        ctx.fillRect(px + 18, py + 73, pw - 36, 3);
        ctx.fillRect(px + 18, py + 89, pw - 36, 3);

        // 중앙 출입구는 비워 두어 슬라임이 드나들 수 있게 한다.
        ctx.fillStyle = "#382519";
        ctx.fillRect(cx - 16, py + ph - 48, 32, 40);
        ctx.fillStyle = "#a36e3e";
        ctx.fillRect(cx - 20, py + ph - 49, 4, 41);
        ctx.fillRect(cx + 16, py + ph - 49, 4, 41);

        // 나무 판자를 겹쳐 만든 박공지붕
        ctx.fillStyle = "#704629";
        ctx.beginPath();
        ctx.moveTo(px + 3, py + 42);
        ctx.lineTo(px + 22, py + 9);
        ctx.lineTo(px + pw - 22, py + 9);
        ctx.lineTo(px + pw - 3, py + 42);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#4a2d1c";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = "#95643a";
        ctx.lineWidth = 2;
        for (let row = 0; row < 3; row++) {
            const inset = row * 5;
            ctx.beginPath();
            ctx.moveTo(px + 12 + inset, py + 34 - row * 8);
            ctx.lineTo(px + pw - 12 - inset, py + 34 - row * 8);
            ctx.stroke();
        }

        // 나무 간판
        ctx.fillStyle = "#56351f";
        ctx.fillRect(cx - 25, py + 19, 50, 15);
        ctx.strokeStyle = "#c4935c";
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 25, py + 19, 50, 15);
        ctx.font = "bold 10px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#f0d2a0";
        ctx.fillText("나무 상점", cx, py + 30);
    } else if (s.type === "mine") {
        const pw = s.w * TILE_SIZE;
        const ph = s.h * TILE_SIZE;
        const cx = px + pw / 2;

        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.fillRect(px + 5, py + ph - 7, pw - 10, 11);

        ctx.fillStyle = "#75563c";
        ctx.fillRect(px + 8, py + 21, pw - 16, ph - 28);
        ctx.fillStyle = "#4e342e";
        ctx.beginPath();
        ctx.moveTo(px + 9, py + 30);
        ctx.lineTo(cx, py + 10);
        ctx.lineTo(px + pw - 9, py + 30);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#35251b";
        ctx.fillRect(cx - 22, py + 31, 44, ph - 38);
        ctx.strokeStyle = "#b5834b";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 24, py + 31);
        ctx.lineTo(cx, py + 9);
        ctx.lineTo(cx + 24, py + 31);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 19, py + 34);
        ctx.lineTo(cx + 19, py + 34);
        ctx.stroke();

        ctx.font = "bold 11px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#f0d2a0";
        ctx.fillText("광산", cx, py + ph - 9);
    }
}
