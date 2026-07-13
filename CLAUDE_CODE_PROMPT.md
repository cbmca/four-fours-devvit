# Four Fours — Devvit App: Claude Code Build Prompt

## Mission
Build a fully playable Reddit-native "Four Fours" daily math puzzle game using the Devvit platform. This is a real ship target: the app will be submitted to Reddit's App Directory and installed into a dedicated subreddit, then used as an outreach vehicle for mod teams at r/mathpuzzles, r/puzzles, and r/dailygames.

The game is a port of an existing web implementation (geoprowl.com). All core game logic should be treated as already validated — your job is to wire it into Devvit's webview/server architecture correctly, make it feel native to Reddit, and ensure it's App Directory review-ready.

---

## Tech Stack
- **Template**: `npm create devvit@latest --template=react` (do NOT use the Bolt experimental template)
- **Node**: 22 (required)
- **Webview**: Vite + React + TypeScript
- **Server**: Devvit server layer (TypeScript, Node.js, runs on Reddit's infra)
- **Storage**: Reddit's built-in Redis (key-value, free, provided by Devvit — no Supabase, no external DB)
- **Styling**: Tailwind CSS utility classes in the webview
- **Commit style**: conventional commits (`feat:`, `fix:`, `chore:`)
- **Branch strategy**: feature branches off `main`, PRs before merge

---

## Game Rules (implement exactly)
- Player is given a **daily target number** (integer, 1–100)
- Player must build a valid math expression using **exactly four 4s** and any combination of: `+`, `-`, `×`, `÷`, `^` (exponent), `√` (square root of a single 4), `( )` (grouping), `.4` (decimal), `44` or `444` (concatenation)
- Expression must **evaluate to the target number**
- Each day's target is the **same for all players globally** (seeded by date)
- Players get **unlimited attempts** per day but only one solve recorded
- Solve is recorded with: timestamp, number of operators used, attempt count

---

## Project Structure
Scaffold exactly this structure:

```
four-fours-devvit/
├── .clinerules                   # project standards (provided below)
├── devvit.yaml                   # app name, version, permissions
├── package.json
├── tsconfig.json
├── vite.config.ts                # webview build config
├── src/
│   ├── server/
│   │   ├── main.ts               # Devvit entry: scheduler, menu actions, message handler
│   │   ├── redis.ts              # all Redis read/write helpers
│   │   ├── puzzle.ts             # daily target generation (date-seeded)
│   │   └── types.ts              # shared server types
│   └── client/
│       ├── main.tsx              # webview entry point
│       ├── App.tsx               # root component, message bridge
│       ├── types.ts              # shared client types
│       ├── game/
│       │   ├── parser.ts         # expression parser + evaluator
│       │   ├── validator.ts      # four-4s rule enforcement
│       │   └── operators.ts      # operator definitions + precedence
│       └── components/
│           ├── Board.tsx         # main game UI: target display + expression builder
│           ├── NumPad.tsx        # tap/click input: 4, operators, parens, backspace
│           ├── Result.tsx        # solved state, time taken, share card
│           ├── Leaderboard.tsx   # today's top solves (username, time, operators used)
│           └── Preview.tsx       # static Blocks preview shown in feed before webview loads
└── assets/
    └── preview.png               # 1200x630 preview image for feed thumbnail
```

---

## Server Layer (`src/server/main.ts`)

### Scheduler — daily puzzle rotation
```typescript
Devvit.addSchedulerJob({
  name: 'rotate_daily_puzzle',
  onRun: async (_, context) => {
    const today = getTodayKey(); // 'YYYY-MM-DD'
    const target = generateTarget(today); // deterministic from date seed
    await context.redis.set(`puzzle:${today}`, String(target));
  },
});
```
Register the scheduler to run daily at 00:00 UTC.

### Menu action — mod posts today's puzzle
Mods trigger this from the subreddit overflow menu. It creates one Interactive Post per day. Guard against duplicate posts (check Redis for `posted:{today}` key before creating).

```typescript
Devvit.addMenuItem({
  label: 'Post Today\'s Four Fours',
  location: 'subreddit',
  forUserType: 'moderator',
  onPress: async (_, context) => { ... }
});
```

### Message handler — webview ↔ server bridge
Handle these message types from the webview:
- `INIT` → respond with `{ target, date, username, todayLeaderboard }`
- `SOLVE` → validate server-side, write to Redis, respond with `{ success, rank, leaderboard }`

Use `context.ui.webView.postMessage()` and `context.ui.onMessage()`.

---

## Redis Schema
```
puzzle:{YYYY-MM-DD}          → string (target number, e.g. "42")
posted:{YYYY-MM-DD}          → "1" (guard against duplicate posts)
score:{YYYY-MM-DD}:{username} → JSON { solvedAt, operators, attempts, timeMs }
leaderboard:{YYYY-MM-DD}     → Redis sorted set, score = timeMs, member = username
```

---

## Daily Puzzle Generation (`src/server/puzzle.ts`)
Use a simple deterministic seed from the date string so every server instance produces the same number:

```typescript
export function generateTarget(dateKey: string): number {
  // simple djb2-style hash of the date string → integer 1–100
  let hash = 5381;
  for (const char of dateKey) {
    hash = (hash * 33) ^ char.charCodeAt(0);
  }
  return (Math.abs(hash) % 100) + 1;
}
```

---

## Expression Parser (`src/client/game/parser.ts`)
This is the core logic. Build a recursive descent parser that:
1. Tokenizes the input string into numbers (`4`, `44`, `444`, `.4`, `4.4`) and operators
2. Counts occurrences of the digit `4` — must equal exactly 4
3. Evaluates respecting operator precedence: `^` > `√` > `×÷` > `+-`
4. Returns `{ value: number | null, fourCount: number, error: string | null }`

Handle edge cases:
- Division by zero → error
- `√` applied to negative → error  
- Empty expression → error
- More or fewer than four 4s → validation error (not parse error)

Validator (`src/client/game/validator.ts`) wraps the parser and returns:
```typescript
type ValidationResult = {
  valid: boolean;
  value: number | null;
  solves: boolean; // value === target
  error: string | null;
  fourCount: number;
}
```

---

## Client Game UI (`src/client/components/Board.tsx`)

### Layout
- Top: target number (large, bold) + date
- Middle: expression display area (shows what player has built, updates live)
- Bottom: NumPad

### NumPad layout
```
[ 4 ] [ 44 ] [ 444 ] [ .4 ]
[ + ] [  -  ] [  ×  ] [  ÷  ]
[ ^ ] [  √  ] [  (  ] [  )  ]
[    CLEAR   ] [  ⌫  BACK  ]
[        CHECK / SOLVE       ]
```

### Live feedback
- As player builds expression, show live `fourCount` (e.g. "3 of 4 fours used")
- If expression is parseable, show live evaluated value
- Red highlight if fourCount > 4
- Green highlight on correct solve

### Result state
On solve, show:
- "Solved! 🎉" 
- Time taken (mm:ss)
- Operators used count
- Your rank today (#N of M solvers)
- Share card text (copy to clipboard):
  ```
  Four Fours — [date]
  Target: [N] ✓
  Solved in [time] with [ops] operators
  Rank: #[rank] today
  Play on Reddit: r/fourfours
  ```

---

## Leaderboard (`src/client/components/Leaderboard.tsx`)
- Shows top 10 solvers for today
- Columns: rank, username, time, operators used
- Highlight current user's row
- Loads from `INIT` response, updates after `SOLVE` response
- "Be the first to solve today!" empty state

---

## Feed Preview (`src/client/components/Preview.tsx`)
Devvit renders this as a Blocks component (not webview) in the Reddit feed before the user taps to play. Keep it simple — just use a static image post thumbnail rather than dynamic Blocks for v1. Generate `assets/preview.png` at 1200×630 showing: "Four Fours · Daily Math Puzzle · Tap to Play · Today's target: ??"

---

## `devvit.yaml`
```yaml
name: four-fours
version: 0.1.0
actor:
  owner: YOUR_REDDIT_USERNAME

capabilities:
  - redis
  - scheduler

permissions:
  - reddit.read
  - reddit.post

```

---

## Visual Design Direction
The webview should feel like a premium daily puzzle app — think NYT Mini, not a school math worksheet. Design principles:
- **Background**: deep navy `#0F1117` (feels at home in Reddit dark mode)
- **Accent**: electric amber `#F5A623` — used only on the target number and the solve CTA
- **Type**: monospace for the expression display (`font-family: 'JetBrains Mono', monospace`) — equations deserve a code font; system sans for all other text
- **NumPad buttons**: dark gray `#1E2130` base, `#2A2F45` on hover, 8px border radius, generous tap targets (min 52px height on mobile)
- **Solve button**: amber fill, navy text, full-width, bold
- **No unnecessary animation** — one transition only: expression display fades in on each new token

---

## Implementation Order (staged commits)

### Phase 0 — Scaffold
- [ ] `npm create devvit@latest --template=react` → rename/configure
- [ ] Set up `.clinerules`, `devvit.yaml`, `tsconfig.json`
- [ ] Create all empty files with correct exports/stubs
- [ ] `chore: scaffold four-fours-devvit project`

### Phase 1 — Game logic (no UI)
- [ ] `puzzle.ts` — date-seeded target generator with tests
- [ ] `parser.ts` — tokenizer + recursive descent evaluator
- [ ] `validator.ts` — four-4s rule checker
- [ ] `operators.ts` — operator table
- [ ] `feat: implement core game logic and expression parser`

### Phase 2 — Webview UI
- [ ] `NumPad.tsx` — tap input
- [ ] `Board.tsx` — live expression + target display
- [ ] `Result.tsx` — solved state
- [ ] Wire `App.tsx` state machine: idle → playing → solved
- [ ] `feat: implement game UI components`

### Phase 3 — Devvit server layer
- [ ] `redis.ts` — all storage helpers
- [ ] `main.ts` — scheduler, menu action, message handler
- [ ] `INIT` / `SOLVE` message round-trips working
- [ ] `feat: wire devvit server layer and redis storage`

### Phase 4 — Leaderboard + share
- [ ] `Leaderboard.tsx`
- [ ] Share card copy-to-clipboard
- [ ] `feat: add leaderboard and share card`

### Phase 5 — Polish + review prep
- [ ] Preview image / feed thumbnail
- [ ] Playtest on private test subreddit (<200 members)
- [ ] Error states, empty states, loading states
- [ ] `devvit upload` → App Directory submission
- [ ] `feat: polish and review-ready build`

---

## Dev Commands
```bash
npm run login          # authenticate with Reddit
npm run devvit:init    # register app remotely
npm run dev            # hot-reload playtest against your test subreddit
npm run upload         # upload to App Directory
```

Set your test subreddit name in `package.json` → `dev:devvit` script before running `dev`.

---

## Key Constraints
- **No external database** — Redis only, provided by Devvit
- **No external auth** — use `context.reddit.getCurrentUser()` 
- **Test only on Reddit** — the webview backend does not work in Bolt's preview window or localhost
- **App Directory review** requires: working playtest link, public test subreddit, no external data exfiltration, Reddit content policy compliance
- **Node 22** required

---

## Definition of Done (Phase 5)
- [ ] Daily target rotates at midnight UTC and is identical for all players
- [ ] Expression parser correctly validates all four-4s cases including edge cases
- [ ] Solve is recorded once per user per day in Redis
- [ ] Leaderboard shows top 10 with current user highlighted
- [ ] Share card copies correct text to clipboard
- [ ] App loads in under 2 seconds on mobile Reddit client
- [ ] Playtest confirmed working in private test subreddit
- [ ] `devvit upload` completes without errors
- [ ] App Directory submission submitted
