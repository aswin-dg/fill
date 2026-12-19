# Prompt for Astra 6.3

Copy everything below the line into Astra.

---

You are the director and editor of a 65–75 second product demo film for **Fill**, a Chrome extension that
suggests every answer on a job-application form. It shows where each answer came from, learns from one
plain-English correction, and never submits for you. The film is for a hackathon submission (track
"Rethink the Everyday") and goes on YouTube.

You have full creative freedom over pacing, camera, transitions, typography, motion and sound design,
inside the four hard rules below. Use any skill, repo, model or tool listed here, combine them however you
like, and install or clone more if it makes the film better. Make it look like a real product launch film,
not a template.

## Hard rules

1. **Fill's UI is never generated or redrawn by AI.** Every frame that claims to be the product comes from
   the real app: the screenshots in `video/assets/shots/`, or a fresh capture or screen recording of the live
   demo. You may crop, push in, rearrange real pieces and animate a cursor. Never invent buttons, screens or
   numbers.
2. **The voiceover is recorded last.** Build the full film with music and sound effects, and leave room for
   the voice. The script and line timings are in section 6. Mark each line's in-point in a cue sheet so the
   voice drops in without re-editing.
3. **No secrets.** Don't put any key, token or password into files, prompts or the repo.
4. **Ask before spending money.** Google Flow credits, HeyGen credits or any paid API: quote the cost and get
   the owner's OK first. Free upscales and local tools need no approval.

## Project

- Repo (public): https://github.com/aswin-dg/fill. Local copy: `/Users/Aswin/Work/fill`.
- Live demo: https://fill.aswinxenon-29.workers.dev. You can also serve it locally:
  `python3 -m http.server 8742 --bind 127.0.0.1 --directory /Users/Aswin/Work/fill/app`.
  Try these pages:
  - `Main.dc.html` (sign in)
  - `Building.dc.html`
  - `Fill.dc.html` (the form)
  - `Fill.dc.html?application=orbit`
  - `Profile.dc.html`
- Read these first, all in `/Users/Aswin/Work/fill/video/`:
  - `PRODUCTION_PLAN.md`: the shot list, look, sound and order of work. It's the starting point, not a cage.
  - `STORYLINES.md`: storyline A, "Third application this week", is the one picked.
  - `SPEC.md`: the look in numbers (colours, type, motion timings).
  - `flow/prompts.md`: every Flow prompt, media id and verdict.
  - `HANDOFF.md` at the repo root: the project state.

## Assets already made

- **Priya, the character** (Google Flow project "Fill demo video", id `dea850f0-44b4-4361-a110-8610b70a6431`):
  - **Reference still:** `video/flow/stills/R0-a.png`, media id `aadb637a-b578-4960-bd34-ba2e01c6489a`. Use it as
    the reference for any new Priya shot.
  - **Keyframes:** `video/flow/stills/K1-face.png`, `K2-shoulder.png`, `K8-leanback.png`, `K11b-trackpad.png`.
  - **Clips (1080p, 8 s each, with ambient audio):**
    - `video/flow/clips/C1-face_1080p.mp4`: a slow push-in on her tired face, 11:40 pm.
    - `C2-shoulder_1080p.mp4`: over the shoulder, typing. The screen is a blurred white page, so composite the
      real UI onto it.
    - `C8-leanback_1080p.mp4`: she stops, leans back and smiles.
    - `C11-lid_1080p.mp4`: she taps the trackpad, smiles and closes the lid.
  - Each clip has a small "Veo" watermark at the bottom right. Crop it or scale the clip to 1.05.
- **Real UI screenshots:** `video/assets/shots/01-signin.png` … `12-done.png`, captured at 2× (2560 px wide)
  from the live app. Element positions are in `rects.json`. Re-run `node video/capture.mjs` (headless Chrome
  on port 9227 plus the local server) to recapture or extend them.
