// 플레이어(슬라임) 및 Y좌표 정렬 렌더링
import { playSlimeMoveSound } from "../audio.js";
import { TILE_SIZE } from "../config.js";
import { ctx } from "../dom.js";
import { spawnDigParticles, spawnMoveParticles, spawnWaterParticles } from "../effects.js";
import { drawItemIcon } from "./icons.js";
import { drawStructureEntity } from "./structures.js";
import { drawTreeEntity } from "./trees.js";
import { state } from "../state.js";

export const slimeImg = new Image();
slimeImg.src = "/static/Sprite-0003-Sheet.png";

export function drawItemInsideSlime(itemId, centerX, centerY, now, isSquashed) {
    if (!itemId) return;
    ctx.save();
    ctx.globalAlpha = 0.68;
    const bobY = Math.sin(now / 180) * 1.5;
    const scale = isSquashed ? 0.88 : 0.95;
    drawItemIcon(ctx, itemId, centerX, centerY + 3 + bobY, scale, true);
    ctx.restore();
}

export function drawEntitiesSorted() {
    const now = Date.now();
    const renderQueue = [];

    for (const key in state.structures) {
        const s = state.structures[key];
        const sy = (s.gy + s.h) * TILE_SIZE - 4;
        renderQueue.push({ type: "structure", y: sy, data: s });
    }

    for (const key in state.trees) {
        const t = state.trees[key];
        const ty = t.gy * TILE_SIZE + TILE_SIZE * 0.72;
        renderQueue.push({ type: "tree", y: ty, data: t });
    }

    for (const id in state.players) {
        const p = state.players[id];
        renderQueue.push({ type: "player", y: p.y + 12, data: p });
    }

    renderQueue.sort((a, b) => a.y - b.y);

    const frameCount = 5;
    const frameW = slimeImg.complete && slimeImg.naturalWidth > 0 ? slimeImg.naturalWidth / frameCount : 16;
    const frameH = slimeImg.complete && slimeImg.naturalHeight > 0 ? slimeImg.naturalHeight : 16;
    const drawScale = 2.2;
    const baseW = frameW * drawScale;
    const baseH = frameH * drawScale;

    for (const item of renderQueue) {
        if (item.type === "structure") {
            drawStructureEntity(item.data);
            continue;
        }
        if (item.type === "tree") {
            drawTreeEntity(item.data, now);
            continue;
        }

        const p = item.data;
        if (!slimeImg.complete || slimeImg.naturalWidth === 0) continue;

        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + baseH * 0.35, baseW * 0.38, baseH * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();

        if (p.boosted) {
            ctx.save();
            ctx.strokeStyle = "rgba(255, 107, 129, 0.85)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + baseH * 0.25, baseW * 0.48 + Math.sin(now / 80) * 3, baseH * 0.2, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        const animSpeed = p.boosted ? 105 : 150;
        const animStep = Math.floor(now / animSpeed) % 2;
        let frameIndex = p.dir || 0;
        let drawW = baseW;
        let drawH = baseH;
        let offsetY = 0;

        if (p.digging) {
            frameIndex = 4;
            const shakeX = Math.sin(now / 30) * 2.5;
            ctx.drawImage(
                slimeImg,
                frameIndex * frameW, 0, frameW, frameH,
                p.x - drawW / 2 + shakeX, p.y - drawH / 2 + 4, drawW, drawH
            );

            drawItemInsideSlime(p.held_item, p.x + shakeX, p.y + 5, now, true);

            if (p.id === state.myId) {
                const gx = Math.floor(p.x / TILE_SIZE);
                const gy = Math.floor((p.y + 10) / TILE_SIZE);
                ctx.strokeStyle = "rgba(255, 234, 167, 0.85)";
                ctx.lineWidth = 2;
                ctx.strokeRect(gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);

                const barW = 44;
                const barH = 6;
                ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
                ctx.fillRect(p.x - barW / 2, p.y + baseH * 0.45, barW, barH);
                ctx.fillStyle = "#c68b38";
                ctx.fillRect(p.x - barW / 2, p.y + baseH * 0.45, barW * (state.digProgress / 100), barH);
            } else if (Math.random() < 0.25) {
                spawnDigParticles(p.x, p.y);
            }
        } else {
            let isSquashed = false;
            if (p.watering || p.chopping) {
                drawW = baseW * (1 + Math.sin(now / 90) * 0.08);
                drawH = baseH * (1 - Math.sin(now / 90) * 0.08);
                if (p.id !== state.myId && p.watering && Math.random() < 0.15) {
                    spawnWaterParticles(p.x, p.y + 8, 2);
                }
            } else if (p.moving) {
                if (animStep === 1) {
                    drawW = baseW * 1.16;
                    drawH = baseH * 0.82;
                    offsetY = baseH * 0.09;
                    isSquashed = true;
                } else {
                    offsetY = -4;
                }

                if (p.lastAnimStep !== animStep) {
                    p.lastAnimStep = animStep;
                    if (animStep === 0) {
                        spawnMoveParticles(p.x, p.y, p.boosted);
                        if (p.id === state.myId) {
                            playSlimeMoveSound(p.boosted);
                        }
                    }
                }
            } else {
                p.lastAnimStep = -1;
            }

            ctx.drawImage(
                slimeImg,
                frameIndex * frameW, 0, frameW, frameH,
                p.x - drawW / 2, p.y - drawH / 2 + offsetY, drawW, drawH
            );

            drawItemInsideSlime(p.held_item, p.x, p.y + offsetY, now, isSquashed);
        }

        ctx.font = "bold 13px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        const nameY = p.y - baseH / 2 - 8;

        const displayName = p.boosted ? `🍒${p.name}` : p.name;
        const nameWidth = ctx.measureText(displayName).width + 10;
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(p.x - nameWidth / 2, nameY - 13, nameWidth, 17);

        ctx.fillStyle = p.boosted ? "#ff6b81" : ((p.id === state.myId) ? "#a3cb38" : "#ffffff");
        ctx.fillText(displayName, p.x, nameY);

        if (p.chat && p.chatExpire && now < p.chatExpire) {
            ctx.font = "14px 'Malgun Gothic', sans-serif";
            const textWidth = ctx.measureText(p.chat).width;
            const boxW = textWidth + 18;
            const boxH = 26;
            const boxX = p.x - boxW / 2;
            const boxY = nameY - 42;

            ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, 8);
            ctx.fill();
            ctx.strokeStyle = "#2f3640";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p.x - 5, boxY + boxH);
            ctx.lineTo(p.x + 5, boxY + boxH);
            ctx.lineTo(p.x, boxY + boxH + 6);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#1e272e";
            ctx.fillText(p.chat, p.x, boxY + 18);
        }
    }
}
