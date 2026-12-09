// Builds Japanese practical guides: /guide/ and /guide/<slug>/
import fs from 'fs';
import path from 'path';
import { GUIDES, SERVICES } from './guide.mjs';
import { BANK, CATS, PARTS } from './exam/index.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const ORG = { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com' };

const extra = `
.crumb{font-size:13px;color:var(--mute);margin:0 0 14px}.crumb a{text-decoration:none}.crumb a:hover{text-decoration:underline}
.dhero{background:var(--soft);border-bottom:1px solid var(--line)}
.dhero h1{font-size:clamp(28px,3.8vw,44px)}
.gbody{max-width:920px}
.gbody h2{margin:48px 0 16px;font-size:clamp(22px,2.6vw,30px)}.gbody h2:first-child{margin-top:0}
.gfig{margin:8px 0 20px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px}
.gfig svg{display:block;width:100%;height:auto;font-family:var(--fb)}
.gfig figcaption{font-size:13px;color:var(--mute);margin-top:8px}
.tscroll{overflow-x:auto;margin:8px 0 16px}
.gt{width:100%;border-collapse:collapse;font-size:15px;min-width:560px}
.gt th,.gt td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}
.gt th{font-size:13px;color:var(--mute);font-weight:700;background:var(--soft)}
.gl{padding-left:1.3em;margin:8px 0 16px}.gl li{margin:0 0 8px}
.src{font-size:13px;color:var(--mute);margin:4px 0 16px}
.facts2{margin-top:8px}
.ctab{background:var(--ink);color:#fff}.ctab .lead{color:rgba(255,255,255,.8)}
.gcards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:24px}
.gcards a{display:block;background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px;text-decoration:none}
.gcards a:hover{border-color:var(--acc)}.gcards b{display:block;font-family:var(--fh);font-size:19px;margin-bottom:6px}.gcards span{color:var(--mute);font-size:14px}
.gnav{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}.gnav a{font-size:14px;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:8px 14px;background:#fff}
.gnav a[aria-current=page]{border-color:var(--acc);color:var(--acc-ink);font-weight:700}
.calc{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:24px;align-items:start}
.calc .in,.calc .res{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px}
.calc label{display:block;font-size:13px;color:var(--mute)}
.calc input,.calc select{width:100%;min-height:44px;font:16px var(--fb);padding:8px 10px;border:1px solid var(--bord);border-radius:8px;background:#fff;color:var(--ink)}
.prow{display:grid;grid-template-columns:repeat(5,minmax(0,1fr)) 40px;gap:6px;align-items:end;margin-bottom:8px}
.prow button{min-height:44px;border:0;background:none;font-size:20px;color:var(--mute);cursor:pointer}
.addr{min-height:44px;width:100%;border:1px dashed var(--deep);border-radius:8px;background:none;color:var(--deep);font:700 14px var(--fb);cursor:pointer;margin-top:4px}
.res .big{font:900 clamp(34px,4vw,46px)/1.1 var(--fh);color:var(--acc-ink)}
.res dl{display:grid;grid-template-columns:auto auto;justify-content:space-between;gap:6px 16px;margin:16px 0 0;font-size:15px;border-top:1px solid var(--line);padding-top:12px}
.res dd{margin:0;text-align:right;font-weight:700;white-space:nowrap}
.res .hint{font-size:14px;margin:12px 0 0;padding:10px 12px;background:var(--soft);border-radius:8px}
@media(max-width:860px){.calc,.gcards{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.gt{min-width:0}.gt td::before{width:7.5em}.gfig{overflow-x:auto;padding:12px}.gfig svg{min-width:620px}}
@media(max-width:520px){.prow{grid-template-columns:repeat(3,minmax(0,1fr)) 40px}.prow label:nth-child(4),.prow label:nth-child(5){grid-column:span 1}}
`;

