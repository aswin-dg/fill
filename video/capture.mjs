// Walks the real prototype on the local server and saves a screenshot per story beat.
// Needs Chrome on --remote-debugging-port=9227 and the app served on 127.0.0.1:8742.
import fs from 'node:fs';
const base = 'http://127.0.0.1:8742/';
const out = new URL('./assets/shots/', import.meta.url).pathname;
fs.mkdirSync(out, { recursive: true });

const target = (await (await fetch('http://127.0.0.1:9227/json/list')).json()).find((t) => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map(); let id = 0;
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (!m.id) return; const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); };
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
const cdp = (method, params = {}) => new Promise((resolve, reject) => { pending.set(++id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
async function run(expression) { const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function wait(expr) { const until = Date.now() + 8000; while (Date.now() < until) { if (await run(expr)) return; await sleep(50); } throw new Error('Timed out: ' + expr); }
async function page(path, sel) { const epoch = await run('performance.timeOrigin'); await cdp('Page.navigate', { url: base + path }); await wait(`performance.timeOrigin !== ${epoch} && !!document.querySelector(${JSON.stringify(sel)})`); await sleep(600); }
async function clickText(label, scope = 'body') { const el = `[...document.querySelector(${JSON.stringify(scope)}).querySelectorAll('button, a')].find(el => el.textContent.trim() === ${JSON.stringify(label)} && el.getClientRects().length)`; await wait(`!!(${el})`); await run(`(${el}).click()`); }
async function pointerClick(sel) { const q = `document.querySelector(${JSON.stringify(sel)})`; await run(`${q}.scrollIntoView({block:'center'})`); const [x, y] = await run(`(() => { const r = ${q}.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })()`); await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); }
async function shot(name, clipSel) {
  await run('window.scrollTo(0,0)'); await sleep(500);
  let clip;
  if (clipSel) { const r = await run(`(() => { const r = document.querySelector(${JSON.stringify(clipSel)}).getBoundingClientRect(); return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}; })()`); clip = { ...r, scale: 1 }; }
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, ...(clip ? { clip } : {}) });
  fs.writeFileSync(out + name + '.png', Buffer.from(data, 'base64')); console.log('saved', name);
}
// Element rects for the story's punch-ins, written next to the shots.
const rects = {};
async function rect(name, sel) { rects[name] = await run(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}; })()`); }

await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1300, deviceScaleFactor: 2, mobile: false });
await cdp('Storage.clearDataForOrigin', { origin: base, storageTypes: 'local_storage' });

await page('Main.dc.html', 'h1'); await shot('01-signin', 'body > div, #root, [data-dc-root]');
await page('Building.dc.html', 'a[href="Profile.dc.html"]'); await shot('02-building', 'body > div, #root, [data-dc-root]');

await page('Fill.dc.html', '#exp'); await sleep(800); await shot('03-form');
await clickText('Review'); await wait("!!document.querySelector('.card')"); await sleep(500);
await rect('card-name', '.card'); await shot('04-card-name');
await pointerClick('#exp'); await wait("document.querySelector('.card')?.parentElement.querySelector('.inp')?.id === 'exp'"); await sleep(500);
await rect('card-exp', '.card'); await shot('05-card-exp');
await clickText('Change', '.card'); await wait(`!!document.querySelector('.card textarea')`);
await run(`document.querySelector('.card textarea').focus()`); await cdp('Input.insertText', { text: 'I’m a fresher' }); await sleep(400);
await rect('card-change', '.card'); await shot('06-change');
await run(`document.querySelector('.card [aria-label="Rewrite"]').click()`);
await wait(`document.querySelector('.card')?.innerText.split('\\n')[0] === '0'`); await sleep(500);
await rect('card-preview', '.card'); await shot('07-preview');
await clickText('Fill', '.card');
const prompt = '[aria-label="Save experience for future applications"]';
await wait(`!!document.querySelector(${JSON.stringify(prompt)})`); await sleep(900);
await rect('prompt', prompt); await rect('role', '#role'); await rect('why', '#why'); await rect('exp', '#exp');
await shot('08-spread');
await clickText('Save to Profile', prompt); await sleep(700); await shot('09-saved');

await clickText('Orbit application'); await wait("document.querySelector('h1')?.textContent === 'Engineering Associate'"); await sleep(600);
await shot('10-orbit');
await clickText('Review'); await wait("!!document.querySelector('.card')");
for (let i = 0; i < 11; i++) { if (await run("document.querySelector('.card')?.parentElement.querySelector('.inp')?.id") === 'exp') break; await run(`document.querySelector('[aria-label="Next box"]').click()`); await sleep(300); }
await wait("document.querySelector('.card')?.innerText.includes('Learned')"); await sleep(500);
await rect('card-learned', '.card'); await shot('11-learned');
await run(`document.querySelector('[aria-label="Close"], .card [aria-label="Close card"]')?.click()`); await sleep(300);
await clickText('Fill all'); await wait("document.body.innerText.includes('Not submitted')"); await sleep(2500);
await shot('12-done');

fs.writeFileSync(out + 'rects.json', JSON.stringify(rects, null, 2));
ws.close();
