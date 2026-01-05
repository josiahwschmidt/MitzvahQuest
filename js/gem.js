import { TILE_SIZE } from './constants.js';

let gemSprite = new Image();
let gemSpriteProcessed = false;

// Function to remove background from sprite
gemSprite.onload = function () {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = TILE_SIZE;
    tempCanvas.height = TILE_SIZE;

    // Draw original image resized to tile size
    tempCtx.drawImage(gemSprite, 0, 0, TILE_SIZE, TILE_SIZE);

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
    gemSprite = newImg;
    gemSpriteProcessed = true;
};

// Add basic error handling
gemSprite.onerror = function () {
    console.error("Failed to load gem sprite.");
    gemSpriteProcessed = false;
};

// Start loading the image AFTER defining the onload check
gemSprite.src = 'gem.png';

export function drawGems(ctx, currentMap) {
    const padding = 10;

    // Draw only active gems in the current map
    currentMap.gems.forEach(gem => {
        if (gem.active) {
            const x = gem.x * TILE_SIZE;
            const y = gem.y * TILE_SIZE;

            if (gemSpriteProcessed) {
                ctx.drawImage(gemSprite, x, y, TILE_SIZE, TILE_SIZE);
            } else {
                // Fallback: Blue square
                ctx.fillStyle = '#3498db';
                ctx.fillRect(x + padding, y + padding, TILE_SIZE - (padding * 2), TILE_SIZE - (padding * 2));
            }
        }
    });
}
