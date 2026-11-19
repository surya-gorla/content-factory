# INFAMOUS — Media Operating Playbook (Proposal)

**Prepared:** 2026-11-19  
**Status:** Proposed strategy; no permission to publish inferred  
**Operation:** YouTube `@infamous-gta` + new Instagram account + new Facebook Page  
**Repository:** `surya-gorla/content-factory`  
**Operating timezone:** Asia/Kolkata (schedule tests must account for audience geography)

## 1. What we are building

INFAMOUS should become an identifiable editorial brand covering the most entertaining moments **and stories** in streaming culture, beginning with GTA / GTA RP and adjacent personalities because that is what the existing brand promises. The ambition is category leadership in a defined segment, not indiscriminate copying of every streamer.

**Viewer promise:** "The moments that made the stream—and the context that makes them worth watching."

**Founder-confirmed creative constraint (2026-11-19):** INFAMOUS is a **faceless, voice-free highlights page**. The owner does not appear, speak, narrate, or join streamer footage. Edits rely on the authentic streamer/game audio, high-quality source moments, thoughtful pacing, crop/visual framing, and concise onscreen text where necessary. Do not propose creator-on-camera commentary, original voiceovers, AI-voice narration, or fake reactions as standard formats. Review the originality and licensing limitations of third-party-only clip accounts instead of pretending that a text overlay guarantees monetization.

**Starting baseline (user-reported):** YouTube approximately four legacy subscribers (possibly user's own/friends' accounts), Instagram zero followers/views, Facebook Page zero followers/views; accounts cross-posted an initial 30-second streamer/gameplay Short on 2026-11-19. Treat the operation as a cold start. Public view counts and private retention metrics have not been verified.

**Initial positioning choice (hypothesis):**
- Umbrella identity: **INFAMOUS**.
- Current handle `@infamous-gta` and public GTA6-oriented description remain relevant but narrow. Avoid confusing viewers with non-GTA material until the positioning is deliberately reconciled.
- First audience: English-speaking fans of GTA/gaming livestream culture. Language and territory are experiments, not assumptions about the user's existing audience.
- Start with one YouTube channel, one Instagram account and one Facebook Page. Series/pillars are collections within one brand, not new social accounts.

### Known facts from repository audit

Audited `main` commit `e044612b6677fa093107297746183cf2f7f03b49`.
- `AGENTS.md` describes OpenShorts, Postiz, stream scout, live clipper, profiles, and a required publication approval gate.
- `config/watchlist.json` has only three **disabled examples**, with no active creator coverage.
- `queue/ledger.json` has zero jobs recorded in the repository.
- `profiles/stream-highlights.json` targets YouTube, Instagram and **TikTok**, not the Facebook Page currently in scope.
- The third-party `services/` tree is ignored, so linked installations and their health cannot be established from GitHub.
- The current public YouTube metadata reads **Infamous GTA** and describes a "Collection of best GTA6 clips." Channel metrics and actual uploads were not independently verified.

Do not label any service as working or a channel connected until live checks prove it.

## 2. Seven specialist jobs, one editor-in-chief

| Specialist | Daily responsibility | Output | Veto / decision |
| --- | --- | --- | --- |
| Editor-in-chief / audience strategist | Set identity, select story angles, review what viewers actually enjoy | Prioritized weekly slate | Can reject any off-brand clip |
| Stream researcher / scout | Track named channels and actual stream events, distinguish emerging from over-clipped moments | Source links, timestamps, context, first-seen time | Cannot bypass licensing |
| Viral editor / story producer | Design the opening hook, setup, escalation, payoff and platform-native cut | Edit brief + final cut variants | Can reject unintelligible source moments |
| Fact + rights reviewer | Verify context, source fidelity, publisher authorization, platform/music restrictions | Rights/provenance record | Hard stop for unapproved or misleading material |
| Packaging + distribution editor | Human titles, thumbnail/covers, captions, source attribution, upload metadata, timing | Platform-specific post bundle | Cannot publish without approval gate |
| Audience analyst | Compare watched vs swiped, retention, shares, follows, returning viewers and rights outcomes | 24h / 72h / 7d decision notes | Stops losing formats after evidence threshold |
| Pipeline / reliability engineer | Keep scout -> clip -> review -> publisher + ledger functioning; protect credentials | Health checks, errors, stable asset IDs | Can block when upload/account state uncertain |

