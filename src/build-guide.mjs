// Builds Japanese practical guides: /guide/ and /guide/<slug>/
import fs from 'fs';
import path from 'path';
import { GUIDES, SERVICES } from './guide.mjs';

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

const gnav = cur => `<nav class="gnav" aria-label="実務ガイド">${GUIDES.map(g => `<a href="/guide/${g.slug}/"${g.slug === cur ? ' aria-current="page"' : ''}>${esc(g.nav)}</a>`).join('')}</nav>`;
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
  const desc = '輸出入の担当者が最初につまずく国際物流の基本を、図と表でまとめました。費用の内訳、インコタームズ早見表、容積重量・CBM計算ツール、EPA・原産地証明の基本。';
  const main = `<section class="band"><div class="wrap"><div class="gcards">${GUIDES.map(g => `<a href="/guide/${g.slug}/"><b>${esc(g.h1)}</b><span>${esc(g.lead.split('。')[0])}。</span></a>`).join('')}</div></div></section>${SERVICES}`;
  const html = shell({ url, title, desc, jsonld: [bc(['実務ガイド', '/guide/'])], crumb: crumbs(['実務ガイド', '']), kick: '国際物流 実務ガイド', h1: '輸出入の実務、ここから', lead: '国際輸送の費用の内訳、取引条件、容積重量、関税を下げるEPAまで。担当者が最初につまずく基本を、図と表でまとめました。運賃や日数は貨物と時期で変わるため、個別にご案内します。', main, nav: '' });
  fs.mkdirSync(path.join(out, 'guide'), { recursive: true });
  fs.writeFileSync(path.join(out, 'guide', 'index.html'), html);
  console.log('guide/', (html.length / 1024).toFixed(1) + 'KB');
}
