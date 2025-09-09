// script.js – Driftspire (sliding maze)

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// --- Maze Config ---
const TILE_SIZE = 40;
const ROWS = 12;
const COLS = 12;

// Legend: 0 = floor, 1 = wall, 2 = start, 3 = goal
let level = [
  [1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,0,0,0,1,0,0,0,0,3,1],
  [1,0,1,1,0,1,0,1,1,1,0,1],
  [1,0,1,0,0,0,0,0,0,1,0,1],
  [1,0,1,0,1,1,1,1,0,1,0,1],
  [1,0,0,0,0,0,0,1,0,0,0,1],
  [1,1,1,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1],
  [1,0,0,1,0,0,0,1,0,0,0,1],
  [1,0,0,0,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1]
];

// --- Game State ---
let player, goal;
let moves;
let gameOver = false;

// Initialize player & goal from map
function initGame() {
  moves = 0;
  gameOver = false;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (level[r][c] === 2) {
        player = { r, c };
      }
      if (level[r][c] === 3) {
        goal = { r, c };
      }
    }
  }
}

// Slide in a direction until hitting a wall
function slide(dr, dc) {
  if (gameOver) return;

  let { r, c } = player;
  let nextR = r + dr;
  let nextC = c + dc;

  // must actually move at least once
  let moved = false;

  while (level[nextR][nextC] !== 1) {
    r = nextR;
    c = nextC;
    nextR += dr;
    nextC += dc;
    moved = true;
  }

  if (moved) {
    player.r = r;
    player.c = c;
    moves++;

    if (player.r === goal.r && player.c === goal.c) {
      gameOver = true;
      setTimeout(() => alert(`You reached the goal in ${moves} moves!`), 100);
    }
  }
}

// Controls
window.addEventListener("keydown", (e) => {
  if (gameOver) return;
  switch (e.key) {
    case "ArrowUp": slide(-1, 0); break;
    case "ArrowDown": slide(1, 0); break;
    case "ArrowLeft": slide(0, -1); break;
    case "ArrowRight": slide(0, 1); break;
  }
});

// Reset button
document.getElementById("resetBtn").addEventListener("click", () => {
  initGame();
});

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let tile = level[r][c];
      if (tile === 1) {
        ctx.fillStyle = "#333"; // wall
      } else if (tile === 3) {
        ctx.fillStyle = "gold"; // goal
      } else {
        ctx.fillStyle = "#111"; // floor
      }
      ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  // draw player
  ctx.fillStyle = "cyan";
  ctx.beginPath();
  ctx.arc(
    player.c * TILE_SIZE + TILE_SIZE / 2,
    player.r * TILE_SIZE + TILE_SIZE / 2,
    TILE_SIZE / 3,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // HUD
  ctx.fillStyle = "#fff";
  ctx.font = "16px monospace";
  ctx.fillText(`Moves: ${moves}`, 10, canvas.height - 10);

  requestAnimationFrame(draw);
}

// Init
initGame();
draw();
