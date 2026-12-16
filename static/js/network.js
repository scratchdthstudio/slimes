// 웹소켓 접속 및 서버 메시지 처리
import { initAudio, playBerryBoostSound, playBuildCompleteSound, playChatSound, playJoinSound, playMorningChime, playPlantSound, playTillCompleteSound, playTreeFallSound, playWaterCompleteSound } from "./audio.js";
import { TILE_SIZE } from "./config.js";
import { chatBar, chatLog, inventoryBar, joinBtn, loginOverlay, nicknameInput, survivalHud, timeHud, topLeftUi, youtubePanel } from "./dom.js";
import { spawnBerryHarvestParticles, spawnDigParticles, spawnNotice, spawnWaterParticles, spawnWoodChipParticles } from "./effects.js";
import { addInventoryItem, getHeldItem, renderInventoryUI } from "./inventory.js";
import { state } from "./state.js";
import { generateWorldTerrain } from "./terrain.js";
import { renderCraftUi, renderShopUi, updateTimeHud } from "./ui.js";
import { setYoutubeVideo } from "./youtube.js";

export function joinGame() {
    if (state.ws && (state.ws.readyState === WebSocket.CONNECTING || state.ws.readyState === WebSocket.OPEN)) return;
    initAudio();
    const name = nicknameInput.value.trim() || "슬라임";
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    state.ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    state.ws.onopen = () => {
        state.ws.send(JSON.stringify({ type: "join", name: name }));
        loginOverlay.style.display = "none";
        chatBar.style.display = "flex";
        youtubePanel.style.display = "flex";
        topLeftUi.style.display = "flex";
        timeHud.style.display = "flex";
        survivalHud.style.display = "flex";
        inventoryBar.style.display = "flex";
        renderInventoryUI();
        playJoinSound();
    };

    state.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === "init") {
            state.myId = data.id;
            state.players = data.players;
            state.farmlands = data.farmlands || {};
            state.trees = data.trees || {};
            state.droppedItems = data.dropped_items || {};
            state.structures = data.structures || {};
            state.blueprints = data.blueprints || {};
            if (data.map_seed) {
                generateWorldTerrain(data.map_seed);
            }
            if (data.game_time) {
                state.gameDay = data.game_time.day;
                state.gameHour = data.game_time.hour;
                state.lastHungerDay = data.game_time.day;
                updateTimeHud();
            }
            if (data.youtube_id) {
                setYoutubeVideo(data.youtube_id);
            }
        } else if (data.type === "time_sync") {
            state.gameDay = data.day;
            state.gameHour = data.hour;
            updateTimeHud();
        } else if (data.type === "new_day_growth") {
            const daysPassed = Math.max(0, data.day - state.lastHungerDay);
            state.gameDay = data.day;
            state.gameHour = data.hour;
            state.hunger = Math.max(0, state.hunger - daysPassed);
            state.lastHungerDay = data.day;
            state.farmlands = data.farmlands || {};
            state.trees = data.trees || {};
            updateTimeHud();
            playMorningChime();
            if (state.myId && state.players[state.myId]) {
                spawnNotice(state.players[state.myId].x, state.players[state.myId].y, `🌅 Day ${state.gameDay} 아침! 배고픔 ${state.hunger}/5`, "#ffeaa7");
            }
        } else if (data.type === "growth_tick") {
            state.farmlands = data.farmlands || {};
            state.trees = data.trees || {};
        } else if (data.type === "player_joined") {
            state.players[data.player.id] = data.player;
            if (data.player.id !== state.myId) playJoinSound();
        } else if (data.type === "player_moved") {
            if (state.players[data.id]) {
                const player = state.players[data.id];
                if (data.id !== state.myId || data.corrected) {
                    player.x = data.x;
                    player.y = data.y;
                }
                player.dir = data.dir;
                player.moving = data.moving;
                player.digging = data.digging;
                player.watering = data.watering;
                player.chopping = data.chopping;
                player.boosted = data.boosted;
                player.held_item = data.held_item;
            }
        } else if (data.type === "soil_updated") {
            state.farmlands[data.key] = data.tile;
            const cx = data.tile.gx * TILE_SIZE + TILE_SIZE / 2;
            const cy = data.tile.gy * TILE_SIZE + TILE_SIZE / 2;

            if (data.action === "till") {
                spawnDigParticles(cx, cy);
                playTillCompleteSound();
            } else if (data.action === "plant") {
                playPlantSound();
            } else if (data.action === "water") {
                spawnWaterParticles(cx, cy, 22);
                playWaterCompleteSound();
            } else if (data.action === "harvest") {
                spawnBerryHarvestParticles(cx, cy);
                playBerryBoostSound();
                if (data.harvester_id === state.myId && state.players[state.myId]) {
                    const berries = data.berries_gained || 2;
                    const seeds = data.bonus_seeds || 1;
                    const berriesAdded = addInventoryItem("berry", berries);
                    const seedsAdded = addInventoryItem("seed", seeds);
                    state.players[state.myId].held_item = getHeldItem();
                    const overflow = berriesAdded < berries || seedsAdded < seeds ? " (소지 한도로 일부 놓침)" : "";
                    spawnNotice(state.players[state.myId].x, state.players[state.myId].y, `🍒 열매 ${berriesAdded}개 · 🌱 씨앗 ${seedsAdded}개 획득!${overflow}`, "#ff6b81");
                }
            }
        } else if (data.type === "tree_updated") {
            const cx = data.tree.gx * TILE_SIZE + TILE_SIZE / 2;
            const cy = data.tree.gy * TILE_SIZE + TILE_SIZE / 2;

            if (data.action === "plant") {
                state.trees[data.key] = data.tree;
                spawnDigParticles(cx, cy);
                playPlantSound();
            } else if (data.action === "chop") {
                delete state.trees[data.key];
                spawnWoodChipParticles(cx, cy, 22);
                playTreeFallSound();
                if (data.chopper_id === state.myId && state.players[state.myId]) {
                    const logs = data.logs_gained || 2;
                    const saplings = data.saplings_gained || 0;
                    const logsAdded = addInventoryItem("log", logs);
                    if (saplings > 0) {
                        addInventoryItem("sapling", saplings);
                    }
                    state.players[state.myId].held_item = getHeldItem();
                    const msg = saplings > 0
                        ? `🪵 원목 ${logsAdded}개 · 🌲 묘목 ${saplings}개 획득!`
                        : `🪵 벌목 완료! 원목 ${logsAdded}개 획득!`;
                    spawnNotice(state.players[state.myId].x, state.players[state.myId].y, msg, "#ffeaa7");
                }
            }
        } else if (data.type === "stone_mined") {
            if (data.miner_id === state.myId && state.players[state.myId]) {
                const added = addInventoryItem("stone", data.amount);
                state.players[state.myId].held_item = getHeldItem();
                spawnNotice(state.players[state.myId].x, state.players[state.myId].y, `🪨 돌 ${added}개 획득!`, "#dfe6e9");
            }
        } else if (data.type === "drops_updated") {
            if (Object.keys(data.drops).length === 0) {
                delete state.droppedItems[data.key];
            } else {
                state.droppedItems[data.key] = data.drops;
            }
        } else if (data.type === "drops_picked") {
            delete state.droppedItems[data.key];
            if (data.picker_id === state.myId && state.players[state.myId]) {
                const gainedTexts = [];
                const nameMap = { seed: "씨앗", sapling: "묘목", log: "원목", berry: "열매", stone: "돌" };
                for (const [itemId, count] of Object.entries(data.items)) {
                    const added = addInventoryItem(itemId, count);
                    gainedTexts.push(`${nameMap[itemId] || itemId} ${added}개`);
                }
                state.players[state.myId].held_item = getHeldItem();
                playPlantSound();
                spawnNotice(state.players[state.myId].x, state.players[state.myId].y, `🎒 ${gainedTexts.join(", ")} 주움!`, "#55efc4");
            }
        } else if (data.type === "workbench_built") {
            state.structures[data.key] = data.structure;
            if (!data.drops || Object.keys(data.drops).length === 0) {
                delete state.droppedItems[data.key];
            } else {
                state.droppedItems[data.key] = data.drops;
            }
            const cx = data.structure.gx * TILE_SIZE + TILE_SIZE / 2;
            const cy = data.structure.gy * TILE_SIZE + TILE_SIZE / 2;
            spawnWoodChipParticles(cx, cy, 24);
            playBuildCompleteSound();
            if (state.myId && state.players[state.myId]) {
                spawnNotice(cx, cy, "🛠️ 제작대가 완성되었습니다! [Space]로 설계도 열기", "#ffeaa7");
            }
        } else if (data.type === "blueprint_placed") {
            state.blueprints[data.blueprint.id] = data.blueprint;
            if (data.blueprint.type === "mine" && data.blueprint.placer_id === state.myId) {
                state.mineBlueprintOwned = false;
                state.mineBlueprintPlacementPending = false;
                renderCraftUi();
                renderShopUi();
            }
            playPlantSound();
        } else if (data.type === "blueprint_placement_failed") {
            if (data.bp_type === "mine") {
                state.mineBlueprintPlacementPending = false;
                renderCraftUi();
                if (state.myId && state.players[state.myId]) {
                    spawnNotice(state.players[state.myId].x, state.players[state.myId].y, "설치할 수 없는 위치입니다. 광산 설계도는 보관되어 있습니다.", "#ff7675");
                }
            }
        } else if (data.type === "blueprint_crafting_started") {
            state.blueprints[data.blueprint.id] = data.blueprint;
            // 클라이언트 기준 시간으로 보정하여 부드러운 게이지 표시
            state.blueprints[data.blueprint.id].local_start = Date.now();
            state.droppedItems = data.dropped_items || {};
            playTillCompleteSound();
            if (state.myId && state.players[state.myId]) {
                const bpName = data.blueprint.type === "mine" ? "광산" : "상점";
                spawnNotice(state.players[state.myId].x, state.players[state.myId].y, `🔨 모든 재료 투입 완료! ${bpName} 건설 중...`, "#74b9ff");
            }
        } else if (data.type === "structure_built") {
            delete state.blueprints[data.bp_id];
            state.structures[data.key] = data.structure;
            const cx = (data.structure.gx + data.structure.w / 2) * TILE_SIZE;
            const cy = (data.structure.gy + data.structure.h / 2) * TILE_SIZE;
            spawnWoodChipParticles(cx, cy, 32);
            playBuildCompleteSound();
            if (state.myId && state.players[state.myId]) {
                const structureName = data.structure.type === "mine" ? "광산" : "상점";
                spawnNotice(cx, cy, `🏗️ ${structureName} 건축물이 완공되었습니다!`, "#81ecec");
            }
        } else if (data.type === "player_chat") {
            if (state.players[data.id]) {
                state.players[data.id].chat = data.text;
                state.players[data.id].chatExpire = Date.now() + 4000;
                appendChatMessage(state.players[data.id].name, data.text);
                playChatSound();
            }
        } else if (data.type === "play_youtube") {
            setYoutubeVideo(data.video_id, data.sender);
        } else if (data.type === "player_left") {
            delete state.players[data.id];
        }
    };
}

function appendChatMessage(name, text) {
    const message = document.createElement("div");
    message.className = "chat-message";
    const playerName = document.createElement("strong");
    playerName.textContent = name;
    const messageText = document.createElement("span");
    messageText.textContent = text;
    message.append(playerName, messageText);
    chatLog.appendChild(message);
    while (chatLog.childElementCount > 5) {
        chatLog.firstElementChild.remove();
    }
}

export function initJoin() {
    joinBtn.addEventListener("click", joinGame);
    nicknameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") joinGame();
    });
}
