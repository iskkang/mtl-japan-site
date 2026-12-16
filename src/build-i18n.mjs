// Builds the translated landing pages for /en/ /zh/ /ko/ /ru/:
//   <lang>/small-lot/  <lang>/partner-lcl/  <lang>/kazakhstan/  <lang>/kyrgyzstan/
//   <lang>/uzbekistan/ <lang>/mongolia/     <lang>/russia/      <lang>/central-asia-truck-vs-rail/
//   <lang>/used-cars-machinery/             <lang>/soc-container/
// Copy comes from src/i18n/<lang>.mjs; layout, GA4, hreflang and language switching from
// src/i18n-shell.mjs. The Japanese pages stay with build-dest / build-cross / build-goods /
// build-small-lot, which page-shell.mjs also gives the same hreflang cluster.
import fs from 'fs';
import path from 'path';
import { BASE, UI, esc, pageHtml, write, ctaBubble, tipbox, faqHtml, relHtml, stepsHtml, factsTable, ctaButtons, ORG_LD, pathFor, urlFor } from './i18n-shell.mjs';

const LANGS = (process.env.I18N_LANGS || 'en,zh,ko,ru').split(',');

const data = {};
for (const lang of LANGS) data[lang] = await import(`./i18n/${lang}.mjs`);

const extraCss = `
.cmp th:first-child,.cmp td:first-child{width:15em}
.cmp td:first-child b{display:block;font-weight:700;white-space:nowrap}
.cmp td:first-child .sub{display:block;font-size:13px;color:var(--mute);font-weight:500}
.cmp td,.cmp th{vertical-align:top}
.cmp tr.pick td:first-child{color:var(--acc-ink)}
.pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
.pick div{background:var(--bg);border-radius:14px;padding:20px}
.pick h3{font-size:17px;margin:0 0 6px}
.pick p{margin:0;color:var(--mute);font-size:14.5px}
.faq p a{color:var(--acc-ink)}
.steps.five{grid-template-columns:repeat(5,minmax(0,1fr))}
.steps.five div{padding:16px}
.need ul{margin:0;padding-left:1.2em;color:var(--mute)}
.need li{margin:6px 0}
@media(max-width:1100px){.steps.five{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){.pick{grid-template-columns:minmax(0,1fr)}}
@media(max-width:720px){.steps.five{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){
.cmp td:first-child{font-size:15px;width:auto;display:block;padding:6px 14px 2px}
.cmp td:first-child::before{content:attr(data-l);display:block;width:auto;color:var(--mute);font-weight:500;font-size:12.5px;margin-bottom:2px}
}
`;

const crumb = (lang, slug, label, parent = null) => {
  const t = UI[lang];
  const parts = [`<a href="${t.home}">MTL JAPAN</a>`];
  if (parent) parts.push(`<a href="${parent[0]}">${esc(parent[1])}</a>`);
  parts.push(esc(label));
  return `<p class="crumb">${parts.join(' ／ ')}</p>`;
};

const heroBlock = ({ lang, p, crumbHtml, primary, secondary }) => `<section class="band dhero"><div class="wrap">
${crumbHtml}
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="${UI[lang].home}#contact">${esc(primary)}</a><a class="btn sec" href="${secondary[0]}">${esc(secondary[1])}</a></div>
</div></section>`;

const ctaBand = (lang, h2, lead, primary) => `<section class="band ctab"><div class="wrap">
${ctaBubble(lang, `<h2>${esc(h2)}</h2>
<p class="lead">${esc(lead)}</p>
${ctaButtons(lang, primary)}`)}
</div></section>`;

/* ── destination pages ───────────────────────────────────────────────────── */
function buildDest(lang) {
  const { DEST, DEST_STEPS, DEST_CA_CROSS, L } = data[lang];
  const t = UI[lang];
  const CA = ['kazakhstan', 'kyrgyzstan', 'uzbekistan'];
  for (const p of Object.values(DEST)) {
    const faq = p.faq;
    const others = Object.values(DEST).filter(x => x.slug !== p.slug);
    const rel = [
      ...others.map(o => [pathFor(lang, o.slug), `${o.nav}`]),
      ...(CA.includes(p.slug) ? DEST_CA_CROSS : []),
      [pathFor(lang, 'used-cars-machinery'), L.dest.usedCars],
      [`${t.home}#services`, L.dest.allServices],
    ];
    const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.kick), primary: L.dest.quote, secondary: [t.home + '#routes', t.routeMap] })}

