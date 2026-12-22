export const ALGORITHMS = { astar: "A*", greedy: "Zachłanny", dijkstra: "Dijkstra", bfs: "BFS" };
export const COST = { empty: 1, mud: 5 };

class Heap {
  items = [];

  push(item) {
    const a = this.items;
    let i = a.push(item) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (Heap.compare(a[parent], a[i]) <= 0) break;
      [a[parent], a[i]] = [a[i], a[parent]];
      i = parent;
    }
  }

  pop() {
    const a = this.items;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        let best = i;
        for (const child of [2 * i + 1, 2 * i + 2]) if (child < a.length && Heap.compare(a[child], a[best]) < 0) best = child;
        if (best === i) break;
        [a[best], a[i]] = [a[i], a[best]];
        i = best;
      }
    }
    return top;
  }

  static compare(x, y) {
    return x.priority - y.priority || x.order - y.order;
  }
}

export function search({ width, height, cells, start, goal }, algorithm) {
  const weighted = algorithm === "dijkstra" || algorithm === "astar";
  const estimate = (i) => (algorithm === "astar" || algorithm === "greedy" ? Math.abs((i % width) - (goal % width)) + Math.abs(Math.floor(i / width) - Math.floor(goal / width)) : 0);
  const distance = new Map([[start, 0]]);
  const previous = new Map();
  const closed = new Set();
  const open = new Heap();
  let order = 0;
  open.push({ cell: start, priority: estimate(start), order });

  while (open.items.length) {
    const { cell } = open.pop();
    if (closed.has(cell)) continue;
    closed.add(cell);
    if (cell === goal) break;
    const x = cell % width;
    const y = Math.floor(cell / width);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const nx = x + dx;
      const ny = y + dy;
      const next = ny * width + nx;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || cells[next] === "wall") continue;
      const total = distance.get(cell) + (weighted ? COST[cells[next]] : 1);
      if (total >= (distance.get(next) ?? Infinity)) continue;
      distance.set(next, total);
      previous.set(next, cell);
      order += 1;
      open.push({ cell: next, priority: (algorithm === "greedy" ? 0 : total) + estimate(next), order });
    }
  }

  const visited = [...closed];
  if (!closed.has(goal)) return { visited, path: [], cost: null };
  const path = [goal];
  while (path[0] !== start) path.unshift(previous.get(path[0]));
  return { visited, path, cost: path.slice(1).reduce((sum, i) => sum + COST[cells[i]], 0) };
}

export function compare(board) {
  const rows = Object.keys(ALGORITHMS).map((id) => {
    const { visited, path, cost } = search(board, id);
    return { id, visited: visited.length, length: Math.max(0, path.length - 1), cost };
  });
  const best = Math.min(...rows.map((r) => r.cost ?? Infinity));
  return rows.map((r) => ({ ...r, optimal: r.cost !== null && r.cost === best }));
}

const CODES = { empty: "0", wall: "1", mud: "2" };

export function encode({ width, height, cells, start, goal }) {
  const text = cells.map((c) => CODES[c]).join("").replace(/(.)\1{2,}/g, (run, c) => `${c}x${run.length.toString(36)}.`);
  return [width, height, start, goal, text].join("-");
}

export function decode(code) {
  const [width, height, start, goal, text = ""] = code.split("-");
  const board = { width: Number(width), height: Number(height), start: Number(start), goal: Number(goal) };
  const total = board.width * board.height;
  const inside = (n) => Number.isInteger(n) && n >= 0 && n < total;
  if (![board.width, board.height].every((n) => Number.isInteger(n) && n >= 5 && n <= 80) || !inside(board.start) || !inside(board.goal) || board.start === board.goal) return null;
  const names = Object.keys(CODES);
  const cells = [];
  for (const [, c, run] of text.matchAll(/([012])(?:x([0-9a-z]{1,3})\.)?/g)) {
    const count = run ? parseInt(run, 36) : 1;
    if (cells.length + count > total) return null;
    cells.push(...Array(count).fill(names[c]));
  }
  if (cells.length !== total) return null;
  cells[board.start] = cells[board.goal] = "empty";
  return { ...board, cells };
}

export function maze(width, height, random = Math.random) {
  const cells = Array(width * height).fill("wall");
  const stack = [[1, 1]];
  cells[width + 1] = "empty";
  while (stack.length) {
    const [x, y] = stack.at(-1);
    const options = [[2, 0], [-2, 0], [0, 2], [0, -2]].filter(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return nx > 0 && ny > 0 && nx < width - 1 && ny < height - 1 && cells[ny * width + nx] === "wall";
    });
    if (!options.length) { stack.pop(); continue; }
    const [dx, dy] = options[Math.floor(random() * options.length)];
    cells[(y + dy / 2) * width + x + dx / 2] = "empty";
    cells[(y + dy) * width + x + dx] = "empty";
    stack.push([x + dx, y + dy]);
  }
  for (let i = 0; i < cells.length; i += 1) {
    const x = i % width;
    const y = Math.floor(i / width);
    const inside = x > 0 && y > 0 && x < width - 1 && y < height - 1;
    if (inside && cells[i] === "wall" && random() < 0.08) cells[i] = "empty";
    else if (cells[i] === "empty" && random() < 0.06) cells[i] = "mud";
  }
  return cells;
}
