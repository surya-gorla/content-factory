---
name: content-pipeline
description: End-to-end orchestrator for turning YouTube videos into vertical shorts using OpenShorts MCP, channel profiles in profiles/*.json, ledger deduplication, ready-to-post packaging, and Postiz MCP scheduling. Use whenever the user shares a video link, asks to generate shorts, process queue/inbox.txt, or schedule clips across niches/channels.
---

# Content Pipeline Orchestrator

Use this skill to run a reliable, repeatable clipping and publishing workflow from start to finish.

## Step 1: Intake & Deduplication
- Accept either a YouTube URL pasted in chat or URLs listed in `queue/inbox.txt`.
- Run:
  ```bash
  node scripts/ledger.mjs check "<url>"
  ```
- If already present, report the existing `job_id` and clip paths and ask if the user wants to re-clip or reuse existing clips.

## Step 2: Load Channel Profile
- List available JSON files in `profiles/` (ignore `_template.json`).
- Read the matching `profiles/<niche>.json` file to get:
  - `openshorts` parameters (`output_format`, `clip_min_seconds`, `clip_max_seconds`, `target_clips`, `layouts`, `subtitle_style`)
  - `copywriting` rules (hook style, title max length, hashtag count/tags, CTA)
  - `publishing` defaults (`platforms`, `postiz_channel_names`, `default_slots`, `require_approval`)

## Step 3: Rights & Engine Check
- Confirm with the user that they own the video or hold rights/permission to clip and publish it before passing `confirm_rights: true`.
- Verify `openshorts` MCP is reachable (e.g., `get_quota`). If unreachable, run `powershell -ExecutionPolicy Bypass -File scripts/status.ps1` and start services if needed.

## Step 4: Clip with OpenShorts MCP
- Follow `.agents/skills/openshorts/SKILL.md`.
- Call `process_video` with the profile settings and `confirm_rights: true`.
- Poll `get_job_status` every 30-60s until `completed` or `failed`.
- If `needs_confirmation` is returned (low source resolution), pause and ask the user before resubmitting with `force_low_quality: true`.
- Call `list_clips` once completed.
- If the profile specifies `subtitle_style` (`classic` or `karaoke`) and clips need restyling, call `add_subtitles`.

## Step 5: Package Ready-to-Post Bundle
- Create `output/ready/<job_id>/`.
- Locate rendered MP4s in `output/openshorts/` (or download from `download_url`) and copy them into `output/ready/<job_id>/`.
- Write `output/ready/<job_id>/posts.md` with for each clip:
  - Clip index, duration, local file path
  - **YouTube Shorts** title (<= 90 chars, punchy hook + `#shorts`) & description
  - **TikTok / Instagram Reels** caption + profile hashtags
  - Suggested posting slot from the profile
- Save the job to the ledger:
  ```bash
  node scripts/ledger.mjs record --url "<url>" --profile "<profile-id>" --job-id "<job_id>" --status "ready" --bundle "output/ready/<job_id>"
  ```

## Step 6: Review Gate & Postiz Scheduling
- Show the user a concise table of generated clips (file links, duration, hook/title) and ask which clips to schedule and when.
- Never publish or schedule without explicit user approval.
- Once approved, follow `.agents/skills/postiz/SKILL.md` to upload media and schedule posts via Postiz MCP, then update the ledger:
  ```bash
  node scripts/ledger.mjs mark-scheduled --job-id "<job_id>" --details "<platform/post-id summary>"
  ```
