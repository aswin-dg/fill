# Fill • full browser cut

This 68-second edit uses complete 1280 × 720 browser viewports recorded at 1.5× in isolated Chrome. The cursor follows measured control positions in the running app. The recording steps the page timers and CSS animations during actions and holds frames between interactions. File selection is automated, so the OS file picker is offscreen.

## Sources and limits

Chrome generated four fictional sample text PDFs. The document page uses local PDF.js extraction and displays only the last four characters of an ID. The sample scholarship, onboarding and event forms draw directly from these files. The Lumen Labs and Orbit job sequence uses the existing prototype profile and learned fact. Its Submit click is staged locally. No live submission, production extension import, scanned-document OCR or general coverage of Indian document layouts has been verified.

## Reproduce

From video/ with Chrome, FFmpeg, Python, Playwright, OpenCV, NumPy, Pillow, fontTools and Brotli installed, run the following. The original environment was ~/.venvs/main. The full_take script starts its own local server and writes disposable frames under renders/full/.

```sh
python full_take.py
python film.py
python mix.py
```

The new take replaces the previous crop-based browser_take workflow. See [voice cues](renders/vo-cues.md) for the new document line V1b and revised in/out points. Music ducking is baked in. I could not listen to the audio. Check the mix by ear when adding the owner's recording and remeasure loudness afterward.

## Encoded frame review

Checked the 11:40 PM opener at 1.7 s, scholarship at 9 s, onboarding at 11.5 s, event at 13.7 s, name card at 16 s, correction at 24.7 s, Updated at 29 s, the expanded draft at 32 s, Learned at 39.6 s, Not submitted at 48 s, Submit at 52.3 s and the end card at 66 s. The full viewport keeps controls in context. Small source labels are best viewed at 1080p. The measurement was −15.8 LUFS integrated with a −1.9 dB true peak. The master has 2,040 frames at 30 fps.
