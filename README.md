# The North Pole Heist

Christmas post is an asynchronous Secret Santa exchange for 3–30 people. The host enters the roster and privately sends each person their own invitation. Players connect the railway, repeat a four-note bell tune, and align the vault wheels to open their wax-sealed letter. Each completed stage saves when the player continues. The homepage also offers a practice run. The draw is saved before anyone plays, so participants can finish in any order. Personal links grant access to their named player’s letter. The host desk shows invitations and progress.

Live heist is the original ten-player party mode with five paired missions and a shared-screen finale.

## Play locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the printed URL and choose **Host a heist**. Use **Christmas post** for individual invitations. For the shared-screen game, choose **Live heist**. Enter a gift budget and exchange date if desired. Connect the phones to the same Wi-Fi and scan the room’s QR code. Each player enters a name, alias, and optional gift hint. One player can operate the shared screen and join separately on their phone.

Launch when all ten players have arrived. Sound starts with the first interaction. The shared screen plays the guard’s jingle and the vault unlock sound. Each pair shares clues out loud. Once all five missions are clear, all ten players hold their phone buttons together. Players can reopen the private dossier in the same browser using the same room link. The host can save the crew newspaper as a PNG.

## Build and verify

```sh
npm test
npm run build
```

The integration test starts a local Worker, connects a host and ten players over WebSockets, solves the missions, checks disconnection during the final hold, and verifies privacy and one-to-one assignments. Local room data lives in Wrangler’s local state directory.

## Deploy

For a permanent internet address, authenticate with `npx wrangler login` and run `npm run deploy`. Create the exchange on the published URL so the invitations point at that deployment. The Worker serves the compiled React app and API. Each room uses one SQLite-backed Durable Object to persist progress and assignments and broadcast individual views over WebSockets.
