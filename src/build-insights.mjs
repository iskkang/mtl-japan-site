// Builds /insights/ (Market Insights, 「市場レポート」):
//   /insights/  /insights/stats/  /insights/cis-logistics/  /insights/practice/   — all five languages
//   /insights/{slug}/                                                             — articles, in the
//     languages listed in articles.mjs (PR-1: one Japanese sample article)
// Copy: insights/i18n.mjs (5 langs) + insights/categories.mjs; articles: insights/articles.mjs.
// JA pages use page-shell.mjs (same header/footer/fonts as the other Japanese landing pages);
// the other four use i18n-shell.mjs. Runs before build-intel.mjs so its mobile menu / CTA passes
// also pick up these pages.
import fs from 'fs';
import path from 'path';
import { BASE, esc, DEFAULT_IMAGE, out, pageHtml as jaPageHtml, ctabIn, tipbox, altTagsSubset, langMenuSubset, langNavSubset } from './page-shell.mjs';
import * as IS from './i18n-shell.mjs';
import { CATS, CAT_BY_SLUG } from './insights/categories.mjs';
import { ARTICLES, articlesSorted } from './insights/articles.mjs';
import { HUB_I18N, HUB_LANGS } from './insights/i18n.mjs';

const HL = { ja: 'ja', en: 'en', zh: 'zh-Hans', ko: 'ko', ru: 'ru' };
const pxOf = lang => (lang === 'ja' ? '' : '/' + lang);
const hubPath = lang => `${pxOf(lang)}/insights/`;
const catPath = (lang, slug) => `${pxOf(lang)}/insights/${slug}/`;
const fmtDot = iso => iso.replace(/-/g, '.');
const fmtJa = iso => { const [y, m, d] = iso.split('-'); return `${y}年${Number(m)}月${Number(d)}日`; };

// For a language other than an article's own, the list links to the article's first existing language.
const artLangFor = (a, lang) => (a.langs.includes(lang) ? lang : a.langs[0]);
const artHrefFor = (a, lang) => `${a.langs.includes(lang) ? pxOf(lang) : ''}/insights/${a.slug}/`;

function articleCard(a, viewLang) {
  const t = HUB_I18N[viewLang];
  const cat = CAT_BY_SLUG[a.cat];
  const lang = artLangFor(a, viewLang);
  return `<article class="ins-card">
<p class="ins-meta"><a class="ins-chip" href="${catPath(viewLang, cat.slug)}">${esc(cat.label[viewLang])}</a><time datetime="${a.date}">${fmtDot(a.date)}</time>${lang !== viewLang ? `<span class="ins-lang">${esc(t.langBadge)}</span>` : ''}</p>
<h3><a href="${artHrefFor(a, viewLang)}">${esc(a.title[lang])}</a></h3>
<p class="ins-desc">${esc(a.desc[lang])}</p>
</article>`;
}

function ctaButtons(lang) {
  const t = HUB_I18N[lang];
  const px = pxOf(lang);
  return `<div class="ctas"><a class="btn pri" href="${px}/#contact">${esc(t.cta.pri)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:${t.cta.mail}">${t.cta.mail}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">${t.cta.tel}</a></div>`;
}

const ctaBand = (lang, inner) =>
  `<section class="band ctab"><div class="wrap">${lang === 'ja' ? ctabIn(inner) : IS.ctaBubble(lang, inner)}</div></section>`;

