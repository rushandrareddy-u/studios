'use strict';
/* Supabase auth + sync for StudyOS. Exposes window.Cloud. */
(function () {
  const cfg = window.STUDYOS_CONFIG || {};
  const enabled = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const Cloud = { enabled, user: null };
  window.Cloud = Cloud;
  if (!enabled) return;

  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let timer = null, pending = null, lastErr = 0;

  function notify(msg) { try { window.toast ? window.toast(msg) : console.warn(msg) } catch (e) { console.warn(msg) } }

  async function pull() {
    const { data, error } = await sb.from('user_state').select('data').eq('user_id', Cloud.user.id).maybeSingle();
    if (error) throw error;
    return data ? data.data : null;
  }

  async function flush() {
    clearTimeout(timer); timer = null;
    if (!Cloud.user || !pending) return;
    const data = pending; pending = null;
    const { error } = await sb.from('user_state').upsert({ user_id: Cloud.user.id, data, updated_at: new Date().toISOString() });
    if (error) {
      pending = pending || data;
      if (Date.now() - lastErr > 10000) { lastErr = Date.now(); notify('⚠ Could not sync to the database — will retry'); }
    }
  }

  /* Called from save(): queue the latest state and write it shortly after. */
  Cloud.push = function (state) {
    if (!Cloud.user) return;
    pending = JSON.parse(JSON.stringify(state));
    clearTimeout(timer); timer = setTimeout(flush, 800);
  };

  Cloud.signOut = async function () {
    await flush();
    await sb.auth.signOut();
    Object.keys(localStorage).filter(k => k.startsWith('studyos_')).forEach(k => localStorage.removeItem(k));
    location.reload();
  };

  document.addEventListener('visibilitychange', () => { if (document.hidden) flush() });
  addEventListener('pagehide', flush);

  function authUI(onDone) {
    const o = document.createElement('div');
    o.className = 'overlay'; o.id = 'auth';
    let mode = 'in';
    const draw = (msg = '') => {
      o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <h2>${mode === 'in' ? 'Sign in to StudyOS' : 'Create your account'}</h2>
        <p class="sub">Your plan syncs across devices.</p>
        <form id="authf">
          <label>Email<input name="email" type="email" autocomplete="email" required></label>
          <label>Password<input name="password" type="password" minlength="6" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" required></label>
          <p class="sub" id="authmsg" role="alert" style="margin:0 0 8px">${esc(msg)}</p>
          <div class="acts"><button type="button" class="btn" id="authsw">${mode === 'in' ? 'Create account' : 'I have an account'}</button><button class="btn p">${mode === 'in' ? 'Sign in' : 'Sign up'}</button></div>
        </form></div>`;
      o.querySelector('#authsw').onclick = () => { mode = mode === 'in' ? 'up' : 'in'; draw() };
      o.querySelector('#authf').onsubmit = async e => {
        e.preventDefault();
        const email = e.target.email.value.trim(), password = e.target.password.value;
        const btn = e.target.querySelector('.p'); btn.disabled = true;
        const r = mode === 'in' ? await sb.auth.signInWithPassword({ email, password }) : await sb.auth.signUp({ email, password });
        if (r.error) { draw(r.error.message); return; }
        if (!r.data.session) { mode = 'in'; draw('Account created. Confirm it from the email Supabase sent you, then sign in here.'); return; }
        o.remove(); onDone(r.data.session);
      };
      const f = o.querySelector('input'); f && f.focus();
    };
    draw(); document.body.append(o);
  }

  /* Gate the app: resolve a session, load that user's state, then call cb(data|null). */
  Cloud.init = async function (cb) {
    const go = async session => {
      Cloud.user = session.user;
      try { cb(await pull()); }
      catch (e) { notify('⚠ Could not load from the database'); console.error(e); cb(null); Cloud.user = null; }
    };
    const { data: { session } } = await sb.auth.getSession();
    session ? go(session) : authUI(go);
  };
})();
