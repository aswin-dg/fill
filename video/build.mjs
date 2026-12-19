// Writes index.html and compositions/*.html for the Fill demo (see SPEC.md).
// Edit the scene table below and rerun: node build.mjs
import fs from 'node:fs';

const FONTS = `
@font-face{font-family:'Inter Tight';font-weight:600;src:url('assets/fonts/InterTight-600-latin.woff2') format('woff2')}
@font-face{font-family:'Inter Tight';font-weight:700;src:url('assets/fonts/InterTight-700-latin.woff2') format('woff2')}
@font-face{font-family:'Manrope';font-weight:500;src:url('assets/fonts/Manrope-500-latin.woff2') format('woff2')}
@font-face{font-family:'Manrope';font-weight:600;src:url('assets/fonts/Manrope-600-latin.woff2') format('woff2')}`;

const BASE = `${FONTS}
#root{position:absolute;inset:0;background:#ededef;font-family:'Manrope';color:#111;overflow:hidden}
.win{position:absolute;left:80px;top:80px;width:1140px;height:920px;border-radius:24px;background:#fff;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,.04),0 24px 60px rgba(0,0,0,.07)}
.cam{position:absolute;left:0;top:0;width:1280px;height:1400px;transform-origin:0 0}
.cam img{position:absolute;left:0;top:0;width:1280px}
.cur{position:absolute;left:0;top:0;width:30px;height:36px;transform-origin:0 0}
.cap{position:absolute;left:1300px;width:540px;top:420px;opacity:0}
.cap h2{font-family:'Inter Tight';font-weight:600;font-size:68px;line-height:1.05;letter-spacing:-0.02em;margin:0}
.cap p{font-family:'Manrope';font-weight:500;font-size:30px;line-height:1.35;color:#6b6b73;margin:22px 0 0}`;

const CURSOR = `<svg viewBox="0 0 30 36"><path d="M2 2 L2 29 L9 22.5 L14 33.5 L19 31.3 L14.2 20.6 L24 20.6 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;

// Camera: put image point (cx, cy) at the window centre at scale s.
const camTo = (id, t, cx, cy, s, d = 0.5) =>
  `tl.to("#${id}-cam",{x:${570 - cx * s},y:${460 - cy * s},scale:${s},duration:${d},ease:"power3.inOut"},${t});`;
const camSet = (id, cx, cy, s) => `tl.set("#${id}-cam",{x:${570 - cx * s},y:${460 - cy * s},scale:${s}},0);`;
const show = (id, i, t) => `tl.to("#${id}-i${i}",{opacity:1,duration:0.2,ease:"none"},${t});`;
const move = (id, t, x, y) => `tl.to("#${id}-cur",{x:${x},y:${y},duration:0.6,ease:"power2.inOut"},${t});`;
const click = (id, t) => `tl.to("#${id}-cur",{scale:0.86,duration:0.07,yoyo:true,repeat:1,ease:"power1.inOut"},${t});`;
const cap = (id, i, t, out) =>
  `tl.fromTo("#${id}-c${i}",{opacity:0,y:18},{opacity:1,y:0,duration:0.35,ease:"power4.out"},${t});` +
  `tl.to("#${id}-c${i}",{opacity:0,duration:0.25,ease:"power2.in"},${out});`;

function productScene({ id, dur, shots, cursor, caps, steps }) {
  const imgs = shots.map((s, i) => `<img id="${id}-i${i}" src="assets/shots/${s}.png" style="opacity:${i ? 0 : 1}" alt="">`).join('');
  const cur = cursor ? `<div id="${id}-cur" class="cur">${CURSOR}</div>` : '';
  const capsHtml = caps.map((c, i) => `<div id="${id}-c${i}" class="cap"><h2>${c[0]}</h2>${c[1] ? `<p>${c[1]}</p>` : ''}</div>`).join('');
  return { id, dur, html: `<div class="win"><div id="${id}-cam" class="cam">${imgs}${cur}</div></div>${capsHtml}`, js: steps.join('\n'), css: '' };
}

const scenes = [
  {
    id: 'night', dur: 5,
    css: `#night-time{position:absolute;left:160px;top:250px;font-family:'Inter Tight';font-weight:700;font-size:220px;letter-spacing:-0.04em;line-height:1;opacity:0}
