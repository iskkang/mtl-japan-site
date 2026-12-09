// Builds /index.html (ja) and /en/ /zh/ /ko/ /ru/ pages plus a shared /map.js into ../site
import fs from 'fs';
import path from 'path';
import { LANGS, META, D } from './dict.mjs';
import { DEST_PAGES } from './dest.mjs';
import { GUIDES } from './guide.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const body = fs.readFileSync(path.join(here, 'body.html'), 'utf8');
const map = fs.readFileSync(path.join(here, 'map_s.json'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  ['', 'services/', 'routes/', 'company/', 'contact/'].flatMap(sub => LANGS.map(l => `<url><loc>${BASE}${META[l].path}${sub}</loc><lastmod>${today}</lastmod>` + LANGS.map(a => `<xhtml:link rel="alternate" hreflang="${META[a].html}" href="${BASE}${META[a].path}${sub}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/en/${sub}"/></url>`)).join('\n') + '\n' +
  DEST_PAGES.map(p => `<url><loc>${BASE}/${p.slug}/</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  ['/guide/', ...GUIDES.map(g => `/guide/${g.slug}/`), '/guide/mock-exam/', '/guide/tsukanshi/', '/guide/tsukanshi/gyoho/', '/guide/tsukanshi/gyoho/matome/', '/guide/tsukanshi/gyoho/mondai/', '/guide/tsukanshi/kanzei/', '/guide/tsukanshi/kanzei/matome/', '/guide/tsukanshi/kanzei/mondai/', ...(await import('./exam/tsukanshi/gyoho-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/gyoho/${c.id}/`), ...(await import('./exam/tsukanshi/kanzei-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/kanzei/${c.id}/`)].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  ['/intelligence/', '/en/intelligence/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><xhtml:link rel="alternate" hreflang="ja" href="${BASE}/intelligence/"/><xhtml:link rel="alternate" hreflang="en" href="${BASE}/en/intelligence/"/><xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/en/intelligence/"/></url>`).join('\n') + '\n' +
  '</urlset>\n');
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n\n' + AI_BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n') + '\nSitemap: ' + BASE + '/sitemap.xml\n');
fs.copyFileSync(path.join(here, 'llms.txt'), path.join(out, 'llms.txt'));
fs.writeFileSync(path.join(out, 'map.js'), 'window.MTL_MAP=' + map + ';\n');

for (const lg of LANGS) {
  const m = META[lg], d = D[lg];
  const altFor = sub => LANGS.map(l => `<link rel="alternate" hreflang="${META[l].html}" href="${BASE}${META[l].path}${sub}">`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${BASE}/en/${sub}">`;
  const langs = LANGS.map(l => `<a href="${META[l].path}" hreflang="${META[l].html}" lang="${META[l].html}"${l === lg ? ' aria-current="page"' : ''}>${META[l].name}</a>`).join('');
  const mkHead = (sub, title, desc) => `<!DOCTYPE html>
<html lang="${m.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${BASE}${m.path}${sub}">
${altFor(sub)}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${BASE}${m.path}${sub}"><meta property="og:locale" content="${m.og}">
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
  const dest = lg === 'ja' ? `<div class="rel" style="margin-top:28px"><b style="align-self:center;margin-right:6px">仕向地別のご案内：</b>${DEST_PAGES.map(p => `<a href="/${p.slug}/">${p.nav}向け輸送</a>`).join('')}</div><div class="rel"><b style="align-self:center;margin-right:6px">実務ガイド：</b>${GUIDES.map(g => `<a href="/guide/${g.slug}/">${g.nav}</a>`).join('')}<a href="/guide/mock-exam/">貿易実務 模擬試験</a><a href="/guide/tsukanshi/">通関士試験 学習ガイド</a></div>` : '';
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
  const vals = { ...d, home: m.path, langs, dest, lgs: ja ? '<br>' + lgs : '', mkt: ja ? mkt : '', mknav: ja ? mknav : '', intel, lang_name: m.name, ts_lang: m.ts_lang };
  let html = body.replace(/\{\{(\w+)\}\}/g, (all, k) => {
    if (!(k in vals)) throw new Error(`${lg}: missing key ${k}`);
    return ['langs', 'dest', 'lgs', 'mkt', 'mknav', 'intel'].includes(k) ? vals[k] : (k === 'home' ? vals[k] : esc(vals[k]));
  });
  html = html.replace('__T__', JSON.stringify(d.js).replace(/</g, '\\u003c'));
  // ── ページ分割：トップ／サービス／輸送ルート／会社概要／お問い合わせ ──
  const P = m.path;
  const LINK = { services: 'services/', areas: 'services/#areas', routes: 'routes/', lcl: 'routes/#lcl', strength: 'company/#strength', company: 'company/', contact: 'contact/', local: 'services/#local', soc: 'company/#soc' };
  html = html.replace(/href="#(services|areas|routes|lcl|strength|company|contact|local|soc)"/g, (all, k) => `href="${P}${LINK[k]}"`);
  const iMain = html.indexOf('<main id="top">') + '<main id="top">'.length, iEnd = html.indexOf('</main>');
  const pre = html.slice(0, iMain), post = html.slice(iEnd), inner = html.slice(iMain, iEnd);
  const sec = id => { const re = id === 'hero' ? /<section class="hero"[\s\S]*?<\/section>/ : id === 'facts' ? /<section class="facts"[\s\S]*?<\/section>/ : new RegExp(`<section class="band[^"]*" id="${id}"[\\s\\S]*?<\\/section>`); const x = inner.match(re); if (!x) throw new Error(`${lg}: section ${id}`); return x[0]; };
  const CARD = { ja: ['ご案内', '詳しく見る'], en: ['Explore MTL JAPAN', 'Learn more'], zh: ['栏目导航', '查看详情'], ko: ['바로가기', '자세히 보기'], ru: ['Разделы сайта', 'Подробнее'] }[lg];
  const cards = `<section class="band" id="explore"><div class="wrap"><h2>${esc(CARD[0])}</h2><div class="hcards">${[
    ['services/', d.nav_services, d.sv_h2], ['routes/', d.nav_routes, d.rt_h2], ['routes/#lcl', d.nav_lcl, d.lcl_h2], ['company/', d.nav_company, d.st_h2], ['contact/', d.cta_contact, d.ct_lead]
  ].map(([u, t, x]) => `<a href="${P}${u}"><b>${esc(t)}</b><span>${esc(x)}</span><em>${esc(CARD[1])} →</em></a>`).join('')}</div></div></section>`;
  const redirect = `<script>(function(){var M={'#services':'services/','#areas':'services/#areas','#routes':'routes/','#lcl':'routes/#lcl','#strength':'company/#strength','#company':'company/','#contact':'contact/'};function go(){var r=M[location.hash];if(r)location.replace('${P}'+r)}go();addEventListener('hashchange',go)})();</script>`;
  const navCur = (h, sub) => sub ? h.replace(new RegExp(`(<nav class="mn"[^>]*>[\\s\\S]*?)<a href="${P}${sub}"`), `$1<a href="${P}${sub}" aria-current="page"`) : h;
  const strip = (h, keepMap, keepTs) => { if (!keepMap) h = h.replace('<script src="/map.js"></script>\n', ''); if (!keepTs) h = h.replace(/<script src="https:\/\/challenges\.cloudflare\.com\/turnstile[^<]*<\/script>\n?/, ''); return h; };
  const PAGES = [
    { sub: '', title: d.title, desc: d.desc, body: sec('hero') + sec('facts') + cards + (ja ? sec('market') : '') + redirect, map: false, ts: false },
    { sub: 'services/', title: `${d.nav_services}｜${d.sv_h2}｜MTL JAPAN`, desc: d.sv_lead, body: sec('services') + sec('areas'), map: false, ts: false },
    { sub: 'routes/', title: `${d.nav_routes}｜${d.rt_h2}｜MTL JAPAN`, desc: `${d.rt_h2} ${d.lcl_h2}`, body: sec('routes') + sec('lcl'), map: true, ts: false },
    { sub: 'company/', title: `${d.nav_company}｜${d.st_h2}｜MTL JAPAN`, desc: d.co_lead, body: sec('strength') + sec('company'), map: false, ts: false },
    { sub: 'contact/', title: `${d.cta_contact}｜${d.ct_h2}｜MTL JAPAN`, desc: d.ct_lead, body: sec('contact'), map: false, ts: true }
  ];
  for (const pg of PAGES) {
    const dir = path.join(lg === 'ja' ? out : path.join(out, lg), pg.sub);
    fs.mkdirSync(dir, { recursive: true });
    const doc = mkHead(pg.sub, pg.title, pg.desc) + strip(navCur(pre, pg.sub), pg.map, pg.ts) + (pg.sub ? '\n<div class="pgtop"></div>\n' : '\n') + pg.body + '\n' + strip(post, pg.map, pg.ts);
    fs.writeFileSync(path.join(dir, 'index.html'), doc);
    console.log(lg, pg.sub || '/', (Buffer.byteLength(doc) / 1024).toFixed(1) + 'KB');
  }
}

await import('./build-dest.mjs');
await import('./build-guide.mjs');
await import('./build-intel.mjs');

await import('./post-mmenu.mjs');
