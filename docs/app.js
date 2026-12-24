import { staticSite, exchange } from "./network.js";
import { landscape, zoom, atlas, weather } from "./valle.js";
import { bot } from "./game.js";
import { policy } from "./privacy.js";
const $ = (s) => document.querySelector(s),
  app = $("#app"),
  modal = $("dialog");
let lang = Number(sessionStorage.lang ?? 1),
  sound = sessionStorage.sound !== "off",
  target = Number(sessionStorage.target || 500),
  audio,
  g,
  busy = false,
  amount = 82,
  suit = "H",
  unread = false,
  timer,
  screen = "";
const t = (en, it, pat) => [en, it, pat || it][lang];
const icon = (name) =>
  name ? '<i style="--icon:url(./' + name + '.svg)"></i>' : "";
const button = (act, label, img = "", cls = "", disabled = false) =>
  '<button data-act="' +
  act +
  '" class="' +
  cls +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  icon(img) +
  label +
  "</button>";
const small = (act, img, title) =>
  '<button data-act="' +
  act +
  '" class="circle" aria-label="' +
  title +
  '" title="' +
  title +
  '">' +
  icon(img) +
  "</button>";
const rules = (t) =>
  button(
    "rules",
    t("How to play", "Come si gioca", "Comèn dzouyé"),
    "book-open",
    "link",
  );
