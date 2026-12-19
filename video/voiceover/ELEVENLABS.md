# ElevenLabs voiceover: Fill demo

The voice is recorded last, after the picture is locked. Use the exact in-points from Astra's
`video/renders/vo-cues.md` for the final cut. The times below are the targets for the new
60-second chapter cut (see `video/ASTRA_PROMPT_V2.md`).

## Voice

**Pick one voice and use it for every line.**

Option A: a voice from the Voice Library.
- Filters: Language **English**, Accent **Indian**, Gender **Female**, Age **Young**, Use case
  **Conversational** or **Narrative & Story**.
- Shortlist three voices. Test each with V4 and V5. Keep the one that sounds like a person talking to a
  friend, not an announcer.

Option B: Voice Design (if no Library voice fits). Prompt:

> A warm young Indian woman in her early twenties, a final-year engineering student from Bengaluru.
> She speaks English with a light South Indian accent, calm and conversational, close to the
> microphone, late at night, with a slight smile in her voice. Not a radio or advert voice.

## Model and settings

| Setting | Value |
|---|---|
| Model | **Eleven Multilingual v2**: most consistent across separate lines. Use Eleven v3 only if v2 sounds flat; v3 is more expressive but varies more between takes. |
| Stability | 50% (go to 55–60% if takes drift in pitch) |
| Similarity | 75% |
| Style exaggeration | 15% (0% on v3) |
| Speaker boost | On |
| Speed | 0.95 |
| Output | WAV 48 kHz if your plan has it, else MP3 44.1 kHz 192 kbps |

## How to record

1. Generate **each line on its own**, with 3 takes per line. Keep the best take.
2. Name the files `V1.wav` … `V9.wav` and save them in `video/voiceover/`.
3. Paste the text exactly as written below. The commas and full stops set the pauses. On v2, add
   `<break time="0.3s" />` only where the line marks one.
4. If a word is wrong:
   - "Fill" must sound short, like *fill a glass*.
   - If "fresher" comes out as "fresh-er", write it "freshuh" for that take only.
5. Trim the silence at the start of each file to under 50 ms. The in-point is the first syllable.

## Script

Target length: 60 s film, about 30 s of voice. Each line lands on the beat in the third column.

| # | Line (paste exactly) | Lands on | Target in | Max length |
|---|---|---|---|---|
| V1 | Third application tonight. Same questions. Again. | Priya's tired face (C1) | 0.6 s | 2.8 s |
| V2 | Fill already knows your answers, <break time="0.2s" /> and shows where each one came from. | First answer card, source line | 4.6 s | 4.8 s |
| V3 | Amber means: check this one. | Amber "Years of experience" card | 11.4 s | 2.2 s |
| V4 | Wrong? Just say it. | Change box opens, typing starts | 18.2 s | 1.8 s |
| V5 | One note fixes the related answers too. As suggestions. <break time="0.3s" /> Nothing gets filled behind your back. | Pull-back to three "Updated" fields | 26.0 s | 6.0 s |
| V6 | Save it once. | Cursor on "Save to Profile" | 34.0 s | 1.2 s |
| V7 | Next form, different company. Fill already knows. | "Learned" on the Orbit form | 39.0 s | 3.4 s |
| V8 | Fill all. It never submits. <break time="0.3s" /> You check. You press Submit. | Fill all → "Not submitted" → her click | 46.0 s | 4.8 s |
| V9 | Fill. Forms that already know you. | End card | 56.4 s | 2.6 s |

Optional, only if the documents chapter stays in the cut:

| V2b | Or drop in your résumé. Fill reads it right here, in this tab. | Documents panel | after V2 | 3.4 s |

## Mix (done in the edit)

- Voice: high-pass at 80 Hz, light de-ess, peak −3 dBFS. Final film at −14 LUFS integrated for
  YouTube.
- Duck the music 6 dB under every line, with a 120 ms attack and a 400 ms release.
- Leave about 0.4 s of breath before each line. Never start a line on a UI sound effect; nudge it
  80–120 ms after the click.
