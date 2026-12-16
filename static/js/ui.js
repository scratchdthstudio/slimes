// 제작대/상점 모달 및 시간 HUD
import { blueprintNextBtn, blueprintPageLabel, blueprintPrevBtn, buyMineBlueprintBtn, buySaplingBtn, clockText, closeCraftBtn, closeShopBtn, craftModal, dayText, goldCount, hungerPips, hungerValue, selectMineBpBtn, selectShopBpBtn, sellBerryBtn, sellLogBtn, sellStoneBtn, shopBerryCount, shopGoldCount, shopLogCount, shopModal, shopStoneCount, splitButton, sunIcon } from "./dom.js";
import { spawnNotice } from "./effects.js";
import { addInventoryItem, getAvailableCapacity, inventory, renderInventoryUI } from "./inventory.js";
import { state } from "./state.js";

let blueprintPage = 0;

export function initModals() {
    closeCraftBtn.addEventListener("click", () => {
        craftModal.style.display = "none";
    });
    blueprintPrevBtn.addEventListener("click", () => showBlueprintPage(blueprintPage - 1));
    blueprintNextBtn.addEventListener("click", () => showBlueprintPage(blueprintPage + 1));

    selectShopBpBtn.addEventListener("click", () => {
        craftModal.style.display = "none";
        state.placingBlueprintType = "shop";
        if (state.myId && state.players[state.myId]) {
            spawnNotice(state.players[state.myId].x, state.players[state.myId].y, "📐 원하는 위치로 이동 후 [Space]로 상점 설계도 배치! (취소: ESC)", "#74b9ff");
        }
    });

    selectMineBpBtn.addEventListener("click", () => {
        if (!state.mineBlueprintOwned || state.mineBlueprintPlacementPending) return;
        craftModal.style.display = "none";
        state.placingBlueprintType = "mine";
        if (state.myId && state.players[state.myId]) {
            const me = state.players[state.myId];
            spawnNotice(me.x, me.y, "광산 설계도를 선택했습니다. 원하는 위치에서 Space로 설치하세요. (취소: ESC)", "#ffeaa7");
        }
    });

    closeShopBtn.addEventListener("click", () => {
        shopModal.style.display = "none";
    });

    sellBerryBtn.addEventListener("click", () => sellItem("berry", 1, 1));
    sellLogBtn.addEventListener("click", () => sellItem("log", 5, 1));
    sellStoneBtn.addEventListener("click", () => sellItem("stone", 10, 1));
    buySaplingBtn.addEventListener("click", buySapling);
    buyMineBlueprintBtn.addEventListener("click", buyMineBlueprint);
    splitButton.addEventListener("click", splitSlime);
    updateSurvivalHud();
    renderCraftUi();
    renderShopUi();
}

function showBlueprintPage(page) {
    const pages = Array.from(craftModal.querySelectorAll("[data-blueprint-page]"));
    blueprintPage = (page + pages.length) % pages.length;
    pages.forEach((element, index) => {
        element.hidden = index !== blueprintPage;
        element.setAttribute("aria-hidden", String(index !== blueprintPage));
    });
    blueprintPageLabel.textContent = `${blueprintPage + 1} / ${pages.length}`;
}

function sellItem(itemId, price, amount) {
    if (state.hunger <= 0 || shopModal.style.display !== "block") return;
    const slot = inventory.find(item => item.id === itemId);
    if (!slot || slot.count < amount) return;

    slot.count -= amount;
    state.gold += price * amount;
    renderInventoryUI();
    renderShopUi();
    updateSurvivalHud();
}

function buySapling() {
    if (state.hunger <= 0 || shopModal.style.display !== "block" || state.gold < 30 ||
        getAvailableCapacity() < 1) return;

    const added = addInventoryItem("sapling", 1);
    if (added !== 1) return;
    state.gold -= 30;
    renderShopUi();
    updateSurvivalHud();
}

