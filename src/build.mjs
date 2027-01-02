// Builds /index.html (ja) and /en/ /zh/ /ko/ /ru/ pages plus a shared /map.js into ../site
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { LANGS, META, D } from './dict.mjs';
import { DEST_PAGES } from './dest.mjs';
import { GUIDES } from './guide.mjs';
import { CROSS_PAGES } from './cross.mjs';
import { GOODS_PAGES } from './goods.mjs';
import { MYAKU_CTA } from './page-shell.mjs';
import { CATS as INSIGHTS_CATS, CAT_BY_SLUG } from './insights/categories.mjs';
import { ARTICLES } from './insights/articles.mjs';
import { HUB_I18N } from './insights/i18n.mjs';
const I18N = {};
for (const l of ['en', 'zh', 'ko', 'ru']) I18N[l] = await import('./i18n/' + l + '.mjs');

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const body = fs.readFileSync(path.join(here, 'body.html'), 'utf8');
const map = fs.readFileSync(path.join(here, 'map_s.json'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const today = new Date().toISOString().slice(0, 10);

// The rail performance band on the Japanese home page (its own page is /rail-monitor/, a static page
// published directly). Kept here so rebuilding the home page does not drop it.
const RAIL_MONITOR_BAND = `<section id="rail-monitor" aria-label="中央アジア鉄道輸送の実績" style="padding:24px max(5vw,16px);scroll-margin-top:100px"><div class="wrap" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:24px;border-radius:16px;background:#103451;color:#fff"><div><p style="margin:0 0 5px;color:#ffb575;font-size:12px;font-weight:700;letter-spacing:.12em">MTL CENTRAL ASIA</p><h2 style="font-size:22px">鉄道・トラック別の輸送日数と国境状況</h2>
<p style="margin:8px 0 0;font-size:14px">鉄道は中国到着後、発車までに2か月以上かかる場合があります。上記のトラック混載便とは異なります。</p></div>
<a href="/rail-monitor/" class="btn pri">月別実績・発車待ち・国境滞留を見る →</a></div></section>`;

// Every non-Academy route exists in all five languages under the same slug, so the sitemap lists
// each language version with the full hreflang cluster (ja / en / zh-Hans / ko / ru / x-default).
const SITE_LANGS = [['ja', '', 'ja'], ['en', '/en', 'en'], ['zh', '/zh', 'zh-Hans'], ['ko', '/ko', 'ko'], ['ru', '/ru', 'ru']];
const ROUTES = ['', 'intelligence', 'small-lot', 'partner-lcl', 'kazakhstan', 'kyrgyzstan', 'uzbekistan',
  'mongolia', 'russia', 'central-asia-truck-vs-rail', 'used-cars-machinery', 'soc-container', 'insights'];
const routePath = (lang, slug) => (lang === 'ja' ? '' : '/' + lang) + '/' + (slug ? slug + '/' : '');
const altCluster = slug => SITE_LANGS.map(([l, , hl]) => `<xhtml:link rel="alternate" hreflang="${hl}" href="${BASE}${routePath(l, slug)}"/>`).join('') +
  `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${routePath('en', slug)}"/>`;
// hreflang for a page that exists only in some languages (an article). English is x-default when present.
const altClusterSubset = (slug, langs) => {
  const present = SITE_LANGS.filter(([l]) => langs.includes(l));
  const xdef = langs.includes('en') ? 'en' : langs[0];
  return present.map(([l, , hl]) => `<xhtml:link rel="alternate" hreflang="${hl}" href="${BASE}${routePath(l, slug)}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${routePath(xdef, slug)}"/>`;
};
// Hub and category lastmod follow the newest article (fallback: build date).
const INSIGHTS_LATEST = ARTICLES.map(a => a.modified || a.date).sort().pop() || today;
fs.writeFileSync(path.join(out, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  ROUTES.flatMap(slug => SITE_LANGS.map(([l]) => `<url><loc>${BASE}${routePath(l, slug)}</loc><lastmod>${slug === 'insights' ? INSIGHTS_LATEST : today}</lastmod>${slug === 'intelligence' ? '<changefreq>daily</changefreq>' : ''}${altCluster(slug)}</url>`)).join('\n') + '\n' +
  INSIGHTS_CATS.flatMap(c => SITE_LANGS.map(([l]) => `<url><loc>${BASE}${routePath(l, 'insights/' + c.slug)}</loc><lastmod>${INSIGHTS_LATEST}</lastmod>${altCluster('insights/' + c.slug)}</url>`)).join('\n') + '\n' +
  ARTICLES.flatMap(a => a.langs.map(l => `<url><loc>${BASE}${routePath(l, 'insights/' + a.slug)}</loc><lastmod>${a.modified || a.date}</lastmod>${altClusterSubset('insights/' + a.slug, a.langs)}</url>`)).join('\n') + (ARTICLES.length ? '\n' : '') +
  ['/guide/', ...GUIDES.map(g => `/guide/${g.slug}/`), '/guide/mock-exam/', '/guide/tsukanshi/', '/guide/tsukanshi/gyoho/', '/guide/tsukanshi/gyoho/matome/', '/guide/tsukanshi/gyoho/mondai/', '/guide/tsukanshi/kanzei/', '/guide/tsukanshi/kanzei/matome/', '/guide/tsukanshi/kanzei/mondai/', ...(await import('./exam/tsukanshi/gyoho-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/gyoho/${c.id}/`), ...(await import('./exam/tsukanshi/kanzei-text.mjs')).CHAPTERS.map(c => `/guide/tsukanshi/kanzei/${c.id}/`)].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="ja" href="${BASE}${u}"/></url>`).join('\n') + '\n' +
  ['/ru/sea-freight/', '/ru/air-freight/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="ru" href="${BASE}${u}"/></url>`).join('\n') + '\n' +
  ['/rail-monitor/'].map(u => `<url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n' +
  '</urlset>\n');
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n\n' + AI_BOTS.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n') + '\nSitemap: ' + BASE + '/sitemap.xml\n');
fs.copyFileSync(path.join(here, 'llms.txt'), path.join(out, 'llms.txt'));
fs.writeFileSync(path.join(out, 'map.js'), 'window.MTL_MAP=' + map + ';\n');
// map.js is cached for hours by browsers; the hash keeps a page from running with older map data.
const mapVer = createHash('sha256').update(map).digest('hex').slice(0, 8);

for (const lg of LANGS) {
  const m = META[lg], d = D[lg];
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${META[l].html}" href="${BASE}${META[l].path}">`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${BASE}/en/">`;
  const langs = LANGS.map(l => `<a href="${META[l].path}" hreflang="${META[l].html}" lang="${META[l].html}"${l === lg ? ' aria-current="page"' : ''}>${META[l].name}</a>`).join('');
  const head = `<!DOCTYPE html>
<html lang="${m.html}">
<head>
<meta charset="utf-8">
<meta name="yandex-verification" content="cc40da5684cb527f" />
<script defer src="/mtl-analytics-v2.js"></script>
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
  // Home-page internal links. From 2026-12 every non-Academy page exists in all five languages,
  // so a home page links to its own language's sub-pages instead of the Japanese ones.
  const HOMET = {
    ja: { moreDest: '仕向地別のご案内', moreLcl: '中央アジア小口輸送（混載）', moreGoods: '品目・コンテナ', lclMore: '小口貨物の送り方・費用の目安を見る', lclNote: 'コンテナ1本に満たない荷物を、航空便・混載便・鉄道の4つの方法で比べたページです。', socMore: ' 詳しく見る', intel: '物流マーケット情報', usedCars: '中古車・中古部品の輸出', soc: 'SOCコンテナの販売・調達', partner: 'フォワーダー様向けLCL', compare: '鉄道とトラックの比較', lcl: '小口貨物の国際輸送', small: '中央アジア小口輸送（混載）' },
    en: { moreDest: 'By destination', moreLcl: 'Central Asia small lots (LCL)', moreGoods: 'Commodities and containers', lclMore: 'How to ship small lots, and what it costs', lclNote: 'A page comparing air, LCL consolidation, FCL and rail for cargo that fills less than a container.', socMore: ' Details', intel: 'Market intelligence', usedCars: 'Used cars and used parts', soc: 'SOC container sales', partner: 'LCL for forwarders', compare: 'Rail compared with truck', lcl: 'International small-lot cargo', small: 'Central Asia small lots (LCL)' },
    zh: { moreDest: '按目的地', moreLcl: '中亚小批量（拼箱）', moreGoods: '品目・集装箱', lclMore: '小批量货物的发运方式与费用参考', lclNote: '比较空运、拼箱、整箱、铁路四种方式，针对不足一个集装箱的货物。', socMore: ' 查看详情', intel: '物流市场情报', usedCars: '二手车・二手零部件出口', soc: 'SOC 集装箱销售', partner: '面向货代的拼箱', compare: '铁路与卡车的比较', lcl: '小批量货物国际运输', small: '中亚小批量（拼箱）' },
    ko: { moreDest: '목적지별 안내', moreLcl: '중앙아시아 소량(혼재)', moreGoods: '품목·컨테이너', lclMore: '소량화물 보내는 방법과 비용 기준 보기', lclNote: '컨테이너 1본에 못 미치는 화물을 항공·혼재·철도 4가지 방법으로 비교한 페이지입니다.', socMore: ' 자세히 보기', intel: '물류 마켓 인텔리전스', usedCars: '중고차·중고 부품 수출', soc: 'SOC 컨테이너 판매', partner: '포워더용 LCL', compare: '철도와 트럭 비교', lcl: '소량화물 국제운송', small: '중앙아시아 소량(혼재)' },
    ru: { moreDest: 'По направлениям', moreLcl: 'Малые партии ЦА (LCL)', moreGoods: 'Грузы и контейнеры', lclMore: 'Как отправить малую партию и сколько это стоит', lclNote: 'Страница сравнивает авиа, сборный груз, FCL и железную дорогу для груза меньше контейнера.', socMore: ' Подробнее', intel: 'Аналитика рынка', usedCars: 'Машины с пробегом и запчасти', soc: 'Продажа SOC-контейнеров', partner: 'LCL для экспедиторов', compare: 'Железная дорога и авто', lcl: 'Малые партии груза', small: 'Малые партии ЦА (LCL)' },
  };
  const px = lg === 'ja' ? '' : '/' + lg;
  const hg = HOMET[lg];
  const relg = (label, links) => `<details class="relg" open><summary><span>${label}</span></summary><div class="rel">${links}</div></details>`;
  // /insights/ (Market Insights): home band, relnav group and nav link. Articles exist only in the
  // languages listed in a.langs; other language homes link to the Japanese original with a badge.
  const insT = HUB_I18N[lg];
  const insPx = lg === 'ja' ? '' : '/' + lg;
  const insArts = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));
  const artHref = a => (a.langs.includes(lg) ? `${insPx}/insights/${a.slug}/` : `/insights/${a.slug}/`);
  const artLang = a => (a.langs.includes(lg) ? lg : a.langs[0]);
  const insightsRelGroup = relg(insT.nav, insArts.slice(0, 3).map(a => `<a href="${artHref(a)}">${esc(a.title[artLang(a)])}</a>`).join('') + INSIGHTS_CATS.map(c => `<a href="${insPx}/insights/${c.slug}/">${esc(c.label[lg])}</a>`).join(''));
  const insightsBand = `<section class="band" id="insights" style="background:var(--soft)"><div class="wrap">
<p class="kick">${esc(insT.home.kick)}</p>
<h2>${esc(insT.home.h2)}</h2>
<p class="lead">${esc(insT.home.lead)}</p>
<div class="grid3 ins-cats">${INSIGHTS_CATS.map(c => `<a class="card ins-cat" href="${insPx}/insights/${c.slug}/"><span class="tag">${esc(c.label[lg])}</span><p>${esc(c.desc[lg])}</p><span class="ins-more">${esc(insT.catMore)} →</span></a>`).join('')}</div>
<h3 class="ins-latest-h">${esc(insT.home.latestH)}</h3>
<div class="ins-cards">${insArts.slice(0, 3).map(a => `<article class="ins-card"><p class="ins-meta"><a class="ins-chip" href="${insPx}/insights/${a.cat}/">${esc(CAT_BY_SLUG[a.cat].label[lg])}</a><time datetime="${a.date}">${a.date.replace(/-/g, '.')}</time>${a.langs.includes(lg) ? '' : `<span class="ins-lang">${esc(insT.langBadge)}</span>`}</p><h3><a href="${artHref(a)}">${esc(a.title[artLang(a)])}</a></h3><p class="ins-desc">${esc(a.desc[artLang(a)])}</p></article>`).join('')}</div>
<p class="more"><a href="${insPx}/insights/"><b>${esc(insT.home.all)} <span aria-hidden="true">→</span></b></a></p>
</div></section>`;
  const dest = `<nav class="relnav" aria-label="${lg === 'ja' ? '関連リンク' : 'Related pages'}">` +
    (lg === 'ja'
      ? relg('仕向地別のご案内', DEST_PAGES.map(p => `<a href="/${p.slug}/">${p.nav}向け輸送</a>`).join('')) +
        relg('実務ガイド', GUIDES.map(g => `<a href="/guide/${g.slug}/">${g.nav}</a>`).join('') + `<a href="/guide/mock-exam/">貿易実務 模擬試験</a><a href="/guide/tsukanshi/">通関士試験 学習ガイド</a>`) +
        relg('中央アジア小口輸送（混載）', `<a href="/small-lot/">小口貨物の国際輸送</a><a href="/partner-lcl/">フォワーダー様向けLCL</a><a href="/central-asia-truck-vs-rail/">鉄道とトラックの比較</a>`) +
        relg('品目・コンテナ', `<a href="/used-cars-machinery/">中古車・中古部品の輸出</a><a href="/soc-container/">SOCコンテナの販売・調達</a>`)
      : (() => {
          const I = I18N[lg];
          return relg(HOMET[lg].moreDest, Object.values(I.DEST).map(p => `<a href="${px}/${p.slug}/">${esc(p.nav)}</a>`).join('')) +
            relg(HOMET[lg].moreLcl, `<a href="${px}/small-lot/">${esc(HOMET[lg].lcl)}</a><a href="${px}/partner-lcl/">${esc(HOMET[lg].partner)}</a><a href="${px}/central-asia-truck-vs-rail/">${esc(HOMET[lg].compare)}</a>`) +
            relg(HOMET[lg].moreGoods, `<a href="${px}/used-cars-machinery/">${esc(HOMET[lg].usedCars)}</a><a href="${px}/soc-container/">${esc(HOMET[lg].soc)}</a>`);
        })()) +
    insightsRelGroup +
    `</nav>`;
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
  // Hero button to the market intelligence page (now in all five languages), opens in a new tab
  const intel = `<a class="btn sec" href="${px}/intelligence/" target="_blank" rel="noopener">${esc(hg.intel)} <span aria-hidden="true">↗</span><span class="hp">${lg === 'ja' ? '（新しいタブで開きます）' : lg === 'zh' ? '（在新标签页打开）' : lg === 'ko' ? ' (새 탭에서 열립니다)' : lg === 'ru' ? ' (откроется в новой вкладке)' : ' (opens in a new tab)'}</span></a>`;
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
  const lclmore = `<p class="more"><a href="${px}/small-lot/"><b>${esc(hg.lclMore)}</b> <span aria-hidden="true">→</span></a><br><span class="note">${esc(hg.lclNote)}</span></p>`;
  const vals = { ...d, ...ruModes, lclhref: `${px}/small-lot/`, lclmore, ctmipu: ctMipu, ctmyaku: ctMyaku, home: m.path, langs, dest, ptlink: `${px}/partner-lcl/`, lgs: ja ? '<br>' + lgs : '', mkt: ja ? mkt : '', mknav: ja ? mknav : '', acad: ja ? '<a href="/guide/">アカデミー</a>' : '', intel, lang_name: m.name, ts_lang: m.ts_lang,
    insights: ja ? '<a href="/insights/">市場レポート</a>' : `<a href="${px}/insights/">${esc(lg === 'en' ? 'Insights' : HUB_I18N[lg].nav)}</a>`,
    insightsband: insightsBand, railmonitor: ja ? RAIL_MONITOR_BAND : '',
    soclink: `${px}/soc-container/`, socmore: `<a href="${px}/soc-container/">${esc(hg.socMore.trim())}</a>` };
  let html = body.replace(/\{\{(\w+)\}\}/g, (all, k) => {
    if (!(k in vals)) throw new Error(`${lg}: missing key ${k}`);
    return ['langs', 'dest', 'lgs', 'mkt', 'mknav', 'intel', 'acad', 'insights', 'insightsband', 'railmonitor', 'socmore', 'ctmipu', 'ctmyaku', 'md_sea', 'md_air', 'relmodes', 'lclmore'].includes(k) ? vals[k] : (k === 'home' ? vals[k] : esc(vals[k]));
  });
  html = html.replace('src="/map.js"', `src="/map.js?v=${mapVer}"`);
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
await import('./build-i18n.mjs');
// Russian service pages are built before build-intel.mjs, whose own run ends with the
// mobile menu / sticky CTA passes — so those pages always get both.
await import('./build-ru-modes.mjs');
await import('./build-insights.mjs');
await import('./build-intel.mjs');
await import('./post-mmenu.mjs');
await import('./post-mcta.mjs');
