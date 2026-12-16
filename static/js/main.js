// 진입점: 초기화, 이벤트 바인딩, 게임 루프
import { initSoundToggle } from "./audio.js";
import { canvas, ctx } from "./dom.js";
import { updateAndDrawEffects } from "./effects.js";
import { initInput } from "./input.js";
import { initJoin } from "./network.js";
import { drawBlueprintsAndPreview } from "./render/blueprints.js";
import { drawDroppedItems } from "./render/drops.js";
import { drawSunlightLighting } from "./render/lighting.js";
import { drawMinimap } from "./render/minimap.js";
import { drawEntitiesSorted } from "./render/players.js";
import { drawWorldAndFarmlands } from "./render/world.js";
import { camera, state } from "./state.js";
import { generateWorldTerrain } from "./terrain.js";
import { initModals } from "./ui.js?v=blueprint-navigation-1";
import { update } from "./update.js";
import { initUiTestMode } from "./ui-test.js";
import { initYoutube } from "./youtube.js";

export function gameLoop(now) {
    const dt = Math.min(0.1, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;

    update(dt);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    drawWorldAndFarmlands();
    drawBlueprintsAndPreview(Date.now());
    drawDroppedItems();
    updateAndDrawEffects();
    drawEntitiesSorted();
    ctx.restore();

    drawSunlightLighting();
    drawMinimap();

    requestAnimationFrame(gameLoop);
}

generateWorldTerrain(12345);
initSoundToggle();
initYoutube();
initModals();
if (new URLSearchParams(window.location.search).get("ui-test") === "1") {
    initUiTestMode();
} else {
    initJoin();
    initInput();
}

requestAnimationFrame(gameLoop);
