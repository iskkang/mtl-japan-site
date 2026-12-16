// Adds the mobile-only bottom CTA bar (phone + quote) to every built page.
// The header's お問い合わせ button is hidden below 600px, so this keeps a one-tap way to contact.
// Idempotent: pages that already have it are skipped. Run at the end of build.mjs and build-intel.mjs.
import fs from 'fs';
import path from 'path';
import { D } from './dict.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const LANG_KEY = { ja: 'ja', en: 'en', 'zh-Hans': 'zh', zh: 'zh', ko: 'ko', ru: 'ru' };
const TEL_DISPLAY = '03-6284-4506';
const TEL_HREF = 'tel:+81362844506';

const PHONE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.8 3.9 4.6 4.8c-1.1.5-1.7 1.7-1.5 2.9.8 6.7 5.5 11.4 12.2 12.2 1.2.2 2.4-.4 2.9-1.5l.9-2.2-4.2-1.8-1.4 1.9a12.4 12.4 0 0 1-5.1-5.1l1.9-1.4-1.8-4.2Z"/></svg>';

export function mctaHtml(lang, contactHref) {
  const t = (D[LANG_KEY[lang]] || D.ja);
  return `<nav class="mcta" aria-label="${t.mcta_aria}"><a class="mcta-t" href="${TEL_HREF}" aria-label="${t.mcta_tel} ${TEL_DISPLAY}">${PHONE}<span>${TEL_DISPLAY}</span></a><a class="mcta-q" href="${contactHref}"><span>${t.mcta_quote}</span></a></nav>`;
}

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory()
  ? (['src', 'node_modules', '.git', 'scripts', '.github'].includes(e.name) ? [] : walk(path.join(d, e.name)))
  : e.name === 'index.html' ? [path.join(d, e.name)] : []);

let n = 0;
for (const f of walk(out)) {
  let h = fs.readFileSync(f, 'utf8');
  if (h.includes('class="mcta"')) continue;
  if (!h.includes('</body>')) continue;
  const lang = (h.match(/<html lang="([^"]+)"/) || [, 'ja'])[1];
  // Land the quote button on the contact form of the page's own language.
  const home = { ja: '', en: '/en', zh: '/zh', ko: '/ko', ru: '/ru' }[(lang === 'zh-Hans' ? 'zh' : lang)] ?? '';
  const href = h.includes('id="contact"') ? '#contact' : `${home}/#contact`;
  h = h.replace('</body>', mctaHtml(lang, href) + '\n</body>');
  fs.writeFileSync(f, h); n++;
}
console.log('mobile CTA bar', n, 'pages');
