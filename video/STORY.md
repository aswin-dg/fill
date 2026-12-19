# Story: one person, one form, start to end

This is the source of truth for the demo film. It replaces storyline A in `STORYLINES.md` and the chapter
table in `REFERENCE_BREAKDOWN.md` §3.

**Priya Raman fills one application** (Lumen Labs, Product Engineering Intern) from the empty form to
pressing Submit herself. There's no second company and no separate documents page. Her resume comes from
her Drive, found by Fill right next to the form's Resume upload.

## What was broken in Astra's cut

| Time in v1 | Break |
|---|---|
| 0–6 s → 6–14 s | Her face and the shoulder shot, then a jump to a different page, "Bring your own documents", with scholarship, onboarding and event forms. That isn't her job application. |
| 14–33 s | The Lumen form is filled only in part: name, email and experience. Then it leaves for another company. |
| 33–52 s | The Orbit form, a second company, opens and gets filled. Lumen is never finished or submitted. |
| whole film | The Resume (PDF) box stays on "Choose file" from start to end. "2 need you" is never resolved. |
| 52–58 s | After "Not submitted" it cuts back to her typing (C2 reused), then smiling, then the lid. Did she submit? |

## The story

| # | t (s) | Chapter title | What happens on screen (real UI only) | Voice |
|---|---|---|---|---|
| 0 | 0–3.2 | none | C1: her tired face at 11:40 pm. Blur-dissolve into the white ground. | V1 |
| 1 | 3.2–8 | "Fill knows this form." | The empty Lumen form settles. The Fill toast springs in: "Fill 11 boxes · 6 sure · 5 to check · 2 need you". The cursor clicks **Review**. | V2 |
| 2 | 8–12 | "Every answer has a source." | The Email card: `priya.raman.dev@gmail.com` with the green dot and "Google account". The cursor clicks **Fill**, the value drops into the field and a green line draws. | V2 (cont.) |
| 3 | 12–17 | "Amber means check." | The Years of experience card shows "1" with the amber dot and "Resume, Drive". The cursor hovers, then clicks **Change**. | V3 |
| 4 | 17–24 | "Just say it." | The Change box opens. "I'm a fresher" is typed live, with "fresher" slowed. The cursor presses send and the value rolls 1 → 0. | V4 |
| 5 | 24–31 | "It fixes the rest." | The view widens to three fields: Years 0, Current role "Student, Coromandel Institute of Technology", and the rewritten "Why join". "Updated" tags pop 150 ms apart. These two are suggestions, not filled. | V5 |
| 6 | 31–36 | "Save it once." | "Remember this for future applications? Years of experience: 0". The cursor clicks **Save to Profile**, then "Saved to Profile". | V6 |
| 7 | 36–42 | "Fill all." | The cursor clicks **Fill all**. The progress counts "Filling 1 of 11" → 11 with the fill shimmer. The done panel shows "Not submitted · 11 filled · 5 to check · 2 need you". | V7 |
| 8 | 42–50 | "Your resume, found." | Under **Resume (PDF)**, the found card shows the thumbnail, "Priya_Raman_Resume.pdf" and "Drive · 2 days ago". The cursor clicks **Review**. The preview sheet grows from the card with her real resume page. The cursor clicks **Upload**. The sheet shrinks back into the field, which now shows "Priya_Raman_Resume.pdf · 35 KB" with a green line. The chip drops to "1 need you". | V8 |
| 9 | 50–55 | "You press Submit." | The cursor ticks "I confirm these details are true" and the chip disappears. It glides to **Submit application** and presses. This is the climax: a 0.97 press, a low thump and the panel settling. | V9 |
| 10 | 55–58 | none | Blur-dissolve into C11: she smiles and closes the lid. | — |
| 11 | 58–62 | "Forms that already know you." | The wordmark "Fill" types in, then `fill.aswinxenon-29.workers.dev`. | V10 |

Rules that keep it continuous:
- It's the same form the whole time. The camera only moves between parts of it: the toast, a field,
  the resume row, the Submit button.
- Every panel grows from the element that triggered it and folds back into it.
- Footage appears only at the two ends: C1 before the form, C11 after Submit. C2 and C8 aren't used.
  If a breath is wanted between chapters 7 and 8, C8 (lean back) can sit before chapter 10 instead.
- Learning is shown in the voice ("The next form already knows."), not with a second form.

## The found-document UI (built in `app/Fill.dc.html`)

- **Found card**, under Resume (PDF), on a grey well: a page thumbnail, "Priya_Raman_Resume.pdf",
  "Drive · 2 days ago" with a green dot, and a **Review** pill. Clicking the thumbnail opens the
  preview too.
- **Preview sheet**: the title is the file name, with one muted line "Drive · 1 page · 35 KB". A round
  close button, the full page in a grey well, and **Upload** (blue pill). Escape or a click outside
  closes it.
- **Upload** puts the real PDF (`app/samples/Priya_Raman_Resume.pdf`) into the form's own
  `<input type="file" id="resume">`, as if she had picked it. The field shows the file chip, the size
  and a round remove button. Removing it brings the found card back.
- **"Need you"** is live: resume plus confirm. It counts down to 1, then the chip disappears.

Sample files: `app/samples/resume.html` is the source. Printing it with headless Chrome produces
`Priya_Raman_Resume.pdf`, `resume-page.jpg` (the preview) and `resume-thumb.jpg`.
