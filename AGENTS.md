# Content Factory — Agent Operating Manual

This project is an agent-operated short-form content pipeline.
When the user pastes a YouTube URL (or asks to clip, package, or schedule videos), follow this operating manual and the local skills in `.agents/skills/`.

## Stack & Services

| Component | Purpose | Location / Endpoint |
| :--- | :--- | :--- |
| **OpenShorts** | Download, transcribe, find viral moments, 9:16 face-tracked crop, burn subtitles, recut | MCP: `openshorts` (`http://localhost:8000/mcp`) · UI: `http://localhost:5175` · Code: `services/openshorts/` |
| **Postiz** | Multi-platform scheduling & publishing (YouTube Shorts, TikTok, Instagram Reels, X, LinkedIn) | MCP: `postiz` (`http://localhost:4007/mcp/<api-key>`) · UI: `http://localhost:4007` · Compose: `services/postiz/` |
| **Profiles** | Reusable multi-niche presets (tone, clip duration, layouts, caption style, hashtags, target platforms) | `profiles/*.json` |
| **Memory** | Deduplication & history of every URL, job ID, rendered clip, and Postiz post ID | `queue/ledger.json` (manage via `node scripts/ledger.mjs`) |
| **Ready Bundles** | Packaged clips + AI titles, hooks, descriptions, and hashtags ready for review/upload | `output/ready/<job_id>/` |

## Skills in this Project

Always consult the matching skill before acting:
1. `.agents/skills/content-pipeline/SKILL.md` — End-to-end flow: intake -> profile selection -> OpenShorts -> packaging -> review -> Postiz scheduling.
2. `.agents/skills/openshorts/SKILL.md` (and `reference.md`) — Official OpenShorts MCP & REST rules.
3. `.agents/skills/postiz/SKILL.md` — Postiz MCP publishing & scheduling workflow.

## Default Workflow When User Sends a YouTube Link

1. **Deduplicate first:** Run `node scripts/ledger.mjs check "<url>"`. If already processed, tell the user and show existing clip paths/job ID before re-running.
2. **Select a channel profile:** Match the user's requested niche against `profiles/*.json`. If unspecified and ambiguous, list available profiles and ask which one to use (or create a new profile from `profiles/_template.json`).
3. **Verify rights once:** OpenShorts `process_video` requires `confirm_rights: true`. Confirm with the user that they own the video or have rights/permission to repurpose it before submitting.
4. **Ensure OpenShorts is up:** Check `openshorts` MCP (or run `powershell -ExecutionPolicy Bypass -File scripts/status.ps1`). If stopped, offer to run `scripts/start-all.ps1`.
5. **Clip via OpenShorts MCP:** Call `process_video` using the chosen profile's `openshorts` settings (`output_format`, `clip_min_seconds`, `clip_max_seconds`, `layouts`, `target_clips`). Poll `get_job_status` every 30-60s until `completed`.
6. **Inspect & package:** Call `list_clips`. For each clip, optionally apply subtitle style (`add_subtitles`) or trim (`recut_clip`) per profile. Copy final clips into `output/ready/<job_id>/` alongside a `posts.md` containing platform-tailored titles, hooks, descriptions, and hashtags following the profile's copy rules.
7. **Record in ledger:** Run `node scripts/ledger.mjs record ...` so the job and clips are permanently tracked.
8. **Publish Gate (NEVER SKIP):** Present the clips, titles, captions, target platforms, and proposed schedule to the user for approval. Only after explicit confirmation, schedule/publish via **Postiz MCP** (if configured) and record the post IDs in `queue/ledger.json`.

## Quick Commands the User May Say

- *"clip `<url>` for `podcast-clips`"* -> Run the full pipeline up to the Publish Gate.
- *"re-cut clip 1 to start 3s earlier"* -> Use `recut_clip` with `snap_to_words: true`.
- *"schedule clip 0 and 2 in Postiz for tomorrow 6pm"* -> Use Postiz MCP after checking connected channels.
- *"add a new channel profile for `<niche>`"* -> Create `profiles/<slug>.json` based on `profiles/_template.json`.
- *"check status"* -> Run `powershell -ExecutionPolicy Bypass -File scripts/status.ps1`.
