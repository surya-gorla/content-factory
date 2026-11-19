---
name: live-clipper
description: Monitor live YouTube, Twitch, and Kick streams, record segments, auto-detect hype highlights locally via FFmpeg audio peaks and scene changes (zero API cost), and save vertical/horizontal clips for review or Postiz scheduling.
---

# Live Stream Auto-Clipper Skill (LXGIC Clipper via Docker)

Use this skill when the user wants to capture highlights from a **currently live** YouTube, Twitch, or Kick stream (instead of waiting for a VOD).

Powered by the open-source `lxgic-clipper` repo in `services/lxgic-clipper/`, running cleanly inside a lightweight Docker container (`content-factory-live-clipper`, built on top of `openshorts-main-backend` so `ffmpeg`, `yt-dlp`, `python3`, and `jq` work on Windows with zero extra host installs).

## How Highlight Detection Works (Zero API Cost)
1. **Record:** `yt-dlp` + `ffmpeg` captures a configurable live segment (default 10 minutes).
2. **Audio Peaks:** FFmpeg RMS analysis detects sudden hype/laughter/screaming spikes.
3. **Scene Changes:** FFmpeg flags rapid visual cuts/action.
4. **Multi-Signal Scoring:** Scores moments 0-100, deduplicates nearby peaks, clips top N highlights, and formats 9:16 vertical + 16:9 horizontal MP4s.

## Commands

### 1. Check If a Stream Is Live
```powershell
powershell -ExecutionPolicy Bypass -File scripts/live-clipper.ps1 -Action check -StreamUrl "https://www.twitch.tv/<channel>"
```

### 2. Record & Auto-Clip a Live Segment (DryRun = true by default)
```powershell
powershell -ExecutionPolicy Bypass -File scripts/live-clipper.ps1 -Action run -StreamUrl "https://kick.com/<channel>" -DurationMinutes 10 -Threshold 70 -ClipLength 30 -MaxClips 3
```
- Clips are saved to: `output/live-clips/.lxgic-clipper/clips/`
- Logs & clip history are saved to: `output/live-clips/.lxgic-clipper/`

### 3. Check Status or Clip History
```powershell
powershell -ExecutionPolicy Bypass -File scripts/live-clipper.ps1 -Action status
powershell -ExecutionPolicy Bypass -File scripts/live-clipper.ps1 -Action history
```

## Publish Gate & Handoff Rules
- **NEVER** pass `-DryRun $false` unless the user explicitly asks for direct auto-posting. Keep `-DryRun $true` so clips land locally for review first.
- After clipping:
  - Option 1 (Fastest): Show the saved clips in `output/live-clips/.lxgic-clipper/clips/`, write titles/captions/hashtags from `profiles/stream-highlights.json`, get user approval, and schedule via **Postiz MCP**.
  - Option 2 (Face-tracking + stylized captions): Upload the captured highlight clip into **OpenShorts** via `create_upload` -> `process_video` / `add_subtitles` -> review -> Postiz MCP.