<section class="band"><div class="wrap">
<p class="kick">${esc(L.dest.summaryKick)}</p>
<h2>${esc(L.dest.summaryH2(p.city))}</h2>
${factsTable(p.facts)}
<p class="note">${esc(L.dest.note)}</p>
${p.tip ? tipbox(lang, p.tip) : ''}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.dest.flowKick)}</p>
<h2>${esc(L.dest.flowH2)}</h2>
${stepsHtml(lang, DEST_STEPS)}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.dest.faqKick)}</p>
<h2>${esc(L.dest.faqH(p.city))}</h2>
${faqHtml(faq)}
<h3 style="margin-top:40px">${esc(L.dest.othersH)}</h3>
${relHtml(rel)}
</div></section>

${ctaBand(lang, L.dest.ctaH(p.city), L.dest.ctaLead)}`;

    const jsonld = [
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
        { '@type': 'ListItem', position: 2, name: p.kick, item: urlFor(lang, p.slug) }] },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'International freight forwarding', name: p.h1, description: p.desc,
        provider: ORG_LD, areaServed: p.facts[0][1] },
    ];
    write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
  }
}

/* ── /partner-lcl/ ───────────────────────────────────────────────────────── */
function buildPartner(lang) {
  const { PARTNER: p, L } = data[lang];
  const t = UI[lang];
  const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.crumb, [`${t.home}#lcl`, t.lclLabel]), primary: L.partner.heroPrimary, secondary: [L.partner.heroSecondary, L.partner.heroSecondaryLabel] })}

<p class="note" style="max-width:1240px;margin:0 auto;padding:14px max(5vw,16px)">${L.partner.shipperNote}</p>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.partner.summaryKick)}</p>
<h2>${esc(L.partner.summaryH2)}</h2>
${factsTable(p.facts)}
<p class="note">${esc(L.partner.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.partner.neutralKick)}</p>
<h2>${esc(L.partner.neutralH2)}</h2>
<p class="lead">${esc(L.partner.neutralLead)}</p>
<div class="grid3">
${p.points.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.partner.itemsKick)}</p>
<h2>${esc(p.items.h2)}</h2>
<p class="lead">${esc(p.items.lead)}</p>
<div class="grid3">
${p.items.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.partner.schedKick)}</p>
<h2>${esc(L.partner.schedH2)}</h2>
<table>
<thead><tr>${p.destTable.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.destTable.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.destTable.head[i])}"${i === 0 || i > 1 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.destTable.note)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.partner.casesKick)}</p>
<h2>${esc(L.partner.casesH2)}</h2>
<div class="grid3">
${p.cases.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.partner.stepsKick)}</p>
<h2>${esc(L.partner.stepsH2)}</h2>
${stepsHtml(lang, p.steps)}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.partner.faqKick)}</p>
<h2>${esc(L.partner.faqH)}</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">${esc(L.partner.relatedH)}</h3>
${relHtml([L.partner.crossLink, [pathFor(lang, 'small-lot'), t.nav[2][1]], [pathFor(lang, 'kazakhstan'), data[lang].DEST.kazakhstan.nav], [pathFor(lang, 'kyrgyzstan'), data[lang].DEST.kyrgyzstan.nav], [pathFor(lang, 'uzbekistan'), data[lang].DEST.uzbekistan.nav], [pathFor(lang, 'used-cars-machinery'), data[lang].L.dest.usedCars], [pathFor(lang, 'soc-container'), data[lang].SOC.crumb]])}
</div></section>

