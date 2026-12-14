// node scripts/record-tours.mjs OUTDIR key [key...]   then: bash scripts/encode-tours.sh OUTDIR key [key...]
// Records a short, scripted visit to a live client site: a visible pointer moves, clicks real links and
// scrolls slowly. Nothing is typed or submitted; only menus, tabs and page links are clicked.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(`${homedir()}/.cache/client-site-signature/package.json`);
const puppeteer = require('puppeteer-core');
const out = process.argv[2];
const keys = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

// runs in every page before its own scripts: a pointer that follows the mouse, and no cookie banners
const inject = () => {
  const make = () => {
    if (!document.documentElement || document.getElementById('__qwcur')) return;
    const st = document.createElement('style');
    st.textContent = '[class*="cookie" i],[id*="cookie" i],[class^="cky-"],[class*=" cky-"],[id^="cky"],[class*="consent" i],[id*="consent" i]{display:none!important}' +
      '#__qwcur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:0;height:0}' +
      '#__qwcur svg{position:absolute;left:-4px;top:-3px;width:30px!important;height:30px!important;max-width:none!important;max-height:none!important;display:block!important;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}' +
      '#__qwcur i{display:block!important;max-width:none!important;box-sizing:border-box;position:absolute;left:-23px;top:-23px;width:46px;height:46px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.45),inset 0 0 0 1.5px rgba(0,0,0,.45);opacity:0;transform:scale(.2)}' +
      '#__qwcur i.go{animation:__qwr .5s ease-out}@keyframes __qwr{0%{opacity:.95;transform:scale(.2)}100%{opacity:0;transform:scale(1)}}';
    document.documentElement.appendChild(st);
    const c = document.createElement('div'); c.id = '__qwcur';
    c.innerHTML = '<i></i><svg viewBox="0 0 24 24"><path d="M4 2.5v17l4.6-4.3 2.9 6.6 2.9-1.3-2.9-6.5h6.3z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    let x = 900, y = 520;
    try { const s = sessionStorage.getItem('__qwcur'); if (s) [x, y] = s.split(',').map(Number); } catch (e) {}
    const put = () => { c.style.transform = `translate(${x}px,${y}px)`; };
    put();
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; put(); try { sessionStorage.setItem('__qwcur', x + ',' + y); } catch (e2) {} }, true);
    addEventListener('mousedown', () => { const r = c.firstChild; r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); }, true);
  };
  make();
  document.addEventListener('readystatechange', make);
  document.addEventListener('DOMContentLoaded', make);
};

// our own recorder: keep every frame Chrome paints with the time it was painted, so the film plays at true speed
const startRec = async (p, dir) => {
  mkdirSync(dir, { recursive: true });
  const cdp = await p.createCDPSession();
  const frames = []; let n = 0;
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    const f = `f${String(++n).padStart(5, '0')}.jpg`;
    writeFileSync(`${dir}/${f}`, Buffer.from(data, 'base64'));
    frames.push([f, metadata.timestamp, Date.now()]);
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 93, everyNthFrame: 1 });
  return { stop: async () => {
    await cdp.send('Page.stopScreencast').catch(() => {});
    const lastF = frames[frames.length - 1]; const end = lastF ? lastF[1] + (Date.now() - lastF[2]) / 1000 : 0;
    let list = '';
    frames.forEach(([f, t], i) => { const d = Math.max(0.001, (i + 1 < frames.length ? frames[i + 1][1] : Math.max(t + 0.04, end)) - t); list += `file '${f}'\nduration ${d.toFixed(4)}\n`; });
    if (frames.length) list += `file '${frames[frames.length - 1][0]}'\n`;
    writeFileSync(`${dir}/list.txt`, list);
    return { frames: frames.length, secs: frames.length ? end - frames[0][1] : 0 };
  } };
};

