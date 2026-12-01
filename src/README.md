# Site source

Edit `dict.mjs` (all text, 5 languages), `body.html` (layout), `style.css`, then run:

    node src/build.mjs

This rewrites `/index.html`, `/en/`, `/zh/`, `/ko/`, `/ru/`, `map.js`, `sitemap.xml`, `robots.txt`.
Commit and push; Cloudflare Pages deploys automatically.

`apps-script-Code.gs` is a copy of the contact-form mail script running in the sales_japan Google account
(Apps Script project "MTL JAPAN Contact Form"). The Turnstile secret lives only in that project's Script Properties.
