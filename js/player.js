import { TILE_SIZE } from './constants.js';

export const player = {
    x: 1, // Start at (1, 1) on the road
    y: 1,
    color: '#e74c3c' // Red player (fallback)
};

let playerSprite = new Image();
let playerSpriteProcessed = false;

// Function to remove background from sprite
playerSprite.onload = function () {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = TILE_SIZE;
    tempCanvas.height = TILE_SIZE;

    // Draw original image resized to tile size
    tempCtx.drawImage(playerSprite, 0, 0, TILE_SIZE, TILE_SIZE);

    // Get pixel data
    const frame = tempCtx.getImageData(0, 0, TILE_SIZE, TILE_SIZE);
    const data = frame.data;

    // Scan for Magenta pixels (Chroma Key) and make them transparent
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Target exact Magenta (255, 0, 255) or close to it
        if (r > 200 && g < 50 && b > 200) {
            data[i + 3] = 0; // Alpha = 0
        }
    }

    // Put modified data back
    tempCtx.putImageData(frame, 0, 0);

    // Replace the main sprite source with this processed version
    const newImg = new Image();
    newImg.src = tempCanvas.toDataURL();
    playerSprite = newImg;
    playerSpriteProcessed = true;
};

// Add basic error handling
playerSprite.onerror = function () {
    console.error("Failed to load player sprite.");
    playerSpriteProcessed = false;
};

// Start loading the image AFTER defining the onload check
playerSprite.src = 'player.png';

export function drawPlayer(ctx) {
    const x = player.x * TILE_SIZE;
    const y = player.y * TILE_SIZE;

    if (playerSpriteProcessed) {
        ctx.drawImage(playerSprite, x, y, TILE_SIZE, TILE_SIZE);
    } else {
        // Fallback or loading state
        const padding = 5;
        ctx.fillStyle = player.color;
        ctx.fillRect(x + padding, y + padding, TILE_SIZE - (padding * 2), TILE_SIZE - (padding * 2));
    }
}
