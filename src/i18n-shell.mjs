// Shared shell for the translated landing pages (/en/, /zh/, /ko/, /ru/ + one sub-path each).
// The Japanese pages are built by build-dest / build-cross / build-goods / build-small-lot;
// this module gives the same layout, CSS, GA4 tag and header/footer in the other four languages,
// and keeps every page's hreflang cluster (ja/en/zh/ko/ru/x-default) and language switcher in
// one place so a new page cannot forget them.
import fs from 'fs';
import path from 'path';
import { META } from './dict.mjs';
import { css, PAGE_CSS, esc, ld, BASE, DEFAULT_IMAGE } from './page-shell.mjs';

export { BASE, esc, ld, DEFAULT_IMAGE };

// Non-Academy routes that exist in all five languages. '' is the home page.
export const SLUGS = [
  '', 'intelligence', 'small-lot', 'partner-lcl', 'kazakhstan', 'uzbekistan', 'kyrgyzstan',
  'central-asia-truck-vs-rail', 'mongolia', 'russia', 'soc-container', 'used-cars-machinery',
];

export const pathFor = (lang, slug) =>
  lang === 'ja' ? `/${slug ? slug + '/' : ''}` : `/${lang}/${slug ? slug + '/' : ''}`;

export const urlFor = (lang, slug) => BASE + pathFor(lang, slug);

// All five languages, in the order the site uses everywhere else.
export const LANGS = ['ja', 'en', 'zh', 'ko', 'ru'];

export const LANG_NAME = {
  ja: '日本語', en: 'English', zh: '中文', ko: '한국어', ru: 'Русский',
};

// hreflang attribute per language, matching the existing pages (zh-Hans for Simplified Chinese).
export const HLANG = { ja: 'ja', en: 'en', zh: 'zh-Hans', ko: 'ko', ru: 'ru' };

// Language switcher and <link rel="alternate"> set for one page of the cluster.
export const altLinks = slug =>
  LANGS.map(l => `<link rel="alternate" hreflang="${HLANG[l]}" href="${urlFor(l, slug)}">`).join('') +
  `<link rel="alternate" hreflang="x-default" href="${urlFor('en', slug)}">`;

export const langSwitcher = (lang, slug) =>
  `<nav class="lsw" aria-label="Language">${LANGS.map(l =>
    `<a href="${pathFor(l, slug)}" hreflang="${HLANG[l]}" lang="${HLANG[l]}"${l === lang ? ' aria-current="page"' : ''}>${LANG_NAME[l]}</a>`).join('')}</nav>`;

export const langMenu = (lang, slug) => `<details class="lang"><summary><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>${LANG_NAME[lang]}</span></summary><nav aria-label="Language">${
  LANGS.map(l => `<a href="${pathFor(l, slug)}" hreflang="${HLANG[l]}" lang="${HLANG[l]}"${l === lang ? ' aria-current="page"' : ''}>${LANG_NAME[l]}</a>`).join('')
}</nav></details>`;

