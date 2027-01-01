// The English-only site, tested on the built site: the old /en/... and removed addresses redirect to their pages, a missing
// address under /en/ ends at the same address without /en, every page is lang="en" dir="ltr" with left-to-right code, no
// language button or automatic redirect is left, phones have no horizontal scroll, search finds English pages, the download
// page links the compiler and the editor, and the security policy holds. Runs in an Xvfb container (npm run test:lang), never
// on the desktop.
import { chromium } from 'playwright';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveDist } from './lib/serve.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const server = await serveDist(0, { quality: 1 });
const base = server.url;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || (existsSync(chromium.executablePath()) ? undefined : '/bin/chromium') });
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36';
let fails = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fails++; };
const ctxFor = (opts) => browser.newContext({ userAgent: UA, ...opts });
const pathOf = (u) => new URL(u).pathname;

// Content pages and redirect pages, told apart by the redirect page's own markup.
const pages = [], redirects = [];
const walk = (d, rel) => {
  for (const f of readdirSync(d)) {
    const p = d + '/' + f;
    if (statSync(p).isDirectory()) { if (f !== 'pagefind' && f !== '_astro') walk(p, rel + f + '/'); }
    else if (f === 'index.html') {
      const to = /<title>Redirecting to: ([^<]+)<\/title>/.exec(readFileSync(p, 'utf8'));
      (to ? redirects : pages).push(to ? ['/' + rel, to[1]] : '/' + rel);
    }
  }
};
walk(dist, '');

// 1) Every redirect, followed in the browser, lands on its page.
{
  const ctx = await ctxFor({ locale: 'en-US' });
  const page = await ctx.newPage();
  const bad = [];
  // Three tabs share the list. The address is what is tested, so the wait ends when the new page is committed, not when
  // it has finished loading (the error catalogue is large).
  const queue = [...redirects];
  const follow = async (tab) => {
    for (let next; (next = queue.shift()); ) {
      const [from, to] = next;
      await tab.goto(base + from, { waitUntil: 'commit' });
      await tab.waitForURL((u) => pathOf(u.toString()) === to, { timeout: 30000, waitUntil: 'commit' }).catch(() => {});
      if (pathOf(tab.url()) !== to) {
        bad.push(`${from} → ${pathOf(tab.url())} (expected ${to})`);
        tab = await ctx.newPage(); // a late redirect in the old tab must not interrupt the next address
      }
    }
  };
  await Promise.all([page, await ctx.newPage(), await ctx.newPage()].map(follow));
  check(`Redirects: ${redirects.length} old addresses land on their pages`, bad.length === 0 && redirects.length > 0, bad.slice(0, 5).join(' | '));
  const must = [['/en/', '/'], ['/en/learn/print/', '/learn/print/'], ['/en/docs/stdlib/collections/', '/docs/stdlib/collections/'], ['/en/support/', '/support/'],
    ['/en/docs/performance/', '/docs/performance/'], ['/en/docs/whats-new/', '/docs/whats-new/'], ['/docs/memory/refcount/', '/docs/memory/'], ['/license/en/', '/license/'], ['/license/arabic/', '/license/'], ['/docs/migration/errors/', '/docs/migration/to-0-19/'], ['/docs/migration/to-0-11/', '/docs/migration/to-0-19/']];
  for (const [from, to] of must) {
    await page.goto(base + from, { waitUntil: 'load' });
    await page.waitForURL((u) => pathOf(u.toString()) === to, { timeout: 3000 }).catch(() => {});
    check(`Redirect: ${from} → ${to}`, pathOf(page.url()) === to, pathOf(page.url()));
  }
  await ctx.close();
}

// 2) Missing addresses: the server (like GitHub Pages) serves 404.html; under /en/ it moves on to the same path without /en.
for (const [name, from, want] of [
  ['a missing address under /en/ moves to the same path without /en', '/en/no-such-page/', '/no-such-page/'],
  ['a missing address stays and shows «Page not found»', '/no-such-page/', '/no-such-page/'],
]) {
  const ctx = await ctxFor({ locale: 'en-US' });
  const page = await ctx.newPage();
  await page.goto(base + from, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  const h1 = (await page.locator('h1').first().textContent())?.trim();
  check(`Not found: ${name}`, pathOf(page.url()) === want && h1 === 'Page not found', `${pathOf(page.url())} «${h1}»`);
  await ctx.close();
}

// 3) An Arabic browser is not redirected anywhere, and nothing of the old language machinery is left.
{
  const ctx = await ctxFor({ locale: 'ar' });
  const page = await ctx.newPage();
  await page.goto(base + '/learn/print/', { waitUntil: 'load' });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ button: document.querySelectorAll('.lang-switch, starlight-lang-select').length, script: [...document.scripts].some((s) => /lang-redirect/.test(s.src)) }));
  check('An Arabic browser stays on the page; no language button, no redirect script', pathOf(page.url()) === '/learn/print/' && !r.button && !r.script, JSON.stringify(r));
  await ctx.close();
}

