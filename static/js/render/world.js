// 지형, 밭, 장식물, 발밑 상호작용 힌트 렌더링
import { COLS, ROWS, TERRAIN_TYPES, TILE_SIZE } from "../config.js";
import { canvas, ctx } from "../dom.js";
import { getHeldItem } from "../inventory.js";
import { drawCropStage } from "./crops.js";
import { camera, state } from "../state.js";
import { getStructureAt } from "../world.js";

export function drawWorldAndFarmlands() {
    const startCol = Math.max(0, Math.floor(camera.x / TILE_SIZE));
    const endCol = Math.min(COLS - 1, Math.ceil((camera.x + canvas.width) / TILE_SIZE));
    const startRow = Math.max(0, Math.floor(camera.y / TILE_SIZE));
    const endRow = Math.min(ROWS - 1, Math.ceil((camera.y + canvas.height) / TILE_SIZE));

    for (let gy = startRow; gy <= endRow; gy++) {
        for (let gx = startCol; gx <= endCol; gx++) {
            const px = gx * TILE_SIZE;
            const py = gy * TILE_SIZE;
            const key = `${gx},${gy}`;
            const farm = state.farmlands[key];

            if (farm) {
                if (farm.watered) {
                    ctx.fillStyle = "#5c3811";
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.strokeStyle = "#3d2308";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);

                    ctx.fillStyle = "#a66d1e";
                    for (let rowLine = 6; rowLine < TILE_SIZE; rowLine += 9) {
                        ctx.fillRect(px + 4, py + rowLine, TILE_SIZE - 8, 3);
                    }
                } else {
                    ctx.fillStyle = "#8a5a24";
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.strokeStyle = "#694116";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);

                    ctx.fillStyle = "#c68b38";
                    for (let rowLine = 6; rowLine < TILE_SIZE; rowLine += 9) {
                        ctx.fillRect(px + 4, py + rowLine, TILE_SIZE - 8, 3);
                    }
                }

                if (farm.stage >= 1) {
                    drawCropStage(px + TILE_SIZE / 2, py + TILE_SIZE / 2, farm.stage);
                }
            } else {
                const level = state.terrainGrid[gy][gx];
                ctx.fillStyle = TERRAIN_TYPES[level].color;
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                if (gy > 0 && state.terrainGrid[gy - 1][gx] > level) {
                    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
                    ctx.fillRect(px, py, TILE_SIZE, 4);
                }
            }
        }
    }

    for (const item of state.mapDetails) {
        if (item.x < camera.x - 20 || item.x > camera.x + canvas.width + 20 ||
            item.y < camera.y - 20 || item.y > camera.y + canvas.height + 20) {
            continue;
        }
        const k = `${item.gx},${item.gy}`;
        if (state.farmlands[k] || state.trees[k] || getStructureAt(item.gx, item.gy)) continue;

        if (item.kind === "grass") {
            ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
            ctx.fillRect(item.x, item.y, 4, 8);
            ctx.fillRect(item.x + 5, item.y + 3, 4, 6);
        } else if (item.level <= 1) {
            ctx.fillStyle = "#fff200";
            ctx.fillRect(item.x, item.y, 5, 5);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(item.x - 2, item.y, 2, 5);
            ctx.fillRect(item.x + 5, item.y, 2, 5);
        }
    }

    // 내 슬라임 발밑 상호작용 힌트 표시
    if (state.myId && state.players[state.myId] && !state.isWateringMode && !state.isChoppingMode && !state.isMiningMode && !state.placingBlueprintType) {
        const me = state.players[state.myId];
        const held = getHeldItem();
        const gx = Math.floor(me.x / TILE_SIZE);
        const gy = Math.floor((me.y + 10) / TILE_SIZE);
        const key = `${gx},${gy}`;
        const struct = getStructureAt(gx, gy);
        const farm = state.farmlands[key];
        const tree = state.trees[key];
        const dropsHere = state.droppedItems[key] || {};
        const level = state.terrainGrid[gy] ? state.terrainGrid[gy][gx] : 0;

        let hintText = null;
        let hintColor = "#ffffff";

        if (struct) {
            hintText = struct.type === "workbench"
                ? "[Space] 제작대(설계도 탭) 열기"
                : struct.type === "mine" ? "[Space] 광산에서 돌 채굴" : "[Space] 상점 열기";
            hintColor = "#ffeaa7";
        } else if (!farm && !tree && (dropsHere.log || 0) >= 4) {
            hintText = "[Space] 제작대 만들기 (원목 4개 소모)";
            hintColor = "#fab1a0";
        } else if (tree) {
            if (tree.stage === 2) {
                hintText = "[Space] 벌목 (원목 2개 · 묘목 50%)";
                hintColor = "#fab1a0";
            } else if (tree.stage === 3) {
                hintText = "[Space] 벌목 (원목 5개 · 묘목 1~2개)";
                hintColor = "#ffeaa7";
            }
        } else if (farm) {
            if (farm.stage === 4) {
                hintText = "[Space] 빨간 열매 수확";
                hintColor = "#ff6b81";
            } else if (farm.stage === 0) {
                if (held === "seed") {
                    hintText = "[Space] 씨앗 심기";
                    hintColor = "#ffcc99";
                } else {
                    hintText = "[2번 씨앗] 선택 후 심기";
                    hintColor = "#dcdde1";
                }
            } else if (!farm.watered) {
                if (held === "bucket") {
                    hintText = `[Space] 물주기 (성공률 ${farm.grow_chance || 50}%)`;
                    hintColor = "#74b9ff";
                } else {
                    hintText = "[1번 물양동이] 선택 후 물주기";
                    hintColor = "#dcdde1";
                }
            }
        } else if (held === "sapling" && level === 0) {
            hintText = "[Space] 나무 묘목 심기";
            hintColor = "#55efc4";
        } else if (Object.keys(dropsHere).length > 0) {
            hintText = "[E] 바닥 아이템 줍기";
            hintColor = "#81ecec";
        }

        if (hintText) {
            const hx = gx * TILE_SIZE + TILE_SIZE / 2;
            const hy = gy * TILE_SIZE - 8;

            ctx.font = "bold 11px 'Malgun Gothic', sans-serif";
            ctx.textAlign = "center";
            const w = ctx.measureText(hintText).width + 10;
            ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
            ctx.fillRect(hx - w / 2, hy - 12, w, 16);
            ctx.fillStyle = hintColor;
            ctx.fillText(hintText, hx, hy);
        }
    }
}
