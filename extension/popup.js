const $ = (id) => document.getElementById(id);
const form = $('profile');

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
    const parts = [result.filled + ' filled'];
    if (result.held) parts.push(result.held + ' need you');
    if (result.skipped) parts.push(result.skipped + ' left');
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
