// 나무 렌더링
import { TILE_SIZE } from "../config.js";
import { ctx } from "../dom.js";
import { state } from "../state.js";

export function drawTreeEntity(tree, now) {
    const cx = tree.gx * TILE_SIZE + TILE_SIZE / 2;
    const baseY = tree.gy * TILE_SIZE + TILE_SIZE * 0.72;
    let shakeX = 0;
    if (state.isChoppingMode && state.choppingTreeKey === `${tree.gx},${tree.gy}`) {
        shakeX = Math.sin(now / 25) * 3;
    }

    if (tree.stage === 1) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 2, 7, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#795548";
        ctx.fillRect(cx - 2, baseY - 10, 4, 11);

        ctx.fillStyle = "#2ecc71";
        ctx.beginPath();
        ctx.arc(cx, baseY - 13, 7, 0, Math.PI * 2);
        ctx.arc(cx - 5, baseY - 10, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 5, baseY - 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
    } else if (tree.stage === 2) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 3, 15, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#6d4c41";
        ctx.fillRect(cx - 4 + shakeX, baseY - 22, 8, 24);
        ctx.fillStyle = "#4e342e";
        ctx.fillRect(cx + 1 + shakeX, baseY - 22, 3, 24);

        ctx.fillStyle = "#1e8449";
        ctx.beginPath();
        ctx.arc(cx + shakeX, baseY - 28, 16, 0, Math.PI * 2);
        ctx.arc(cx - 10 + shakeX, baseY - 22, 11, 0, Math.PI * 2);
        ctx.arc(cx + 10 + shakeX, baseY - 22, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#2ecc71";
        ctx.beginPath();
        ctx.arc(cx - 2 + shakeX, baseY - 31, 13, 0, Math.PI * 2);
        ctx.arc(cx - 8 + shakeX, baseY - 24, 9, 0, Math.PI * 2);
        ctx.arc(cx + 7 + shakeX, baseY - 25, 9, 0, Math.PI * 2);
        ctx.fill();
    } else if (tree.stage === 3) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 4, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#5d4037";
        ctx.fillRect(cx - 6 + shakeX, baseY - 32, 12, 35);
        ctx.fillRect(cx - 9 + shakeX, baseY - 3, 18, 5);
        ctx.fillStyle = "#3e2723";
        ctx.fillRect(cx + 2 + shakeX, baseY - 32, 4, 35);

        ctx.fillStyle = "#145a32";
        ctx.beginPath();
        ctx.arc(cx + shakeX, baseY - 38, 22, 0, Math.PI * 2);
        ctx.arc(cx - 14 + shakeX, baseY - 30, 15, 0, Math.PI * 2);
        ctx.arc(cx + 14 + shakeX, baseY - 30, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#27ae60";
        ctx.beginPath();
        ctx.arc(cx + shakeX, baseY - 43, 19, 0, Math.PI * 2);
        ctx.arc(cx - 12 + shakeX, baseY - 33, 13, 0, Math.PI * 2);
        ctx.arc(cx + 12 + shakeX, baseY - 33, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#58d68d";
        ctx.beginPath();
        ctx.arc(cx - 3 + shakeX, baseY - 47, 12, 0, Math.PI * 2);
        ctx.fill();
    }
}
