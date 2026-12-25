# DraftCouncil — project guidelines for Junie / AI agents

DraftCouncil is a static, dependency-free web app: a multi-agent League of
Legends draft advisor built for the Cloud9 × JetBrains Hackathon 2026.
Open `index.html` or serve the folder; there is no build step.

## Architecture rules

- **No build step, no dependencies, no API keys.** Plain HTML/CSS/JS only.
  The demo must work offline and from `file://`.
- `data.js` is the single source of truth for champion data. Every champion
  needs: roles, damage type, phase curve (early/mid/late 0–10), engage /
  tank / mobility / CC scores, counter and synergy relations, and a one-line
  blurb. Relations must reference existing champion ids.
- `app.js` keeps three layers separate: (1) draft state + picker UI,
  (2) analysis engine (pure functions over state: `counterFindings`,
  `teamStats`, `recommend`), (3) narration + streaming debate UI.
- **Agent handoff contract:** Scout produces findings, Analyst produces stats,
  Coach consumes both. Coach must never recompute what Scout/Analyst already
  derived — read the handoff packet. This mirrors the multi-agent workflow
  used to build the project and is part of the submission story.
- Narration is template + data driven. Never hard-code a speech; every claim
  an agent makes must trace back to a finding, a stat, or a score.
- Positioning: advisor, not predictor. Always surface risks next to
  recommendations; never present scores as win probabilities.

## Style

- Dark esports theme: deep blue-black background, gold (`#c8aa6e`) and cyan
  (`#0ac8b9`) accents. Agent colors: Scout cyan, Analyst blue, Coach gold.
- Must not break on mobile (≤820px stacks the draft board).
- Escape all interpolated strings in HTML (`esc()` helper).
- Keep functions small and commented at section level; match existing style.

## Testing checklist before committing

- `node --check app.js && node --check data.js`
- Serve locally and click through: pick/clear slots, duplicate prevention,
  example draft, random draft, convene with empty board, full board, and a
  one-slot-open board. Speeches must change when picks change.
