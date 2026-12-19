---
title: Fill reviews answers by consequence
date: 2026-12-19
status: active
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
---

# Fill reviews answers by consequence

## Goal Capsule

Make Fill's review proportional to what a wrong answer costs the applicant. Fill all keeps routine answers fast, highlights suggestions worth a glance, holds high-stakes answers until the applicant confirms them on this application, and catches answers that contradict each other or a confirmed Profile fact. Fill never submits. Scope was approved in the Codex session on 2026-12-19 (see `HANDOFF.md`, Idea 2). Building is **not** authorized yet: the user asked for more brainstorming and planning first. Implementation targets `app/` in this repo.

## Product Contract

### Summary

Every field belongs to one of three review levels. After Fill all, a live count and a single review panel show what still needs the applicant: required confirmations and direct contradictions first, then advisory checks. Each item can also be handled inline beside its field. When every required item is resolved, Fill shows **Required checks complete** and still **Not submitted**.

### Problem Frame

Today `Fill.dc.html` treats experience and T-shirt size the same: Fill all queues every unfilled field, the done card shows a computed "to check" count and a fixed "2 need you" label, and `Needs.dc.html` is a static example. A wrong sponsorship or notice-period answer can end an application even when the suggestion looks reliable, and two answers can contradict each other without anyone noticing. The top complaint about competing fillers is wrong screening answers (ideation research, unverified with Fill users).

### Requirements

| ID | Requirement |
|---|---|
| R1 | Classify each field into one of three levels. **Routine** (name, email, phone): Fill all enters it. **Review suggested** (role, general experience, size, source): Fill all enters it with a highlight. **Confirmation required** (expected salary, notice period, work authorization and sponsorship, academic backlogs, relocation, declarations): never entered without the applicant's explicit confirmation on this application. |
| R2 | Fill all skips confirmation-required fields and leaves them blank. Each shows its suggested value and why it needs attention. A previously saved Profile fact is a source for the suggestion, never prior approval. |
| R3 | Confirmation is bound to the field and the confirmed value in this application. If that answer changes meaning, it needs reconfirming before it is entered. Unrelated confirmations stay. Formatting-only changes count as unchanged only when meaning and units are unambiguous. |
| R4 | Compare answers within the current application (including suggestions under review) and against relevant confirmed Profile facts, after matching meaning, units, scope and time period. Show each conflicting pair once, with direct access to both fields. Never rewrite either answer silently. |
| R5 | **Direct conflict** (e.g. "No active backlogs" vs "2 active backlogs") must be corrected before review is complete. **Possible mismatch** (e.g. 0 full-time years vs a draft describing a year at Kestrel Pay) can be dismissed explicitly. **Compatible** answers (0 full-time years plus a named internship) show nothing. |
| R6 | A mismatch with Profile alone is advisory, because saved facts go stale. Offer: update Profile, use this value only here, or edit the answer. |
| R7 | After an edit, recheck only the pairs that involve the changed field. A changed pair loses its earlier dismissal; an unrelated edit keeps it. |
| R8 | Hybrid placement: feedback appears beside a field once its answer is committed, where the applicant can confirm or defer. After Fill all, the floating Fill control shows the live pending count and **Review**, which opens one panel. The panel lists required actions and direct conflicts first, then advisory checks. Each item links to its field and resolves once across both views. |
| R9 | **Required checks complete** shows only when every confirmation is given, every direct conflict is corrected and every possible mismatch is resolved or dismissed. Highlighted review-suggested fields can stay unchecked. **Not submitted** stays; submitting is the applicant's action on the host site. |

### Key Decisions

- D1 — Three levels with confirmation required for the six high-stakes types. (session-settled: user-directed — chosen over a single "to check" bucket: a wrong sponsorship answer costs far more than a wrong size.)
- D2 — Hybrid contradiction handling. (session-settled: user-directed — option C chosen over "block on every mismatch" and "warn only": objective contradictions block completion, contextual ones can be dismissed.)
- D3 — Compare against the form plus confirmed Profile facts only. (session-settled: user-directed — option B chosen over form-only and over adding résumé scans, connected sources and past applications.)
- D4 — Selective reconfirmation after edits. (session-settled: user-directed — option A chosen over reconfirming everything on any change.)
- D5 — Hybrid review placement. (session-settled: user-directed — option C chosen over inline-only and panel-only.)
- D6 — Completion rule as stated in R9. (session-settled: user-approved — proposed with the tradeoff shown in Codex; the user typed approval of the combined scope.)

