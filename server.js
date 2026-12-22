import http from "node:http";
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { deal, move, legal, signal, bot, collect } from "./game.js";
const files = new Map(
  readdirSync("public").map((name) => [
    "/" + name,
    readFileSync("public/" + name),
  ]),
);
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  webp: "image/webp",
  svg: "image/svg+xml",
  txt: "text/plain",
};
const rooms = new Map(),
  limits = new Map(),
  names = ["Émile", "Léa", "René", "Sofia"];
const token = () => randomBytes(24).toString("hex");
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
function api(a) {
  const now = Date.now();
  if (a.type === "create") {
    if (rooms.size >= 500) throw Error("Full");
    let code;
    do {
      code = randomBytes(4).toString("hex").toUpperCase();
    } while (rooms.has(code));
    const players = [seat(), null, null, null],
      g = {
        score: [0, 0],
        target: [500, 1000, 2000].includes(a.target) ? a.target : 500,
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
      a.msg > 5 ||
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
setInterval(() => {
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
  for (const [ip, x] of limits) if (now > x.until) limits.delete(ip);
}, 200).unref();
http
  .createServer(async (req, res) => {
    res.setTimeout(10000);
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
    );
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.method === "GET") {
      const path = req.url === "/" ? "/index.html" : req.url;
      if (!files.has(path)) {
        res.writeHead(404);
        return res.end();
      }
      res.setHeader("Content-Type", types[path.split(".").pop()]);
      return res.end(files.get(path));
    }
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    try {
      if (
        req.url !== "/api" ||
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json" ||
        (req.headers.origin &&
          new URL(req.headers.origin).host !== req.headers.host)
      )
        throw Error();
      const ip = req.socket.remoteAddress;
      if (!limits.has(ip))
        limits.set(ip, { count: 0, new: 0, until: Date.now() + 60000 });
      const x = limits.get(ip);
      if (++x.count > 1200) throw Error("Limit");
      let data = "";
      for await (const part of req) {
        data += part;
        if (data.length > 1024) throw Error();
      }
      const a = JSON.parse(data);
      if (["join", "create"].includes(a.type) && ++x.new > 40)
        throw Error("Limit");
      res.end(JSON.stringify(api(a)));
    } catch (e) {
      res.statusCode = 400;
      res.end(
        JSON.stringify({
          error: ["Limit", "Full", "Missing", "Chat"].includes(e.message)
            ? e.message
            : "Invalid",
        }),
      );
    }
  })
  .listen(Number(process.env.PORT || 3000), process.env.HOST || "0.0.0.0");
