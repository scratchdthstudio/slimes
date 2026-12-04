// 제작대/상점 모달 및 시간 HUD
import { clockText, closeCraftBtn, closeShopBtn, craftModal, dayText, selectShopBpBtn, shopModal, sunIcon } from "./dom.js";
import { spawnNotice } from "./effects.js";
import { state } from "./state.js";

export function initModals() {
    closeCraftBtn.addEventListener("click", () => {
        craftModal.style.display = "none";
    });

    selectShopBpBtn.addEventListener("click", () => {
        craftModal.style.display = "none";
        state.placingBlueprintType = "shop";
        if (state.myId && state.players[state.myId]) {
            spawnNotice(state.players[state.myId].x, state.players[state.myId].y, "📐 원하는 위치로 이동 후 [Space]로 상점 설계도 배치! (취소: ESC)", "#74b9ff");
        }
    });

    closeShopBtn.addEventListener("click", () => {
        shopModal.style.display = "none";
    });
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
}
