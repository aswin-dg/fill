// Injected into the active tab. Matches form questions to profile keys, fills text answers,
// and marks each filled field. Never submits. Returns a summary for the popup.
window.__fillRun = function (profile) {
  const RULES = [
    ['name', /\b(full\s*name|your\s*name|^name)\b/i],
    ['email', /e-?mail/i],
    ['phone', /phone|mobile|contact\s*number|whatsapp/i],
    ['github', /github/i],
    ['linkedin', /linkedin/i],
    ['college', /college|university|institut/i],
    ['degree', /degree|branch|graduat|course/i],
    ['experience', /years?\s*of\s*experience|experience\s*\(years\)|work\s*experience/i],
    ['role', /current\s*(role|title|position)|designation/i],
    ['city', /\bcity\b|location|where.*based/i],
  ];
  // Answers that can end an application are never filled; they are only marked.
  const HOLD = /salary|ctc|compensation|notice\s*period|sponsor|visa|work\s*authori|backlog|relocat|declar|i\s*agree|consent/i;

  const css = document.createElement('style');
  css.textContent = '.fill-done{outline:2px solid #2fb35a!important;outline-offset:2px;border-radius:6px}.fill-hold{outline:2px dashed #e0a400!important;outline-offset:2px;border-radius:6px}.fill-ai{outline:2px solid #e0a400!important;outline-offset:2px;border-radius:6px}';
  document.head.appendChild(css);

  function questions() {
    const gform = [...document.querySelectorAll('[role="listitem"]')].filter((q) => q.querySelector('input[type="text"],input[type="email"],input[type="tel"],input[type="url"],input:not([type]),textarea'));
    if (gform.length) return gform.map((q) => ({ box: q, label: (q.querySelector('[role="heading"]') || q).innerText.split('\n')[0], input: q.querySelector('input[type="text"],input[type="email"],input[type="tel"],input[type="url"],input:not([type]),textarea') }));
    return [...document.querySelectorAll('input[type="text"],input[type="email"],input[type="tel"],input[type="url"],input:not([type]),textarea')]
      .filter((el) => el.offsetParent)
      .map((el) => {
        const lab = (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) || el.closest('label');
        return { box: el, input: el, label: [lab && lab.innerText, el.getAttribute('aria-label'), el.placeholder, el.name, el.autocomplete].filter(Boolean).join(' ') };
      });
  }

  function setValue(el, v) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  let filled = 0, held = 0, skipped = 0;
  const ask = [];
  for (const q of questions()) {
    if (!q.input || q.input.value) continue;
    if (HOLD.test(q.label)) { q.box.classList.add('fill-hold'); held++; continue; }
    const rule = RULES.find(([, re]) => re.test(q.label));
    const v = rule && profile[rule[0]];
    if (v) { setValue(q.input, String(v)); q.box.classList.add('fill-done'); filled++; continue; }
    skipped++;
    // Left for the suggest function: tag the field so its answer can be placed later.
    const id = 'q' + ask.length;
    q.input.dataset.fillQ = id;
    ask.push({ id, label: q.label.trim().slice(0, 200) });
  }
  window.__fillState = { setValue };
  return { filled, held, skipped, ask };
};

// Places AI suggestions into the fields tagged by __fillRun. They are outlined amber: check before sending.
window.__fillApply = function (answers) {
  let n = 0;
  for (const a of answers || []) {
    const el = document.querySelector('[data-fill-q="' + CSS.escape(String(a.id)) + '"]');
    if (!el || el.value || !a.value) continue;
    window.__fillState.setValue(el, String(a.value));
    (el.closest('[role="listitem"]') || el).classList.add('fill-ai');
    n++;
  }
  return n;
};
