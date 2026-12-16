import { inventory, renderInventoryUI } from "./inventory.js";
import { renderShopUi, updateTimeHud } from "./ui.js?v=blueprint-navigation-1";
import { state } from "./state.js";

const screens = {
    login: {
        description: "닉네임 입력과 입장 화면을 확인합니다.",
        overlay: null
    },
    game: {
        description: "HUD, 인벤토리, 채팅과 주크박스를 확인합니다.",
        overlay: null
    },
    craft: {
        description: "상점·광산 설계도와 재료 안내를 확인합니다.",
        overlay: "craft-modal"
    },
    shop: {
        description: "판매·구매 항목과 보유 재화를 확인합니다.",
        overlay: "shop-modal"
    },
    watering: {
        description: "물주기 키 입력과 진행 게이지를 확인합니다.",
        overlay: "watering-modal"
    },
    chopping: {
        description: "벌목 키 입력과 진행 게이지를 확인합니다.",
        overlay: "chopping-modal"
    },
    mining: {
        description: "광산 타이밍 게이지와 성공 횟수를 확인합니다.",
        overlay: "mining-modal"
    }
};

function showScreen(screenName, panel, description) {
    const screen = screens[screenName];
    if (!screen) return;

    document.getElementById("login-overlay").style.display = screenName === "login" ? "flex" : "none";
    document.getElementById("top-left-ui").style.display = screenName === "login" ? "none" : "flex";
    document.getElementById("time-hud").style.display = screenName === "login" ? "none" : "flex";
    document.getElementById("survival-hud").style.display = screenName === "login" ? "none" : "flex";
    document.getElementById("inventory-bar").style.display = screenName === "login" ? "none" : "flex";
    document.getElementById("chat-bar").style.display = screenName === "login" ? "none" : "flex";
    document.getElementById("youtube-panel").style.display = screenName === "login" ? "none" : "flex";

    for (const [name, item] of Object.entries(screens)) {
        if (item.overlay) {
            document.getElementById(item.overlay).style.display = name === screenName ? "block" : "none";
        }
    }

    if (screenName === "watering") {
        document.getElementById("target-key-box").textContent = "G";
        document.getElementById("water-bar-fill").style.width = "42%";
        document.getElementById("watering-sub").textContent = "42% (취소: ESC)";
    } else if (screenName === "chopping") {
        document.getElementById("chop-bar-fill").style.width = "58%";
        document.getElementById("chopping-sub").textContent = "58% (Space 연타 · 취소: ESC)";
    } else if (screenName === "mining") {
        document.getElementById("mine-gauge-cursor").style.left = "62%";
        document.getElementById("mine-target-zone").style.left = "52%";
        document.getElementById("mining-sub").textContent = "성공 3/5 · Space로 초록색 구간 맞추기 (취소: ESC)";
    }

    panel.querySelectorAll("[data-ui-screen]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.uiScreen === screenName));
    });
    description.textContent = screen.description;
}

export function initUiTestMode() {
    const panel = document.getElementById("ui-test-panel");
    const description = document.getElementById("ui-test-description");
    const exitButton = document.getElementById("ui-test-exit");

    document.body.classList.add("ui-test-mode");
    panel.hidden = false;

    state.hunger = 3;
    state.gold = 245;
    state.gameDay = 30;
    state.gameHour = 14;
    state.mineBlueprintOwned = true;
    inventory.find(item => item.id === "seed").count = 8;
    inventory.find(item => item.id === "sapling").count = 3;
    inventory.find(item => item.id === "log").count = 12;
    inventory.find(item => item.id === "berry").count = 6;
    inventory.find(item => item.id === "miniSlime").count = 1;
    inventory.find(item => item.id === "stone").count = 4;

    renderInventoryUI();
    renderShopUi();
    updateTimeHud();

    panel.querySelectorAll("[data-ui-screen]").forEach(button => {
        button.addEventListener("click", () => {
            showScreen(button.dataset.uiScreen, panel, description);
        });
    });
    exitButton.addEventListener("click", () => {
        window.location.assign(window.location.pathname);
    });

    showScreen("game", panel, description);
}
