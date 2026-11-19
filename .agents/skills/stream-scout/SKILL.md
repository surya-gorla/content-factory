---
name: stream-scout
description: Scout popular clips and recent VODs from YouTube, Twitch, and Kick channels using config/watchlist.json and scripts/scout-streams.mjs, then feed winners into OpenShorts and Postiz.
---

# Stream Scout Skill (YouTube, Twitch, Kick)

Use this skill when the user asks to watch streamers, find viral clips/VODs from YouTube, Twitch, or Kick, manage their watchlist, or pull trending moments into the Content Factory pipeline.

## Key Files
- Watchlist: `config/watchlist.json`
- Optional API keys: `config/.env` (template in `config/.env.example`)
- Scout CLI: `scripts/scout-streams.mjs`
- Dedup ledger: `queue/ledger.json`
- Batch queue: `queue/inbox.txt`

## Commands

### 1. Manage the Watchlist
- List current watchlist:
  ```powershell
  node scripts/scout-streams.mjs list
  ```
- Add a streamer (YouTube, Twitch, or Kick):
  ```powershell
  node scripts/scout-streams.mjs add --platform youtube --handle '@ChannelHandle' --profile stream-highlights
  node scripts/scout-streams.mjs add --platform twitch --handle kaicenat --mode clips --profile stream-highlights
  node scripts/scout-streams.mjs add --platform kick --handle xqc --mode clips --profile stream-highlights
  ```

### 2. Scout Popular Clips & Recent VODs
- Scout all enabled channels in `config/watchlist.json` (JSON output recommended for agents):
  ```powershell
  node scripts/scout-streams.mjs --json
  ```
- Scout a specific platform or time window, and optionally append unseen winners to `queue/inbox.txt`:
  ```powershell
  node scripts/scout-streams.mjs --platform all --hours 72 --limit 5 --queue
  ```
- Ad-hoc one-off scout without editing the watchlist:
  ```powershell
  node scripts/scout-streams.mjs --youtube '@ChannelHandle' --hours 168 --limit 5 --json
  node scripts/scout-streams.mjs --twitch kaicenat --mode clips --hours 48 --json
  node scripts/scout-streams.mjs --kick xqc --mode clips --json
  ```

## Platform Notes & OpenShorts Synergy
1. **YouTube (Zero API keys):** Uses free native RSS feeds and auto-resolves `@handle` to `channel_id`. Works immediately out of the box.
2. **Twitch (Free Developer App):** Requires `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET` in `config/.env` (free in 60 seconds at https://dev.twitch.tv/console/apps).
   - **Bonus:** Adding those same two keys to `services/openshorts/.env` unlocks OpenShorts' built-in `twitch_signals.py` viewer-clip heatmap! When you pass a long Twitch VOD URL to OpenShorts `process_video`, OpenShorts automatically targets the exact timestamps viewers clipped most.
3. **Kick:** Uses Kick's public clips/VODs endpoints with an automatic `yt-dlp` fallback via the `openshorts-backend` container if Cloudflare blocks direct HTTP fetch. For live Kick streams, use the `live-clipper` skill (`scripts/live-clipper.ps1`).

## Handoff to Content Pipeline
1. Show the user the top discovered clips/VODs (title, views, platform, URL).
2. Confirm which items the user wants to clip and verify rights/permission (`confirm_rights`).
3. Follow `.agents/skills/content-pipeline/SKILL.md` using the channel's configured profile (default `profiles/stream-highlights.json`) to run OpenShorts MCP -> package -> Publish Gate -> Postiz MCP.