/* ── hub: /insights/ ──────────────────────────────────────────────────────── */
function hubMain(lang) {
  const t = HUB_I18N[lang];
  const arts = articlesSorted();
  const catCards = CATS.map(c =>
    `<a class="card ins-cat" href="${catPath(lang, c.slug)}"><span class="tag">${esc(c.label[lang])}</span><p>${esc(c.desc[lang])}</p><span class="ins-more">${esc(t.catMore)} <span aria-hidden="true">→</span></span></a>`).join('\n');
  const latest = arts.map(a => articleCard(a, lang)).join('\n');
  const archive = CATS.map(c => {
    const list = arts.filter(a => a.cat === c.slug);
    const items = list.length
      ? list.map(a => `<li><a href="${artHrefFor(a, lang)}">${esc(a.title[artLangFor(a, lang)])}</a><time datetime="${a.date}">${fmtDot(a.date)}</time></li>`).join('')
      : `<li class="ins-empty-item">${esc(t.empty)}</li>`;
    return `<details class="ins-arch"${c.slug === CATS[0].slug ? ' open' : ''}><summary><span>${esc(c.label[lang])}</span><span class="ins-count">${esc(t.count(list.length))}</span></summary><ul>${items}</ul></details>`;
  }).join('\n');

  return `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="${pxOf(lang)}/">MTL JAPAN</a> ／ ${esc(t.hubCrumb)}</p>
<p class="kick">${esc(t.kick)}</p>
<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.lead)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(t.catsKick)}</p>
<h2>${esc(t.catsH2)}</h2>
<div class="grid3 ins-cats">
${catCards}
</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(t.latestKick)}</p>
<h2>${esc(t.latestH2)}</h2>
<div class="ins-cards">
${latest}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(t.archiveKick)}</p>
<h2>${esc(t.archiveH2)}</h2>
<div class="faq ins-archive">
${archive}
</div>
</div></section>

${ctaBand(lang, `<h2>${esc(t.cta.h2)}</h2>\n<p class="lead">${esc(t.cta.lead)}</p>\n${ctaButtons(lang)}`)}`;
}

/* ── category hub: /insights/{slug}/ ──────────────────────────────────────── */
const CAT_SERVICE_LINKS = {
  stats: [['used-cars-machinery', 'usedCars'], ['intelligence', 'intelligence']],
  'cis-logistics': [['central-asia-truck-vs-rail', 'compare'], ['intelligence', 'intelligence']],
  practice: [['small-lot', 'smallLot'], ['used-cars-machinery', 'usedCars']],
};

function catMain(lang, cat) {
  const t = HUB_I18N[lang];
  const px = pxOf(lang);
  const arts = articlesSorted().filter(a => a.cat === cat.slug);
  const cards = arts.map(a => articleCard(a, lang)).join('\n');
  const anyLocal = arts.some(a => a.langs.includes(lang));
  const svcLinks = (CAT_SERVICE_LINKS[cat.slug] || []).map(([slug, key]) =>
    `<a class="btn sec" href="${px}/${slug}/">${esc(t.svc[key])} <span aria-hidden="true">→</span></a>`).join('');
  const others = IS.relHtml(CATS.filter(c => c.slug !== cat.slug).map(c => [catPath(lang, c.slug), c.label[lang]]));

  return `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="${px}/">MTL JAPAN</a> ／ <a href="${hubPath(lang)}">${esc(t.hubCrumb)}</a> ／ ${esc(cat.label[lang])}</p>
<p class="kick">${esc(t.kick)}</p>
<h1>${esc(cat.label[lang])}</h1>
<p class="lead">${esc(cat.desc[lang])}</p>
<div class="ctas">${svcLinks}</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(t.catIntroKick)}</p>
<p class="lead ins-intro">${esc(cat.intro[lang])}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(t.latestKick)}</p>
<h2>${esc(t.catLatestH2)}</h2>
${arts.length && !anyLocal ? `<p class="note ins-note-line">${esc(t.empty)}</p>` : ''}
${arts.length
    ? `<div class="ins-cards">\n${cards}\n</div>`
    : `<div class="ins-empty"><p>${esc(t.empty)}</p></div>`}
<p class="more"><a href="${hubPath(lang)}"><b>${esc(t.viewAll)} <span aria-hidden="true">→</span></b></a></p>
</div></section>

<section class="band"><div class="wrap">
<h2>${esc(t.otherCatsH2)}</h2>
${others}
</div></section>

${ctaBand(lang, `<h2>${esc(t.cta.h2)}</h2>\n<p class="lead">${esc(t.cta.lead)}</p>\n${ctaButtons(lang)}`)}`;
}

