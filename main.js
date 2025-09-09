// script.js – Driftspire (polished)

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
let sliding = false;
let slideTarget = null;
let slideSpeed = 6; // pixels per frame
let trail = [];

// Initialize player & goal from map
function initGame() {
  moves = 0;
  gameOver = false;
  sliding = false;
  slideTarget = null;
  trail = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (level[r][c] === 2) {
        player = {
          r,
          c,
          x: c * TILE_SIZE + TILE_SIZE / 2,
          y: r * TILE_SIZE + TILE_SIZE / 2
        };
      }
      if (level[r][c] === 3) {
        goal = { r, c };
      }
    }
  }
}

// Slide in a direction until hitting a wall
function startSlide(dr, dc) {
  if (gameOver || sliding) return;

  let { r, c } = player;
  let nextR = r + dr;
  let nextC = c + dc;

  let moved = false;
  while (level[nextR][nextC] !== 1) {
    r = nextR;
    c = nextC;
    nextR += dr;
    nextC += dc;
    moved = true;
  }

  if (moved) {
    moves++;
    sliding = true;
    slideTarget = {
      r,
      c,
      x: c * TILE_SIZE + TILE_SIZE / 2,
      y: r * TILE_SIZE + TILE_SIZE / 2
    };
  }
}

// Controls
window.addEventListener("keydown", (e) => {
  if (gameOver) return;
  switch (e.key) {
    case "ArrowUp": startSlide(-1, 0); break;
    case "ArrowDown": startSlide(1, 0); break;
    case "ArrowLeft": startSlide(0, -1); break;
    case "ArrowRight": startSlide(0, 1); break;
  }
});

// Reset button
document.getElementById("resetBtn").addEventListener("click", () => {
  initGame();
});

// Update sliding animation
function update() {
  if (sliding && slideTarget) {
    const dx = slideTarget.x - player.x;
    const dy = slideTarget.y - player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= slideSpeed) {
      // snap to target
      player.r = slideTarget.r;
      player.c = slideTarget.c;
      player.x = slideTarget.x;
      player.y = slideTarget.y;
      sliding = false;

      // check win
      if (player.r === goal.r && player.c === goal.c) {
        gameOver = true;
      }
    } else {
      // move gradually
      player.x += (dx / dist) * slideSpeed;
      player.y += (dy / dist) * slideSpeed;
      trail.push({ x: player.x, y: player.y, alpha: 1.0 });
    }
  }

  // fade trail
  for (let t of trail) {
    t.alpha -= 0.02;
  }
  trail = trail.filter(t => t.alpha > 0);
}

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // background
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // draw tiles
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      let tile = level[r][c];
      if (tile === 1) {
        ctx.fillStyle = "#333";
      } else {
        ctx.fillStyle = "#1a1a1a";
      }
      ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);

      if (tile === 3) {
        ctx.fillStyle = "gold";
        ctx.beginPath();
        ctx.arc(
          c * TILE_SIZE + TILE_SIZE / 2,
          r * TILE_SIZE + TILE_SIZE / 2,
          TILE_SIZE / 3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  // trail effect
  for (let t of trail) {
    ctx.fillStyle = `rgba(0,255,255,${t.alpha})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, TILE_SIZE / 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // draw player (glowing spirit)
  ctx.shadowColor = "cyan";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "cyan";
  ctx.beginPath();
  ctx.arc(player.x, player.y, TILE_SIZE / 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // HUD
  ctx.fillStyle = "#fff";
  ctx.font = "16px monospace";
  ctx.fillText(`Moves: ${moves}`, 10, canvas.height - 10);

  // win overlay
  if (gameOver) {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "gold";
    ctx.font = "28px monospace";
    ctx.fillText("RUNE REACHED!", canvas.width / 2 - 110, canvas.height / 2);
    ctx.font = "20px monospace";
    ctx.fillText(`Moves: ${moves}`, canvas.width / 2 - 40, canvas.height / 2 + 30);
  }
}

// Main loop
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// Init
initGame();
loop();
