// Shared shell for the Japanese landing pages built by build-dest.mjs and build-cross.mjs.
// Keeps head (SEO tags, JSON-LD, fonts, GA), header, footer and the page CSS in one place.
import fs from 'fs';
import path from 'path';

export const here = path.dirname(new URL(import.meta.url).pathname);
export const out = path.join(here, '..');
export const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
export const BASE = 'https://jpn.mtlship.com';
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');

export const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1768813387248-9d46c8a515f1?w=1200&h=630&q=70&auto=format&fit=crop';

// ミャック（公式マスコット）— 問い合わせCTA帯の案内役。左右を見回すGIF、prefers-reduced-motion では静止画。
// 置き場所は .ctab-in（左に文とボタン、右にこのブロック。900px以下では上に回り込む）。CSSは style.css。
export const MYAKU_CTA = `<div class="ctab-myaku">
<p class="ctab-bubble">ご不明な点は<br>お気軽にご相談ください</p>
<picture><source media="(prefers-reduced-motion: reduce)" srcset="/myaku-peek.png"><img src="/myaku-peek.gif" alt="MTL公式マスコット ミャック（MYAKU）が左右を見回している" width="240" height="240" loading="lazy" decoding="async"></picture>
</div>`;

// ミャックのワンポイント — 本文の途中に置く要約ボックス（指でポイントするポーズ）。
// 文言は呼び出し側のデータ（small-lot.mjs / dest.mjs）に置き、ここでは組み立てだけを行う。CSSは style.css の .tipbox。
export const tipbox = ({ text, link, alt = 'MTL公式マスコット ミャック（MYAKU）' }) => `<aside class="tipbox">
<picture><source srcset="/myaku-point.webp" type="image/webp"><img src="/myaku-point.png" alt="${esc(alt)}" width="68" height="68" loading="lazy" decoding="async"></picture>
<div><p class="tipbox-kick">ミャックのワンポイント</p>
<p>${text}${link ? ` <a href="${link.href}">${esc(link.label)}</a>` : ''}</p></div>
</aside>`;

// CTA帯の中身を組む。inner は左半分（見出し・本文・ボタン）。
export const ctabIn = inner => `<div class="ctab-in"><div class="ctab-tx">${inner}</div>${MYAKU_CTA}</div>`;

