// Google sign-in through Supabase Auth. The publishable key is safe in the browser.
(function () {
  const URL = 'https://wawbhgynujxjtvynsrjk.supabase.co';
  const KEY = 'sb_publishable_airxQIZDmT-UkUDmO6Tvkg_kHUhopto';
  let client = null;
  const listeners = new Set();
  let user = null;

  function emit() { listeners.forEach((fn) => { try { fn(user); } catch (e) {} }); }

  function init() {
    if (!window.supabase || client) return;
    client = window.supabase.createClient(URL, KEY, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
    client.auth.getSession().then(({ data }) => { user = data.session ? data.session.user : null; emit(); });
    client.auth.onAuthStateChange((_e, session) => { user = session ? session.user : null; emit(); });
  }

  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  s.onload = init;
  document.head.appendChild(s);

  window.FillAuth = {
    get user() { return user; },
    onChange(fn) { listeners.add(fn); fn(user); return () => listeners.delete(fn); },
    name() { return user ? (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || user.email : null; },
    async signIn(next) {
      init();
      if (!client) return { error: 'offline' };
      const redirectTo = new window.URL(next || 'Building.dc.html', location.href).href;
      return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, scopes: 'openid email profile' } });
    },
    async signOut() { if (client) await client.auth.signOut(); },
    // AI suggestions from the `suggest` edge function. Signed-in users only; resolves to null on any failure.
    async suggest(body) {
      if (!client || !user) return null;
      try {
        const { data, error } = await client.functions.invoke('suggest', { body });
        return error ? null : data;
      } catch (e) { return null; }
    },
  };
})();