These are functions or review perspectives, not a claim that seven human employees or autonomous agents currently exist. At launch, the founder plus automation may cover several.

The **editor-in-chief** owns the final content slate. The **rights reviewer** can block a candidate independently. **Publishing always requires the explicit user approval defined in AGENTS.md**; neither scheduling nor credential connections happen because this playbook exists.

## 3. Competitor lesson and defensibility

A third-party CreatorDB census of tagged clips (30 days to Aug 26, 2026) estimated 4,835 IShowSpeed clips across 1,087 non-official accounts and 3,266 Kai Cenat clips across 759 accounts. It is a *tagged-sample lower bound*, not an all-platform official market census. Huge personalities bring demand *and* intense copycat competition.

Winning hypothesis:
1. **Better context** than the 15-second scream clip: viewers unfamiliar with the streamer still understand why the moment matters.
2. **Speed with editorial judgment**: react to genuinely new moments, not old recycled edits.
3. **Signature quality**: disciplined crop, readable subtitles, pacing that honors the original event, and visual continuity.
4. **Relationships / permission**: collaborate with creators and obtain authorization rather than depend indefinitely on unlicensed reposts.
5. **Repeat visitors**: recognizable series, recurring coverage of personalities, and a weekly longer story—not merely one-off random viral views.

Reference: https://creatordb.app/creator-news/the-rise-of-the-clip-economy/ (market observations; independent verification advisable).

## 4. First-month editorial pillars — hypotheses to test

Allocate approximately:
- **40% GTA / GTA RP streaming chaos:** near-misses, clever plays, emerging narratives, streamer-vs-game incidents.
- **30% streamer personality moments:** audience-friendly reactions with enough context for non-fans.
- **20% streamer story or rivalry recaps:** concise original narration/analysis, multiple sourced moments only when rights permit.
- **10% experiments:** new gaming subcultures, behind-the-moment explainers, different storytelling formats.

These percentages are starting experiments, not validated audience preferences. Don't mix unrelated Telugu film clips, generic AI videos or random influencer gossip into this channel merely because the factory can produce them.

Prioritize a small active watchlist of 6–10 relevant creators, then expand to ~15–20 only if rights, selection quality and delivery can be sustained. Maintain an explicit `permitted`, `unresolved`, or `not permitted` status for each creator/source. An absent objection is **not** permission.

## 5. Editorial selection: rights gate, then score

**Hard gates before editing:** source obtainable via permitted means; appropriate permission or legally reviewed basis; sufficient provenance; no misleading accusations or edit that changes intended meaning; music and third-party material evaluated; no confidential/private stream segments.

For approved candidates, a human editor can use this 100-point *internal* score:

| Trait | Points | Question |
| --- | ---: | --- |
| Opening hook | 20 | Can the viewer understand a striking question or event in the first 1–2 seconds? |
| Context clarity | 20 | Does a new viewer understand who/why without leaving the video? |
| Emotional stake | 15 | Is there genuine humor, shock, skill, tension or surprise? |
| Payoff | 15 | Does the moment resolve meaningfully? |
| Novelty | 10 | Is this fresh rather than the hundredth identical edit? |
| Source quality | 10 | Are audio, frames and origin reliable? |
| Audience fit | 10 | Does this strengthen the specific INFAMOUS promise? |

Initial thresholds: >=80 fast-track to edit review; 65–79 develop a better angle; <65 archive. These are proposed desk rules, **not claims about platform algorithms**. A high score never overrules a rights or factual gate.

## 6. Formats and the content-to-series system

| Format | Approximate length | Job |
| --- | --- | --- |
| The moment | 15–35 seconds | One incident, instant context, fast payoff |
| The setup and twist | 30–60 seconds | Understandable mini-story; stronger repeat value |
| The contextual highlight | 30–60 seconds | Only authentic source audio and brief readable text showing the cause and consequence |
| One stream in moments | 3–6 minutes, 16:9 | If rights and editorial quality permit, an intentional sequence of original streamer moments with onscreen chronology, no narrator |
| The week in moments | Optional 4–8 minutes, 16:9 | A coherent, creator-authorized timeline with text context, not a random stitched compilation |