const privacy = () => t("Privacy & terms", "Privacy e condizioni");
const glyph = { S: "♠", H: "♥", C: "♣", D: "♦" };
function pip(s) {
  return (
    '<span class="' +
    ("HD".includes(s) ? "red" : "black") +
    '">' +
    glyph[s] +
    "</span>"
  );
}
function card(c) {
  const [s, r] = c,
    rank = r === "T" ? 10 : r;
  return (
    '<span class="card ' +
    ("HD".includes(s) ? "red" : "black") +
    '"><b>' +
    rank +
    "<br>" +
    glyph[s] +
    "</b><strong>" +
    glyph[s] +
    "</strong><b>" +
    rank +
    "<br>" +
    glyph[s] +
    "</b></span>"
  );
}
function header() {
  return (
    "<header>" +
    (g
      ? small("leave", "log-out", t("Leave", "Esci"))
      : '<div class="brand">' + icon("mountain-snow") + "La Belote</div>") +
    "<nav>" +
    small("sound", sound ? "volume-2" : "volume-x", t("Sound", "Audio")) +
    button(
      "language",
      ["EN", "IT", "PAT"][lang] + icon("chevron-down"),
      "globe",
      "language",
    ) +
    small("settings", "settings", t("Settings", "Impostazioni")) +
    "</nav></header>"
  );
}
function render() {
  const oldCards = new Set(
    Array.from(document.querySelectorAll(".played"), (n) => n.textContent),
  );
  const dealing = g?.phase === "bid" && !document.querySelector(".hand");
  document.documentElement.lang = ["en", "it", "frp"][lang];
  document.body.className = g ? "playing" : "";
  app.innerHTML =
    header() +
    (g
      ? table()
      : `<main class="home"><div class="fan" aria-hidden="true"><em>✦</em>${card("CA")}${card("HA")}${card("SA")}<em>✦</em></div>
 <h1>Coinche<small>Valdôtaine</small></h1>
 <div class="orn">${t("Aosta Valley Belote", "Belote Valle d’Aosta", "Belote de la Val d’Outa")}</div>
 <div class="actions">${button("solo", t("Play solo", "Gioca da solo", "Dzouya solet") + icon("chevron-right"), "play", "primary big")}${button("multi", t("Multiplayer", "Multigiocatore") + icon("chevron-right"), "users", "big")}
 <div class="duo">${button("quick", t("One deal", "Mano secca"), "rotate-ccw")}${button("learn", t("Training", "Allenamento"), "book-open")}</div>
 ${rules(t)}</div></main>
 ${landscape(t)}
 <footer>${button("atlas", t("Explore the valley", "Esplora la valle"), "mountain-snow", "link")}${button("weather", weather(t), "", "link")}${button("privacy", privacy(), "shield-check", "link")}</footer>`);
  if (dealing) {
    $(".hand").classList.add("dealing");
    document
      .querySelectorAll(".hold")
      .forEach((el, n) => el.style.setProperty("--n", n));
  }
  document.querySelectorAll(".played").forEach((el) => {
    if (oldCards.has(el.textContent)) el.classList.add("old");
  });
}
function table() {
  const { i, phase, players, score, bid, mult, turn, hand, round } = g;
  if (phase === "lobby")
    return `<main class="panel lobby"><h2>${t("Private table", "Tavolo privato")}</h2><p>${t("Share this room code", "Condividi il codice")}</p>${button("copy", g.code, "copy", "code")}<p>${t("Opposite seats are partners", "I compagni siedono di fronte")}</p>${players.map((x, j) => "<p>" + name(j) + " · " + (j % 2 === i % 2 ? t("Your team", "La tua squadra") : t("Opponent", "Avversario")) + "</p>").join("")}${i === 0 ? button("start", t("Start game", "Inizia"), "play", "primary") + "<p>" + t("Bots fill empty seats.", "I bot occupano i posti vuoti.") + "</p>" : t("Waiting for host…", "In attesa…")}</main>`;
  const team = i % 2,
    active = turn === i;
  const seat = (k) => {
    const j = (i + k) % 4,
      x = players[j];
    return (
      '<div class="seat s' +
      k +
      (j === turn ? " current" : "") +
      '">' +
      '<span class="backs" aria-hidden="true">' +
      "<u></u>".repeat(x.count) +
      "</span>" +
      name(j) +
      "<small>" +
      (x.away ? "○ " : x.bot ? "Bot · " : "") +
      x.count +
      " ▣</small></div>"
    );
  };
  const contract = bid
    ? bid.amount + pip(bid.suit) + " ×" + mult + " · " + name(bid.p)
    : "—";
  const chat = players[(i + 2) % 4].bot
    ? ""
    : button(
        "chat",
        unread ? "● " + t("Partner", "Compagno") : t("Partner", "Compagno"),
        "message-circle",
      );
  const summary = ["round", "end"].includes(phase);
  return `<main class="game"><div class="score"><span>${t("Us", "Noi", "No")} <b>${score[team]}</b></span><small>${t("Deal", "Mano")} ${round} · ${g.target === 1 ? t("One deal", "Mano secca") : g.target + " pt"}</small><span>${t("Them", "Loro", "Lo")} <b>${score[1 - team]}</b></span></div>
 <div class="contract">${t("Contract", "Contratto")} · ${contract}</div>
 <section class="felt ${phase}">${summary ? result() : phase === "bid" ? auction() : seat(1) + seat(2) + seat(3) + g.trick.map((x) => '<div class="played p' + ((x.p - i + 4) % 4) + '">' + card(x.card) + "</div>").join("") + '<div class="tricks">' + t("Tricks", "Prese") + " " + g.wins[team] + " – " + g.wins[1 - team] + "</div>"}</section>
 ${summary ? "" : '<div class="turn">' + (phase === "collect" ? "✦" : active ? t("Your turn", "Tocca a te", "Tocca a té") : name(turn) + " …") + '</div><div class="hand">' + hand.map((c) => button("card-" + c, card(c), "", "hold", !g.legal.includes(c))).join("") + "</div>"}
 <div class="tools">${sessionStorage.coach && active && ["bid", "play"].includes(phase) ? button("hint", t("Hint", "Consiglio"), "", "primary") : rules(t)}${button("log", t("History", "Cronologia"))}${chat}</div></main>`;
}
function name(j) {
  return j === g.i ? t("You", "Tu", "Té") : g.players[j]?.name || "—";
}
function result() {
  const a = g.i % 2,
    b = 1 - a,
    end = g.phase === "end";
  return (
    "<div><h2>" +
    (end
      ? g.score[a] > g.score[b]
        ? t("You won!", "Avete vinto!")
        : t("You lost", "Avete perso")
      : t("Deal complete", "Fine mano")) +
    "</h2><p>" +
    (g.made
      ? t("Contract made", "Contratto realizzato")
      : t("Contract failed", "Contratto fallito")) +
    "</p>" +
    [
      [t("Cards", "Carte"), g.raw],
      [t("Bonuses", "Bonus"), g.bonus],
      [t("Awarded", "Assegnati"), g.award],
    ]
      .map(([l, x]) => "<p>" + l + " · " + x[a] + " / " + x[b] + "</p>")
      .join("") +
    button(
      "next",
      end ? t("Rematch", "Rivincita") : t("Next deal", "Prossima mano"),
      "chevron-right",
      "primary",
    ) +
    "</div>"
  );
}
function logline(l) {
  return (
    name(l.p) +
    " · " +
    (l.type === "bid" ? l.amount + pip(l.label.at(-1)) : l.label)
  );
}
function auction() {
  const { turn, i, bid, mult, log, hand } = g,
    min = bid ? bid.amount + 10 : 82;
  amount = Math.max(amount, min);
  let html =
    '<div class="auction"><h2>' +
    t("Bidding", "Dichiarazioni") +
    '</h2><div class="history">' +
    (log.slice(-3).map(logline).join(" &nbsp; ") ||
      t("Choose your bid or pass", "Dichiara o passa")) +
    "</div>";
  if (turn !== i) return html + "<p>" + name(turn) + " …</p></div>";
  if (mult === 1 && min <= 802)
    html +=
      '<div class="row">' +
      Object.keys(glyph)
        .map((s) => button("suit-" + s, pip(s), "", suit === s ? "chosen" : ""))
        .join("") +
      '<select aria-label="Bid" id="amount">' +
      Array.from(
        { length: 1 + (802 - min) / 10 },
        (_, i) =>
          "<option " +
          (amount === min + 10 * i ? "selected" : "") +
          ">" +
          (min + 10 * i) +
          "</option>",
      ).join("") +
      "</select></div>";
  return (
    html +
    '<div class="row">' +
    button("pass", "Passo") +
    (hand.some((c) => c[1] === "A") ? button("wait", "Aspetto") : "") +
    (g.signal ? button("signal", g.signal) : "") +
    (bid &&
    ((mult === 1 && bid.p % 2 !== i % 2) || (mult === 2 && bid.p % 2 === i % 2))
      ? button("double", mult === 1 ? "Contro" : "Surcontro")
      : "") +
    (mult === 1 && min <= 802
      ? button("bid", t("Bid", "Dichiaro", "Dèclaro"), "", "primary")
      : "") +
    "</div></div>"
  );
}
const messages = () => [
  t("Hello!", "Ciao!", "Bonzor!"),
  t("Nice play!", "Ben giocato!"),
  t("Thanks!", "Grazie!", "Mersì!"),
  t("Good luck!", "Buona fortuna!"),
  t("Oops!", "Ops!"),
  t("Good game!", "Bella partita!"),
  t("Well defended!", "Bella difesa!"),
  t("Let’s go!", "Forza!"),
  t("No worries!", "Tranquillo!"),
  t("One more?", "Rivincita?"),
];
modal.onclose = () => document.body.append($("#toast"));
function show(title, html, key = "") {
  if ($("#toast")) document.body.append($("#toast"));
  screen = key;
  modal.dataset.screen = key;
  modal.innerHTML =
    small("close", "x", t("Close", "Chiudi")) + "<h2>" + title + "</h2>" + html;
  if (!modal.open) modal.showModal();
}
function chat() {
  unread = false;
  show(
    t("Partner chat", "Chat col compagno"),
    "<p>" +
      t("Teammates only · 3 s cooldown", "Solo compagni · pausa di 3 s") +
      "</p>" +
      g.chat
        .map((m) => "<p>" + name(m.p) + " · " + messages()[m.msg] + "</p>")
        .join("") +
      '<div class="row">' +
      messages()
        .map((m, i) => button("msg-" + i, m))
        .join("") +
      "</div>",
    "chat",
  );
}
function toast(s) {
  document.querySelector("dialog[open]")?.append($("#toast"));
  if (!modal.open) document.body.append($("#toast"));
  $("#toast").textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3000);
}
function tone() {
  if (!sound || !audio) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.value = 520;
  gain.gain.value = 0.065;
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.14);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + 0.15);
}
async function request(type, data = {}, rev = g?.rev) {
  if (g && ["join", "create"].includes(type)) return;
  if (busy) {
    if (type !== "state") setTimeout(() => request(type, data, rev), 120);
    return;
  }
  busy = true;
  try {
    const auth = JSON.parse(sessionStorage.seat || "{}");
    if (staticSite && (type === "join" || (type === "create" && !data.solo)))
      toast(t("Connecting…", "Connessione…"));
    const x = await exchange({ ...auth, type, rev, ...data });
    if (type === "join" || type === "create") $("#toast").textContent = "";
    if (x.error) {
      if (x.error === "Missing" && auth.id) {
        delete sessionStorage.seat;
        delete sessionStorage.solo;
        delete sessionStorage.coach;
        unread = false;
        g = null;
        modal.close();
        render();
      }
      toast(
        x.error === "Network"
          ? t(
              "Table unreachable. Check the code or network.",
              "Tavolo irraggiungibile. Verifica codice e rete.",
            )
          : x.error === "Chat"
            ? t("Wait 3 seconds", "Attendi 3 secondi")
            : x.error === "Missing"
              ? t("Room or seat expired", "Codice errato o scaduto")
              : x.error === "Full"
                ? t("Table unavailable", "Tavolo non disponibile")
                : t("Try again shortly", "Riprova tra poco"),
      );
      return;
    }
    if (type === "leave") {
      delete sessionStorage.seat;
      delete sessionStorage.solo;
      delete sessionStorage.coach;
      unread = false;
      g = null;
      modal.close();
      render();
      return;
    }
    if (x.id) {
      sessionStorage.seat = JSON.stringify({ code: x.code, id: x.id });
      modal.close();
    }
    const m = x.chat.at(-1),
      changed = m?.time !== g?.chat.at(-1)?.time;
    const redraw =
      x.rev !== g?.rev ||
      changed ||
      x.players.some((p, i) => p?.away !== g?.players[i]?.away);
    if (x.round !== g?.round || type === "bid") amount = 82;
    if (x.turn === x.i && g?.turn !== x.i) tone();
    g = x;
    if (changed && m && m.p !== x.i) {
      unread = true;
      toast(name(m.p) + " · " + messages()[m.msg]);
    }
    if (changed && modal.open && screen === "chat") chat();
    if (redraw) render();
  } catch {
    toast(t("Connection problem", "Problema di connessione"));
  } finally {
    busy = false;
  }
}
document.onchange = (e) => {
  if (e.target.id === "amount") amount = Number(e.target.value);
};
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (sound && window.AudioContext) audio ??= new AudioContext();
  tone();
  const [act, v] = b.dataset.act.split("-");
  switch (act) {
    case "close":
      modal.close();
      return;
    case "sound":
      sound = !sound;
      sessionStorage.sound = sound ? "on" : "off";
      break;
    case "language":
      return show(
        t("Language", "Lingua", "Lènga"),
        ["English", "Italiano", "Patois"]
          .map((l, i) => button("lang-" + i, l, i === lang ? "check" : ""))
          .join(""),
      );
    case "lang":
      sessionStorage.lang = lang = +v;
      modal.close();
      break;
    case "settings":
      return show(
        t("Settings", "Impostazioni"),
        "<p>" +
          t("Target for new games", "Obiettivo nuove partite") +
          "</p>" +
          [500, 1000, 2000]
            .map((n) => button("goal-" + n, n, n === target ? "check" : ""))
            .join("") +
          "<p>" +
          button("privacy", privacy(), "shield-check", "link") +
          "</p>",
      );
    case "goal":
      sessionStorage.target = target = +v;
      modal.close();
      break;
    case "atlas":
      return show(
        t("Explore the valley", "Esplora la valle"),
        atlas(t),
        "atlas",
      );
    case "see": {
      const [title, content] = zoom(Number(v), t);
      show(title, content, "animal");
      modal.scrollTop = 0;
      return;
    }
    case "weather":
      weather(t, true);
      break;
    case "learn":
      sessionStorage.coach = "1";
      return request("create", { solo: true, target });
    case "quick":
      return request("create", { solo: true, target: 1 });
    case "solo":
      return request("create", { solo: true, target });
    case "multi":
      show(
        t("Multiplayer", "Multigiocatore"),
        "<p>" +
          t(
            "Invite up to three friends. Choose the host’s team to play together.",
            "Invita fino a tre amici. Scegli la squadra del creatore per giocare insieme.",
          ) +
          "</p>" +
          (staticSite
            ? '<p class="networkNote">' +
              t(
                "Creating or joining connects to PeerJS and Google STUN. The host can see hands, messages and network addresses. Keep the host tab open.",
                "Creando o entrando ti colleghi a PeerJS e Google STUN. Chi ospita può vedere mani, messaggi e indirizzi di rete. Tieni aperta la scheda del tavolo.",
              ) +
              "</p>" +
              button("privacy", privacy(), "shield-check", "link") +
              "<br>"
            : "") +
          button(
            "create",
            t("Create table", "Crea tavolo"),
            "plus",
            "primary",
          ) +
          '<hr><label><input id="partner" type="checkbox"> ' +
          t("Join as host’s partner", "Entra come compagno del creatore") +
          '</label><form><input required maxlength="8" minlength="8" aria-label="Room code" placeholder="' +
          t("Room code", "Codice tavolo") +
          '">' +
          button("join", t("Join", "Entra")) +
          "</form>",
      );
      modal.querySelector("form").onsubmit = (e) => {
        e.preventDefault();
        request("join", {
          partner: $("#partner").checked,
          code: modal.querySelector("form input").value.trim().toUpperCase(),
        });
      };
      return;
    case "create":
      return request("create", { target });
    case "join":
      return;
    case "copy":
      try {
        await navigator.clipboard.writeText(g.code);
        toast(t("Copied", "Copiato"));
      } catch {
        toast(g.code);
      }
      return;
    case "leave":
      return show(
        t("Leave table?", "Lasciare il tavolo?"),
        "<p>" +
          (staticSite
            ? t(
                "Leaving as host closes the game for everyone.",
                "Se ospiti, uscendo chiudi la partita per tutti.",
              )
            : t(
                "Your seat will be released. Leaving as host closes the waiting room.",
                "Il posto sarà liberato. Se sei il creatore, la sala di attesa verrà chiusa.",
              )) +
          "</p>" +
          button("exit", t("Leave", "Esci"), "log-out", "primary"),
      );
    case "exit":
      return request("leave");
    case "suit":
      suit = v;
      break;
    case "card":
      return request("play", { card: v });
    case "bid":
      return request("bid", { amount, suit });
    case "chat":
      chat();
      break;
    case "msg":
      return request("chat", { msg: +v });
    case "log":
      return show(
        t("History", "Cronologia"),
        g.log.map((l) => "<p>" + logline(l) + "</p>").join("") +
          "<hr>" +
          t("Last trick", "Ultima presa") +
          "<p>" +
          g.last
            .map(
              (x) =>
                name(x.p) +
                " " +
                x.card.slice(1).replace("T", "10") +
                pip(x.card[0]),
            )
            .join(" · ") +
          "</p>",
      );
    case "hint": {
      const hint = bot({ ...g, hands: { [g.turn]: g.hand } });
      let text =
        hint.type === "play"
          ? t("Try", "Prova") +
            " " +
            hint.card[1].replace("T", "10") +
            pip(hint.card[0]) +
            "<p>" +
            t(
              "Follow the suit led. Save points when your partner is winning.",
              "Rispondi al seme. Se il compagno è in testa puoi conservare le carte forti.",
            ) +
            "</p>"
          : hint.type === "bid"
            ? hint.amount +
              pip(hint.suit) +
              "<p>" +
              t(
                "Look for long suits with a jack or nine.",
                "Privilegia un seme lungo con il fante o il nove.",
              ) +
              "</p>"
            : g.signal || "Passo";
      return show(t("Coach", "Consiglio"), text);
    }
    case "rules":
      return show(t("How to play", "Come si gioca"), info("rules"));
    case "privacy":
      return show(privacy(), policy(t, staticSite), "privacy");
    default:
      return request(act);
  }
  render();
};
function info(k) {
  const en = [
    "Play in pairs, opposite your partner. Eight cards each. Turns run counterclockwise. Reach the target set in Settings.",
    "Bid 82–802 in steps of ten and choose trump. Beat the previous bid. Passo passes, Aspetto signals an ace. Ancora shows two trumps, Alzo three or more. Do shows a singleton. 10 signals the nine, 20 the jack. Signals are public.",
    "Three passes or waits close a bid. Four opening passes or waits redeal. Contro doubles, Surcontro quadruples and closes.",
    "Follow suit. Raise trump when led if possible. When void, trump and overtrump if possible unless your partner leads the trick. Only legal cards light up.",
    "Trump J 9 A 10 K Q 8 7 · 20 14 11 10 4 3 0 0. Other suits A 10 K Q J 9 8 7 · 11 10 4 3 2 0 0. Last trick +10 or sweep +100.",
    "Automatic runs of 3/4/5+ score 20/50/100. Four J/9/A K Q or 10 score 200/150/100. Best meld wins the team’s bonuses. Trump K + Q adds 20 independently.",
    "Meet the bid and outscore opponents. Both keep their points on success. Failure gives defenders 162 plus their bonuses. Doubled games pay only the winning side its multiplied award. A tie favors the bidder only at ×2 if the bid is met.",
  ];
  const it = [
    "Due coppie, otto carte a testa. Il compagno siede di fronte. Si gioca in senso antiorario fino al traguardo scelto nelle impostazioni.",
    "Dichiara da 82 a 802 a passi di dieci, superando la licita precedente. Aspetto indica un asso. Ancora indica due atout, Alzo almeno tre, Do uno solo. 10 segnala il nove, 20 il fante. Segnali pubblici.",
    "Tre Passo o Aspetto chiudono la licita. Quattro iniziali fanno ridare le carte. Contro raddoppia, Surcontro quadruplica e chiude.",
    "Rispondi al seme. Se si apre ad atout devi salire se puoi. Se manchi del seme, taglia e surtaglia se possibile, salvo se vince il compagno.",
    "Atout J 9 A 10 K Q 8 7 · 20 14 11 10 4 3 0 0. Altri A 10 K Q J 9 8 7 · 11 10 4 3 2 0 0 0. Ultima presa +10 o cappotto +100.",
    "Accusi automatici. Scale di 3/4/5+ valgono 20/50/100. Carré di J/9/A K Q o 10 valgono 200/150/100. Conta la coppia con l’accuso migliore. K e Q di atout valgono sempre 20.",
    "Raggiungi il contratto e supera gli avversari. Se riesci, ognuno tiene i propri punti. Se fallisci la difesa segna 162 più i suoi bonus. Con Contro o Surcontro solo chi vince segna i propri punti moltiplicati. Parità a favore dell’attacco solo a ×2 con contratto raggiunto.",
  ];
  return (
    "<article>" +
    t(en, it)
      .map((p) => "<p>" + p + "</p>")
      .join("") +
    (k === "rules"
      ? '<a href="https://it.wikipedia.org/wiki/Belote#La_belote_valdostana" target="_blank" rel="noopener noreferrer">La belote valdostana ↗</a>'
      : "") +
    "</article>"
  );
}
render();
if (sessionStorage.seat) request("state");
setInterval(
  () => {
    if (sessionStorage.seat && !busy) request("state");
  },
  staticSite ? 550 : 1100,
);
