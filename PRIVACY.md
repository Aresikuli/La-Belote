# Privacy and deployment review

Replace the private-test notice in `public/operator.txt` before launch. The app displays this plain text in Privacy & terms. Include controller name, address, privacy contact, DPO or representative if applicable, effective date, applicable hosting providers, processing locations, transfer safeguards and actual log retention. Provide translations for your audience. Never commit secrets, user records or private contact details to this public repository.

## Data flow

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
