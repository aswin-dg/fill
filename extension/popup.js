const $ = (id) => document.getElementById(id);
const form = $('profile');
const send = (msg) => chrome.runtime.sendMessage(msg);

async function showAuth() {
  const s = await send({ type: 'session' });
  $('who').textContent = s ? (s.name || s.email) : '';
  $('auth').textContent = s ? 'Sign out' : 'Sign in with Google';
  $('auth').onclick = async () => {
    if (s) await send({ type: 'signOut' });
    else { $('out').textContent = 'Opening Google…'; const r = await send({ type: 'signIn' }); $('out').textContent = r && r.error ? r.error : ''; }
    showAuth();
  };
}
showAuth();

async function profile() { return (await chrome.storage.local.get('profile')).profile || {}; }

$('go').onclick = async () => {
  const p = await profile();
  if (!Object.values(p).some(Boolean)) { showProfile(); return; }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['fill.js'] });
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (data) => window.__fillRun(data),
      args: [p],
    });
    let ai = 0;
    if (result.ask.length && (await send({ type: 'session' }))) {
      $('out').textContent = 'Drafting ' + result.ask.length + '…';
      const r = await send({ type: 'suggest', body: { fields: result.ask, profile: p } });
      if (r && r.answers) {
        const [{ result: n }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id }, func: (a) => window.__fillApply(a), args: [r.answers],
        });
        ai = n;
      }
    }
    const parts = [result.filled + ' filled'];
    if (ai) parts.push(ai + ' to check');
    if (result.held) parts.push(result.held + ' need you');
    if (result.skipped - ai) parts.push(result.skipped - ai + ' left');
    $('out').textContent = parts.join(' · ') + ' · Not submitted';
  } catch (e) {
    $('out').textContent = "Can't fill this page.";
  }
};

async function showProfile() {
  const p = await profile();
  for (const el of form.elements) if (el.name) el.value = p[el.name] || '';
  $('main').hidden = true; form.hidden = false;
}
$('edit').onclick = showProfile;

form.onsubmit = async (e) => {
  e.preventDefault();
  const p = {};
  for (const el of form.elements) if (el.name) p[el.name] = el.value.trim();
  await chrome.storage.local.set({ profile: p });
  form.hidden = true; $('main').hidden = false; $('out').textContent = 'Saved';
};
