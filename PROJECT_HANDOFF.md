# Under the Tree project handoff

Recorded December 2, 2026. The application baseline is `24f349e` on `main`. This document contains the decisions and operating notes needed to pick up the project without the original chat.

## What we built and why

- The original goal was a memorable Secret Santa draw for ten friends. **The North Pole Heist** started as a shared-screen game with QR invites, five two-person missions, and a finale where all ten players hold a button together. That mode is still available as **Live Party (10)** and includes a downloadable crew newspaper.
- Coordinating a live session was difficult, so the main experience became **Under the Tree**, a remote draw for 3–30 people. Each person receives a personal invite and plays whenever they like. The host sets the roster, optional budget, and exchange date at creation. Keep the title **Under the Tree** and support the Santa Red, Pine Eve, and Frost themes.
- An earlier remote version used a railway switch puzzle, a bell tower, and a clockwork vault. The dark night-train artwork, snow globe, and postage-stamp progress were intermediate designs. Feedback favored a recognizably Christmas experience with three clearly different activities, one active task, and an obvious next action. The current design puts the payoff in a hands-on gift unwrap and a keepsake showing the recipient.
- We made host, player, and remote exchange walkthrough videos while iterating. They predate the final experience and were removed from the current tree for the MIT-licensed release. Git history still contains the earlier versions. The public practice link is the current way to show the experience with sample data.
- A later local-only Three.js prototype put the tree, globe, and parcel inside an Alpine train carriage and added an 18-second simulated preview. The user rejected its look. We reverted the redesign and stopped its local server. The prototype never went to Cloudflare and is outside the current product direction.

## Player experience

1. **Light the tree.** Match four ornaments to their hooks, then tap the star to finish lighting the tree.
2. **Wake the snow globe.** Swirl the dome or tap **Shake snow globe**, then play and repeat a randomized five-note carol. Watch the labeled lanterns if sound is off. **Replay carol** and **Show order** help after playback or a missed note.
3. **Unwrap the gift.** Slide the ribbon, then scratch away the wrapping or use **Pop the Present Open!**. Once the unwrap action succeeds, the sleigh and ornament carousel lead to the gift tag. The carousel illustrates a draw that was already made.

The gift tag shows the recipient, their hint if they left one, and any exchange details. Players can save the tag as a PNG, replay the unwrap, and share a spoiler-free reaction. They can leave their own hint **below** the tag and return to the same invite to see their own recipient’s latest hint. Completed checkpoints and the assignment survive a reload or device change when using the same invitation. An uncompleted puzzle can restart on reload, including with a fresh globe tune.

Sound defaults to on and begins after a browser interaction. The browser remembers the mute setting. Audio is synthesized with Web Audio, including celesta, sleigh bells, paper crinkle, and the *Jingle Bells* flourish. The mobile globe fix in `24f349e` kept active lanterns bright during playback, slowed the note timing to 720 ms, added a note-name callout and order hint, and explicitly wakes Web Audio on player gestures. Chrome and Safari compatibility, touch targets, muted play, and reduced motion have been design requirements throughout.

## Draw, progress, and privacy

- The Worker shuffles once at remote room creation using `crypto.getRandomValues`, rejection sampling, and Fisher–Yates until there are no self-matches. Every participant gives once and receives once. Opening, replaying, or revisiting an invite never reshuffles the room.
- The Host Draft Board shows invitation links and unwrap progress. Its response excludes recipient names, wish-list hints, and the draw mapping. **A host who retains someone’s invite can open it as that player.** The pass in the URL fragment is a bearer credential. People with sufficient Cloudflare access could also inspect the assignment stored in the Durable Object. The code is open source and the dashboard hides pairings. Neither fact guarantees secrecy from a host who holds the links.
- Three remote checkpoints reuse the original API actions and seed-based proofs for compatibility. `route`, `bells`, and `crack` correspond to tree, globe, and unwrap. The visible five-note melody is checked in the browser. The server checks the legacy four-note proof and checkpoint order. The puzzles are ceremonial steps, and the invite credential controls whose assignment the API serves.
- An invite can include the participant’s name in the query string for personalized chat previews. Keep host and player links in private messages. Use the plain practice URL and fictional names for public demos, screenshots, and bug reports.

## Run, share, and operate

