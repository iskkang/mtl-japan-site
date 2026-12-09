// Builds Japanese destination landing pages: /kazakhstan/ /kyrgyzstan/ /uzbekistan/ /mongolia/ /russia/
import fs from 'fs';
import path from 'path';
import { DEST_PAGES, faqFor, STEPS } from './dest.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');

const extra = `
.crumb{font-size:13px;color:var(--mute);margin:0 0 14px}.crumb a{text-decoration:none}.crumb a:hover{text-decoration:underline}
.dhero{background:var(--soft);border-bottom:1px solid var(--line)}
.dhero h1{font-size:clamp(28px,3.8vw,44px)}
.facts2{margin-top:24px}
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:24px;counter-reset:s}
.steps div{background:var(--soft);border-radius:14px;padding:20px}
.steps b{display:block;font:800 13px/1 Archivo,var(--fb);color:var(--acc-ink);margin-bottom:8px}
.steps p{margin:6px 0 0;color:var(--mute);font-size:14px}
.faq{margin-top:20px;border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line);padding:4px 0}
.faq summary{cursor:pointer;font-weight:700;padding:14px 0;list-style:none;display:flex;justify-content:space-between;gap:16px}
.faq summary::after{content:"+";color:var(--acc-ink);font-weight:800}.faq details[open] summary::after{content:"−"}
.faq summary::-webkit-details-marker{display:none}
.faq p{margin:0 0 16px;color:var(--mute)}
.ctab{background:var(--ink);color:#fff}.ctab .lead{color:rgba(255,255,255,.8)}
@media(max-width:900px){.steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.steps{grid-template-columns:minmax(0,1fr)}}
`;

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
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:type" content="article"><meta property="og:url" content="${url}"><meta property="og:locale" content="ja_JP">
<meta property="og:image" content="https://images.unsplash.com/photo-1768813387248-9d46c8a515f1?w=1200&h=630&q=70&auto=format&fit=crop">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(o => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Noto+Sans+JP:wght@400;500;700&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:"Noto Sans JP",system-ui,sans-serif;--fh:"Zen Kaku Gothic New","Noto Sans JP",sans-serif}
${css}
${extra}
</style>
</head>
<body>
<header><div class="hd">
<a class="logo" href="/" aria-label="MTL JAPAN トップ"><img src="/logo.png" alt="MTL" width="124" height="35"><span><b>MTL JAPAN</b><small>株式会社脈日通運</small></span></a>
<nav class="mn" aria-label="メイン"><a href="/#services">サービス</a><a href="/#routes">輸送ルート</a><a href="/#lcl">中央アジアLCL</a><a href="/#company">会社概要</a><a href="/guide/">アカデミー</a></nav>
<a class="btn pri" href="/#contact">お問い合わせ</a>
</div></header>
<main>
<section class="band dhero"><div class="wrap">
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
<div class="rel">${others.map(o => `<a href="/${o.slug}/">${esc(o.nav)}向け輸送</a>`).join('')}<a href="/#services">すべてのサービス</a></div>
</div></section>

<section class="band ctab"><div class="wrap">
<h2>${esc(p.city)}向けの貨物、まずはご相談ください</h2>
<p class="lead">出発地・品名・数量（重量・寸法）・希望時期をお知らせいただければ、具体的にご案内します。送信後、受付確認メールが自動で届きます。</p>
<div class="ctas"><a class="btn pri" href="/#contact">お問い合わせフォームへ</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a></div>
</div></section>
</main>
<footer class="band"><div class="wrap">
<div><b>株式会社脈日通運（MTL JAPAN CO., LTD.）</b><br>〒102-0073 東京都千代田区九段北1-4-4 九段下ASNビル7F<br>TEL 03-6284-4506 ／ sales_japan@mtlship.com<br>物流市況データ: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a></div>
<div><nav class="lsw" aria-label="Language"><a href="/">日本語</a><a href="/en/">English</a><a href="/zh/">中文</a><a href="/ko/">한국어</a><a href="/ru/">Русский</a></nav>© MTL JAPAN CO., LTD.</div>
</div></footer>
</body>
</html>
`;
  fs.mkdirSync(path.join(out, p.slug), { recursive: true });
  fs.writeFileSync(path.join(out, p.slug, 'index.html'), html);
  console.log(p.slug, (html.length / 1024).toFixed(1) + 'KB');
}
