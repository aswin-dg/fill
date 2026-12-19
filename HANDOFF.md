# Fill handoff

## Current checkpoint (2026-12-19, Claude Code)

Submission build in progress. Repo layout: `app/` web prototype (live demo), `extension/` minimal Chrome extension, `docs/plans/` unified plans, `docs/solutions/` learnings, `tests/` checks and a form fixture.

- Live demo: https://fill.aswinxenon-29.workers.dev (Cloudflare Workers static assets, deployed with `cf deploy app`).
- Google sign-in: Supabase project `fill` (ref `wawbhgynujxjtvynsrjk`, account aswinxenon.29@gmail.com, free; moved from `nuwvyzrndtzwghzlaqwf` on 2026-12-19). `app/auth.js` uses the publishable key and PKCE. Main → Google → Building shows the signed-in email. **Blocked on the owner:** create a Google OAuth client and enable the Google provider in Supabase, Auth URL configuration (site URL and both redirect URLs) is already set on the new project. Until then the button returns "provider is not enabled".
- Extension: `extension/` MV3, popup with a profile form and "Fill this page". Fills matching text answers, outlines them green, outlines salary, CTC, notice period, sponsorship, backlogs, relocation and declarations amber without filling them, never submits. Logic checked against `tests/fixture/form.html` (3 filled, 2 held, 1 left). Not yet loaded in real Chrome on a real Google Form.
- Idea 2 (review by consequence): requirements and plan written in [docs/plans/2026-12-19-fill-review-by-consequence-plan.md](docs/plans/2026-12-19-fill-review-by-consequence-plan.md). The user asked to brainstorm and plan more before building; open questions Q1–Q4 are listed there. Not built.
- Repo: https://github.com/aswin-dg/fill (public, main).
- Submission text: [docs/SUBMISSION.md](docs/SUBMISSION.md) (title, track, links, description).
- Demo video: HyperFrames. Three storylines are in [video/STORYLINES.md](video/STORYLINES.md); waiting for the owner to pick one (A recommended). Build nothing until it's picked. After that: capture the live screens, write `video/SPEC.md`, build, check, review, preview, then render `video/renders/fill-demo.mp4`. The owner uploads it to YouTube.
- Storyline A picked. The owner wants the final video made in Astra 6.3 with Google Flow (Veo/Nano Banana) and ElevenLabs: the plan is [video/PRODUCTION_PLAN.md](video/PRODUCTION_PLAN.md). Real UI screenshots are in `video/assets/shots/` (made by `video/capture.mjs` against a local server). A HyperFrames fallback cut of the UI shots builds from `video/build.mjs` (check passes; not reviewed or rendered).
- Google OAuth: Cloud project `fill-518208`, consent screen External (testing), web client created with redirect `https://nuwvyzrndtzwghzlaqwf.supabase.co/auth/v1/callback` (must change to `https://wawbhgynujxjtvynsrjk.supabase.co/auth/v1/callback`). The owner pastes the client ID and secret into Supabase and sets the URL config; then test sign-in end to end.
- Flow project "Fill demo video" (id dea850f0-44b4-4361-a110-8610b70a6431). Reference still R0-a, keyframes K1/K2/K8/K11 in `video/flow/stills/`; clips C1, C2, C8, C11-lid at 1080p in `video/flow/clips/` (50 credits spent; 552 left). Log: `video/flow/prompts.md`.
- Shot 11: the hands-only keyframe failed Flow's audio filter twice; a new keyframe with her in frame (K11b) worked.
- Next: the edit in Astra 6.3 using [video/ASTRA_PROMPT.md](video/ASTRA_PROMPT.md) (all skills, repos, models, assets and the VO script). Voiceover is recorded last in ElevenLabs. In parallel the owner sets up Google OAuth (steps in the closing message of 2026-12-19).

## Earlier history (Codex)

## Current checkpoint

**Idea 2 • Review by Consequence** is in ce-brainstorm. The three review levels and hybrid contradiction handling are approved. Form + Profile is approved. Selective reconfirmation is approved. Hybrid review is approved. Awaiting confirmation of the combined scope and proposed completion rule. Resume at the final section below. The two lessons from idea 1 are linked under Compound engineering learnings.

## Idea 1 checkpoint

Review and fixes completed on 2026-12-19. See the final review entry below for the latest browser results and the learning preference behavior.

