// Google sign-in and AI suggestions for the popup. Sign-in runs here because the popup
// closes when Chrome opens the Google window.
const SB = 'https://wawbhgynujxjtvynsrjk.supabase.co';
const KEY = 'sb_publishable_airxQIZDmT-UkUDmO6Tvkg_kHUhopto';

async function getSession() { return (await chrome.storage.local.get('session')).session || null; }
async function setSession(s) { await chrome.storage.local.set({ session: s }); }

async function signIn() {
  const redirect = chrome.identity.getRedirectURL();
  const url = SB + '/auth/v1/authorize?provider=google&scopes=' + encodeURIComponent('openid email profile') +
    '&redirect_to=' + encodeURIComponent(redirect);
  const back = await chrome.identity.launchWebAuthFlow({ url, interactive: true });
  const h = new URLSearchParams(new URL(back).hash.slice(1));
  if (!h.get('access_token')) throw new Error(h.get('error_description') || 'Sign-in failed');
  return saveTokens(h.get('access_token'), h.get('refresh_token'), Number(h.get('expires_in') || 3600));
}

async function saveTokens(access, refresh, expiresIn) {
  const r = await fetch(SB + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + access } });
  const u = r.ok ? await r.json() : {};
  const s = { access, refresh, expires: Date.now() + expiresIn * 1000, email: u.email || '', name: (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || '' };
  await setSession(s);
  return s;
}

async function freshSession() {
  const s = await getSession();
  if (!s) return null;
  if (s.expires - Date.now() > 60000) return s;
  const r = await fetch(SB + '/auth/v1/token?grant_type=refresh_token', {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh }),
  });
  if (!r.ok) { await setSession(null); return null; }
  const t = await r.json();
  return saveTokens(t.access_token, t.refresh_token, t.expires_in);
}

async function suggest(body) {
  const s = await freshSession();
  if (!s) return { error: 'Sign in first' };
  const r = await fetch(SB + '/functions/v1/suggest', {
    method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.access, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return r.json().catch(() => ({ error: 'Bad reply' }));
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  const run = { signIn, session: freshSession, signOut: () => setSession(null), suggest: () => suggest(msg.body) }[msg.type];
  if (!run) return false;
  run().then(reply, (e) => reply({ error: String(e && e.message || e) }));
  return true;
});
