import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:8742/';
const target = (await (await fetch('http://127.0.0.1:9227/json/list')).json()).find(tab => tab.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
const errors = [];
let id = 0;
ws.onmessage = ({data}) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
  if (!message.id) return;
  const {resolve, reject} = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(JSON.stringify(message.error)));
  else resolve(message.result);
};
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params}));
  });
}
async function run(expression) {
  const result = await cdp('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
}
async function wait(expression) {
  const until = Date.now() + 6500;
  while (Date.now() < until) {
    if (await run(expression)) return;
    await new Promise(resolve => setTimeout(resolve, 40));
  }
  console.log(await run('document.body.innerText.slice(0, 2500)'));
  assert.fail('Timed out: ' + expression);
}
async function page(path, selector = 'h1') {
  const url = base + path;
  const epoch = await run('performance.timeOrigin');
  await cdp('Page.navigate', {url});
  await wait(`performance.timeOrigin !== ${epoch} && location.href === ${JSON.stringify(url)} && !!document.querySelector(${JSON.stringify(selector)})`);
}
async function clickText(label, scope = 'body') {
  const el = `[...document.querySelector(${JSON.stringify(scope)}).querySelectorAll('button, a')].find(el => el.textContent.trim() === ${JSON.stringify(label)} && el.getClientRects().length)`;
  await wait(`!!(${el})`);
  await run(`(${el}).click()`);
}
async function focus(selector) {
  await run(`document.querySelector(${JSON.stringify(selector)}).focus()`);
}
async function pointerClick(selector) {
  const query = `document.querySelector(${JSON.stringify(selector)})`;
  await run(`${query}.scrollIntoView({block:'center', inline:'center'})`);
  const [x, y] = await run(`(() => {
    const rect = ${query}.getBoundingClientRect();
    return [rect.left + rect.width / 2, rect.top + rect.height / 2];
  })()`);
  await cdp('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', clickCount: 1});
  await cdp('Input.dispatchMouseEvent', {type: 'mouseReleased', x, y, button: 'left', clickCount: 1});
}
async function typeText(text) {
  await cdp('Input.insertText', {text});
}
async function width(width, mobile = false) {
  await cdp('Emulation.setDeviceMetricsOverride', {width, height: mobile ? 840 : 1100, deviceScaleFactor: 1, mobile});
}
async function currentField() {
  return run("document.querySelector('.card')?.parentElement.querySelector('.inp')?.id");
}
async function reviewExperience() {
  await clickText('Review', '.sticky-fill');
  await wait("!!document.querySelector('.card')");
  for (let i = 0; i < 11; i++) {
    const before = await currentField();
    if (before === 'exp') return;
    await run(`document.querySelector('[aria-label="Next box"]').click()`);
    await wait(`!!document.querySelector('.card') && document.querySelector('.card').parentElement.querySelector('.inp')?.id !== ${JSON.stringify(before)}`);
  }
  assert.fail('Experience card did not open');
}
async function cardText(text) {
  await wait(`document.querySelector('.card')?.innerText.includes(${JSON.stringify(text)})`);
}
async function correct(note, expected) {
  await clickText('Change', '.card');
  if (note === 'I’m a fresher') {
    await clickText(note, '.card');
  } else {
    await wait(`!!document.querySelector('.card textarea[aria-label="What should change"]')`);
    await focus('.card textarea[aria-label="What should change"]');
    await typeText(note);
    await wait(`document.querySelector('.card textarea').value === ${JSON.stringify(note)}`);
    await run(`document.querySelector('.card [aria-label="Rewrite"]').click()`);
  }
  await wait(`document.querySelector('.card')?.querySelector('button') && document.querySelector('.card')?.innerText.split('\\n')[0] === ${JSON.stringify(expected)}`);
  await clickText('Fill', '.card');
  await wait(`document.querySelector('#exp').value === ${JSON.stringify(expected)} && !document.querySelector('.card')`);
}
const prompt = '[aria-label="Save experience for future applications"]';
async function status(text) {
  await wait(`[...document.querySelectorAll('[role="status"]')].some(el => el.textContent.includes(${JSON.stringify(text)}))`);
}
async function locateProfile(value) {
  await page('Profile.dc.html', '[aria-label="Learned experience"]');
  await wait(`document.querySelector('[aria-label="Learned experience"]').innerText.includes(${JSON.stringify(value)})`);
}
async function setDraft(value) {
  await wait("!!document.querySelector('#experience-years')");
  await focus('#experience-years');
  await run("document.querySelector('#experience-years').select()");
  await typeText(value);
  await wait(`document.querySelector('#experience-years').value === ${JSON.stringify(value)}`);
}
async function assertFits(selector, viewport) {
  await wait(`!!document.querySelector(${JSON.stringify(selector)})`);
  const rect = await run(`(() => {const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [r.left, r.right];})()`);
  assert.ok(rect[0] >= -1 && rect[1] <= viewport + 1, `${selector} spans ${rect} at ${viewport}px`);
}