Implemented and verified locally on 2026-12-19. The runnable copy is [form-filler](app/README.md), and the previous session's source export is preserved. [Open Fill while the local server is running](http://127.0.0.1:8765/Fill.dc.html). The [unified plan](docs/plans/2026-12-19-fill-learned-experience-plan.md) is the approved scope. All three implementation units and all four requirements passed the local checks below.

## Original session checkpoint

The Form filler UI rebuild session moved to Codex on 2026-12-19. The last product request in the original session was “Brainstorm idea 1.” Idea 1 is for typed corrections to become facts that Fill can reuse on future forms. The original session stopped after grounding the idea in the prototype. No product scope has been confirmed.

- Active prototype: `app/` in this repo (originally exported as `form-filler-src`).
- Earlier grounding report: `<temp grounding report>`. The relevant findings are summarized below so this handoff survives temporary-file cleanup.

## Verified prototype behavior

- `Fill.dc.html:241` infers edits from a typed correction. `applyChange` previews them and `commit` at line 291 applies them to the current form, including related suggestions. Edited values can display “From your note.”
- `Profile.dc.html:63` and `SidePanel.dc.html:64` contain sample Learned entries. The existing edit path uses component state and has no persistent fact store.
- The prototype's experience, current role and motivation fields are examples of where one correction can affect multiple suggestions. How real users handle repeat errors remains an open question.

## Next decision

When Fill gets Priya’s years of experience wrong across several applications, what does she do today? Would the first version succeed if she confirms “I’m a fresher” once, sees “Learned” when Fill uses it on a later form, and can edit or remove it in Profile? Decide whether company-specific memory or expiration is necessary in the first version.

After the answer, compare two or three approaches and recommend one. Record the agreed scope and success criteria in a requirements document before implementation.

## Progress log

- 2026-12-19 — Codex located the original transcript, prototype and grounding report. Checked the edit flow and Learned surfaces against the source. Created this handoff before resuming the scoping dialogue. Prototype code and requirements are pending product scope.

## Keeping this current

Use this file as the entry point when an agent takes over. Update the checkpoint and append a dated entry after each material decision or change. Include changed files, verification actually performed, open decisions, and the next concrete action. Link the requirements document once it exists.

## Compound engineering scope proposal

Status: awaiting scope confirmation before the requirements-only plan. The user requested continuation with the compound engineering skills. Current phase: `ce-brainstorm`. The recommendation below is a proposal. The repeated correction scenario comes from the original brainstorm, and real-user behavior has not been verified.

Options considered:

1. Remember a corrected answer verbatim. Smallest change, but a stored “0” is tied to a field's wording and units.
2. Remember a narrow, confirmed fact across applications. Recommended. A fact such as “I’m a fresher” can inform matching experience fields even when the wording differs. Use the existing correction flow to ask whether to save the reusable fact.
3. Support company scopes and expiry dates from the start. Handles temporary and company-specific facts at the cost of extra decisions for every save.

Proposed first release: ask the user to confirm a reusable fact, use it on matching fields in later applications, show “Learned” when it supplies the suggestion, and allow editing or removing it in Profile. A one-off correction stays with the current form. If a later form asks an ambiguous experience question, leave the suggestion for review. Start with experience corrections. Defer company scope, expiration, and automatically rewriting open-ended answers.

Acceptance scenario: after confirming the correction once, Priya opens a second application with an equivalent experience question and sees the corrected suggestion marked Learned. Editing or removing the fact changes future suggestions.

Next action: capture the user's scope confirmation or revisions, then write the requirements-only plan and hand it off to `ce-plan`.

- 2026-12-19 — Compared literal answer reuse, confirmed fact reuse, and scoped facts. Recorded the recommendation and acceptance scenario. The prototype is unchanged.

- 2026-12-19 — User approved the proposed scope and requested `ce-plan`. Wrote the requirements-only Product Contract in [the unified plan](docs/plans/2026-12-19-fill-learned-experience-plan.md). Checked that it captures confirmation, reuse, Profile management, ambiguity handling and deferrals. Next checkpoint is implementation planning and review.
- 2026-12-19 — Completed `ce-plan` enrichment in the same file. Planned shared storage, Fill confirmation and reuse, then Profile and SidePanel management. Cross-checked R1–R4 against implementation units and acceptance checks. Browser storage and the new-application scenario are planning choices for the exported prototype. No implementation or browser verification has been performed.

