# AGENTS.md — Project Guidelines for Good Together

Read this file before changing code or proposing features.

## 1. Communication and UI Language

- Use **Simplified Technical English** in chat and in all app text.
  - Use short sentences and active voice.
  - Cut extra adjectives and filler words. English may not be every user's first language.
- **No internet jargon in the UI**:
  - Do not use words like `post`, `publish`, `account`, `profile`, `feed`, `thread`, `claim`, `QR slip`, or `wider area`.
  - Use everyday words that state **why** a user would click a button: `Ask / Offer`, `Share with neighbors`, `Ask for this`, `Borrow this`, `Ask about this`, `I can help`, `Change`, `Remove`, `Print 4 paper invites (1 page)`.
- **No icon-only buttons or cryptic codes**:
  - Design for an 85-year-old who dislikes modern tech.
  - Every button must have plain text labels (never a lone paper airplane, trash can, crossed circle, or gear icon).
  - Never show raw Plus Codes (like `849V 9WPV+`) in the UI. Keep Plus Codes behind the scenes.

## 2. Core Design Rule: Minimize Everything

- Pressure-test every screen, tab, button, form field, setting, and file:
  - Ask: *"Is this 100% essential for V1 MVP?"* If not, delete it.
- **Avoid settings**: Let the app make smart automatic choices instead of adding dropdowns or toggles (example: no manual distance/reach selector; no manual tag picker in the composer).
- **Single-screen app**: Keep the signed-in experience to one screen:
  - Header: `Good Together` (left) and `Ask / Offer` (right). No navigation tabs. No bottom tab bar.
  - Body: One row of active topic groups, then neighbor cards.
  - Footer: Quiet text links (`Change my name, area, or contact`, `Invite a neighbor`, `Sign out`).
- **Audit for dead code**: After every change, check for and delete unused files, unused dependencies, unused exports, and extra features not requested by the user.

## 3. Product Philosophy (Anti-Nextdoor, Anti-Bias)

- **Purpose**: Help nearby neighbors share items, lend tools, offer skills/tutorials, and ask for help (for example: crochet lessons, sourdough starter, garden tools, laptop malware removal).
- **No Nextdoor dynamics**:
  - Structured mutual-aid actions only: `Give`, `Lend`, `Offer`, `Ask`.
  - No freeform neighborhood chat, news feed, or public comments.
  - No star ratings, karma scores, or leaderboards.
  - No ads or revenue model.
- **Reduce unconscious bias**:
  - Chosen first name or nickname + deterministic generated icon (`src/components/BotanicalAvatar.tsx`). No face photos.
- **Privacy**:
  - Never store exact home addresses or exact GPS coordinates. Snap client-side to an 8-character Plus Code (~2 blocks) and its 6-character parent prefix.
  - Users can switch areas anytime with zero friction during bootstrapping.

## 4. MVP Architecture Decisions

- **Firebase Free Spark Plan only** (no billing account, no Cloud Functions, no Firebase Storage):
  - Project ID: `good-together-local` (`https://good-together-local.web.app`).
  - Auth: Passwordless only (**Google Sign-In** + **Email Link**). Never store passwords.
  - Photos: 1 optional client-compressed WebP/JPEG photo stored inside Firestore (`src/lib/imageCompression.ts`, < 250 KB enforced by `firestore.rules`).
  - Firestore transport (`src/lib/firebase.ts`): Uses `experimentalForceLongPolling: true` in emulator mode and `experimentalAutoDetectLongPolling: true` in production so proxies/webviews do not hang.
- **Auto-sizing Plus Code proximity** (`src/lib/plusCodes.ts`, `src/hooks/useNeighborhoodFeed.ts`):
  - Queries 3×3 grid of 6-char Plus Codes (single Firestore `in` query).
  - Automatically starts wide when quiet (~10 mi) and shrinks toward walking distance (~0.5 mi) as nearby listings grow.
  - Distance labels use everyday words: `Walking distance`, `Few blocks away`, `Same neighborhood`, `Nearby town`.
- **Auto-tagging** (`src/lib/autoTags.ts`):
  - 2-level hierarchy: **8 plain groups** containing **48 specific tags**.
  - Runs silently in-browser via `inferTopicTags(title, description, type)` (instant, \$0, Spark-compatible). Keep tagging isolated behind this function in case it is swapped to AI later.
  - Show only groups/tags that actually have listings on the board.
- **No in-app messaging system**:
  - Each user configures one contact method once (`Email`, `Text message`, `Google Chat`, or `Facebook Messenger`) in `OnboardingModal.tsx`.
  - Clicking an action button opens `ContactModal.tsx` with direct handoff (`mailto:`, `sms:`, Google Chat, `m.me/<username>`) plus a `Copy` button.
- **Lend status**: Owner toggles `Borrowed` / `Returned` directly on their own `Lend` card.
- **Moderation (ultra-light V1)**: Owners can change or remove their own listings. Users can stop seeing a neighbor (stored privately in `users/{uid}/private/settings`). No reporting queue until real traffic exists.
- **Cold-start invites** (`InviteModal.tsx`): Copyable web address (`?area=<cell8>`) and a 4-up printable paper invites page.
- **Frontend stack**: React + TypeScript + Vite + Tailwind CSS + Leaflet/OpenStreetMap (no API keys). No icon library (`lucide-react` intentionally removed).
- **App name**: `Good Together` (edit in `src/config.ts`).

## 5. Verification Commands

Run these before committing:
- `npm run lint` (`oxlint` — must have 0 errors and 0 warnings)
- `npm test` (Vitest unit tests for Plus Codes and 48-tag auto-tagger)
- `npm run test:rules` (live Firestore Emulator security rules assertions)
- `npm run build` (`tsc -b && vite build`)

Local dev with emulators:
1. `npm run emulators` (Auth `:9099`, Firestore `:8080`, UI `:4000`)
2. `npm run seed` (seeds 3 demo neighbors and 6 tagged listings across South Mountain View / North Sunnyvale)
3. `npm run dev`

## 6. Deployment Context

- Deployed to Firebase Spark project `good-together-local` (`https://good-together-local.web.app`).
- Keep Firebase access least-privilege and scoped to this single Spark project. Never ask the user to paste secrets in chat.
- Continue pressure-testing any remaining UI elements, wording, or deployment setup.
