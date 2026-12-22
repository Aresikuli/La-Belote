import { spawn } from "node:child_process";
import { test } from "node:test";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

test("private rooms enforce seat authentication, chat isolation, turns and legal cards", async (t) => {
  const port = 33000 + Math.floor(Math.random() * 10000);
  const server = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: port, HOST: "127.0.0.1" },
    stdio: "inherit",
  });
  t.after(() => server.kill());
  async function api(type, data = {}) {
    return (
      await fetch("http://127.0.0.1:" + port + "/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...data }),
      })
    ).json();
  }
  let host;
  for (let n = 0; n < 40 && !host; n++) {
    await delay(50);
    host = await api("create").catch(() => null);
  }
  assert.ok(host);
  const { code, id } = host;
  const partner = await api("join", { code, partner: true });
  assert.equal(partner.i, 2);
  const opp = await api("join", { code });
  await api("join", { code });
  const state = () => api("state", { code, id });
  const game = await api("start", { code, id, rev: (await state()).rev });
  assert.equal(game.hand.length, 8);
  assert.equal(game.hands, undefined);
  assert.equal(game.players[1].id, undefined);
  assert.equal((await api("state", { code })).error, "Missing");
  assert.equal(
    (
      await api("bid", {
        code,
        id: opp.id,
        rev: game.rev,
        amount: 82,
        suit: "S",
      })
    ).error,
    "Invalid",
  );
  assert.equal(
    (await api("chat", { code, id, msg: "untrusted" })).error,
    "Chat",
  );
  await api("chat", { code, id, msg: 2 });
  assert.equal((await api("state", { code, id: partner.id })).chat[0].msg, 2);
  assert.equal((await api("state", { code, id: opp.id })).chat.length, 0);
  assert.equal((await api("chat", { code, id, msg: 1 })).error, "Chat");
  assert.deepEqual((await state()).hand, game.hand);
});
