# Content Factory

Your self-contained T3 Code project for turning YouTube videos, Twitch/Kick/YouTube popular clips & VODs, and live streams into 9:16 shorts and scheduling them across YouTube Shorts, TikTok, and Instagram Reels.

## What's Inside

- **`AGENTS.md`** - The operating manual T3 Code agents (Antigravity & Codex) read automatically.
- **`.agents/skills/`** - Ready-to-use agent skills:
  - `openshorts/` (copied directly from official OpenShorts)
  - `postiz/` (Postiz MCP publishing & scheduling)
  - `content-pipeline/` (end-to-end orchestrator)
  - `stream-scout/` (scout popular clips & recent VODs from YouTube, Twitch, and Kick)
  - `live-clipper/` (record & auto-clip live YouTube, Twitch, and Kick streams locally)
- **`profiles/`** - Reusable multi-niche presets (`podcast-clips`, `tech-tutorials`, `viral-storytelling`, `stream-highlights`, plus `_template.json`).
- **`config/watchlist.json`** - Your list of YouTube, Twitch, and Kick streamers to monitor.
- **`services/openshorts/`** - Linked directly to your working OpenShorts stack (`http://localhost:5175` / MCP `http://localhost:8000/mcp`).
- **`services/postiz/`** - Official self-hosted Postiz Docker stack (`http://localhost:4007` / MCP `http://localhost:4007/mcp`), pre-configured with a generated `JWT_SECRET`.
- **`services/lxgic-clipper/`** - Cloned open-source live stream auto-clipper (runs cleanly via Docker through `scripts/live-clipper.ps1`).
- **`queue/ledger.json`** - Tracks every processed video & scheduled clip so nothing gets duplicated.
- **`output/ready/`** & **`output/live-clips/`** - Ready-to-review clips and post bundles.

## First-Time Setup

1. **Start Postiz** (OpenShorts is already running):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/start-all.ps1 -PostizOnly
   ```
2. **Connect Postiz MCP** (after creating your account at `http://localhost:4007` -> **Settings -> Public API**):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/connect-postiz-mcp.ps1
   ```
3. *(Optional, Free)* **Enable Twitch Clips & Heatmaps**:
   - Create a free Twitch app at `https://dev.twitch.tv/console/apps`
   - Copy `config/.env.example` to `config/.env` and paste `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET`
   - Paste those same two lines into `services/openshorts/.env` to also unlock OpenShorts' built-in Twitch clip-heatmap detector.

## Daily Usage in T3 Code

Open a new thread in the **Content Factory** project and just ask in plain English:
- *"Clip `https://youtube.com/watch?v=...` using `podcast-clips`"*
- *"Add `@ChannelName` on YouTube and `streamer` on Twitch to my watchlist"*
- *"Scout my watchlist for the hottest clips from the last 48 hours"*
- *"Watch this live stream `https://twitch.tv/streamer` for 10 minutes and pull the best highlights"*
- *"Schedule clip 0 and 2 in Postiz for tomorrow evening"*
