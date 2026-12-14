// Builds the two product landing pages: /used-cars-machinery/ and /soc-container/
import fs from 'fs';
import path from 'path';
import { USEDCARS, SOC } from './goods.mjs';
import { BASE, esc, out, pageHtml, ctabIn } from './page-shell.mjs';

const extraCss = `
.facts2 th{width:12em}
.facts2 td{vertical-align:top}
.need{background:var(--soft);border-radius:14px;padding:24px;margin-top:24px}
.need ul{margin:0;padding-left:1.2em;color:var(--mute)}
.need li{margin:6px 0}
.card ul{font-size:15px}
@media(max-width:600px){.facts2 th{width:auto}}
`;

const faqHtml = faq => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

const faqLd = (faq, url, crumb, parent, parentHref) => [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: parent, item: parentHref },
    { '@type': 'ListItem', position: 3, name: crumb, item: url } ] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];

const serviceLd = (p, url, serviceType, areaServed) => ({
  '@context': 'https://schema.org', '@type': 'Service', serviceType, name: p.h1, description: p.desc, url,
  provider: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com' },
  areaServed,
});

const hero = (p, primary, secondary) => `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/">MTL JAPAN</a> ／ ${p.crumbHtml}</p>
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">${esc(primary)}</a><a class="btn sec" href="${secondary[0]}">${esc(secondary[1])}</a></div>
</div></section>`;

const factsTable = (p, note) => `<section class="band"><div class="wrap">
<p class="kick">概要</p>
<h2>${esc(p.factsH2)}</h2>
<table class="facts2"><tbody>
${p.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
</tbody></table>
<p class="note">${esc(note)}</p>
</div></section>`;

const ctaBand = p => `<section class="band ctab"><div class="wrap">
${ctabIn(`<h2>${esc(p.cta.h2)}</h2>
<p class="lead">${esc(p.cta.p)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">お問い合わせフォームへ</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">03-6284-4506</a></div>`)}
</div></section>`;

/* ---------- /used-cars-machinery/ ---------- */
{
  const p = { ...USEDCARS, factsH2: '中古車・自動車部品の輸出条件', crumbHtml: '<a href="/#services">サービス</a> ／ 中古車・中古部品の輸出' };
  const url = `${BASE}/${p.slug}/`;
  const main = `${hero(p, '輸出について相談する', ['/#routes', '輸送ルート図を見る'])}

${factsTable(p, '所要日数は目安です。運賃・次回の締切日・仕向地の輸入規制は、貨物の内容を伺ったうえでご案内します。')}

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">取扱品目</p>
<h2>中古車、中古部品、自動車部品</h2>
<p class="lead">中古車と自動車部品を中心に、輸出の実務ごと承ります。部品だけ、車両と部品をまとめて、といった組み合わせにも対応します。</p>
<div class="grid3">
${p.items.map(([h, b], i) => `<article class="card" style="background:var(--bg)"><span class="tag">${String(i + 1).padStart(2, '0')}</span><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">日本側の実務</p>
<h2>通関・ドア集荷・コンテナ詰めまで、日本側で完結</h2>
<div class="grid3">
${p.japan.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ルートと目安</p>
<h2>仕向地別の輸送方法</h2>
<table>
<thead><tr>${p.routes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.routes.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.routes.head[i])}"${i === 0 || i === 2 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.routes.note)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">お見積り</p>
<h2>${esc(p.needs.h2)}</h2>
<p class="lead">次の情報があると、コンテナサイズと運賃を具体的にご案内できます。</p>
<div class="need"><ul>${p.needs.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
<p class="note">${esc(p.needs.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ご依頼の流れ</p>
<h2>お問い合わせから出荷まで</h2>
<div class="steps">${p.steps.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>中古車・自動車部品の輸出FAQ</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">あわせてご覧ください</h3>
<div class="rel"><a href="/small-lot/">小口貨物の国際輸送（荷主様向け）</a><a href="/partner-lcl/">小口の部品はLCL混載で（フォワーダー様向け）</a><a href="/soc-container/">SOCコンテナの販売・調達</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a><a href="/kazakhstan/">カザフスタン向け輸送</a><a href="/uzbekistan/">ウズベキスタン向け輸送</a><a href="/mongolia/">モンゴル向け輸送</a><a href="/russia/">ロシア向け輸送</a></div>
</div></section>

${ctaBand(p)}`;

  const jsonld = [
    ...faqLd(p.faq, url, p.crumb, 'サービス', BASE + '/#services'),
    serviceLd(p, url, '中古車・中古自動車部品・自動車部品の輸出輸送', ['カザフスタン', 'キルギス', 'ウズベキスタン', 'モンゴル', 'ロシア']),
  ];

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld, extraCss });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}

/* ---------- /soc-container/ ---------- */
{
  const p = { ...SOC, factsH2: 'SOCコンテナの販売・調達', crumbHtml: '<a href="/#soc">コンテナ販売・SOC</a> ／ SOCコンテナの販売・調達' };
  const url = `${BASE}/${p.slug}/`;
  const main = `${hero(p, '在庫・単価を問い合わせる', ['#sizes', 'サイズの選び方を見る'])}

${factsTable(p, '在庫・状態・単価は、港とタイミングにより変わります。ご希望の条件をお知らせいただければ、その時点の在庫と競争力のある単価をご案内します。')}

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">SOCの使いどころ</p>
<h2>${esc(p.about.h2)}</h2>
<div class="grid3">
${p.about.cards.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap" id="sizes">
<p class="kick">サイズ</p>
<h2>20GP・40GP・40HCの選び方</h2>
<table>
<thead><tr>${p.sizes.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.sizes.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.sizes.head[i])}"${i === 0 ? ' class="n"' : ''}>${i === 0 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.sizes.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ご依頼の流れ</p>
<h2>お問い合わせから船積みまで</h2>
<div class="steps">${p.steps.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>SOCコンテナの販売・調達FAQ</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">あわせてご覧ください</h3>
<div class="rel"><a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/small-lot/">小口貨物の国際輸送</a><a href="/partner-lcl/">フォワーダー様向けLCL</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a><a href="/russia/">ロシア向け輸送</a><a href="/kazakhstan/">カザフスタン向け輸送</a></div>
</div></section>

${ctaBand(p)}`;

  const jsonld = [
    ...faqLd(p.faq, url, p.crumb, 'コンテナ販売・SOC', BASE + '/#soc'),
    serviceLd(p, url, 'SOCコンテナの販売・調達（20GP・40GP・40HC）', ['日本']),
  ];

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld, extraCss });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}
