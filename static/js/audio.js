// Web Audio API 효과음
import { soundToggleBtn } from "./dom.js";
import { state } from "./state.js";

export function initAudio() {
    if (!state.audioCtx) {
        state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (state.audioCtx.state === "suspended") {
        state.audioCtx.resume();
    }
}

export function playSlimeMoveSound(isBoosted = false) {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = "triangle";
    const baseFreq = isBoosted ? 225 : 165;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.1, now + 0.06);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.14);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
}

export function playDigSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const bufferSize = state.audioCtx.sampleRate * 0.09;
    const buffer = state.audioCtx.createBuffer(1, bufferSize, state.audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const noise = state.audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = state.audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(650, now);

    const gain = state.audioCtx.createGain();
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(state.audioCtx.destination);
    noise.start(now);
}

export function playChopHitSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
}

export function playMiningHitSound(isFinalHit = false) {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const notes = isFinalHit ? [523.25, 659.25, 783.99] : [392, 523.25];
    notes.forEach((frequency, index) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        const start = now + index * 0.045;
        osc.type = "square";
        osc.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(isFinalHit ? 0.18 : 0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + (isFinalHit ? 0.2 : 0.09));
        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(start);
        osc.stop(start + (isFinalHit ? 0.2 : 0.09));
    });
}

export function playTreeFallSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);

    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.26);

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const o = state.audioCtx.createOscillator();
        const g = state.audioCtx.createGain();
        o.type = "triangle";
        const st = now + 0.1 + idx * 0.06;
        o.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.2, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
        o.connect(g);
        g.connect(state.audioCtx.destination);
        o.start(st);
        o.stop(st + 0.18);
    });
}

export function playBuildCompleteSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [392.00, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "triangle";
        const st = state.audioCtx.currentTime + idx * 0.06;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(0.25, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(st);
        osc.stop(st + 0.22);
    });
}

export function playTillCompleteSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [330, 440, 587.33];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "triangle";
        const startTime = state.audioCtx.currentTime + idx * 0.05;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.22, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.15);
    });
}

export function playPlantSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
}

export function playWaterTickSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sine";
    const randFreq = 500 + Math.random() * 250;
    osc.frequency.setValueAtTime(randFreq, now);
    osc.frequency.exponentialRampToValueAtTime(randFreq * 1.4, now + 0.06);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
}

export function playWaterCompleteSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "sine";
        const startTime = state.audioCtx.currentTime + idx * 0.06;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.24, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.22);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.22);
    });
}

export function playBerryBoostSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "triangle";
        const startTime = state.audioCtx.currentTime + idx * 0.05;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.26, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.2);
    });
}

export function playMorningChime() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [392.00, 493.88, 587.33];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "sine";
        const startTime = state.audioCtx.currentTime + idx * 0.09;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.14, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.25);
    });
}

export function playErrorSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.14);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
}

export function playChatSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, state.audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(780, state.audioCtx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.18, state.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start();
    osc.stop(state.audioCtx.currentTime + 0.1);
}

export function playJoinSound() {
    if (!state.soundEnabled || !state.audioCtx) return;
    const notes = [440, 554.37, 659.25];
    notes.forEach((freq, idx) => {
        const osc = state.audioCtx.createOscillator();
        const gain = state.audioCtx.createGain();
        osc.type = "sine";
        const startTime = state.audioCtx.currentTime + idx * 0.07;
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);

        osc.connect(gain);
        gain.connect(state.audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.18);
    });
}

export function initSoundToggle() {
    const soundToggleBtn = document.getElementById("sound-toggle");
    soundToggleBtn.addEventListener("click", () => {
        state.soundEnabled = !state.soundEnabled;
        soundToggleBtn.textContent = state.soundEnabled ? "🔊 효과음 켜짐" : "🔇 효과음 꺼짐";
    });
}
