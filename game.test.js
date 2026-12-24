import test from "node:test";
import assert from "node:assert/strict";
import {
  deal,
  legal,
  move,
  bot,
  collect,
  melds,
  value,
  signal,
} from "./docs/game.js";

test("trump values, runs and squares", () => {
  assert.deepEqual(
    [..."J9ATKQ87"].map((r) => value("H" + r, "H")),
    [20, 14, 11, 10, 4, 3, 0, 0],
  );
  assert.deepEqual(
    [..."ATKQJ987"].map((r) => value("C" + r, "H")),
    [11, 10, 4, 3, 2, 0, 0, 0],
  );
  assert.deepEqual(
    melds(["HJ", "SJ", "DJ", "CJ", "HT", "HQ"], "H").map((x) => x.points),
    [200, 20],
  );
});
test("overtrump, discard when partner winning, follow suit", () => {
  const g = {
    bid: { suit: "H" },
    turn: 2,
    trick: [
      { p: 0, card: "SA" },
      { p: 1, card: "H9" },
    ],
    hands: [[], [], ["HJ", "H8", "DA"]],
  };
  assert.deepEqual(legal(g), ["HJ"]);
  g.trick.pop();
  assert.equal(legal(g).length, 3);
  g.hands[2].push("S7");
  assert.deepEqual(legal(g), ["S7"]);
});
test("bids, signals, doubling and redoubling", () => {
  const g = {};
  deal(g);
  assert.equal(move(g, { type: "bid", amount: 80, suit: "C" }), false);
  move(g, { type: "bid", amount: 82, suit: "S" });
  move(g, { type: "pass" });
  g.hands[2] = ["SJ", "S7"];
  assert.equal(signal(g), "Ancora 20");
  move(g, { type: "signal" });
  move(g, { type: "double" });
  assert.equal(move(g, { type: "bid", amount: 102, suit: "C" }), false);
  move(g, { type: "double" });
  assert.equal(g.mult, 4);
  assert.equal(g.phase, "play");
});
test("100 full deals finish and conserve card points", () => {
  for (let i = 0; i < 100; i++) {
    const g = { target: 500, score: [0, 0] };
    deal(g);
    assert.equal(new Set(g.hands.flat()).size, 32);
    for (let n = 0; n < 150 && !g.award; n++) {
      if (g.phase === "collect") collect(g);
      else assert.ok(move(g, bot(g)));
    }
    assert.ok(g.award);
    assert.equal(g.wins[0] + g.wins[1], 8);
    assert.equal(g.raw[0] + g.raw[1], g.wins.includes(8) ? 252 : 162);
  }
});

test("contract failure, doubled ties and redoubled ties", () => {
  for (const [amount, mult, expected] of [
    [82, 1, [0, 182]],
    [82, 2, [202, 0]],
    [82, 4, [0, 728]],
    [112, 2, [0, 364]],
  ]) {
    const g = {
      bid: { suit: "S", amount, p: 0 },
      trick: ["H7", "H8", "HA", "H9"].map((card, p) => ({ card, p })),
      wins: [3, 4],
      hands: [[], [], [], []],
      raw: [60, 81],
      score: [0, 0],
      bonus: [20, 20],
      target: 500,
      mult,
    };
    collect(g);
    assert.deepEqual(g.award, expected);
  }
});
