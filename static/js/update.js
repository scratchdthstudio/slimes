// 프레임별 로직 갱신 (이동, 개간, 미니게임 진행, 서버 동기화)
import { playDigSound, playErrorSound, playWaterTickSound } from "./audio.js";
import { COLS, CROP_STAGE_NAMES, ROWS, TERRAIN_TYPES, TILE_SIZE, TREE_STAGE_NAMES, WORLD_HEIGHT, WORLD_WIDTH } from "./config.js";
import { canvas, chopBarFill, choppingSub, craftModal, shopModal, targetKeyBox, terrainBadge, waterBarFill, wateringSub } from "./dom.js";
import { spawnDigParticles, spawnNotice, spawnWaterParticles } from "./effects.js";
import { getHeldItem } from "./inventory.js";
import { pickRandomLetter, stopChoppingMinigame, stopWateringMinigame, updateMineGauge } from "./minigames.js";
import { camera, keys, state } from "./state.js";
import { getBlueprintAt, getStructureAt } from "./world.js";

export function update(dt) {
    if (!state.myId || !state.players[state.myId]) return;

    const me = state.players[state.myId];
    const now = Date.now();
    const isBoosted = false;
    me.boosted = false;
    me.held_item = getHeldItem();

    if (state.hunger <= 0) {
        if (state.isWateringMode) stopWateringMinigame();
        if (state.isChoppingMode) stopChoppingMinigame();
        state.digProgress = 0;
    }

    const gx = Math.max(0, Math.min(COLS - 1, Math.floor(me.x / TILE_SIZE)));
    const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((me.y + 10) / TILE_SIZE)));
    const currentLevel = state.terrainGrid[gy] ? state.terrainGrid[gy][gx] : 0;
    const terrainInfo = TERRAIN_TYPES[currentLevel];
    const tileKey = `${gx},${gy}`;

    const struct = getStructureAt(gx, gy);
    const farm = state.farmlands[tileKey];
    const tree = state.trees[tileKey];
    if (struct) {
        terrainBadge.textContent = struct.type === "workbench"
            ? "제작대 (Space: 설계도)"
            : struct.type === "mine" ? "광산 (Space: 채굴)" : "마을 상점";
    } else if (tree) {
        const tName = TREE_STAGE_NAMES[tree.stage] || "나무";
        terrainBadge.textContent = tree.stage < 3
            ? `${tName} (성장확률 ${tree.grow_chance || 50}%)`
            : `${tName} (벌목 시 원목 5개 + 묘목)`;
    } else if (farm) {
        const stName = CROP_STAGE_NAMES[farm.stage] || "밭";
        if (farm.stage >= 1 && farm.stage <= 3) {
            const waterLabel = farm.watered ? "물줌" : "목마름";
            terrainBadge.textContent = `${stName} (${waterLabel} · 성장확률 ${farm.grow_chance || 50}%)`;
        } else {
            terrainBadge.textContent = `${terrainInfo.name} (${stName})`;
        }
    } else {
        terrainBadge.textContent = terrainInfo.name;
    }
    terrainBadge.style.color = terrainInfo.canFarm ? "#a3cb38" : "#ff7675";

    let isDigging = false;
    let dx = 0;
    let dy = 0;
    let isMoving = false;

    if (state.isWateringMode) {
        if (now - state.lastKeyChangeTime >= 3500) {
            state.targetLetter = pickRandomLetter(state.targetLetter);
            targetKeyBox.textContent = state.targetLetter;
            state.lastKeyChangeTime = now;
        }

        const expectedCode = `Key${state.targetLetter}`;
        const isHoldingTarget = !!keys[expectedCode];

        if (isHoldingTarget) {
            targetKeyBox.classList.add("holding");
            state.waterGauge = Math.min(100, state.waterGauge + 42.0 * dt);

            if (now - state.lastWaterEffect > 180) {
                spawnWaterParticles(me.x, me.y + 8, 4);
                playWaterTickSound();
                state.lastWaterEffect = now;
            }
        } else {
            targetKeyBox.classList.remove("holding");
            state.waterGauge = Math.max(0, state.waterGauge - 10.0 * dt);
        }

        waterBarFill.style.width = `${state.waterGauge}%`;
        wateringSub.textContent = `${Math.floor(state.waterGauge)}% (취소: ESC)`;

        if (state.waterGauge >= 100) {
            const completedKey = state.wateringTileKey;
            stopWateringMinigame();
            if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                state.ws.send(JSON.stringify({
                    type: "water_soil",
                    key: completedKey
                }));
            }
        }
    } else if (state.isChoppingMode) {
        state.chopGauge = Math.max(0, state.chopGauge - 8.0 * dt);
        chopBarFill.style.width = `${state.chopGauge}%`;
        choppingSub.textContent = `${Math.floor(state.chopGauge)}% (Space 연타 · 취소: ESC)`;

        if (!state.trees[state.choppingTreeKey]) {
            stopChoppingMinigame();
        }
    } else if (state.isMiningMode) {
        updateMineGauge(dt);
    } else if (craftModal.style.display !== "block" && shopModal.style.display !== "block") {
        const shiftPressed = state.hunger > 0 && !!(keys["ShiftLeft"] || keys["ShiftRight"]);

        if (shiftPressed) {
            if (!terrainInfo.canFarm) {
                state.digProgress = 0;
                if (now - state.lastWarnTime > 1200) {
                    spawnNotice(me.x, me.y, `${terrainInfo.name}에는 밭을 만들 수 없습니다!`);
                    playErrorSound();
                    state.lastWarnTime = now;
                }
            } else if (state.farmlands[tileKey] || state.trees[tileKey] || struct || getBlueprintAt(gx, gy)) {
                state.digProgress = 0;
                if (now - state.lastWarnTime > 1200) {
                    spawnNotice(me.x, me.y, "이미 시설물이나 작물이 있는 곳입니다!", "#ffeaa7");
                    state.lastWarnTime = now;
                }
            } else {
                isDigging = true;
                state.digProgress += 2.0;

                if (now - state.lastDigEffect > 180) {
                    spawnDigParticles(me.x, me.y);
                    playDigSound();
                    state.lastDigEffect = now;
                }

                if (state.digProgress >= 100) {
                    state.digProgress = 0;
                    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                        state.ws.send(JSON.stringify({
                            type: "till_soil",
                            gx: gx,
                            gy: gy
                        }));
                    }
                }
            }
        } else {
            state.digProgress = 0;

            if (state.hunger > 0) {
                if (keys["ArrowDown"] || keys["KeyS"]) { dy += 1; me.dir = 0; }
                if (keys["ArrowUp"] || keys["KeyW"]) { dy -= 1; me.dir = 1; }
                if (keys["ArrowLeft"] || keys["KeyA"]) { dx -= 1; me.dir = 2; }
                if (keys["ArrowRight"] || keys["KeyD"]) { dx += 1; me.dir = 3; }
            }

            isMoving = (dx !== 0 || dy !== 0);

            if (isMoving) {
                const currentSpeed = 3.4;
                const length = Math.hypot(dx, dy);
                const moveX = (dx / length) * currentSpeed;
                const moveY = (dy / length) * currentSpeed;

                if (!collidesWithShop(me.x + moveX, me.y)) me.x += moveX;
                if (!collidesWithShop(me.x, me.y + moveY)) me.y += moveY;

                me.x = Math.max(25, Math.min(WORLD_WIDTH - 25, me.x));
                me.y = Math.max(30, Math.min(WORLD_HEIGHT - 25, me.y));
            }
        }
    }

    me.digging = isDigging;
    me.watering = state.isWateringMode;
    me.chopping = state.isChoppingMode;

    camera.x = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, me.x - canvas.width / 2));
    camera.y = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, me.y - canvas.height / 2));

    if ((isMoving || isDigging || state.isWateringMode || state.isChoppingMode ||
         me.moving !== isMoving || me.lastDigging !== isDigging ||
         me.lastWatering !== state.isWateringMode || me.lastChopping !== state.isChoppingMode ||
         me.lastBoosted !== isBoosted || me.lastHeldItem !== me.held_item) &&
        now - state.lastSent > 33) {
        me.moving = isMoving;
        me.lastDigging = isDigging;
        me.lastWatering = state.isWateringMode;
        me.lastChopping = state.isChoppingMode;
        me.lastBoosted = isBoosted;
        me.lastHeldItem = me.held_item;
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({
                type: "move",
                x: me.x,
                y: me.y,
                dir: me.dir,
                moving: me.moving,
                digging: me.digging,
                watering: me.watering,
                chopping: me.chopping,
                boosted: me.boosted,
                held_item: me.held_item
            }));
        }
        state.lastSent = now;
    }
}

function collidesWithShop(x, y) {
    const radiusX = 11;
    const radiusY = 10;

    for (const structure of Object.values(state.structures)) {
        if (structure.type !== "shop") continue;
        const left = structure.gx * TILE_SIZE;
        const top = structure.gy * TILE_SIZE;
        const right = left + structure.w * TILE_SIZE;
        const bottom = top + structure.h * TILE_SIZE;
        const centerX = (left + right) / 2;
        const solids = [
            [left + 4, top + 10, right - 4, top + 42],
            [left + 8, top + 36, left + 22, bottom - 8],
            [right - 22, top + 36, right - 8, bottom - 8],
            [left + 8, bottom - 18, centerX - 18, bottom - 7],
            [centerX + 18, bottom - 18, right - 8, bottom - 7]
        ];

        for (const [solidLeft, solidTop, solidRight, solidBottom] of solids) {
            if (x + radiusX > solidLeft && x - radiusX < solidRight &&
                y + radiusY > solidTop && y - radiusY < solidBottom) {
                return true;
            }
        }
    }
    return false;
}