### Scope Boundaries

- In: the three levels, inline and panel review, contradiction checks against the form and Profile, the completion rule, and a sample application that contains the high-stakes fields (today's 11-field Lumen form has none).
- Deferred: contradiction checks against résumé text, connected sources (Gmail, Drive) and past applications; per-company rules; learning a user's own level overrides.
- Outside Fill's identity: submitting, or anything that controls the host site's submit button.

### Acceptance Examples

- After Fill all, Expected salary stays blank with its suggestion and a reason. Priya confirms it inline; it fills and leaves the panel.
- The form says "No active backlogs" and a later field says "2 active backlogs". The panel shows the pair first; review cannot complete until one is corrected.
- Profile says 0 years; Priya types 1. Fill offers Update Profile, Only here, or Edit. Choosing Only here resolves it for this application without touching Profile.
- Priya changes the confirmed salary. Only the salary confirmation and its pairs reopen; her confirmed notice period stays confirmed.
- With every required item done and two highlighted suggestions unchecked, Fill shows Required checks complete and Not submitted.

### Open Questions (brainstorm next)

- Q1 — Where does the level list live: fixed in Fill, editable per user, or shipped per form type? Affects whether "learn a user's own overrides" moves into scope.
- Q2 — What does "why it needs attention" say for each of the six types, in one or two words under the user's no-helper-copy rule?
- Q3 — Should a declaration ever be pre-checked, even after confirmation, or always left for the applicant to tick on the host page?
- Q4 — How is a possible mismatch detected in the real extension: rules per field pair, an LLM call, or both? Cost and privacy differ (see ideation I3).

## Planning Contract

Prototype-only, same as Idea 1: a shared script for levels, confirmations and conflict rules, used by `Fill.dc.html` and `Needs.dc.html` (which becomes the live review panel). Add an "Orbit Engineering" sample application with salary, notice period, sponsorship, backlogs, relocation and a declaration so every rule has a field to act on. Conflict rules are explicit field pairs in the prototype; no keyword or model inference. Confirmations live in form state, never in the Profile store.

### Source findings

- `app/Fill.dc.html:279` `fillAll()` queues every unfilled field; `:389` `checkN` counts filled `pred` fields; `:182`, `:216` the "2 need you" chip is fixed text; `:459` `review` opens individual cards.
- `app/Needs.dc.html` is a static two-plus-five list.
- `app/experience-fact.js` is the Idea 1 Profile store; R6 reads it.

## Implementation Units

### U1 — Review rules module
**Covers:** R1, R3, R4, R5, R7. Levels per field type, confirmation records keyed by field and value, explicit conflict pairs with direct/possible/compatible outcomes, and pair-scoped recheck. **Verification:** Node checks for each acceptance example's rule outcome.

### U2 — Fill all, inline review and completion
**Covers:** R2, R6, R8, R9. Skip confirmation-required fields, show suggestion plus reason inline, live pending count on the floating control, completion card. **Verification:** browser run of acceptance examples 1, 3, 4, 5.

### U3 — Live review panel
**Covers:** R4, R5, R8. Rebuild `Needs.dc.html` from live state: required and direct conflicts first, links to fields, one resolution across both views. **Verification:** browser run of example 2 and cross-view resolution.

## Verification Contract

Reuse `tests/fill-browser.mjs` (headless Chrome on port 9227) and add Node checks beside `tests/check-experience-store.cjs`. Idea 1 checks must still pass. Record results in `HANDOFF.md`.

## Definition of Done

R1–R9 trace to passing checks; Idea 1 behavior unchanged; Q1–Q4 answered or recorded as assumptions before U2 starts.
