export function policy(t, staticSite) {
  const sections = [
    [
      t("Who runs the game", "Chi gestisce il gioco"),
      t(
        "La Belote is a recreational project by Ares (@Aresikuli). No stakes, accounts, analytics, advertising, tracking cookies or sale of personal data.",
        "La Belote è un progetto ricreativo di Ares (@Aresikuli). Nessuna puntata, account, statistica di visita, pubblicità, cookie di profilazione o vendita di dati personali.",
      ),
    ],
    [
      t("Your device", "Sul dispositivo"),
      t(
        "Session storage holds preferences, a seat credential and, on Pages, your solo game for refresh. Leave to remove the seat and saved deal. Close the tab to clear preferences. Browser restore may retain a session.",
        "La memoria di sessione della scheda contiene preferenze, una chiave di posto e, su Pages, la partita in singolo per riprenderla dopo un aggiornamento. Esci dal tavolo per eliminare posto e mano salvata. Chiudi la scheda per cancellare le preferenze. Il ripristino del browser può conservare la sessione.",
      ),
    ],
    ...(staticSite
      ? [
          [
            "GitHub Pages",
            t(
              "GitHub serves site files and records visitor IP addresses for security even when signed out. GitHub determines its own retention periods. No hands or chat are sent to GitHub by the game.",
              "GitHub distribuisce i file del sito e registra gli indirizzi IP dei visitatori per sicurezza, anche senza accesso a GitHub. I tempi di conservazione dipendono da GitHub. Il gioco non invia mani o messaggi a GitHub.",
            ),
          ],
          [
            t("Optional multiplayer", "Multigiocatore facoltativo"),
            t(
              "Only when you create or join a table, PeerJS Cloud coordinates connections and Google STUN and PeerJS TURN assist WebRTC. They may process IP addresses, connection identifiers and technical metadata, including outside the EEA. A relay may carry encrypted traffic. The host and peers can learn network addresses. Play only with trusted people.",
              "Solo quando crei un tavolo o entri, PeerJS Cloud coordina le connessioni e Google STUN e PeerJS TURN assistono WebRTC. Possono trattare indirizzi IP, identificativi di connessione e metadati tecnici anche fuori dallo SEE. Un relay può trasportare traffico cifrato. Gli indirizzi di rete possono essere visibili ai partecipanti. Gioca con persone di fiducia.",
            ),
          ],
          [
            t("At the table", "Al tavolo"),
            t(
              "The host tab processes hands, aliases, moves, scores and the last five preset reactions per team in memory. The interface shows reactions only to teammates. The host can inspect all data. Leaving removes the seat and team chat. Closing the host page ends the room.",
              "La scheda di chi ospita gestisce in memoria mani, pseudonimi, mosse, punteggi e le ultime cinque reazioni per coppia. Solo i compagni vedono le reazioni nell’interfaccia. Chi ospita ha accesso tecnico a tutti i dati. Uscendo si eliminano il posto e la chat della coppia. Chiudendo la pagina ospitante termina il tavolo.",
            ),
          ],
        ]
      : [
          [
            t("Local server", "Server locale"),
            t(
              "The Node server keeps games and five preset messages per pair in RAM until the last player leaves, restart or 30 minutes idle. Address counters last about one minute. Host logs depend on the provider.",
              "Il server Node conserva in memoria partite e cinque messaggi predefiniti per coppia fino all’ultima uscita, al riavvio o dopo 30 minuti di inattività. Contatori per IP per circa un minuto. I log di hosting dipendono dal fornitore.",
            ),
          ],
        ]),
    [
      t("Purposes and rights", "Finalità e diritti"),
      t(
        "Processing is limited to delivering requested play and settings (GDPR Art. 6(1)(b)) and legitimate interests in abuse prevention (Art. 6(1)(f)). You can play solo without multiplayer services. Contact the project owner via the profile below to request access, correction, erasure, restriction, portability or objection where applicable. You may complain to your supervisory authority. Never post credentials or personal information publicly.",
        "Il trattamento è limitato al gioco e alle impostazioni richieste (art. 6.1.b GDPR) e al legittimo interesse a prevenire abusi (art. 6.1.f). Puoi giocare da solo senza i servizi multigiocatore. Contatta il gestore tramite il profilo indicato per esercitare, ove applicabili, accesso, rettifica, cancellazione, limitazione, portabilità e opposizione. Puoi presentare reclamo al Garante. Non pubblicare chiavi o dati personali.",
      ),
    ],
  ];
  return (
    "<article>" +
    sections.map(([h, p]) => "<h3>" + h + "</h3><p>" + p + "</p>").join("") +
    Object.entries({
      "@Aresikuli": "https://github.com/Aresikuli",
      "GitHub Pages":
        "https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection",
      "GitHub Privacy":
        "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
      PeerJS: "https://peerjs.com/",
      "Google Privacy": "https://policies.google.com/privacy",
      Garante: "https://www.garanteprivacy.it/",
    })
      .map(
        ([label, url]) =>
          '<a target="_blank" rel="noopener noreferrer" href="' +
          url +
          '">' +
          label +
          "</a>",
      )
      .join(" · ") +
    "</article>"
  );
}
