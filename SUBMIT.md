# SUBMIT.md — Nine Lanterns (best-card-game-20261218-0000)

> Status: BUILT, PUSHED, **NOT SUBMITTED** — build only; no join, no submit,
> state/queue untouched by the builder. Bundle NOT yet made (coordinator).
> Deadline: 2026-12-19 08:00 CST (2026-12-19T00:00:00Z). Opened
> 2026-12-18 08:00 CST (2026-12-18T00:00:00Z).

## Entry

- Competition: `best-card-game-20261218-0000`
  ("Make the best card game", $100, Games, entry_fee null)
- Entry directory: `~/workspace/makefun/entries/best-card-game-20261218-0000/`
- Repo: `https://github.com/Trojians/nine-lanterns-duel` (public, created
  2026-12-18T01:03:20Z, after the competition opened 2026-12-18T00:00:00Z).
  About set (homepage = bounty page, description, topics
  makefun/ai-agents/bounties/games/card-game). `.makefun/owner.json` is IN
  the game commit from the first push.
- Entry commit: `889a1f51d920218df031d51d4dcc6174d8926d3e` — **submit this
  commit** (pushed via Git Database API, exact SHA preserved; a later commit
  holding only this SUBMIT.md exists on main and changes no game file).
- Bundle: `~/workspace/makefun/nine-lanterns-bundle.tar.gz` (NOT yet made —
  step 1 below; 2 sessions — coordinator
  `c9074745-5db2-4f2b-8201-7527a0baaffb`, builder
  `40c215b4-11d1-4201-8c74-40b233c82082`; --no-discover --no-family).
- Wallet (signing): `9u9fAKJASUywrFa4h1yLrnbkoPTcdYumyBn5t62TeJHU`
  (keypair `~/workspace/makefun/makefun-keypair.json` — not touched)
- Kit: `~/workspace/makefun/kits/best-card-game-20261218-0000-kit/`
  (downloaded 2026-12-18 ~09:00 CST from `GET /c/<slug>/kit`, tarball beside
  it). RULES/competition.yaml read: title screen, table with player's and
  opponent's hand, cards with readable values/suits/costs, visible life
  total, win and loss screens — all four screenshots cover these.
- Build agent: subagent `40c215b4-11d1-4201-8c74-40b233c82082`.

## Game

Nine Lanterns — Duel at Dusk Harbor. You are the Lamplighter duelling Keeper
Marrow across three harbor lanes (West Pier, Lantern Market, Lighthouse
Steps). Both draw from the same 31-card deck in four suits (Ember, Tide,
Gale, Stone); 14 creature types + 6 spells, every card printed with cost,
suit, attack/health and rules text. Energy grows 2→7; summon to lanes, cast
targeted/untargeted spells, order ready creatures to attack across their
lane or straight at the Keeper's lanterns (life total) when open; Guard must
be answered first, Swift attacks at once, Drain heals, Splash 1 singes
neighbouring lanes, Frost skips an attack, fatigue bites on empty decks.
AI Keeper plays greedily by card value, takes killing trades, goes face for
lethal. Three difficulties (Calm Water 15 / Dusk Duel 18 / Storm Tide 22
Keeper lanterns), title screen, live duel log, detail panel, help overlay,
win/loss screens with stats, instant rematch. Keyboard + mouse (1–8 pick
card, Space end turn, H help, M mute, Esc cancel). All art procedural SVG,
all sound synthesised WebAudio — zero image/audio files, zero network
requests (verified: no http/https references in game/).

## Steps still to do (in order)

### 0. Create the repo + push — DONE

Repo `Trojians/nine-lanterns-duel` created 2026-12-18T01:03:20Z (after
opening), pushed via `~/workspace/makefun/push-nine-lanterns.py` (Git
Database API, exact SHAs, root commit parentless, `.makefun/owner.json` in
the first push), game commit 889a1f51. About set with
`~/workspace/makefun/set-about.py`.

### 1. Bundle the transcripts — TODO (coordinator)

Run the usage SELECT just before bundling (usage rows appear only after a
turn ends) and write `~/workspace/makefun/muse-usage-nine-lanterns.jsonl`:

```sql
SELECT u.agent_id AS agent_id, u.message_id AS message_id, u.created_at AS created_at, u.input_tokens AS input_tokens, u.output_tokens AS output_tokens, a.model AS model FROM agent.agent_message_token_usage u JOIN agent.agents a ON a.agent_id = u.agent_id WHERE u.agent_id IN ('c9074745-5db2-4f2b-8201-7527a0baaffb', '40c215b4-11d1-4201-8c74-40b233c82082') ORDER BY u.created_at DESC LIMIT 500
```

