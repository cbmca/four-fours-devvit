# Four Fours

A daily math puzzle on Reddit. Every player gets the same target number and has to build
an expression that hits it using **exactly four 4s**.

Play it live: [r/FourFours](https://www.reddit.com/r/FourFours)

## Overview

Four Fours is the classic "four fours" math puzzle, rebuilt as a native Reddit game. Once
a day, everyone in the community sees the same target number. The challenge is to reach
it using exactly four 4s and any combination of:

- Addition, subtraction, multiplication, division (`+ − × ÷`)
- Exponents (`^`), square root (`√`), and factorial (`!`)
- Decimals (`.4`) and concatenation (`44`, `444`)
- Parentheses for grouping

There's no penalty for taking your time or for guessing wrong — unlimited attempts, but
only your first correct solve counts. Once you solve it, you'll see your time, how many
operators you used, and your rank on that day's leaderboard. Fewer operators generally
means a more elegant solve, so the "obvious" answer often isn't the best one.

## How to play

1. Open today's post in r/FourFours and tap **"Tap to Play"**.
2. Build your expression on the number pad — tap digits, operators, and parentheses.
3. Watch the live four-count and preview value as you build.
4. Hit **Check** when you think you've got it.
5. On a correct solve, see your time, rank, and the day's leaderboard — and copy a share
   card to post your result elsewhere.

A new puzzle posts automatically every day at 6:00 AM Eastern (11:00 UTC) — no need to
check back for a mod to put one up.

## Changelog

- **v0.0.6** — Added factorial (`!`) as an operator. Binds tighter than `^`, `√`, and
  unary `-` (so `4!^√4` is `(4!)^2`, not some other grouping); requires a non-negative
  integer operand.
- **v0.0.3** — Daily puzzle now posts itself automatically via Devvit's scheduler
  (previously required a moderator to trigger it manually each day).
- **v0.0.2** — Migrated to the Devvit Web platform (Hono server, React webview via
  `fetch`), replacing the original Blocks-based architecture after Reddit deprecated
  `addCustomPostType`. Added server-side solve validation, unary minus support, and a
  branded splash/preview screen.
- **v0.0.1** — Initial build: parser/validator/leaderboard core, webview UI, Redis
  storage.

---

## For developers

### Prerequisites
- Node 22
- A Reddit account

### Setup

```bash
npm install

# Authenticate with Reddit — opens a browser tab to approve the CLI
npm run login

# Register the app with Reddit's backend (one-time, required before playtest works)
npm run upload
```

No need to manually create a test subreddit — `devvit playtest` (below) auto-creates one
the first time it runs (`r/four_fours_game_dev` for this app) and records it in
`devvit.json`'s `dev.subreddit` field.

`devvit upload` prompts interactively for an app name (must be globally unique across
Reddit, like a username) and whether the app is NSFW — run it in a real terminal, not
piped, since the prompts don't handle piped input well.

### Development

```bash
npm run dev
```

This runs `devvit playtest`, which builds the client + server (via `devvit.json`'s
`scripts.dev`) and hot-deploys on every save. Navigate to your test subreddit → click the
`⋯` overflow menu → "Post Today's Four Fours" to create a post (also fires automatically
via the scheduler — the menu action is a manual fallback). Tap the post to play.

### Release to production

```bash
npm run upload
npx devvit install r/FourFours four-fours-game
```

### Submitting for App Directory review

```bash
devvit publish            # unlisted — installable by you on any size subreddit
devvit publish --public   # public — discoverable and installable by any mod on Reddit
```

Before submitting, per [Reddit's publishing requirements](https://developers.reddit.com/docs/publishing):
- This README serves as the required app description file (overview, instructions,
  changelog above).
- Test across viewport sizes (mobile app, desktop web, old.reddit.com) — not yet done.
- Content is moderatable by design: standard Reddit posts, no free-text user input
  rendered anywhere (leaderboard shows only usernames, already Reddit-moderated).
- No payments, no NSFW content, no external network calls from the webview.

## Architecture

```
src/
├── shared/            # Pure code shared by client and server
│   ├── api.ts             # client<->server fetch contract types
│   └── game/
│       ├── parser.ts      # recursive descent expression evaluator
│       ├── validator.ts   # four-4s rule checker
│       └── operators.ts   # operator table
├── server/            # Hono app — runs on Reddit's infra (Node, CommonJS bundle)
│   ├── index.ts            # app entry: wires /api and /internal routes
│   ├── routes/
│   │   ├── api.ts              # GET /api/init, POST /api/solve (server-validated)
│   │   ├── menu.ts             # mod "Post Today's Four Fours" action
│   │   └── cron.ts             # daily puzzle rotation + auto-post (scheduled task)
│   ├── core/post.ts        # reddit.submitCustomPost wrapper + ensureTodaysPost()
│   ├── redis.ts            # all Redis helpers (no inline keys)
│   └── puzzle.ts           # date-seeded target generator
└── client/             # Two webview entrypoints (see devvit.json post.entrypoints)
    ├── splash.html / splash.tsx   # inline "Tap to Play" screen, shown by default
    ├── game.html / game.tsx       # the real game, opened via requestExpandedMode
    ├── App.tsx                # state machine, talks to the server via fetch('/api/...')
    └── components/
        ├── Board.tsx       # main game UI
        ├── NumPad.tsx      # tap input
        ├── Result.tsx      # solved state + share card
        └── Leaderboard.tsx # today's top solvers
```

The client never talks to the server via `postMessage` — it's plain `fetch()` to
`/api/*` endpoints, like any web app.

## Storage (Redis)

| Key | Value |
|-----|-------|
| `puzzle:YYYY-MM-DD` | target number (string) |
| `posted:YYYY-MM-DD` | `"1"` (duplicate guard) |
| `score:YYYY-MM-DD:username` | JSON ScoreEntry |
| `leaderboard:YYYY-MM-DD` | sorted set (score = timeMs) |

## Subreddits

- **`r/four_fours_game_dev`** — private playtest subreddit, auto-created by `devvit
  playtest`. Iterate here; `dev.subreddit` in `devvit.json` points at it.
- **`r/FourFours`** — the real, public-facing home for the game. Installed manually via
  `devvit install` (not `devvit playtest`) so it only ever runs `@latest` uploaded
  builds, not in-progress dev code. Re-run `npm run upload` then
  `npx devvit install r/FourFours four-fours-game` to push a new release here.

## Build phases

- [x] Phase 0 — Scaffold
- [x] Phase 1 — Game logic (parser, validator, unit tests)
- [x] Phase 2 — Webview UI
- [x] Phase 3 — Server layer (server-validated solves, Hono routes)
- [x] Phase 4 — Leaderboard + share card
- [x] Phase 5 — Migrated off the deprecated `addCustomPostType`/Blocks architecture to
      Devvit Web after the old one silently stopped rendering on the live platform.
- [x] Production subreddit — `r/FourFours` created, branded, app installed and posting
      automatically.
- [ ] App Directory submission — cross-viewport testing, then `devvit publish --public`
      for review.
