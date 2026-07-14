# Four Fours — Reddit Devvit App

Daily math puzzle game for Reddit. Use exactly four 4s to hit today's target number.

Built on [Devvit](https://developers.reddit.com/docs/dev_guide) — Reddit's native app platform.

---

## Quickstart

### Prerequisites
- Node 22
- A Reddit account
- A test subreddit (create one at reddit.com → "Create a Community", keep it under 200 members)

### Setup

```bash
npm install

# Authenticate with Reddit
npm run login

# Register the app remotely
npm run devvit:init
```

Then open `package.json` and replace `YOUR_SUBREDDIT_NAME` in the `dev:devvit` script with your test subreddit name (just the name, not the full URL).

Also update `devvit.yaml` — replace `YOUR_REDDIT_USERNAME` with your Reddit username.

### Development

```bash
npm run dev
```

Navigate to your test subreddit → click the `⋯` overflow menu → "Post Today's Four Fours" to create a post. Tap the post to play.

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
- [ ] Phase 5 — Polish + App Directory submission (preview art done; still needs a real playtest on a test subreddit, YOUR_SUBREDDIT_NAME / YOUR_REDDIT_USERNAME placeholders filled in, and an actual `devvit upload`)
