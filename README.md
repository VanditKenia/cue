# CUE — Dream11 Assignment Starter Kit

**CUE: know exactly when to look up.**
An AI match companion for fans who *can't* watch every ball (in a lecture, at work, on a train). It warns you **before** a big moment happens, and when you come back it replays what you missed in a 10-second 3D catch-up.

## What's in this kit

| File | What it is | When to use it |
|---|---|---|
| `00_IDEA.md` | The fan problem, the insight, why it's original, the ideas I rejected | Read first. This is also your interview story |
| `01_PRD.md` | Product requirements: features, user stories, scope, non-goals, acceptance criteria | Before building |
| `02_DESIGN_SYSTEM.md` | Visual direction, colors, type, motion rules, the 3D scenes | When building UI |
| `03_ARCHITECTURE.md` | Stack, folder structure, data pipeline, the Cue Score and win-probability math, AI prompts | When building logic |
| `04_ROADMAP.md` | Day-by-day plan across the 5 days, with exit criteria | Every morning |
| `05_CLAUDE_CODE_PROMPTS.md` | Prompts you can paste into Claude Code, phase by phase | While building |
| `06_SUBMISSION.md` | 200-word note (draft), demo script, QA checklist, interview prep | Day 5 |
| `CLAUDE.md` | Rules Claude Code follows automatically. **Copy it to your repo root** | Day 1, before the first prompt |
| `.claude/commands/*.md` | Slash commands for Claude Code (`/phase`, `/polish`, `/qa`) | While building |

## How to start (10 minutes)

```bash
mkdir cue && cd cue
git init
# copy CLAUDE.md and the .claude/ folder from this kit into ./cue
# copy the docs into ./cue/docs/
claude          # start Claude Code
```

Then paste **Prompt 0** from `05_CLAUDE_CODE_PROMPTS.md`.

## The deadline
5 days, weekends included, counted from when the email arrived. Treat **Day 4 night as your real deadline**, so Day 5 is spare time for fixes and submission.