// 4) Direction, code direction and phones on every content page, and 6) the security policy.
const ctx = await ctxFor({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, locale: 'en-US' });
const page = await ctx.newPage();
const csp = []; page.on('console', (m) => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(`${page.url()}: ${m.text()}`); });
const pageErrs = []; page.on('pageerror', (e) => pageErrs.push(`${page.url()}: ${e.message}`));
const dirBad = [], overflow = [], codeBad = [];
for (const p of pages) {
  await page.goto(base + p, { waitUntil: 'load' });
  const r = await page.evaluate(() => {
    const h = document.documentElement, m = document.querySelector('main');
    const code = [...document.querySelectorAll("pre[data-language='meem']")].filter((e) => getComputedStyle(e).direction !== 'ltr').length;
    return { lang: h.lang, dir: h.dir, cs: m ? getComputedStyle(m).direction : '', code, over: h.scrollWidth - h.clientWidth };
  });
  if (r.lang !== 'en' || r.dir !== 'ltr' || r.cs !== 'ltr') dirBad.push(`${p} ${JSON.stringify(r)}`);
  if (r.code) codeBad.push(`${p} (${r.code})`);
  if (r.over > 1) overflow.push(`${p} (+${r.over}px)`);
}
check(`Direction: ${pages.length} pages are lang="en" dir="ltr"`, dirBad.length === 0, dirBad.slice(0, 5).join(' | '));
check('Meem code blocks are left to right', codeBad.length === 0, codeBad.slice(0, 5).join(' | '));
check(`Phones: ${pages.length} pages at 360 px wide with no horizontal scroll`, overflow.length === 0, overflow.join(', '));
check('Security policy: no violation', csp.length === 0, csp.slice(0, 3).join(' | '));
check('No JavaScript errors', pageErrs.length === 0, pageErrs.slice(0, 3).join(' | '));
await ctx.close();

// 4b) The redesign: at most five header links, the home title, no Arabic on the home page, and the Arabic licence
// reachable only by its address (no link in the header, the sidebar menu or the footer).
{
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const r = await pg.evaluate(() => ({
    nav: [...document.querySelectorAll('.top-nav a')].map((a) => a.textContent.trim()),
    title: document.title,
    arabic: /[\u0600-\u06FF]/.test(document.body.innerText),
    errors: document.body.innerText.includes('Simple, explicit error handling') && !!document.querySelector('main a[href="/docs/understand/errors/"]'),
    openSource: document.body.innerText.includes('Open source (Apache-2.0)') && ['meem-compiler', 'meem-vscode', 'meem-editor'].every((r) => document.querySelector(`.site-footer a[href="https://github.com/Malk-Aldawsari/${r}"]`)),
    arabicLicence: document.querySelectorAll('header a[href^="/license/arabic"], .site-footer a[href^="/license/arabic"], .section-nav a[href^="/license/arabic"]').length,
  }));
  check('Header: at most five links', r.nav.length > 0 && r.nav.length <= 5, r.nav.join(', '));
  check('Home page and footer: «Open source (Apache-2.0)» and both source links', r.openSource, JSON.stringify(r.openSource));
  check('Home page: the error handling feature links to its guide', r.errors, JSON.stringify(r.errors));
  check('Home title', r.title === 'Meem: a simple, statically typed systems language', r.title);
  check('Home page: no Arabic text, no link to the Arabic licence', !r.arabic && !r.arabicLicence, JSON.stringify(r));
  await c.close();
}

// 5) The download page: the compiler 0.24.0 and both editor 0.6.0 files are linked, and nothing is left disabled.
{
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/download/', { waitUntil: 'load' });
  const r = await pg.evaluate(() => ({
    compiler: [...document.querySelectorAll('a[href]')].filter((a) => /meem-0\.24\.0-linux-x86_64\.tar\.xz$/.test(a.getAttribute('href'))).length,
    editorLinks: [...document.querySelectorAll('a[href]')].filter((a) => /meem-editor_0\.6\.0/.test(a.getAttribute('href'))).length,
    editorShown: document.querySelectorAll('.dl-disabled[aria-disabled="true"]').length,
  }));
  check('Download: compiler 0.24.0 and editor 0.6.0 (deb, AppImage) linked, none disabled', r.compiler >= 1 && r.editorLinks >= 2 && r.editorShown === 0, JSON.stringify(r));
  await c.close();
}

