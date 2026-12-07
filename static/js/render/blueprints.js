// 설계도 / 배치 미리보기 / 제작 게이지 렌더링
import { COLS, MINE_REQUIREMENTS, ROWS, SHOP_REQUIREMENTS, TILE_SIZE } from "../config.js";
import { ctx } from "../dom.js";
import { state } from "../state.js";
import { getBlueprintAt, getStructureAt } from "../world.js";

export function drawBlueprintsAndPreview(now) {
    // 1. 이미 설치된 설계도들
    for (const bp of Object.values(state.blueprints)) {
        const px = bp.gx * TILE_SIZE;
        const py = bp.gy * TILE_SIZE;
        const pw = bp.w * TILE_SIZE;
        const ph = bp.h * TILE_SIZE;

        ctx.save();
        // 청사진 바닥 배경
        ctx.fillStyle = bp.crafting ? "rgba(241, 196, 15, 0.25)" : "rgba(9, 132, 227, 0.24)";
        ctx.fillRect(px, py, pw, ph);

        ctx.strokeStyle = bp.crafting ? "#f1c40f" : "#74b9ff";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
        ctx.setLineDash([]);

        if (bp.crafting) {
            // 제작 대기 게이지 표시
            const startT = bp.local_start || Date.now();
            const elapsed = (now - startT) / 1000;
            const ratio = Math.min(1, Math.max(0, elapsed / (bp.craft_duration || 5.0)));

            const barW = pw - 20;
            const barH = 12;
            const bx = px + 10;
            const by = py + ph / 2 - 6;

            ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
            ctx.fillRect(bx - 2, by - 2, barW + 4, barH + 4);
            ctx.fillStyle = "#f1c40f";
            ctx.fillRect(bx, by, barW * ratio, barH);

            ctx.font = "bold 11px 'Malgun Gothic', sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#ffffff";
            const buildingName = bp.type === "mine" ? "광산" : "상점";
            ctx.fillText(`🔨 ${buildingName} 건설 중... ${Math.floor(ratio * 100)}%`, px + pw / 2, by - 6);
        } else if (bp.type === "shop" || bp.type === "mine") {
            // 각 칸별 요구 재료 가이드 표시
            const requirements = bp.type === "shop" ? SHOP_REQUIREMENTS : MINE_REQUIREMENTS;
            for (const req of requirements) {
                const tx = bp.gx + req.dx;
                const ty = bp.gy + req.dy;
                const cx = tx * TILE_SIZE + TILE_SIZE / 2;
                const cy = ty * TILE_SIZE + TILE_SIZE / 2;
                const curDrops = state.droppedItems[`${tx},${ty}`] || {};
                const curCount = curDrops[req.item] || 0;
                const fulfilled = curCount >= req.count;

                ctx.strokeStyle = fulfilled ? "#2ecc71" : "#ffeaa7";
                ctx.lineWidth = 1.5;
                ctx.strokeRect(tx * TILE_SIZE + 3, ty * TILE_SIZE + 3, TILE_SIZE - 6, TILE_SIZE - 6);

                ctx.font = "bold 10px 'Malgun Gothic', sans-serif";
                ctx.textAlign = "center";
                const label = `${req.item === "log" ? "원목" : "열매"} ${curCount}/${req.count}`;
                ctx.fillStyle = "rgba(0,0,0,0.75)";
                ctx.fillRect(cx - 21, ty * TILE_SIZE + 2, 42, 13);
                ctx.fillStyle = fulfilled ? "#55efc4" : "#ffeaa7";
                ctx.fillText(label, cx, ty * TILE_SIZE + 12);
            }
        }
        ctx.restore();
    }

    // 2. 설계도 배치 모드 미리보기
    if (state.placingBlueprintType && state.myId && state.players[state.myId]) {
        const me = state.players[state.myId];
        const gx = Math.max(0, Math.min(COLS - 1, Math.floor(me.x / TILE_SIZE)));
        const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((me.y + 10) / TILE_SIZE)));
        const w = state.placingBlueprintType === "mine" ? 2 : 3;
        const h = w;

        let valid = true;
        for (let dy = 0; dy < h; dy++) {
            for (let dx = 0; dx < w; dx++) {
                const tx = gx + dx;
                const ty = gy + dy;
                if (tx >= COLS || ty >= ROWS) { valid = false; break; }
                if (state.terrainGrid[ty][tx] > 1 || state.farmlands[`${tx},${ty}`] || state.trees[`${tx},${ty}`] || getStructureAt(tx, ty) || getBlueprintAt(tx, ty)) {
                    valid = false;
                    break;
                }
            }
        }

        const px = gx * TILE_SIZE;
        const py = gy * TILE_SIZE;
        ctx.save();
        ctx.fillStyle = valid ? "rgba(46, 204, 113, 0.35)" : "rgba(231, 76, 60, 0.35)";
        ctx.fillRect(px, py, w * TILE_SIZE, h * TILE_SIZE);
        ctx.strokeStyle = valid ? "#2ecc71" : "#e74c3c";
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, w * TILE_SIZE, h * TILE_SIZE);

        ctx.font = "bold 12px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        const bpName = state.placingBlueprintType === "mine" ? "광산" : "상점";
        ctx.fillText(valid ? `[Space] ${bpName} 설계도 설치` : "설치 불가 구역", px + (w * TILE_SIZE) / 2, py - 6);
        ctx.restore();
    }
}
