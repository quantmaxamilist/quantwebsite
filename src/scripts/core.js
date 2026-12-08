// Site behaviours. One small library (Lenis, for smooth scrolling); everything else is plain script.
import Lenis from 'lenis';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

// smooth scrolling on desktop; phones keep their own
let lenis = null;
if (!reduce && canHover) {
  lenis = new Lenis({ lerp: 0.12 });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]'); if (!a) return;
    const u = new URL(a.href, location.href); if (u.pathname !== location.pathname || !u.hash) return;
    const t = document.getElementById(u.hash.slice(1)); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { offset: -84 }); history.replaceState(null, '', u.hash);
  });
}

// header line once scrolled
const head = $('[data-head]');
if (head) { const f = () => head.classList.toggle('is-stuck', scrollY > 8); f(); addEventListener('scroll', f, { passive: true }); }

// mobile menu
const sheet = $('[data-sheet]'), openB = $('[data-menu-open]'), closeB = $('[data-menu-close]');
if (sheet && openB && closeB) {
  const set = (on, focus = true) => { sheet.classList.toggle('is-open', on); sheet.setAttribute('aria-hidden', String(!on)); openB.setAttribute('aria-expanded', String(on)); document.documentElement.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (focus) (on ? closeB : openB).focus(); };
  openB.addEventListener('click', () => set(true)); closeB.addEventListener('click', () => set(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('is-open')) set(false); });
  $$('a', sheet).forEach((a) => a.addEventListener('click', () => set(false, false)));
}

// quiet rise on scroll (content is visible without JS)
const rises = $$('[data-rise]');
if (rises.length) {
  if (reduce || !('IntersectionObserver' in window)) rises.forEach((el) => el.classList.add('is-in'));
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rises.forEach((el) => io.observe(el)); }
}

// the live reading, where a page shows it: how long this page took to load on this device
function reading() {
  const nav = performance.getEntriesByType('navigation')[0];
  const ms = nav ? nav.loadEventEnd - nav.startTime : 0;
  if (!(ms > 0) || ms > 60000) return;
  const s = ms / 1000, txt = s < 10 ? s.toFixed(s < 1 ? 2 : 1) : String(Math.round(s));
  $$('[data-load]').forEach((el) => { el.textContent = txt; });
  $$('[data-load-wrap]').forEach((el) => el.classList.add('is-read'));
}
if ($('[data-load]')) { if (document.readyState === 'complete') setTimeout(reading, 0); else addEventListener('load', () => setTimeout(reading, 0)); }

// hero: three angled windows. Each plays a short visit to a client site, then moves on to its next one.
const stack = $('[data-stack]');
if (stack) {
  const wins = $$('[data-win]', stack).map((el) => ({ el, vids: $$('video', el), dom: $('[data-dom]', el), i: 0 }));
  const arm = (v, ahead) => { if (!v.src && v.dataset.src) { if (!v.poster && v.dataset.poster) v.poster = v.dataset.poster; if (ahead) v.preload = 'auto'; v.src = v.dataset.src; } };
  const play = (v) => { arm(v); const p = v.play(); if (p) p.catch(() => {}); };
  let seen = true;
  const next = (w) => {
    if (w.vids.length < 2) return;
    const from = w.vids[w.i]; w.i = (w.i + 1) % w.vids.length; const to = w.vids[w.i];
    try { to.currentTime = 0; } catch {}
    if (seen) play(to); else arm(to);
    to.classList.add('is-on'); from.classList.remove('is-on');
    if (w.dom) w.dom.textContent = to.dataset.dom;
  };
  wins.forEach((w) => w.vids.forEach((v) => {
    v.addEventListener('ended', () => { if (w.vids[w.i] === v) next(w); });
    // fetch the following film a few seconds before this one finishes, so the change is clean
    v.addEventListener('timeupdate', () => { if (w.vids.length > 1 && w.vids[w.i] === v && v.duration - v.currentTime < 6) arm(w.vids[(w.i + 1) % w.vids.length], true); });
  }));
  // the three start a little apart, so they do not all change site at the same moment
  let started = false;
  const begin = () => { if (reduce) return; wins.forEach((w, k) => setTimeout(() => { w.on = true; if (seen) play(w.vids[w.i]); }, k * 1300)); started = true; };
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (reduce || !started) return; wins.forEach((w) => { const v = w.vids[w.i]; if (seen && w.on) play(v); else if (v.src) v.pause(); }); }).observe(stack);
  // the sheet of windows leans a little with the pointer
  const plane = $('[data-plane]', stack);
  if (plane && canHover && !reduce) {
    let mx = 0, my = 0, x = 0, y = 0, on = false;
    const lean = () => { x += (mx - x) * 0.06; y += (my - y) * 0.06; plane.style.setProperty('--ry', (x * 5).toFixed(3) + 'deg'); plane.style.setProperty('--rx', (-y * 4).toFixed(3) + 'deg'); if (Math.abs(mx - x) + Math.abs(my - y) > 0.001) requestAnimationFrame(lean); else on = false; };
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!on) { on = true; requestAnimationFrame(lean); } }, { passive: true });
  }
}

