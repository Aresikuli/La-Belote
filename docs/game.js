function randomInt(max) {
  const range = 2 ** 32,
    limit = range - (range % max);
  const n = new Uint32Array(1);
  do {
    crypto.getRandomValues(n);
  } while (n[0] >= limit);
  return n[0] % max;
}
const suits = ["S", "H", "D", "C"],
  ranks = "789TJQKA",
  orders = ["789JQKTA", "78QKTA9J"];
const strength = (card, trump) => orders[+(card[0] === trump)].indexOf(card[1]);
const points = (card, trump) =>
  [0, 0, 0, 2, 3, 4, 10, 11][strength(card, trump)]; // ordinary
export function value(card, trump) {
  return card[0] === trump
    ? [0, 0, 3, 4, 10, 11, 14, 20][strength(card, trump)]
    : points(card, trump);
}
export function deal(g) {
  const deck = suits.flatMap((s) => Array.from(ranks, (r) => s + r));
  for (let i = 31; i > 0; i--) {
    let j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const hands = [[], [], [], []],
    first = ((g.first ?? -1) + 1) & 3;
  for (const n of [3, 2, 3])
    for (let i = 0; i < 4; i++)
      hands[(first + i) % 4].push(...deck.splice(0, n));
  Object.assign(g, {
    hands: hands.map((h) => h.sort()),
    first,
    turn: first,
    phase: "bid",
    bid: null,
    mult: 1,
    passes: 0,
    log: [],
    trick: [],
    last: [],
    wins: [0, 0],
    raw: [0, 0],
    bonus: [0, 0],
    marriage: -1,
    melds: [],
    round: (g.round || 0) + 1,
  });
}
export function winner(trick, t) {
  const power = (c) =>
    (c[0] === t ? 20 : c[0] === trick[0].card[0] ? 10 : 0) + strength(c, t);
  return trick.reduce((a, b) => (power(a.card) > power(b.card) ? a : b));
}
export function legal(g) {
  const h = g.hands[g.turn],
    t = g.bid.suit;
  if (!g.trick.length) return h;
  const lead = g.trick[0].card[0],
    best = winner(g.trick, t);
  const follow = h.filter((c) => c[0] === lead);
  if (lead !== t && (follow.length || best.p % 2 === g.turn % 2))
    return follow.length ? follow : h;
  const cut = h.filter((c) => c[0] === t),
    higher = cut.filter(
      (c) => best.card[0] !== t || strength(c, t) > strength(best.card, t),
    );
  return higher.length ? higher : cut.length ? cut : h;
}
export function melds(hand, t) {
  const list = [];
  for (const s of suits) {
    let run = 0;
    for (let i = 0; i <= 8; i++) {
      if (hand.includes(s + ranks[i])) run++;
      else {
        if (run >= 3)
          list.push({
            points: run === 3 ? 20 : run === 4 ? 50 : 100,
            rank: run * 100 + i * 2 + Number(s === t),
          });
        run = 0;
      }
    }
  }
  for (const r of "9TJQKA")
    if (suits.every((s) => hand.includes(s + r)))
      list.push({
        points: r === "J" ? 200 : r === "9" ? 150 : 100,
        rank: 900 + ranks.indexOf(r),
      });
  return list.sort((a, b) => b.points - a.points || b.rank - a.rank);
}
function begin(g) {
  g.phase = "play";
  g.turn = g.first;
  const t = g.bid.suit;
  g.marriage = g.hands.findIndex(
    (h) => h.includes(t + "K") && h.includes(t + "Q"),
  );
  g.melds = g.hands.map((h) => melds(h, t));
}
export function signal(g) {
  if (
    !g.bid ||
    g.mult !== 1 ||
    g.bid.p !== (g.turn + 2) % 4 ||
    g.log.some(
      (l) => l.p === g.turn && l.type === "signal" && l.amount === g.bid.amount,
    )
  )
    return "";
  const cards = g.hands[g.turn].filter((c) => c[0] === g.bid.suit);
  const n = cards.length,
    high = cards.some((c) => c[1] === "J")
      ? "20"
      : cards.some((c) => c[1] === "9")
        ? "10"
        : "";
  return (
    n >= 3
      ? "Alzo " + high
      : n === 2
        ? "Ancora " + high
        : high
          ? "Do " + high
          : ""
  ).trim();
}
export function move(g, a) {
  const p = g.turn,
    t = g.bid?.suit;
  if (g.phase === "bid") {
    const { type, amount, suit } = a;
    let label;
    if (
      type === "bid" &&
      g.mult === 1 &&
      suits.includes(suit) &&
      Number.isInteger(amount) &&
      amount % 10 === 2 &&
      amount > (g.bid?.amount ?? 81) &&
      amount <= 802
    ) {
      g.bid = { p, amount, suit };
      label = amount + suit;
      g.passes = 0;
    } else if (
      type === "double" &&
      g.bid &&
      ((g.mult === 1 && p % 2 !== g.bid.p % 2) ||
        (g.mult === 2 && p % 2 === g.bid.p % 2))
    ) {
      g.mult *= 2;
      label = g.mult === 2 ? "Contro" : "Surcontro";
      g.passes = 0;
    } else if (type === "pass") {
      g.passes++;
      label = "Passo";
    } else if (type === "wait" && g.hands[p].some((c) => c[1] === "A")) {
      g.passes++;
      label = "Aspetto";
    } else if (type === "signal" && signal(g)) {
      label = signal(g);
      g.passes = 0;
    } else return false;
    g.log.push({ p, type, label, amount: g.bid?.amount });
    g.turn = (p + 1) % 4;
    if (!g.bid && g.passes === 4) deal(g);
    else if (g.bid && (g.passes === 3 || g.mult === 4)) begin(g);
    return true;
  }
  if (g.phase !== "play" || a.type !== "play" || !legal(g).includes(a.card))
    return false;
  const card = a.card,
    h = g.hands[p];
  if (h.length === 8 && g.melds[p].length)
    g.log.push({ p, label: "Accuso +" + g.melds[p][0].points });
  h.splice(h.indexOf(card), 1);
  if (p === g.marriage && card[0] === t && "KQ".includes(card[1])) {
    const first = h.some((c) => c[0] === t && "KQ".includes(c[1]));
    g.log.push({ p, label: first ? "Belote" : "Rebelote +20" });
    if (!first) g.bonus[p % 2] += 20;
  }
  g.trick.push({ p, card });
  g.turn = (p + 1) % 4;
  if (g.trick.length === 4) g.phase = "collect";
  return true;
}
export function collect(g) {
  const t = g.bid.suit;
  g.turn = winner(g.trick, t).p;
  const side = g.turn % 2;
  g.wins[side]++;
  g.raw[side] += g.trick.reduce((s, x) => s + value(x.card, t), 0);
  g.last = g.trick;
  g.trick = [];
  g.phase = "play";
  if (g.wins[0] + g.wins[1] === 1) {
    const all = g.melds
      .flatMap((list, p) => list.map((m) => ({ ...m, side: p % 2 })))
      .sort((a, b) => b.points - a.points || b.rank - a.rank);
    if (
      all.length &&
      !all.some(
        (m) =>
          m.side !== all[0].side &&
          m.points === all[0].points &&
          m.rank === all[0].rank,
      )
    )
      for (const m of all)
        if (m.side === all[0].side) g.bonus[m.side] += m.points;
  }
  if (g.hands[0].length) return;
  g.raw[side] += g.wins[side] === 8 ? 100 : 10;
  const a = g.bid.p % 2,
    d = 1 - a,
    total = g.raw.map((n, i) => n + g.bonus[i]);
  g.made =
    total[a] >= g.bid.amount &&
    (total[a] > total[d] || (g.mult === 2 && total[a] === total[d]));
  const won = g.made ? a : d;
  g.award = g.made && g.mult === 1 ? total : [0, 0];
  if (!g.made || g.mult > 1)
    g.award[won] = ((g.made ? g.raw[a] : 162) + g.bonus[won]) * g.mult;
  g.score = g.score.map((n, i) => n + g.award[i]);
  g.phase =
    Math.max(...g.score) >= g.target && g.score[0] !== g.score[1]
      ? "end"
      : "round";
}
export function bot(g) {
  if (g.phase === "play") {
    const cards = legal(g)
      .slice()
      .sort((a, b) => value(a, g.bid.suit) - value(b, g.bid.suit));
    if (g.trick.length && winner(g.trick, g.bid.suit).p % 2 !== g.turn % 2) {
      const take = cards.find(
        (card) =>
          winner([...g.trick, { p: g.turn, card }], g.bid.suit).p === g.turn,
      );
      if (take) return { type: "play", card: take };
    }
    return { type: "play", card: g.trick.length ? cards[0] : cards.at(-1) };
  }
  if (signal(g)) return { type: "signal" };
  const h = g.hands[g.turn],
    best = suits
      .map((suit) => ({
        suit,
        power: h.reduce(
          (n, c) =>
            n + (c[0] === suit ? 6 + value(c, suit) : c[1] === "A" ? 7 : 0),
          0,
        ),
      }))
      .sort((a, b) => b.power - a.power)[0];
  const amount = (g.bid?.amount ?? 72) + 10;
  if (
    g.mult === 1 &&
    g.bid?.p % 2 !== g.turn % 2 &&
    best.power >= 30 + amount - 82
  )
    return { type: "bid", amount, suit: best.suit };
  return { type: "pass" };
}
