// 작물 단계 렌더링
import { ctx } from "../dom.js";

export function drawCropStage(centerX, centerY, stage) {
    if (stage === 1) {
        ctx.fillStyle = "#ffcc99";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 2, 0, Math.PI * 2);
        ctx.fill();
    } else if (stage === 2) {
        ctx.fillStyle = "#4cd137";
        ctx.fillRect(centerX - 1, centerY - 5, 2, 7);
        ctx.beginPath();
        ctx.ellipse(centerX - 4, centerY - 5, 3.5, 2, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(centerX + 4, centerY - 5, 3.5, 2, 0.4, 0, Math.PI * 2);
        ctx.fill();
    } else if (stage === 3 || stage === 4) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 6, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#218c74";
        ctx.beginPath();
        ctx.arc(centerX, centerY - 1, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#33d9b2";
        ctx.beginPath();
        ctx.arc(centerX - 3, centerY - 3, 6.5, 0, Math.PI * 2);
        ctx.arc(centerX + 3.5, centerY - 2, 6, 0, Math.PI * 2);
        ctx.arc(centerX, centerY - 5, 6, 0, Math.PI * 2);
        ctx.fill();

        if (stage === 4) {
            const berries = [
                { dx: -4.5, dy: -3.5 },
                { dx: 4.5,  dy: -2.5 },
                { dx: -1.5, dy: 2.5 },
                { dx: 2.5,  dy: -6.5 }
            ];
            for (const b of berries) {
                ctx.fillStyle = "#ff3f34";
                ctx.beginPath();
                ctx.arc(centerX + b.dx, centerY + b.dy, 2.4, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ffdd59";
                ctx.fillRect(centerX + b.dx - 1, centerY + b.dy - 1, 1.2, 1.2);
            }
        }
    }
}
