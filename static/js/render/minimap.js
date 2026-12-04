// 미니맵
import { COLS, ROWS, TERRAIN_TYPES, WORLD_HEIGHT, WORLD_WIDTH } from "../config.js";
import { canvas, ctx } from "../dom.js";
import { camera, state } from "../state.js";
import { getStructureAt } from "../world.js";

export function drawMinimap() {
    if (!state.myId || state.terrainGrid.length === 0) return;
    const mapW = 140;
    const mapH = 105;
    const mx = canvas.width - mapW - 14;
    const my = canvas.height - mapH - 14;
    const scaleX = mapW / WORLD_WIDTH;
    const scaleY = mapH / WORLD_HEIGHT;

    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(mx - 3, my - 3, mapW + 6, mapH + 6);

    const cellW = mapW / COLS;
    const cellH = mapH / ROWS;
    for (let gy = 0; gy < ROWS; gy++) {
        for (let gx = 0; gx < COLS; gx++) {
            const key = `${gx},${gy}`;
            const struct = getStructureAt(gx, gy);
            const farm = state.farmlands[key];
            const tree = state.trees[key];
            if (struct) {
                ctx.fillStyle = struct.type === "shop" ? "#00a8ff" : "#e1b12c";
            } else if (tree) {
                ctx.fillStyle = tree.stage === 3 ? "#145a32" : "#27ae60";
            } else if (farm) {
                if (farm.stage === 4) ctx.fillStyle = "#ff3f34";
                else ctx.fillStyle = farm.watered ? "#5c3811" : "#8a5a24";
            } else {
                ctx.fillStyle = TERRAIN_TYPES[state.terrainGrid[gy][gx]].color;
            }
            ctx.fillRect(mx + gx * cellW, my + gy * cellH, Math.ceil(cellW), Math.ceil(cellH));
        }
    }

    for (const id in state.players) {
        const p = state.players[id];
        ctx.fillStyle = (id === state.myId) ? "#fff200" : "#ffffff";
        ctx.beginPath();
        ctx.arc(mx + p.x * scaleX, my + p.y * scaleY, id === state.myId ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + camera.x * scaleX, my + camera.y * scaleY, canvas.width * scaleX, canvas.height * scaleY);
    ctx.restore();
}
