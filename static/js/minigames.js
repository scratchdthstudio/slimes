// 물주기 / 벌목 / 채굴 미니게임
import { playChopHitSound, playMiningHitSound } from "./audio.js";
import { TILE_SIZE } from "./config.js";
import { chopBarFill, chopKeyBox, choppingModal, choppingSub, mineGaugeCursor, mineTargetZone, miningModal, miningSub, targetKeyBox, waterBarFill, wateringModal } from "./dom.js";
import { spawnMiningSuccessParticles, spawnWoodChipParticles } from "./effects.js";
import { state } from "./state.js";

export function pickRandomLetter(exclude) {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let next = alphabet[Math.floor(Math.random() * alphabet.length)];
    while (next === exclude) {
        next = alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return next;
}

export function startWateringMinigame(tileKey) {
    state.isWateringMode = true;
    state.wateringTileKey = tileKey;
    state.waterGauge = 15;
    state.targetLetter = pickRandomLetter("");
    state.lastKeyChangeTime = Date.now();

    targetKeyBox.textContent = state.targetLetter;
    targetKeyBox.classList.remove("holding");
    waterBarFill.style.width = `${state.waterGauge}%`;
    wateringModal.style.display = "block";
}

export function stopWateringMinigame() {
    state.isWateringMode = false;
    state.wateringTileKey = null;
    state.waterGauge = 0;
    wateringModal.style.display = "none";
}

export function startChoppingMinigame(treeKey, stage) {
    state.isChoppingMode = true;
    state.choppingTreeKey = treeKey;
    state.chopStage = stage;
    state.chopGauge = 12;

    chopBarFill.style.width = `${state.chopGauge}%`;
    choppingSub.textContent = `${Math.floor(state.chopGauge)}% (Space 연타 · 취소: ESC)`;
    choppingModal.style.display = "block";
}

export function stopChoppingMinigame() {
    state.isChoppingMode = false;
    state.choppingTreeKey = null;
    state.chopGauge = 0;
    choppingModal.style.display = "none";
}

export function hitChopTree() {
    if (!state.isChoppingMode || !state.choppingTreeKey || !state.players[state.myId]) return;
    const gainPerHit = (state.chopStage === 2) ? 17 : 9.5;
    state.chopGauge = Math.min(100, state.chopGauge + gainPerHit);

    chopKeyBox.classList.add("hit");
    setTimeout(() => chopKeyBox.classList.remove("hit"), 90);

    const tree = state.trees[state.choppingTreeKey];
    if (tree) {
        spawnWoodChipParticles(tree.gx * TILE_SIZE + TILE_SIZE / 2, tree.gy * TILE_SIZE + TILE_SIZE / 2, 6);
    }
    playChopHitSound();

    chopBarFill.style.width = `${state.chopGauge}%`;
    choppingSub.textContent = `${Math.floor(state.chopGauge)}% (Space 연타 · 취소: ESC)`;

    if (state.chopGauge >= 100) {
        const targetKey = state.choppingTreeKey;
        stopChoppingMinigame();
        if (state.ws && state.ws.readyState === WebSocket.OPEN) {
            state.ws.send(JSON.stringify({
                type: "chop_tree",
                key: targetKey
            }));
        }
    }
}

export function startMiningMinigame(structureKey) {
    state.isMiningMode = true;
    state.miningStructureKey = structureKey;
    state.mineGauge = 0;
    state.mineDirection = 1;
    state.mineHits = 0;
    setMineTarget();
    miningModal.style.display = "block";
    updateMiningUi();
}

export function stopMiningMinigame() {
    state.isMiningMode = false;
    state.miningStructureKey = null;
    state.mineHits = 0;
    miningModal.style.display = "none";
}

export function updateMineGauge(dt) {
    if (!state.isMiningMode) return;
    state.mineGauge += state.mineDirection * 140 * dt;
    if (state.mineGauge >= 100) {
        state.mineGauge = 100;
        state.mineDirection = -1;
    } else if (state.mineGauge <= 0) {
        state.mineGauge = 0;
        state.mineDirection = 1;
    }
    updateMiningUi();
}

export function hitMineGauge() {
    if (!state.isMiningMode || !state.miningStructureKey) return;
    if (state.mineGauge >= state.mineTargetStart && state.mineGauge <= state.mineTargetStart + 20) {
        state.mineHits += 1;
        const structure = state.structures[state.miningStructureKey];
        if (structure) {
            spawnMiningSuccessParticles(
                (structure.gx + structure.w / 2) * TILE_SIZE,
                (structure.gy + structure.h / 2) * TILE_SIZE,
                state.mineHits === 5 ? 20 : 10
            );
        }
        playMiningHitSound(state.mineHits === 5);
        setMineTarget();
        if (state.mineHits >= 5) {
            const structureKey = state.miningStructureKey;
            stopMiningMinigame();
            if (state.ws && state.ws.readyState === WebSocket.OPEN) {
                state.ws.send(JSON.stringify({
                    type: "mine_stone",
                    key: structureKey
                }));
            }
            return;
        }
    }
    updateMiningUi();
}

function setMineTarget() {
    state.mineTargetStart = 5 + Math.random() * 75;
    mineTargetZone.style.left = `${state.mineTargetStart}%`;
}

function updateMiningUi() {
    mineGaugeCursor.style.left = `${state.mineGauge}%`;
    miningSub.textContent = `성공 ${state.mineHits}/5 · Space로 초록색 구간 맞추기 (취소: ESC)`;
}
