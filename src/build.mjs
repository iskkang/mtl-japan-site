// Builds /index.html (ja) and /en/ /zh/ /ko/ /ru/ pages plus a shared /map.js into ../site
import fs from 'fs';
import path from 'path';
import { LANGS, META, D } from './dict.mjs';
import { DEST_PAGES } from './dest.mjs';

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
  DEST_PAGES.map(p => `<url><loc>${BASE}/${p.slug}/</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n');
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
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'MTL JAPAN CO., LTD.',alternateName:'MTL JAPAN',url:BASE+'/',logo:BASE+'/logo.png',email:'sales_japan@mtlship.com',telephone:'+81-3-6284-4506',address:{'@type':'PostalAddress',streetAddress:'7F Kudanshita ASN Bldg., 1-4-4 Kudankita',addressLocality:'Chiyoda-ku',addressRegion:'Tokyo',postalCode:'102-0073',addressCountry:'JP'},areaServed:['JP','KZ','KG','UZ','MN','RU','CN'],knowsLanguage:['ja','ko','zh','en','ru'],description:d.desc}).replace(/</g,'\\u003c')}</script>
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
  const dest = lg === 'ja' ? `<div class="rel" style="margin-top:28px"><b style="align-self:center;margin-right:6px">仕向地別のご案内：</b>${DEST_PAGES.map(p => `<a href="/${p.slug}/">${p.nav}向け輸送</a>`).join('')}</div>` : '';
  const LG = { ja: '物流市況データ', en: 'Logistics market data', zh: '物流市场数据', ko: '물류 시황 데이터', ru: 'Данные о рынке логистики' };
  const lgs = `${LG[lg]}: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a>`;
  const vals = { ...d, home: m.path, langs, dest, lgs, lang_name: m.name, ts_lang: m.ts_lang };
  let html = body.replace(/\{\{(\w+)\}\}/g, (all, k) => {
    if (!(k in vals)) throw new Error(`${lg}: missing key ${k}`);
    return (k === 'langs' || k === 'dest' || k === 'lgs') ? vals[k] : (k === 'home' ? vals[k] : esc(vals[k]));
  });
  html = html.replace('__T__', JSON.stringify(d.js).replace(/</g, '\\u003c'));
  const dir = lg === 'ja' ? out : path.join(out, lg);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), head + html);
  console.log(lg, (Buffer.byteLength(head + html) / 1024).toFixed(1) + 'KB');
}

await import('./build-dest.mjs');
