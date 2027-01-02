// Builds the two Russian service landing pages: /ru/sea-freight/ and /ru/air-freight/
// Same CSS and header/footer as /ru/, so the mobile menu (post-mmenu.mjs) and the sticky
// mobile CTA (post-mcta.mjs) are added to these pages by build.mjs as for every other page.
import fs from 'fs';
import path from 'path';
import { RU_PAGES } from './ru-modes.mjs';
import { BASE, esc, out, css, ld, PAGE_CSS } from './page-shell.mjs';

const LANGS = [
  ['/', 'ja', '日本語'], ['/en/', 'en', 'English'], ['/zh/', 'zh-Hans', '中文'], ['/ko/', 'ko', '한국어'], ['/ru/', 'ru', 'Русский'],
];

const LANG_MENU = `<details class="lang"><summary><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>Русский</span></summary><nav aria-label="Language">${
  LANGS.map(([href, hl, name]) => `<a href="${href}" hreflang="${hl}" lang="${hl}"${href === '/ru/' ? ' aria-current="page"' : ''}>${name}</a>`).join('')
}</nav></details>`;

const header = cur => `<header><div class="hd">
<a class="logo" href="/ru/#top" aria-label="MTL JAPAN — главная"><img src="/logo.png" alt="MTL" width="124" height="35"><span><b>MTL JAPAN</b><small>Экспедитор, Токио</small></span></a>
<nav class="mn" aria-label="Главное меню"><a href="/ru/">Обзор</a>${RU_PAGES.map(p => `<a href="/${p.slug}/"${p.slug === cur ? ' aria-current="page"' : ''}>${p.slug === 'ru/sea-freight' ? 'Морские перевозки' : 'Авиаперевозки'}</a>`).join('')}<a href="/ru/#lcl">Сборные грузы</a><a href="/ru/#company">О компании</a></nav>
${LANG_MENU}
<a class="btn pri" href="/ru/#contact">Связаться</a>
</div></header>`;

const footer = `<footer class="band"><div class="wrap">
<div><img class="flock" src="/mipu-logo-wave.png" alt="MTL JAPAN × MYAKU" width="172" height="125" loading="lazy" decoding="async"><b>MTL JAPAN CO., LTD.</b><br>7F Kudanshita ASN Bldg., 1-4-4 Kudankita, Chiyoda-ku, Tokyo 102-0073, Japan<br>TEL +81-3-6284-4506 ／ sales_japan@mtlship.com</div>
<div><nav class="lsw" aria-label="Language">${LANGS.map(([href, hl, name]) => `<a href="${href}" hreflang="${hl}" lang="${hl}"${href === '/ru/' ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>© MTL JAPAN CO., LTD.</div>
</div></footer>`;

const EXTRA_CSS = `
.facts2 th{width:13.5em;vertical-align:top}
.modtable td:first-child{font-weight:700}
@media(max-width:600px){.modtable td:first-child{font-weight:700}}
`;

const head = p => {
  const url = `${BASE}/${p.slug}/`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: `${BASE}/ru/` },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: p.serviceType, name: p.h1, description: p.desc, url,
      areaServed: p.areaServed, availableLanguage: ['ru', 'ja', 'en', 'ko', 'zh'],
      provider: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: `${BASE}/`, telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com',
        address: { '@type': 'PostalAddress', streetAddress: '7F Kudanshita ASN Bldg., 1-4-4 Kudankita', addressLocality: 'Chiyoda-ku', addressRegion: 'Tokyo', postalCode: '102-0073', addressCountry: 'JP' } } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<script defer src="/mtl-analytics-v2.js"></script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:locale" content="ru_RU">
<meta property="og:image" content="${p.ogImage}">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(o => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://images.unsplash.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;700;800;900&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:"Noto Sans",system-ui,sans-serif;--fh:"Noto Sans",system-ui,sans-serif}
${css}
${PAGE_CSS}${EXTRA_CSS}
</style>
</head>`;
};

const faqHtml = items => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

const sec = (s, i) => `<section class="band"${s.bg ? ' style="background:var(--soft)"' : ''}><div class="wrap">
<p class="kick">${esc(s.kick)}</p>
<h2>${esc(s.h2)}</h2>
${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}
<div class="grid3">
${s.cards.map(([h, b], n) => `<article class="card"${s.bg ? ' style="background:var(--bg)"' : ''}><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>${s.note ? `\n<p class="note">${esc(s.note)}</p>` : ''}
</div></section>`;

const build = p => {
  const url = `${BASE}/${p.slug}/`;
  const main = `<main id="top">

<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/ru/">MTL JAPAN</a> ／ ${esc(p.crumb)}</p>
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="${p.btnPri[1]}">${esc(p.btnPri[0])}</a><a class="btn sec" href="${p.btnSec[1]}">${esc(p.btnSec[0])}</a></div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">Кратко</p>
<h2>${esc(p.crumb)}: основные условия</h2>
<table class="facts2"><tbody>
${p.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
</tbody></table>
<p class="note">${esc(p.factsNote)}</p>
</div></section>

${p.sections.map(sec).join('\n\n')}

<section class="band"><div class="wrap">
<p class="kick">${esc(p.table.kick)}</p>
<h2>${esc(p.table.h2)}</h2>
<table class="modtable">
<thead><tr>${p.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.table.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.table.head[i])}"${i === 0 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.table.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(p.cargo.kick)}</p>
<h2>${esc(p.cargo.h2)}</h2>
<p class="lead">${esc(p.cargo.lead)}</p>
<div class="grid3">
${p.cargo.cards.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(p.steps.kick)}</p>
<h2>${esc(p.steps.h2)}</h2>
<div class="steps">${p.steps.items.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(p.faq.kick)}</p>
<h2>${esc(p.faq.h2)}</h2>
${faqHtml(p.faq.items)}
<h3 style="margin-top:40px">Смотрите также</h3>
<div class="rel">${p.related.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('')}</div>
</div></section>

<section class="band ctab" id="contact"><div class="wrap">
<h2>${esc(p.cta.h2)}</h2>
<p class="lead">${esc(p.cta.lead)}</p>
<div class="ctas"><a class="btn pri" href="/ru/#contact">Открыть форму запроса</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">+81-3-6284-4506</a></div>
</div></section>

</main>`;

  return head(p) + '\n<body>\n' + header(p.slug) + '\n' + main + '\n\n' + footer + '\n</body>\n</html>\n';
};

for (const p of RU_PAGES) {
  const html = build(p);
  const dir = path.join(out, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(p.slug, (Buffer.byteLength(html) / 1024).toFixed(1) + 'KB');
}
