# Fill demo: spec (storyline A, "Third application this week")

GOAL:    a student who has retyped the same form three times tonight wants Fill installed before the next one.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    62 s x 30 = 1860 frames. Music bed 81 bpm (HeyGen catalog, looped with 1.5 s crossfades), beat = 22 frames.
LOOK:    ground #ededef flat; product window white, 24 px radius, shadow 0 24 60 rgba(0,0,0,.07);
         ink #111, muted #6b6b73, one accent #2f7df6 (the product's own Fill blue), only on what the product colours.
         Display Inter Tight 600, 68 px, tracking -2%, line-height 1.05; secondary Manrope 500, 30 px, #6b6b73.
         Medium: real product screenshots (captured at 2x from the live demo), never redrawn.
OBJECTS: the application form (Lumen Labs, then Orbit), Fill's answer card, the Change box, the Remember prompt,
         the done panel ("Not submitted"), a large black arrow cursor, the Fill mark from extension/icon.png.
LAYOUT:  product window x 80, y 80, 1140 x 920 (59% of the width); caption column x 1300, width 540, left-aligned.
MOTION:  camera moves 0.5 s, power3.inOut; enters power4.out 0.35 s; exits 0.25 s power2.in.
         Cursor travels 0.6 s power2.inOut, press scales 0.9 for 4 frames. Crossfades between screen states 0.2 s.
         One hero move per shot; captions land 6 frames after the camera stops and never move while read.
SHOTS:
  1  0-5 s    night: "11:40 PM" lands, three tab titles appear one per beat. Sound: bed enters.
  2  5-11     the empty Lumen Labs form; cursor in Full name, "Priya Raman" types letter by letter. "Again."
  3  11-19    camera pushes to Fill's card: "Priya Raman · Google account"; cut on the beat to the
              experience card guessing "1 · Resume, Drive". Caption: the guess is wrong.
  4  19-27    cursor clicks Change, "I'm a fresher" is in the box, clicks the arrow; the card previews "0".
  5  27-37    cursor clicks Fill; camera pulls back: Current role and Why join show "Updated"
              (suggestions, not filled). Cursor clicks Save to Profile; "Saved to Profile".
  6  37-45    next application (Orbit): the experience card already says "0 · Learned".
  7  45-55    cursor clicks Fill all; push to the done panel: "Not submitted · 11 filled · 5 to check · 2 need you".
  8  55-62    end card: the Fill mark, "Fill", "Forms that already know you.", the live URL.
BANNED:  dark void, glow, gradients, glass, three cards in a row, a title over a dimmed screenshot, text that moves
         while read, everything fading in at once, logo in a corner, tilted 3D UI, invented product screens.
QA:      t=2 (clock readable), 8 (typing mid-word), 14 (name card legible >= 26 px), 24 (Change box text),
         31 (Updated tags + prompt), 42 (Learned), 51 (done panel), 59 (end card).
