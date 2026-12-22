import test from "node:test";
import assert from "node:assert/strict";
import { compare, decode, encode, maze, search } from "../logic.js";

function grid(...rows) {
  const text = rows.join("");
  const names = { "#": "wall", "~": "mud" };
  return { width: rows[0].length, height: rows.length, cells: [...text].map((c) => names[c] ?? "empty"), start: text.indexOf("S"), goal: text.indexOf("G") };
}

test("wszystkie algorytmy omijają ścianę najkrótszą drogą", () => {
  const board = grid("S#.", ".#.", "..G");
  for (const name of ["bfs", "dijkstra", "astar"]) assert.deepEqual(search(board, name).path, [0, 3, 6, 7, 8]);
});

test("Dijkstra i A* omijają błoto, a BFS przez nie idzie", () => {
  const board = grid("S~G", "...");
  assert.equal(search(board, "bfs").cost, 6);
  assert.equal(search(board, "dijkstra").cost, 4);
  assert.equal(search(board, "astar").cost, 4);
});

test("brak drogi", () => {
  assert.deepEqual(search(grid("S#G"), "astar"), { visited: [0], path: [], cost: null });
});

test("A* daje ten sam koszt co Dijkstra i sprawdza nie więcej pól", () => {
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 40; n += 1) {
    const board = { width: 31, height: 21, cells: maze(31, 21, random), start: 32, goal: 31 * 20 - 2 };
    const a = search(board, "astar");
    const d = search(board, "dijkstra");
    assert.notEqual(d.cost, null);
    assert.equal(a.cost, d.cost);
    assert.ok(a.visited.length <= d.visited.length);
  }
});

test("algorytm zachłanny bywa szybszy, ale nie zawsze znajduje najtańszą drogę", () => {
  const board = grid("S~~G", "....");
  const rows = Object.fromEntries(compare(board).map((r) => [r.id, r]));
  assert.equal(rows.greedy.optimal, false);
  assert.equal(rows.astar.optimal && rows.dijkstra.optimal, true);
  assert.ok(rows.greedy.visited <= rows.astar.visited);
});

test("plansza przechodzi przez link bez zmian", () => {
  const board = { width: 21, height: 15, cells: maze(21, 15), start: 22, goal: 21 * 14 - 2 };
  board.cells[board.start] = board.cells[board.goal] = "empty";
  assert.deepEqual(decode(encode(board)), board);
});

test("uszkodzony link jest odrzucany", () => {
  for (const code of ["", "abc", "5-5-0-1-0", "9999-9999-0-1-0xzzz.", "5-5-0-0-0xp.", "5-5-0-1-0xzzz."]) assert.equal(decode(code), null, code);
});
