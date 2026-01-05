import { TILE_SIZE } from './constants.js';

let shrubSprite = new Image();
let shrubSpriteProcessed = false;

// Function to remove background from sprite
shrubSprite.onload = function () {
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    tempCanvas.width = TILE_SIZE;
    tempCanvas.height = TILE_SIZE;

    // Draw original image resized to tile size
    tempCtx.drawImage(shrubSprite, 0, 0, TILE_SIZE, TILE_SIZE);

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
    shrubSprite = newImg;
    shrubSpriteProcessed = true;
};

// Add basic error handling
shrubSprite.onerror = function () {
    console.error("Failed to load shrub sprite.");
    shrubSpriteProcessed = false;
};

// Start loading the image AFTER defining the onload check
shrubSprite.src = 'shrub.png';

export function drawShrub(ctx, x, y) {
    if (shrubSpriteProcessed) {
        ctx.drawImage(shrubSprite, x, y, TILE_SIZE, TILE_SIZE);
    } else {
        // Fallback: Dark Green square
        ctx.fillStyle = '#006400';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
    }
}
