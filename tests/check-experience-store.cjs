const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const entries = new Map();
const storage = {
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key)
};
const window = { localStorage: storage };
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname, '../app/experience-fact.js'), 'utf8'), { window });
const store = window.FillExperience;
assert.equal(store.read(), null);
for (const [note, years] of [
  ["I’m a fresher", 0], ["I have no work experience.", 0], ['I have 1.5 years of experience.', 1.5],
  ['2 years', 2], ['I have 1 year of experience', 1]
]) assert.equal(store.fromCorrection(note), years, note);
for (const note of [
  'I am a student', 'not a fresher', 'I have 2 years of Java experience', '2 years of experience in Java',
  'About 2 years', '3+ years', '1–2 years', 'I’m a fresher with 2 years of experience',
  'I used to have no work experience', 'Shorter', '  '
]) assert.equal(store.fromCorrection(note), null, note);
assert.equal(store.save(0), true);
assert.equal(store.read(), 0);
assert.equal(store.save(1.5), true);
assert.equal(store.read(), 1.5);
for (const bad of [-1, Infinity, NaN, '1', null]) assert.equal(store.save(bad), false);
assert.equal(store.read(), 1.5);
const [key] = entries.keys();
assert.deepEqual(JSON.parse(entries.get(key)), { version: 1, unit: 'years', value: 1.5 });
for (const bad of ['bad JSON', 'null', '{"version":2,"unit":"years","value":1}', '{"version":1,"unit":"months","value":2}']) {
  entries.set(key, bad);
  assert.equal(store.read(), null);
}
assert.equal(store.remove(), true);
assert.equal(entries.size, 0);
Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage disabled'); } });
assert.equal(store.read(), null);
assert.equal(store.save(0), false);
assert.equal(store.remove(), false);
console.log('PASS experience store, correction interpretation, invalid data and unavailable storage');
