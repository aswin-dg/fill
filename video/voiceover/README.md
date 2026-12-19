# Voiceover (generated, ready for the edit)

Lines for the 62 s one-form story in `video/STORY.md`. Every line is already trimmed (the first syllable
is at 0 s) and levelled to -16 LUFS, peak -3 dBTP, 48 kHz mono WAV.

| Use | Path |
|---|---|
| **Voice (main)** | `hf_alpha/V1.wav` … `V10.wav`, Indian English, female |
| Voice (alternate) | `af_heart/V1.wav` … `V10.wav`, neutral US, female |
| Whole track, lines already placed | `fill-vo-hf_alpha-62s.wav` (alternate: `fill-vo-af_heart-62s.wav`) |
| Cue times, machine-readable | `vo-cues.json` |

## Cues (main voice)

| # | In (s) | Out (s) | Line | Picture under it |
|---|---|---|---|---|
| V1 | 0.6 | 3.64 | Third application tonight. Same questions. Again. | C1 her tired face |
| V2 | 4.4 | 8.16 | Fill already knows your answers, and shows where each one came from. | Fill toast, then Email card source |
| V3 | 12.6 | 14.38 | Amber means: check this one. | Amber Years of experience card |
| V4 | 17.6 | 18.84 | Wrong? Just say it. | Change box opens, typing starts |
| V5 | 24.6 | 30.27 | One note fixes the related answers too. As suggestions. Nothing gets filled behind your back. | Three Updated fields |
| V6 | 31.6 | 34.27 | Save it once. The next form already knows. | Save to Profile |
| V7 | 37.0 | 38.92 | Fill all. It never submits. | Fill all, then Not submitted |
| V8 | 43.0 | 46.47 | Your resume is already in Drive. Look, then upload. | Found card, preview, Upload |
| V9 | 50.6 | 52.35 | You check. You press Submit. | Confirm tick, Submit press |
| V10 | 58.6 | 60.57 | Fill. Forms that already know you. | End card |

## For the edit (Astra)

- Cut the picture to these cues. If a beat lands later on screen, move the line's in-point and keep
  about 0.4 s between lines. Don't stretch the audio.
- Start each line 80–120 ms after the UI click it talks about, never on the click itself.
- Duck the music 6 dB under every line (attack 120 ms, release 400 ms). Final mix at -14 LUFS.
- V1 is 3.0 s. It runs 0.2 s past C1, but it still ends before V2.

## How it was made

Kokoro-82M via `npx hyperframes@0.10.49 tts --voice hf_alpha --lang en-us` (local and free; V1 at
speed 1.15, all others at 1.0). Then ffmpeg: silence trim, 80 Hz high-pass, loudnorm. A Whisper
check found every word in place. HeyGen voices need a paid HyperFrames plan, and there is no
ElevenLabs key on this machine. To swap in an ElevenLabs take later, record with `ELEVENLABS.md`,
keep the same file names and rerun the trim and level step.
