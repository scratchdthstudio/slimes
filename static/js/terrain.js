// 펄린 노이즈 기반 지형 생성
import { COLS, ROWS, TILE_SIZE, WORLD_HEIGHT, WORLD_WIDTH } from "./config.js";
import { state } from "./state.js";

export class PerlinNoise {
    constructor(seed) {
        this.p = new Uint8Array(512);
        const perm = new Uint8Array(256);
        for (let i = 0; i < 256; i++) perm[i] = i;

        let s = seed || 12345;
        for (let i = 255; i > 0; i--) {
            s = (s * 16807) % 2147483647;
            const j = s % (i + 1);
            [perm[i], perm[j]] = [perm[j], perm[i]];
        }
        for (let i = 0; i < 512; i++) {
            this.p[i] = perm[i & 255];
        }
    }

    fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    lerp(t, a, b) { return a + t * (b - a); }
    grad(hash, x, y) {
        const h = hash & 7;
        const u = h < 4 ? x : y;
        const v = h < 4 ? y : x;
        return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
    }

    noise(x, y) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        x -= Math.floor(x);
        y -= Math.floor(y);
        const u = this.fade(x);
        const v = this.fade(y);

        const A = this.p[X] + Y;
        const B = this.p[X + 1] + Y;

        const res = this.lerp(v,
            this.lerp(u, this.grad(this.p[A], x, y), this.grad(this.p[B], x - 1, y)),
            this.lerp(u, this.grad(this.p[A + 1], x, y - 1), this.grad(this.p[B + 1], x - 1, y - 1))
        );
        return (res + 1.5) / 3.0;
    }
}

export function generateWorldTerrain(seed) {
    const perlin = new PerlinNoise(seed);
    state.terrainGrid = [];
    state.mapDetails = [];

    for (let gy = 0; gy < ROWS; gy++) {
        const row = [];
        for (let gx = 0; gx < COLS; gx++) {
            let heightVal = perlin.noise(gx * 0.048, gy * 0.048);

            const distFromCenter = Math.hypot(gx - COLS / 2, gy - ROWS / 2);
            if (distFromCenter < 6.0) {
                heightVal = Math.min(heightVal, 0.42);
            }

            let level = 0;
            if (heightVal < 0.47) level = 0;
            else if (heightVal < 0.57) level = 1;
            else if (heightVal < 0.67) level = 2;
            else level = 3;

            row.push(level);
        }
        state.terrainGrid.push(row);
    }

    let s = seed;
    const nextRand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };

    for (let i = 0; i < 280; i++) {
        const rx = nextRand() * WORLD_WIDTH;
        const ry = nextRand() * WORLD_HEIGHT;
        const gx = Math.floor(rx / TILE_SIZE);
        const gy = Math.floor(ry / TILE_SIZE);
        const level = (state.terrainGrid[gy] && state.terrainGrid[gy][gx] !== undefined) ? state.terrainGrid[gy][gx] : 0;

        state.mapDetails.push({
            x: rx,
            y: ry,
            gx: gx,
            gy: gy,
            level: level,
            kind: nextRand() > 0.35 ? "grass" : "flower"
        });
    }
}
