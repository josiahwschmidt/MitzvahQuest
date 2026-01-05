import { TILE_SIZE, ROWS, COLS } from './js/constants.js';
import { world } from './js/maps.js';
import { questions } from './js/questions.js';
import { drawGems } from './js/gem.js';
import { drawShrub } from './js/shrub.js';
import { player, drawPlayer } from './js/player.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let currentMapId = 'start';
let currentMap = world[currentMapId];

function drawMap() {
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            const tile = currentMap.grid[row][col];
            const x = col * TILE_SIZE;
            const y = row * TILE_SIZE;

            if (tile === 0) {
                // Grass
                ctx.fillStyle = '#27ae60';
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            } else if (tile === 1) {
                // Road
                ctx.fillStyle = '#95a5a6';
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
            } else if (tile === 2) {
                // Shrub (Draw grass background first, then shrub on top)
                ctx.fillStyle = '#27ae60';
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                drawShrub(ctx, x, y);
            }

            // Optional: Draw grid lines for debugging/clarity
            // ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            // ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        }
    }
}

// Handle movement
function movePlayer(dx, dy) {
    if (document.getElementById('quiz-modal') && !document.getElementById('quiz-modal').classList.contains('hidden')) return;

    let newX = player.x + dx;
    let newY = player.y + dy;

    // Check bounds & Obstacles
    if (newX >= 0 && newX < COLS && newY >= 0 && newY < ROWS) {
        // Check for solid objects (Tile ID 2 = Shrub)
        if (currentMap.grid[newY][newX] === 2) {
            // Block movement
            return;
        }
    }

    // Check bounds & Transitions
    if (newX < 0) {
        // Exiting West
        if (currentMap.exits.west) {
            loadMap(currentMap.exits.west, COLS - 1, player.y);
        }
    } else if (newX >= COLS) {
        // Exiting East
        if (currentMap.exits.east) {
            loadMap(currentMap.exits.east, 0, player.y);
        }
    } else if (newY < 0) {
        // Exiting North
        if (currentMap.exits.north) {
            loadMap(currentMap.exits.north, player.x, ROWS - 1);
        }
    } else if (newY >= ROWS) {
        // Exiting South
        if (currentMap.exits.south) {
            loadMap(currentMap.exits.south, player.x, 0);
        }
    } else {
        // Normal movement within bounds
        player.x = newX;
        player.y = newY;
    }
}

document.addEventListener('keydown', (e) => {
    // Check Interaction (Space)
    if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault(); // Prevent scrolling
        console.log("Space pressed. Checking gems at", player.x, player.y);
        checkGemInteraction();
        return;
    }

    // Prevent scrolling for Arrow keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
    }

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
            movePlayer(0, -1);
            break;
        case 'ArrowDown':
        case 's':
            movePlayer(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
            movePlayer(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
            movePlayer(1, 0);
            break;
    }
});

// Mobile Controls
function setupMobileControls() {
    const btnUp = document.getElementById('btn-up');
    const btnDown = document.getElementById('btn-down');
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnAction = document.getElementById('action-btn');

    if (!btnUp) return; // Controls not in DOM

    // Helper to add touch/click support
    const attachMove = (btn, dx, dy) => {
        const handler = (e) => {
            e.preventDefault();
            movePlayer(dx, dy);
        };
        btn.addEventListener('touchstart', handler, { passive: false });
        btn.addEventListener('click', handler);
    };

    attachMove(btnUp, 0, -1);
    attachMove(btnDown, 0, 1);
    attachMove(btnLeft, -1, 0);
    attachMove(btnRight, 1, 0);

    const actionHandler = (e) => {
        e.preventDefault();
        checkGemInteraction();
    };
    btnAction.addEventListener('touchstart', actionHandler, { passive: false });
    btnAction.addEventListener('click', actionHandler);
}

setupMobileControls();

function gameLoop() {
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw everything
    drawMap();
    drawGems(ctx, currentMap);
    drawPlayer(ctx);

    // Loop
    requestAnimationFrame(gameLoop);
}

function loadMap(mapId, startX, startY) {
    if (world[mapId]) {
        currentMapId = mapId;
        currentMap = world[mapId];
        player.x = startX;
        player.y = startY;
    }
}

// REMOVED drawGems here (now imported)

function checkGemInteraction() {
    const gemIndex = currentMap.gems.findIndex(g => g.active && g.x === player.x && g.y === player.y);
    console.log("Gem Index found:", gemIndex);

    if (gemIndex !== -1) {
        showQuiz(gemIndex);
    }
}

const quizModal = document.getElementById('quiz-modal');
const questionText = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const scoreDisplay = document.getElementById('score-display');

let score = 0;

function updateScoreDisplay() {
    scoreDisplay.textContent = `Score: ${score}`;
}

function showQuiz(gemIndex) {
    // Pause game interaction? (We just won't handle moves if modal is open)
    // Simple state check:
    if (!quizModal.classList.contains('hidden')) return; // Already open

    const qData = questions[Math.floor(Math.random() * questions.length)];

    questionText.textContent = qData.q;
    answersContainer.innerHTML = '';

    qData.answers.forEach((ans, index) => {
        const btn = document.createElement('button');
        btn.textContent = ans;
        btn.className = 'answer-btn';
        btn.onclick = () => handleAnswer(index === qData.correct, gemIndex);
        answersContainer.appendChild(btn);
    });

    quizModal.classList.remove('hidden');
}

function handleAnswer(isCorrect, gemIndex) {
    if (isCorrect) {
        currentMap.gems[gemIndex].active = false;
        score++;
        updateScoreDisplay();
    } else {
        // alert("Incorrect. Try again later!");
    }

    quizModal.classList.add('hidden');
    // Focus back on game so keys work immediately
    canvas.focus(); // or body
}

// Start the game
gameLoop();
