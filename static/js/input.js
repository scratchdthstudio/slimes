// 키보드 입력 처리
import { handleDropItem, handleEatBerry, handlePickupItems, handleSpaceInteraction } from "./actions.js";
import { blueprintNextBtn, blueprintPrevBtn, chatInput, craftModal, loginOverlay, shopModal, ytPlayBtn, ytUrlInput } from "./dom.js";
import { selectInventorySlot } from "./inventory.js";
import { stopChoppingMinigame, stopMiningMinigame, stopWateringMinigame } from "./minigames.js";
import { keys, state } from "./state.js";

export function initInput() {
    window.addEventListener("keydown", (e) => {
        if (document.activeElement === chatInput) {
            if (e.key === "Enter") {
                const text = chatInput.value.trim();
                if (text && state.ws && state.ws.readyState === WebSocket.OPEN) {
                    state.ws.send(JSON.stringify({ type: "chat", text: text }));
                }
                chatInput.value = "";
                chatInput.blur();
            }
            return;
        }

        if (document.activeElement === ytUrlInput) {
            if (e.key === "Enter") {
                ytPlayBtn.click();
                ytUrlInput.blur();
            }
            return;
        }

        if (e.key === "Enter" && loginOverlay.style.display === "none") {
            chatInput.focus();
            e.preventDefault();
            return;
        }

        if (e.code === "Escape") {
            if (state.isWateringMode) stopWateringMinigame();
            if (state.isChoppingMode) stopChoppingMinigame();
            if (state.isMiningMode) stopMiningMinigame();
            if (craftModal.style.display === "block") craftModal.style.display = "none";
            if (shopModal.style.display === "block") shopModal.style.display = "none";
            if (state.placingBlueprintType) state.placingBlueprintType = null;
            return;
        }

        // 모달이 열려 있을 때는 게임 조작 차단
        if (craftModal.style.display === "block") {
            if (e.code === "ArrowLeft") blueprintPrevBtn.click();
            if (e.code === "ArrowRight") blueprintNextBtn.click();
            return;
        }
        if (shopModal.style.display === "block") {
            return;
        }

        if (state.hunger <= 0 && e.code !== "KeyE" && !(state.isMiningMode && e.code === "Space")) return;

        if (!state.isWateringMode && !state.isChoppingMode && !state.isMiningMode && loginOverlay.style.display === "none") {
            if (["Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7"].includes(e.code)) {
                const idx = parseInt(e.code.replace("Digit", ""), 10) - 1;
                selectInventorySlot(idx);
                return;
            }
            if (e.code === "KeyQ" && !keys["KeyQ"]) {
                handleDropItem();
            }
            if (e.code === "KeyE" && !keys["KeyE"]) {
                handlePickupItems();
            }
            if (e.code === "KeyF" && !keys["KeyF"]) {
                handleEatBerry();
            }
        }

        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
            e.preventDefault();
        }

        if (e.code === "Space" && !keys["Space"] && loginOverlay.style.display === "none") {
            handleSpaceInteraction();
        }

        keys[e.code] = true;
    });

    window.addEventListener("keyup", (e) => {
        keys[e.code] = false;
    });

    window.addEventListener("blur", () => {
        for (const k in keys) keys[k] = false;
    });
}
