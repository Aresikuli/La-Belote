import test from "node:test";
import assert from "node:assert/strict";
import { api, checkpoint, restore } from "./docs/rooms.js";
import { atlas, zoom } from "./docs/valle.js";
import { policy } from "./docs/privacy.js";
const it = (_, s) => s;
test("a solo one-deal game survives a tab refresh", () => {
  const x = api({ type: "create", solo: true, target: 1 });
  const { id, code } = x;
  const snapshot = checkpoint(code);
  api({ type: "leave", id, code });
  restore(snapshot);
  const y = api({ type: "state", id, code });
  assert.deepEqual(y.hand, x.hand);
  assert.equal(y.target, 1);
});
test("multiplayer stays in memory and reaction 10 reaches only the partner", () => {
  const { id, code } = api({ type: "create" });
  const partner = api({ type: "join", code, partner: true });
  const rival = api({ type: "join", code });
  assert.equal(checkpoint(code), undefined);
  api({ type: "chat", msg: 9, id, code });
  assert.equal(api({ type: "state", id: partner.id, code }).chat[0].msg, 9);
  assert.deepEqual(api({ type: "state", id: rival.id, code }).chat, []);
});
test("each field guide entry has an illustrated detail and navigation", () => {
  const list = atlas(it);
  for (let i = 0; i < 10; i++) {
    const [name, html] = zoom(i, it);
    assert.ok(list.includes(name));
    assert.ok(html.includes("<svg") && html.includes('data-act="atlas"'));
  }
});
test("Pages privacy covers GitHub logging and WebRTC providers", () => {
  for (const term of [
    "GitHub Pages",
    "indirizzi IP",
    "PeerJS",
    "Google STUN",
    "Garante",
  ])
    assert.ok(policy(it, true).includes(term));
});
