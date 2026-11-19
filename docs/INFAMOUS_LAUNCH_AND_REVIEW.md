# INFAMOUS — First 30 Days and Clip Review Card (Proposal)

This document makes [the operating playbook](./INFAMOUS_MEDIA_OPERATING_PLAYBOOK.md) executable without publishing prematurely. **Creative brief:** 100% faceless owner, no owner voice or narration, authentic streamer/game audio and source moments, text overlays optional. The baseline is approximately 4 legacy YouTube subscribers and zero Instagram/Facebook followers; no credible algorithmic performance baseline yet. The existing `AGENTS.md` user approval gate always takes precedence.

## A. Account readiness audit

| Check | Evidence required | Status at creation |
| --- | --- | --- |
| YouTube channel is the intended `@infamous-gta` | Confirm in Studio; verify current name/bio/links and any old gaming audience metrics | Public metadata seen; private analytics unverified |
| Instagram new creator/business account | Exact handle, professional status, account recommendation eligibility | Not independently verified |
| Facebook Page | Exact Page URL, correct publishing rights, Page public settings | Not independently verified |
| Platform identity | Bios, covers, profile mark, attribution policy, source links, business contact | Needs alignment |
| OpenShorts | Actual successful local processing run, readable caption and crop | Unverified |
| Stream scout | Verified streamer IDs, sources, timestamps, real clips | No active sources in repo |
| Live clipper | Successful dry-run with rights-cleared material, clean outputs | Unverified |
| Postiz | Live provider connection for YouTube + Instagram + Facebook | Unverified |
| Ledger | Stable clip and per-platform post records | Existing ledger empty |
| Source rights | Creator/license evidence and scope stored outside public metadata | Unverified |

Do not store passwords or API keys in this repo. Do not enable automatic posting before a successful sandbox/no-publish trial and explicit approval.

## B. Source and editorial intake — copy this for every candidate

```yaml
candidate_id: INF-YYYYMMDD-0001
found_at_utc:
streamer:
source_platform: youtube|twitch|kick|other
source_url:
source_video_id:
stream_started_at_utc:
source_start_sec:
source_end_sec:
first_seen_at_utc:
rights_status: confirmed|unresolved|not_permitted
rights_scope:  # platforms, editing, monetization, territory, expiry
rights_evidence_ref:  # private path or agreement ID, not credentials
third_party_audio_cleared: false
third_party_video_cleared: false
original_event_summary:
what_the_new_viewer_needs_to_know:
why_this_moment_matters:
what_original_value_we_add: # analysis, timeline, commentary, comparison, etc.
moment_score:
decision: candidate|reject|edit|needs_rights|hold
editor:
```

## C. Clip review — must be checked before approval

- [ ] Footage has a recorded legal use basis / permissions, and any included music/third-party content is addressed
- [ ] Correct stream, creator, date/context; no fabricated reactions, claims or deceptively edited quotations
- [ ] Strong visual or story hook in opening 1–2 seconds, comprehensible to a new viewer; no owner voiceover or personal appearance
- [ ] Reasonable setup, escalation and satisfying payoff; no generic filler or deceptive "watch to end" CTA
- [ ] Distinct editorial selection and coherent sequence; avoid generic re-uploads, and do not claim that captions, cuts or source credit alone are enough for originality or monetization eligibility
- [ ] Caption text checked against actual dialogue; names, slang and jokes accurately rendered
- [ ] 9:16 crop tracks the person and relevant gameplay; original aspect/lossless source retained
- [ ] Audio intelligible, no harsh peaks, copyrighted background music evaluated
- [ ] Vertical preview checked in a phone-safe viewport; no text under platform UI
- [ ] No accidental sexualization, hate/harassment, doxxing, private data, unsafe or out-of-context violent framing
- [ ] Brand identity visible but does not cover the subject or ruin the original moment
- [ ] Source attribution and creator tagging are accurate, not represented as an official channel
- [ ] YouTube, Instagram and Facebook metadata variants separately reviewed
- [ ] Exact target accounts, local time + timezone and scheduled time shown to owner
- [ ] Owner explicitly approved these assets and posts before scheduling

