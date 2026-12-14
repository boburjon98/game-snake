const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const hintEl = document.getElementById("hint");

const CELL = 20;
const COLS = canvas.width / CELL;
const ROWS = canvas.height / CELL;
const SPEED_MS = 110;

let snake, dir, pending, food, score, best, alive, started, timer;

best = Number(localStorage.getItem("snake.best") || 0);
bestEl.textContent = String(best);

function reset() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  dir = { x: 1, y: 0 };
  pending = null;
  score = 0;
  alive = true;
  started = false;
  scoreEl.textContent = "0";
  hintEl.textContent = "Press any arrow to start";
  placeFood();
  draw();
  clearInterval(timer);
}

function placeFood() {
  while (true) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    if (!snake.some((s) => s.x === x && s.y === y)) {
      food = { x, y };
      return;
    }
  }
}

function drawCell(x, y, color, pad = 1.5) {
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL + pad, y * CELL + pad, CELL - pad * 2, CELL - pad * 2);
}

function draw() {
  ctx.fillStyle = "#0e1a14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#13271d";
  ctx.lineWidth = 1;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j <= ROWS; j++) {
    ctx.beginPath();
    ctx.moveTo(0, j * CELL);
    ctx.lineTo(canvas.width, j * CELL);
    ctx.stroke();
  }

  drawCell(food.x, food.y, "#ff6b4a", 3);
  snake.forEach((s, i) => drawCell(s.x, s.y, i === 0 ? "#b8ffd4" : "#5dff9b"));

  if (!alive) {
    ctx.fillStyle = "#08110dcc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#e6fff0";
    ctx.font = "700 28px Syne, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Game over", canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = "500 14px JetBrains Mono, monospace";
    ctx.fillStyle = "#7ea892";
    ctx.fillText("Press Restart", canvas.width / 2, canvas.height / 2 + 20);
  }
}

function tick() {
  if (!alive || !started) return;
  if (pending) {
    dir = pending;
    pending = null;
  }

  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  if (
    head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS ||
    snake.some((s) => s.x === head.x && s.y === head.y)
  ) {
    alive = false;
    hintEl.textContent = "Game over";
    clearInterval(timer);
    draw();
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score);
    if (score > best) {
      best = score;
      bestEl.textContent = String(best);
      localStorage.setItem("snake.best", String(best));
    }
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function setDir(nx, ny) {
  const cur = pending || dir;
  if (cur.x + nx === 0 && cur.y + ny === 0) return;
  pending = { x: nx, y: ny };
  if (!started && alive) {
    started = true;
    hintEl.textContent = "Space = pause";
    timer = setInterval(tick, SPEED_MS);
  }
}

const map = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!started || !alive) return;
    if (timer) {
      clearInterval(timer);
      timer = null;
      hintEl.textContent = "Paused";
    } else {
      timer = setInterval(tick, SPEED_MS);
      hintEl.textContent = "Space = pause";
    }
    return;
  }
  const d = map[e.key];
  if (!d) return;
  e.preventDefault();
  setDir(d[0], d[1]);
});

document.getElementById("restart").addEventListener("click", reset);
reset();
