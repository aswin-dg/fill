---
title: Fill learns confirmed experience corrections
date: 2026-12-19
status: active
product_contract_source: ce-brainstorm
---

# Fill learns confirmed experience corrections

## Goal Capsule

Help applicants avoid correcting equivalent experience questions on each application. The user approved the scope on 2026-12-19. The Product Contract governs behavior. Implementation targets the prototype at `/Users/Aswin/Work/form-filler-src`. File paths below are relative to that root.

## Product Contract

### Summary

After a supported experience correction, Fill offers to save the underlying fact for future applications. When the fact supplies a suggestion, Fill marks it **Learned**. Profile lets the applicant edit or remove the fact.

### Problem Frame

In the prototype, Priya starts with a suggested year of experience. A typed correction can update the current form and related suggestions, but the next form has no durable record of what she confirmed. The repeated-error scenario is a product hypothesis grounded in the prototype.

### Requirements

| ID | Requirement |
|---|---|
| R1 | Read back a supported, unambiguous experience fact before saving it. Applying a correction without saving, dismissing the save prompt, or leaving before confirmation preserves the existing learned fact, if any. |
| R2 | Reuse the confirmed fact as a reviewable suggestion for equivalent experience fields on future application starts. Show **Learned** only when the saved fact supplies the displayed suggestion. Preserve the existing review and fill actions. |
| R3 | Show the saved experience fact in Profile → Learned. Editing it replaces the value for future suggestions. Removing it clears future reuse. |
| R4 | Leave ambiguous, incompatible, or differently scoped experience questions on the existing review path. A saved fact never overwrites a user's manual correction on the active form. |

### Key Decisions

- D1 (session-settled) — Reuse confirmed experience facts across applications. Keep one-off corrections in the current form.
- D2 (session-settled) — Make learned suggestions identifiable and give applicants edit and remove controls in Profile.

### Scope Boundaries

First release covers experience. Company-specific scope, expiry, and automatic cross-application rewriting of role or motivation answers are deferred. The existing within-form correction flow remains available.

### Acceptance Examples

- Priya applies “I’m a fresher” on application A and confirms the readback for the prototype’s general experience question. On application B, Fill suggests zero years for an equivalent question with a **Learned** label before she chooses to fill it.
- If Priya skips saving the correction on A, B uses the existing suggestion flow. If she edits or removes the previously saved fact in Profile, a subsequent application reflects that change.
- A question about experience with a particular language or in a particular role stays on the normal review path.

## Planning Contract

Use a small shared prototype module for the confirmed value and conservative matching. Use versioned, same-origin browser storage so the separate Fill, Profile and SidePanel artboards on the same local server share the fact across reloads. This is a prototype implementation choice. The storage contains one active experience fact, using a fixed semantic key, a validated numeric value and an explicit years unit. Keep raw correction text out of the store. Use a write result to distinguish successful saves from storage errors.

The exported UI has no application detector. Implement a prototype scenario for opening another application with fresh form state, and make reload exercise the same initialization. Test an equivalently worded experience field and a distinct scoped field. Use the prototype's known field definition or scenario metadata to identify eligible fields. Keep ambiguous labels in review without relying on keyword matches.

### Source findings

- `Fill.dc.html`: `fresh()` seeds defaults, `infer()` generates session-local edits, `applyChange()` previews them, and `commit()` applies them. The broad fresher regex and generated role/motivation edits are unsuitable as a persistence parser.
- `Profile.dc.html` and `SidePanel.dc.html` render sample Learned entries on separate pages. Both load the bundled browser runtime.
- `README.md` documents HTTP serving for the exported artboards. Shared storage requires the pages to use the same origin.

## Implementation Units

### U1 — Shared experience fact module

**Covers:** R1–R4. **Dependencies:** none.

Add a shared script at the prototype root. Define validation and read, replace and remove operations. Treat missing, malformed and unsupported-version data as no learned fact. Handle unavailable storage without claiming that an edit was saved. Limit the persistence candidate parser to clear first-person fresher or general years corrections in the supported context. Reject qualifiers, contradictory values and ambiguous notes. Keep interpretation separate from the existing session-local inference.

**Verification:** Exercise save/read/replace/remove, malformed and unavailable storage, decimal years, unsupported data and rejection of ambiguous notes.

### U2 — Fill confirmation and later-form reuse

**Covers:** R1, R2, R4. **Dependencies:** U1.

Load the shared script in `Fill.dc.html`. Keep `commit()` available for one-off edits and carry the validated candidate from the original correction into a separate save confirmation. Show the interpreted fact with plain-language readback. Save only on explicit confirmation, and show the outcome. On new form initialization, read and apply the saved value only to eligible fields. Track the source with the suggestion so the **Learned** label disappears if the user overrides it. Keep normal review and fill actions. Add the small application scenario needed to demonstrate repeat, equivalent and incompatible questions.

**Verification:** Run the acceptance scenario across two application starts and a reload. Check skip, dismiss, ambiguous field, manual override and storage failure. Check the existing current-form related suggestions and reset flow.

### U3 — Learned management surfaces

**Covers:** R3. **Dependencies:** U1, U2.

Load the same module in `Profile.dc.html` and `SidePanel.dc.html`. Render experience memory from shared storage in both surfaces so sample experience rows cannot contradict the live state. Give Profile edit and remove controls with validation and visible failure feedback. Refresh when reopening or returning to a page. Keep other demo entries outside the editable experience flow.

**Verification:** Save from Fill, view the same fact in Profile and SidePanel, edit and reopen Fill, then remove and check that the next application returns to the normal suggestion. Check empty state and failed update feedback.

## Verification Contract

Serve the prototype over HTTP per `README.md`. Use a fresh browser profile or clean origin to run the acceptance examples, including both normal opening and reload. Check first-run defaults, one-off correction, persistence after confirmation, matching and ambiguous questions, manual overrides, editing and removing, and graceful failure when storage is unavailable. Record actual browser results in the handoff during implementation. Browser behavior remains unverified at the planning stage.

## Definition of Done

R1–R4 are traceable to passing checks. Profile and SidePanel agree with Fill about the experience fact. Existing fill and current-form corrections remain usable. The handoff lists the changed files, checks run, results and any outstanding work.
