# Flow prompts and log

Project: (create "Fill demo" in Flow). Character method: one reference still of Priya in her room, then its media id is
the ingredient for every other still and clip. `flow_create_character` portraits cannot be used as ingredients.

## R0. Reference still (Nano Banana, 16:9, count 2): pick one

Photorealistic 16:9 film still. Priya, a 22-year-old South Indian woman, final-year engineering student, warm medium-brown
skin, shoulder-length black hair tied loosely at the nape, thin round black glasses, small gold stud earrings, an oversized
heather-grey hoodie. She sits at a small wooden desk in a rented room in Bengaluru at night, an open silver laptop in front of her
(screen facing her, its glow lighting her face in cool white), a steel water bottle and a spiral notebook on the desk, a warm
string of fairy lights on the pale wall behind her, a round wall clock reading 11:40 slightly out of focus.
Medium shot, camera at eye level slightly to her left, her face and hands in the upper-centre 80% of the frame,
the bottom 15% and the right edge free of important detail. Natural film look, soft shadows, muted colours, no neon, no blue cast,
no text, no logos on the laptop.

## K1. Shot 1 keyframe (ref R0)

The exact woman in the reference image, in the exact same room (wooden desk, silver laptop, fairy lights, wall clock).
Close-up of her face lit by the laptop screen, tired but focused eyes, the wall clock reading 11:40 blurred behind her.
Shallow depth of field, same lighting, no text.

## K2. Shot 2 keyframe (ref R0)

The exact woman and room of the reference image. Over-the-shoulder shot from behind her right shoulder: her hands on the laptop
keyboard, the laptop screen glowing but fully out of focus (no readable UI), fairy lights in the background. Same lighting, no text.

## K8. Shot 8 keyframe (ref R0)

The exact woman and room of the reference image. She leans back in her chair, exhales, a small relieved smile, both hands
resting loosely on the desk edge, no pointing, no raised fingers. Medium shot, same lighting, no text.

## K11. Shot 11 keyframe (ref R0)

The exact room of the reference image. Macro shot of a laptop trackpad and the edge of the keyboard, one fingertip resting on the
trackpad, the screen glow reflected on the metal, fairy lights as soft bokeh. No face, same lighting, no text.

## Video (after the stills are approved)

Model: Veo 3.1 Fast, reference-to-video, landscape (check `flow_list_models` for the 16:9 r2v key), 8 s, 720p, then free
1080p upscale on keepers only. No speech in these clips (the voice is ElevenLabs); ask for "quiet room tone, no dialogue, no music".

## Log

| id | prompt | media id | verdict |
|---|---|---|---|
| R0-a | R0 | aadb637a-b578-4960-bd34-ba2e01c6489a | strong: wide room, clock + lights visible, empty right third; sparkle watermark bottom-right |
| R0-b | R0 | e12f2564-7c48-4ce8-a21b-7d037970548c | good: tighter, wall clock at top right, more cluttered desk |
| K1-face | K1 (ref R0-a) | 2084b0c7-04fc-4e94-a595-5bc5960de6ac | keep: same face, glasses, hoodie; clock + lights behind |
| K2-shoulder | K2 (ref R0-a) | af9f239f-5a59-468b-8d38-c33d69e94388 | keep: over the left shoulder (asked right); screen is a blurred page, composite real UI over it |
| K8-leanback | K8 (ref R0-a) | 5e3fc589-5577-4866-bd11-eab9a2505046 | keep: small smile, hands on keys (not leaning back); hands clean |
| K11-trackpad | K11 (ref R0-a) | c86a14db-3c01-4860-82da-9ea83cdf64f6 | keep: index finger on trackpad, thumb natural, fairy-light bokeh |

Video plan: animate each keyframe as a start frame with Veo 3.1 Lite `veo_3_1_i2v_s_lite_6s` (6 s, 720p, 5 credits each), then free 1080p upscale on keepers.

## Clips (Veo 3.1 Lite i2v, 16:9, 8 s delivered, 10 credits each)

| clip | from | media id | verdict |
|---|---|---|---|
| C1-face | K1 | fee1b393-eece-440c-a453-1fbf6ca7101b | keep: slow push to her face, blinks, no drift; 1080p upscaled |
| C2-shoulder | K2 | ee906bc8-979c-4d86-968a-b09e76436171 | keep: steady typing, screen blurred white (composite UI); 1080p upscaled |
| C8-leanback | K8 | b146b8c8-2b19-404c-82a0-6c8c72969db2 | keep: stops typing, leans back, real smile; hands clean; 1080p upscaled |
| C11-trackpad | K11 | d83b84fa…, 5029df1a… | failed twice: PUBLIC_ERROR_AUDIO_FILTERED (hands-only image; no sound words did not help) |
| C11-lid | K11b-trackpad (90d5b8ac-7c4a-4a96-807c-e0678a24387a, her in profile, hand on trackpad) | a909d82e-cb92-4134-b823-b21e2c50ff47 | keep: taps, smiles, closes the lid; hands clean; prompt had no sound words; 1080p upscaled |

Veo watermark: small "Veo" at the bottom right; crop or scale 1.05 in the edit.