/* ── article: /insights/{slug}/ (Japanese original) ───────────────────────── */
function renderBlock(b, a) {
  if (b.t === 'p') return `<p${b.cls ? ` class="${b.cls}"` : ''}>${b.h}</p>`;
  if (b.t === 'h2') return `<h2>${b.h}</h2>`;
  if (b.t === 'h3') return `<h3>${b.h}</h3>`;
  if (b.t === 'ol') return `<ol>${b.items.map(i => `<li>${i}</li>`).join('')}</ol>`;
  if (b.t === 'ul') return `<ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  if (b.t === 'img') return `<figure class="ins-fig"><img src="${esc(b.src)}" alt="${esc(b.alt)}"${b.w ? ` width="${b.w}"` : ''}${b.h ? ` height="${b.h}"` : ''} loading="lazy" decoding="async">${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`;
  if (b.t === 'tip') {
    const tip = a.tip.ja;
    return tipbox({ text: tip.text, link: tip.link });
  }
  if (b.t === 'table') {
    const right = b.right || [];
    return `<figure class="ins-table">
<figcaption class="ins-tcap">${esc(b.caption)}</figcaption>
<div class="ins-scroll"><table>
<thead><tr>${b.head.map((h, i) => `<th${right.includes(i) ? ' class="r"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${b.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(b.head[i])}"${right.includes(i) ? ' class="r"' : ''}>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>
<p class="note">${esc(b.note)}</p>
</figure>`;
  }
  throw new Error(`unknown block type: ${b.t}`);
}

function articleMain(a) {
  const t = HUB_I18N.ja;
  const cat = CAT_BY_SLUG[a.cat];
  const cta = a.cta.ja;
  const blocks = a.body.ja.map(b => renderBlock(b, a)).join('\n');
  return `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/">MTL JAPAN</a> ／ <a href="/insights/">${esc(t.hubCrumb)}</a> ／ <a href="${catPath('ja', cat.slug)}">${esc(cat.label.ja)}</a></p>
<p class="kick">${esc(cat.label.ja)}</p>
<h1>${esc(a.title.ja)}</h1>
<p class="ins-byline"><time datetime="${a.date}">${esc(t.article.published)} ${fmtJa(a.date)}</time><span>${esc(t.article.category)}: <a href="${catPath('ja', cat.slug)}">${esc(cat.label.ja)}</a></span><span>${esc(t.article.byline)}</span></p>
</div></section>

<section class="band"><div class="wrap"><div class="ins-art">
<aside class="ins-points"><p class="ins-points-k">${esc(t.article.points)}</p><ul>${a.points.ja.map(p => `<li>${esc(p)}</li>`).join('')}</ul></aside>
<div class="ins-body">
${blocks}
</div>
</div></div></section>

${ctaBand('ja', `<h2>${esc(cta.h2)}</h2>\n<p class="lead">${esc(cta.lead)}</p>\n<div class="ctas"><a class="btn pri" href="/#contact">${esc(t.cta.pri)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="${cta.secondary.href}">${esc(cta.secondary.label)}</a></div>`)}

<section class="band"><div class="wrap"><div class="ins-art">
<h2 class="ins-sh">${esc(t.article.sources)}</h2>
<ul class="ins-sources">
${a.sources.ja.items.map(s => `<li>${s}</li>`).join('\n')}
</ul>
<p class="note">${esc(a.sources.ja.note)}</p>
</div></div></section>

<section class="band" style="background:var(--soft)"><div class="wrap"><div class="ins-art">
<h2 class="ins-sh">${esc(t.article.related)}</h2>
<ul class="ins-rellist">
${a.related.ja.map(r => `<li><a href="${r.href}">${esc(r.label)} <span aria-hidden="true">→</span></a></li>`).join('\n')}
</ul>
<p class="note"><a href="/insights/">${esc(t.hubCrumb)} <span aria-hidden="true">→</span></a></p>
</div></div></section>`;
}

/* ── JSON-LD ─────────────────────────────────────────────────────────────── */
const crumbsLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

function hubJsonLd(lang) {
  const t = HUB_I18N[lang];
  const arts = articlesSorted();
  return [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: t.hubTitle, description: t.hubDesc, url: BASE + hubPath(lang), inLanguage: HL[lang],
      isPartOf: { '@type': 'WebSite', name: 'MTL JAPAN', url: BASE + '/' },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: arts.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: BASE + artHrefFor(a, lang), name: a.title[artLangFor(a, lang)] })),
      },
    },
    crumbsLd([['MTL JAPAN', BASE + pxOf(lang) + '/'], [t.hubCrumb, BASE + hubPath(lang)]]),
  ];
}