${ctaBand(lang, p.cta.h2, p.cta.p, L.partner.ctaPrimary)}`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: urlFor(lang, p.slug) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'LCL consolidation (neutral, for forwarders)', name: p.h1, description: p.desc, provider: ORG_LD,
      areaServed: ['Kazakhstan', 'Kyrgyzstan', 'Uzbekistan'] },
  ];
  write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
}

/* ── /central-asia-truck-vs-rail/ ────────────────────────────────────────── */
function buildCompare(lang) {
  const { COMPARE: p, L } = data[lang];
  const t = UI[lang];
  const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.crumb, [`${t.home}#lcl`, t.lclLabel]), primary: L.compare.heroPrimary, secondary: [L.compare.heroSecondary, L.compare.heroSecondaryLabel] })}

<section class="band"><div class="wrap">
<p class="kick">${esc(L.compare.cmpKick)}</p>
<h2>${esc(L.compare.cmpH2)}</h2>
<table class="cmp">
<thead><tr>${p.cmp.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.cmp.rows.map(r => `<tr><td data-l="${esc(p.cmp.head[0])}"><b>${esc(r[0])}</b><span class="sub">${esc(r[1])}</span></td>${r.slice(2).map((c, i) => `<td data-l="${esc(p.cmp.head[i + 1])}">${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.cmp.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.compare.picksKick)}</p>
<h2>${esc(L.compare.picksH2)}</h2>
<div class="grid3">
${p.picks.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.compare.waitingKick)}</p>
<h2>${esc(p.waiting.h2)}</h2>
${p.waiting.p.map(t2 => `<p class="lead">${esc(t2)}</p>`).join('\n')}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.compare.lotsKick)}</p>
<h2>${esc(L.compare.lotsH2)}</h2>
<table>
<thead><tr>${p.lots.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.lots.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.lots.head[i])}"${i === 1 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.lots.note)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.compare.faqKick)}</p>
<h2>${esc(L.compare.faqH)}</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">${esc(L.compare.relatedH)}</h3>
${relHtml([L.compare.partnerLink, [pathFor(lang, 'small-lot'), t.nav[2][1]], [pathFor(lang, 'kazakhstan'), data[lang].DEST.kazakhstan.nav], [pathFor(lang, 'uzbekistan'), data[lang].DEST.uzbekistan.nav], [pathFor(lang, 'used-cars-machinery'), data[lang].L.dest.usedCars], [pathFor(lang, 'soc-container'), data[lang].SOC.crumb]])}
</div></section>

${ctaBand(lang, p.cta.h2, p.cta.p, L.compare.ctaPrimary)}`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: urlFor(lang, p.slug) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'International freight forwarding (China-transit rail and truck consolidation)', name: p.h1, description: p.desc, provider: ORG_LD },
  ];
  write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
}

/* ── /used-cars-machinery/ and /soc-container/ ───────────────────────────── */
function buildCars(lang) {
  const { USEDCARS: p, L } = data[lang];
  const t = UI[lang];
  const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.crumb, p.crumbParent), primary: L.cars.heroPrimary, secondary: [L.cars.heroSecondary, L.cars.heroSecondaryLabel] })}

<section class="band"><div class="wrap">
<p class="kick">${esc(L.cars.summaryKick)}</p>
<h2>${esc(L.cars.factsH2)}</h2>
${factsTable(p.facts)}
<p class="note">${esc(L.cars.factsNote)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.cars.itemsKick)}</p>
<h2>${esc(L.cars.itemsH2)}</h2>
<p class="lead">${esc(L.cars.itemsLead)}</p>
<div class="grid3">
${p.items.map(([h, b], i) => `<article class="card" style="background:var(--bg)"><span class="tag">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.cars.japanKick)}</p>
<h2>${esc(L.cars.japanH2)}</h2>
<div class="grid3">
${p.japan.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.cars.routesKick)}</p>
<h2>${esc(L.cars.routesH2)}</h2>
<table>
<thead><tr>${p.routes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.routes.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.routes.head[i])}"${i === 0 || i === 2 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.routes.note)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.cars.needsKick)}</p>
<h2>${esc(p.needs.h2)}</h2>
<p class="lead">${esc(L.cars.needsLead)}</p>
<div class="need"><ul>${p.needs.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
<p class="note">${esc(p.needs.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.cars.stepsKick)}</p>
<h2>${esc(L.cars.stepsH2)}</h2>
${stepsHtml(lang, p.steps)}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.cars.faqKick)}</p>
<h2>${esc(L.cars.faqH)}</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">${esc(L.cars.relatedH)}</h3>
${relHtml([[pathFor(lang, 'small-lot'), t.nav[2][1]], [pathFor(lang, 'partner-lcl'), data[lang].PARTNER.crumb], [pathFor(lang, 'soc-container'), data[lang].SOC.crumb], [pathFor(lang, 'central-asia-truck-vs-rail'), data[lang].COMPARE.crumb], [pathFor(lang, 'kazakhstan'), data[lang].DEST.kazakhstan.nav], [pathFor(lang, 'uzbekistan'), data[lang].DEST.uzbekistan.nav], [pathFor(lang, 'mongolia'), data[lang].DEST.mongolia.nav], [pathFor(lang, 'russia'), data[lang].DEST.russia.nav]])}
</div></section>