// 5b) The VS Code page: reachable from the header, the home page and the download page; the download button; every
// picture loads, has a text alternative, and on a phone its own crop at a readable scale.
{
  const vsix = 'https://github.com/Malk-Aldawsari/meem-vscode/releases/latest/download/meem.vsix';
  for (const viewport of [{ width: 360, height: 740 }, { width: 1280, height: 800 }]) {
    const c = await ctxFor({ locale: 'en-US', viewport });
    const pg = await c.newPage();
    const from = [];
    for (const p of ['/', '/download/']) {
      await pg.goto(base + p, { waitUntil: 'load' });
      from.push(await pg.evaluate(() => !!document.querySelector('main a[href="/vscode/"]') && !!document.querySelector('.top-nav a[href="/vscode/"]') && !!document.querySelector('.site-footer a[href$="/meem-feedback/issues"]')));
    }
    await pg.goto(base + '/vscode/', { waitUntil: 'load' });
    const r = await pg.evaluate(async (vsix) => {
      const imgs = [...document.querySelectorAll('main .shot img, main .vsix-icon')];
      for (const i of imgs) { i.loading = 'eager'; await i.decode().catch(() => {}); }
      return {
        button: document.querySelector('.vscode-button')?.getAttribute('href') === vsix,
        steps: [...document.querySelectorAll('main ol.sl-steps > li')].map((li) => li.querySelectorAll('img').length),
        imgs: imgs.map((i) => ({ src: i.currentSrc.split('/').pop(), ok: i.naturalWidth > 0 && (i.alt ?? '').length > 10, scale: +(i.getBoundingClientRect().width / i.naturalWidth).toFixed(2) })),
        version: /\b0\.\d+\.\d+\b/.test(document.querySelector('main').innerText),
      };
    }, vsix);
    const phone = viewport.width < 640;
    const good = r.imgs.length === 8 && r.imgs.every((i) => i.ok && i.scale >= 0.55 && (i.src === 'icon.webp' || i.src.endsWith(phone ? '-phone.webp' : '-wide.webp')));
    check(`VS Code page at ${viewport.width} px: linked, button, four steps with a picture each, readable pictures, no version number`, from.every(Boolean) && r.button && r.steps.length === 4 && r.steps.every((n) => n === 1) && good && !r.version, JSON.stringify({ from, ...r }));
    await c.close();
  }
}

// 5c) Memory safety: the home section and the page show both examples, with the compiler's own message; the claim is always
// followed by a link to what is not guaranteed, and no page claims more than that.
{
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  const CLAIM = 'Memory-safe outside danger blocks';
  for (const [p, scope] of [['/', '.memory'], ['/memory-safety/', 'main']]) {
    await pg.goto(base + p, { waitUntil: 'load' });
    const r = await pg.evaluate(([scope, claim]) => {
      const el = document.querySelector(scope), t = el?.innerText ?? '';
      return {
        claim: t.includes(claim),
        limits: !!el?.querySelector('a[href$="#what-is-not-guaranteed"]'),
        error: t.includes("[semantic error E0627] line 5:11 - 'a' is used after it moved to 'b' on line 3. write copy(a) on that line"),
        grows: t.includes('1000 squares, the last is 998001'),
        left: [...(el?.querySelectorAll('.meem-output pre .line') ?? [])].every((l) => getComputedStyle(l).textAlign === 'left'),
      };
    }, [scope, CLAIM]);
    check(`Memory safety on ${p}: the claim, the link to its limits, both examples`, Object.values(r).every(Boolean), JSON.stringify(r));
  }
  await c.close();
  const text = (p) => (/<main[\s\S]*<\/main>/.exec(readFileSync(path.join(dist, p, 'index.html'), 'utf8'))?.[0] ?? '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  const SLOGAN = 'Safety without the complexity.';
  check(`«${SLOGAN}» on the home page and on /memory-safety/`, ['', 'memory-safety'].every((p) => text(p).includes(SLOGAN)));
  const wrong = ['', 'memory-safety', 'docs/memory/guarantees'].filter((p) => /\bimpossible\b|100\s?%|\b(Rust|Zig|Python|Java|C\+\+)\b/.test(text(p)));
  check('The memory pages make no absolute claim and compare with no other language', wrong.length === 0, wrong.join(', '));
  const claims = pages.filter((p) => /100\s?% (memory[- ])?safe|zero bugs/i.test(readFileSync(path.join(dist, p, 'index.html'), 'utf8').replace(/<[^>]+>/g, ' ')));
  check('No page says «100% safe» or «zero bugs»', claims.length === 0, claims.join(', '));
}

// 7) Search finds English pages.
for (const [q, want] of [['allocator', '/learn/allocators/'], ['tic-tac-toe', '/learn/projects/tictactoe/'], ['collections', '/docs/stdlib/collections/']]) {
  const c = await ctxFor({ locale: 'en-US' });
  const pg = await c.newPage();
  await pg.goto(base + '/', { waitUntil: 'load' });
  const top = await pg.evaluate(async (query) => {
    const pf = await import('/pagefind/pagefind.js'); await pf.init();
    const r = await pf.search(query); const out = [];
    for (const x of r.results.slice(0, 5)) out.push((await x.data()).url);
    return out;
  }, q);
  check(`Search: «${q}» finds ${want} in the first five`, top.includes(want), top.join(' '));
  await c.close();
}
await browser.close();
await server.close?.();
console.log(fails ? `[lang] ${fails} failures` : '[lang] all passed');
process.exit(fails ? 1 : 0);
