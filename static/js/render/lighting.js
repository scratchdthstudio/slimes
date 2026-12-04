// 시간대별 햇빛 & 밤 조명 오버레이
import { canvas, ctx } from "../dom.js";
import { camera, state } from "../state.js";

export function drawSunlightLighting() {
    let tintColor = null;
    let darknessAlpha = 0;

    if (state.gameHour >= 5 && state.gameHour < 8) {
        const t = (state.gameHour - 5) / 3;
        tintColor = `rgba(255, 195, 113, ${0.22 * (1 - t * 0.5)})`;
    } else if (state.gameHour >= 8 && state.gameHour < 16) {
        const sunGrad = ctx.createRadialGradient(
            canvas.width * 0.85, canvas.height * 0.1, 40,
            canvas.width * 0.5, canvas.height * 0.5, 750
        );
        sunGrad.addColorStop(0, "rgba(255, 250, 205, 0.22)");
        sunGrad.addColorStop(1, "rgba(255, 250, 205, 0.0)");
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        return;
    } else if (state.gameHour >= 16 && state.gameHour < 20) {
        const t = (state.gameHour - 16) / 4;
        tintColor = `rgba(235, 110, 65, ${0.28 * Math.sin(t * Math.PI)})`;
        darknessAlpha = t * 0.48;
    } else {
        darknessAlpha = 0.52;
    }

    if (tintColor) {
        ctx.fillStyle = tintColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (darknessAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(12, 20, 42, ${darknessAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.globalCompositeOperation = "destination-out";
        for (const id in state.players) {
            const p = state.players[id];
            const sx = p.x - camera.x;
            const sy = p.y - camera.y;
            const lightGrad = ctx.createRadialGradient(sx, sy, 15, sx, sy, 110);
            lightGrad.addColorStop(0, "rgba(0, 0, 0, 0.75)");
            lightGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = lightGrad;
            ctx.beginPath();
            ctx.arc(sx, sy, 110, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