const kit = (p) => {
  let cx = 900, cy = 520;
  const log = (...a) => console.log('   ', ...a);
  const move = async (x, y, ms = 850) => {
    const n = Math.max(2, Math.round(ms / 16)), sx = cx, sy = cy, t0 = Date.now();
    const dx = x - sx, dy = y - sy, len = Math.hypot(dx, dy) || 1, bow = Math.min(46, len * 0.12);
    for (let i = 1; i <= n; i++) {
      const u = ease(i / n), k = Math.sin(Math.PI * u) * bow;
      await p.mouse.move(sx + dx * u + (-dy / len) * k, sy + dy * u + (dx / len) * k);
      const w = t0 + (ms * i) / n - Date.now(); if (w > 0) await sleep(w);
    }
    cx = x; cy = y;
  };
  const locate = (target, nth = 0) => p.evaluate((target, nth) => {
    let els;
    if (target.startsWith('css:')) els = [...document.querySelectorAll(target.slice(4))];
    else { const re = new RegExp(target, 'i'); els = [...document.querySelectorAll('a,button,label,summary,[role=button],.clickable')].filter((e) => re.test((e.innerText || '').trim().replace(/\s+/g, ' '))); }
    els = els.filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 4 && r.height > 4 && r.bottom > 20 && r.top < innerHeight - 20 && r.right > 0 && r.left < innerWidth && s.visibility !== 'hidden' && s.display !== 'none'; });
    const e = els[nth]; if (!e) return null; const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }, target, nth);
  const hover = async (target, { nth = 0, ms = 850, at = [0.5, 0.5] } = {}) => {
    const b = await locate(target, nth); if (!b) { log('NOT FOUND', target); return false; }
    await move(b.x + (at[0] - 0.5) * b.w, b.y + (at[1] - 0.5) * b.h, ms); return true;
  };
  const press = async () => { await p.mouse.down(); await sleep(70); await p.mouse.up(); };
  const click = async (target, { nth = 0, ms = 850, nav = false, pause = 280, settle = 900, at } = {}) => {
    if (!(await hover(target, { nth, ms, at }))) return false;
    await sleep(pause);
    if (nav) { await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => log('nav timeout', target)), press()]); await sleep(settle); }
    else await press();
    return true;
  };
  const scroll = async (px, ms) => {
    const n = Math.max(2, Math.round(ms / 33)), t0 = Date.now(); let done = 0;
    for (let i = 1; i <= n; i++) {
      const target = Math.round(px * ease(i / n)), d = target - done; done = target;
      if (d) await p.mouse.wheel({ deltaY: d });
      const w = t0 + (ms * i) / n - Date.now(); if (w > 0) await sleep(w);
    }
  };
  return { p, move, hover, click, press, scroll, hold: sleep, log };
};

