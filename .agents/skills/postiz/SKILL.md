---
name: postiz
description: Schedule and publish short-form video clips to YouTube Shorts, TikTok, Instagram Reels, X, and LinkedIn through the self-hosted Postiz MCP server (http://localhost:4007/mcp). Use when the user asks to list connected social accounts, schedule posts, check publishing queues, or connect Postiz MCP.
---

# Postiz: Self-Hosted Multi-Platform Publishing

Postiz runs locally from `services/postiz/docker-compose.yaml` on `http://localhost:4007` and includes a built-in Streamable HTTP MCP server.

## First-Time Connection Check
1. If the `postiz` MCP server is not yet connected in the current session:
   - Check if Postiz is running via `powershell -ExecutionPolicy Bypass -File scripts/status.ps1`.
   - If not running, start it with `powershell -ExecutionPolicy Bypass -File scripts/start-all.ps1 -PostizOnly`.
   - Ask the user to open `http://localhost:4007`, create their local admin account, connect their social channels (YouTube, TikTok, Instagram, etc.), and copy their API key from **Settings -> Public API**.
   - Run `powershell -ExecutionPolicy Bypass -File scripts/connect-postiz-mcp.ps1 -ApiKey "<key>"` (or collect the key via `request_secret`) to wire Postiz MCP into T3 Code, Antigravity, and Codex automatically. Then start a new thread so the `postiz` MCP tools load.

## Publishing Workflow (via Postiz MCP)
1. **Discover connected channels:** Call Postiz's channel/integration listing tool (`integrationList` / equivalent) to get exact channel IDs and supported platforms.
2. **Match profile to channels:** Map the chosen `profiles/<niche>.json` target platforms to the actual connected Postiz channel IDs. If a platform is not connected yet, tell the user and skip it rather than failing silently.
3. **Check platform constraints before scheduling:**
   - **YouTube Shorts:** Vertical 9:16, <= 60s safest, concise title + `#shorts`.
   - **Instagram Reels:** Vertical 9:16, caption + 3-5 relevant hashtags.
   - **TikTok:** Vertical 9:16, concise hook caption + 3-5 hashtags.
4. **Confirm before posting:** Always show the exact clip file, channel names, caption/title, and scheduled date/time (with timezone) and get explicit user confirmation.
5. **Schedule & log:** Call Postiz's media upload + schedule/create-post tool. Record the resulting post IDs and scheduled timestamps in `queue/ledger.json` via `node scripts/ledger.mjs mark-scheduled`.

## Notes on Local OAuth Callbacks
- Connecting external social platforms (YouTube, TikTok, Instagram) in self-hosted Postiz requires developer app credentials in `services/postiz/docker-compose.yaml` (e.g. `YOUTUBE_CLIENT_ID`, `TIKTOK_CLIENT_ID`, `FACEBOOK_APP_ID`) and, for platforms that disallow `http://localhost` OAuth redirects, an HTTPS tunnel (such as Cloudflare Tunnel, `cloudflared`) pointing to `http://localhost:4007`.
