#!/usr/bin/env python3
"""Verify the jpn.mtlship.com build: GA4 tag, internal links and assets, the 5-language
route matrix, hreflang clusters and sitemap.xml.

Run from the repository root after `node head src/build.mjs`:
    python3 scripts/verify-site.py
Exit code 0 means every check passed.
"""
import os
import re
import sys
import xml.etree.ElementTree as ET
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://jpn.mtlship.com'
GA = 'G-5CF86XEKJY'
LANGS = [('ja', ''), ('en', '/en'), ('zh', '/zh'), ('ko', '/ko'), ('ru', '/ru')]
HLANG = {'ja': 'ja', 'en': 'en', 'zh': 'zh-Hans', 'ko': 'ko', 'ru': 'ru'}
ROUTES = ['', 'intelligence', 'small-lot', 'partner-lcl', 'kazakhstan', 'kyrgyzstan', 'uzbekistan',
          'mongolia', 'russia', 'central-asia-truck-vs-rail', 'used-cars-machinery', 'soc-container']

ACADEMY = os.path.join(ROOT, 'guide')


def html_files():
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in ('.git', 'src', 'scripts', 'node_modules', '.github')]
        if os.path.abspath(dirpath).startswith(ACADEMY):
            continue
        for f in filenames:
            if f.endswith('.html'):
                yield os.path.join(dirpath, f)


def target_file(url):
    """Map an internal URL path to the file that would serve it."""
    path = url.split('#')[0].split('?')[0]
    if not path.startswith('/'):
        return None
    full = os.path.join(ROOT, path.lstrip('/'))
    if path.endswith('/'):
        return os.path.join(full, 'index.html')
    if os.path.isdir(full):
        return os.path.join(full, 'index.html')
    return full


def main():
    errors, warnings = [], []
    files = sorted(html_files())
    checked_links = 0

    for f in files:
        rel = os.path.relpath(f, ROOT)
        s = open(f, encoding='utf-8').read()

        # 404.html and the two Russian-only service pages sit outside the five-language cluster.
        if rel == '404.html':
            continue
        single_lang = rel in ('ru/sea-freight/index.html', 'ru/air-freight/index.html')

        # GA4 tag
        if s.count(GA) != 2:
            errors.append(f'{rel}: GA4 tag {GA} appears {s.count(GA)} times (expected 2)')

        # html lang / canonical / hreflang cluster
        m = re.search(r'<html lang="([^"]+)"', s)
        if not m:
            errors.append(f'{rel}: no <html lang>')
        canon = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        if not canon:
            errors.append(f'{rel}: no canonical')
        alts = dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', s))
        lang_dir = rel.split(os.sep)[0]
        if single_lang:
            warnings.append(f'{rel}: Russian-only page, no five-language hreflang cluster')
        else:
            for hl in ['ja', 'en', 'zh-Hans', 'ko', 'ru', 'x-default']:
                if hl not in alts:
                    errors.append(f'{rel}: missing hreflang {hl}')
            if canon and alts:
                lang = 'zh' if lang_dir == 'zh' else (lang_dir if lang_dir in ('en', 'ko', 'ru') else 'ja')
                want = alts.get(HLANG.get(lang, 'ja'))
                if want and want != canon.group(1):
                    errors.append(f'{rel}: canonical {canon.group(1)} != hreflang self {want}')

        # internal links and local assets
        for attr in ('href', 'src', 'srcset'):
            for raw in re.findall(r'\b%s="([^"]*)"' % attr, s):
                candidates = [c.strip().split(' ')[0] for c in raw.split(',')] if attr == 'srcset' else [raw]
                for u in candidates:
                    if not u or u.startswith(('#', 'mailto:', 'tel:', 'javascript:', 'data:')):
                        continue
                    p = urlparse(u)
                    if p.scheme or p.netloc:
                        continue
                    checked_links += 1
                    tf = target_file(u)
                    if tf and not os.path.exists(tf):
                        errors.append(f'{rel}: broken link/asset {u}')

    # route matrix
    for lang, prefix in LANGS:
        for route in ROUTES:
            path = (prefix + '/' + (route + '/' if route else ''))
            tf = os.path.join(ROOT, path.lstrip('/'), 'index.html')
            if not os.path.exists(tf):
                errors.append(f'missing route: {path}')

    # sitemap
    sm_path = os.path.join(ROOT, 'sitemap.xml')
    try:
        tree = ET.parse(sm_path)
    except Exception as e:  # noqa: BLE001
        errors.append(f'sitemap.xml is not valid XML: {e}')
        tree = None
    locs = []
    if tree is not None:
        ns = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
        locs = [el.text for el in tree.getroot().findall('.//s:loc', ns)]
        if len(locs) != len(set(locs)):
            errors.append('sitemap.xml has duplicate <loc> entries')
        for lang, prefix in LANGS:
            for route in ROUTES:
                want = BASE + prefix + '/' + (route + '/' if route else '')
                if want not in locs:
                    errors.append(f'sitemap.xml missing {want}')

    print(f'HTML files checked (Academy excluded): {len(files)}')
    print(f'internal links/assets checked: {checked_links}')
    print(f'sitemap URLs: {len(locs)}')
    for w in warnings:
        print('WARN ', w)
    if errors:
        print(f'\n{len(errors)} error(s):')
        for e in errors[:80]:
            print('  -', e)
        return 1
    print('\nOK: GA4, links, 5-language routes and sitemap all pass')
    return 0


if __name__ == '__main__':
    sys.exit(main())
