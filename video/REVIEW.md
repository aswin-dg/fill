# Fill • Third application tonight

The 72-second edit uses the web prototype in this repository. Chrome runs in an isolated context with the bundled fonts, local scripts and no external requests. The app supplies the answers, transitions, timings and labels. The editor crops the browser output and adds camera movement, the arrow, typography and sound. Static moments hold a frame from the same performance.

## Picture checks

| Time | Observation |
|---|---|
| 00:02 | Priya at her desk with the 11:40 PM location caption. |
| 00:14 | Full name card shows Priya Raman and Google account. |
| 00:23.4 and 00:26.4 | Input changes character by character. The app runs its rewrite animation. |
| 00:29.5 | Experience reads zero. Current role and Why join have Updated badges and empty fields. |
| 00:44 | The Orbit experience card reads zero with Learned as its source. |
| 00:49.5 | The browser shows the staggered Fill all animation. |
| 00:51 | Not submitted, 11 filled, 5 to check and 2 need you are visible. |
| 00:55.8 | The cursor lands on Submit application. This is a staged click on the local prototype. No external submission was tested. |
| 01:08 | Fill. Forms that already know you. The demo URL is visible. |

The initial close-ups at 31.9 and 35 seconds put the rightmost badge against the edge. The final framing moves both targets inward. Checks are sampled frames. The live extension, account integrations and YouTube playback were outside this verification.

## Audio and reproduction

The mix includes the supplied bed, effects and camera ambience. I could not listen to it. Check the key clicks and room tone by ear when adding the owner's voice. The nine windows in [the cue sheet](renders/vo-cues.md) already have music ducking. Measure the final mix again after recording.

Run from video/ with Chrome, FFmpeg, Python, Playwright, OpenCV, NumPy, Pillow, fontTools and Brotli installed. The local environment was ~/.venvs/main. The browser frame cache and temporary picture are regenerated locally.

```sh
python browser_take.py
python film.py
python mix.py
```

Edit the timing and window crops in film.py before recapturing. The master is [fill-demo-no-vo.mp4](renders/fill-demo-no-vo.mp4).
