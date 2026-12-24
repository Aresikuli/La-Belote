import http from "node:http";

import { readFileSync, readdirSync } from "node:fs";
import { api, tick } from "./docs/rooms.js";
const files = new Map(
  readdirSync("docs").map((name) => ["/" + name, readFileSync("docs/" + name)]),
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
const limits = new Map();
files.set(
  "/index.html",
  Buffer.from(
    files
      .get("/index.html")
      .toString()
      .replace("<head>", '<head><meta name="node-api" content="yes">'),
  ),
);
setInterval(() => {
  tick();
  const now = Date.now();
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