const TOOL = `
<div class="calc" id="cbm">
<div class="in">
<label style="margin-bottom:12px">輸送方法<select id="cm"><option value="6000">航空便（÷6,000）</option><option value="5000">クーリエ（÷5,000）</option><option value="lcl">海上LCL</option></select></label>
<div class="prow" aria-hidden="true" style="font-size:12px;color:var(--mute)"><span>縦 cm</span><span>横 cm</span><span>高さ cm</span><span>箱数</span><span>1箱 kg</span><span></span></div>
<div id="rows"></div>
<button type="button" class="addr" id="add">＋ サイズ違いの箱を追加</button>
</div>
<div class="res" aria-live="polite">
<div id="rl" style="font-size:13px;color:var(--mute)">課金重量</div>
<div class="big" id="rb">—</div>
<dl>
<dt>合計容積</dt><dd id="r1">—</dd>
<dt>才数</dt><dd id="r2">—</dd>
<dt>合計実重量</dt><dd id="r3">—</dd>
<dt id="r4l">容積重量</dt><dd id="r4">—</dd>
</dl>
<p class="hint" id="rh"></p>
<a class="btn pri" id="toq" href="/#contact" style="margin-top:16px;width:100%">この条件で見積を依頼する</a>
</div>
</div>
<script>
{
const $=id=>document.getElementById(id);let rows=[[120,100,100,2,40]];
try{const s=JSON.parse(localStorage.getItem('mtljp-cbm'));if(Array.isArray(s)&&s.length)rows=s}catch(e){}
const n=v=>Math.max(0,parseFloat(v)||0),f1=v=>v.toLocaleString('ja-JP',{maximumFractionDigits:1}),f3=v=>v.toLocaleString('ja-JP',{minimumFractionDigits:3,maximumFractionDigits:3});
const L=['縦','横','高さ','箱数','1箱の重量'];
function draw(){$('rows').innerHTML=rows.map((r,i)=>'<div class="prow">'+r.map((v,j)=>'<label><span class="hp">'+L[j]+'</span><input type="number" inputmode="decimal" min="0" step="'+(j===4?'0.1':'1')+'" value="'+n(v)+'" data-i="'+i+'" data-j="'+j+'" aria-label="'+(i+1)+'行目 '+L[j]+'"></label>').join('')+'<button type="button" data-del="'+i+'" aria-label="'+(i+1)+'行目を削除"'+(rows.length<2?' disabled':'')+'>×</button></div>').join('')}
function calc(){const m=$('cm').value;let cm3=0,kg=0;rows.forEach(([l,w,h,q,k])=>{cm3+=n(l)*n(w)*n(h)*n(q);kg+=n(k)*n(q)});
 const cbm=cm3/1e6;$('r1').textContent=f3(cbm)+' m³';$('r2').textContent=f1(cbm*35.94)+' 才';$('r3').textContent=f1(kg)+' kg';
 if(m==='lcl'){const ft=Math.max(cbm,kg/1000);$('rl').textContent='運賃トン（W/M）';$('rb').textContent=f3(ft)+' RT';$('r4l').textContent='重量トン';$('r4').textContent=f3(kg/1000)+' t';
  $('rh').textContent=cbm>=kg/1000?'容積の方が大きいため「容積建て」で計算されます。':'重量の方が大きいため「重量建て」で計算されます。'}
 else{const vw=cm3/(+m),cw=Math.ceil(Math.max(kg,vw)*2-1e-9)/2;$('rl').textContent='課金重量';$('rb').textContent=f1(cw)+' kg';$('r4l').textContent='容積重量';$('r4').textContent=f1(vw)+' kg';
  $('rh').textContent=vw>kg?'容積重量の方が大きいため「容積建て」です。梱包を小さくすると課金重量が下がります。':'実重量の方が大きいため「重量建て」です。'}
 try{localStorage.setItem('mtljp-cbm',JSON.stringify(rows))}catch(e){}
 return{cbm,kg,m}}
$('rows').addEventListener('input',e=>{const t=e.target;if(t.dataset.i==null)return;rows[+t.dataset.i][+t.dataset.j]=n(t.value);calc()});
$('rows').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;rows.splice(+b.dataset.del,1);draw();calc()});
$('add').addEventListener('click',()=>{rows.push([50,40,40,1,10]);draw();calc()});
$('cm').addEventListener('change',calc);
$('toq').addEventListener('click',()=>{const r=calc();try{const q=JSON.parse(localStorage.getItem('mtljp-q')||'{}');
 q.size=rows.map(([l,w,h,c,k])=>n(l)+'×'+n(w)+'×'+n(h)+'cm ×'+n(c)+'箱（1箱'+n(k)+'kg）').join('、')+' ／ 合計 '+f3(r.cbm)+'m³・'+f1(r.kg)+'kg';
 localStorage.setItem('mtljp-q',JSON.stringify(q))}catch(e){}});
draw();calc();
}
</script>`;