## Planning checkpoint before implementation

The current checkpoint is a completed implementation plan. The earlier scope proposal above is retained as history. If implementation is authorized, start with U1 in the [unified plan](docs/plans/2026-12-19-fill-learned-experience-plan.md). The prototype is an exported directory outside the writable Codex workspace and has no Git root. Check write access or use a writable working copy when starting implementation. Update this log after each implementation unit with files, verification and remaining work.

## Implementation and verification

- 2026-12-19 — Started `ce-work` in the writable [prototype copy](app/README.md). The original export has no Git checkout, is outside the writable workspace, and has files with multiple hard links. The copy has independent files. The authorized scope is local implementation and browser verification.
- 2026-12-19 — Shared experience module implemented in `experience-fact.js`. No test harness existed in the export. A focused Node check first reproduced the missing module and then passed persistence, replacement, removal, zero/decimal values, conservative correction parsing, malformed data, and blocked storage. Next is Fill confirmation and reuse.
- 2026-12-19 — Fill now reads the shared fact on new application starts, offers a separate save readback after a supported correction, and marks matching suggestions Learned. Lumen Labs, Orbit and a TypeScript-scoped field are selectable through the prototype. Baseline Chrome interaction confirmed the original fresher correction applied zero to the experience field. Browser verification of the new behavior is in progress. Next is Profile and SidePanel management.
- 2026-12-19 — Profile now displays and manages the saved experience, and SidePanel reads the same value. Both refresh on return and on browser storage events. Added a short local walkthrough to the prototype README. Next is browser verification of all three units.
- 2026-12-19 — Completed browser checks in isolated headless Chrome on the same local HTTP origin at 1280px desktop and 390px mobile. Verified pointer entry to the experience review card, a one-off fresher correction with related suggestion updates, explicit save and reuse across application navigation and reload, leaving a pending save with a previous fact intact, a scoped TypeScript field staying on normal review, and a manual correction replacing only the active suggestion. Verified Profile rejects a negative edit, saves 1.5 years, and removes the fact, with Fill and SidePanel reflecting both changes. Verified mobile widths on the review card, save prompt and Profile surfaces, a visible save failure with storage blocked, and the existing Fill all flow. The browser run completed without uncaught JavaScript exceptions.
- 2026-12-19 — Final Node checks passed for the storage module and correction parser, including invalid versions and unavailable storage, and JavaScript syntax passed for all changed scripts. The source comparison showed exactly five changed or added files in the writable copy: `Fill.dc.html`, `Profile.dc.html`, `SidePanel.dc.html`, `experience-fact.js`, and `README.md`.

## Resuming or reproducing

- Repo root: this folder. Continue changes in `app/` (web prototype) and `extension/` (Chrome extension).
- Start the preview from the workspace root with `python3 -m http.server 8765 --bind 127.0.0.1 --directory app`.
- The local verification harnesses are `tests/check-experience-store.cjs` and `tests/fill-browser.mjs`. Run them from the workspace root. The browser harness expects an isolated Chrome instance on debugging port 9227 and clears local storage for the preview origin before running. Launch Chrome with `--headless --remote-debugging-port=9227 --user-data-dir=<isolated temporary directory>` and open an initial `about:blank` tab.
- Checkpoint: implementation and local verification complete. The deliverable is the exported prototype. No production extension, live application integration, repository, or deployment was part of this run.

## Code review and regression checks

- 2026-12-19 — Reviewing the five changed files against the original export and approved requirements. Added browser assertions for unwanted cross-field edits on scoped questions and mobile page overflow.
- 2026-12-19 — Fixed a reproduced scoped correction bug and connected the SidePanel learning switch to new save prompts. The switch persists on the same origin and preserves previously confirmed facts. The simulated browser address bar is hidden on narrow screens.
- Final regression run passed the Node storage check and all eight Chrome groups. Added scoped motivation isolation, mobile page width, setting changes across navigation, normal animation timing, decimal confirmation, and failed Profile save/remove checks. The earlier checks still pass. The browser harness is in `tests/fill-browser.mjs`. The preview server runs on port 8765. No outstanding findings in this review.

## Compound engineering learnings