YouTube technically supports vertical Shorts up to 3 minutes; >60-second Shorts with active copyright claims can be globally blocked. Favor shorter formats initially because the editorial goal is succinctness, *not* because 60 seconds is YouTube's maximum.

Suggested series identifiers: **GTA Gone Wrong**, **Stream Chat Lost It**, **The Moment Explained**, **This Week Was Unreal**. A title must accurately describe the incident, not promise a payoff that does not exist.

**Minimum edit shape:** immediate context-bearing visual/audio -> one-line setup -> escalation -> actual payoff -> purposeful cut. Use the creator's own natural speech/audio. The owner is never a narrator or visible host. Start at the reaction if it is comprehensible; otherwise include the cause before it. Never add a fake reaction, altered quote or synthetic dialogue pretending to be the streamer.

## 7. Platform-specific packaging

**YouTube Shorts:** Searchable naming (streamer + event + twist) without generic `#viral` stuffing; track engaged views, stayed-to-watch / swiped-away, average percentage viewed, subscriptions earned and repeat viewers. Raw views alone are an unstable quality proxy, especially after changing view-count definitions in 2026. Use a natural thumbnail/cover for the channel page. Build original narrated long-form recaps separately.

**Instagram Reels:** A visually legible first frame, safe zones for UI, source credit, readable sound-off experience, and captions aimed at shares/sends. Use Trial Reels to test format hypotheses if available on the account; don't assume every account has the same UI. Evaluate non-follower reach, shares, saves, follows and account recommendation status.

**Facebook Reels/Page:** Package as a self-contained story with clear original contribution; subtitles and borders alone are not enough to meet Meta's originality standard. Track retention, shares, meaningful follows and eligible/qualified monetization only if the account actually has access. Verify Page + Instagram professional account connections and the Postiz integration before automating.

**One production, three editorial versions:** Share the same factual source moment where permissions permit, but vary title/opening copy, optional context card, pacing and captions based on platform behavior. Do not spam the same raw re-upload everywhere.

Sources:
- https://support.google.com/youtube/answer/1311392
- https://support.google.com/youtube/answer/15424877
- https://support.google.com/youtube/answer/12220281
- https://about.fb.com/news/2026/03/rewarding-original-creators-on-facebook/
- https://about.fb.com/news/2025/06/inspiring-creativity-that-brings-people-together/

## 8. Content Factory state machine (proposal)

```
DISCOVERED
  -> CONTEXT_VERIFIED
  -> RIGHTS_CONFIRMED [hard gate]
  -> EDIT_BRIEFED
  -> AUTO_CUT
  -> HUMAN_EDITED
  -> TECHNICAL_QA
  -> EDITORIAL_QA
  -> READY_FOR_APPROVAL
  -> APPROVED_BY_OWNER [AGENTS.md mandatory gate]
  -> SCHEDULED
  -> PUBLISHED
  -> ANALYZED_24H
  -> ANALYZED_72H
  -> ARCHIVED_LEARNING
```

Any item can branch to `REJECTED`, `RIGHTS_BLOCKED`, `NEEDS_REVISION` or `PUBLISH_FAILED`. Never mark published solely from a scheduler success response; verify platform post URL / status. Preserve per-platform post IDs and errors.

Deduplication must use **source platform + source media ID + source timestamp range + version**, not only the URL; one VOD can have several genuinely different moments. Also detect substantially overlapping clips across runs.

Record for every candidate: `source_id`, `streamer`, `source_url`, `recorded_at`, `start_sec`, `end_sec`, `rights_status`, `rights_evidence_location`, `story_angle`, `scout_score`, `editor_decision`, `edit_version`, `platform_variant`, `review_state`, `post_id`, `published_at`, `24h_metrics`, `72h_metrics`, `copyright_or_originality_flags`, `lesson`.

