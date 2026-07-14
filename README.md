# Four Fours — Reddit Devvit App

Daily math puzzle game for Reddit. Use exactly four 4s to hit today's target number.

Built on [Devvit Web](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview) —
Reddit's web-stack app platform (Hono server + React webview, not the deprecated Blocks/`addCustomPostType` model).

---

## Quickstart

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
`⋯` overflow menu → "Post Today's Four Fours" to create a post. Tap the post to play.

### Upload to App Directory

```bash
npm run upload
```

---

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
│   │   └── cron.ts             # daily puzzle rotation (scheduled task)
│   ├── core/post.ts        # reddit.submitCustomPost wrapper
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

## Build phases

- [x] Phase 0 — Scaffold
- [x] Phase 1 — Game logic (parser, validator, unit tests)
- [x] Phase 2 — Webview UI
- [x] Phase 3 — Server layer (server-validated solves, Hono routes)
- [x] Phase 4 — Leaderboard + share card
- [x] Phase 5 — Migrated off the deprecated `addCustomPostType`/Blocks architecture to
      Devvit Web after the old one silently stopped rendering on the live platform.
      Confirmed working end-to-end on `r/four_fours_game_dev`: splash screen, tap to
      expand into the real game, solve flow, leaderboard.
- [x] Production subreddit — `r/FourFours` created, branded (icon + banner in
      `assets/`, generated via `scripts/generate-subreddit-assets.py`), app uploaded as
      `@latest` (v0.0.2) and installed via `devvit install r/FourFours four-fours-game`.
- [ ] App Directory submission — broader playtest pass (multiple solvers, leaderboard
      ordering, error states), then public review submission.

## Subreddits

- **`r/four_fours_game_dev`** — private playtest subreddit, auto-created by `devvit
  playtest`. Iterate here; `dev.subreddit` in `devvit.json` points at it.
- **`r/FourFours`** — the real, public-facing home for the game. Installed manually via
  `devvit install` (not `devvit playtest`) so it only ever runs `@latest` uploaded
  builds, not in-progress dev code. Re-run `npm run upload` then
  `npx devvit install r/FourFours four-fours-game` to push a new release here.