- 2026-12-19 — Captured [field scope and related edits](docs/solutions/logic-errors/experience-scope.md) and [cross-page learning preferences](docs/solutions/logic-errors/learning-preference.md). Checked against the implementation and existing regression evidence. No vocabulary file or project instruction file exists in this export.

## Idea 2 — Review by Consequence

- 2026-12-19 — Began ce-brainstorm. In Fill.dc.html, fillAll queues every unfilled field and checkN counts filled predictions. Needs.dc.html is a static example with two “Needs you” tasks and five “To check” rows. Experience and T-shirt size receive the same treatment. The declaration already requires the applicant's action.
- The original idea combined two problems. A wrong screening answer could affect eligibility even if the suggestion looks reliable. Separately, two answers might contradict each other. Examples proposed in ideation include sponsorship, notice period, compensation and backlogs. These are candidate scenarios outside today's eleven-field sample.
- Proposed starting behavior, pending user feedback: Fill all leaves consequential answers blank until reviewed individually. Show the suggested value and why it needs attention. Keep routine answers editable. Treat a saved fact as a source, never as prior approval of a new screening answer. Compare scope before identifying conflicts.
- 2026-12-19 — User confirmed all three levels. Routine fields such as name and email can autofill. Review suggested fields such as role and general experience can fill with a highlight. Confirmation required covers salary expectations, notice period, work authorization and sponsorship, academic backlogs, relocation willingness, and declarations. Each requires explicit confirmation before entry on each application, even with a previously saved answer. Fill all must skip these fields.

### Contradiction detection — initial proposal

Compare answers within the current application, including a suggestion under review. Match meaning, units, scope and time period first. Show each conflicting pair once, explain the inconsistency, and provide direct access to both fields. A change should trigger a recheck; never silently rewrite either answer. Keep individual confirmation separate from conflict review.

- Direct conflict — “No active backlogs” and “2 active backlogs” cannot both be true for the same reporting date. Recommend keeping review open until corrected.
- Possible mismatch — zero full-time years and a draft describing a year at Kestrel Pay could reflect an internship. Offer a dismissible check when the wording is ambiguous.
- Compatible answers — zero full-time years and an explicitly identified year-long internship, or two historical backlogs and zero active ones. No warning.

### Hybrid contradiction handling — confirmed

- 2026-12-19 — User chose C. Objectively contradictory answers require correction before Fill marks its review complete. When context could explain a mismatch, show the pair and allow an explicit override. Compatible answers need no warning. This decision concerns Fill’s review status. It grants no authority over the host site’s submit control. Overriding a mismatch does not substitute for individual confirmation on sensitive fields.

### Comparison sources — confirmed

- 2026-12-19 — User chose B, Form + Profile. Compare current application answers and pending suggestions with one another and with relevant confirmed Profile facts. Standalone résumé scans, connected-source searches and prior applications are outside this first release.
- A mismatch with Profile alone is advisory because saved facts can go stale. For example, if Profile says zero years and the applicant enters one year, offer to update Profile explicitly, use the value only this time, or edit the answer. Keep mandatory confirmation for sensitive fields independent of Profile updates.

### After an edit — selective reconfirmation confirmed

- 2026-12-19 — User chose A. Reconfirm the changed sensitive answer and recheck affected conflicts only.

- Bind confirmation to the specific field and answer in this application. If a sensitive answer changes meaning, require confirmation of the new value before Fill enters it. Keep unrelated confirmations. Treat equivalent formatting as unchanged only when the meaning and units are unambiguous.
- Recheck affected pairs. Retire any previous override for a changed pair. Clear resolved warnings, ask again if the mismatch persists, and apply the hybrid rule if it becomes a direct conflict. An unrelated edit should leave the override intact.

### Review timing and placement — hybrid review confirmed

- The current Fill completion card shows “Not submitted”, a computed “to check” count, a fixed “2 need you” label and Review. Today Review opens individual cards. Needs is a separate static example.
- 2026-12-19 — User selected C, hybrid review. Give feedback beside a field once an answer is committed. Let users confirm there or defer to a single review panel accessible from the floating Fill control. After Fill all, show the live pending count and Review action. Keep skipped sensitive fields blank until confirmed. Show direct conflicts and required actions first, then advisory checks. Link each item to its field and resolve it once across both views.

### Scope checkpoint — awaiting confirmation

