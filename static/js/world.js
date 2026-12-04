// 좌표 기반 조회 헬퍼
import { state } from "./state.js";

export function getStructureAt(gx, gy) {
    for (const s of Object.values(state.structures)) {
        if (gx >= s.gx && gx < s.gx + s.w && gy >= s.gy && gy < s.gy + s.h) {
            return s;
        }
    }
    return null;
}

export function getBlueprintAt(gx, gy) {
    for (const bp of Object.values(state.blueprints)) {
        if (gx >= bp.gx && gx < bp.gx + bp.w && gy >= bp.gy && gy < bp.gy + bp.h) {
            return bp;
        }
    }
    return null;
}
