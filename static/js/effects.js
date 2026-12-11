// 파티클 및 플로팅 알림
import { ctx } from "./dom.js";

export const particles = [];
export const floatingNotices = [];

export function spawnNotice(x, y, text, color = "#ff7675") {
    floatingNotices.push({
        x: x,
        y: y - 35,
        text: text,
        color: color,
        alpha: 1.0
    });
}

export function spawnMoveParticles(x, y, isBoosted = false) {
    const colors = isBoosted
        ? ["#ff7675", "#ffeaa7", "#ff4757", "#ffffff"]
        : ["#dcedc8", "#ffffff", "#aed581", "#f1f8e9"];
    const count = isBoosted ? 6 : 4;
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x + (Math.random() - 0.5) * 18,
            y: y + 14 + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 2.5,
            vy: -Math.random() * 1.6 - 0.4,
            size: Math.random() * 4 + 2.5,
            alpha: 1.0,
            decay: 0.035,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function spawnDigParticles(x, y) {
    const colors = ["#8a5a24", "#c68b38", "#a66d1e", "#5c3811", "#78b159"];
    for (let i = 0; i < 6; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.2 + 1.2;
        particles.push({
            x: x + Math.cos(angle) * 12,
            y: y + 10 + Math.sin(angle) * 8,
            vx: Math.cos(angle) * speed,
            vy: -Math.random() * 3.5 - 1.5,
            gravity: 0.22,
            size: Math.random() * 4.5 + 3,
            alpha: 1.0,
            decay: 0.03,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function spawnWoodChipParticles(x, y, count = 8) {
    const colors = ["#d4a373", "#8d6e63", "#5d4037", "#2ecc71", "#27ae60"];
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.6 + 1.2;
        particles.push({
            x: x + (Math.random() - 0.5) * 14,
            y: y - 6 + (Math.random() - 0.5) * 12,
            vx: Math.cos(angle) * speed,
            vy: -Math.random() * 3.8 - 1.2,
            gravity: 0.22,
            size: Math.random() * 4.5 + 2.5,
            alpha: 1.0,
            decay: 0.028,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function spawnWaterParticles(x, y, count = 4) {
    const colors = ["#74b9ff", "#0984e3", "#81ecec", "#ffffff"];
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2.6 + 0.8;
        particles.push({
            x: x + (Math.random() - 0.5) * 16,
            y: y + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * speed,
            vy: -Math.random() * 2.5 - 0.8,
            gravity: 0.16,
            size: Math.random() * 3.5 + 2,
            alpha: 1.0,
            decay: 0.035,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function spawnBerryHarvestParticles(x, y) {
    const colors = ["#ff4757", "#ff6b81", "#ffeaa7", "#ffffff", "#2ed573"];
    for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 / 20) * i + Math.random() * 0.2;
        const speed = Math.random() * 3.8 + 1.2;
        particles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.0,
            gravity: 0.08,
            size: Math.random() * 4.5 + 2.5,
            alpha: 1.0,
            decay: 0.028,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function spawnMiningSuccessParticles(x, y, count = 10) {
    const colors = ["#dfe6e9", "#b2bec3", "#ffeaa7", "#ffffff"];
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i;
        const speed = 1.5 + Math.random() * 2;
        particles.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            gravity: 0.12,
            size: 3 + Math.floor(Math.random() * 3),
            alpha: 1,
            decay: 0.035,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

export function updateAndDrawEffects() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.gravity) pt.vy += pt.gravity;
        pt.alpha -= pt.decay;
        pt.size = Math.max(1, Math.floor(pt.size * 0.96));

        if (pt.alpha <= 0) {
            particles.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        ctx.restore();
    }

    for (let i = floatingNotices.length - 1; i >= 0; i--) {
        const n = floatingNotices[i];
        n.y -= 0.7;
        n.alpha -= 0.018;
        if (n.alpha <= 0) {
            floatingNotices.splice(i, 1);
            continue;
        }
        ctx.save();
        ctx.globalAlpha = n.alpha;
        ctx.font = "bold 13px 'Malgun Gothic', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        const w = ctx.measureText(n.text).width + 14;
        ctx.fillRect(n.x - w / 2, n.y - 14, w, 20);
        ctx.fillStyle = n.color;
        ctx.fillText(n.text, n.x, n.y);
        ctx.restore();
    }
}