function buyMineBlueprint() {
    if (state.hunger <= 0 || shopModal.style.display !== "block" || state.gold < 100 || state.mineBlueprintOwned) return;
    state.gold -= 100;
    state.mineBlueprintOwned = true;
    renderShopUi();
    renderCraftUi();
    updateSurvivalHud();
    if (state.myId && state.players[state.myId]) {
        const me = state.players[state.myId];
        spawnNotice(me.x, me.y, "광산 설계도를 제작대에 보관했습니다. 제작대의 설계도 탭에서 사용하세요.", "#ffeaa7");
    }
}

export function renderCraftUi() {
    if (state.mineBlueprintPlacementPending) {
        selectMineBpBtn.disabled = true;
        selectMineBpBtn.textContent = "설계도 설치 확인 중...";
    } else if (state.mineBlueprintOwned) {
        selectMineBpBtn.disabled = false;
        selectMineBpBtn.textContent = "광산 설계도 설치하기";
    } else {
        selectMineBpBtn.disabled = true;
        selectMineBpBtn.textContent = "상점에서 광산 설계도를 구매하세요";
    }
}

function splitSlime() {
    if (state.hunger <= 0 || state.gameDay < 30) return;
    const milestone = Math.floor(state.gameDay / 30) * 30;
    if (milestone <= state.lastSplitMilestone || getAvailableCapacity() < 1) return;

    if (addInventoryItem("miniSlime", 1) !== 1) return;
    state.lastSplitMilestone = milestone;
    updateSurvivalHud();
    if (state.myId && state.players[state.myId]) {
        const me = state.players[state.myId];
        spawnNotice(me.x, me.y, "분열 성공! 미니 슬라임을 얻었습니다.", "#a3cb38");
    }
}

export function updateSurvivalHud() {
    hungerPips.innerHTML = "";
    for (let i = 0; i < 5; i++) {
        const pip = document.createElement("span");
        pip.className = "hunger-pip" + (i < state.hunger ? " filled" : "");
        hungerPips.appendChild(pip);
    }
    hungerValue.textContent = `${state.hunger}/5`;
    goldCount.textContent = state.gold;

    const milestone = Math.floor(state.gameDay / 30) * 30;
    const canSplit = state.hunger > 0 && state.gameDay >= 30 && milestone > state.lastSplitMilestone &&
        getAvailableCapacity() >= 1;
    splitButton.disabled = !canSplit;
    splitButton.textContent = canSplit ? "분열 가능!" : "30일마다 분열";
    renderShopUi();
}

export function renderShopUi() {
    const berries = inventory.find(item => item.id === "berry").count;
    const logs = inventory.find(item => item.id === "log").count;
    const stones = inventory.find(item => item.id === "stone").count;
    shopGoldCount.textContent = state.gold;
    shopBerryCount.textContent = berries;
    shopLogCount.textContent = logs;
    shopStoneCount.textContent = stones;
    sellBerryBtn.disabled = state.hunger <= 0 || berries < 1;
    sellLogBtn.disabled = state.hunger <= 0 || logs < 1;
    sellStoneBtn.disabled = state.hunger <= 0 || stones < 1;
    buySaplingBtn.disabled = state.hunger <= 0 || state.gold < 30 || getAvailableCapacity() < 1;
    buyMineBlueprintBtn.disabled = state.hunger <= 0 || state.gold < 100 || state.mineBlueprintOwned;
    buyMineBlueprintBtn.textContent = state.mineBlueprintOwned ? "제작대에 보관됨" : "설계도 구매";
    renderCraftUi();
}

export function updateTimeHud() {
    const hh = Math.floor(state.gameHour);
    const mm = Math.floor((state.gameHour - hh) * 60);
    const timeStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

    let period = "낮";
    let icon = "☀️";
    if (state.gameHour >= 5 && state.gameHour < 8) {
        period = "아침";
        icon = "🌅";
    } else if (state.gameHour >= 8 && state.gameHour < 17) {
        period = "한낮";
        icon = "☀️";
    } else if (state.gameHour >= 17 && state.gameHour < 20) {
        period = "노을";
        icon = "🌇";
    } else {
        period = "밤";
        icon = "🌙";
    }

    sunIcon.textContent = icon;
    dayText.textContent = `Day ${state.gameDay}`;
    clockText.textContent = `${timeStr} (${period})`;
    updateSurvivalHud();
}
