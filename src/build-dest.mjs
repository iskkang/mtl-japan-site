// Builds Japanese destination landing pages: /kazakhstan/ /kyrgyzstan/ /uzbekistan/ /mongolia/ /russia/
import fs from 'fs';
import path from 'path';
import { DEST_PAGES, faqFor, STEPS } from './dest.mjs';
import { BASE, esc, out, pageHtml, ctabIn, tipbox } from './page-shell.mjs';

// Cross links shown on the Central Asia destination pages (added by build-cross.mjs).
const CA = ['kazakhstan', 'kyrgyzstan', 'uzbekistan'];
const CROSS_LINKS = `<a href="/small-lot/">小口貨物の国際輸送</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a><a href="/partner-lcl/">フォワーダー様向けLCL</a><a href="/soc-container/">SOCコンテナの販売・調達</a>`;

for (const p of DEST_PAGES) {
  const url = `${BASE}/${p.slug}/`;
  const faq = faqFor(p);
  const others = DEST_PAGES.filter(x => x.slug !== p.slug);
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: p.kick, item: url } ] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'Service', serviceType: '国際貨物輸送', name: p.h1, description: p.desc,
      provider: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com' },
      areaServed: p.facts[0][1] },
  ];
  const main = `<section class="band dhero"><div class="wrap">
<p class="crumb"><a href="/">MTL JAPAN</a> ／ ${esc(p.kick)}</p>
<p class="kick">${esc(p.kick)}</p>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="ctas"><a class="btn pri" href="/#contact">見積りを依頼する</a><a class="btn sec" href="/#routes">輸送ルート図を見る</a></div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">概要</p>
<h2>${esc(p.city)}向けの輸送条件</h2>
<table class="facts2"><tbody>
${p.facts.map(([k, v]) => `<tr><th scope="row" style="width:12em">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
</tbody></table>
<p class="note">所要日数は目安です。運賃・次回の締切日・取扱いできない品目は、貨物の内容を伺ったうえでご案内します。</p>
${p.tip ? tipbox(p.tip) : ''}
</div></section>

<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">ご依頼の流れ</p>
<h2>お問い合わせから到着まで</h2>
<div class="steps">${STEPS.map(([t, d], i) => `<div><b>STEP ${i + 1}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
</div></section>

<section class="band"><div class="wrap">
<p class="kick">よくあるご質問</p>
<h2>${esc(p.city)}向け輸送のFAQ</h2>
<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<h3 style="margin-top:40px">ほかの仕向地</h3>
<div class="rel">${others.map(o => `<a href="/${o.slug}/">${esc(o.nav)}向け輸送</a>`).join('')}${CA.includes(p.slug) ? CROSS_LINKS : ''}<a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/#services">すべてのサービス</a></div>
</div></section>

<section class="band ctab"><div class="wrap">
${ctabIn(`<h2>${esc(p.city)}向けの貨物、まずはご相談ください</h2>
<p class="lead">出発地・品名・数量（重量・寸法）・希望時期をお知らせいただければ、具体的にご案内します。送信後、受付確認メールが自動で届きます。</p>
<div class="ctas"><a class="btn pri" href="/#contact">お問い合わせフォームへ</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a></div>`)}
</div></section>`;

  const html = pageHtml({ title: p.title, desc: p.desc, url, main, jsonld });
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}