const shell = ({ url, title, desc, jsonld, crumb, kick, h1, lead, main, nav }) => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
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
<nav class="mn" aria-label="メイン"><a href="/#services">サービス</a><a href="/#routes">輸送ルート</a><a href="/guide/">実務ガイド</a><a href="/#company">会社概要</a></nav>
<a class="btn pri" href="/#contact">お問い合わせ</a>
</div></header>
<main>
<section class="band dhero"><div class="wrap">
<p class="crumb">${crumb}</p>
<p class="kick">${esc(kick)}</p>
<h1>${esc(h1)}</h1>
<p class="lead">${esc(lead)}</p>
${nav}
</div></section>
${main}
<section class="band ctab"><div class="wrap">
<h2>貨物のこと、まずはご相談ください</h2>
<p class="lead">出発地・仕向地・品名・数量（重量・寸法）・希望時期をお知らせいただければ、輸送方法ごとにご案内します。送信後、受付確認メールが自動で届き、担当者より2営業日以内にご連絡します。</p>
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

const gnav = cur => `<nav class="gnav" aria-label="実務ガイド">${GUIDES.map(g => `<a href="/guide/${g.slug}/"${g.slug === cur ? ' aria-current="page"' : ''}>${esc(g.nav)}</a>`).join('')}<a href="/guide/mock-exam/"${cur === 'mock-exam' ? ' aria-current="page"' : ''}>模擬試験</a></nav>`;
const crumbs = (...items) => [['MTL JAPAN', '/'], ...items].map(([n, u], i, a) => i < a.length - 1 ? `<a href="${u}">${esc(n)}</a>` : esc(n)).join(' ／ ');
const bc = (...items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['MTL JAPAN', '/'], ...items].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BASE + u })) });

for (const g of GUIDES) {
  const url = `${BASE}/guide/${g.slug}/`;
  const main = `<section class="band"><div class="wrap gbody">${g.tool ? TOOL : ''}${g.body}</div></section>${SERVICES}`;
  const jsonld = [bc(['実務ガイド', '/guide/'], [g.nav, `/guide/${g.slug}/`]),
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'ja', author: ORG, publisher: ORG, mainEntityOfPage: url }];
  const html = shell({ url, title: g.title, desc: g.desc, jsonld, crumb: crumbs(['実務ガイド', '/guide/'], [g.nav, '']), kick: '国際物流 実務ガイド', h1: g.h1, lead: g.lead, main, nav: gnav(g.slug) });
  fs.mkdirSync(path.join(out, 'guide', g.slug), { recursive: true });
  fs.writeFileSync(path.join(out, 'guide', g.slug, 'index.html'), html);
  console.log('guide/' + g.slug, (html.length / 1024).toFixed(1) + 'KB');
}

{
  const url = `${BASE}/guide/`;
  const title = '国際物流 実務ガイド｜費用の内訳・インコタームズ・容積重量・EPA｜MTL JAPAN';
  const desc = '輸出入の担当者が最初につまずく国際物流の基本を、図と表でまとめました。費用の内訳、インコタームズ早見表、容積重量・CBM計算ツール、EPA・原産地証明の基本、貿易実務の模擬試験。';
  const main = `<section class="band"><div class="wrap"><div class="gcards"><a href="/guide/mock-exam/"><b>貿易実務 模擬試験（C級レベル）</b><span>本番と同じ4形式・65問・150点満点。分野別の練習と全問解説付き。</span></a>${GUIDES.map(g => `<a href="/guide/${g.slug}/"><b>${esc(g.h1)}</b><span>${esc(g.lead.split('。')[0])}。</span></a>`).join('')}</div></div></section>${SERVICES}`;
  const html = shell({ url, title, desc, jsonld: [bc(['実務ガイド', '/guide/'])], crumb: crumbs(['実務ガイド', '']), kick: '国際物流 実務ガイド', h1: '輸出入の実務、ここから', lead: '国際輸送の費用の内訳、取引条件、容積重量、関税を下げるEPAまで。担当者が最初につまずく基本を、図と表でまとめました。運賃や日数は貨物と時期で変わるため、個別にご案内します。', main, nav: '' });
  fs.mkdirSync(path.join(out, 'guide'), { recursive: true });
  fs.writeFileSync(path.join(out, 'guide', 'index.html'), html);
  console.log('guide/', (html.length / 1024).toFixed(1) + 'KB');
}

