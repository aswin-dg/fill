# Fill demo video: production plan

For: the hackathon submission (track "Rethink the Everyday"), uploaded to YouTube.
Made by: Astra 6.3 (video), Google Flow (Veo video, Nano Banana images, characters), ElevenLabs (voiceover, optional avatar).
Storyline: **A, "Third application this week"** (picked by the owner; see `STORYLINES.md`).

Length 65–75 s · 16:9 1920×1080 · 30 fps · voiceover plus a music bed and UI sounds · English.

## 1. The one rule

**Fill's UI is never generated.** Every frame that shows the product comes from the live demo
(https://fill.aswinxenon-29.workers.dev): the screenshots already captured in `assets/shots/`
or a fresh screen recording (section 6). Use AI video only for the human world around it: Priya, her room,
her laptop, the clock. If a generated shot shows a screen, the screen is a blank glow or out of focus, and
the real UI is composited onto it afterwards.

## 2. Story

Priya, a final-year student in Bengaluru, is filling her third job application of the night. She retypes
the same things and the form guesses her experience wrong. Fill shows every answer and where it came from.
One plain note ("I'm a fresher") fixes the related answers as suggestions, never filling them. Fill learns
it, and on the next form it already knows. She checks, and she presses Submit herself.

What the viewer should feel at the end: *I want this before my next application.*

## 3. Shot list

| # | Time | Source | Picture | Motion | Voiceover | Sound |
|---|---|---|---|---|---|---|
| 1 | 0–4 s | Flow video | Close-up: Priya's face lit by a laptop, a dark room at 11:40 pm, a wall clock soft in the background | slow push-in, 4 s | — | room tone, bed enters |
| 2 | 4–8 | Flow video + composite | Over her shoulder: three browser tabs, Apply · Lumen Labs / Orbit / Halcyon; the screen is out of focus | slight handheld drift | "Third application tonight. Same questions. Again." | keys |
| 3 | 8–12 | Real UI (03-form) | Empty Lumen Labs form; cursor types "Priya Raman" into Full name | 1.3× → 1.6× push to the field | — | typing |
| 4 | 12–19 | Real UI (04, 05) | Fill's card: "Priya Raman · Google account · Fill"; cut to the experience card guessing "1", tinted amber | 2.2× punch-in, cut on the beat | "Fill already has your answers, and tells you where each one came from. Amber means: check this one." | soft tick |
| 5 | 19–27 | Real UI (05, 06, 07) | Cursor clicks Change and types "I'm a fresher"; the card rewrites to "0" | hold on the card; cursor 0.6 s moves | "Wrong? Just say it. I'm a fresher." | click, keys |
| 6 | 27–34 | Real UI (08) | Fill pressed; camera pulls back: Current role and Why join show "Updated" | pull back 2.2× → 1.25× over 0.7 s | "One note fixes the related answers too, as suggestions. Nothing is filled behind your back." | click, pop |
| 7 | 34–38 | Real UI (08, 09) | Cursor clicks Save to Profile; "Saved to Profile" | hold | "Save it once." | click |
| 8 | 38–41 | Flow video | Priya leans back, a small smile, opens the next tab | static, 3 s | — | whoosh |
| 9 | 41–47 | Real UI (10, 11) | Orbit form, different labels; the experience card already says "0 · Learned" | 1.15× → 2.2× push | "Next form, different company. Fill already knows." | soft tick |
| 10 | 47–56 | Real UI (11, 12) | Cursor clicks Fill all; the form fills; the done panel reads "Not submitted · 11 filled · 5 to check · 2 need you" | pull back, then push to the panel | "Fill all. It never submits. You check, and you press Submit." | click |
| 11 | 56–61 | Flow video | Her finger on the trackpad clicks Submit; the laptop lid lowers, the room goes dark | static macro | — | one soft click, music lifts |
| 12 | 61–70 | Motion graphic | End card on grey #ededef: Fill mark (`assets/fill-mark.png`) + "Fill", "Forms that already know you.", the URL | mark scales 0.8 → 1, wordmark wipes in | "Fill. Forms that already know you." | music resolves |

## 4. Images and video (Flow)

**Character first.** `flow_create_character` portraits can't be used as ingredients, so make one reference still of Priya in her room (`flow/prompts.md` R0) and pass its media id to every other still and clip. Her look: *Priya, 22, South Indian woman, final-year engineering
student, shoulder-length black hair tied loosely, round glasses, oversized grey hoodie, tired but focused.*
Use the same character id in every shot. Before generating anything, make one Nano Banana still per Flow
shot (shots 1, 2, 8, 11) as the keyframe, and check it for face, hoodie and room continuity.

**Room:** a small hostel or rented room in Bengaluru at night; a desk lamp off; the light comes from the
laptop screen (cool white) and a warm string light behind her. Muted palette with no neon and no blue cast.

Video prompts (Veo, 16:9, 4–8 s):

1. "Close-up of Priya at her desk at night, face lit softly by a laptop screen, tired eyes, a wall clock
   blurred behind her reading 11:40, slow camera push-in, shallow depth of field, natural film look,
   no text on screen."
2. "Over-the-shoulder shot of Priya typing on a laptop at night; the screen is out of focus and glowing;
   slight handheld drift; warm string light in the background."
8. "Priya leans back from the laptop, exhales, small relieved smile, then reaches to open a new browser tab,
   static camera, same room."
11. "Macro shot of a finger tapping a laptop trackpad once, then the laptop lid slowly closing and the room
    dimming, static camera."

Flow rules: get the credit quote first (`dry_run: true`), draft at 360p / 4 s, upscale only the takes that
pass, and hide or crop the Flow watermark (`ugc-reel-flow` skill covers this).

## 5. Voice (ElevenLabs)

- **Voice:** a warm, young Indian-English voice, conversational and unhurried, female or neutral. Not an
  announcer.
- **Settings to start from:** stability 0.45, similarity 0.8, style 0.2; speed 0.95.
- **Script:** the Voiceover column in section 3, about 85 words, about 35 s of speech, which leaves room to
  breathe.
- **Avatar:** optional. It would only fit as a 3–4 s opener and would break the "one night" feel, so the plan
  leaves it out.
- **Export:** one line per file (WAV 48 kHz), so each line can be placed on its own shot.

## 6. Motion on the product screens

- Use the captured stills in `assets/shots/` (2× resolution, 2560 px wide), or record the real flow as video:
  `node capture.mjs` drives the live demo, and the same script can screencast it with CDP `Page.startScreencast`.
- **Camera on UI:** pushes and pulls of 0.5–0.7 s, ease in-out, and no tilted 3D. Text stays at least 26 px
  at 1080p.
- **Cursor:** a large black arrow, about 5% of the frame height, that presses with scale 0.9 on each click.
- **Product window:** white, 24 px radius, on the #ededef ground.
- **Type:** captions, if any, in Inter Tight 600 (`assets/fonts/`).
- **Colour:** one accent, #2f7df6 (Fill blue), used only where the product itself uses it.
- **Transitions:** go from the world into the UI through the laptop screen (shot 2 → 3), and back out through
  the trackpad click (shot 10 → 11).
- **Rough cut:** a HyperFrames version of the UI shots already builds from `build.mjs` (`node build.mjs`,
  then `npx hyperframes preview`). It is a usable fallback if Flow shots fall through.

## 7. Sound

- **Music bed:** `assets/bgm/bed.mp3` (HeyGen catalog, quiet lo-fi piano, 81 bpm, looped to 64 s). It sits at
  -20 dB under the voice, lifts at shot 11 and resolves on the end card.
- **SFX:** in `assets/sfx/`. Clicks only on real cursor clicks, typing on typing, one pop on "Updated", one
  whoosh into shot 8.
- **Mix:** -14 LUFS, true peak -1 dBTP or lower.

## 8. Tools and skills

| Job | Tool or skill |
|---|---|
| Character, stills, video clips, scene assembly | Google Flow MCP: `flow_create_character`, `flow_generate_image`, `flow_generate_video`, `flow_create_scene`, `flow_export_scene` |
| Consistent character, watermark handling, ad-style edit | `ugc-reel-flow` skill |
| Launch film structure and pacing | `product-launch-video`, `hyperframes` (`references/types/launch.md`) |
| Real UI shots, end card, compositing | `hyperframes` (this folder), `capture.mjs` |
| Voiceover | ElevenLabs (owner's account) |
| Music and SFX | `media-use` (HeyGen catalog, bundled SFX) |
| Final edit | Astra 6.3, or ffmpeg |
| Upload | YouTube (owner), unlisted is fine; paste the youtu.be link into the form |

## 9. Order of work

1. Create Priya in Flow, then the four keyframe stills. The owner approves the look.
2. Generate the four Flow clips as drafts, then upscale the keepers.
3. Record the voice lines in ElevenLabs.
4. Render the UI shots (stills plus camera, or a screen recording).
5. Edit in Astra 6.3 to the shot list: voice first, then music, then SFX.
6. Review against the QA frames: 2 s (clock), 14 s (card legible), 30 s ("Updated" visible), 45 s ("Learned"),
   54 s ("Not submitted"), 65 s (end card).
7. Export the MP4 and upload it to YouTube.
