# Four Fours — Reddit Devvit App

Daily math puzzle game for Reddit. Use exactly four 4s to hit today's target number.

Built on [Devvit](https://developers.reddit.com/docs/dev_guide) — Reddit's native app platform.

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
`devvit.json`'s `dev.subreddit` field, since no subreddit is hardcoded in `dev:devvit`.

`devvit upload` will prompt interactively for an app name (must be globally unique across
Reddit, like a username) and whether the app is NSFW — run it in a real terminal, not
piped, since the prompts don't handle piped input well.

### Development

```bash
npm run dev
```

Navigate to your test subreddit (check `devvit.json`'s `dev.subreddit` field, or the URL
`npm run dev` prints) → click the `⋯` overflow menu → "Post Today's Four Fours" to create
a post. Tap the post to play.

### Upload to App Directory

```bash
npm run upload
```

---

## Architecture

```
src/
├── shared/     # Pure game logic — imported by both client and server
│   └── game/
│       ├── parser.ts     # recursive descent expression evaluator
│       ├── validator.ts  # four-4s rule checker
│       └── operators.ts  # operator table
├── server/     # Devvit layer — runs on Reddit's infra
│   ├── main.ts      # scheduler, menu action, message handler, SOLVE validation
│   ├── redis.ts     # all Redis helpers (no inline keys)
│   ├── puzzle.ts    # date-seeded target generator
│   └── types.ts     # shared message types
└── client/     # Webview — React app in an iframe
    ├── App.tsx       # state machine + Devvit message bridge
    └── components/
        ├── Board.tsx       # main game UI
        ├── NumPad.tsx      # tap input
        ├── Result.tsx      # solved state + share card
        └── Leaderboard.tsx # today's top solvers
```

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
- [x] Phase 3 — Devvit server layer (server-validated solves, `useWebView` hook)
- [x] Phase 4 — Leaderboard + share card
- [ ] Phase 5 — App registered (`four-fours-game`) and installed on `r/four_fours_game_dev`; first live post rendered blank (`height: 'fill'` isn't a valid Blocks size — fixed to `'100%'`, redeployed, not yet re-verified). Still needs a confirmed working playtest and final `devvit upload` for App Directory review.
