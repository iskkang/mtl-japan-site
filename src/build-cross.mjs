// Builds the two Japanese B2B landing pages: /partner-lcl/ and /central-asia-truck-vs-rail/
import fs from 'fs';
import path from 'path';
import { PARTNER, COMPARE } from './cross.mjs';
import { BASE, esc, out, pageHtml, ctabIn } from './page-shell.mjs';

const extraCss = `
.cmp th:first-child,.cmp td:first-child{width:11em}
.cmp td,.cmp th{vertical-align:top}
.cmp td:first-child b{display:block;font-weight:700;white-space:nowrap}
.cmp td:first-child .sub{display:block;font-size:13px;color:var(--mute);font-weight:500;white-space:nowrap}
.cmp tr.pick td:first-child{color:var(--acc-ink)}
.facts2 th{width:12em}
@media(max-width:600px){.cmp td:first-child{font-size:15px}}
`;

const tel = '<a href="tel:+81362844506">03-6284-4506</a>';
const mail = '<a href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a>';

const faqHtml = faq => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

const faqLd = (faq, url) => [
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
    { '@type': 'ListItem', position: 2, name: '中央アジアLCL', item: BASE + '/#lcl' },
    { '@type': 'ListItem', position: 3, name: 'ページ', item: url } ] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
];

const serviceLd = (p, url, serviceType, areaServed) => ({
  '@context': 'https://schema.org', '@type': 'Service', serviceType, name: p.h1, description: p.desc, url,
  provider: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com' },
  areaServed,
});

const hero = (p, primary, secondary) => `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/">MTL JAPAN</a> ／ <a href="/#lcl">中央アジアLCL</a> ／ ${esc(p.crumb)}</p>
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">${esc(primary)}</a><a class="btn sec" href="${secondary[0]}">${esc(secondary[1])}</a></div>
</div></section>`;

const ctaBand = (p, lead1) => `<section class="band ctab"><div class="wrap">
${ctabIn(`<h2>${esc(p.h2)}</h2>
<p class="lead">${esc(p.p)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">${esc(lead1)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">03-6284-4506</a></div>`)}
</div></section>`;

const relRow = extra => `<div class="rel">${extra}<a href="/small-lot/">小口貨物の国際輸送</a><a href="/kazakhstan/">カザフスタン向け輸送</a><a href="/kyrgyzstan/">キルギス向け輸送</a><a href="/uzbekistan/">ウズベキスタン向け輸送</a><a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/soc-container/">SOCコンテナの販売・調達</a><a href="/#lcl">中央アジアLCLの一覧</a></div>`;

/* ---------- /partner-lcl/ ---------- */
{
  const p = PARTNER;
  const url = `${BASE}/${p.slug}/`;
  const main = `${hero(p, '協業について相談する', ['/#lcl', 'LCLのスケジュールを見る'])}

<p class="note" style="max-width:1240px;margin:0 auto;padding:14px max(5vw,16px)">このページはフォワーダー・物流会社様向けです。荷主様は <a href="/small-lot/"><b>小口貨物の国際輸送（コンテナ1本未満の送り方）</b></a> をご覧ください。</p>

<section class="band"><div class="wrap">
<p class="kick">概要</p>
<h2>フォワーダー様向けLCLの輸送条件</h2>
<table class="facts2"><tbody>
${p.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
</tbody></table>
<p class="note">所要日数は目安です。次回の締切日・運賃・取扱いできない品目は、貨物の内容を伺ったうえでご案内します。</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ニュートラル・コンソリデーション</p>
<h2>貴社とお客様の関係のまま、輸送だけを請け負います</h2>
<p class="lead">中央アジア向けの混載スペースを、ニュートラルNVOCCとしてフォワーダー様にご用意しています。荷主様への直接営業は行いません。</p>
<div class="grid3">
${p.points.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">主な取扱品目</p>
<h2>${esc(p.items.h2)}</h2>
<p class="lead">${esc(p.items.lead)}</p>
<div class="grid3">
${p.items.cards.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">スケジュール</p>
<h2>仕向地と出荷スケジュール</h2>
<table>
<thead><tr>${p.destTable.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.destTable.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.destTable.head[i])}"${i === 0 || i > 1 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.destTable.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ご相談の例</p>
<h2>こんな案件でご相談いただいています</h2>
<div class="grid3">
${p.cases.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">協業までの流れ</p>
<h2>お問い合わせから出荷まで</h2>
<div class="steps">${p.steps.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>フォワーダー様向けLCLのFAQ</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">あわせてご覧ください</h3>
${relRow('<a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a>')}
</div></section>

${ctaBand(p.cta, '協業について問い合わせる')}`;

  const jsonld = [
    ...faqLd(p.faq, url),
    serviceLd(p, url, 'LCL混載（フォワーダー向けニュートラル・コンソリデーション）', ['カザフスタン', 'キルギス', 'ウズベキスタン']),
  ];
  // Give the breadcrumb its real label for this page.
  jsonld[0].itemListElement[2].name = p.crumb;

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld, extraCss });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}

/* ---------- /central-asia-truck-vs-rail/ ---------- */
{
  const p = COMPARE;
  const url = `${BASE}/${p.slug}/`;
  const main = `${hero(p, 'ルートを相談する', ['/#lcl', 'LCLのスケジュールを見る'])}

<section class="band"><div class="wrap">
<p class="kick">3つのルート比較</p>
<h2>鉄道（エクスプレス／ノーマル）とトラック</h2>
<table class="cmp">
<thead><tr>${p.cmp.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.cmp.rows.map(r => `<tr><td data-l="${esc(p.cmp.head[0])}"><b>${esc(r[0])}</b><span class="sub">${esc(r[1])}</span></td>${r.slice(2).map((c, i) => `<td data-l="${esc(p.cmp.head[i + 1])}">${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.cmp.note)}</p>
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">選び方</p>
<h2>品目・ロット・納期から選ぶ</h2>
<div class="grid3">
${p.picks.map(([h, b]) => `<article class="card" style="background:var(--bg)"><h3>${esc(h)}</h3><p>${esc(b)}</p></article>`).join('\n')}
</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">発車待ち</p>
<h2>${esc(p.waiting.h2)}</h2>
${p.waiting.p.map(t => `<p class="lead">${esc(t)}</p>`).join('\n')}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ロット別の目安</p>
<h2>貨物のまとまりで見たルートの目安</h2>
<table>
<thead><tr>${p.lots.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>
${p.lots.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(p.lots.head[i])}"${i === 1 ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>
<p class="note">${esc(p.lots.note)}</p>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>中央アジア輸送のルート選びのFAQ</h2>
${faqHtml(p.faq)}
<h3 style="margin-top:40px">あわせてご覧ください</h3>
${relRow('<a href="/partner-lcl/">フォワーダー様向けLCL</a>')}
</div></section>

${ctaBand(p.cta, 'どちらが合うか相談する')}`;

  const jsonld = [
    ...faqLd(p.faq, url),
    serviceLd(p, url, '国際貨物輸送（中国経由鉄道・トラック混載）', ['カザフスタン', 'キルギス', 'ウズベキスタン']),
  ];
  jsonld[0].itemListElement[2].name = p.crumb;

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld, extraCss });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}
