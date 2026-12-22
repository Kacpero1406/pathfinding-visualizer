import { ALGORITHMS, compare, decode, encode, maze, search } from "./logic.js";
import { $, el } from "./ui.js";

const canvas = $("board");
const context = canvas.getContext("2d");
const shared = decode(location.hash.slice(1));
const narrow = matchMedia("(max-width: 640px)").matches;
const width = shared?.width ?? (narrow ? 21 : 45);
const height = shared?.height ?? (narrow ? 25 : 21);
const COLORS = { wall: "#46535f", mud: "#b98a4e", seen: "#8fb7ee", path: "#f2b705", start: "#1c8a55", goal: "#d0382c" };
let cells = shared?.cells ?? Array(width * height).fill("empty");
let start = shared?.start ?? width * (height >> 1) + 3;
let goal = shared?.goal ?? width * (height >> 1) + width - 4;
let result = null;
let shown = 0;
let frame = 0;
let drag = null;

function draw() {
  const size = canvas.clientWidth / width;
  const ratio = devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(size * height * ratio);
  canvas.style.height = `${size * height}px`;
  context.scale(ratio, ratio);
  const style = getComputedStyle(document.documentElement);
  context.fillStyle = style.getPropertyValue("--bg");
  context.fillRect(0, 0, canvas.clientWidth, size * height);
  const paint = (i, color, gap = 1, round = 2) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect((i % width) * size + gap / 2, Math.floor(i / width) * size + gap / 2, size - gap, size - gap, round);
    context.fill();
  };
  cells.forEach((cell, i) => { if (cell !== "empty") paint(i, COLORS[cell]); });
  if (result) {
    for (const i of result.visited.slice(0, shown)) paint(i, COLORS.seen, cells[i] === "mud" ? size * 0.45 : 1);
    if (shown >= result.visited.length) for (const i of result.path.slice(0, shown - result.visited.length)) paint(i, COLORS.path, size * 0.3, size / 3);
  }
  paint(start, COLORS.start, 0, 4);
  paint(goal, COLORS.goal, 0, 4);
}

function reset() {
  cancelAnimationFrame(frame);
  result = null;
  shown = 0;
  $("result").textContent = "";
  $("comparison").hidden = true;
}

function finish(name) {
  $("result").textContent = result.cost === null
    ? `${name}: nie ma drogi. Sprawdzone pola: ${result.visited.length}.`
    : `${name}: długość ${result.path.length - 1}, koszt ${result.cost}, sprawdzone pola: ${result.visited.length}.`;
}

function run() {
  reset();
  const name = ALGORITHMS[$("algorithm").value];
  result = search({ width, height, cells, start, goal }, $("algorithm").value);
  const total = result.visited.length + result.path.length;
  const step = matchMedia("(prefers-reduced-motion: reduce)").matches ? total : Math.max(2, Math.ceil(total / 150));
  const tick = () => {
    shown = Math.min(total, shown + step);
    draw();
    if (shown < total) frame = requestAnimationFrame(tick);
    else finish(name);
  };
  tick();
}

function cellAt(event) {
  const box = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - box.left) / box.width) * width);
  const y = Math.floor(((event.clientY - box.top) / box.height) * height);
  return x >= 0 && y >= 0 && x < width && y < height ? y * width + x : null;
}

function apply(i) {
  if (i === null) return;
  if (drag === "start" && i !== goal) { start = i; cells[i] = "empty"; }
  else if (drag === "goal" && i !== start) { goal = i; cells[i] = "empty"; }
  else if (drag === "draw" && i !== start && i !== goal) cells[i] = $("tool").value;
  draw();
}

canvas.addEventListener("pointerdown", (event) => {
  const i = cellAt(event);
  if (i === null) return;
  canvas.setPointerCapture(event.pointerId);
  reset();
  drag = i === start ? "start" : i === goal ? "goal" : "draw";
  apply(i);
});
canvas.addEventListener("pointermove", (event) => { if (drag) apply(cellAt(event)); });
for (const name of ["pointerup", "pointercancel"]) canvas.addEventListener(name, () => { drag = null; });
$("run").addEventListener("click", run);
$("compare").addEventListener("click", () => {
  reset();
  draw();
  $("rows").replaceChildren(...compare({ width, height, cells, start, goal }).map((r) => el("tr", {},
    ...[ALGORITHMS[r.id], r.visited, r.cost === null ? "–" : r.length, r.cost ?? "–"].map((text) => el("td", { textContent: text })),
    el("td", { className: r.optimal ? "good" : r.cost === null ? "bad" : "mid", textContent: r.optimal ? "najtańsza" : r.cost === null ? "nie ma drogi" : "droższa" }))));
  $("comparison").hidden = false;
});
$("share").addEventListener("click", async () => {
  history.replaceState(null, "", `#${encode({ width, height, cells, start, goal })}`);
  try { await navigator.clipboard.writeText(location.href); $("result").textContent = "Link do planszy skopiowany."; } catch { $("result").textContent = "Link do planszy jest w pasku adresu."; }
});
$("maze").addEventListener("click", () => {
  reset();
  cells = maze(width, height);
  start = width + 1;
  goal = width * (height - 1) - 2;
  cells[start] = cells[goal] = "empty";
  draw();
});
$("clear").addEventListener("click", () => { reset(); cells.fill("empty"); draw(); });
addEventListener("resize", draw);
draw();
