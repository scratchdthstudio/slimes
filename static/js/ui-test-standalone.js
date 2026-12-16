const previewScreens = {
    login: "닉네임 입력과 입장 화면을 확인합니다.",
    game: "HUD와 인벤토리를 확인합니다. Enter 키로 말풍선 입력도 미리 볼 수 있습니다.",
    craft: "상점·광산 설계도와 재료 안내를 확인합니다.",
    shop: "판매·구매 항목과 보유 재화를 확인합니다.",
    watering: "물주기 키 입력과 진행 게이지를 확인합니다.",
    chopping: "벌목 키 입력과 진행 게이지를 확인합니다.",
    mining: "광산 타이밍 게이지와 성공 횟수를 확인합니다."
};

const previewInventory = [
    ["bucket", "물뿌리개", ""],
    ["seed", "씨앗", "8"],
    ["sapling", "묘목", "3"],
    ["log", "원목", "12"],
    ["berry", "열매", "6"],
    ["miniSlime", "미니 슬라임", "1"],
    ["stone", "돌", "4"]
];
const previewSprites = {
    bucket: ["................","...........bbbb.","..........bCCCCb",".........bBCCCCb","........bBBBBBb.",".......bBBBBBBb.","...bbbb.bBBBBBb.",".bBBb..bBBBBBBb.","bB..Bb.bBWWWWb..","bB..Bb.bBWWWWb..","bB..Bb.bBWWWWb..",".bBBb..bBCCCCb..","..bbb...bBBBBBBb",".......bBBBBBBb.","........bbbbbb..","................"],
    seed: ["................","................",".......gg.......","......gGgg......",".....gGgGg......","......gGgg......",".......gg.......",".......bb.......","......bBBb......",".....bBWWBb.....","....bBWWWWBb....","....bBWWWWBb....",".....bBBBBb.....","......bbbb......","................","................"],
    sapling: [".......gg.......","......gGGg......",".....gGgGGg.....","....gGGgGGGg....","...gGGGGgGGGg...","...gGGgGGGGGg...","....gGGGGgGGg....",".....gGGGGGg.....",".......bb.......",".......bBb.......",".......bBb.......",".......bBb.......","......bBBBb......",".....bBWWWBb.....","....bBWWWWWBb....","...bbbbbbbbbb...."],
    log: ["................","...bbbbbbbbbb...","..bBBBBBBBBBBb..",".bBWWBBBBBBBBbO.",".bBBBBBBBBBBBbO.","..bbbbbbbbbbbb..",".bBBBBBBBBBBBBb.","bBWWBBBBBBBBbOO.","bBBBBBBBBBBBbOO.","...bbbbbbbbbb...","..bBBBBBBBBBBb..",".bBWWBBBBBBBBbO.",".bBBBBBBBBBBBbO.","..bbbbbbbbbbbb..","...bbbbbbbbbb...","................"],
    berry: ["................",".......gg.......","......gGGg......",".....ggGgg.......","....bbbb.........","...bRRRbb........","..bRRRRRbb.......",".bRWWRRRRRb......",".bRRWWRRRRRb.....","bRRRRRRRRRRRb....","bRWWRRRRRRRRRb...","bRRRRRRRRRRRRb...",".bRRRRRRRRRRb....","..bRRRRRRRRb.....","...bbbbbbbb......","................"],
    stone: ["................",".......ssss.....",".....ssSSSSs....","....sSSSSSSSs...","...sSSSWWSSSSs..","..sSSSSWWSSSSSs.",".sSSSSSSSSSSSSSs","sSSSSSSSSBSSSSSss","sSSSSSBBSSSSSSSss","sSSSSSSSSSSSSSSSs",".sSSSSSSSSSSSSSs.","..sSSSSSSSSSSSs..","...ssSSSSSSSss...",".....sssssss.....","................","................"],
    blueprint: ["..bbbbbbbbbbbb..",".bBBBBBBBBBBBBb.","bBWWWWWWWWWWWWBb","bBWWbBBBBbWWWWBb","bBWWbBWWBbWWWWBb","bBWWbBWWBbWWWWBb","bBWWbBBBBbWWWWBb","bBWWWWbWWWWWWWBb","bBWWWWbWWWWWWWBb","bBWWWWBBBBBWWWBb","bBWWWWbWWWWWWWBb","bBWWWWbWWWWWWWBb","bBWWWWWWWWWWWWBb",".bBBBBBBBBBBBBb.","..bbbbbbbbbbbb..","................"],
    miniSlime: ["................",".......gg.......","......gGGg......","....ggGGGGgg....","...gGGGGGGGGg...","..gGLLGGGGLLGg..",".gGLLLGGGGLLLGg.","gGGGGGGGGGGGGGGg","gGGeeGGGGeeGGGGg","gGGeeGGGGeeGGGGg","gGGGGGGGGGGGGGGg",".gGGGGGGGGGGGGg.","..gGGGGGGGGGGg..","...ggGGGGGGgg...",".....gggggg.....","................"]
};
const previewColors = {
    b: "#553b2b", B: "#8a5d3b", w: "#d8ad72", W: "#f0d7a5",
    g: "#536b35", G: "#83a34d", r: "#ad493e", R: "#d96950",
    c: "#63a6b0", C: "#8fc7c6", s: "#555c50", S: "#9da897",
    o: "#6d472e", O: "#d8ad72", L: "#b2d774", e: "#455238"
};

const screenOverlays = {
    craft: "craft-modal",
    shop: "shop-modal",
    watering: "watering-modal",
    chopping: "chopping-modal",
    mining: "mining-modal"
};