#night-time span{color:#6b6b73;font-size:110px;letter-spacing:-0.02em}
.tab{position:absolute;top:600px;height:72px;width:440px;background:#fff;border-radius:16px;font-size:28px;font-weight:600;line-height:72px;padding:0 28px;opacity:0;box-shadow:0 12px 30px rgba(0,0,0,.06)}
.tab i{display:inline-block;width:14px;height:14px;border-radius:4px;background:#6b6b73;margin-right:16px;vertical-align:1px}
#night-sub{position:absolute;left:160px;top:740px;font-size:36px;font-weight:500;color:#6b6b73;opacity:0}`,
    html: `<div id="night-time">11:40 <span>PM</span></div>
<div id="night-t0" class="tab" style="left:160px"><i></i>Apply · Lumen Labs</div>
<div id="night-t1" class="tab" style="left:630px"><i></i>Apply · Orbit</div>
<div id="night-t2" class="tab" style="left:1100px"><i></i>Apply · Halcyon</div>
<div id="night-sub">Three applications. Same questions.</div>`,
    js: `tl.fromTo("#night-time",{opacity:0,y:24},{opacity:1,y:0,duration:0.4,ease:"power4.out"},0.3);
["#night-t0","#night-t1","#night-t2"].forEach((s,i)=>tl.fromTo(s,{opacity:0,y:20},{opacity:1,y:0,duration:0.35,ease:"power4.out"},1.5+i*0.74));
tl.fromTo("#night-sub",{opacity:0},{opacity:1,duration:0.35,ease:"power2.out"},3.6);
tl.to(["#night-time","#night-t0","#night-t1","#night-t2","#night-sub"],{opacity:0,duration:0.25,ease:"power2.in"},4.7);`,
  },
  (() => {
    const id = 'retype', name = 'Priya Raman';
    const s = productScene({
      id, dur: 6, shots: ['03-form'], cursor: true,
      caps: [['Name. Email. College.', 'You have typed these twice tonight already.']],
      steps: [camSet(id, 640, 460, 1.3), `tl.set("#${id}-cur",{x:900,y:760},0);`, move(id, 0.4, 420, 372), click(id, 1.0), camTo(id, 1.0, 480, 420, 1.6, 0.6),
        ...name.split('').map((_, i) => `tl.set("#${id}-k${i}",{opacity:1},${1.4 + i * 0.09});`), cap(id, 0, 0.6, 5.75)],
    });
    s.html = s.html.replace('</div></div>', `<div id="${id}-typed" style="position:absolute;left:333px;top:359px;font:500 14px/20px Manrope;color:#111">${name.split('').map((c, i) => `<span id="${id}-k${i}" style="opacity:0">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div></div></div>`);
    return s;
  })(),
  productScene({
    id: 'card', dur: 8, shots: ['04-card-name', '05-card-exp'], cursor: false,
    caps: [['Fill already has the answer.', 'And says where it came from.'], ['Some answers are guesses.', 'Amber means check it. This one says 1 year.']],
    steps: [camSet('card', 491, 470, 2.2), cap('card', 0, 0.4, 3.6), camTo('card', 3.8, 491, 746, 2.2), show('card', 1, 3.9), cap('card', 1, 4.5, 7.75)],
  }),
  productScene({
    id: 'change', dur: 8, shots: ['05-card-exp', '06-change', '07-preview'], cursor: true,
    caps: [['Correct it in plain words.', '“I’m a fresher.”'], ['The answer is rewritten.', 'Nothing is filled until you say so.']],
    steps: [camSet('change', 491, 765, 2.2), `tl.set("#change-cur",{x:700,y:900},0);`, move('change', 0.3, 538, 772), click('change', 1.0), show('change', 1, 1.1), cap('change', 0, 1.3, 3.9),
      move('change', 3.0, 620, 772), click('change', 3.6), show('change', 2, 3.7), cap('change', 1, 4.2, 7.75)],
  }),
  productScene({
    id: 'spread', dur: 10, shots: ['07-preview', '08-spread', '09-saved'], cursor: true,
    caps: [['One note fixes the rest.', 'Current role and Why join update as suggestions. They are not filled.'], ['Save it once.', 'It goes to your Profile, not just this form.']],
    steps: [camSet('spread', 491, 765, 2.2), `tl.set("#spread-cur",{x:620,y:772},0);`, move('spread', 0.1, 614, 772), click('spread', 0.7), show('spread', 1, 0.8), camTo('spread', 1.0, 640, 740, 1.25, 0.7),
      cap('spread', 0, 1.9, 5.4), move('spread', 5.0, 391, 757), click('spread', 5.8), show('spread', 2, 5.9), cap('spread', 1, 6.3, 9.75)],
  }),
  productScene({
    id: 'learned', dur: 8, shots: ['10-orbit', '11-learned'], cursor: false,
    caps: [['Next form. Orbit.', 'Different company, different labels.'], ['It already knows.', '0 years, learned from your note.']],
    steps: [camSet('learned', 640, 560, 1.15), cap('learned', 0, 0.4, 2.3), show('learned', 1, 2.4), camTo('learned', 2.4, 491, 746, 2.2, 0.6), cap('learned', 1, 3.3, 7.75)],
  }),
  productScene({
    id: 'done', dur: 10, shots: ['11-learned', '12-done'], cursor: true,
    caps: [['Fill all.', 'Every answer it is sure of. The rest wait for you.'], ['Fill never submits.', 'You check. You press Submit.']],
    steps: [camSet('done', 900, 930, 1.25), `tl.set("#done-cur",{x:700,y:820},0);`, move('done', 0.3, 1152, 1222), click('done', 1.0), show('done', 1, 1.1), camTo('done', 1.4, 700, 760, 1.0, 0.7),
      cap('done', 0, 2.0, 4.4), camTo('done', 4.5, 1025, 1145, 2.0, 0.6), cap('done', 1, 5.2, 9.75)],
  }),
  {
    id: 'end', dur: 7,
    css: `#end-lock{position:absolute;left:0;right:0;top:330px;display:flex;justify-content:center;align-items:center;gap:36px}
#end-mark{width:168px;height:168px;border-radius:40px;opacity:0}
#end-word{font-family:'Inter Tight';font-weight:700;font-size:170px;letter-spacing:-0.04em;line-height:1;clip-path:inset(0 100% 0 0)}
#end-line{position:absolute;left:0;right:0;top:580px;text-align:center;font-family:'Inter Tight';font-weight:600;font-size:56px;letter-spacing:-0.02em;opacity:0}
#end-url{position:absolute;left:0;right:0;top:680px;text-align:center;font-size:32px;font-weight:500;color:#6b6b73;opacity:0}
#end-url b{color:#2f7df6;font-weight:600}`,
    html: `<div id="end-lock"><img id="end-mark" src="assets/fill-mark.png" alt=""><div id="end-word">Fill</div></div>
<div id="end-line">Forms that already know you.</div>
<div id="end-url">Try it at <b>fill.aswinxenon-29.workers.dev</b></div>`,
    js: `tl.fromTo("#end-mark",{opacity:0,scale:0.8},{opacity:1,scale:1,duration:0.45,ease:"power4.out"},0.4);
tl.to("#end-word",{clipPath:"inset(0 0% 0 0)",duration:0.5,ease:"power3.out"},0.9);
tl.fromTo("#end-line",{opacity:0,y:16},{opacity:1,y:0,duration:0.35,ease:"power4.out"},1.7);
tl.fromTo("#end-url",{opacity:0},{opacity:1,duration:0.35,ease:"power2.out"},2.3);`,
  },
];

fs.mkdirSync('compositions', { recursive: true });
let t = 0;
const hosts = [];
for (const s of scenes) {
  fs.writeFileSync(`compositions/${s.id}.html`, `<template>
<style>${BASE}
${s.css || ''}</style>
<div id="root" data-composition-id="${s.id}" data-width="1920" data-height="1080">
${s.html}
</div>
<script>
const tl = gsap.timeline({ paused: true });
${s.js}
tl.set({}, {}, ${s.dur});
window.__timelines["${s.id}"] = tl;
</script>
</template>
`);
  hosts.push(`<div id="${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${t}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`);
  s.start = t; t += s.dur;
}
const at = Object.fromEntries(scenes.map((s) => [s.id, s.start]));
// Sound effects: [file, start (s, film time), volume]; each lands one frame after its picture.
const fx = [
  ['typing', at.retype + 1.4, 0.5],
  ['click', at.retype + 1.03, 1], ['click', at.change + 1.03, 1], ['click-soft', at.change + 3.63, 1],
  ['click', at.spread + 0.73, 1], ['pop', at.spread + 1.0, 0.6], ['click-soft', at.spread + 5.83, 1],
  ['whoosh-short', at.learned, 0.5], ['click', at.done + 1.03, 1], ['whoosh', at.end, 0.5],
];
const audio = fx.map(([f, s, v], i) => `<audio id="fx${i}" class="clip" src="assets/sfx/${f}.mp3" data-start="${s.toFixed(2)}" data-duration="${f === 'typing' ? 1.1 : 0.7}" data-track-index="${3 + (i % 2)}" data-volume="${v}"></audio>`).join('\n      ');
fs.writeFileSync('index.html', `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #ededef; }
      #root { position: relative; width: 1920px; height: 1080px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${t}" data-width="1920" data-height="1080">
      ${hosts.join('\n      ')}
      <audio id="bed" class="clip" src="assets/bgm/bed.mp3" data-start="0" data-duration="${t}" data-track-index="2" data-volume="0.55" data-fade-out="2"></audio>
      ${audio}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log('scenes', scenes.map((s) => `${s.id}@${s.start}`).join(' '), 'total', t);