${ctaBand(lang, p.cta.h2, p.cta.p, L.cars.formBtn)}`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumbParent[1], item: BASE + p.crumbParent[0].replace(/^\/[a-z]{2}\//, '/') },
      { '@type': 'ListItem', position: 3, name: p.crumb, item: urlFor(lang, p.slug) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Used car and auto parts export', name: p.h1, description: p.desc, provider: ORG_LD,
      areaServed: ['Kazakhstan', 'Kyrgyzstan', 'Uzbekistan', 'Mongolia', 'Russia'] },
  ];
  write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
}

function buildSoc(lang) {
  const { SOC: p, L } = data[lang];
  const t = UI[lang];
  const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.crumb, p.crumbParent), primary: L.soc.heroPrimary, secondary: [L.soc.heroSecondary, L.soc.heroSecondaryLabel] })}

<section class="band"><div class="wrap">
<p class="kick">${esc(L.soc.summaryKick)}</p>
<h2>${esc(L.soc.factsH2)}</h2>
${factsTable(p.facts)}
<p class="note">${esc(L.soc.factsNote)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.soc.aboutKick)}</p>
<h2>${esc(p.about.h2)}</h2>
<div class="grid3">
${p.about.cards.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap" id="sizes">
<p class="kick">${esc(L.soc.sizesKick)}</p>
<h2>${esc(L.soc.sizesH2)}</h2>
<table>
<thead><tr>${p.sizes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.sizes.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.sizes.head[i])}"${i === 0 ? ' class="n"' : ''}>${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.sizes.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.soc.stepsKick)}</p>
<h2>${esc(L.soc.stepsH2)}</h2>
${stepsHtml(lang, p.steps)}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.soc.faqKick)}</p>
<h2>${esc(L.soc.faqH)}</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">${esc(L.soc.relatedH)}</h3>
${relHtml([[pathFor(lang, 'used-cars-machinery'), data[lang].USEDCARS.crumb], [pathFor(lang, 'small-lot'), t.nav[2][1]], [pathFor(lang, 'partner-lcl'), data[lang].PARTNER.crumb], [pathFor(lang, 'central-asia-truck-vs-rail'), data[lang].COMPARE.crumb], [pathFor(lang, 'russia'), data[lang].DEST.russia.nav], [pathFor(lang, 'kazakhstan'), data[lang].DEST.kazakhstan.nav]])}
</div></section>

${ctaBand(lang, p.cta.h2, p.cta.p, L.soc.formBtn)}`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumbParent[1], item: BASE + p.crumbParent[0].replace(/^\/[a-z]{2}\//, '/') },
      { '@type': 'ListItem', position: 3, name: p.crumb, item: urlFor(lang, p.slug) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'SOC container sales and procurement (20GP, 40GP, 40HC)', name: p.h1, description: p.desc, provider: ORG_LD, areaServed: 'Japan' },
  ];
  write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
}

