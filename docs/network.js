import { api, tick, checkpoint, restore } from "./rooms.js";
export const staticSite = !document.querySelector("meta[name=node-api]");
let peer,
  link,
  hostCode,
  waiting,
  serial = 0;
const address = (code) => "vda-belote-" + code;
const valid = (code) => /^[A-F0-9]{8}$/.test(code);
function close() {
  peer?.destroy();
  peer = link = hostCode = undefined;
}
if (staticSite) {
  if (sessionStorage.solo) restore(sessionStorage.solo);
  setInterval(tick, 200);
  window.addEventListener("pagehide", close);
}
function serve(channel) {
  let seat,
    count = 0,
    start = Date.now();
  channel.on("data", (packet) => {
    if (Date.now() - start > 10000) {
      count = 0;
      start = Date.now();
    }
    if (++count > 40 || typeof packet !== "string" || packet.length > 800)
      return channel.close();
    let seq;
    try {
      const { n, action } = JSON.parse(packet);
      seq = n;
      if (
        !Number.isInteger(n) ||
        action.code !== hostCode ||
        !hostCode ||
        action.type === "create" ||
        (!seat && action.type !== "join") ||
        (seat && (action.id !== seat || action.type === "join"))
      )
        throw Error("Missing");
      const result = api(action);
      if (result.id) seat = result.id;
      channel.send(JSON.stringify({ seq, result }));
    } catch (e) {
      channel.send(JSON.stringify({ seq, result: { error: e.message } }));
    }
  });
  channel.on("close", () => {
    if (seat)
      try {
        api({ code: hostCode, id: seat, type: "leave" });
      } catch {}
  });
}
function connect(code, hosting) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error("Timeout")), 15000);
    function done() {
      clearTimeout(timeout);
      resolve();
    }
    const p = new window.Peer(hosting ? address(code) : undefined, {
      debug: 0,
    });
    peer = p;
    p.on("connection", (c) => {
      if (hosting) serve(c);
      else c.close();
    });
    p.on("error", reject);
    p.once("open", () => {
      if (hosting) return done();
      link = p.connect(address(code), {
        reliable: true,
        serialization: "json",
      });
      link.on("open", done);
      link.on("error", reject);
      link.on("close", () => waiting?.reject(Error("Disconnected")));
      link.on("data", (data) => {
        if (typeof data !== "string" || data.length > 16000) return;
        try {
          const { seq, result } = JSON.parse(data, (_, value) => {
            if (typeof value === "string" && /[<>&"']/.test(value))
              throw Error("Invalid");
            return value;
          });
          if (!waiting || seq !== waiting.n) return;
          waiting.resolve(result);
        } catch {}
      });
    });
  });
}
function send(action) {
  if (!link?.open) throw Error("Disconnected");
  return new Promise((resolve, reject) => {
    const n = ++serial;
    waiting = { n, resolve, reject };
    link.send(JSON.stringify({ n, action }));
    setTimeout(() => reject(Error("Timeout")), 7000);
  }).finally(() => {
    waiting = null;
  });
}
export async function exchange(action) {
  if (!staticSite) {
    const response = await fetch("./api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action),
      signal: AbortSignal.timeout(6000),
    });
    return response.json();
  }
  try {
    let result;
    if (action.type === "create" && action.solo) {
      const local = api(action);
      sessionStorage.solo = checkpoint(local.code);
      return structuredClone(local);
    }
    if (action.type === "create" || action.type === "join") {
      if (action.type === "join" && !valid(action.code))
        return { error: "Missing" };
      await import("./peerjs.min.js");
      if (action.type === "create") {
        result = api(action);
        hostCode = result.code;
        await connect(hostCode, true);
      } else {
        await connect(action.code, false);
        result = await send(action);
        if (result.error) close();
      }
    } else result = link ? await send(action) : api(action);
    if (sessionStorage.solo && action.type !== "leave")
      sessionStorage.solo = checkpoint(action.code);
    if (action.type === "leave") {
      delete sessionStorage.solo;
      close();
    }
    return structuredClone(result);
  } catch (e) {
    if (["Chat", "Invalid", "Full"].includes(e.message))
      return { error: e.message };
    close();
    return {
      error:
        action.type === "leave" ? undefined : action.id ? "Missing" : "Network",
    };
  }
}
