// Builds /small-lot/ — the shipper-side entry page for small-lot cargo (混載便 / LCL).
// Linked from the JA home navigation, the three Central Asia destination pages and the related rows
// of the B2B pages. Facts come from src/small-lot.mjs (see its header for the accuracy rules).
import fs from 'fs';
import path from 'path';
import { SMALL_LOT } from './small-lot.mjs';
import { BASE, esc, out, pageHtml } from './page-shell.mjs';

const extraCss = `
.cmp th:first-child,.cmp td:first-child{width:15em}
.cmp td:first-child b{white-space:nowrap}
.cmp td,.cmp th{vertical-align:top}
.cmp td:first-child b{display:block;font-weight:700}
.cmp td:first-child .sub{display:block;font-size:13px;color:var(--mute);font-weight:500}
.facts2 th{width:12em}
.pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
.pick div{background:var(--bg);border-radius:14px;padding:20px}
.pick h3{font-size:17px;margin:0 0 6px}
.pick p{margin:0;color:var(--mute);font-size:14.5px}
.faq p a{color:var(--acc-ink)}
.steps.five{grid-template-columns:repeat(5,minmax(0,1fr))}
.steps.five div{padding:16px}
@media(max-width:1100px){.steps.five{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){.pick{grid-template-columns:minmax(0,1fr)}}
@media(max-width:720px){.steps.five{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* ミャック（公式マスコット）— ページ末尾の問い合わせCTAで、左右を見回すGIFが案内役になる */
.ctab-in{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:clamp(18px,3vw,48px);align-items:center}
.ctab-myaku{display:flex;flex-direction:column;align-items:flex-end;gap:8px;justify-self:end}
.ctab-myaku img{display:block;width:120px;height:120px;flex:none}
.ctab-myaku picture{display:block;flex:none}
.ctab-bubble{position:relative;margin:0;background:#fff;color:#0F2942;font:700 14px/1.55 var(--fb);padding:11px 16px;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.22)}
.ctab-bubble::after{content:"";position:absolute;right:26px;top:100%;border:7px solid transparent;border-top-color:#fff}
@media(max-width:900px){
.ctab-in{grid-template-columns:minmax(0,1fr);gap:14px}
.ctab-myaku{flex-direction:row;align-items:center;justify-self:start;order:-1;gap:10px}
.ctab-myaku img{width:84px;height:84px}
.ctab-bubble{font-size:13px;padding:9px 13px}
.ctab-bubble::after{right:auto;top:50%;left:100%;margin-top:-6px;border:6px solid transparent;border-left-color:#fff}
}
@media(max-width:600px){
.cmp td:first-child{font-size:15px;width:auto;display:block;grid-template-columns:none!important;padding:6px 14px 2px}
.cmp td:first-child::before{content:attr(data-l);display:block;width:auto;color:var(--mute);font-weight:500;font-size:12.5px;margin-bottom:2px}
.cmp td:first-child b{font-size:17px;white-space:normal}
.cmp td:first-child .sub{font-size:13px;margin-top:2px}
.cmp td[data-l]{grid-template-columns:7.4em minmax(0,1fr)}
}
`;

const faqHtml = faq => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const relHtml = rel => `<div class="rel">${rel.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('')}</div>`;
const linksHtml = links => `<div class="rel">${links.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('')}</div>`;

{
  const p = SMALL_LOT;
  const url = `${BASE}/${p.slug}/`;

  const main = `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/">MTL JAPAN</a> ／ ${esc(p.crumb)}</p>
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">${esc(p.cta1)}</a><a class="btn sec" href="${p.cta2[0]}">${esc(p.cta2[1])}</a></div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">言葉の整理</p>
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
<p class="kick">輸送方法の比較</p>
<h2>${esc(p.modes.h2)}</h2>
<p class="lead">${esc(p.modes.lead)}</p>
<table class="cmp">
<thead><tr>${p.modes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.modes.rows.map(r => `<tr><td data-l="${esc(p.modes.head[0])}"><b>${esc(r[0])}</b><span class="sub">${esc(r[1])}</span></td>${r.slice(2).map((c, i) => `<td data-l="${esc(p.modes.head[i + 1])}">${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.modes.note)}</p>
<div class="pick">
${p.modes.pick.map(([h, b]) => `<div><h3>${esc(h)}</h3><p>${esc(b)}</p></div>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">1CBM・1パレットの考え方</p>
<h2>${esc(p.unit.h2)}</h2>
<p class="lead">${esc(p.unit.lead)}</p>
<div class="grid3">
${p.unit.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
${linksHtml(p.unit.links)}
<p class="note">${esc(p.unit.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">中央アジア3国</p>
<h2>${esc(p.ca.h2)}</h2>
<p class="lead">${esc(p.ca.lead)}</p>
<table>
<thead><tr>${p.ca.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.ca.rows.map(r => `<tr><td data-l="${esc(p.ca.head[0])}" class="n"><a href="/${r[0]}/"><b>${esc(r[1])}</b></a></td><td data-l="${esc(p.ca.head[1])}" class="n">${esc(r[2])}</td><td data-l="${esc(p.ca.head[2])}" class="n">${esc(r[3])}</td><td data-l="${esc(p.ca.head[3])}">${esc(r[4])}</td></tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.ca.note)}</p>
${p.ca.p.map(t => `<p class="lead" style="margin-top:24px">${esc(t)}</p>`).join('\n')}
</div></section>

<section class="band"><div class="wrap">
<p class="kick">取扱品目</p>
<h2>${esc(p.goods.h2)}</h2>
<p class="lead">${esc(p.goods.lead)}</p>
<div class="grid3">
${p.goods.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
${linksHtml(p.goods.links)}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ご依頼の流れ</p>
<h2>お問い合わせから到着まで、5ステップ</h2>
<div class="steps five">${p.steps.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>小口貨物・混載便のFAQ</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">あわせてご覧ください</h3>
${relHtml(p.rel)}
</div></section>

<section class="band ctab"><div class="wrap">
<div class="ctab-in">
<div class="ctab-tx">
<h2>${esc(p.cta.h2)}</h2>
<p class="lead">${esc(p.cta.p)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">お問い合わせフォームへ</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">03-6284-4506</a></div>
</div>
<div class="ctab-myaku">
<p class="ctab-bubble">ご不明な点は<br>お気軽にご相談ください</p>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/myaku-peek.png"><img src="/myaku-peek.gif" alt="MTL公式マスコット ミャック（MYAKU）が左右を見回している" width="240" height="240" loading="lazy" decoding="async"></picture>
</div>
</div>
</div></section>`;

  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.crumb, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: '国際小口貨物輸送（混載便・LCL）', name: p.h1, description: p.desc, url,
      provider: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com' },
      areaServed: ['カザフスタン', 'キルギス', 'ウズベキスタン', '日本'] },
  ];

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld, extraCss });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}
