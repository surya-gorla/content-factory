# Content Factory

Your self-contained T3 Code project for turning YouTube videos into 9:16 shorts and scheduling them across YouTube Shorts, TikTok, and Instagram Reels.

## What's Inside

- **`AGENTS.md`** — The operating manual T3 Code agents (Antigravity & Codex) read automatically.
- **`.agents/skills/`** — Ready-to-use agent skills:
  - `openshorts/` (copied directly from official OpenShorts)
  - `postiz/` (Postiz MCP publishing & scheduling)
  - `content-pipeline/` (end-to-end orchestrator)
- **`profiles/`** — Reusable multi-niche presets (`podcast-clips`, `tech-tutorials`, `viral-storytelling`, plus `_template.json`).
- **`services/openshorts/`** — Linked directly to your working OpenShorts stack (`http://localhost:5175` / MCP `http://localhost:8000/mcp`).
- **`services/postiz/`** — Official self-hosted Postiz Docker stack (`http://localhost:4007` / MCP `http://localhost:4007/mcp`), pre-configured with a generated `JWT_SECRET`.
- **`queue/ledger.json`** — Tracks every processed video & scheduled clip so nothing gets duplicated.
- **`output/ready/`** — Ready-to-review bundles (MP4 clips + `posts.md` titles/captions/hashtags).

## First-Time Setup (2 Quick Steps)

1. **Start Postiz** (OpenShorts is already running):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/start-all.ps1 -PostizOnly
   ```
2. **Connect Postiz MCP** (after creating your account at `http://localhost:4007` -> **Settings -> Public API**):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/connect-postiz-mcp.ps1
   ```

## Daily Usage in T3 Code

Open a new thread in the **Content Factory** project and just paste a link:
- *"Clip `https://youtube.com/watch?v=...` using `podcast-clips`"*
- *"Clip `https://youtube.com/watch?v=...` for `tech-tutorials` and schedule the top 2 clips in Postiz"*
- *"Create a new channel profile for my finance shorts channel"*
