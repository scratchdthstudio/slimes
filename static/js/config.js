// 월드/타일 상수와 정적 데이터 테이블
export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1200;
export const TILE_SIZE = 40;
export const COLS = WORLD_WIDTH / TILE_SIZE;
export const ROWS = WORLD_HEIGHT / TILE_SIZE;

export const TERRAIN_TYPES = [
    { level: 0, name: "평지",          color: "#78b159", canFarm: true },
    { level: 1, name: "약간 높은 평지", color: "#629c44", canFarm: true },
    { level: 2, name: "언덕",          color: "#4b7d32", canFarm: false },
    { level: 3, name: "산",            color: "#355c22", canFarm: false }
];

// 상점 설계도 요구 수량 (클라이언트 가이드 표시용)
export const SHOP_REQUIREMENTS = [
    { dx: 0, dy: 0, item: "log",   count: 10 },
    { dx: 2, dy: 0, item: "log",   count: 10 },
    { dx: 0, dy: 2, item: "log",   count: 10 },
    { dx: 2, dy: 2, item: "log",   count: 10 },
    { dx: 1, dy: 1, item: "berry", count: 4  }
];

export const MINE_REQUIREMENTS = [
    { dx: 0, dy: 0, item: "berry", count: 4 },
    { dx: 1, dy: 0, item: "berry", count: 4 },
    { dx: 0, dy: 1, item: "log",   count: 30 },
    { dx: 1, dy: 1, item: "log",   count: 30 }
];

export const CROP_STAGE_NAMES = ["빈 밭", "씨앗", "새싹", "작은 덤불", "빨간 열매 덤불"];
export const TREE_STAGE_NAMES = ["", "나무 묘목", "중간 나무", "대형 나무"];