## D. Platform packaging — example of the *same fictional GTA RP moment*

These are examples, not claims about an actual streamer or event:

| Platform | Sample title/caption |
| --- | --- |
| YouTube Short | "He Thought It Was an NPC. Then the Cop Spoke 💀 #shorts" |
| Instagram Reel | "The GTA RP traffic stop changed in ONE sentence 💀 Who saw that coming? [Creator credit]" |
| Facebook Reel | "A routine GTA roleplay traffic stop turns into a ridiculous misunderstanding. Context first, then the reaction. [Creator credit]" |

The opening frames, subtitle placement and attribution should be adjusted to the platform. Use actual streamer names and precise event wording only after source verification.

## E. Daily editor checklist

1. Inspect active, authorized watchlist and trend signals; reject irrelevant hype.
2. Select 3–5 candidates using **rights gate first**, then editorial score.
3. Build at least one *story-led* cut, not a plain raw segment.
4. Run factual + technical QA. Choose only finished, high-quality clips for approval.
5. Present media files + context + titles + account + exact scheduled time to owner.
6. After authorization, publish through the configured provider and verify actual URLs.
7. Record 24-hour / 72-hour performance when data exists; capture one learning per clip.

The proposed pace is **approximately one fully approved edit per day** at first, not a target of producing as many pieces as possible. If quality or permissions are insufficient, publish fewer.

## F. Weekly scorecard

| Field | Meaning |
| --- | --- |
| Clip / platform | Stable cross-platform edit ID and exact post link |
| Content type | Moment / twist / explained / weekly story |
| Creator + source | Authorized source and date |
| Upload age | Compare clips after the same 24h/72h/7d window |
| Impressions / shown in feed | Where the platform offers it |
| Stayed-to-watch / swipe-away | YouTube Short's initial hold |
| Engaged views | Viewer engagement measure, not raw plays |
| AVD / retention | Actual watch time against duration |
| Shares / saves | Viewer willingness to pass it on |
| New follows / subscribers | Audience building, not empty reach |
| Returning audience | Where platform provides a credible metric |
| Rights / monetization status | Claim, removal, originality or eligibility warnings |
| Editor learning | Specific next test, not "post more" |

**Cold-start clip baseline:** The founder's uploaded pilot file is a ~30.16 second MP4, 720x1280 H.264 at 30fps, HE-AAC stereo and approximately 5.18MB. It has a persistent onscreen hook, upper-half streamer reaction and lower-half GTA-style gameplay. Embedded MP4 metadata does not contain platform captions, hashtags, upload date, public view counts or retention. Do not invent those details. The visible hook says *Speed found a homeless NPC and gave him money*. This is an editorial sample, not evidence of audience performance.

**No universal pass/fail percentages.** Compare to the median of similar-length clips on the same platform after a sufficient sample. Review 24h, 72h and 7d trends; distribution can be delayed.

## G. Initial tasks in dependency order

1. Confirm the desired scope: **GTA-centric streaming media** or **all-streamer coverage with GTA as a starting pillar**. Working assumption is the latter.
2. Correct the bios and platform handle/cross-link consistency for whichever scope is chosen.
3. Audit account eligibility, service health and actual Facebook provider support.
4. Get source authorizations or create a source inventory with rights-candidate statuses.
5. Build pilot edits and retain an internal review folder; no posting until approval.
6. Test 3 hook treatments on actual source material without inventing a streamer reaction.
7. Extend the implementation after pilot findings: per-clip timestamps, rights metadata, per-platform post statuses, performance fields and failed-upload recovery.

**Do not merge implementation changes just to match this strategy before service behavior and scope are validated.**
