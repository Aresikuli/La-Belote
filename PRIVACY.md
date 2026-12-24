# Privacy and deployment review

The in-game notice lives in [docs/privacy.js](docs/privacy.js). It uses the public GitHub identity of the project owner. Confirm the legal operator and provide a private rights-request contact. Review legal bases, provider terms, retention, international transfer safeguards and actual deployment practices with the operator. Never commit secrets, user records or personal contact details without authorization.

## GitHub Pages

GitHub [logs IP addresses for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection). No game API runs on GitHub. All game assets are same-origin. A solo snapshot and settings live in session storage. Leaving clears the seat and game. Expired snapshots are rejected after 30 minutes. Browser session restore may retain storage.

Online play starts only on create or join. PeerJS Cloud coordinates WebRTC. The default PeerJS configuration uses Google STUN and PeerJS TURN. Network addresses, peer identifiers and connection metadata can reach these providers. Game messages travel over WebRTC data channels. The host browser validates actions, deals private hands and routes up to five recent preset reactions per pair. Its owner has technical access to all game data. Closing that page ends a match. Only play with trusted people. The project includes no analytics or ad scripts. Provider logs are outside the game's control.

## Optional Node server

### Data flow

| Data | Purpose | Storage and removal |
| --- | --- | --- |
| Random seat credential and table code | Authenticate a returning tab | Browser session storage and server memory. Leave removes the local seat and server credential. Closing the tab normally clears session storage. Browser restore may retain it. |
| Language, sound and target | Requested preferences | Browser session storage until cleared or tab expiry |
| Hands, score, auction, assigned aliases and presence | Validate moves and resume play | RAM only. Rooms expire after 30 minutes of inactivity, last explicit departure or server restart. A departure can leave moves in the remaining game. |
| Preset message numbers and times | Team reactions | Last five per team in room memory. Cleared on a teammate's departure or room expiry. |
| Connection address and counters | Limit abuse | RAM for approximately one minute. Behind a proxy the server sees the proxy address. Review infrastructure logging separately. |

No account registration, free text, analytics, advertising, third-party scripts or tracking cookies. Room codes grant admission until play begins. A seat key authorizes actions and access to a hand. Do not collect these keys in support tickets. Transport encryption is required in production. Messages are visible to the server.

## Operator checklist

- Confirm the lawful basis for each purpose under applicable law. For EU operations, evaluate necessity for the requested service under GDPR Article 6(1)(b) and document the balancing test for security under 6(1)(f) if relying on those grounds. Publish the selected bases, required data and consequences of withholding it. Review local rules for device storage, including the strictly necessary exemption. Reassess consent before adding optional tracking.
- Publish a rights request channel, applicable objection and complaint routes, and response procedures. Verify requests proportionately without collecting unnecessary identity data. Assess children's access, consumer terms, accessibility, regional gaming law and artwork rights before release. Do not introduce stakes or prizes without a separate review.
- Review provider agreements, subprocessors, international transfers, incident handling, backups and deletion. Disable request-body and secret logging. Set log retention and deletion at the proxy and host. Check the actual service against the notice. This checklist cannot certify compliance.
- Run one process behind HTTPS with the original Host header preserved. Restrict direct access to the origin, enforce allowed hostnames and configure HSTS, request size, timeouts and per-client rate limits at the edge. Tune the in-process limit for a shared proxy before scaling. Rooms are ephemeral and lost on restart. Do not horizontally replicate without designing shared state and revisiting retention.

References include the [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) and [Garante per la protezione dei dati personali](https://www.garanteprivacy.it/).
