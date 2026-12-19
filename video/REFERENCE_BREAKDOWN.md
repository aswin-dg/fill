# Reference breakdown and what Astra's cut got wrong

The reference is a 54 s product film at 1920×1080, 24 fps. The file is local only:
`~/Downloads/proxy.whatships.com-2.mp4`. It belongs to someone else, so don't commit it.

The cut under review is Astra's `video/renders/fill-demo-no-vo.mp4` (68 s, 30 fps, commit 6e4d758).

## 1. How the reference is built

**One continuous shot.** Scene detection finds zero cuts in 54 s. Every change is a morph or a
dissolve on the same ground, so the eye never has to re-find anything.

**It repeats one chapter loop, 6 times, every 7–9 s:**

1. **Title.** Logo mark plus one short sentence of 3–4 words, centred ("Agree on success.").
   - Words arrive one at a time, left to right, about 80 ms apart. Each word goes from 8 px blur and
     0 opacity to sharp in about 250 ms.
   - It holds about 1.2 s. It leaves in the same way, right to left, blurring out.
2. **Morph.** The last word collapses into a small white bar (about 300×40). The bar grows into the
   panel (about 700×300) in about 450 ms, ease-out, with no overshoot. The panel always grows from
   where the text was.
3. **Fill in.** The panel's contents fade up in order, about 60 ms apart: header, step pills,
   question, options, buttons.
4. **Act.** A real cursor does one or two things: hover, pick, type, press Continue.
5. **Fold.** The contents fade, the panel shrinks back to a bar, and the bar becomes the next title.

**One thing on screen at a time.**
- There's a single panel, centred, about 40% of the frame wide.
- No browser chrome, no page behind it, no second panel, no toast.
- The UI is shown at its real proportions, never cropped mid-label.

**The ground.**
- Near-white `#f8f8f9`.
- Soft, heavily blurred colour fields in brand coral, lavender and sage sit in the lower third and
  drift slowly the whole time.
- Very faint 1 px grid lines (about 6% black) line up with the panel's edges and slide when the panel
  resizes, which makes the morph feel physical.

**The cursor.**
- A real macOS arrow, about 26 px tall at 1080p. It enters from off-screen and leaves off-screen.
- Moves are eased in and out on a slight arc, 0.5–0.8 s each.
- It settles about 150 ms before each click. Over anything clickable it becomes the hand pointer.
- A click shows as the button scaling to 0.96 for about 2 frames. Radios and checkboxes fill with a
  short spring.
- It is never idle on screen for more than about 0.4 s.

**Typing.**
- Characters appear with a live caret at about **50 characters a second**, in bursts.
- It **slows to about 8 characters a second on the key value** ("$1,000"), so the eye lands on it.
- The caret blinks twice, then the cursor arrives to press send.

**Step pills.** A small progress row (Understand → Approach → Success → Boundaries) ticks forward
each chapter. It is the film's built-in "where are we".

**Climax.** A physical rubber stamp ("Mission in progress") presses onto the final agreement. It is
the only real-world object in the film, and the only moment of weight.

**End.**
- A two-line kinetic statement: "Turn your ambitious objectives" … "into outcomes."
- Then the wordmark types in ("Rep" → "Replit Missions") and the URL types in under it.
- It holds 2 s.

**Pace.** No beat is longer than about 1.5 s without motion. Total 54 s.

## 2. What Astra's cut does instead (the two extremes)

| Reference | Astra's cut (`fill-demo-no-vo.mp4`) |
|---|---|
| 0 cuts, everything morphs | 5 hard cuts (2.8 s, 6.0 s, 53 s, 57.5 s, 63.5 s) between footage and screen |
| One centred panel at real proportions | **Extreme 1:** the whole page with browser chrome, so the form text is about 8 px and unreadable. **Extreme 2:** a heavy crop that cuts labels ("ars of experience") and lets the answer card cover the next field's label. |
| One element at a time | Form, answer card, dark toast bar and cursor all compete in the same frame |
| A title per chapter, so it reads without sound | No titles. Without the voice, the film doesn't say anything. |
| Cursor always moving with purpose | Static holds: at 21–22 s the frame doesn't change for about 1 s while the cursor sits idle |
| Fast typing that slows on the key value | Typing is shown as states, not as a live caret |
| Calm ground with drifting colour | Flat `#ededef` page and grey browser, no depth |
| Wordmark plus a typed URL | The mark is a plain dark tile (`fill-mark.png` = `extension/icon.png`, no glyph), so it reads as a placeholder |
| 54 s | 68 s, with an extra documents chapter and a 7.7 s voice line (V1b) |

What to keep from Astra:
- The live app recording: real UI, real states.
- The cue sheet idea.
- The Flow footage as bookends.

## 3. The new film (Fill in the reference's grammar)

60 s, one continuous shot apart from the footage bookends, which dissolve through blur into the
ground and back. Each chapter is **title → morph → panel → action → fold**. Panels are the real Fill
components, isolated and centred at **1.5×** their CSS size, so body text is at least 22 px at 1080p.

| t (s) | Chapter title | Panel and action | Voice |
|---|---|---|---|
| 0–3.2 | none | C1 face clip, slow push-in, warm. At 2.6 it blurs and brightens into the white ground. | V1 |
| 3.2–10 | "Fill already knows you." | Email field and answer card: `priya.raman.dev@gmail.com`, source "Google account". The cursor glides in, hovers Fill (hand), clicks. The value drops into the field and a green underline draws. | V2 |
| 10–17 | "Amber means check." | Years of experience card, value "1", amber dot, "Resume, Drive". The cursor hovers it, then moves to Change. | V3 |
| 17–25 | "Just say it." | The Change box opens from the button. "I'm a fresher" is typed fast, with "fresher" slowed. The cursor presses send, and the value rolls 1 → 0. | V4 |
| 25–33 | "It fixes the rest." | The panel grows into three fields: Years 0, Current role, Why join. "Updated" tags pop one by one, 150 ms apart. The suggestions stay grey because they're not filled. | V5 |
| 33–38 | "Save it once." | The Remember prompt. The cursor clicks Save to Profile and a "Learned" chip springs in. The step pill ticks. | V6 |
| 38–45 | "Next form. Already known." | The Orbit form header, "Engineering Associate". The answer card shows "0" with the "Learned" source. | V7 |
| 45–53 | "You press Submit." | "Fill 11 boxes", then Fill all; the progress counts 0 → 11. The done panel: "Not submitted · 11 filled · 5 to check · 2 need you". The cursor presses Submit application herself. **Climax:** a soft, weighty press with a low thump. | V8 |
| 53–56 | none | Dissolve through white blur into C11: she closes the lid. | — |
| 56–60 | "Forms that already know you." | The Fill mark and wordmark type in, then `fill.aswinxenon-29.workers.dev` types under it. Hold 2 s. | V9 |

Step pills, top right of every panel: **Source → Check → Say → Learn → Submit**, ticking one per
chapter.

The documents chapter (PAN and Aadhaar reading) is optional. Put it in only if the film stays under
65 s. It goes after the first chapter, with the title "Or bring your documents.".
