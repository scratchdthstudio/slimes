// 상호작용: 버리기(Q), 줍기(E), 열매 먹기(F), Space 만능 액션
import { playBerryBoostSound, playErrorSound, playPlantSound } from "./audio.js";
import { COLS, ROWS, TILE_SIZE } from "./config.js";
import { craftModal, shopModal } from "./dom.js";
import { spawnBerryHarvestParticles, spawnNotice } from "./effects.js";
import { getHeldItem, inventory, renderInventoryUI } from "./inventory.js";
import { hitChopTree, startChoppingMinigame, startWateringMinigame } from "./minigames.js";
import { state } from "./state.js";
import { renderShopUi, updateSurvivalHud } from "./ui.js";
import { getBlueprintAt, getStructureAt } from "./world.js";

export function handleDropItem() {
    if (state.hunger <= 0 || !state.myId || !state.players[state.myId] || state.isWateringMode || state.isChoppingMode) return;
    const me = state.players[state.myId];
    const slot = inventory[state.selectedSlot];

    if (!slot || slot.count === null || slot.count <= 0) {
        spawnNotice(me.x, me.y, "버릴 수 없는 도구이거나 아이템이 없습니다!");
        playErrorSound();
        return;
    }

    const gx = Math.max(0, Math.min(COLS - 1, Math.floor(me.x / TILE_SIZE)));
    const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((me.y + 10) / TILE_SIZE)));

    slot.count -= 1;
    renderInventoryUI();
    me.held_item = getHeldItem();
    playPlantSound();

    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify({
            type: "drop_item",
            gx: gx,
            gy: gy,
            item_id: slot.id,
            amount: 1
        }));
    }
}

export function handlePickupItems() {
    if (state.hunger <= 0 || !state.myId || !state.players[state.myId] || state.isWateringMode || state.isChoppingMode) return;
    const me = state.players[state.myId];
    const gx = Math.max(0, Math.min(COLS - 1, Math.floor(me.x / TILE_SIZE)));
    const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((me.y + 10) / TILE_SIZE)));
    const key = `${gx},${gy}`;

    if (!state.droppedItems[key] || Object.keys(state.droppedItems[key]).length === 0) {
        spawnNotice(me.x, me.y, "바닥에 주울 아이템이 없습니다.", "#dfe6e9");
        return;
    }

    if (state.hunger <= 3) {
        const needed = Object.entries(state.droppedItems[key])
            .reduce((total, [itemId, count]) => total + (inventory.some(slot => slot.id === itemId) ? count : 0), 0);
        const carried = inventory.reduce((total, slot) => total + (slot.count === null ? 0 : slot.count), 0);
        if (carried + needed > 2) {
            spawnNotice(me.x, me.y, "배고파서 아이템을 2개까지만 들 수 있습니다!", "#ff7675");
            playErrorSound();
            return;
        }
    }

    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
        state.ws.send(JSON.stringify({
            type: "pickup_items",
            gx: gx,
            gy: gy
        }));
    }
}

export function handleEatBerry() {
    if (state.hunger <= 0 || !state.myId || !state.players[state.myId] || state.isWateringMode || state.isChoppingMode) return;
    const me = state.players[state.myId];
    const held = getHeldItem();

    if (held !== "berry" || inventory[4].count <= 0) {
        spawnNotice(me.x, me.y, "인벤토리에서 [5번 열매]를 선택한 뒤 F키로 먹을 수 있습니다!", "#ff7675");
        playErrorSound();
        return;
    }

    if (state.hunger >= 5) {
        spawnNotice(me.x, me.y, "배고픔이 이미 가득 찼습니다.", "#ffeaa7");
        return;
    }

    inventory[4].count -= 1;
    renderInventoryUI();
    me.held_item = getHeldItem();
    state.hunger = Math.min(5, state.hunger + 1);
    updateSurvivalHud();
    spawnBerryHarvestParticles(me.x, me.y);
    playBerryBoostSound();
    spawnNotice(me.x, me.y, "🍒 냠냠! 배고픔이 1 회복되었습니다.", "#ff6b81");
}

