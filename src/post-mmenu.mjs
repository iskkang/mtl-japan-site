// Adds a collapsible mobile menu (hamburger) to every built page header, mirroring the desktop nav.
// Idempotent: pages that already have it are skipped. Run at the end of build.mjs and build-intel.mjs.
import fs from 'fs';
import path from 'path';
const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
{
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['src', 'node_modules', '.git', 'scripts', '.github'].includes(e.name) ? [] : walk(path.join(d, e.name))) : e.name === 'index.html' ? [path.join(d, e.name)] : []);
  let n = 0;
  for (const f of walk(out)) {
    let h = fs.readFileSync(f, 'utf8');
    if (h.includes('class="mmenu"')) continue;
    const nav = h.match(/<nav class="mn[^"]*"([^>]*)>([\s\S]*?)<\/nav>/);
    if (!nav) continue;
    const hd = h.slice(h.indexOf('<header'), h.indexOf('</header>'));
    const cta = hd.match(/<a class="btn pri" href="([^"]+)">([^<]+)<\/a>/);
    const label = (nav[1].match(/aria-label="([^"]*)"/) || [, 'Menu'])[1];
    const links = nav[2].replace(/ aria-current="page"/g, '') + (cta ? `<a class="mm-ct" href="${cta[1]}">${cta[2]}</a>` : '');
    const cur = nav[2].match(/<a href="([^"]+)" aria-current="page"/);
    const menu = `<details class="mmenu"><summary aria-label="${label}"><span></span><span></span><span></span></summary><nav aria-label="${label}" onclick="if(event.target.closest('a'))this.parentNode.open=false">${cur ? links.replace(`<a href="${cur[1]}"`, `<a href="${cur[1]}" aria-current="page"`) : links}</nav></details>`;
    const at = h.indexOf('</div></header>') >= 0 ? h.indexOf('</div></header>') : -1;
    if (at < 0) continue;
    h = h.slice(0, at) + menu + h.slice(at);
    fs.writeFileSync(f, h); n++;
  }
  console.log('mobile menu', n, 'pages');
}