try {
  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Network.enable');
  await cdp('Network.setCacheDisabled', {cacheDisabled: true});
  await cdp('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
  await width(1280);
  await cdp('Storage.clearDataForOrigin', {origin: base, storageTypes: 'local_storage'});

  await page('Fill.dc.html', '#exp');
  await clickText('Review', '.sticky-fill');
  await wait("!!document.querySelector('.card')");
  await pointerClick('#exp');
  await wait("document.querySelector('.card')?.parentElement.querySelector('.inp')?.id === 'exp'");
  await cardText('Resume, Drive');
  await correct('I’m a fresher', '0');
  await wait(`document.querySelector('#role').closest('.gw').parentElement.innerText.includes('Updated') && document.querySelector('#why').closest('.gw').parentElement.innerText.includes('Updated')`);
  await wait(`document.querySelector(${JSON.stringify(prompt)})?.innerText.includes('Years of experience: 0')`);
  await clickText('Only this application', prompt);
  await status('Applied to this application only');
  await clickText('Orbit application');
  await wait("document.querySelector('h1')?.textContent === 'Engineering Associate'");
  await reviewExperience();
  await cardText('Resume, Drive');
  assert.equal(await run("document.querySelector('.card').innerText.split('\\n')[0]"), '1');
  console.log('PASS one-off correction updates related fields and does not carry to Orbit');

  await clickText('Lumen Labs application');
  await wait("document.querySelector('h1')?.textContent === 'Product Engineering Intern'");
  await reviewExperience();
  await correct('I’m a fresher', '0');
  await clickText('Save to Profile', prompt);
  await status('Saved to Profile');

  await clickText('Orbit application');
  await wait("document.querySelector('h1')?.textContent === 'Engineering Associate'");
  await reviewExperience();
  await cardText('Learned');
  assert.equal(await run("document.querySelector('.card').innerText.split('\\n')[0]"), '0');
  assert.equal(await run("document.querySelector('#exp').value"), '');
  await clickText('Fill', '.card');
  await wait("document.querySelector('#exp').value === '0'");

  const epoch = await run('performance.timeOrigin');
  await cdp('Page.reload');
  await wait(`performance.timeOrigin !== ${epoch} && !!document.querySelector('#exp')`);
  await reviewExperience();
  await cardText('Learned');
  await correct('I have 2 years of experience', '2');
  await clickText('Only this application', prompt);
  await status('Applied to this application only');
  assert.equal(await run("document.querySelector('#exp').closest('.gw').parentElement.innerText.includes('Learned')"), false);
  console.log('PASS confirmed zero survives navigation and reload; a new correction replaces only the active suggestion');

  await page('Fill.dc.html?application=orbit', '#exp');
  await reviewExperience();
  await correct('I have 3 years of experience', '3');
  await wait(`!!document.querySelector(${JSON.stringify(prompt)})`);
  await clickText('Profile');
  await wait("document.querySelector('.experience-learned .v')?.textContent === '0'");
  console.log('PASS navigating away from pending confirmation preserves the last saved fact');
  await page('Fill.dc.html?application=orbit', '#exp');


  await clickText('Scoped experience example');
  await wait("document.querySelector('label[for=exp]')?.textContent === 'Years of experience with TypeScript'");
  await reviewExperience();
  await cardText('Resume, Drive');
  assert.equal(await run("document.querySelector('.card').innerText.split('\\n')[0]"), '1');
  await correct('I have 2 years of experience', '2');
  assert.equal(await run(`!!document.querySelector(${JSON.stringify(prompt)})`), false);
  await run('new Promise(resolve => setTimeout(resolve, 500))');
  assert.equal(await run("document.querySelector('#why').closest('.gw').parentElement.innerText.includes('Updated')"), false, 'Scoped correction rewrote general motivation');
  console.log('PASS scoped experience retains its original suggestion and cannot replace the general fact');

  await locateProfile('0');
  await clickText('Edit', '[aria-label="Learned experience"]');
  await setDraft('-1');
  await clickText('Save experience');
  await status('Enter a non-negative number');
  await setDraft('1.5');
  await clickText('Save experience');
  await status('Experience updated');
  assert.equal(await run("document.querySelector('.experience-learned .v').textContent"), '1.5');

  await page('SidePanel.dc.html', 'button');
  await clickText('Profile');
  await wait("document.body.innerText.includes('1.5 years')");
  await clickText('Manage in Profile');
  await wait("document.querySelector('.experience-learned .v')?.textContent === '1.5'");
  await page('Fill.dc.html?application=orbit', '#exp');
  await reviewExperience();
  await cardText('Learned');
  assert.equal(await run("document.querySelector('.card').innerText.split('\\n')[0]"), '1.5');

  await locateProfile('1.5');
  await clickText('Remove', '[aria-label="Learned experience"]');
  await status('Experience removed');
  await wait("document.querySelector('.experience-learned').innerText.includes('No saved experience yet')");
  await page('SidePanel.dc.html', 'button');
  await clickText('Profile');
  await wait("document.body.innerText.includes('No saved experience')");
  console.log('PASS Profile validates edits, updates Fill and SidePanel, and removes the fact');

  await width(390, true);
  await page('Fill.dc.html', '#exp');
  await reviewExperience();
  await cardText('Resume, Drive');
  await assertFits('.card', 390);
  assert.equal(await run('document.documentElement.scrollWidth'), 390, 'Mobile horizontal overflow');
  await correct('I’m a fresher', '0');
  await assertFits(prompt, 390);
  await run(`void Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('Storage disabled'); } })`);
  await clickText('Save to Profile', prompt);
  await status('Couldn’t save to Profile');
  assert.equal(await run("document.querySelector('#exp').value"), '0');
  await clickText('Only this application', prompt);
  await status('Applied to this application only');
  await locateProfile('No saved experience yet');
  await assertFits('.experience-learned', 390);
  await page('SidePanel.dc.html', 'button');
  await clickText('Profile');
  await wait("document.body.innerText.includes('No saved experience')");
  await assertFits('a[href="./Profile.dc.html"]', 390);
  console.log('PASS 390px mobile layouts and visible storage-failure recovery');
  await width(1280);
  await page('Fill.dc.html', '#exp');
  await clickText('Fill all');
  await wait("document.querySelector('#exp').value === '1' && document.body.innerText.includes('11 filled')");
  console.log('PASS existing Fill all flow after removing the saved fact');

  await cdp('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'no-preference'}]});
  const learnSwitch = '[aria-label="Learn from my changes"]';
  async function toggleLearning() {
    await page('SidePanel.dc.html', 'button');
    await clickText('Settings');
    await wait(`!!document.querySelector('${learnSwitch}')`);
    await pointerClick(learnSwitch);
  }
  await toggleLearning();
  await page('Fill.dc.html', '#exp');
  await reviewExperience();
  await correct('I’m a fresher', '0');
  assert.equal(await run(`!!document.querySelector(${JSON.stringify(prompt)})`), false);
  await toggleLearning();
  await page('Fill.dc.html', '#exp');
  await reviewExperience();
  await correct('I have 2.5 years of experience', '2.5');
  await clickText('Save to Profile', prompt);
  await status('Saved to Profile');
  await locateProfile('2.5');
  await run("void (Storage.prototype.setItem = () => { throw new Error('quota'); })");
  await clickText('Edit', '.experience-learned');
  await setDraft('3');
  await clickText('Save experience');
  await status('Couldn’t save your edit');
  await clickText('Cancel');
  await run("void (Storage.prototype.removeItem = () => { throw new Error('blocked'); })");
  await clickText('Remove', '.experience-learned');
  await status('Couldn’t remove');
  await locateProfile('2.5');
  await clickText('Remove', '.experience-learned');
  await status('Experience removed');
  console.log('PASS learning switch across navigation, normal animation timing, decimal correction and failed Profile edits/removals');

  await page('Fill.dc.html', '.found-doc');
  const need = () => run(`[...document.querySelectorAll('span')].filter(s => /need you$/.test(s.textContent.trim())).map(s => s.textContent.trim()).join('|')`);
  assert.equal(await need(), '2 need you');
  await clickText('Review', '.found-doc');
  await wait(`!!document.querySelector('.doc-sheet img[alt="Resume preview"]')`);
  await clickText('Upload', '.doc-sheet');
  await wait(`document.getElementById('resume').files.length === 1 && !document.querySelector('.doc-sheet')`);
  assert.deepEqual(await run(`(() => { const f = document.getElementById('resume').files[0]; return [f.name, f.type, f.size > 1000]; })()`), ['Priya_Raman_Resume.pdf', 'application/pdf', true]);
  assert.equal(await need(), '1 need you');
  await run(`document.getElementById('confirm').click()`);
  await wait(`!document.body.innerText.includes('need you')`);
  await run(`document.querySelector('[aria-label="Remove resume"]').click()`);
  await wait(`document.getElementById('resume').files.length === 0 && !!document.querySelector('.found-doc')`);
  await clickText('Review', '.found-doc');
  await wait(`!!document.querySelector('.doc-sheet')`);
  await run(`document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}))`);
  await wait(`!document.querySelector('.doc-sheet') && document.getElementById('resume').files.length === 0`);
  console.log('PASS found Drive resume previews, uploads into the resume input, updates the count, and can be removed');
  assert.deepEqual(errors, []);
} finally {
  ws.close();
}
