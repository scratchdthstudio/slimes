// 바닥에 버려진 아이템 렌더링
import { TILE_SIZE } from "../config.js";
import { ctx } from "../dom.js";
import { drawItemIcon } from "./icons.js";
import { state } from "../state.js";

export function drawDroppedItems() {
    for (const [key, items] of Object.entries(state.droppedItems)) {
        const [gx, gy] = key.split(",").map(Number);
        const entries = Object.entries(items).filter(([, cnt]) => cnt > 0);
        if (entries.length === 0) continue;

        const baseX = gx * TILE_SIZE + TILE_SIZE / 2;
        const baseY = gy * TILE_SIZE + TILE_SIZE / 2 + 4;

        entries.forEach(([itemId, count], idx) => {
            const ox = baseX + (idx - (entries.length - 1) / 2) * 14;
            const oy = baseY;

            // 바닥 그림자
            ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
            ctx.beginPath();
            ctx.ellipse(ox, oy + 5, 7, 3, 0, 0, Math.PI * 2);
            ctx.fill();

            drawItemIcon(ctx, itemId, ox, oy, 0.95, false);

            // 개수 뱃지
            ctx.font = "bold 10px 'Malgun Gothic', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#000000";
            ctx.fillText(`x${count}`, ox + 1, oy + 13);
            ctx.fillStyle = "#ffeaa7";
            ctx.fillText(`x${count}`, ox, oy + 12);
        });
    }
}