export function handleSpaceInteraction() {
    if (state.hunger <= 0 || !state.myId || !state.players[state.myId] || state.isWateringMode) return;

    if (state.isChoppingMode) {
        hitChopTree();
        return;
    }

    const me = state.players[state.myId];
    const held = getHeldItem();

    const gx = Math.max(0, Math.min(COLS - 1, Math.floor(me.x / TILE_SIZE)));
    const gy = Math.max(0, Math.min(ROWS - 1, Math.floor((me.y + 10) / TILE_SIZE)));
    const tileKey = `${gx},${gy}`;
    const currentLevel = state.terrainGrid[gy] ? state.terrainGrid[gy][gx] : 0;

    // 0) 설계도 배치 모드 중일 때 -> Space로 설계도 확정 설치
    if (state.placingBlueprintType) {
        const w = 3, h = 3;
        let valid = true;
        for (let dy = 0; dy < h; dy++) {
            for (let dx = 0; dx < w; dx++) {
                const tx = gx + dx;
                const ty = gy + dy;
                if (tx >= COLS || ty >= ROWS) { valid = false; break; }
                const lvl = state.terrainGrid[ty][tx];
                if (lvl > 1 || state.farmlands[`${tx},${ty}`] || state.trees[`${tx},${ty}`] || getStructureAt(tx, ty) || getBlueprintAt(tx, ty)) {
                    valid = false;
                    break;
                }
            }
            if (!valid) break;
        }

        if (!valid) {
            spawnNotice(me.x, me.y, "3×3 평지 공간이 부족하거나 장애물이 있습니다!");
            playErrorSound();
            return;
        }

        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({
                type: "place_blueprint",
                bp_type: state.placingBlueprintType,
                gx: gx,
                gy: gy
            }));
        }
        state.placingBlueprintType = null;
        return;
    }

    // 1) 완공된 건축물 위일 때 (제작대 / 상점)
    const struct = getStructureAt(gx, gy);
    if (struct) {
        if (struct.type === "workbench") {
            craftModal.style.display = "block";
        } else if (struct.type === "shop") {
            renderShopUi();
            shopModal.style.display = "block";
        }
        return;
    }

    // 2) 바닥에 나무 원목 4개 이상 버려져 있고 빈 땅일 때 -> 무설계도 제작대 건설!
    const dropsHere = state.droppedItems[tileKey] || {};
    if (!state.farmlands[tileKey] && !state.trees[tileKey] && !getBlueprintAt(gx, gy) && (dropsHere.log || 0) >= 4) {
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({
                type: "build_workbench",
                gx: gx,
                gy: gy
            }));
        }
        return;
    }

    // 3) 나무가 있는 타일 위일 때
    const treeTile = state.trees[tileKey];
    if (treeTile) {
        if (treeTile.stage >= 2) {
            startChoppingMinigame(tileKey, treeTile.stage);
        } else {
            const chance = treeTile.grow_chance || 50;
            spawnNotice(me.x, me.y, `아직 어린 묘목입니다! 내일 아침 성장 확률: ${chance}%`, "#a3cb38");
        }
        return;
    }

    // 4) 개간된 밭 타일 위일 때
    const farmTile = state.farmlands[tileKey];
    if (farmTile) {
        if (farmTile.stage === 4) {
            if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                state.ws.send(JSON.stringify({
                    type: "harvest_berry",
                    key: tileKey
                }));
            }
        } else if (farmTile.stage === 0) {
            if (held === "seed" && inventory[1].count > 0) {
                inventory[1].count -= 1;
                renderInventoryUI();
                me.held_item = getHeldItem();
                if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                    state.ws.send(JSON.stringify({
                        type: "plant_seed",
                        key: tileKey
                    }));
                }
            } else {
                const msg = inventory[1].count <= 0
                    ? "씨앗이 모두 떨어졌습니다!"
                    : "인벤토리에서 [2번 씨앗]을 선택하세요!";
                spawnNotice(me.x, me.y, msg, "#ffcc99");
                playErrorSound();
            }
        } else if (1 <= farmTile.stage && farmTile.stage <= 3 && !farmTile.watered) {
            if (held === "bucket") {
                startWateringMinigame(tileKey);
            } else {
                spawnNotice(me.x, me.y, "인벤토리에서 [1번 물양동이]를 선택하세요!", "#74b9ff");
                playErrorSound();
            }
        } else {
            const chance = farmTile.grow_chance || 50;
            spawnNotice(me.x, me.y, `촉촉한 상태입니다! 내일 아침 성장 확률: ${chance}%`, "#74b9ff");
        }
        return;
    }

    // 5) 맨땅 위에서 묘목을 들고 있을 때 -> 평지(level 0)에 나무 심기
    if (held === "sapling") {
        if (currentLevel === 0 && !getBlueprintAt(gx, gy)) {
            if (inventory[2].count > 0) {
                inventory[2].count -= 1;
                renderInventoryUI();
                me.held_item = getHeldItem();
                if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                    state.ws.send(JSON.stringify({
                        type: "plant_tree",
                        gx: gx,
                        gy: gy
                    }));
                }
            }
        } else {
            spawnNotice(me.x, me.y, "나무 묘목은 일반 평지에만 심을 수 있습니다!");
            playErrorSound();
        }
        return;
    }

    spawnNotice(me.x, me.y, "Shift 꾹: 밭 개간 / 원목 4개 버리고 Space: 제작대", "#dfe6e9");
}