// Landing-page CSS: breadcrumb, hero band, fact table, step cards and FAQ accordion.
export const PAGE_CSS = `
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

// ── 5-language cluster ─────────────────────────────────────────────────────
// The Japanese pages are the source language of a cluster that also exists at /en/ /zh/ /ko/ /ru/
// under the same slug; pageHtml() emits the hreflang links and the language switcher for that slug.
export const SITE_LANGS = [
  ['ja', '', '日本語'], ['en', '/en', 'English'], ['zh', '/zh', '中文'], ['ko', '/ko', '한국어'], ['ru', '/ru', 'Русский'],
];
export const HL = { ja: 'ja', en: 'en', zh: 'zh-Hans', ko: 'ko', ru: 'ru' };
export const slugOf = url => String(url).replace(BASE, '').replace(/^\//, '').replace(/\/$/, '');
export const pathOf = (lang, slug) => (lang === 'ja' ? '' : '/' + lang) + '/' + (slug ? slug + '/' : '');
const langNav = (lang, slug, cls = 'lsw') => `<nav class="${cls}" aria-label="Language">${SITE_LANGS.map(([l, , name]) =>
  `<a href="${pathOf(l, slug)}" hreflang="${HL[l]}" lang="${HL[l]}"${l === lang ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;
const langMenu = (lang, slug) => `<details class="lang"><summary><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>日本語</span></summary>${langNav(lang, slug, '')}</details>`;
const altTags = slug => SITE_LANGS.map(([l]) => `<link rel="alternate" hreflang="${HL[l]}" href="${BASE}${pathOf(l, slug)}">`).join('') +
  `<link rel="alternate" hreflang="x-default" href="${BASE}${pathOf('en', slug)}">`;

// hreflang links for a page that exists only in some languages (e.g. a Japanese-only article).
// x-default points to English when English exists, otherwise to the first available language.
export const altTagsSubset = (slug, langs) => {
  const present = SITE_LANGS.filter(([l]) => langs.includes(l));
  const xdef = langs.includes('en') ? 'en' : langs[0];
  return present.map(([l]) => `<link rel="alternate" hreflang="${HL[l]}" href="${BASE}${pathOf(l, slug)}">`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${BASE}${pathOf(xdef, slug)}">`;
};
// Language switcher for a subset page: languages without the page fall back to that language's hub.
export const langNavSubset = (lang, slug, langs, fallback = 'insights') => `<nav class="lsw" aria-label="Language">${SITE_LANGS.map(([l, , name]) =>
  `<a href="${langs.includes(l) ? pathOf(l, slug) : pathOf(l, fallback)}" hreflang="${HL[l]}" lang="${HL[l]}"${l === lang ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav>`;
export const langMenuSubset = (lang, slug, langs, fallback = 'insights') => `<details class="lang"><summary><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>日本語</span></summary><nav aria-label="Language">${SITE_LANGS.map(([l, , name]) =>
  `<a href="${langs.includes(l) ? pathOf(l, slug) : pathOf(l, fallback)}" hreflang="${HL[l]}" lang="${HL[l]}"${l === lang ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav></details>`;

export const HEADER = `<header><div class="hd">
<a class="logo" href="/" aria-label="MTL JAPAN トップ"><img src="/logo.png" alt="MTL" width="124" height="35"><span><b>MTL JAPAN</b><small>株式会社脈日通運</small></span></a>
<nav class="mn" aria-label="メイン"><a href="/#services">サービス</a><a href="/#routes">輸送ルート</a><a href="/small-lot/">中央アジア小口輸送（混載）</a><a href="/#company">会社概要</a><a href="/guide/">アカデミー</a><a href="/insights/">市場レポート</a></nav>
<a class="btn pri" href="/#contact">お問い合わせ</a>
</div></header>`;

export const FOOTER = `<footer class="band"><div class="wrap">
<div><b>株式会社脈日通運（MTL JAPAN CO., LTD.）</b><br>〒102-0073 東京都千代田区九段北1-4-4 九段下ASNビル7F<br>TEL 03-6284-4506 ／ sales_japan@mtlship.com<br>市場レポート: <a href="/insights/">/insights/</a><br>物流市況データ: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a></div>
<div><nav class="lsw" aria-label="Language"><a href="/">日本語</a><a href="/en/">English</a><a href="/zh/">中文</a><a href="/ko/">한국어</a><a href="/ru/">Русский</a></nav>© MTL JAPAN CO., LTD.</div>
</div></footer>`;

// Builds a complete Japanese landing page. `main` is the inner HTML of <main>.
export function pageHtml({ title, desc, url, main, jsonld = [], ogType = 'article', image = DEFAULT_IMAGE, extraCss = '', altHtml = null, langMenuHtml = null, footerLangHtml = null }) {
  const slug = slugOf(url);
  const HEADER_HTML = HEADER.replace('<a class="btn pri" href="/#contact">', (langMenuHtml ?? langMenu('ja', slug)) + '<a class="btn pri" href="/#contact">');
  const FOOTER_HTML = FOOTER.replace(/<nav class="lsw"[^>]*>[\s\S]*?<\/nav>/, footerLangHtml ?? langNav('ja', slug));
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<script defer src="/mtl-analytics-v2.js"></script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
${altHtml ?? altTags(slug)}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${ogType}"><meta property="og:url" content="${url}"><meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(o => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=Noto+Sans+JP:wght@400;500;700&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:"Noto Sans JP",system-ui,sans-serif;--fh:"Zen Kaku Gothic New","Noto Sans JP",sans-serif}
${css}
${PAGE_CSS}${extraCss ? '\n' + extraCss : ''}
</style>
</head>
<body>
${HEADER_HTML}
<main>
${main}
</main>
${FOOTER_HTML}
</body>
</html>
`;
}
