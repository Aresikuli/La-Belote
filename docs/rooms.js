import { deal, move, legal, signal, bot, collect } from "./game.js";
const rooms = new Map(),
  names = ["Émile", "Léa", "René", "Sofia"];
const token = () => crypto.randomUUID();
const seat = () => ({ id: token(), seen: Date.now(), sent: 0 });
function update(r) {
  r.rev++;
  r.next = Date.now() + (r.g.phase === "collect" ? 1700 : 850);
}
function view(r, i) {
  const { g, players, rev } = r;
  const {
    phase,
    bid,
    turn,
    mult,
    round,
    score,
    target,
    log,
    last,
    trick,
    wins,
    raw,
    bonus,
  } = g;
  return {
    code: r.code,
    i,
    rev,
    phase,
    bid,
    turn,
    mult,
    round,
    score,
    target,
    log: log?.slice(-16),
    last,
    trick,
    wins,
    raw,
    bonus,
    players: players.map((x, j) =>
      x
        ? {
            name: names[j],
            bot: !x.id,
            away: !!x.id && Date.now() - x.seen > 15000,
            count: g.hands?.[j].length,
          }
        : null,
    ),
    hand: g.hands?.[i],
    legal: phase === "play" && turn === i ? legal(g) : [],
    signal: phase === "bid" && turn === i ? signal(g) : "",
    chat: r.chat[i % 2],
    ...(phase === "end" || phase === "round"
      ? { award: g.award, made: g.made }
      : {}),
  };
}
export function api(a) {
  const now = Date.now();
  if (a.type === "create") {
    if (rooms.size >= 500) throw Error("Full");
    let code;
    do {
      code = token().slice(0, 8).toUpperCase();
    } while (rooms.has(code));
    const players = [seat(), null, null, null],
      g = {
        score: [0, 0],
        target: [1, 500, 1000, 2000].includes(a.target) ? a.target : 500,
        phase: "lobby",
      };
    if (a.solo) {
      players.fill({}, 1);
      deal(g);
    }
    const r = { code, players, g, rev: 0, seen: now, chat: [[], []] };
    rooms.set(code, r);
    update(r);
    return { ...view(r, 0), id: players[0].id };
  }
  const r = rooms.get(a.code);
  if (!r) throw Error("Missing");
  const { players, g } = r;
  if (a.type === "join") {
    const i = a.partner ? (players[2] ? -1 : 2) : players.indexOf(null);
    if (i < 0 || g.phase !== "lobby") throw Error("Full");
    players[i] = seat();
    r.seen = now;
    update(r);
    return { ...view(r, i), id: players[i].id };
  }
  const i = players.findIndex((x) => x?.id && x.id === a.id);
  if (i < 0) throw Error("Missing");
  const me = players[i];
  r.seen = me.seen = now;
  if (a.type === "leave") {
    if (
      (i === 0 && g.phase === "lobby") ||
      players.filter((p) => p?.id).length === 1
    )
      rooms.delete(r.code);
    else {
      r.chat[i % 2] = [];
      players[i] = g.phase === "lobby" ? null : {};
      update(r);
    }
    return {};
  }
  if (a.type === "chat") {
    if (
      !players[(i + 2) % 4]?.id ||
      !Number.isInteger(a.msg) ||
      a.msg < 0 ||
      a.msg > 9 ||
      now - me.sent < 3000
    )
      throw Error("Chat");
    me.sent = now;
    r.chat[i % 2] = [
      ...r.chat[i % 2].slice(-4),
      { p: i, msg: a.msg, time: now },
    ];
  } else if (a.type !== "state") {
    if (a.rev !== r.rev) return view(r, i);
    if (a.type === "start" && i === 0 && g.phase === "lobby") {
      for (let j = 1; j < 4; j++) players[j] ??= {};
      deal(g);
    } else if (a.type === "next" && ["end", "round"].includes(g.phase)) {
      if (g.phase === "end") {
        g.score = [0, 0];
        g.round = 0;
      }
      deal(g);
    } else if (g.turn !== i || !move(g, a)) throw Error("Invalid");
    update(r);
  }
  return view(r, i);
}
export function tick() {
  const now = Date.now();
  for (const r of rooms.values()) {
    if (now - r.seen > 1800000) {
      rooms.delete(r.code);
      continue;
    }
    const g = r.g;
    if (now < r.next) continue;
    if (g.phase === "collect") collect(g);
    else if (
      ["bid", "play"].includes(g.phase) &&
      (!r.players[g.turn].id || now - r.players[g.turn].seen > 45000)
    )
      move(g, bot(g));
    else continue;
    update(r);
  }
}
export function checkpoint(code) {
  const r = rooms.get(code);
  if (r?.players.slice(1).every((p) => p && !p.id)) return JSON.stringify(r);
}
export function restore(snapshot) {
  const r = JSON.parse(snapshot);
  if (Date.now() - r.seen < 1800000) {
    r.players[0].seen = Date.now();
    rooms.set(r.code, r);
  }
}