- Proposed completion rule: show “Required checks complete” once every mandatory action is resolved, every direct contradiction is corrected and every contextual warning has been addressed or explicitly dismissed. Ordinary highlighted suggestions can remain optional. Retain “Not submitted” and leave submission to the applicant.
- Acceptance walkthrough: after Fill all, a sensitive salary field stays blank. Approve it inline and see it leave the panel. Correct contradictory backlog answers in the panel. Change the salary and verify only that confirmation and any affected conflicts reopen. An unrelated optional suggestion can remain.
- Next agent — capture approval or revisions to the combined scope. After approval, write the Idea 2 requirements in a separate unified plan under outputs/plans and link it here. The Idea 1 plan and working prototype remain the baseline.

## Fill film • Astra edit
- Storyline A locked for a 72-second music and effects cut. Verified four local 1080p clips, twelve real UI captures and bundled typefaces. Owner records V1–V9 last. No paid generation needed.
- Picture edit assembled in video/film.py with real screenshot crops, shoulder screen composite, cursor and nine VO windows. First contact sheet checked. Enlarged the related-field spread and clarified the Orbit transition. Next pass is music, effects and encoded-frame review.
- Initial mix measured −16 LUFS. Owner requested actual code-rendered animation. Replacing screenshot holds with a frame-stepped Chrome performance from app/Fill.dc.html via video/browser_take.py. Run from video with the main Python venv.
- Chrome take captured directly from local app code, including native card motion, typing, preview, related updates, persistence, Orbit Learned and staggered Fill all. Reviewed browser frames and switched the editor to use only this take for product imagery. Regenerate with browser_take.py, film.py, then mix.py.
- Final encoded frames checked, Updated close-ups reframed and rechecked. video/renders/fill-demo-no-vo.mp4 is 72 s, 1080p30 H.264 with stereo AAC, −16.0 LUFS and −1.9 dB peak. See video/REVIEW.md and video/renders/vo-cues.md. Next owner step is listening and recording the nine VO lines.
- Expanded demo scope. Added a working local text-PDF reader with field sources and editable scholarship, onboarding and event forms in app/Documents.html. Upload instead links there. ID suffixes only. No scans or OCR. Next capture uses synthetic sample PDFs and full Chrome viewports.
- Browser verified all four fictional text PDFs and all 16 populated fields across three form types. Full-viewport capture in video/full_take.py supersedes browser_take.py for the new film. The pointer uses measured Chrome control positions.
- Document reader uses vendored PDF.js 6.3.289 and local-only text parsing. The three demo forms read the selected files independently of the fictional Lumen/Orbit prototype. The existing Chrome extension is separate. Password-protected PDFs, image scans and arbitrary layouts are outside verified coverage.
- Latest master replaces the 72 s draft. 68 s, 1080p30, −15.8 LUFS, full browser viewport, faster cursor and 10 VO cues including documents at 6.4 s. Sampled encoded frames checked. Run video/full_take.py, film.py and mix.py from video/. Owner still needs to listen and record VO. Local main only.

- 2026-12-19: Astra cut v1 reviewed against the reference film (local ~/Downloads/proxy.whatships.com-2.mp4, not committed). Breakdown and gaps in `video/REFERENCE_BREAKDOWN.md`; round-2 prompt `video/ASTRA_PROMPT_V2.md`; ElevenLabs settings and script `video/voiceover/ELEVENLABS.md`.
- 2026-12-19: Story fixed to one person, one form (`video/STORY.md`). Fill.dc.html now has a found Drive resume card under Resume (PDF) with Review → preview sheet → Upload into the real file input; live "need you" count. Sample resume in `app/samples/`. Not yet deployed to workers.dev.
- Round 2 follows STORY.md and the new résumé flow in d4ed1a8. Reviewed the reference contact sheet and ten voice targets. One Lumen application, isolated native components, no Orbit or document tour. V1 retained separately.
- Round 2 capture in video/stage/capture.py runs the actual local Lumen flow. Checked the found document, preview, browser FileList and 2 → 1 → 0 pending actions. The Drive result is the bundled sample. The one-form brief supersedes the older Learned/Orbit shot request.
- 2026-12-19: Voiceover generated (Kokoro hf_alpha, local) in `video/voiceover/` with `vo-cues.json`; Astra prompt points to it.