The repo JSON ledger is a starting point, not a production-grade multi-platform analytics database. Keep binaries out of Git and secrets outside commits.

## 9. 30-day controlled launch

**Days 1–3 — foundation**
- Reconcile "Infamous GTA" public profile text with umbrella versus GTA-only decision, align bios/covers/handles on three accounts.
- Add a realistic 6–10 creator watchlist including explicit source/rights status; verify every handle actually resolves.
- Live-test OpenShorts, Postiz, scout, optional Twitch API, live clipper and publishing credentials *without* unapproved posting.
- Choose three edit styles and generate five source-authorized pilot cuts for internal review.
- Start a competitor swipe file: clip URL, upload time, hook, scene timing, comments and source format—not guessed revenue.

**Days 4–10 — controlled posting**
- Approve and publish roughly one strong candidate per day to each connected platform. This is a test cadence, not a growth guarantee.
- Track one distinct original edit ID across the three platform variants.
- Try three narrative treatments: instant payoff, setup/twist, and explained moment.

**Days 11–20 — attribution and iteration**
- Run daily 24h and 72h scorecards and inspect weak openings rather than blindly increasing upload volume.
- Prioritize formats that create *shares and follows* as well as watch time.
- Trial an entirely non-narrated, caption-led longer highlights story only if underlying source rights and genuinely coherent source material permit.
- Fix reliability problems revealed by actual service checks.

**Days 21–30 — disciplined scale**
- Produce an estimated 20–30 distinct, high-quality approved edits over the month, plus optional longer recaps; cross-platform posts are variants, not new original edits.
- Double down on the best streamer/story-format pairs; stop wasting hours on formats with consistently weak metrics.
- Decide whether to stay GTA-first, broaden the brand, or narrow further based on real audience response.

No follower or revenue target is asserted without baseline analytics. Suggested *process* targets: 100% recorded source provenance, 100% permissions review, 100% pre-publication approval, and 100% platform outcome logging.

## 10. Weekly learning loop

Each week answer:
1. Which formats earned genuine follows per 1,000 unique viewers/reached accounts?
2. Which openings made people stay, not merely start playback?
3. Which streamer communities shared the content, and did they become repeat viewers?
4. Where did a title, thumbnail, frame crop, subtitle placement or contextual edit fail?
5. Were any clips claimed, demonetized, suppressed, removed or incorrectly attributed?
6. What three *specific* changes will be tested next week?

Use platform-native metrics with their correct denominators. Do not compare YouTube Shorts raw views directly against Facebook plays as if they mean the same thing. Do not buy views, use coordinated fake engagement or manufacture controversy.

## 11. Rights, originality and long-term economics

Permission to use a streamer's footage and platform **monetization eligibility** are distinct. YouTube may reject channel monetization for low-value reused content even with permission, and Facebook can reduce distribution of low-value copied/trimmed/re-captioned posts. Crediting a creator is good attribution but does not itself grant permission.

Start with creator-approved edits or well-supported legal rights, document the authorization scope (platforms, duration, territories, monetization, takedowns), and make a meaningful original editorial product.

Pursue revenue in this order **only after evidence**:
1. Provide demonstrably good clip work to streamers as a service / approved collaborator.
2. Negotiate authorized recurring clip partnerships and licensed distribution.
3. Test relevant sponsorships and brand integrations with clear disclosure.
4. Treat YouTube and Facebook creator monetization as conditional upside rather than the only business model.

## 12. Decisions deliberately not made here

- No new creator was added/enabled because audience fit, handle verification and permission are unresolved.
- No account credentials, secrets, live services or publishing endpoints were touched.
- No existing app/channel settings were altered.
- No content was automatically published or scheduled.
- No marketing claim about being a "successful creator" or guaranteed viral formula is made.
- No founder voiceover, face video, synthetic host, or personal appearance has been assumed. Authentic streamer audio is permitted in the creative specification, subject to source rights.

**Next engineering change, after review:** align `stream-highlights` with the actual three target platforms, extend ledger to source intervals and platform-specific post state, implement auditable editorial scorecards, and add a reliable analytics ingestion path. Treat those as tracked engineering tasks, not as implemented functionality.