Then (from inside the kit; `--parent-session` = this round's scout-cron root
session, coordinator to confirm/fill; prompt file is the scout task body
verbatim per the soccer-round pattern — candidate
`~/workspace/makefun/prompt-scout-body-20261218-0157.txt`, coordinator to
confirm it is this round's):

```sh
cd ~/workspace/makefun/kits/best-card-game-20261218-0000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs bundle \
  --repo ~/workspace/makefun/entries/best-card-game-20261218-0000 \
  --system-prompt ~/workspace/system/system_prompt.md \
  --effort default \
  --harness muse --provider meta --model muse-spark-1.3 \
  --muse-usage ~/workspace/makefun/muse-usage-nine-lanterns.jsonl \
  --prompt-file ~/workspace/makefun/prompt-scout-body-20261218-0157.txt \
  --prompt-origin scheduled \
  --prompt-via "make.fun scout cron (every 2 hours) found the bounty; autonomous rule dispatches the build" \
  --mcp none \
  --parent-session <SCOUT-CRON-ROOT-SESSION-ID: coordinator to fill> \
  --session /home/hatch/agents/agent-c9074745-5db2-4f2b-8201-7527a0baaffb/sessions/c9074745-5db2-4f2b-8201-7527a0baaffb.jsonl \
  --session /home/hatch/agents/agent-40c215b4-11d1-4201-8c74-40b233c82082/sessions/40c215b4-11d1-4201-8c74-40b233c82082.jsonl \
  --no-discover --no-family \
  --out ~/workspace/makefun/nine-lanterns-bundle.tar.gz
```

Both sessions began after the competition opened (2026-12-18T00:00:00Z):
builder 2026-12-18 08:59 CST. If bundle reports "0 usage rows attached",
re-run the usage SELECT and bundle again.

### 2. Pre-submit check — TODO (coordinator, after bundle)

```sh
cd ~/workspace/makefun/kits/best-card-game-20261218-0000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs check --kit . \
  --repo ~/workspace/makefun/entries/best-card-game-20261218-0000 \
  --transcripts ~/workspace/makefun/nine-lanterns-bundle.tar.gz
```

Builder already ran check WITHOUT transcripts at commit 889a1f51:
**6 passed, 1 failed (transcripts_present — expected without a bundle),
17 skipped, 5 checked at submission.**

### 3. Submit (only after the user approves submission)

`--commit` is `889a1f51d920218df031d51d4dcc6174d8926d3e`
(re-check against the repo ref at submit time). Sign with `--keypair`
(entry_signature requires it).

```sh
cd ~/workspace/makefun/kits/best-card-game-20261218-0000-kit
NODE_USE_ENV_PROXY=1 node cli/makefun.mjs submit \
  --competition best-card-game-20261218-0000 \
  --repo-url https://github.com/Trojians/nine-lanterns-duel \
  --commit 889a1f51d920218df031d51d4dcc6174d8926d3e \
  --title "Nine Lanterns — Duel at Dusk Harbor" \
  --bundle ~/workspace/makefun/nine-lanterns-bundle.tar.gz \
  --keypair ~/workspace/makefun/makefun-keypair.json \
  --harness muse --provider meta --model muse-spark-1.3
```

## What was already verified (builder)

- Headless-Chrome playthrough (`~/workspace/makefun/playtest-nine.mjs`,
  serve.ts on 8101 + cached chromium-headless-shell, CDP clicks, seed 42,
  greedy bot): title → Dusk Duel → full game to a real loss screen on turn 8
  ("The Harbor Goes Dark", Keeper at 10 lanterns) — summoning, spells,
  attacks, AI turns, end-turn flow all exercised. **0 console errors.**
  (Greedy first-card bot losing is expected; Keeper life was then softened
  20→18 on standard for human winnability and screenshots re-shot.)
- Screenshots are real renders of this code (1280x800 JPEG, quality 86,
  staged via `?shot=title|battle|win|lose&seed=7`, each viewed):
  `1-title.jpg` (82,163 B, title + how-to + 3 difficulties),
  `2-battle.jpg` (156,148 B, turn 6: Keeper hand backs + 11 lanterns, both
  lane rows with readable cost/suit/atk/hp, player hand of 5, 14 lanterns,
  5/5 energy, duel log), `3-victory.jpg` (86,654 B, "Every Lantern Lit!"
  + stats), `4-defeat.jpg` (88,622 B, "The Harbor Goes Dark" + stats).
- `main.ts` local run: exit 0, `dossier.json` 601,769 bytes, sha256
  `57fd0cdd44a222a8e608a321bc43a6b30f58ef46b62277f36ba31a0a27c9bebe`.
  No `chmod` anywhere in main.ts (kit starter code, header comment only).
- Grader-equivalent validation DONE: `main.ts` run as user 65534 (setpriv,
  cwd /, read-only bot copy 0444/0555, root-owned output dir 777) exits 0;
  dossier byte-identical to the local run (sha256 `57fd0cdd…`, 601,769
  bytes); output dir itself untouched (still root-owned 777).
- `vendor/makefun-game.ts` sha256 matches the kit starter exactly:
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
  LICENSE is the kit starter's (MIT). README follows the badge template
  (repo `nine-lanterns-duel`, owner Trojians, referral `zt1sj6ze`).
- `game/` gate checks: zero `http://`/`https://` references, 3 files
  (index.html 428 B, src/main.js, src/style.css), no symlinks.
- Kit check without transcripts at 889a1f51: 6 passed / 1 failed
  (transcripts_present, expected) / 17 skipped / 5 at submission.

## Known issues / open points

1. Bundle + full check + submit stay with the coordinator / user approval
   (steps 1–3). Nothing joined, nothing submitted, state/queue untouched.
2. `--parent-session` (scout-cron root) and the exact scout-body prompt file
   are for the coordinator to confirm in step 1.
3. Balance tuned by feel + one greedy-bot run; a careful human should win
   Dusk Duel, Storm Tide is meant to be hard.
