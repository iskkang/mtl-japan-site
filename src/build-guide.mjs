// Builds Japanese practical guides: /guide/ and /guide/<slug>/
import fs from 'fs';
import path from 'path';
import { ctabIn } from './page-shell.mjs';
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
/* The related-link pills (.rel a, white background from style.css) sit inside the dark CTA band,
   where text inherits #fff — white on white. Give them the dark-band treatment on every width. */
.ctab .rel a{background:transparent;border-color:rgba(255,255,255,.35);color:#fff}
.ctab .rel a:hover{border-color:#fff;color:#fff}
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
.faq{margin-top:20px;border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line);padding:4px 0}
.faq summary{cursor:pointer;font-weight:700;padding:14px 0;list-style:none;display:flex;justify-content:space-between;gap:16px}
.faq summary::after{content:"+";color:var(--acc-ink);font-weight:800}.faq details[open] summary::after{content:"−"}
.faq summary::-webkit-details-marker{display:none}
.faq p{margin:0 0 16px;color:var(--mute)}
`;

// Styles for the MYAKU blocks, injected only into the pages that show them (hub, invoice, DG).
const MIPU_CSS = `/* MYAKU — MTL official mascot. Used only for the academy intro card and the tip card. */
.mipu-intro{display:grid;grid-template-columns:minmax(0,1fr) 268px;gap:28px;align-items:center;margin:0 0 26px;padding:24px 28px;background:linear-gradient(135deg,#F0FDFA 0%,#F6FBFD 60%,#FFF9E8 100%);border:1px solid #C6EDE6;border-radius:18px}
.mipu-kick{display:inline-block;margin:0 0 10px;font:700 12px/1 var(--fb);letter-spacing:.08em;color:#0F2942;background:#FFD84D;border-radius:999px;padding:6px 11px}
.mipu-name{margin:0 0 10px;font:900 clamp(22px,2.4vw,28px)/1.25 var(--fh);color:#0F2942}
.mipu-name span{margin-left:8px;font:800 12px Archivo,var(--fb);letter-spacing:.14em;color:#0F766E;vertical-align:2px}
.mipu-copy{margin:0;font-size:15px;line-height:1.8;color:var(--mute);max-width:52ch}
.mipu-intro figure{margin:0;display:flex;justify-content:center}
.mipu-intro img{width:100%;max-width:248px;height:auto;filter:drop-shadow(0 12px 22px rgba(15,41,66,.14))}
.mipu-tip{display:grid;grid-template-columns:84px minmax(0,1fr);gap:16px;align-items:center;margin:0 0 26px;padding:16px 20px 16px 14px;background:#F0FDFA;border:1px solid #C6EDE6;border-radius:14px}
.mipu-tip img{width:84px;height:auto;display:block}
.mipu-tip .mipu-kick{margin-bottom:8px}
.mipu-tip p{margin:0;font-size:14.5px;line-height:1.8;color:var(--ink)}
.mipu-tip a{color:#0F766E;font-weight:700;text-decoration:none;border-bottom:1px solid rgba(15,118,110,.4);white-space:nowrap}
.mipu-tip a:hover{border-bottom-color:#0F766E}
@media(max-width:760px){.mipu-intro{grid-template-columns:minmax(0,1fr);gap:14px;padding:20px}.mipu-intro figure{order:-1;justify-content:flex-start}.mipu-intro img{max-width:150px}}
@media(max-width:520px){.mipu-tip{grid-template-columns:62px minmax(0,1fr);gap:12px;padding:14px}.mipu-tip img{width:62px}.mipu-tip p{font-size:14px}}
`;

// MYAKU（ミャック） blocks. The character design stays identical on every page, but the pose
// follows the page: greeting on the hub, glasses and pointer in the study guides,
// clipboard in the calculators and invoice tool, check gesture on dangerous goods,
// magnifying glass on the 404 page, question mark on the contact form, ojigi in the sent dialog,
// and happy / worried / sad on the mock-exam result screen.
const MIPU_POSES = {
  greet:    { file: 'mipu',            w: 800, h: 892 },
  study:    { file: 'mipu-study',      w: 800, h: 865 },
  work:     { file: 'mipu-work',       w: 880, h: 986 },
  alert:    { file: 'mipu-alert',      w: 800, h: 858 },
  search:   { file: 'mipu-404',        w: 800, h: 807 },
  question: { file: 'mipu-question',   w: 800, h: 1108 },
  bow:      { file: 'mipu-bow',        w: 800, h: 794 },
  happy:    { file: 'mipu-happy',      w: 800, h: 882 },
  worried:  { file: 'mipu-worried',    w: 800, h: 982 },
  sad:      { file: 'mipu-sad',        w: 800, h: 826 },
  logo:     { file: 'mipu-logo-wave',  w: 800, h: 581 },
};
const MIPU_POSE_BY_SLUG = {
  'tsukanshi': 'study',
  'mock-exam': 'study',
  'incoterms': 'study',
  'epa-origin': 'study',
  'invoice-generator': 'work',
  'cbm-calculator': 'work',
  'freight-cost': 'work',
  'dangerous-goods': 'alert',
};
const MIPU_PICTURE = (w, alt, lazy, pose = 'greet') => {
  const p = MIPU_POSES[pose] || MIPU_POSES.greet;
  return `<picture><source srcset="/${p.file}.webp" type="image/webp"><img src="/${p.file}.png" alt="${esc(alt)}" width="${w}" height="${Math.round(w * p.h / p.w)}"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;
};
const MIPU_INTRO = `<div class="mipu-intro">
<div>
<p class="mipu-kick">MTL 公式マスコット</p>
<p class="mipu-name">ミャック<span>MYAKU</span></p>
<p class="mipu-copy">「世界の物流を、ひとつにつなぐ」をモットーに、貿易・物流の学びを案内するマスコットです。ガイドの各ページでは、つまずきやすいところに「ミャックのワンポイント」を添えています。</p>
</div>
<figure>${MIPU_PICTURE(248, 'MTL公式マスコット「ミャック（MYAKU）」', false)}</figure>
</div>`;
const mipuTip = (t, pose) => `<aside class="mipu-tip">${MIPU_PICTURE(84, 'MTL公式マスコット ミャック（MYAKU）', true, pose)}
<div><p class="mipu-kick">ミャックのワンポイント</p>
<p>${t.text}${t.link ? ` <a href="${t.link.href}">${esc(t.link.label)}</a>` : ''}</p></div>
</aside>`;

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
// GA4: one cbm_calculate per burst of edits (1.2s idle), capped per page view so typing does not spam.
// Only the transport type, the number of box rows and a CBM bucket are sent — never the entered values.
const track=(t,p)=>{try{if(window.gtag)gtag('event',t,p)}catch(e){}};
const tb=v=>v<0.5?'under_0.5':v<1?'0.5_to_1':v<5?'1_to_5':v<20?'5_to_20':'over_20';
let pcT=0,pcN=0;
function ping(){clearTimeout(pcT);pcT=setTimeout(()=>{const r=calc();if(pcN>=8)return;pcN++;const m=$('cm').value;
 track('cbm_calculate',{transport:m==='lcl'?'lcl':m==='5000'?'courier':'air',box_rows:rows.length,cbm_bucket:tb(r.cbm)})},1200)}
function draw(){$('rows').innerHTML=rows.map((r,i)=>'<div class="prow">'+r.map((v,j)=>'<label><span class="hp">'+L[j]+'</span><input type="number" inputmode="decimal" min="0" step="'+(j===4?'0.1':'1')+'" value="'+n(v)+'" data-i="'+i+'" data-j="'+j+'" aria-label="'+(i+1)+'行目 '+L[j]+'"></label>').join('')+'<button type="button" data-del="'+i+'" aria-label="'+(i+1)+'行目を削除"'+(rows.length<2?' disabled':'')+'>×</button></div>').join('')}
function calc(){const m=$('cm').value;let cm3=0,kg=0;rows.forEach(([l,w,h,q,k])=>{cm3+=n(l)*n(w)*n(h)*n(q);kg+=n(k)*n(q)});
 const cbm=cm3/1e6;$('r1').textContent=f3(cbm)+' m³';$('r2').textContent=f1(cbm*35.94)+' 才';$('r3').textContent=f1(kg)+' kg';
 if(m==='lcl'){const ft=Math.max(cbm,kg/1000);$('rl').textContent='運賃トン（W/M）';$('rb').textContent=f3(ft)+' RT';$('r4l').textContent='重量トン';$('r4').textContent=f3(kg/1000)+' t';
  $('rh').textContent=cbm>=kg/1000?'容積の方が大きいため「容積建て」で計算されます。':'重量の方が大きいため「重量建て」で計算されます。'}
 else{const vw=cm3/(+m),cw=Math.ceil(Math.max(kg,vw)*2-1e-9)/2;$('rl').textContent='課金重量';$('rb').textContent=f1(cw)+' kg';$('r4l').textContent='容積重量';$('r4').textContent=f1(vw)+' kg';
  $('rh').textContent=vw>kg?'容積重量の方が大きいため「容積建て」です。梱包を小さくすると課金重量が下がります。':'実重量の方が大きいため「重量建て」です。'}
 try{localStorage.setItem('mtljp-cbm',JSON.stringify(rows))}catch(e){}
 return{cbm,kg,m}}
$('rows').addEventListener('input',e=>{const t=e.target;if(t.dataset.i==null)return;rows[+t.dataset.i][+t.dataset.j]=n(t.value);calc();ping()});
$('rows').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;rows.splice(+b.dataset.del,1);draw();calc();ping()});
$('add').addEventListener('click',()=>{rows.push([50,40,40,1,10]);draw();calc();ping()});
$('cm').addEventListener('change',()=>{calc();ping()});
$('toq').addEventListener('click',()=>{const r=calc();
 track('cbm_quote_click',{transport:$('cm').value==='lcl'?'lcl':$('cm').value==='5000'?'courier':'air',box_rows:rows.length,cbm_bucket:tb(r.cbm)});
 try{const q=JSON.parse(localStorage.getItem('mtljp-q')||'{}');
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
<nav class="mn" aria-label="メイン"><a href="/#services">サービス</a><a href="/#routes">輸送ルート</a><a href="/guide/">アカデミー</a><a href="/#company">会社概要</a></nav>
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
${ctabIn(`<h2>貨物のこと、まずはご相談ください</h2>
<p class="lead">出発地・仕向地・品名・数量（重量・寸法）・希望時期をお知らせいただければ、輸送方法ごとにご案内します。送信後、受付確認メールが自動で届き、担当者より2営業日以内にご連絡します。</p>
<div class="ctas"><a class="btn pri" href="/#contact">お問い合わせフォームへ</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:sales_japan@mtlship.com">sales_japan@mtlship.com</a></div>
<div class="rel" style="margin-top:20px"><a href="/small-lot/">小口貨物の国際輸送</a><a href="/partner-lcl/">フォワーダー様向け 中央アジアLCL</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a><a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/soc-container/">SOCコンテナの販売・調達</a><a href="/#lcl">LCLのスケジュール</a></div>`)}
</div></section>
</main>
<footer class="band"><div class="wrap">
<div><b>株式会社脈日通運（MTL JAPAN CO., LTD.）</b><br>〒102-0073 東京都千代田区九段北1-4-4 九段下ASNビル7F<br>TEL 03-6284-4506 ／ sales_japan@mtlship.com<br>物流市況データ: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a></div>
<div><nav class="lsw" aria-label="Language"><a href="/">日本語</a><a href="/en/">English</a><a href="/zh/">中文</a><a href="/ko/">한국어</a><a href="/ru/">Русский</a></nav>© MTL JAPAN CO., LTD.</div>
</div></footer>
</body>
</html>
`;

const gnav = cur => `<nav class="gnav" aria-label="実務ガイド">${GUIDES.map(g => `<a href="/guide/${g.slug}/"${g.slug === cur ? ' aria-current="page"' : ''}>${esc(g.nav)}</a>`).join('')}<a href="/guide/mock-exam/"${cur === 'mock-exam' ? ' aria-current="page"' : ''}>模擬試験</a><a href="/guide/tsukanshi/">通関士試験</a></nav>`;
const crumbs = (...items) => [['MTL JAPAN', '/'], ...items].map(([n, u], i, a) => i < a.length - 1 ? `<a href="${u}">${esc(n)}</a>` : esc(n)).join(' ／ ');
const bc = (...items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['MTL JAPAN', '/'], ...items].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BASE + u })) });

// The invoice / packing-list generator is an app rather than an article: its markup, styles and
// client script live in src/invoice/ so the tool can be edited without touching this build.
const invoiceDir = path.join(here, 'invoice');
const INVOICE_TOOL = fs.readFileSync(path.join(invoiceDir, 'tool.html'), 'utf8');
// The generator page closes with a CTA about the documents it produces — the shared SERVICES block
// pitches the Central Asia inland route, which does not fit a page about invoices and packing lists.
const INVOICE_SERVICES = `
<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">輸送・通関のご相談</p>
<h2>書類の準備ができたら、実際の輸送手配へ</h2>
<p class="lead">作成したインボイス・パッキングリストをもとに、海上（FCL・LCL）・航空輸送から、日本側の輸出入通関・国内輸送まで一貫して手配します。中国・東南アジア・ロシア極東・中東・欧米などへの海上・航空輸送、中央アジア・モンゴル向けの鉄道・トラック輸送まで、航路ごとにご案内します。</p>
<ul class="gl">
<li><b>書類から手配まで一つの窓口</b>：インボイスの内容をもとに、輸送方法の選定、B/L・パッキングリストとの照合、通関手配までを同じ担当が進めます。</li>
<li><b>コンテナ1本に満たない貨物も</b>：LCLの混載でお預かりし、決まったスケジュールで出荷します。</li>
<li><b>日本語・英語・中国語・ロシア語で対応</b>：仕向地の取引先や通関業者とのやり取りも支援します。</li>
</ul>
<p class="note">仕向地・品名・数量（重量・寸法）・インコタームズが決まっていれば、通関に必要な書類とあわせてお見積りします。<a href="/#contact">お問い合わせフォーム</a>または sales_japan@mtlship.com までご連絡ください。</p>
<div class="rel"><a href="/guide/freight-cost/">国際輸送の費用の内訳</a><a href="/guide/incoterms/">インコタームズ早見表</a><a href="/guide/cbm-calculator/">容積重量・CBM計算</a><a href="/guide/epa-origin/">EPA・原産地証明</a><a href="/#services">輸送サービス一覧</a></div>
</div></section>`;
const INVOICE_CSS = fs.readFileSync(path.join(invoiceDir, 'tool.css'), 'utf8');
const INVOICE_JS = fs.readFileSync(path.join(invoiceDir, 'app.js'), 'utf8');

for (const g of GUIDES) {
  const url = `${BASE}/guide/${g.slug}/`;
  const faq = g.faq ? `<h2>よくあるご質問</h2><div class="faq">${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : '';
  const isApp = g.tool === 'invoice';
  const tip = g.mipuTip ? mipuTip(g.mipuTip, MIPU_POSE_BY_SLUG[g.slug]) : '';
  const main = isApp
    ? `${INVOICE_TOOL}<section class="band"><div class="wrap gbody">${tip}${g.body}${faq}</div></section>${INVOICE_SERVICES}`
    : `<section class="band"><div class="wrap gbody">${g.tool ? TOOL : ''}${tip}${g.body}${faq}</div></section>${SERVICES}`;
  const jsonld = [bc(['アカデミー', '/guide/'], [g.nav, `/guide/${g.slug}/`]),
    { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'ja', author: ORG, publisher: ORG, mainEntityOfPage: url, ...(g.date ? { datePublished: g.date, dateModified: g.date } : {}) },
    ...(isApp ? [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: g.h1, description: g.desc, url, applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'ja', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' }, publisher: ORG }] : []),
    ...(g.faq ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])];
  let html = shell({ url, title: g.title, desc: g.desc, jsonld, crumb: crumbs(['アカデミー', '/guide/'], [g.nav, '']), kick: isApp ? '無料ツール' : '国際物流 実務ガイド', h1: g.h1, lead: g.lead, main, nav: gnav(g.slug) });
  if (isApp) html = html.replace('</style>', () => INVOICE_CSS + '\n</style>').replace('</main>', () => `</main>\n<script>\n${INVOICE_JS}</script>`);
  if (tip) html = html.replace('</style>', () => MIPU_CSS + '\n</style>');
  fs.mkdirSync(path.join(out, 'guide', g.slug), { recursive: true });
  fs.writeFileSync(path.join(out, 'guide', g.slug, 'index.html'), html);
  console.log('guide/' + g.slug, (html.length / 1024).toFixed(1) + 'KB');
}

{
  const url = `${BASE}/guide/`;
  const title = 'MTL アカデミー｜通関士・貿易実務の無料教材と国際物流の実務ガイド｜MTL JAPAN';
  const desc = '通関士試験の無料テキスト・問題演習、貿易実務検定C級レベルの模擬試験、国際物流の実務ガイド（費用の内訳、インコタームズ、容積重量・CBM計算、EPA・原産地証明）。登録不要・無料。';
  const { GYOHO } = await import('./exam/tsukanshi/gyoho-q.mjs'), { KANZEI } = await import('./exam/tsukanshi/kanzei-q.mjs');
  const GT = await import('./exam/tsukanshi/gyoho-text.mjs'), KT = await import('./exam/tsukanshi/kanzei-text.mjs');
  const tskQ = GYOHO.length + KANZEI.length, tskCh = GT.CHAPTERS.length + KT.CHAPTERS.length;
  const icoBook = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 10c6-2 11-1 16 3 5-4 10-5 16-3v28c-6-2-11-1-16 3-5-4-10-5-16-3z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 13v28" stroke="currentColor" stroke-width="3"/></svg>';
  const icoCheck = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="6" width="30" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 18l3 3 6-6M16 31l3 3 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 19h4M29 32h4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const feat = (u, cls, ico, badge, b, t, stats, btn) => `<a class="acf ${cls}" href="${u}"><span class="acf-ico">${ico}</span><span class="acf-badge">${esc(badge)}</span><b>${esc(b)}</b><span class="acf-t">${esc(t)}</span><span class="acf-st">${stats.map(x => `<i>${esc(x)}</i>`).join('')}</span><span class="acf-btn">${esc(btn)} →</span></a>`;
  const card = (u, b, t) => `<a href="${u}"><b>${esc(b)}</b><span>${esc(t)}</span></a>`;
  const acss = `<style>
.acpills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}.acpills span{font:700 13px var(--fb);background:#fff3e8;color:var(--acc-ink);border:1px solid #f6d2b8;border-radius:999px;padding:6px 12px}
.acfeat{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:14px 0 40px}
.acf{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:28px 26px 26px;border-radius:18px;color:#fff;text-decoration:none;box-shadow:0 14px 30px rgba(11,40,50,.18);transition:transform .18s,box-shadow .18s}
.acf:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(11,40,50,.26)}
.acf.tsk{background:linear-gradient(135deg,#0b6b7a 0%,#0a4f5c 100%)}.acf.bjm{background:linear-gradient(135deg,#f26b1d 0%,#c94f0c 100%)}
.acf::after{content:'';position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.08)}
.acf-ico{width:54px;height:54px;border-radius:14px;background:rgba(255,255,255,.16);display:grid;place-items:center}.acf-ico svg{width:32px;height:32px;color:#fff}
.acf-badge{align-self:flex-start;font:800 12px var(--fb);letter-spacing:.04em;background:#fff;border-radius:999px;padding:5px 11px}
.acf.tsk .acf-badge{color:#0b6b7a}.acf.bjm .acf-badge{color:#c94f0c}
.acf b{font:800 clamp(22px,2.4vw,28px)/1.3 var(--fh);color:#fff}
.acf-t{font-size:15px;line-height:1.75;color:rgba(255,255,255,.92)}
.acf-st{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}.acf-st i{font-style:normal;font:700 13px var(--fb);background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:5px 10px}
.acf-btn{margin-top:auto;align-self:flex-start;background:#fff;border-radius:10px;padding:12px 18px;font:800 15px var(--fb)}
.acf.tsk .acf-btn{color:#0b6b7a}.acf.bjm .acf-btn{color:#c94f0c}
.acsec{display:flex;align-items:center;gap:10px}.acsec small{font:800 12px var(--fb);letter-spacing:.08em;color:var(--acc-ink)}
@media(max-width:760px){.acfeat{grid-template-columns:minmax(0,1fr)}.acf{padding:24px 20px}}
</style>`;
  const main = `${acss}<section class="band"><div class="wrap gbody">
${MIPU_INTRO}
<div class="acpills"><span>完全無料</span><span>登録不要</span><span>本試験と同じ形式</span><span>全問解説付き</span></div>
<h2 class="acsec">試験対策 <small>EXAM PREP</small></h2>
<div class="acfeat">
${feat('/guide/tsukanshi/', 'tsk', icoBook, '国家資格', '通関士試験 学習ガイド', '通関業法・関税法等を、条文番号付きのテキストと本試験形式の問題演習で。貿易関連で唯一の国家資格を独学で目指せます。', [`テキスト${tskCh}章`, `問題${tskQ}問`, '本試験形式の模試'], '学習を始める')}
${feat('/guide/mock-exam/', 'bjm', icoCheck, '検定対策', '貿易実務 模擬試験（C級レベル）', '本番と同じ4つの出題形式・65問・60分。300問の問題バンクから毎回出題し、分野ごとの弱点がわかります。', ['300問バンク', '65問・150点', '分野別練習'], '模擬試験に挑戦')}
</div>
<h2 class="acsec">国際物流 実務ガイド <small>PRACTICAL GUIDES</small></h2><div class="gcards">${GUIDES.map(g => card(`/guide/${g.slug}/`, g.h1, g.lead.split('。')[0] + '。')).join('')}</div></div></section>${SERVICES}`;
  const html = shell({ url, title, desc, jsonld: [bc(['アカデミー', '/guide/'])], crumb: crumbs(['アカデミー', '']), kick: 'MTL ACADEMY', h1: 'MTL アカデミー', lead: '貿易・物流の仕事に必要な知識を、無料で学べる場所です。通関士試験と貿易実務検定の対策教材、輸出入担当者のための実務ガイドを公開しています。', main, nav: '' }).replace('</style>', () => MIPU_CSS + '\n</style>');
  fs.mkdirSync(path.join(out, 'guide'), { recursive: true });
  fs.writeFileSync(path.join(out, 'guide', 'index.html'), html);
  console.log('guide/', (html.length / 1024).toFixed(1) + 'KB');
}

const EXAM_CSS = `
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
.mx-hero .mx-face-pic{flex:none;display:block;line-height:0}
.mx-face{flex:none;width:clamp(112px,17vw,152px);height:auto;overflow:visible}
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
.mx-type{display:inline-block;font:700 12px var(--fb);color:var(--deep);background:var(--deep2);border-radius:6px;padding:4px 8px;margin-bottom:8px}
.mx-hint{font-size:13px;color:var(--mute);margin:8px 0 0}
.mx-opts.multi .mx-opt.sel .mx-k{background:var(--deep);color:#fff}
.mx-wbl{columns:3 12em;column-gap:20px;margin:0 0 14px;padding:12px 12px 12px 2.2em;background:var(--soft);border-radius:10px;font-size:15px}.mx-wbl li{break-inside:avoid;margin:0 0 4px}
.mx-wbg{display:grid;gap:8px}
.mx-wbs{display:grid;grid-template-columns:3.2em minmax(0,1fr) auto;align-items:center;gap:8px;font-weight:700}
.mx-wbs select{min-height:46px;font:16px var(--fb);padding:8px 10px;border:1.5px solid var(--bord);border-radius:10px;background:#fff;color:var(--ink);width:100%}
.mx-wbs.ok select{border-color:#1e8e5a;background:#e9f7ef}.mx-wbs.ng select{border-color:#c0392b;background:#fcecea}.mx-wbs em{font-style:normal;font-size:13px;color:#c0392b}
.mx-calc{display:flex;align-items:flex-end;gap:10px}.mx-calc label{font-size:13px;color:var(--mute);flex:1;max-width:320px}
.mx-calc input{display:block;width:100%;min-height:50px;margin-top:4px;font:700 20px var(--fb);padding:8px 12px;border:1.5px solid var(--bord);border-radius:10px;text-align:right;font-variant-numeric:tabular-nums}
.mx-calc span{font-weight:700;padding-bottom:12px}
.mx-ref{font-size:13px;color:var(--mute)}
.mx-ro{list-style:decimal;padding-left:1.6em!important;margin:4px 0!important;font-size:14px;color:var(--ink)}.mx-rv .mx-ro li{border:0;padding:2px 0}
@media(max-width:860px){.mx-modes{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){.mx-opts.tf{grid-template-columns:1fr}.mx-cb{grid-template-columns:7.5em minmax(0,1fr) 3em}.mx-cb small{display:none}}
`;

// ── /guide/mock-exam/ : 貿易実務 模擬試験 (C級レベル) ──
{
  const slug = 'mock-exam', url = `${BASE}/guide/${slug}/`, dir = path.join(out, 'guide', slug);
  const bank = BANK.map(({ id, c, t, q, o, a, e, g }) => ({ id, c, t, q, o, a, e, g }));
  fs.mkdirSync(dir, { recursive: true });
  const meta = { key: 'mtljp-exam-best', examTitle: '模擬試験 65問・60分', examDesc: '正誤式20問・選択式20問・語群選択式10問・三答択一式15問。パートごとに制限時間があり、150点満点で採点します。', examLabel: '模擬試験を始める', resultTitle: '模擬試験の結果', pass: { type: 'total', line: 120 }, note: '合格ラインの目安は150点中120点（8割）です。本試験は貿易実務英語（50点）を含む200点満点で、合計160点を基準に合否が決まります。', catLabel: '分野' };
  fs.writeFileSync(path.join(dir, 'bank.js'), 'window.MTLX=' + JSON.stringify({ q: bank, cats: CATS, parts: PARTS, meta }) + ';\n');
  const app = fs.readFileSync(path.join(here, 'exam', 'app.js'), 'utf8');
  const counts = Object.keys(CATS).map(k => [CATS[k][0], BANK.filter(q => q.c === k).length, CATS[k][1]]);
  const fmtTable = `<div class="tscroll"><table class="gt"><thead><tr><th>パート</th><th>形式</th><th>問題数</th><th>配点</th><th>制限時間</th></tr></thead><tbody>${PARTS.map(p => `<tr><td>${esc(p.name.split(' ')[0])}</td><td>${esc(p.name.split(' ')[1])}</td><td>${p.n}問</td><td>${p.n * p.pt}点</td><td>${p.min}分</td></tr>`).join('')}<tr><td><b>合計</b></td><td></td><td><b>65問</b></td><td><b>150点</b></td><td><b>60分</b></td></tr></tbody></table></div>`;
  const catTable = `<div class="tscroll"><table class="gt"><thead><tr><th>出題分野</th><th>収録問題数</th><th>関連ガイド</th></tr></thead><tbody>${counts.map(([n, c, g]) => `<tr><td>${esc(n)}</td><td>${c}問</td><td>${g ? `<a href="/guide/${g}/">${esc(GUIDES.find(x => x.slug === g)?.nav || '')}</a>` : '—'}</td></tr>`).join('')}</tbody></table></div>`;
  const tip = mipuTip({
    text: 'まず本試験と同じ4形式で1回通して解き、分野別の正答率で弱点を確認してください。間違えた問題は解説の根拠条文と、関連する実務ガイドのページに戻って読み直すと定着します。',
    link: { href: '/guide/tsukanshi/', label: '通関士試験の学習ガイドへ' },
  }, 'study');
  const body = `<section class="band" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap"><div class="gbody">${tip}</div><div id="mx" class="mx"><noscript><p>模擬試験を利用するにはJavaScriptを有効にしてください。</p></noscript></div></div></section>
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
  const jsonld = [bc(['アカデミー', '/guide/'], ['模擬試験', `/guide/${slug}/`]),
    { '@context': 'https://schema.org', '@type': 'WebPage', name: '貿易実務 模擬試験（C級レベル）', description: desc, inLanguage: 'ja', url, publisher: ORG, isAccessibleForFree: true }];
  let html = shell({ url, title, desc, jsonld, crumb: crumbs(['アカデミー', '/guide/'], ['模擬試験', '']), kick: '貿易実務 模擬試験', h1: '貿易実務検定C級レベル 模擬試験', lead: `本番と同じ4つの出題形式・制限時間で、65問・150点満点の模擬試験に挑戦できます。分野別の練習モードもあり、全問に解説付き。登録不要・無料です。`, main: body, nav: gnav(slug) });
  html = html.replace('</style>', EXAM_CSS + MIPU_CSS + '</style>').replace('</main>', `</main>\n<script src="/guide/${slug}/bank.js"></script>\n<script>\n${app}</script>`);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log('guide/' + slug, (html.length / 1024).toFixed(1) + 'KB', 'bank', BANK.length);
}

// ── /guide/tsukanshi/ : 通関士試験 学習ガイド（科目ごとに テキスト・要点まとめ・問題演習） ──
{
  const app = fs.readFileSync(path.join(here, 'exam', 'app.js'), 'utf8');
  const T = '/guide/tsukanshi/';
  const css3 = `
.tnav{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}.tnav a{font-size:14px;text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:8px 14px;background:#fff}
.tnav a[aria-current=page]{border-color:var(--deep);color:var(--deep);font-weight:700}
.steps4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 0 8px;counter-reset:s}
.steps4 a,.steps4 div{display:block;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;text-decoration:none;color:var(--ink)}
.steps4 a:hover{border-color:var(--deep)}.steps4 b{display:block;font-size:16px;margin:4px 0}.steps4 small{color:var(--mute);font-size:13px;line-height:1.6;display:block}
.steps4 i{font:800 12px Archivo,var(--fb);font-style:normal;color:#fff;background:var(--deep);border-radius:999px;padding:3px 9px}
.subj{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:12px}
.subj>*{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;text-decoration:none;color:var(--ink);display:flex;flex-direction:column;gap:6px}
.subj a:hover{border-color:var(--acc)}.subj b{font-size:18px}.subj small{color:var(--mute);font-size:14px}.subj em{font-style:normal;align-self:flex-start;font:700 12px var(--fb);border-radius:999px;padding:4px 10px;background:var(--acc);color:#fff}.subj div em{background:var(--line);color:var(--mute)}
.toc{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 20px;margin:0 0 24px}.toc ol{margin:6px 0 0;padding-left:1.4em}.toc li{margin:4px 0}.toc a{white-space:normal;overflow-wrap:anywhere}
.chap{scroll-margin-top:90px}.chap h2{border-left:5px solid var(--deep);padding-left:12px}
.chap h3{font-size:19px;margin:28px 0 10px}
.kp{background:#f1f8f9;border:1px solid #cfe6ea;border-radius:12px;padding:12px 16px;margin:0 0 16px}.kp b{color:var(--deep)}.kp ul{margin:6px 0 0;padding-left:1.2em}.kp li{margin:3px 0}
.gbody .note{font-size:14px;background:#fff7f0;border:1px solid #f6d2b8;border-radius:10px;padding:10px 14px}
.cta-q{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 8px}
.chcards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:12px 0 8px}
.chcards a{display:block;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 18px;text-decoration:none;color:var(--ink)}.chcards a:hover{border-color:var(--deep)}
.chcards i{font:700 12px var(--fb);font-style:normal;color:var(--acc-ink)}.chcards b{display:block;font-size:17px;margin:2px 0 6px}.chcards ul{margin:0;padding-left:1.1em;font-size:13px;color:var(--mute)}.chcards li{margin:2px 0}
.chgrid{display:grid;grid-template-columns:260px minmax(0,1fr);gap:clamp(20px,3vw,40px);align-items:start}
.chside{position:sticky;top:84px;max-height:calc(100vh - 100px);overflow:auto;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px}
.chside summary{font-weight:700;cursor:pointer;padding:4px 6px;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px}.chside summary::after{content:'▾';color:var(--mute)}.chside details[open] summary::after{content:'▴'}.chnow{font-size:12px;font-weight:400;color:var(--mute);margin-left:auto}.chside summary::-webkit-details-marker{display:none}
.chside ol{list-style:none;margin:6px 0 0;padding:0}.chside li a{display:block;white-space:normal;overflow-wrap:anywhere;padding:8px 10px;border-radius:8px;text-decoration:none;color:var(--ink);font-size:14px;line-height:1.5}
.chside li a span{display:block;font-size:11px;color:var(--mute)}.chside li a:hover{background:var(--soft)}
.chside li a[aria-current=page]{background:var(--deep2);color:var(--deep);font-weight:700}
.chlinks{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--line);margin:8px 0 0;padding:10px 10px 2px;font-size:13px}
.chap h3:first-of-type{margin-top:8px}
.chpn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:28px;border-top:1px solid var(--line);padding-top:18px}
.chpn a{display:block;min-width:0;white-space:normal;overflow-wrap:anywhere;border:1px solid var(--line);border-radius:12px;padding:12px 14px;text-decoration:none;color:var(--deep);font-weight:700;font-size:15px;background:#fff}.chpn a:hover{border-color:var(--deep)}
.chpn small{display:block;font-weight:400;color:var(--mute);font-size:12px}.chpn .nx{text-align:right;grid-column:2}
@media(max-width:860px){.chgrid{grid-template-columns:minmax(0,1fr)}.chside{position:static;max-height:none}.chcards{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){.chpn{grid-template-columns:minmax(0,1fr)}.chpn .nx{grid-column:1}}
@media(max-width:860px){.steps4{grid-template-columns:repeat(2,minmax(0,1fr))}.subj{grid-template-columns:minmax(0,1fr)}}
`;

  const G = await import('./exam/tsukanshi/gyoho-q.mjs'), GT = await import('./exam/tsukanshi/gyoho-text.mjs');
  const K = await import('./exam/tsukanshi/kanzei-q.mjs'), KT = await import('./exam/tsukanshi/kanzei-text.mjs');
  const SUBJ = [
    { slug: 'gyoho', name: '通関業法', bank: G.GYOHO, cats: G.GYOHO_CATS, text: GT, min: 50, max: 45,
      segs: [{ t: 'wb', n: 5, pt: 5 }, { t: 'multi', n: 8, pt: 2 }, { t: 'mc', n: 4, pt: 1 }],
      chapCats: { ch1: ['g1'], ch2: ['g2', 'g3'], ch3: ['g4'], ch4: ['g5'], ch5: ['g6'] },
      fmt: '語群選択式5問（各5点）・複数選択式8問（各2点）・択一式4問（各1点）', n: 17,
      lead: '通関業法は条文数が少なく、満点も狙える得点源です。出題の中心になる定義・許可・義務・通関士・処分と罰則を、条文番号付きで5章にまとめました。',
      desc: '通関士試験《通関業法》の基本テキスト。通関業務の定義、許可と欠格事由、通関業者の義務、通関士の確認、監督処分・罰則までを条文に沿って5章で解説。現行法（拘禁刑）対応。',
      trendLead: '通関業法は17問・45点。前半の語群選択式（5点×5問）だけで25点あり、ここで取りこぼさないことが合格への近道です。',
      trendNote: '定義（通関業務と関連業務の線引き）、欠格事由と期間、消滅と取消し、通関士の確認・懲戒の手続は毎年のように問われる中心論点です。',
      confuse: `<tr><td>事前に意見を聴く相手</td><td>許可の取消し・監督処分 → <b>審査委員</b></td><td>通関士の懲戒処分 → <b>通関業者</b></td></tr>
<tr><td>許可が効力を失う</td><td>消滅：廃止・死亡・解散・<b>破産手続開始</b></td><td>取消し：不正な許可・欠格事由に該当（審査委員の意見）</td></tr>
<tr><td>承継の承認の時期</td><td>相続：<b>死亡後60日以内</b>に申請</td><td>合併・分割・譲渡：<b>あらかじめ</b></td></tr>
<tr><td>営業所の新設</td><td>通関業者：<b>許可</b></td><td>認定通関業者：<b>届出</b>（受理時に許可とみなす）</td></tr>
<tr><td>通関業務か</td><td>輸出入申告・蔵入承認申請・不服申立ての代理、通関書類の作成</td><td>保税運送の承認申請 → <b>関連業務</b></td></tr>
<tr><td>両罰規定の対象外</td><td colspan="2">秘密の漏えい・盗用／従事停止・禁止処分違反／通関士の名義貸し</td></tr>` },
    { slug: 'kanzei', name: '関税法等', bank: K.KANZEI, cats: K.KANZEI_CATS, text: KT, min: 100, max: 60,
      segs: [{ t: 'wb', n: 5, pt: 5 }, { t: 'multi', n: 12, pt: 2 }, { t: 'mc', n: 11, pt: 1 }],
      chapCats: Object.fromEntries(Array.from({ length: 11 }, (_, n) => [`ch${n + 1}`, [`k${n + 1}`]])),
      fmt: '語群選択式5問（各5点）・複数選択式12問（各2点）・択一式11問（各1点）', n: 28,
      lead: '関税法・関税定率法・外為法（第6章）をまとめて問う、配点60点の最大科目です。確定と納付、通関、保税、課税価格、減免税、罰則、関税率表の通則まで、条文番号付きで11章に整理しました。',
      desc: '通関士試験《関税法等》の基本テキスト。関税の確定・納付・附帯税、輸出入通関、禁制品と知的財産、保税地域、保税運送、AEO、課税価格、減免税・特殊関税・特恵関税、外為法、税関事務管理人・罰則、関税率表の通則を11章で解説。',
      trendLead: '関税法等は28問・60点・100分。範囲が広いため、語群選択式（25点）と期間・主体を問う択一式で確実に得点することが大切です。',
      trendNote: '課税物件の確定時期、修正申告・更正の請求、納期限と附帯税、保税蔵置場と保税運送、課税価格の加算要素、減免税の期間は繰り返し問われる中心論点です。納税義務者の特例（連帯納付など）とNACCS法は、現在の問題バンクにまだ収録していないため、順次追加します。',
      confuse: `<tr><td>指定・許可の主体</td><td>指定保税地域 → <b>財務大臣</b>が指定</td><td>保税蔵置場・保税工場・保税展示場・総合保税地域 → <b>税関長</b>の許可</td></tr>
<tr><td>手入れと加工</td><td>点検・改装・仕分け等の手入れ → <b>自由</b></td><td>見本の展示・簡単な加工 → <b>税関長の許可</b></td></tr>
<tr><td>保税運送の未着</td><td>通常 → 税関長が<b>指定する期間</b></td><td>特定保税運送・郵便物 → 発送翌日から<b>7日</b></td></tr>
<tr><td>税額の過不足</td><td>不足 → <b>修正申告</b>（更正があるまで）</td><td>過大 → <b>更正の請求</b>（許可から5年）</td></tr>
<tr><td>禁制品の措置</td><td>麻薬・銃砲・偽造通貨・知財侵害など → <b>没収・廃棄／積戻し命令</b></td><td>公安・風俗を害する物品、児童ポルノ → <b>通知</b></td></tr>
<tr><td>課税価格の手数料</td><td>仲介料・販売手数料 → <b>加算</b></td><td>買付手数料 → <b>加算しない</b></td></tr>
<tr><td>許可・承認の権者</td><td>輸出入の許可 → <b>税関長</b></td><td>外為法の輸出許可・承認、輸入承認 → <b>経済産業大臣</b></td></tr>` }
  ];
  const tnav = (cur, sub) => `<nav class="tnav" aria-label="通関士試験">${[['hub', T, '試験ガイド'], ...SUBJ.flatMap(x => [[x.slug + ':text', `${T}${x.slug}/`, `${x.name} テキスト`], [x.slug + ':mondai', `${T}${x.slug}/mondai/`, `${x.name} 問題演習`]])].map(([k, u, n]) => `<a href="${u}"${k === (sub ? sub + ':' + cur : cur) ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  const subnav = (x, cur) => `<p class="tsub">${x.name}：${[['text', `${T}${x.slug}/`, '基本テキスト'], ['matome', `${T}${x.slug}/matome/`, '要点まとめ・出題傾向'], ['mondai', `${T}${x.slug}/mondai/`, '問題演習']].map(([k, u, n]) => k === cur ? `<b>${n}</b>` : `<a href="${u}">${n}</a>`).join('　／　')}</p>`;
  const disclaimer = `<h2>ご利用にあたって</h2><ul class="gl">
<li>テキストと問題はMTL JAPANが関係法令の条文をもとに独自に作成したものです。過去の試験問題の転載ではありません。</li>
<li>本ページは財務省・税関とは関係ありません。通関士試験は、各年の7月1日時点で施行されている法令に基づいて出題されます。受験する年度の受験案内と最新の条文を必ず確認してください。</li>
<li>過去の試験問題と正解は<a href="https://www.customs.go.jp/tsukanshi/" target="_blank" rel="noopener">税関ホームページ（通関士試験）</a>で公開されています。</li>
</ul>`;
  const write = (rel, opt, withApp, withMipu) => {
    const dir = path.join(out, ...rel.split('/').filter(Boolean));
    fs.mkdirSync(dir, { recursive: true });
    let html = shell(opt);
    html = html.replace('</style>', css3 + '.tsub{font-size:14px;color:var(--mute);margin:0 0 20px}.tsub a{color:var(--deep)}' + (withApp ? EXAM_CSS : '') + (withMipu ? MIPU_CSS : '') + '</style>');
    if (withApp) html = html.replace('</main>', `</main>\n<script src="${rel}bank.js"></script>\n<script>\n${app}</script>`);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    console.log(rel, (html.length / 1024).toFixed(1) + 'KB');
  };
  const page = (o) => ({ '@context': 'https://schema.org', '@type': 'WebPage', name: o.name, description: o.desc, inLanguage: 'ja', url: BASE + o.u, publisher: ORG, isAccessibleForFree: true });
  const BC = (...x) => bc(['アカデミー', '/guide/'], ['通関士試験', T], ...x);
  const CR = (...x) => crumbs(['アカデミー', '/guide/'], ['通関士試験', T], ...x);

  // hub
  {
    const desc = '通関士試験の科目・配点・出題形式・合格基準と、無料で使える学習教材（基本テキスト・要点まとめ・出題傾向・本試験形式の問題演習）。通関業法と関税法等を公開中。';
    const card = x => `<a href="${T}${x.slug}/"><em>公開中</em><b>${x.name}</b><small>${x.min}分・${x.max}点。テキスト${x.text.CHAPTERS.length}章、問題${x.bank.length}問、本試験形式の模試</small></a>`;
    const main = `<section class="band"><div class="wrap gbody">
${mipuTip({ text: '通関業法は17問・45点で、前半の語群選択式（5点×5問）だけで25点あります。ここを取りこぼさないことが合格への近道です。テキストで条文を確認してから、同じ章の問題演習に進んでください。', link: { href: '/guide/tsukanshi/gyoho/', label: '通関業法のテキストを読む' } }, 'study')}
<h2>学習の進め方（4ステップ）</h2>
<div class="steps4">
<div><i>STEP 1</i><b>基本テキスト</b><small>条文に沿って論点を整理。各章に「この章のポイント」付き</small></div>
<div><i>STEP 2</i><b>問題演習</b><small>語群選択・複数選択・択一を本試験と同じ形式で。全問に解説と根拠条文</small></div>
<div><i>STEP 3</i><b>要点まとめ</b><small>期間・人数・罰則など数字で問われる箇所と、まぎらわしい組合せを一覧に</small></div>
<div><i>STEP 4</i><b>出題傾向</b><small>直近の本試験で問われた論点と配点の構成</small></div>
</div>
<h2>科目別の教材</h2>
<div class="subj">${SUBJ.map(card).join('')}
<div><em>準備中</em><b>通関実務</b><small>100分・45点。申告書作成、課税価格の計算、品目分類など</small></div>
</div>
<h2>通関士試験の概要</h2>
<div class="tscroll"><table class="gt"><thead><tr><th>科目</th><th>試験時間</th><th>配点</th><th>出題形式（第60回・令和8年）</th></tr></thead><tbody>
<tr><td>通関業法</td><td>50分</td><td>45点</td><td>選択式 13問（41点）・択一式 4問（4点）</td></tr>
<tr><td>関税法、関税定率法その他関税に関する法律及び外国為替及び外国貿易法（第6章）</td><td>100分</td><td>60点</td><td>選択式 17問（49点）・択一式 11問（11点）</td></tr>
<tr><td>通関書類の作成要領その他通関手続の実務</td><td>100分</td><td>45点</td><td>申告書作成 2問（20点）・選択式 5問（10点）・択一式 3問（3点）・選択式／計算式 6問（12点）</td></tr>
</tbody></table></div>
<p>選択式には、文章の空欄に入る語句を語群から選ぶ形式と、5つの記述から正しいもの（又は誤っているもの）をすべて選ぶ形式があります。複数選択の問題は、すべて正解した場合のみ得点になります。</p>
<ul class="gl">
<li><b>試験日</b>：年1回、例年10月上旬の日曜日（第60回は2026年10月4日）</li>
<li><b>受験資格</b>：学歴・年齢・国籍などの制限なし</li>
<li><b>合格基準</b>：第59回（2025年）は3科目とも満点の60%以上。3科目すべてで基準を満たす必要があります</li>
<li><b>合格率</b>：第59回は15.1%（受験者6,322人・合格者954人）</li>
<li><b>科目免除</b>：通関業務等の経験が通算5年以上で通関実務、15年以上で関税法等と通関実務が免除</li>
</ul>
<p class="src">出典：税関「第60回通関士試験受験案内」「第59回通関士試験の結果について」</p>
${disclaimer}
</div></section>${SERVICES}`;
    const title = '通関士試験 無料学習ガイド｜科目・配点・合格基準とテキスト・問題演習｜MTL JAPAN';
    write(T, { url: BASE + T, title, desc, jsonld: [bc(['アカデミー', '/guide/'], ['通関士試験', T]), page({ name: '通関士試験 学習ガイド', desc, u: T })], crumb: crumbs(['アカデミー', '/guide/'], ['通関士試験', '']), kick: '通関士試験 学習ガイド', h1: '通関士試験 無料学習ガイド', lead: '貿易関連で唯一の国家資格、通関士。科目ごとに「基本テキスト→問題演習→要点まとめ→出題傾向」の4ステップで学べる無料教材を公開しています。', main, nav: tnav('hub') }, false, true);
  }

  for (const x of SUBJ) {
    const base = `${T}${x.slug}/`;
    // text: 目次ページ + 章ごとのページ（サイドメニュー・前後移動）
    {
      const C = x.text.CHAPTERS;
      const chUrl = c => `${base}${c.id}/`;
      const short = t => t.replace(/^第\d+章\s*/, '');
      const cards = `<div class="chcards">${C.map((c, k) => `<a href="${chUrl(c)}"><i>第${k + 1}章</i><b>${esc(short(c.title))}</b><ul>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></a>`).join('')}</div>`;
      const main = `<section class="band"><div class="wrap gbody">${subnav(x, 'text')}
<h2>目次（全${C.length}章）</h2><p>章を選んで読み進めてください。各章の最後から、その章の問題演習に進めます。</p>${cards}
<h2>次のステップ</h2><div class="cta-q"><a class="btn pri" href="${chUrl(C[0])}">第1章から読む</a><a class="btn sec" href="${base}mondai/">問題演習へ進む</a><a class="btn sec" href="${base}matome/">要点まとめを見る</a></div>
${disclaimer}</div></section>${SERVICES}`;
      write(base, { url: BASE + base, title: `${x.name} 基本テキスト｜通関士試験 無料教材（全${C.length}章・条文付き）｜MTL JAPAN`, desc: x.desc, jsonld: [BC([`${x.name} テキスト`, base]), page({ name: `${x.name} 基本テキスト`, desc: x.desc, u: base })], crumb: CR([`${x.name} テキスト`, '']), kick: '通関士試験 STEP 1', h1: `${x.name} 基本テキスト`, lead: x.lead, main, nav: tnav('text', x.slug) });
      C.forEach((c, k) => {
        const prev = C[k - 1], next = C[k + 1];
        const side = `<nav class="chside" aria-label="${esc(x.name)} 目次"><details><summary>目次（全${C.length}章）<span class="chnow">いま：第${k + 1}章</span></summary><ol>${C.map((d, m) => `<li><a href="${chUrl(d)}"${m === k ? ' aria-current="page"' : ''}><span>第${m + 1}章</span>${esc(short(d.title))}</a></li>`).join('')}</ol>
<p class="chlinks"><a href="${base}matome/">要点まとめ・出題傾向</a><a href="${base}mondai/">問題演習</a></p></details></nav><script>try{if(innerWidth>860)document.querySelector('.chside details').open=true}catch(e){}</script>`;
        const cats = (x.chapCats && x.chapCats[c.id]) || [];
        const practice = cats.length ? `<a class="btn pri" href="${base}mondai/?c=${cats[0]}">この章の問題を10問解く</a>` : `<a class="btn pri" href="${base}mondai/">問題演習へ</a>`;
        const pn = `<nav class="chpn" aria-label="前後の章">${prev ? `<a href="${chUrl(prev)}"><small>前の章</small>${esc(short(prev.title))}</a>` : '<span></span>'}${next ? `<a class="nx" href="${chUrl(next)}"><small>次の章</small>${esc(short(next.title))}</a>` : `<a class="nx" href="${base}matome/"><small>次へ</small>要点まとめ・出題傾向</a>`}</nav>`;
        const main = `<section class="band"><div class="wrap">${subnav(x, 'text')}<div class="chgrid">${side}<article class="gbody chap">
<div class="kp"><b>この章のポイント</b><ul>${c.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>${c.html}
<div class="cta-q">${practice}</div>${pn}</article></div></div></section>${SERVICES}`;
        const desc = `通関士試験《${x.name}》基本テキスト 第${k + 1}章「${short(c.title)}」。${c.points.join('。')}。条文番号付きで解説。`;
        write(chUrl(c), { url: BASE + chUrl(c), title: `${short(c.title)}｜${x.name} 第${k + 1}章｜通関士試験 無料テキスト｜MTL JAPAN`, desc, jsonld: [BC([`${x.name} テキスト`, base], [`第${k + 1}章`, chUrl(c)]), page({ name: `${x.name} ${c.title}`, desc, u: chUrl(c) })], crumb: CR([`${x.name} テキスト`, base], [`第${k + 1}章`, '']), kick: `${x.name} テキスト 第${k + 1}章 / 全${C.length}章`, h1: short(c.title), lead: '', main, nav: tnav('text', x.slug) });
      });
    }
    // matome
    {
      const desc = `通関士試験《${x.name}》の要点まとめ。期間・期限・主体など数字と権限で問われる箇所を一覧にし、まぎらわしい組合せと直近の本試験の論点構成（出題傾向）を整理。`;
      const main = `<section class="band"><div class="wrap gbody">${subnav(x, 'matome')}
<h2>数字で問われる要点</h2>
<div class="tscroll"><table class="gt"><thead><tr><th>項目</th><th>内容</th><th>根拠</th></tr></thead><tbody>${x.text.MATOME.map(r => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>
<h2>まぎらわしい組合せ</h2>
<div class="tscroll"><table class="gt"><thead><tr><th>論点</th><th>A</th><th>B</th></tr></thead><tbody>${x.confuse}</tbody></table></div>
<h2 id="trend">出題傾向（第60回・令和8年 ${x.name}）</h2>
<p>${x.trendLead}直近の本試験では、次の論点が問われました。</p>
<div class="tscroll"><table class="gt"><thead><tr><th>形式</th><th>問われた論点</th></tr></thead><tbody>${x.text.TREND.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div>
<p>${x.trendNote}</p>
<p class="src">出典：税関「第60回通関士試験 試験問題」をもとにMTL JAPANが論点を整理。問題文は掲載していません。</p>
<div class="cta-q"><a class="btn pri" href="${base}mondai/">本試験形式で解いてみる</a></div>
${disclaimer}</div></section>${SERVICES}`;
      write(base + 'matome/', { url: BASE + base + 'matome/', title: `${x.name} 要点まとめ・出題傾向｜数字の暗記表と直近の論点｜通関士試験｜MTL JAPAN`, desc, jsonld: [BC([`${x.name} 要点まとめ`, base + 'matome/']), page({ name: `${x.name} 要点まとめ・出題傾向`, desc, u: base + 'matome/' })], crumb: CR([`${x.name} 要点まとめ`, '']), kick: '通関士試験 STEP 3・4', h1: `${x.name} 要点まとめ・出題傾向`, lead: '期間・期限・主体など、数字と権限で問われる箇所を一覧にしました。試験直前の確認に使ってください。', main, nav: tnav('matome', x.slug) });
    }
    // mondai
    {
      const rel = base + 'mondai/';
      const dir = path.join(out, ...rel.split('/').filter(Boolean));
      fs.mkdirSync(dir, { recursive: true });
      const meta = { key: `mtljp-tsk-${x.slug}-best`, examTitle: `本試験形式 ${x.n}問・${x.min}分`, examDesc: `${x.fmt}の${x.max}点満点。本試験と同じ配点と時間で解きます。`, examLabel: '本試験形式で始める', resultTitle: `${x.name} 本試験形式の結果`, pass: { type: 'each', rate: 0.6 }, note: `合格基準は満点の60%（${Math.ceil(x.max * 0.6)}点）として判定しています（第59回の基準）。本試験は3科目すべてで基準を満たす必要があります。`, catLabel: '章', guideLabel: 'テキストの該当章を読む', weakLinkLabel: 'テキスト', showType: true };
      fs.writeFileSync(path.join(dir, 'bank.js'), 'window.MTLX=' + JSON.stringify({ q: x.bank, cats: x.cats, parts: [{ name: x.name, min: x.min, segs: x.segs }], meta }) + ';\n');
      const desc = `通関士試験《${x.name}》の無料問題演習。本試験と同じ語群選択・複数選択・択一の形式と配点（${x.n}問・${x.max}点・${x.min}分）で解ける模擬試験と、章別の練習${x.bank.length}問。全問に解説と根拠条文付き。`;
      const counts = Object.keys(x.cats).map(k => `<tr><td>${esc(x.cats[k][0])}</td><td>${x.bank.filter(q => q.c === k).length}問</td></tr>`).join('');
      const main = `<section class="band" style="padding-top:clamp(24px,3vw,40px)"><div class="wrap">${subnav(x, 'mondai')}<div id="mx" class="mx"><noscript><p>問題演習を利用するにはJavaScriptを有効にしてください。</p></noscript></div></div></section>
<section class="band" style="background:var(--soft)"><div class="wrap gbody">
<h2>この問題演習について</h2>
<p>本試験の${x.name}と同じく、語群選択式（空欄ごとに採点）、複数選択式（正しいものをすべて選び、すべて正解した場合のみ得点）、択一式の3形式で出題します。本試験形式は毎回${x.bank.length}問の問題バンクから出題するため、繰り返し挑戦できます。</p>
<div class="tscroll"><table class="gt"><thead><tr><th>章</th><th>収録問題数</th></tr></thead><tbody>${counts}</tbody></table></div>
<p>間違えた問題は、解説の根拠条文と<a href="${base}">基本テキスト</a>の該当章で確認しましょう。成績はお使いのブラウザにだけ保存され、MTL JAPANに送信されることはありません。</p>
${disclaimer}</div></section>${SERVICES}`;
      write(rel, { url: BASE + rel, title: `${x.name} 問題演習｜本試験形式の模試${x.n}問・${x.min}分（無料・解説付き）｜通関士試験｜MTL JAPAN`, desc, jsonld: [BC([`${x.name} 問題演習`, rel]), page({ name: `${x.name} 問題演習`, desc, u: rel })], crumb: CR([`${x.name} 問題演習`, '']), kick: '通関士試験 STEP 2', h1: `${x.name} 問題演習`, lead: '本試験と同じ形式・配点・制限時間の模擬試験と、章別の練習問題。すべての問題に解説と根拠条文が付いています。', main, nav: tnav('mondai', x.slug) }, true);
    }
  }
}