- **Fonts:** `video/assets/fonts/`, Inter Tight 600/700 and Manrope 500/600. These are the product's own fonts.
- **Logo mark:** `video/assets/fill-mark.png`.
- **Music:** `video/assets/bgm/bed.mp3` (lo-fi piano, 81 bpm, looped to 64 s) or `track.mp3` (the 19 s
  original). Replace it if you find a better one.
- **Sound effects:** `video/assets/sfx/` (Pixabay licence).
- **A working HyperFrames rough cut** of the UI shots: `video/build.mjs` writes `video/index.html` and
  `video/compositions/*.html`. Preview it with `cd video && npx hyperframes preview`. Reuse it, rebuild it or
  ignore it.

## Skills you can use (`~/.claude/skills/<name>/SKILL.md`; read each before you use it)

**HyperFrames (HTML → MP4, deterministic):**
- `hyperframes` (read first)
- `hyperframes-core`, `hyperframes-cli`, `hyperframes-animation`, `hyperframes-creative`, `hyperframes-keyframes`
- `hyperframes-audio`, `hyperframes-studio`
- `hyperframes-registry`: about 450 ready-made transitions, titles, kinetic type, captions and overlays.
- `remotion-to-hyperframes`, `figma`

**Film types:** `product-launch-video`, `general-video`, `faceless-explainer`, `pr-to-video`, `music-to-video`,
`talking-head-recut`, `embedded-captions`

**Motion design:**
- `motionmaxxing`: directs and builds pro motion-graphics films.
- `motion-design`: code-only pipeline with a seek(t) HTML engine, Playwright render and ffmpeg. Its smooth kit
  is at `~/.claude/skills/motion-design/smooth-kit/` (springs, Hugeicons, Three.js, `render.py` with alpha,
  `scan.py` for pops and frozen frames).
- `design-motion` (animate an approved design), `reanimate` (clone an animation from a URL, video, gif or Lottie)

**OpenMotion:** `openmotion`, `openmotion-director`, `openmotion-design`, `openmotion-media`,
`openmotion-production`, `openmotion-recreate`, `openmotion-template-to-video`, `openmotion-video-to-template`

**AI footage and media:**
- `ugc-reel-flow`: the Google Flow method, AI-artifact QA and watermark handling. Read
  `references/flow-generation.md` and `references/ai-artifact-qa.md`.
- `media-use`: music from the HeyGen catalog (signed in, free plan), SFX, images, colour grades, LUTs,
  cutouts, transcripts.

**Review and filing:** `watch` (watch any video or URL and answer questions about it), `content-library`
(file the final cut)

## Repos and local tools

- **OpenMotion** (`~/tools/openmotion`, github.com/nexu-io/openmotion): an open-source Claude Motion / CapCut
  alternative with an editor, templates library, MCP and HyperFrames integration.
- **Google Flow MCP:** two copies. `~/tools/google-flow-mcp` (github.com/miyakejima/google-flow-mcp) and
  `~/Work/DG/flow-mcp-browser` (github.com/RohaanA/google-flow-mcp). The second is the one in use, as the
  `google-flow-browser` MCP.
- **Real-ESRGAN** (`~/tools/realesrgan/realesrgan-ncnn-vulkan`): upscaling. Use it only for non-Flow footage,
  because Flow's own 1080p upscale is free.
- **REA** (`~/tools/rea`): capture and inspection tools for web pages and native UI.
- **HyperFrames CLI:** `npx hyperframes@0.10.49` (pinned in `video/package.json`).
- **Others:** `ffmpeg`, `yt-dlp`, Node 24, Python venv `~/.venvs/main` (torch 2.15), Playwright, headless Chrome.

## Models

- **Google Flow** (via the `google-flow-browser` MCP; about 552 credits left):
  - Veo 3.1 Lite / Fast / Quality and Omni 1.2 Flash for video, Nano Banana for images.
  - The tested choice is start-frame from a keyframe: `veo_3_1_i2v_s_lite_6s`, `aspect 16:9`. It quotes
    10 credits live.
  - Always run a dry run first. Generate one clip at a time, and upscale the keepers to 1080p for free.