// page headers: ink in water under the pointer (desktop only; the code is fetched after the page has loaded)
const inkC = $('[data-ink]');
if (inkC && canHover && !reduce) {
  const go = () => import('./ink.js').then((m) => { const k = m.default(inkC, inkC.parentElement, inkC.dataset.ink === 'multiply' ? { paper: [255, 255, 255] } : {}); if (k) setTimeout(() => k.stroke([1.03, 0.42, 0.66, 0.9], 1500), 500); }).catch(() => {});
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 400));
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
}

// work cards: the site scrolls when you hover it (or, on a phone, while it is on screen)
const cards = $$('[data-card]');
if (cards.length && !reduce) {
  const on = (c) => { const v = $('video', c); if (!v) return; if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.then(() => c.classList.add('is-play')).catch(() => {}); };
  const off = (c) => { const v = $('video', c); if (!v) return; c.classList.remove('is-play'); v.pause(); };
  if (canHover) cards.forEach((c) => { c.addEventListener('pointerenter', () => on(c)); c.addEventListener('pointerleave', () => off(c)); });
  else { const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? on(e.target) : off(e.target))), { threshold: 0.75 }); cards.forEach((c) => io.observe(c)); }
}

// a film that plays while it is on screen (case-study headers)
const films = $$('video[data-autoplay]');
if (films.length && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.then(() => v.classList.add('is-on')).catch(() => {}); } else v.pause(); }), { threshold: 0.3 });
  const go = () => films.forEach((v) => io.observe(v));
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
}

// tall captures scroll on hover: tell CSS how tall the window is
const sizeScrollers = () => $$('.phone, .scroller, [data-vh]').forEach((el) => el.style.setProperty('--vh', el.clientHeight + 'px'));
sizeScrollers(); addEventListener('resize', sizeScrollers, { passive: true });

// FAQ: one open at a time
$$('.faq').forEach((f) => { const ds = $$('details', f); ds.forEach((d) => d.addEventListener('toggle', () => { if (d.open) ds.forEach((o) => { if (o !== d) o.open = false; }); })); });

// enquiry form (Web3Forms, as on the previous site)
const form = $('[data-enquiry]');
if (form) {
  const msg = $('[data-form-msg]', form), btn = $('button[type=submit]', form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('botcheck')) return;
    const name = String(fd.get('name') || '').trim(), mail = String(fd.get('email') || '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(mail)) { msg.textContent = 'Please add your name and a valid email address.'; return; }
    const key = form.dataset.key;
    if (!key) { location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Website enquiry from ' + name)}&body=${encodeURIComponent(String(fd.get('message') || ''))}`; return; }
    msg.textContent = 'Sending…'; btn.disabled = true;
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ access_key: key, subject: 'New QuantWeb enquiry — ' + name, from_name: 'QuantWeb website', name, email: mail, phone: String(fd.get('phone') || ''), message: String(fd.get('message') || ''), page: location.pathname }) });
      const j = await r.json();
      if (j.success) { form.reset(); msg.textContent = 'Thanks. Your enquiry has been sent.'; } else throw new Error('failed');
    } catch { msg.textContent = `That did not send. Please email ${form.dataset.email} instead.`; }
    btn.disabled = false;
  });
}