// Per-language chrome (navigation labels, buttons, section headings shared by many page types).
export const UI = {
  en: {
    logoAria: 'MTL JAPAN home', logoSub: 'Freight forwarder, Tokyo',
    navAria: 'Main', nav: [['#services', 'Services'], ['#routes', 'Routes'], ['/en/small-lot/', 'Central Asia small lots (LCL)'], ['#company', 'Company'], ['/en/insights/', 'Insights']],
    contact: 'Contact us', mail: 'sales_japan@mtlship.com', tel: '03-6284-4506',
    home: '/en/', lcl: '/en/small-lot/', lclLabel: 'Central Asia LCL',
    footAddr: '7F Kudanshita ASN Bldg., 1-4-4 Kudankita, Chiyoda-ku, Tokyo 102-0073, Japan',
    myakuBubble: 'Any questions?<br>Just ask.', myakuTip: 'MYAKU’s tip', myakuAlt: 'MYAKU, MTL JAPAN’s official mascot',
    overview: 'Overview', flow: 'How it works', faqKick: 'FAQ', faqH: 'Frequently asked questions',
    related: 'Related pages', steps: 'STEP', allServices: 'All services', routeMap: 'See the route map',
    quote: 'Request a quote', contactForm: 'Go to the inquiry form', noteTransit: 'Transit times are approximate. Rates, the next cut-off and any restricted items are quoted once we know the cargo.',
    destTableHead: ['Destination', 'Route', 'Departures', 'Transit time'],
    language: 'Language',
  },
  zh: {
    logoAria: 'MTL JAPAN 首页', logoSub: '东京国际货运代理',
    navAria: '主菜单', nav: [['#services', '服务'], ['#routes', '运输线路'], ['/zh/small-lot/', '中亚小批量（拼箱）'], ['#company', '公司简介'], ['/zh/insights/', '市场报告']],
    contact: '联系我们', mail: 'sales_japan@mtlship.com', tel: '03-6284-4506',
    home: '/zh/', lcl: '/zh/small-lot/', lclLabel: '中亚拼箱',
    footAddr: '日本 102-0073 东京都千代田区九段北1-4-4 九段下ASN大厦7楼',
    myakuBubble: '如有疑问，<br>欢迎随时咨询', myakuTip: 'MYAKU 小提示', myakuAlt: 'MTL JAPAN 官方吉祥物 MYAKU',
    overview: '概要', flow: '委托流程', faqKick: '常见问题', faqH: '常见问题解答',
    related: '相关页面', steps: '步骤', allServices: '全部服务', routeMap: '查看运输线路图',
    quote: '索取报价', contactForm: '前往咨询表单', noteTransit: '所需天数为参考值。运费、下次截单日及不可承运品目，我们会在了解货物内容后为您说明。',
    destTableHead: ['目的地', '线路', '发运', '所需天数'],
    language: '语言',
  },
  ko: {
    logoAria: 'MTL JAPAN 홈', logoSub: '도쿄 국제 포워딩',
    navAria: '주 메뉴', nav: [['#services', '서비스'], ['#routes', '운송 루트'], ['/ko/small-lot/', '중앙아시아 소량(혼재)'], ['#company', '회사 소개'], ['/ko/insights/', '시장 리포트']],
    contact: '문의하기', mail: 'sales_japan@mtlship.com', tel: '03-6284-4506',
    home: '/ko/', lcl: '/ko/small-lot/', lclLabel: '중앙아시아 혼재',
    footAddr: '일본 102-0073 도쿄도 지요다구 구단키타 1-4-4 구단시타 ASN빌딩 7층',
    myakuBubble: '궁금한 점은<br>편하게 문의하세요', myakuTip: '먀쿠의 한마디', myakuAlt: 'MTL JAPAN 공식 마스코트 먀쿠(MYAKU)',
    overview: '개요', flow: '진행 절차', faqKick: '자주 묻는 질문', faqH: '자주 묻는 질문',
    related: '함께 보기', steps: '단계', allServices: '전체 서비스', routeMap: '운송 루트 보기',
    quote: '견적 요청', contactForm: '문의 양식으로 이동', noteTransit: '소요 일수는 기준이며, 통관·구간 상황에 따라 달라질 수 있습니다. 운임과 다음 마감일, 취급 불가 품목은 화물 내용을 확인한 뒤 안내합니다.',
    destTableHead: ['목적지', '루트', '출하', '소요 일수'],
    language: '언어',
  },
  ru: {
    logoAria: 'MTL JAPAN — главная', logoSub: 'Экспедитор, Токио',
    navAria: 'Главное меню', nav: [['#services', 'Услуги'], ['#routes', 'Маршруты'], ['/ru/small-lot/', 'Малые партии ЦА (LCL)'], ['#company', 'О компании'], ['/ru/insights/', 'Обзоры рынка']],
    contact: 'Связаться', mail: 'sales_japan@mtlship.com', tel: '03-6284-4506',
    home: '/ru/', lcl: '/ru/small-lot/', lclLabel: 'Сборные грузы ЦА',
    footAddr: 'Япония, 102-0073, Токио, Тиёда-ку, Куданкита 1-4-4, 7-й этаж, Kudanshita ASN Bldg.',
    myakuBubble: 'Есть вопросы?<br>Спрашивайте.', myakuTip: 'Совет от MYAKU', myakuAlt: 'MYAKU — официальный талисман MTL JAPAN',
    overview: 'Обзор', flow: 'Как мы работаем', faqKick: 'Вопросы и ответы', faqH: 'Частые вопросы',
    related: 'Смотрите также', steps: 'ШАГ', allServices: 'Все услуги', routeMap: 'Смотреть карту маршрутов',
    quote: 'Запросить ставку', contactForm: 'Перейти к форме запроса', noteTransit: 'Сроки доставки указаны ориентировочно. Ставки, ближайший cut-off и ограничения по грузу сообщаем после уточнения деталей.',
    destTableHead: ['Пункт назначения', 'Маршрут', 'Отправки', 'Срок доставки'],
    language: 'Язык',
  },
};

export const header = (lang, slug = '') => {
  const t = UI[lang];
  const marks = { '#services': 'services', '#routes': 'routes', '#company': 'company' };
  const nav = t.nav.map(([h, n]) => {
    const isPage = h.startsWith('/');
    const href = isPage ? h : t.home + h;
    const cur = (isPage && slug && (h === pathFor(lang, slug) || (h.endsWith('/insights/') && slug.startsWith('insights')))) || (!isPage && slug && marks[h] === slug) ? ' aria-current="page"' : '';
    return `<a href="${href}"${cur}>${esc(n)}</a>`;
  }).join('');
  return `<header><div class="hd">
<a class="logo" href="${t.home}" aria-label="${esc(t.logoAria)}"><img src="/logo.png" alt="MTL" width="124" height="35"><span><b>MTL JAPAN</b><small>${esc(t.logoSub)}</small></span></a>
<nav class="mn" aria-label="${esc(t.navAria)}">${nav}</nav>
${langMenu(lang, slug)}
<a class="btn pri" href="${t.home}#contact">${esc(t.contact)}</a>
</div></header>`;
};

