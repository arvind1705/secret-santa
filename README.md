# 🎄 Under the Tree — Interactive Secret Santa Draft

![Under the Tree — Reveal Your Secret Santa](public/og-card.jpg)

An interactive, open-source **Secret Santa name draw** web app for groups of **3–30 people**, with tactile Christmas rituals, synthesized holiday audio, live theme switching, and a host board that tracks unwrap progress. The app runs on **Cloudflare Workers**.

See the [project handoff](PROJECT_HANDOFF.md) for design decisions, release history, privacy boundaries, and operating notes.

Instead of sending dry spreadsheet emails or randomizer screenshots, every participant gets a private link to light a Christmas tree, swirl a glowing snow globe, physically untie and tear open a wrapped mystery box, and claim a downloadable gold-foil **Secret Santa Gift Tag**.

---

## ✨ Features

- **Three Tactile Christmas Rituals (~45–60s per player)**
  1. **Light the Christmas Tree** — Hang glowing ornaments on pine branches to illuminate each fairy-light strand and ignite the North Star topper.
  2. **Swirl the Magic Snow Globe** — Swirl the glass dome (or shake your phone) to kick up a snow-and-gold blizzard, then echo a randomized 5-note Christmas chime sequence that finishes with a harmonized *Jingle Bells* flourish.
  3. **Untie, Rip & Unwrap** — Slide a golden satin bow to untie the ribbon, physically scratch/tear open holly wrapping paper (measured by actual erased pixels), watch a flying Santa sleigh and glowing ornament carousel spin through the group’s names, and burst into confetti over a 3D-tilting keepsake Gift Tag.
- **Zero-Asset Web Audio Christmas Synthesizer** — Synthesizes warm hall reverb, orchestral celesta chimes, double-shake brass sleigh bells, wrapping-paper crinkle foley, and polyphonic holiday fanfares directly in the browser (no external MP3s, instant playback, mute toggle included).
- **Live Christmas Theme Switcher** — Switch anytime between **Santa Red** (default), **Pine Eve**, and **Winter Frost**, with falling snow, rising embers, pointer stardust trail, and full `prefers-reduced-motion` support.
- **Private Invites & Cryptographic Randomness**
  - Pairings are generated once on the server using `crypto.getRandomValues` rejection sampling + Fisher-Yates shuffle into a uniform random derangement (nobody ever draws themselves; every player gives 1 and receives 1).
  - The **Host Draft Board** shows invitations and unwrap progress and lights up a live Christmas tree. Its response excludes pairings and wish-list hints. Anyone with a player's personal link can use it to open that player's gift tag.
- **Persistent Links & Wish-List Hints** — Backed by SQLite Durable Objects. Players resume between steps, revisit their permanent Gift Tag from any device, download a PNG keepsake, share a spoiler-free reaction to the group chat, and leave a wish-list hint (with quick-idea chips) for their own Secret Santa.
- **Dynamic Personalized Chat Previews** — The Cloudflare Worker injects personalized Open Graph tags (`🎄 <Name>, Reveal Your Secret Santa Match!`) and a 1200×630 preview banner for WhatsApp, iMessage, Slack, and Discord.
- **Bonus Live Party Mode (10 Players)** — Includes the original synchronized 10-player shared-screen party mode with QR code joining, five paired missions, and a downloadable crew newspaper poster.

---

## 🚀 Quick Start (Local Development)

Requires **Node.js 22.12+**.

```sh
git clone https://github.com/arvind1705/secret-santa.git
cd secret-santa
npm ci
npm run dev
```

Open the local URL printed by Vite:
- Click **Unwrap a Demo Gift** (or visit `/?practice=1`) to try the full 3-step player experience immediately.
- Click **Start a Christmas Draft** to create a 3–30 person room, copy your private Host Draft Board link, and generate personal invite links.

---

## ☁️ Deploy for Free on Cloudflare Workers

This project is pre-configured for the **Cloudflare Workers Free Plan** (which includes SQLite-backed Durable Objects and static assets at $0/month).

1. *(Optional)* Edit `"name"` in [`wrangler.jsonc`](wrangler.jsonc) to choose your `*.workers.dev` subdomain.
2. Authenticate with your free Cloudflare account and deploy:

```sh
npx wrangler login
npm run deploy
```

3. Open your published `https://<your-worker>.<your-subdomain>.workers.dev` URL, create your draft, bookmark your **private Host Draft Board link**, and DM each person their personal link using the **Invite text** button!

---

## 🧪 Build & Verification

```sh
npm test
npm run build
```

The integration test suite (`tests/heist.test.mjs`) spins up a local Worker runtime and verifies:
- One-to-one derangement matching (zero self-assignments) and persistence across revisits
- Host view excludes recipients, hints, and draw mappings
- Checkpoint ordering, wish-list hint updates, and live 10-player WebSocket reconnection handling

---

## 🎨 Customization

- **Themes & Colors:** Edit CSS custom properties in [`src/christmas-eve.css`](src/christmas-eve.css) and theme definitions in [`src/theme.ts`](src/theme.ts).
- **Audio & Chimes:** Tune the reverb, celesta, sleigh bells, and *Jingle Bells* flourish in [`src/audio.ts`](src/audio.ts).
- **Wish-List Chips & Invite Copy:** Customize quick hint chips and WhatsApp invite text in [`src/RemoteRoom.tsx`](src/RemoteRoom.tsx).
- **Link Preview Banner:** Replace [`public/og-card.jpg`](public/og-card.jpg) (keep 1200×630 and under 300 KB for WhatsApp rich previews) and dynamic OG tag wording in [`worker/index.ts`](worker/index.ts).

---

## 🗂️ Architecture

- **Frontend:** React 19, TypeScript, Vite, GSAP, Three.js (live party vault), Lucide Icons, Web Audio API, HTML5 Canvas (snowfall, stardust, wrapping-paper tear physics, confetti, PNG keepsake generator).
- **Backend:** Cloudflare Workers + SQLite-backed Durable Objects (`worker/index.ts`), storing one isolated room per 6-character code with both HTTPS POST and WebSocket sync.

---

## 📄 License

Released under the [MIT License](LICENSE). Contributions, themes, and new holiday mini-games are welcome!