const TOURS = {
  // the hand swaps lures, then Shop > Sinkers so the oval page change shows
  goldtrop: {
    url: 'https://goldtropfishing.com/',
    pre: async (t) => {
      await t.p.waitForFunction(() => { const h = [...document.querySelectorAll('.hero__hand')]; return h[2] && h[2].classList.contains('is-on'); }, { timeout: 30000, polling: 100 });
      await sleep(5200 - 2700);
    },
    run: async (t) => {
      await t.hold(2700 + 2500);                                  // blue mackerel popper, then the green one rises
      await t.hover('css:[data-mega-toggle]', { ms: 950 });           // the shop menu opens on hover
      await t.hold(1100);
      await t.click('css:a.mtile[href*="sinker"]', { ms: 900, pause: 420, nav: true, settle: 1400 });
      await t.move(760, 470, 700);
      await t.scroll(520, 3800);
      await t.hold(900);
    },
  },
  voyager: {
    url: 'https://voyagercamperconversions.com/',
    run: async (t) => {
      await t.hold(2300);
      await t.click('Browse the stock', { ms: 1000, nav: true, settle: 1500 });
      await t.move(700, 520, 700);
      await t.scroll(430, 3200);
      await t.hold(400);
      await t.click('css:a[href^="listing-"]', { ms: 900, nav: true, settle: 1600, at: [0.5, 0.35] });
      await t.move(820, 560, 700);
      await t.scroll(380, 3000);
      await t.hold(700);
    },
  },
  // the wedding builder: pick another venue and add music, and the total changes
  asteria: {
    url: 'https://asteria-events.com/',
    run: async (t) => {
      await t.hold(2300);
      await t.click('Try the builder', { ms: 950 });
      await t.hold(1900);
      await t.click('Avenue House', { ms: 950, pause: 350 });
      await t.hold(1500);
      await t.scroll(600, 3300);
      await t.click('Live band & DJ', { ms: 850, pause: 350 });
      await t.hold(1300);
      await t.click('Bridal party bouquets', { ms: 850, pause: 300 });
      await t.hold(1700);
    },
  },
  loughside: {
    url: 'https://www.loughsideboatsales.co.uk/',
    run: async (t) => {
      await t.hold(2000);
      await t.move(760, 430, 600);
      await t.scroll(640, 3900);
      await t.hold(600);
      await t.hover('Detailing Professional', { ms: 750 });
      await t.hold(500);
      await t.click('Boats for Sale Browse', { ms: 700, nav: true, settle: 1400 });
      await t.move(700, 500, 600);
      await t.scroll(380, 2700);
      await t.hold(500);
    },
  },
  jaggerz: {
    url: 'https://jaggerztakeaway.co.uk/',
    run: async (t) => {
      await t.hold(2100);
      await t.move(760, 470, 600);
      await t.scroll(900, 4800);
      await t.hold(600);
      await t.click('^MENU$', { ms: 900 });
      await t.hold(1600);
      await t.click('^LUNCH$', { ms: 800, pause: 320 });
      await t.hold(1900);
    },
  },
  boxedfresh: {
    url: 'https://boxed-fresh.vercel.app/',
    run: async (t) => {
      await t.hold(2300);
      await t.click('See the menu', { ms: 950, nav: true, settle: 1500 });
      await t.move(700, 500, 700);
      await t.scroll(360, 2800);
      await t.hold(400);
      await t.click('css:.dish.clickable', { ms: 900, pause: 350 });
      await t.hold(2400);
    },
  },
  // not in the hero: a plain, slow scroll for the work card and the case-study header
  bluepalm: {
    url: 'https://www.bluepalmproperty.co.uk/',
    run: async (t) => {
      await t.hold(3400); // the intro plays as the page opens
      await t.move(760, 480, 600);
      await t.scroll(1050, 5200);
      await t.hold(500);
      await t.hover('View apartment', { ms: 750 });
      await t.hold(400);
      await t.click('View apartment', { ms: 600, nav: true, settle: 1700 });
      await t.move(700, 480, 600);
      await t.scroll(520, 3400);
      await t.hold(700);
    },
  },
  dreamhome: { url: 'https://dreamhomemortgages.co.uk/', run: async (t) => { await t.hold(1800); await t.move(820, 480, 500); await t.scroll(2300, 12500); await t.hold(900); } },
  rs1: { url: 'https://rs1.uk/', run: async (t) => { await t.hold(1800); await t.move(820, 480, 500); await t.scroll(2300, 12500); await t.hold(900); } },
};

const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', '--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=metal'] });
for (const key of keys) {
  const tour = TOURS[key]; if (!tour) { console.log('no tour', key); continue; }
  try {
    const p = await b.newPage();
    await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await p.setBypassCSP(true);                                    // so the pointer's own styles apply on sites with strict headers
    await p.evaluateOnNewDocument(inject);
    const t = kit(p);
    await p.goto(tour.url, { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
    await sleep(2500);
    await p.mouse.move(900, 520);
    if (tour.pre) await tour.pre(t);
    const t0 = Date.now();
    const rec = await startRec(p, `${out}/${key}`);
    await tour.run(t);
    const r = await rec.stop();
    console.log('ok', key, ((Date.now() - t0) / 1000).toFixed(1) + 's', r.frames + ' frames over ' + r.secs.toFixed(1) + 's', p.url());
    await p.close();
  } catch (e) { console.log('fail', key, String(e).slice(0, 200)); }
}
await b.close();
