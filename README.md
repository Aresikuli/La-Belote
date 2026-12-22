# La Belote · Coinche Valdôtaine

A private, four-seat Aosta Valley card game. The [original site](https://valdostan-coinche-play.base44.app/) informed the title, menu, language choices, partnership signals, score display and felt table. This is a new implementation with locally served artwork, icons and fonts. The background is an original AI-generated Alpine illustration. The Lucide and font license files are in `public/`.

## Run

Use Node.js 22 or newer. No packages, API keys, build step or database are needed.

```sh
npm test
npm start
```

Open http://localhost:3000. Use HOST and PORT to change the bind address or port. Use a single long-running Node process. Static hosting such as GitHub Pages cannot run the multiplayer service. Restart after changing public files, which the server loads at startup.

- Play solo against three bots or create a private table. Send the code privately. A friend can select “Join as host’s partner” before joining. Start fills remaining seats with bots.
- Refresh the same tab to resume. After 45 seconds without polling, a bot takes turns until the player returns. Leaving explicitly releases the seat. The room closes when the last human leaves or after 30 minutes without requests from players.
- Settings changes the target for new tables. English and Italian are available. Patois is partial and uses Italian fallback. Have a local speaker review it.
- Six preset reactions are available only to human partners, one every three seconds. Strategic auction calls are visible to the entire table. This is intended for friendly games. Reactions can still be used as agreed signals.

## Rules and house choices

Reference for regional play, bidding, card values, accusi and litige is [La belote valdostana](https://it.wikipedia.org/wiki/Belote#La_belote_valdostana). Local agreements vary. This version uses a 3–2–3 counterclockwise deal, 82 to 802 bids in tens, Contro and Surcontro. The quick default is 500. Choose 1,000 or 2,000 for longer matches.

- Passing is always allowed. Aspetto needs an ace. Support calls are derived from the hand, once per partner bid. They reopen the action without raising the level. Opening conventions such as 92 promising both top trumps are optional and unenforced.
- The server announces melds and Belote automatically. Best meld by points, combination rank and trump wins the team's melds. Exact cross-team ties cancel melds. Overlapping runs and squares count. Trump queen and king score separately.
- Follow suit and raise on a trump lead when able. If void, cut and overcut when possible unless partner is winning. The last trick adds 10, replaced by 100 for all eight tricks.
- Attack must meet the bid and beat defense. Equal totals favor attack only at ×2 with the bid met. Normal success pays each team's total. Failure pays defenders 162 plus their own bonuses. At ×2 or ×4 only the winning side scores its multiplied award. A tied match at target continues.

## Before public deployment

This repository is a private-play build. Complete [the deployment and privacy review](PRIVACY.md) for your operator, jurisdiction and hosting provider. No public game service is provisioned by pushing the source.
