// 여러 모듈이 공유하는 가변 게임 상태.
// ES 모듈의 import 바인딩은 다른 모듈에서 재할당할 수 없으므로 하나의 객체로 묶어 둡니다.
export const state = {
    ws: null,
    myId: null,
    players: {},
    farmlands: {},
    trees: {},
    droppedItems: {},
    structures: {},
    blueprints: {},
    gameDay: 1,
    gameHour: 8.0,
    hunger: 5,
    gold: 0,
    lastHungerDay: 1,
    lastSplitMilestone: 0,
    placingBlueprintType: null,
    selectedSlot: 0,
    terrainGrid: [],
    mapDetails: [],
    audioCtx: null,
    soundEnabled: true,
    digProgress: 0,
    lastDigEffect: 0,
    lastWarnTime: 0,
    isWateringMode: false,
    wateringTileKey: null,
    waterGauge: 0,
    targetLetter: "A",
    lastKeyChangeTime: 0,
    lastFrameTime: performance.now(),
    lastWaterEffect: 0,
    isChoppingMode: false,
    choppingTreeKey: null,
    chopGauge: 0,
    chopStage: 2,
    lastSent: 0
};

export const camera = { x: 400, y: 300 };
export const keys = {};