| Task | How |
| --- | --- |
| Develop locally | Use Node.js 22.12 or newer. Run `npm ci` then `npm run dev`. Open the URL Vite prints. |
| Try all three puzzles with fictional data | Add `/?practice=1` to the local origin, or use the public practice URL below. |
| Test invitations | Create a new dummy remote room with fictional names. Open the personal invites in separate browser profiles or private windows. Reload after each Continue step and confirm the gift tag shows the same recipient after reopening. |
| Start a real exchange | Choose **Start a Christmas Draft**, enter unique names one per line, set the budget and date, and save the private Host Draft Board link. Use **Invite text** to DM a personalized message and link to each person. |
| Change the roster or start over | Create a fresh room with the new roster. That room gets a new draw and new links. Creating it does not delete or invalidate older rooms. There is no in-app reset or roster-edit workflow. |
| Verify locally | Run `npm test` and `npm run build`. Then check Chrome and Safari or WebKit with a mobile layout. Try the globe after reopening at step 2, with sound on and off. Verify the reveal, gift tag download, hint update, and host progress with dummy links. |

The public Worker was deployed at [Under the Tree](https://under-the-tree.g-aravind4.workers.dev/). The shareable sample is [Unwrap a Demo Gift](https://under-the-tree.g-aravind4.workers.dev/?practice=1). Temporary Cloudflare tunnel links were used for early dummy invites. The user chose Cloudflare Workers for the public app and skipped ngrok. See the deployment section of the [README](README.md) for hosting a separate copy.

Use local or dummy rooms for testing. There is already an exchange using the public Worker. Keep its invitation URLs, room state, and assignments intact during experiments and troubleshooting. Deployment is a separate action that requires explicit direction. If a player gets stuck at the globe, start by asking them to refresh the same link, play the carol, and use **Show order** during their turn.

For group chat, announce that the **draw** is ready and that each person will get a private DM to find out who they are gifting. State the delivery deadline separately from the exchange date. When everyone has unwrapped, share a spoiler-free image of the fully lit tree and a short caption. A square Santa Red graphic was made for the original exchange. The board itself shows the lit tree and progress, and the repo has no dedicated export for that graphic. The preferred caption closing was:

> Now keep those lips sealed 🤫🎁… happy gift hunting, everyone! ❄️🔔

## Code map

| Area | Files |
| --- | --- |
| Landing, host form, routes, practice | [main.tsx](src/main.tsx), [Practice.tsx](src/Practice.tsx) |
| Host board, invite copy, player flow, wish-list hints | [RemoteRoom.tsx](src/RemoteRoom.tsx), [invite.ts](src/invite.ts), [session.ts](src/session.ts) |
| The three player activities | [TreeLightPuzzle.tsx](src/TreeLightPuzzle.tsx), [SnowGlobeGame.tsx](src/SnowGlobeGame.tsx), [GiftUnwrapReveal.tsx](src/GiftUnwrapReveal.tsx) |
| Keepsake, theme, and audio | [draftTicket.ts](src/draftTicket.ts), [christmas-eve.css](src/christmas-eve.css), [theme.ts](src/theme.ts), [audio.ts](src/audio.ts), [soundPreference.ts](src/soundPreference.ts) |
| Live party and Three.js vault | [Play.tsx](src/Play.tsx), [MissionControl.tsx](src/MissionControl.tsx), [WinterVault.tsx](src/WinterVault.tsx), [vaultScene.ts](src/vaultScene.ts) |
| Room state, draw logic, and personalized social previews | [worker/index.ts](worker/index.ts), [wrangler.jsonc](wrangler.jsonc), [postPuzzles.ts](src/postPuzzles.ts), [og-card.jpg](public/og-card.jpg) |
| Automated integration tests | [heist.test.mjs](tests/heist.test.mjs) covers live WebSockets, synchronized completion, remote checkpoint order, unique stable assignments, host visibility, and hints. |

The frontend is React and TypeScript with Vite, GSAP, Canvas, Web Audio, and Three.js for the live-party vault. The backend is Cloudflare Workers with one SQLite-backed Durable Object per room, HTTP actions, and WebSocket updates. The source is available under the [MIT License](LICENSE).

## Milestones

| Commit | Result |
| --- | --- |
| `ec5817a` | Added the North Pole Heist and the first three-puzzle remote draw. |
| `8556db1` | Rebuilt the remote experience as Under the Tree. |
| `584f8ce` | Added the MIT license and public README, and removed walkthrough videos from the current tree. |
| `24f349e` | Improved Snow Globe visibility, audio wake on iOS, and the order hint. Pushed and deployed. |

The rough historical token cost discussed for the Under the Tree phase was **about US$20 at illustrative API rates**. Logged usage was about 1.33M fresh input tokens, 46.14M cached input tokens, and 229K output tokens. This is an API-equivalent estimate for the logged phase. The original prototype, later local train experiment, and actual provider billing are outside its scope.
