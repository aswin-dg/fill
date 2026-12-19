# Prompt for Astra 6.3, round 2

Copy everything below the line into Astra.

---

Rebuild the Fill demo film. Your first cut (`video/renders/fill-demo-no-vo.mp4`, commit 6e4d758)
swings between two extremes:
- the whole browser page, where the text is unreadable;
- heavy crops that cut labels, with Fill's answer card covering the next field.

It also has hard cuts, idle frames and no titles. The new cut must match the craft of the reference
film at `~/Downloads/proxy.whatships.com-2.mp4`. Watch it frame by frame before you start, and use
the `watch` skill or ffmpeg sheets.

Read these first:
- `video/STORY.md`: **the brief.** Priya fills one Lumen Labs application from the empty form to
  pressing Submit herself. It lists the 11 beats, times and voice cues, and the breaks in your first
  cut. There's no "Bring your own documents" page and no Orbit form.
- `video/REFERENCE_BREAKDOWN.md`: the measured breakdown of the reference and what was wrong with your
  cut.
- `video/voiceover/ELEVENLABS.md`: the voice lines and target in-points. The voice is recorded after
  you, so leave the space.
- `video/ASTRA_PROMPT.md`: every skill, repo, model and asset you can use, plus the four hard rules.
  These still apply:
  - Fill's UI is never generated.
  - The voice goes in last.
  - No secrets.
  - Ask before spending credits.

## Build it this way

1. **Isolate real components, don't film pages.**
   - Build a stage page in `video/stage/`. It loads the app's own CSS and component markup from
     `app/Fill.dc.html`: the toast, answer card, Change box, Remember prompt, done panel, field rows,
     the new **found resume card**, the **resume preview sheet** and the attached-file row. Or drive the
     real page at `http://127.0.0.1:8742/Fill.dc.html` and crop to one component per beat.
   - It renders **one component at a time**, centred on the ground at 1.5× CSS size.
   - No browser chrome and no full page. Show a field row only when the chapter needs it.
   - The states come from the app's real logic or its real DOM. Never redraw them in AI or in Figma.
2. **One seek(t) timeline drives everything.**
   - Use HyperFrames, or the `motion-design` smooth kit's seek(t) engine plus `render.py`, so every
     frame is deterministic.
   - Render at 60 fps. Deliver 30 fps with a 2-frame blend for natural motion blur
     (`tmix=frames=2`), or deliver 60 fps if it looks better.
3. **The chapter loop is title → morph → panel → act → fold.** Use the timings in
   REFERENCE_BREAKDOWN §1:
   - word blur-in 80 ms apart, 250 ms each, 8 px blur to 0;
   - title hold 1.2 s;
   - collapse to a bar, then grow to the panel in 450 ms, ease-out, no overshoot;
   - contents staggered 60 ms apart;
   - exit in reverse.
   - Search `hyperframes-registry` for blur-word titles and shared-element morph transitions before
     hand-writing them.
4. **Cursor.**
   - Use a real macOS arrow and hand-pointer PNG, 26 px tall.
   - Moves are cubic ease-in-out on a slight arc, 0.5–0.8 s each.
   - It settles 150 ms before a click and turns into the hand over anything clickable.
   - A press is the button scaling to 0.97 for 2 frames.
   - It enters and leaves off-frame, and is never idle for more than 0.4 s.
5. **Typing.**
   - Live caret at about 50 characters a second in bursts, slowing to about 8 characters a second on
     the key word ("fresher").
   - The caret blinks twice before send.
   - Add a soft key tick per burst, not per character.
6. **Ground.**
   - Near-white `#f8f8f9`, with 1 px grid lines at about 6% that line up with the panel edges and
     slide with it.
   - Three huge, heavily blurred colour fields in the lower third, drifting slowly. Use Fill's own
     colours at low saturation: blue `#2f7df6`, the amber of the "check" dot and the green of "sure".
   - No dark backgrounds and no glass.
7. **Step pills** at the top right of every panel: Source → Check → Say → Fill → Resume → Submit,
   ticking once per chapter.
8. **Footage only as bookends.**
   - C1 opens (0–3.2 s); C11 closes (55–58 s), after her Submit press.
   - Each dissolves through a blur-and-brighten into the white ground, and back.
   - No hard cuts anywhere in the film.
9. **Climax.** The click on Submit application gets weight: a 0.97 press, a low soft thump, and the
   panel settling by 2 px.
   - An optional physical stamp ("Checked by you") is allowed as a cutout made in Flow (Nano Banana,
     about 1 credit). Ask first.
10. **End card.**
    - Type in the wordmark "Fill" in Inter Tight 700, then type `fill.aswinxenon-29.workers.dev`
      under it.
    - `assets/fill-mark.png` is a plain dark tile with no glyph. Either leave the mark out or draw a
      simple mark from the extension's own icon. Don't use it as it is.
11. **Sound.**
    - Keep the lo-fi bed, ducked 6 dB under each cue in `voiceover/ELEVENLABS.md`.
    - Soft UI ticks on clicks, a tiny whoosh on each morph and a low thump at the climax, all from
      `video/assets/sfx/`.
    - Mix to about −16 LUFS, leaving headroom for the voice.

## Check before you call it done

Run `motion-design/smooth-kit/scan.py` on the render: 0 pops and 0 frozen-mid-motion. Then make
frame sheets at:
- 3 s (the dissolve);
- each title at full sharpness;
- each morph mid-way;
- the typing slowdown;
- the found resume card, the preview sheet and the file landing in the Resume field;
- the three "Updated" tags;
- "Learned";
- "Not submitted";
- the Submit press;
- the end card.

Fix and re-render if any of these is true:
- a label is cut off;
- one element covers another;
- text is under 22 px at 1080p;
- the cursor is idle for more than 0.4 s;
- there is a hard cut.

## Deliver

- `video/renders/fill-demo-v2-no-vo.mp4`: 1920×1080, 30 or 60 fps, H.264, about 62 s.
- `video/renders/vo-cues-v2.md`: exact in and out times for V1–V10.
- `video/REVIEW.md` updated, with the frame sheets.
- Commit to `main` and add a line to `HANDOFF.md`.

## Voiceover (ready)

The voice is already made: `video/voiceover/README.md` and `vo-cues.json`. The ten lines are trimmed WAVs in
`video/voiceover/hf_alpha/`, and `fill-vo-hf_alpha-62s.wav` holds the whole track with the lines placed.
Cut the picture to those cues and mix the voice in (duck the music 6 dB). Deliver `fill-demo-v2.mp4`
with the voice, as well as the no-VO version.
