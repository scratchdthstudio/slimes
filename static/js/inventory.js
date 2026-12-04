// 인벤토리 & 핸드(슬롯) 시스템
import { inventoryBar } from "./dom.js";
import { drawItemIcon } from "./render/icons.js";
import { state } from "./state.js";

// 1: 물양동이, 2: 씨앗, 3: 묘목, 4: 원목, 5: 열매, 6: 미니 슬라임
export const inventory = [
    { id: "bucket",  name: "물양동이", count: null },
    { id: "seed",    name: "씨앗",     count: 5 },
    { id: "sapling", name: "묘목",     count: 3 },
    { id: "log",     name: "원목",     count: 0 },
    { id: "berry",   name: "열매",     count: 0 },
    { id: "miniSlime", name: "미니 슬라임", count: 0 }
];

export function getCarriedItemCount() {
    return inventory.reduce((total, slot) => total + (slot.count === null ? 0 : slot.count), 0);
}

export function getAvailableCapacity() {
    return state.hunger <= 3 ? Math.max(0, 2 - getCarriedItemCount()) : Infinity;
}

export function getHeldItem() {
    const slot = inventory[state.selectedSlot];
    if (!slot) return null;
    if (slot.count !== null && slot.count <= 0) return null;
    return slot.id;
}

export function addInventoryItem(itemId, amount) {
    if (!amount || amount <= 0) return 0;
    const slot = inventory.find(s => s && s.id === itemId);
    if (slot && slot.count !== null) {
        const accepted = Math.min(amount, getAvailableCapacity());
        if (accepted > 0) {
            slot.count += accepted;
            renderInventoryUI();
        }
        return accepted;
    }
    return 0;
}

export function renderInventoryUI() {
    inventoryBar.innerHTML = "";
    for (let i = 0; i < inventory.length; i++) {
        const slot = inventory[i];
        const div = document.createElement("div");
        div.className = "inv-slot" + (state.selectedSlot === i ? " selected" : "");
        div.onclick = () => selectInventorySlot(i);

        const numSpan = document.createElement("span");
        numSpan.className = "slot-num";
        numSpan.textContent = i + 1;
        div.appendChild(numSpan);

        if (slot && (slot.count === null || slot.count > 0)) {
            const iconCanvas = document.createElement("canvas");
            iconCanvas.width = 24;
            iconCanvas.height = 24;
            const ictx = iconCanvas.getContext("2d");
            drawItemIcon(ictx, slot.id, 12, 12, 1.0, false);
            div.appendChild(iconCanvas);

            const label = document.createElement("span");
            label.className = "slot-label";
            label.textContent = slot.name;
            div.appendChild(label);

            if (slot.count !== null) {
                const countSpan = document.createElement("span");
                countSpan.className = "slot-count";
                countSpan.textContent = slot.count;
                div.appendChild(countSpan);
            }
        }
        inventoryBar.appendChild(div);
    }
}

export function selectInventorySlot(index) {
    if (state.hunger <= 0 || index < 0 || index >= inventory.length) return;
    state.selectedSlot = index;
    renderInventoryUI();
    if (state.myId && state.players[state.myId]) {
        state.players[state.myId].held_item = getHeldItem();
    }
}