- **HeyGen** (through HyperFrames media-use; signed in, free plan): music catalog, sound effects, image
  search; avatar or voice only if asked.
- **Local:**
  - faster-whisper small/medium and mlx whisper-large-v3-turbo (in the Hugging Face cache): transcription and
    caption timing.
  - Depth-Anything-V2-Small: depth maps, for parallax on stills.
  - Hunyuan3D-2mini: 3D from an image.
  - Kokoro TTS via `npx hyperframes tts`: scratch voice for timing only.
- **ElevenLabs:** the final voiceover, done by the owner at the end. Don't generate it.

## Known Flow quirks

- `flow_generate_image` often says "did not send a generation request" when the images were made. Check
  `flow_get_project` before retrying.
- Shots with only hands fail `AUDIO_FILTERED`. Put Priya in the frame.
- Never write finger, pointing or counting gestures into prompts.
- After downloading, check every clip frame by frame for hand and face artifacts.

## The film (storyline A; restructure freely)

Priya, a final-year student in Bengaluru, is on her third application of the night and retyping the same
answers. Fill shows each answer with its source, tinted green when sure and amber when it's a guess. She
types "I'm a fresher" once: years of experience becomes 0, and Current role and Why join update as
suggestions without being filled. She saves it to her Profile. On the next company's form, Fill already
knows it ("Learned"). Fill all; the panel reads "Not submitted · 11 filled · 5 to check · 2 need you". She
presses Submit herself, closes the lid, and the end card reads "Fill. Forms that already know you." with the
URL.

Story order: world (C1, C2) → into the screen → real UI beats (cards, Change, spread, save, Orbit learned,
Fill all, done panel) → back out (C8, C11) → end card.

The viewer should finish thinking: *I want this before my next application.*

## 6. Voiceover script (recorded later; leave the space)

The voice is warm, young, Indian English, conversational. It runs about 85 words, or 35 s.

| # | Line | Lands on |
|---|---|---|
| V1 | "Third application tonight. Same questions. Again." | over C2 |
| V2 | "Fill already has your answers, and tells you where each one came from." | first answer card |
| V3 | "Amber means check this one." | the amber experience card |
| V4 | "Wrong? Just say it. I'm a fresher." | the Change box |
| V5 | "One note fixes the related answers too, as suggestions. Nothing is filled behind your back." | the pull-back to "Updated" |
| V6 | "Save it once." | Save to Profile |
| V7 | "Next form, different company. Fill already knows." | "Learned" on Orbit |
| V8 | "Fill all. It never submits. You check, and you press Submit." | the done panel |
| V9 | "Fill. Forms that already know you." | the end card |

Leave about 0.4 s of breath before each line, and duck the music by about 6 dB under the voice.

## Look

- **Ground:** `#ededef`. Product windows are white with a 24 px radius and a soft shadow.
- **Colour:** ink `#111`, muted `#6b6b73`, one accent `#2f7df6`, used only where the product uses it.
- **Type:** Inter Tight for display, Manrope for text.
- **Grade:** night footage is warm and muted, with no neon and no blue cast.
- **Never:** a dark void, glow, gradients, glass cards, three cards in a row, a title over a dimmed screenshot,
  tilted 3D UI, or text that moves while it's read.
- **Text size:** at least 26 px at 1080p.

## Deliver

1. `video/renders/fill-demo-no-vo.mp4`: 1920×1080, 30 fps, H.264, music and SFX only, mixed at about
   -16 LUFS, leaving headroom for the voice.
2. `video/renders/vo-cues.md`: each voice line's exact in and out time.
3. The editable project: HyperFrames, OpenMotion or your own, with every source file in the repo under
   `video/`.
4. A short `video/REVIEW.md`: frames checked at the clock, a card, "Updated", "Learned", "Not submitted" and
   the end card, plus anything not verified. You can't hear the audio, so say so.

Commit to `main` in `/Users/Aswin/Work/fill` with clear messages, and add a line to `HANDOFF.md` after each
milestone so another agent can pick up.
