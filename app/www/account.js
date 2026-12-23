/* Kam BI: sign-in, plans and payments for the standalone app (website, Mac app, phone apps).
   Sign-in uses Supabase Auth. Payments use Stripe Payment Links, so card details are typed on
   Stripe's own page and never reach Kam BI. Settings live in config.js. */
(function () {
  const C = window.KAMBI_CONFIG || {};
  const ready = !!(C.supabaseUrl && C.supabaseAnonKey && window.supabase);
  const H = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PLANS = {
    free: { n: 'Free', price: '£0', per: 'for ever', d: 'Build and explore reports on your own.',
      f: ['Every visual, map and formula', 'Up to 3 saved reports', 'Export pages as pictures', 'Read aloud and sound charts'] },
    pro: { n: 'Pro', price: C.prices?.pro || '£8', per: 'a user a month', d: 'Share and export without limits.',
      f: ['Everything in Free', 'Unlimited saved reports', 'Export to PDF', 'Share reports with your team'] },
    premium: { n: 'Premium', price: C.prices?.premium || '£18', per: 'a user a month', d: 'For teams with sensitive data.',
      f: ['Everything in Pro', 'Roles and View as (row-level security)', 'Priority support', 'Early access to new features'] }
  };
  const SSO = (C.providers || []).filter(p => ['google', 'azure', 'apple'].includes(p));
  const NEED = { pdf: 'pro', share: 'pro', roles: 'premium' };
  const RANK = { free: 0, pro: 1, premium: 2 };
  // In the App Store and Google Play apps every feature is free, so there are no plans or prices there.
  const STOREAPP = window.KAM_PLATFORM === 'app-store';
  // Plans only apply once payment links are set up; until then every feature is open to everyone.
  const PAY = !!(C.stripeLinks && (C.stripeLinks.pro || C.stripeLinks.premium));
  let sb = null, user = null, plan = 'free';
  window.KAM_USER = null;

  const css = `
  .ka-ov{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:20px;overflow:auto;
    background:radial-gradient(90% 70% at 0% 100%,rgba(34,225,195,.35),transparent 60%),radial-gradient(80% 70% at 100% 0%,rgba(255,92,138,.30),transparent 60%),radial-gradient(90% 80% at 20% 10%,rgba(123,97,255,.38),transparent 65%),linear-gradient(180deg,#F4F2FF 0%,#FBF7FF 100%)}
  .ka-card{width:100%;max-width:420px;background:#fff;border-radius:22px;box-shadow:0 24px 60px -22px rgba(60,30,160,.45);padding:34px 32px 26px;color:#17142E;font-family:var(--font,system-ui),sans-serif}
  .ka-logo{display:flex;align-items:center;gap:10px;justify-content:center;font-size:24px;font-weight:600;letter-spacing:-.3px;margin-bottom:6px}
  .ka-logo b{font-weight:300;color:#8E5CF5;letter-spacing:.6px;margin-left:5px;background:linear-gradient(135deg,#7B61FF,#FF5C8A);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
  .ka-sub{text-align:center;color:#605E5C;font-size:14px;margin:0 0 22px}
  .ka-sso{display:grid;gap:8px}.ka-sso button,.ka-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:44px;border-radius:10px;border:1px solid #D2D0CE;background:#fff;font:inherit;font-size:14px;font-weight:600;color:#1B1A19;cursor:pointer}
  .ka-sso button:hover{background:#F7F6F5}.ka-sso svg{width:18px;height:18px}
  .ka-or{display:flex;align-items:center;gap:10px;color:#8A8886;font-size:12px;margin:16px 0}.ka-or:before,.ka-or:after{content:"";flex:1;border-top:1px solid #E1DFDD}
  .ka-f{display:grid;gap:4px;font-size:13px;font-weight:600;margin-bottom:10px}.ka-f input{height:42px;border:1px solid #C8C6C4;border-radius:8px;padding:0 12px;font:inherit;font-size:15px;background:#fff!important;color:#17142E!important;-webkit-text-fill-color:#17142E;caret-color:#7B61FF}
  .ka-ov{color-scheme:light}.ka-card{color-scheme:light}.ka-f input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px #fff inset!important;-webkit-text-fill-color:#17142E!important}
  .ka-back{display:inline-flex;align-items:center;gap:4px;border:0;background:none;color:#6C4FE8;font:inherit;font-size:15px;font-weight:600;padding:6px 8px 6px 0;margin:-14px 0 6px -4px;cursor:pointer}.ka-back svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .ka-f input:focus{outline:2px solid #7B61FF;outline-offset:1px;border-color:#7B61FF}
  .ka-btn.pri{background:linear-gradient(135deg,#7B61FF,#B24BF3 55%,#FF5C8A);color:#fff;border-color:transparent;margin-top:6px;box-shadow:0 12px 24px -14px rgba(123,97,255,.9)}.ka-btn.pri:hover{filter:brightness(1.06)}
  .ka-links{display:flex;justify-content:space-between;margin-top:14px;font-size:13px}.ka-links button{border:0;background:none;color:#6C4FE8;font:inherit;font-weight:600;cursor:pointer;padding:4px 0}
  .ka-msg{min-height:18px;font-size:13px;margin:8px 0 0;color:#A4262C}.ka-msg.ok{color:#107C10}
  .ka-note{font-size:12px;color:#605E5C;text-align:center;margin:16px 0 0;line-height:1.5}
  .ka-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:10px}
  .ka-plan{border:1px solid var(--line,#E1DFDD);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:8px;background:var(--vis,#fff)}
  .ka-plan.cur{border-color:var(--acc,#D99A00);box-shadow:0 0 0 1px var(--acc,#D99A00) inset}
  .ka-plan h4{margin:0;font-size:16px}.ka-plan .pr{font-size:28px;font-weight:700}.ka-plan .pr small{font-size:12px;font-weight:400;color:var(--mute,#605E5C);margin-left:4px}
  .ka-plan ul{margin:4px 0 8px;padding-left:18px;font-size:13px;display:grid;gap:4px;flex:1}.ka-plan .badge{align-self:flex-start;font-size:11px;font-weight:700;background:var(--sel,#FFF3D1);color:var(--acc-ink,#7A5200);border-radius:20px;padding:2px 8px}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const ICONS = {
    google: '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
    azure: '<svg viewBox="0 0 24 24"><path fill="#F25022" d="M1 1h10v10H1z"/><path fill="#7FBA00" d="M13 1h10v10H13z"/><path fill="#00A4EF" d="M1 13h10v10H1z"/><path fill="#FFB900" d="M13 13h10v10H13z"/></svg>',
    apple: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3-1.5z"/></svg>'
  };
  const MARK = document.querySelector('.logo svg') ? document.querySelector('.logo svg').outerHTML.replace(/width="\d+" height="\d+"/, 'width="40" height="40"') : '';

  function gateScreen(mode) {
    let ov = document.getElementById('kaGate');
    if (!ov) { ov = document.createElement('div'); ov.id = 'kaGate'; ov.className = 'ka-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Sign in to Kam BI'); document.body.appendChild(ov); }
    const up = mode === 'signup', web = /^https?:/.test(location.protocol);
    const BK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
    const back = up || mode === 'reset' ? `<button type="button" class="ka-back" data-m="signin" aria-label="Back to sign in">${BK}Back</button>` : (fromApp ? `<button type="button" class="ka-back" id="kaBack" aria-label="Back to Kam BI">${BK}Back</button>` : '');
    ov.innerHTML = `<form class="ka-card" novalidate>
      ${back}<div class="ka-logo">${MARK}<span>Kam<b>BI</b></span></div>
      <p class="ka-sub">${up ? 'Create your free account' : 'Sign in to see your reports'}</p>
      ${SSO.length?`<div class="ka-sso">${SSO.map(p=>`<button type="button" data-p="${p}">${ICONS[p]}Continue with ${{google:'Google',azure:'Microsoft',apple:'Apple'}[p]}</button>`).join('')}</div>
      <div class="ka-or">or use your email</div>`:''}
      <label class="ka-f">Email<input type="email" id="kaE" autocomplete="email" required></label>
      <label class="ka-f">Password<input type="password" id="kaP" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="8" required></label>
      <button class="ka-btn pri" type="submit">${up ? 'Create account' : 'Sign in'}</button>
      <p class="ka-msg" id="kaM" role="status" aria-live="polite"></p>
      <div class="ka-links"><button type="button" data-m="${up ? 'signin' : 'signup'}">${up ? 'I already have an account' : 'Create an account'}</button>${up ? '' : '<button type="button" data-m="reset">Forgot password?</button>'}</div>
      <button type="button" class="ka-btn" id="kaSkip" style="margin-top:14px">Use Kam BI without an account</button>
      ${web || !SSO.length ? '' : '<p class="ka-note">In the Mac and phone apps, Google, Microsoft and Apple sign-in open in your web browser.</p>'}
    </form>`;
    const msg = (t, ok) => { const m = ov.querySelector('#kaM'); m.textContent = t; m.className = 'ka-msg' + (ok ? ' ok' : ''); };
    ov.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const email = ov.querySelector('#kaE').value.trim(), password = ov.querySelector('#kaP').value;
      if (!email || password.length < 8) { msg('Enter your email and a password of at least 8 characters.'); return; }
      msg(up ? 'Creating your account…' : 'Signing in…', true);
      const r = up ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: C.siteUrl || location.href.split('#')[0] } }) : await sb.auth.signInWithPassword({ email, password });
      if (r.error) { msg(r.error.message); return; }
      if (up && !r.data.session) msg('Check your email and click the link to finish creating your account.', true);
    };
    const ssoBox = ov.querySelector('.ka-sso'); if (ssoBox) ssoBox.onclick = async e => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      const r = await sb.auth.signInWithOAuth({ provider: b.dataset.p, options: { redirectTo: C.siteUrl || location.href.split('#')[0], skipBrowserRedirect: !web } });
      if (r.error) { msg(r.error.message); return; }
      if (!web && r.data && r.data.url) window.open(r.data.url, '_blank');
    };
    ov.querySelector('.ka-links').onclick = async e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      if (b.dataset.m === 'reset') {
        const email = ov.querySelector('#kaE').value.trim(); if (!email) { msg('Type your email first, then press Forgot password.'); return; }
        const r = await sb.auth.resetPasswordForEmail(email, { redirectTo: C.siteUrl || location.href.split('#')[0] });
        msg(r.error ? r.error.message : 'We have emailed you a link to reset your password.', !r.error); return;
      }
      gateScreen(b.dataset.m);
    };
    const kbs = ov.querySelector('.ka-back[data-m]'); if (kbs) kbs.onclick = () => gateScreen('signin');
    const kb = ov.querySelector('#kaBack'); if (kb) kb.onclick = () => { fromApp = false; try { localStorage.setItem('kambi-guest', '1'); } catch (e) { } closeGate(); };
    const sk = ov.querySelector('#kaSkip'); if (sk) sk.onclick = () => { try { localStorage.setItem('kambi-guest', '1'); } catch (e) { } closeGate(); };
    setTimeout(() => { const f = ov.querySelector('#kaE'); f && f.focus(); }, 50);
  }
  let fromApp = false;
  function isGuest() { try { return localStorage.getItem('kambi-guest') === '1'; } catch (e) { return false; } }
  function closeGate() { const ov = document.getElementById('kaGate'); if (ov) ov.remove(); }

  async function loadPlan() {
    plan = 'free'; if (!user) return;
    try { const { data } = await sb.from('profiles').select('plan').eq('id', user.id).single(); if (data && PLANS[data.plan]) plan = data.plan; } catch (e) { }
    window.KAM_USER = { id: user.id, email: user.email, name: (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || user.email, plan };
    if (typeof view !== 'undefined' && view === 'home' && typeof renderHome === 'function') renderHome();
  }

  function payLink(p) {
    const base = (C.stripeLinks || {})[p]; if (!base || !user) return null;
    const u = new URL(base); u.searchParams.set('client_reference_id', user.id); if (user.email) u.searchParams.set('prefilled_email', user.email); return u.toString();
  }
  function plans(reason) {
    const cards = Object.entries(PLANS).map(([k, p]) => `<div class="ka-plan${plan === k ? ' cur' : ''}">${plan === k ? '<span class="badge">Your plan</span>' : k === 'pro' ? '<span class="badge">Most popular</span>' : ''}<h4>${p.n}</h4><div class="pr">${H(p.price)}<small>${p.per}</small></div><p class="fhelp" style="margin:0">${p.d}</p><ul>${p.f.map(x => `<li>${H(x)}</li>`).join('')}</ul>${k === 'free' || RANK[k] <= RANK[plan] ? '' : `<button class="btn pri" data-buy="${k}">Upgrade to ${p.n}</button>`}</div>`).join('');
    show(`<h3>Plans</h3>${reason ? `<p class="fhelp">${H(reason)}</p>` : ''}<div class="ka-plans">${cards}</div><p class="fhelp" style="margin-top:12px">Payments are handled by Stripe. Your card details are typed on Stripe's secure page, never in Kam BI. Prices include VAT where it applies. You can cancel at any time from <b>Manage billing</b>.</p><div class="act">${plan !== 'free' && C.stripePortal ? '<button class="btn" id="kaPortal">Manage billing</button>' : ''}<button class="btn" data-c>Close</button></div>`, true);
    const d = document.getElementById('dlg');
    d.onclick = e => {
      const b = e.target.closest('[data-buy]'); if (b) { const u = payLink(b.dataset.buy); if (!u) { toast('Paid plans are not available yet. Every feature is free for now.'); return; } window.open(u, '_blank', 'noopener'); toast('Finish paying on Stripe, then come back. Your plan updates by itself.'); waitForPlan(); }
      if (e.target.id === 'kaPortal') window.open(C.stripePortal, '_blank', 'noopener');
    };
  }
  function deleteAccount() {
    if (!user) return;
    show(`<h3>Delete your Kam BI account?</h3><p class="fhelp">This permanently deletes your account (${H(user.email)}) and your plan details. It cannot be undone.</p>${plan !== 'free' && !STOREAPP ? '<p class="fhelp"><b>Cancel your subscription first</b> in Manage billing, or you may still be charged.</p>' : ''}<p class="fhelp">Reports saved on this device are not deleted. You can remove them in Open.</p><label class="f">Type DELETE to confirm<input type="text" id="kaDel" autocomplete="off" autocapitalize="characters"></label><div class="act"><button class="btn" data-c>Cancel</button><button class="btn pri" id="kaDelGo" style="background:#A4262C;border-color:#A4262C">Delete my account</button></div>`);
    document.getElementById('kaDelGo').onclick = async () => {
      if (document.getElementById('kaDel').value.trim().toUpperCase() !== 'DELETE') { toast('Type DELETE to confirm'); return; }
      const b = document.getElementById('kaDelGo'); b.disabled = true; b.textContent = 'Deleting…';
      const r = await sb.rpc('delete_my_account');
      if (r.error) { b.disabled = false; b.textContent = 'Delete my account'; toast('Could not delete the account: ' + r.error.message); return; }
      hide(); toast('Your account has been deleted'); await sb.auth.signOut();
    };
  }
  let polling = 0;
  function waitForPlan() {
    if (polling) return; const was = plan; let n = 0;
    polling = setInterval(async () => { n++; await loadPlan(); if (plan !== was || n > 60) { clearInterval(polling); polling = 0; if (plan !== was) toast('Welcome to ' + PLANS[plan].n + '!'); } }, 5000);
  }

  window.KAMACCT = {
    allow(f) {
      if (!ready || STOREAPP || !PAY) return true; const need = NEED[f]; if (!need || RANK[plan] >= RANK[need]) return true;
      plans((f === 'pdf' ? 'Exporting to PDF' : f === 'share' ? 'Sharing reports' : 'Roles and View as') + ' needs the ' + PLANS[need].n + ' plan.'); return false;
    },
    async allowSave() {
      if (!ready || STOREAPP || !PAY || RANK[plan] >= 1) return true;
      let n = 0; try { n = (JSON.parse(localStorage.getItem('kambily-reports') || '[]')).length; } catch (e) { }
      const title = (document.getElementById('ttl') || {}).value; let exists = false;
      try { exists = (JSON.parse(localStorage.getItem('kambily-reports') || '[]')).some(x => x.name === title); } catch (e) { }
      if (n >= 3 && !exists) { plans('The Free plan keeps up to 3 saved reports. Upgrade to save more, or delete one in Open.'); return false; }
      return true;
    },
    fileItems() {
      if (!ready) return [];
      return user ? [{ l: 'Account: ' + (window.KAM_USER ? KAM_USER.email : ''), f: () => KAMACCT.menu(document.querySelector('[data-rt=file]')) }, ...(STOREAPP ? [] : [{ l: 'Plans and billing', f: () => plans() }]), '-'] : [];
    },
    menu(anchor) {
      if (!ready) { toast('Accounts are not available in this preview. To sign in or create an account, use the Kam BI app or kam-bi.netlify.app.'); return; }
      const who = window.KAM_USER ? KAM_USER.email : 'Signed out';
      if (!user) { menu(anchor, [{ l: 'Sign in or create an account', f: () => { fromApp = true; try { localStorage.removeItem('kambi-guest'); } catch (e) { } gateScreen('signin'); } }]); return; }
      menu(anchor, STOREAPP ? [{ l: who, f: () => { } }, '-', { l: 'Sign out', f: async () => { await sb.auth.signOut(); } }, { l: 'Delete my account…', d: 1, f: () => deleteAccount() }]
        : [{ l: who + ' · ' + PLANS[plan].n, f: () => plans() }, { l: 'Plans and billing', f: () => plans() }, ...(plan !== 'free' && C.stripePortal ? [{ l: 'Manage billing', f: () => window.open(C.stripePortal, '_blank', 'noopener') }] : []), '-', { l: 'Sign out', f: async () => { await sb.auth.signOut(); } }, { l: 'Delete my account…', d: 1, f: () => deleteAccount() }]);
    },
    get plan() { return plan; }, get ready() { return ready; }
  };

  if (!ready) return;
  sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  sb.auth.onAuthStateChange(async (ev, session) => {
    user = session ? session.user : null;
    if (user) { closeGate(); await loadPlan(); } else { window.KAM_USER = null; plan = 'free'; if (!isGuest()) gateScreen('signin'); }
  });
  sb.auth.getSession().then(({ data }) => { if (!data.session && !isGuest()) gateScreen('signin'); });
})();
