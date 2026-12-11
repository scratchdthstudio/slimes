// 아이템 도트 아이콘 (인벤토리, 슬라임 몸속, 바닥 드랍 공용)
const slimeSprite = new Image();
slimeSprite.src = "/static/Sprite-0003-Sheet.png";

export function drawItemIcon(targetCtx, itemId, cx, cy, scale = 1.0, tintSlime = false) {
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.translate(cx, cy);
    targetCtx.scale(scale, scale);

    if (itemId === "bucket") {
        targetCtx.strokeStyle = tintSlime ? "#b8e994" : "#dcdde1";
        targetCtx.lineWidth = 1.6;
        targetCtx.beginPath();
        targetCtx.arc(0, -3, 5.5, Math.PI, 0);
        targetCtx.stroke();

        targetCtx.fillStyle = tintSlime ? "#6ab04c" : "#718093";
        targetCtx.beginPath();
        targetCtx.moveTo(-6, -3);
        targetCtx.lineTo(6, -3);
        targetCtx.lineTo(4.5, 7);
        targetCtx.lineTo(-4.5, 7);
        targetCtx.closePath();
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#badc58" : "#a4b0be";
        targetCtx.fillRect(-6.5, -3, 13, 2);

        targetCtx.fillStyle = tintSlime ? "#7ed6df" : "#3498db";
        targetCtx.fillRect(-4.5, -1, 9, 2);
    } else if (itemId === "seed") {
        targetCtx.fillStyle = tintSlime ? "#95a546" : "#8a5a24";
        targetCtx.beginPath();
        targetCtx.arc(0, 0, 5.2, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#d4ef7a" : "#ffcc99";
        targetCtx.beginPath();
        targetCtx.arc(0, 0, 3.8, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#f6f9d2" : "#ffffff";
        targetCtx.fillRect(-1.5, -1.5, 1.5, 1.5);
    } else if (itemId === "sapling") {
        targetCtx.fillStyle = tintSlime ? "#6a8a3a" : "#795548";
        targetCtx.beginPath();
        targetCtx.arc(0, 5, 4, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#789e3c" : "#8d6e63";
        targetCtx.fillRect(-1.2, -2, 2.4, 7);

        targetCtx.fillStyle = tintSlime ? "#badc58" : "#2ecc71";
        targetCtx.beginPath();
        targetCtx.arc(0, -4, 4.5, 0, Math.PI * 2);
        targetCtx.arc(-3.5, -2, 3, 0, Math.PI * 2);
        targetCtx.arc(3.5, -2, 3, 0, Math.PI * 2);
        targetCtx.fill();
    } else if (itemId === "log") {
        targetCtx.fillStyle = tintSlime ? "#6d8c3a" : "#6d4c41";
        targetCtx.beginPath();
        targetCtx.roundRect(-7, -4, 14, 8, 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#58732d" : "#4e342e";
        targetCtx.fillRect(-5, -1.5, 8, 1.2);
        targetCtx.fillRect(-4, 1.5, 7, 1.2);

        targetCtx.fillStyle = tintSlime ? "#d4ef7a" : "#e6c280";
        targetCtx.beginPath();
        targetCtx.ellipse(5.5, 0, 2.5, 3.8, 0, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#8fa844" : "#a1887f";
        targetCtx.beginPath();
        targetCtx.arc(5.5, 0, 1, 0, Math.PI * 2);
        targetCtx.fill();
    } else if (itemId === "berry") {
        // 빨간 열매 아이콘
        targetCtx.fillStyle = tintSlime ? "#7cb342" : "#2ecc71";
        targetCtx.beginPath();
        targetCtx.ellipse(0, -5, 3.5, 1.8, 0, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#c0ca33" : "#ff3f34";
        targetCtx.beginPath();
        targetCtx.arc(0, 1, 5.2, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = tintSlime ? "#f0f4c3" : "#ffdd59";
        targetCtx.fillRect(-2, -1.5, 2, 2);
    } else if (itemId === "stone") {
        targetCtx.fillStyle = tintSlime ? "#a4b0be" : "#636e72";
        targetCtx.beginPath();
        targetCtx.moveTo(-7, 4);
        targetCtx.lineTo(-5, -4);
        targetCtx.lineTo(1, -7);
        targetCtx.lineTo(7, -3);
        targetCtx.lineTo(6, 4);
        targetCtx.lineTo(1, 7);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.fillStyle = tintSlime ? "#dfe6e9" : "#b2bec3";
        targetCtx.beginPath();
        targetCtx.moveTo(-5, -4);
        targetCtx.lineTo(1, -7);
        targetCtx.lineTo(4, -2);
        targetCtx.lineTo(-1, 1);
        targetCtx.closePath();
        targetCtx.fill();
    } else if (itemId === "miniSlime" && slimeSprite.complete && slimeSprite.naturalWidth > 0) {
        const frameSize = slimeSprite.naturalWidth / 5;
        targetCtx.drawImage(slimeSprite, 0, 0, frameSize, slimeSprite.naturalHeight, -8, -8, 16, 16);
    }

    targetCtx.restore();
}
