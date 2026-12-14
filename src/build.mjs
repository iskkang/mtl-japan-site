// Builds /index.html (ja) and /en/ /zh/ /ko/ /ru/ pages plus a shared /map.js into ../site
import fs from 'fs';
import path from 'path';
import { LANGS, META, D } from './dict.mjs';
import { DEST_PAGES } from './dest.mjs';
import { GUIDES } from './guide.mjs';
import { CROSS_PAGES } from './cross.mjs';
import { GOODS_PAGES } from './goods.mjs';
import { MYAKU_CTA } from './page-shell.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const body = fs.readFileSync(path.join(here, 'body.html'), 'utf8');
const map = fs.readFileSync(path.join(here, 'map_s.json'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  LANGS.map(l => `<url><loc>${BASE}${META[l].path}</loc><lastmod>${today}</lastmod>` + LANGS.map(a => `<xhtml:link rel="alternate" hreflang="${META[a].html}" href="${BASE}${META[a].path}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/en/"/></url>`).join('\n') + '\n' +
  DEST_PAGES.map(p => `<url><loc>${BASE}/${p.slug}/</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  ['/guide/', ...GUIDES.map(g => `/guide/${g.slug}/`), '/guide/mock-exam/', '/guide/tsukanshi/', '/guide/tsukanshi/gyoho/', '/guide/tsukanshi/gyoho/matome/', '/guide/tsukanshi/gyoho/mondai/', '/guide/tsukanshi/kanzei/', '/guide/tsukanshi/kanzei/matome/', '/guide/tsukanshi/kanzei/mondai/', ...(await import('./exam/tsukanshi/gyoho-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/gyoho/${c.id}/`), ...(await import('./exam/tsukanshi/kanzei-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/kanzei/${c.id}/`)].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  ['/small-lot/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  CROSS_PAGES.map(s => `<url><loc>${BASE}/${s}/</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  GOODS_PAGES.map(s => `<url><loc>${BASE}/${s}/</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  ['/ru/sea-freight/', '/ru/air-freight/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="ru" href="${BASE}${u}"/></url>`).join('\n') + '\n' +
  ['/intelligence/', '/en/intelligence/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><xhtml:link rel="alternate" hreflang="ja" href="${BASE}/intelligence/"/><xhtml:link rel="alternate" hreflang="en" href="${BASE}/en/intelligence/"/><xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/en/intelligence/"/></url>`).join('\n') + '\n' +
  '</urlset>\n');
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n\n' + AI_BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n') + '\nSitemap: ' + BASE + '/sitemap.xml\n');
fs.copyFileSync(path.join(here, 'llms.txt'), path.join(out, 'llms.txt'));
fs.writeFileSync(path.join(out, 'map.js'), 'window.MTL_MAP=' + map + ';\n');

for (const lg of LANGS) {
  const m = META[lg], d = D[lg];
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${META[l].html}" href="${BASE}${META[l].path}">`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${BASE}/en/">`;
  const langs = LANGS.map(l => `<a href="${META[l].path}" hreflang="${META[l].html}" lang="${META[l].html}"${l === lg ? ' aria-current="page"' : ''}>${META[l].name}</a>`).join('');
  const head = `<!DOCTYPE html>
<html lang="${m.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${BASE}${m.path}">
${alt}
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${BASE}${m.path}"><meta property="og:locale" content="${m.og}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'MTL JAPAN CO., LTD.',legalName:'株式会社脈日通運',alternateName:['MTL JAPAN','株式会社脈日通運','脈日通運'],url:BASE+'/',logo:BASE+'/logo.png',email:'sales_japan@mtlship.com',telephone:'+81-3-6284-4506',address:{'@type':'PostalAddress',streetAddress:'7F Kudanshita ASN Bldg., 1-4-4 Kudankita',addressLocality:'Chiyoda-ku',addressRegion:'Tokyo',postalCode:'102-0073',addressCountry:'JP'},areaServed:['JP','KZ','KG','UZ','MN','RU','CN'],knowsLanguage:['ja','ko','zh','en','ru'],description:d.desc}).replace(/</g,'\\u003c')}</script>
<meta property="og:image" content="https://images.unsplash.com/photo-1724597500306-a4cbb7d1324e?w=1200&h=630&q=70&auto=format&fit=crop">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://images.unsplash.com">
<link href="https://fonts.googleapis.com/css2?${m.fonts}&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:${m.fb};--fh:${m.fh}}
${css}
</style>
</head>
`;
  // Related links under the coverage cards. Each group is a <details> so mobile can fold it;
  // all <a href> stay in the HTML for crawlers. Desktop keeps the inline label + pill row.
  const relg = (label, links) => `<details class="relg" open><summary><span>${label}</span></summary><div class="rel">${links}</div></details>`;
  const dest = lg === 'ja' ? `<nav class="relnav" aria-label="関連リンク">` +
    relg('仕向地別のご案内', DEST_PAGES.map(p => `<a href="/${p.slug}/">${p.nav}向け輸送</a>`).join('')) +
    relg('実務ガイド', GUIDES.map(g => `<a href="/guide/${g.slug}/">${g.nav}</a>`).join('') + `<a href="/guide/mock-exam/">貿易実務 模擬試験</a><a href="/guide/tsukanshi/">通関士試験 学習ガイド</a>`) +
    relg('中央アジア小口輸送（混載）', `<a href="/small-lot/">小口貨物の国際輸送</a><a href="/partner-lcl/">フォワーダー様向けLCL</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a>`) +
    relg('品目・コンテナ', `<a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/soc-container/">SOCコンテナの販売・調達</a>`) +
    `</nav>` : '';
  const MK = {
  ja: { nav: '市況データ', h2: '公的統計で見る、物流コストの相場', p: 'グループで運営する物流市況メディア「Logisight Japan」では、日本銀行・国土交通省・財務省の公的統計をもとに、運賃・港湾・貿易の動きを毎月まとめています。お見積りの前の相場確認にご活用ください。', items: ['運賃の動き（企業向けサービス価格指数）', '港湾統計・貿易統計', '物流ニュース・月次レポート'], btn: 'Logisight Japan を見る', note: '無料・日本語' },
  en: { nav: 'Market data', h2: 'Check Japan’s logistics costs with public statistics', p: 'Logisight Japan, a logistics market publication run within our group, compiles freight, port and trade figures every month from Bank of Japan, MLIT and Ministry of Finance statistics. Use it to check the market before you request a quote.', items: ['Freight cost trends (BOJ Services Producer Price Index)', 'Port and trade statistics', 'Logistics news and monthly reports'], btn: 'Visit Logisight Japan', note: 'Free · in Japanese' },
  zh: { nav: '市场数据', h2: '用公开统计数据，掌握日本物流成本动态', p: '本集团运营的物流市场媒体「Logisight Japan」，每月根据日本银行、国土交通省、财务省的公开统计，整理运价、港口与贸易动态。询价前可先了解市场行情。', items: ['运价走势（企业服务价格指数）', '港口统计与贸易统计', '物流新闻与月度报告'], btn: '访问 Logisight Japan', note: '免费 · 日文' },
  ko: { nav: '시황 데이터', h2: '일본 물류비 흐름을 공공 통계로 확인하세요', p: '그룹에서 운영하는 물류 시황 매체 「Logisight Japan」은 일본은행·국토교통성·재무성 공공 통계를 바탕으로 운임·항만·무역 동향을 매달 정리합니다. 견적 요청 전에 시세 확인용으로 활용해 보세요.', items: ['운임 동향(기업용 서비스 가격지수)', '항만 통계·무역 통계', '물류 뉴스·월간 리포트'], btn: 'Logisight Japan 보기', note: '무료 · 일본어' },
  ru: { nav: 'Рынок', h2: 'Логистические расходы в Японии — по открытой статистике', p: 'Logisight Japan — отраслевое издание нашей группы. Каждый месяц оно публикует данные о ставках, портах и торговле на основе статистики Банка Японии, MLIT и Минфина Японии. Удобно, чтобы оценить рынок перед запросом ставки.', items: ['Динамика ставок (индекс цен на услуги для бизнеса, Банк Японии)', 'Портовая и торговая статистика', 'Новости логистики и ежемесячные отчёты'], btn: 'Открыть Logisight Japan', note: 'Бесплатно · на японском' },
};
const LG = { ja: '物流市況データ', en: 'Logistics market data', zh: '物流市场数据', ko: '물류 시황 데이터', ru: 'Данные о рынке логистики' };
  const lgs = `${LG[lg]}: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a>`;
  const k = MK[lg];
  const mkt = `<section class="band mkt" id="market"><div class="wrap"><div class="mk-card"><div><p class="kick">MARKET DATA · Logisight Japan</p><h2>${esc(k.h2)}</h2><p class="lead">${esc(k.p)}</p><a class="btn pri" href="https://jpn.logisight.net/" target="_blank" rel="noopener">${esc(k.btn)} ↗</a> <span class="mk-note">${esc(k.note)}</span></div><ul>${k.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div></div></section>`;
  const mknav = `<a class="mk" href="https://jpn.logisight.net/" target="_blank" rel="noopener">${esc(k.nav)}↗</a>`;
  const ja = lg === 'ja';
  // Hero button to the market intelligence page (ja/en only), opens in a new tab
  const INTEL = { ja: ['/intelligence/', '物流マーケット情報'], en: ['/en/intelligence/', 'Market intelligence'] };
  const intel = INTEL[lg] ? `<a class="btn sec" href="${INTEL[lg][0]}" target="_blank" rel="noopener">${esc(INTEL[lg][1])} <span aria-hidden="true">↗</span><span class="hp">${lg === 'ja' ? '（新しいタブで開きます）' : ' (opens in a new tab)'}</span></a>` : '';
  // MYAKU（ミャック）— 日本語ページのお問い合わせフォームに、質問を歓迎する案内役として置く。
  const ctMipu = ja ? `<aside class="ct-guide"><picture><source srcset="/mipu-question.webp" type="image/webp"><img src="/mipu-question.png" alt="MTL公式マスコット ミャック（MYAKU）" width="88" height="122" loading="lazy" decoding="async"></picture>
<p><b>何から書けばいいか迷ったら。</b>出発地・仕向地・品名の3つだけで大丈夫です。まずはご相談だけでも。</p></aside>` : '';
  // お問い合わせセクションの見出し脇に、左右を見回すミャックを置く（日本語ページのみ）。
  const ctMyaku = ja ? MYAKU_CTA : '';
  // Russian home page links out to the two dedicated service pages (/ru/sea-freight/, /ru/air-freight/).
  const ruModes = lg === 'ru' ? {
    md_sea: '<p><a href="/ru/sea-freight/" style="color:var(--acc-ink)"><b>Подробнее: морские перевозки →</b></a></p>',
    md_air: '<p><a href="/ru/air-freight/" style="color:var(--acc-ink)"><b>Подробнее: авиаперевозки →</b></a></p>',
    relmodes: '<div class="rel"><a href="/ru/sea-freight/">Морские перевозки из Японии</a><a href="/ru/air-freight/">Авиаперевозки из Японии</a></div>',
  } : { md_sea: '', md_air: '', relmodes: '' };
  // JA home sends its LCL nav entry to the new shipper page /small-lot/ and offers the same link
  // under the LCL schedule table. Other languages keep the anchor: that page is Japanese only.
  const lclmore = ja ? `<p class="more"><a href="/small-lot/"><b>小口貨物の送り方・費用の目安を見る</b> <span aria-hidden="true">→</span></a><br><span class="note">コンテナ1本に満たない荷物を、航空便・混載便・鉄道の4つの方法で比べたページです。</span></p>` : '';
  const vals = { ...d, ...ruModes, lclhref: ja ? '/small-lot/' : '#lcl', lclmore, ctmipu: ctMipu, ctmyaku: ctMyaku, home: m.path, langs, dest, ptlink: ja ? '/partner-lcl/' : '#contact', lgs: ja ? '<br>' + lgs : '', mkt: ja ? mkt : '', mknav: ja ? mknav : '', acad: ja ? '<a href="/guide/">アカデミー</a>' : '', intel, lang_name: m.name, ts_lang: m.ts_lang,
    soclink: ja ? '/soc-container/' : '#soc', socmore: ja ? ' <a href="/soc-container/">詳しく見る</a>' : '' };
  let html = body.replace(/\{\{(\w+)\}\}/g, (all, k) => {
    if (!(k in vals)) throw new Error(`${lg}: missing key ${k}`);
    return ['langs', 'dest', 'lgs', 'mkt', 'mknav', 'intel', 'acad', 'socmore', 'ctmipu', 'ctmyaku', 'md_sea', 'md_air', 'relmodes', 'lclmore'].includes(k) ? vals[k] : (k === 'home' ? vals[k] : esc(vals[k]));
  });
  html = html.replace('__T__', JSON.stringify(d.js).replace(/</g, '\\u003c'));
  const dir = lg === 'ja' ? out : path.join(out, lg);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), head + html);
  console.log(lg, (Buffer.byteLength(head + html) / 1024).toFixed(1) + 'KB');
}

await import('./build-dest.mjs');
await import('./build-guide.mjs');
await import('./build-cross.mjs');
await import('./build-small-lot.mjs');
await import('./build-goods.mjs');
// Russian service pages are built before build-intel.mjs, whose own run ends with the
// mobile menu / sticky CTA passes — so those pages always get both.
await import('./build-ru-modes.mjs');
await import('./build-intel.mjs');
await import('./post-mmenu.mjs');
await import('./post-mcta.mjs');
