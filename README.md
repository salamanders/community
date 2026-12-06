# Good Together

Single-screen neighborhood sharing app built on Firebase's free Spark plan (Auth + Firestore + Hosting).

Live site: `https://good-together-local.web.app`

## Features (V1 MVP)

- **One screen**: Neighbor offers and asks (`Give`, `Lend`, `Offer`, `Ask`) with one primary button (`Ask / Offer`).
- **Auto-tagged topics**: 8 plain groups and 48 specific starter tags inferred automatically in the browser.
- **Plus Code proximity**: Stores only an 8-character Plus Code (~2 blocks), never exact addresses. Proximity expands automatically when quiet and shrinks as neighbors join.
- **Direct contact handoff**: Each neighbor chooses how to be reached (`Email`, `Text message`, `Google Chat`, or `Facebook Messenger`). No separate in-app inbox to check.
- **Lend toggle**: Mark your own `Lend` items `Borrowed` or `Returned` directly on the card.
- **Passwordless auth**: Google Sign-In and Email Link. No passwords stored.
- **Paper invites**: Copyable web address and 4-up printable invite page.
- **Spark plan compatible**: 1 client-compressed photo per listing stored in Firestore. No billing account required.

## Run Locally with Firebase Emulators

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Firebase Emulator Suite (Auth `:9099`, Firestore `:8080`, UI `:4000`):
   ```bash
   npm run emulators
   ```
3. In a second terminal, seed sample neighbors and listings:
   ```bash
   npm run seed
   ```
4. Start the Vite dev server:
   ```bash
   npm run dev
   ```

## Run Tests

- Unit tests:
  ```bash
  npm test
  ```
- Firestore Security Rules tests (starts Firestore Emulator):
  ```bash
  npm run test:rules
  ```
- Lint and production build:
  ```bash
  npm run lint && npm run build
  ```

## Deploy to Firebase (Spark Plan)

1. Put the Firebase Web App config in `.env.production.local` (use `.env.example` as a template and set `VITE_USE_EMULATORS=false`).
2. Build and deploy:
   ```bash
   npm run build
   npx -y firebase-tools@latest deploy --only firestore,hosting --project good-together-local
   ```

To rename the app later, edit `APP_CONFIG.name` in `src/config.ts`.

## Update Nearby Book Box Cells (OpenStreetMap)

Good Together keeps a static list of 8-character Plus Code cells that contain a public bookcase in `src/data/bookBoxCells.json`. When a neighbor's 9 walking-distance cells match that list, the board shows a card linking to `https://littlefreelibrary.org/map/`.

Refresh the file from OpenStreetMap (defaults to California):

```bash
npm run update:book-boxes
```

Optional flags:

- `--bbox=south,west,north,east` — custom map bounds (or set `BOOK_BOX_BBOX`)
- `--input=overpass.json` — convert a local Overpass JSON export offline