function catJsonLd(lang, cat) {
  const t = HUB_I18N[lang];
  const arts = articlesSorted().filter(a => a.cat === cat.slug);
  return [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: t.catTitle(cat.label[lang]), description: cat.desc[lang], url: BASE + catPath(lang, cat.slug), inLanguage: HL[lang],
      isPartOf: { '@type': 'WebSite', name: 'MTL JAPAN', url: BASE + '/' },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: arts.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: BASE + artHrefFor(a, lang), name: a.title[artLangFor(a, lang)] })),
      },
    },
    crumbsLd([['MTL JAPAN', BASE + pxOf(lang) + '/'], [t.hubCrumb, BASE + hubPath(lang)], [cat.label[lang], BASE + catPath(lang, cat.slug)]]),
  ];
}

function articleJsonLd(a) {
  const t = HUB_I18N.ja;
  const cat = CAT_BY_SLUG[a.cat];
  const url = BASE + '/insights/' + a.slug + '/';
  return [
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: a.title.ja, description: a.desc.ja,
      datePublished: a.date, dateModified: a.modified || a.date,
      inLanguage: 'ja', articleSection: cat.label.ja,
      author: { '@type': 'Organization', name: 'MTL JAPAN 編集部' },
      publisher: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', logo: { '@type': 'ImageObject', url: BASE + '/logo.png' } },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      url, image: a.image || DEFAULT_IMAGE,
    },
    crumbsLd([['MTL JAPAN', BASE + '/'], [t.hubCrumb, BASE + '/insights/'], [cat.label.ja, BASE + catPath('ja', cat.slug)], [a.title.ja, url]]),
  ];
}

/* ── write ───────────────────────────────────────────────────────────────── */
function writeJa(slug, html) {
  const dir = path.join(out, ...slug.split('/'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(`/${slug}/`, (Buffer.byteLength(html) / 1024).toFixed(1) + 'KB');
}

let n = 0;
for (const lang of HUB_LANGS) {
  const t = HUB_I18N[lang];
  if (lang === 'ja') {
    writeJa('insights', jaPageHtml({ title: t.hubTitle, desc: t.hubDesc, url: BASE + '/insights/', main: hubMain('ja'), jsonld: hubJsonLd('ja'), ogType: 'website' }));
    n++;
  } else {
    IS.write(lang, 'insights', IS.pageHtml({ lang, slug: 'insights', title: t.hubTitle, desc: t.hubDesc, main: hubMain(lang), jsonld: hubJsonLd(lang), ogType: 'website' }));
    n++;
  }
  for (const cat of CATS) {
    if (lang === 'ja') {
      writeJa(`insights/${cat.slug}`, jaPageHtml({ title: t.catTitle(cat.label.ja), desc: cat.desc.ja, url: BASE + '/insights/' + cat.slug + '/', main: catMain('ja', cat), jsonld: catJsonLd('ja', cat), ogType: 'website' }));
    } else {
      IS.write(lang, `insights/${cat.slug}`, IS.pageHtml({ lang, slug: `insights/${cat.slug}`, title: t.catTitle(cat.label[lang]), desc: cat.desc[lang], main: catMain(lang, cat), jsonld: catJsonLd(lang, cat), ogType: 'website' }));
    }
    n++;
  }
}

for (const a of ARTICLES) {
  if (!a.langs.includes('ja')) continue;
  const url = BASE + '/insights/' + a.slug + '/';
  const slug = 'insights/' + a.slug;
  writeJa(slug, jaPageHtml({
    title: a.title.ja, desc: a.desc.ja, url, main: articleMain(a), jsonld: articleJsonLd(a), ogType: 'article',
    image: a.image,
    altHtml: altTagsSubset(slug, a.langs),
    langMenuHtml: langMenuSubset('ja', slug, a.langs),
    footerLangHtml: langNavSubset('ja', slug, a.langs),
  }));
  n++;
}

console.log(`insights pages: ${n}`);