/* ── /small-lot/ ─────────────────────────────────────────────────────────── */
function buildSmallLot(lang) {
  const { SMALL_LOT: p, L } = data[lang];
  const t = UI[lang];
  const linksHtml = links => relHtml(links);

  const main = `${heroBlock({ lang, p, crumbHtml: crumb(lang, p.slug, p.crumb), primary: p.cta1, secondary: [p.cta2[0], p.cta2[1]] })}

<section class="band"><div class="wrap">
<p class="kick">${esc(L.smallLot.wordsKick)}</p>
<h2>${esc(p.words.h2)}</h2>
<p class="lead">${esc(p.words.lead)}</p>
<table>
<thead><tr>${p.words.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.words.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.words.head[i])}"${i === 0 ? ' class="n"' : ''}>${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.words.note)}</p>
</div></section>

<section class="band" id="modes" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.smallLot.modesKick)}</p>
<h2>${esc(p.modes.h2)}</h2>
<p class="lead">${esc(p.modes.lead)}</p>
<table class="cmp">
<thead><tr>${p.modes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.modes.rows.map(r => `<tr><td data-l="${esc(p.modes.head[0])}"><b>${esc(r[0])}</b><span class="sub">${esc(r[1])}</span></td>${r.slice(2).map((c, i) => `<td data-l="${esc(p.modes.head[i + 1])}">${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.modes.note)}</p>
${p.modes.tip ? tipbox(lang, p.modes.tip) : ''}
<div class="pick">
${p.modes.pick.map(([h, b]) => `<div><h3>${esc(h)}</h3><p>${esc(b)}</p></div>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.smallLot.unitKick)}</p>
<h2>${esc(p.unit.h2)}</h2>
<p class="lead">${esc(p.unit.lead)}</p>
<div class="grid3">
${p.unit.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
${linksHtml(p.unit.links)}
<p class="note">${esc(p.unit.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.smallLot.caKick)}</p>
<h2>${esc(p.ca.h2)}</h2>
<p class="lead">${esc(p.ca.lead)}</p>
<table>
<thead><tr>${p.ca.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.ca.rows.map(r => `<tr><td data-l="${esc(p.ca.head[0])}" class="n"><a href="${pathFor(lang, r[0])}"><b>${esc(r[1])}</b></a></td><td data-l="${esc(p.ca.head[1])}" class="n">${esc(r[2])}</td><td data-l="${esc(p.ca.head[2])}" class="n">${esc(r[3])}</td><td data-l="${esc(p.ca.head[3])}">${esc(r[4])}</td></tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.ca.note)}</p>
${p.ca.p.map(t2 => `<p class="lead" style="margin-top:24px">${esc(t2)}</p>`).join('\n')}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.smallLot.goodsKick)}</p>
<h2>${esc(p.goods.h2)}</h2>
<p class="lead">${esc(p.goods.lead)}</p>
<div class="grid3">
${p.goods.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
${linksHtml(p.goods.links)}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(L.smallLot.stepsKick)}</p>
<h2>${esc(L.smallLot.stepsH2)}</h2>
${stepsHtml(lang, p.steps, 'five')}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">${esc(L.smallLot.faqKick)}</p>
<h2>${esc(L.smallLot.faqH)}</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">${esc(L.smallLot.relatedH)}</h3>
${relHtml(p.rel)}
</div></section>

${ctaBand(lang, p.cta.h2, p.cta.p, L.smallLot.ctaForm)}`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: urlFor(lang, p.slug) }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: 'LCL consolidation for small-lot export cargo', name: p.h1, description: p.desc, provider: ORG_LD,
      areaServed: ['Kazakhstan', 'Kyrgyzstan', 'Uzbekistan', 'Japan'] },
  ];
  write(lang, p.slug, pageHtml({ lang, slug: p.slug, title: p.title, desc: p.desc, main, jsonld, extraCss }));
}

for (const lang of LANGS) {
  buildDest(lang);
  buildPartner(lang);
  buildCompare(lang);
  buildCars(lang);
  buildSoc(lang);
  buildSmallLot(lang);
}