const panel = document.getElementById("ui-test-panel");
const description = document.getElementById("ui-test-description");
const inventoryBar = document.getElementById("inventory-bar");
const isPreview = new URLSearchParams(window.location.search).get("ui-test") === "1";

function drawPreviewIcon(context, itemId) {
    const sprite = previewSprites[itemId];
    if (!sprite) return;
    context.imageSmoothingEnabled = false;
    sprite.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (!previewColors[pixel]) return;
        context.fillStyle = previewColors[pixel];
        context.fillRect(x * 2, y * 2, 2, 2);
    }));
}

if (isPreview) {
    panel.hidden = false;
    document.body.classList.add("ui-test-mode");

    document.getElementById("hunger-value").textContent = "3/5";
    document.getElementById("hunger-pips").innerHTML =
        '<span class="hunger-pip filled"></span><span class="hunger-pip filled"></span>' +
        '<span class="hunger-pip filled"></span><span class="hunger-pip"></span><span class="hunger-pip"></span>';
    document.getElementById("gold-count").textContent = "245";
    document.getElementById("shop-gold-count").textContent = "245";
    document.getElementById("split-button").disabled = false;
    document.getElementById("split-button").textContent = "분열 가능!";
    document.getElementById("shop-berry-count").textContent = "6";
    document.getElementById("shop-log-count").textContent = "12";
    document.getElementById("shop-stone-count").textContent = "4";
    document.getElementById("day-text").textContent = "Day 30";
    document.getElementById("clock-text").textContent = "14:00 (한낮)";
    document.getElementById("select-mine-bp-btn").disabled = false;
    document.getElementById("select-mine-bp-btn").textContent = "광산 설계도 설치하기";

    previewInventory.forEach((item, index) => {
        const slot = document.createElement("div");
        slot.className = `inv-slot${index === 0 ? " selected" : ""}`;
        const number = document.createElement("span");
        number.className = "slot-num";
        number.textContent = index + 1;
        slot.appendChild(number);

        const icon = document.createElement("canvas");
        icon.className = "item-pixel-icon";
        icon.width = 32;
        icon.height = 32;
        drawPreviewIcon(icon.getContext("2d"), item[0]);
        slot.appendChild(icon);

        const label = document.createElement("span");
        label.className = "slot-label";
        label.textContent = item[1];
        slot.appendChild(label);

        if (item[2]) {
            const count = document.createElement("span");
            count.className = "slot-count";
            count.textContent = item[2];
            slot.appendChild(count);
        }
        inventoryBar.appendChild(slot);
    });
    document.querySelectorAll("[data-item-icon]").forEach(icon => {
        drawPreviewIcon(icon.getContext("2d"), icon.dataset.itemIcon);
    });

    panel.querySelectorAll("[data-ui-screen]").forEach(button => {
        button.addEventListener("click", () => {
            const name = button.dataset.uiScreen;
            const isLogin = name === "login";

            document.getElementById("login-overlay").style.display = isLogin ? "flex" : "none";
            document.getElementById("top-left-ui").style.display = isLogin ? "none" : "flex";
            document.getElementById("time-hud").style.display = isLogin ? "none" : "flex";
            document.getElementById("survival-hud").style.display = isLogin ? "none" : "flex";
            inventoryBar.style.display = isLogin ? "none" : "flex";
            document.getElementById("chat-bar").style.display = "none";

            Object.entries(screenOverlays).forEach(([screen, id]) => {
                document.getElementById(id).style.display = screen === name ? "block" : "none";
            });
            if (name === "watering") {
                document.getElementById("target-key-box").textContent = "G";
                document.getElementById("water-bar-fill").style.width = "42%";
                document.getElementById("watering-sub").textContent = "42% (취소: ESC)";
            } else if (name === "chopping") {
                document.getElementById("chop-bar-fill").style.width = "58%";
                document.getElementById("chopping-sub").textContent = "58% (Space 연타 · 취소: ESC)";
            } else if (name === "mining") {
                document.getElementById("mine-gauge-cursor").style.left = "62%";
                document.getElementById("mine-target-zone").style.left = "52%";
                document.getElementById("mining-sub").textContent =
                    "성공 3/5 · Space로 초록색 구간 맞추기 (취소: ESC)";
            }

            panel.querySelectorAll("[data-ui-screen]").forEach(item => {
                item.setAttribute("aria-pressed", String(item === button));
            });
            description.textContent = previewScreens[name];
        });
    });

    document.getElementById("ui-test-exit").addEventListener("click", () => {
        window.history.replaceState(null, "", window.location.pathname);
        document.querySelector('[data-ui-screen="login"]').click();
        panel.hidden = true;
    });

    window.addEventListener("keydown", event => {
        const chatInput = document.getElementById("chat-input");
        const chatBar = document.getElementById("chat-bar");
        if (event.key === "Enter" && document.activeElement !== chatInput &&
            document.getElementById("login-overlay").style.display === "none" &&
            !Object.values(screenOverlays).some(id => document.getElementById(id).style.display === "block")) {
            chatBar.style.left = "50%";
            chatBar.style.top = "58%";
            chatBar.style.display = "flex";
            requestAnimationFrame(() => chatBar.classList.add("is-open"));
            chatInput.focus();
            event.preventDefault();
        } else if (document.activeElement === chatInput &&
                   (event.key === "Enter" || event.key === "Escape")) {
            if (event.key === "Escape") chatInput.value = "";
            chatInput.blur();
            chatBar.classList.remove("is-open");
            chatBar.style.display = "none";
        }
    });

    document.querySelector('[data-ui-screen="game"]').click();
}