// ── /guide/mock-exam/ : 貿易実務 模擬試験 (C級レベル) ──
{
  const slug = 'mock-exam', url = `${BASE}/guide/${slug}/`, dir = path.join(out, 'guide', slug);
  const bank = BANK.map(({ id, c, t, q, o, a, e, g }) => ({ id, c, t, q, o, a, e, g }));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'bank.js'), 'window.MTLX=' + JSON.stringify({ q: bank, cats: CATS, parts: PARTS }) + ';\n');
  const app = fs.readFileSync(path.join(here, 'exam', 'app.js'), 'utf8');
  const counts = Object.keys(CATS).map(k => [CATS[k][0], BANK.filter(q => q.c === k).length, CATS[k][1]]);
  const css2 = `
.mx{margin:0 0 8px}
.mx-modes{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:16px}
.mx-card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px;display:flex;flex-direction:column;gap:10px}
.mx-card.mx-main{border:2px solid var(--acc)}
.mx-card p{margin:0;color:var(--mute);font-size:15px}.mx-card .btn{margin-top:auto}
.mx-tag{align-self:flex-start;font:700 12px/1 var(--fb);background:var(--acc);color:#fff;border-radius:999px;padding:6px 10px}.mx-tag.soft{background:var(--deep2);color:var(--deep)}
.mx-best{color:var(--ink)!important}.mx-best b{color:var(--acc-ink)}
.mx-sel{font-size:13px;color:var(--mute)}.mx-sel select{display:block;width:100%;min-height:44px;margin-top:4px;font:16px var(--fb);padding:8px 10px;border:1px solid var(--bord);border-radius:8px;background:#fff;color:var(--ink)}
.mx-card .btn.sec,.mx-again .btn.sec,.mx-nav .btn.sec{color:var(--deep);border-color:var(--deep)}
.mx-box{background:#fff;border:1px solid var(--line);border-radius:14px;padding:clamp(18px,3vw,32px);max-width:860px}
.mx-intro h3{font-size:24px;margin:4px 0 8px}.mx-step{font:700 13px var(--fb);color:var(--acc-ink);margin:0}
.mx-note{font-size:14px;color:var(--mute);background:var(--soft);border-radius:8px;padding:10px 12px}
.mx-bar{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:space-between;font-size:14px;color:var(--mute)}
.mx-time{font:800 18px Archivo,var(--fb);color:var(--ink);font-variant-numeric:tabular-nums}.mx-time.low{color:#c0392b}
.mx-cat{font-weight:700;color:var(--deep)}
.mx-prog{height:6px;background:var(--soft);border-radius:99px;margin:10px 0 18px;overflow:hidden}.mx-prog i{display:block;height:100%;background:var(--acc)}
.mx-q{font-size:clamp(17px,2vw,19px);font-weight:500;line-height:1.8;margin:0 0 18px}
.mx-blank{display:inline-block;border-bottom:2px solid var(--acc);color:var(--acc-ink);font-weight:700}
.mx-opts{display:grid;gap:10px}.mx-opts.tf{grid-template-columns:1fr 1fr}
.mx-opt{display:flex;gap:12px;align-items:center;text-align:left;width:100%;min-height:52px;padding:10px 14px;border:1.5px solid var(--bord);border-radius:10px;background:#fff;font:16px/1.6 var(--fb);color:var(--ink);cursor:pointer}
.mx-opt:hover:not([disabled]){border-color:var(--deep)}
.mx-opt.sel{border-color:var(--deep);background:var(--deep2);font-weight:700}
.mx-opt.ok{border-color:#1e8e5a;background:#e9f7ef}.mx-opt.ng{border-color:#c0392b;background:#fcecea}
.mx-opts.tf .mx-opt{justify-content:center;font-weight:700;font-size:18px}
.mx-k{flex:none;width:26px;height:26px;border-radius:50%;background:var(--soft);display:inline-grid;place-items:center;font:700 13px var(--fb);color:var(--mute)}.mx-k:empty{display:none}
.mx-fb{margin-top:16px;padding:14px 16px;border-radius:10px;font-size:15px}.mx-fb.ok{background:#e9f7ef}.mx-fb.ng{background:#fcecea}.mx-fb p{margin:6px 0 0}
.mx-link{display:inline-block;margin-top:8px;font-weight:700;color:var(--deep)}
.mx-nav{display:flex;gap:10px;justify-content:space-between;margin-top:20px}.mx-nav .btn:only-child{margin-left:auto}
.mx-nav .btn[disabled]{opacity:.35;cursor:default}
.mx-dots{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px;border-top:1px solid var(--line);padding-top:14px}
.mx-dots button{width:34px;height:34px;border:1px solid var(--bord);border-radius:8px;background:#fff;font:600 13px var(--fb);color:var(--mute);cursor:pointer}
.mx-dots button.a{background:var(--deep2);border-color:var(--deep);color:var(--deep)}.mx-dots button.c{outline:2px solid var(--acc);outline-offset:1px}
.mx-score{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin:6px 0 10px}.mx-score b{font:900 clamp(44px,6vw,64px)/1 var(--fh);color:var(--acc-ink)}.mx-score span{font-size:18px;color:var(--mute)}
.mx-score em{font-style:normal;font-weight:700;border-radius:999px;padding:6px 12px;font-size:14px}.mx-score em.pass{background:#e9f7ef;color:#1e6b45}.mx-score em.fail{background:#fff3e8;color:var(--acc-ink)}
.mx-res h3{margin:26px 0 12px}
.mx-hero{display:flex;align-items:center;gap:clamp(14px,3vw,28px);margin:4px 0 12px}.mx-hero .mx-score{margin:0 0 6px}
.mx-face{flex:none;width:clamp(96px,16vw,132px);height:auto;overflow:visible}
.mx-msg{margin:0;font-size:15px;color:var(--ink)}.mx-msg b{display:block;font-size:17px;color:var(--deep)}.mx-t8 .mx-msg b,.mx-t9 .mx-msg b{color:var(--acc-ink)}
@media(prefers-reduced-motion:no-preference){.mx-t9 .mx-face,.mx-t8 .mx-face{animation:mxhop .9s ease-out 2}.mx-t0 .mx-face{animation:mxfall 1.1s cubic-bezier(.5,0,.75,0) both}.mx-t1 .mx-face,.mx-t2 .mx-face{animation:mxshake .5s ease-in-out 2}}
@keyframes mxhop{0%,100%{transform:translateY(0)}35%{transform:translateY(-14px) rotate(-4deg)}60%{transform:translateY(0) rotate(3deg)}}
@keyframes mxfall{0%{transform:translateY(-60px) rotate(-20deg);opacity:0}60%{opacity:1}100%{transform:translateY(0) rotate(8deg)}}
@keyframes mxshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media(max-width:520px){.mx-hero{align-items:flex-start}}
.mx-tbl{width:100%;border-collapse:collapse;font-size:15px;margin-top:8px}.mx-tbl th,.mx-tbl td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line)}.mx-tbl th{font-size:13px;color:var(--mute);background:var(--soft)}
.mx-cb{display:grid;grid-template-columns:11em minmax(0,1fr) 3.2em 3.2em;gap:10px;align-items:center;font-size:14px;margin:6px 0}
.mx-cb div{height:10px;background:var(--soft);border-radius:99px;overflow:hidden}.mx-cb i{display:block;height:100%;background:var(--deep)}.mx-cb i.lo{background:var(--acc)}
.mx-cb b{text-align:right}.mx-cb small{color:var(--mute)}
.mx-weak{margin-top:18px;background:#fff7f0;border:1px solid #f6d2b8;border-radius:10px;padding:12px 16px}.mx-weak ul{margin:8px 0 0;padding-left:1.2em}.mx-weak li{margin:4px 0}
.mx-lnk{border:0;background:none;padding:0;font:700 14px var(--fb);color:var(--deep);text-decoration:underline;cursor:pointer}
.mx-again{display:flex;flex-wrap:wrap;gap:10px;margin:22px 0}
.mx-rv summary{cursor:pointer;font-weight:700}.mx-only{display:flex;align-items:center;gap:8px;margin:10px 0;font-size:14px}.mx-only input{flex:none;width:18px;height:18px;margin:0;padding:0;min-height:0;accent-color:var(--deep)}
.mx-rv ol{list-style:none;padding:0;margin:0}.mx-rv li{border-top:1px solid var(--line);padding:12px 0;font-size:15px}.mx-rv li p{margin:4px 0}
.mx-rv li.ng .mx-rq span{background:#c0392b}.mx-rq span{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:6px;background:#1e8e5a;color:#fff;font:700 12px var(--fb);margin-right:8px;padding:0 4px}
.mx-re{color:var(--mute)}.mx-rv ol.ngonly li.ok{display:none}
@media(max-width:860px){.mx-modes{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){.mx-opts.tf{grid-template-columns:1fr}.mx-cb{grid-template-columns:7.5em minmax(0,1fr) 3em}.mx-cb small{display:none}}
`;
  const fmtTable = `<div class="tscroll"><table class="gt"><thead><tr><th>パート</th><th>形式</th><th>問題数</th><th>配点</th><th>制限時間</th></tr></thead><tbody>${PARTS.map(p => `<tr><td>${esc(p.name.split(' ')[0])}</td><td>${esc(p.name.split(' ')[1])}</td><td>${p.n}問</td><td>${p.n * p.pt}点</td><td>${p.min}分</td></tr>`).join('')}<tr><td><b>合計</b></td><td></td><td><b>65問</b></td><td><b>150点</b></td><td><b>60分</b></td></tr></tbody></table></div>`;
  const catTable = `<div class="tscroll"><table class="gt"><thead><tr><th>出題分野</th><th>収録問題数</th><th>関連ガイド</th></tr></thead><tbody>${counts.map(([n, c, g]) => `<tr><td>${esc(n)}</td><td>${c}問</td><td>${g ? `<a href="/guide/${g}/">${esc(GUIDES.find(x => x.slug === g)?.nav || '')}</a>` : '—'}</td></tr>`).join('')}</tbody></table></div>`;
  const body = `<section class="band" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap"><div id="mx" class="mx"><noscript><p>模擬試験を利用するにはJavaScriptを有効にしてください。</p></noscript></div></div></section>
<section class="band" style="background:var(--soft)"><div class="wrap gbody">
<h2>この模擬試験について</h2>
<p>貿易実務検定®C級の「貿易実務」科目と同じ4つの出題形式・問題数・制限時間で構成しています。1回ごとに${BANK.length}問の問題バンクから分野が偏らないように出題するため、繰り返し挑戦できます。</p>
${fmtTable}
<p class="src">合格ラインの目安は8割（150点中120点）です。本試験はこのほかに「貿易実務英語」（50点）があり、2科目合計200点のうち160点を基準に合否が決まります。英語科目は現在収録していません。</p>
<h2>出題分野と収録問題数</h2>
${catTable}
<h2>ご利用にあたって</h2>
<ul class="gl">
<li>問題はすべてMTL JAPANが独自に作成した練習問題です。過去問題の転載ではありません。</li>
<li>本ページは日本貿易実務検定協会®とは関係ありません。「貿易実務検定」は同協会の登録商標です。試験の最新の出題範囲や日程は、同協会の公式サイトでご確認ください。</li>
<li>法令・規則は改正されることがあります。実際の取引では、最新の規則と個別の条件を必ずご確認ください。</li>
<li>成績はお使いのブラウザにだけ保存され、MTL JAPANに送信されることはありません。</li>
</ul>
</div></section>${SERVICES}`;
  const title = '貿易実務 模擬試験（C級レベル）無料｜65問・150点満点・全問解説｜MTL JAPAN';
  const desc = `貿易実務検定C級と同じ4形式（正誤・選択・語群選択・三答択一）・65問・60分の模擬試験を無料で。${BANK.length}問の問題バンクから毎回出題し、分野別の正答率と全問解説で苦手を確認できます。登録不要。`;
  const jsonld = [bc(['実務ガイド', '/guide/'], ['模擬試験', `/guide/${slug}/`]),
    { '@context': 'https://schema.org', '@type': 'WebPage', name: '貿易実務 模擬試験（C級レベル）', description: desc, inLanguage: 'ja', url, publisher: ORG, isAccessibleForFree: true }];
  let html = shell({ url, title, desc, jsonld, crumb: crumbs(['実務ガイド', '/guide/'], ['模擬試験', '']), kick: '貿易実務 模擬試験', h1: '貿易実務検定C級レベル 模擬試験', lead: `本番と同じ4つの出題形式・制限時間で、65問・150点満点の模擬試験に挑戦できます。分野別の練習モードもあり、全問に解説付き。登録不要・無料です。`, main: body, nav: gnav(slug) });
  html = html.replace('</style>', css2 + '</style>').replace('</main>', `</main>\n<script src="/guide/${slug}/bank.js"></script>\n<script>\n${app}</script>`);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('guide/' + slug, (html.length / 1024).toFixed(1) + 'KB', 'bank', BANK.length);
}