export const footer = (lang, slug = '') => {
  const t = UI[lang];
  return `<footer class="band"><div class="wrap">
<div><b>MTL JAPAN CO., LTD. (株式会社脈日通運)</b><br>${esc(t.footAddr)}<br>TEL +81-3-6284-4506 ／ sales_japan@mtlship.com<br><a href="${t.home}insights/">${{ en: 'Market Insights', zh: '市场报告', ko: '시장 리포트', ru: 'Обзоры рынка' }[lang]}</a></div>
<div>${langSwitcher(lang, slug)}© MTL JAPAN CO., LTD.</div>
</div></footer>`;
};

// MYAKU in the contact band (image + bubble), and the in-body tip box.
export const myakuCta = lang => `<div class="ctab-myaku">
<p class="ctab-bubble">${UI[lang].myakuBubble}</p>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/myaku-peek.png"><img src="/myaku-peek.gif" alt="${esc(UI[lang].myakuAlt)}" width="240" height="240" loading="lazy" decoding="async"></picture>
</div>`;

export const ctaBubble = (lang, inner) => `<div class="ctab-in"><div class="ctab-tx">${inner}</div>${myakuCta(lang)}</div>`;

export const tipbox = (lang, { text, link } = {}) => `<aside class="tipbox">
<picture><source srcset="/myaku-point.webp" type="image/webp"><img src="/myaku-point.png" alt="${esc(UI[lang].myakuAlt)}" width="68" height="68" loading="lazy" decoding="async"></picture>
<div><p class="tipbox-kick">${esc(UI[lang].myakuTip)}</p>
<p>${text}${link ? ` <a href="${link.href}">${esc(link.label)}</a>` : ''}</p></div>
</aside>`;

export const faqHtml = faq => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

export const relHtml = rel => `<div class="rel">${rel.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('')}</div>`;

export const stepsHtml = (lang, steps, cls = '') => `<div class="steps${cls ? ' ' + cls : ''}">${steps.map(([t2, d], i) => `<div><b>${esc(UI[lang].steps)} ${i + 1}</b><h3>${esc(t2)}</h3><p>${esc(d)}</p></div>`).join('')}</div>`;

export const factsTable = facts => `<table class="facts2"><tbody>
${facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
</tbody></table>`;

export const ctaButtons = (lang, primary = null) => {
  const t = UI[lang];
  return `<div class="ctas"><a class="btn pri" href="${t.home}#contact">${esc(primary || t.quote)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="mailto:${t.mail}">${t.mail}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="tel:+81362844506">${t.tel}</a></div>`;
};

const SHELL_CSS = `
.crumb{font-size:13px;color:var(--mute);margin:0 0 14px}.crumb a{text-decoration:none}.crumb a:hover{text-decoration:underline}
.dhero{background:var(--soft);border-bottom:1px solid var(--line)}
.dhero h1{font-size:clamp(28px,3.8vw,44px)}
.facts2 th{width:12em;vertical-align:top}
.need{background:var(--soft);border-radius:14px;padding:24px;margin-top:24px}
.need ul{margin:0;padding-left:1.2em;color:var(--mute)}
.need li{margin:6px 0}
.card ul{font-size:15px}
@media(max-width:600px){.facts2 th{width:auto}}
`;

// Complete page for one language + one route. `jsonld` is an array of plain objects.
export function pageHtml({ lang, slug, title, desc, main, jsonld = [], extraCss = '', ogType = 'article' }) {
  const m = META[lang];
  const url = urlFor(lang, slug);
  return `<!DOCTYPE html>
<html lang="${m.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
${altLinks(slug)}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}"><meta property="og:url" content="${url}"><meta property="og:locale" content="${m.og}">
<meta property="og:image" content="${DEFAULT_IMAGE}">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(o => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${m.fonts}&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:${m.fb};--fh:${m.fh}}
${css}
${PAGE_CSS}${SHELL_CSS}${extraCss ? '\n' + extraCss : ''}
</style>
</head>
<body>
${header(lang, slug)}
<main>
${main}
</main>
${footer(lang, slug)}
</body>
</html>
`;
}

export const ORG_LD = {
  '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/',
  telephone: '+81-3-6284-4506', email: 'sales_japan@mtlship.com',
};

export const write = (lang, slug, html) => {
  const dir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', lang, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(`/${lang}/${slug ? slug + '/' : ''}`, (html.length / 1024).toFixed(1) + 'KB');
};
