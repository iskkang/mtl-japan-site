// Fetches public market data for /intelligence/ and writes src/intel-data.json.
//
// Runs in GitHub Actions (see .github/workflows/intel-daily.yml). Each section is fetched
// independently: if one source fails, the previous snapshot of that section is kept but
// marked ok:false, so the page shows a warning instead of passing old numbers off as new.
//
// Only data that is public and safe to show is read here (anon/publishable key, RLS read-only).
// MTL internal tables (shipment tracking, delay index, disruption log) are never read.
//
// Local test without network: INTEL_RAW_DIR=dir node src/intel-fetch.mjs
//   (dir holds <section>.json files with the raw REST rows)
import fs from 'fs';
import path from 'path';

const here = path.dirname(new URL(import.meta.url).pathname);
const OUT = process.env.INTEL_OUT || path.join(here, 'intel-data.json');
const SB_URL = process.env.SUPABASE_URL || 'https://hmgbvqczmyjixkqbruzp.supabase.co';
// Publishable key: designed to be public; RLS limits it to read-only public tables.
const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_t8HZvA0zBelbTFQlIezEjg__EzjadG0';
const RAW_DIR = process.env.INTEL_RAW_DIR || '';

const now = new Date();
const iso = d => d.toISOString().slice(0, 10);
const daysAgo = n => iso(new Date(now.getTime() - n * 864e5));

// Weekly / monthly indices shown on the page. Codes must exist in freight_indices.
export const INDEX_CODES = [
  'SCFI', 'CCFI', 'WCI', 'FBX', 'BDI',
  'WCI_SHA_RTM', 'WCI_SHA_GOA', 'WCI_SHA_LAX', 'WCI_SHA_NYC',
  'ERAI', 'ERAI_TRANSIT_DAYS',
];

// Bank of Japan Services Producer Price Index (2020=100), yen basis: what Japanese companies pay.
export const SPPI_SERIES = {
  PRCS20_5200730001: 'OCEAN', // 外航貨物輸送
  PRCS20_5200750001: 'OCEAN_XT', // 外航貨物輸送（除外航タンカー）
  PRCS20_5200830001: 'AIR', // 国際航空貨物輸送
  PRCS20_5200730003: 'PORT', // 港湾運送
  PRCS20_5200630002: 'ROAD', // 道路貨物輸送
  PRCS20_5200930001: 'WAREHOUSE', // 倉庫
  PRCS20_5200630001: 'RAIL', // 鉄道貨物輸送
};

// Ports for the yard-congestion table (EconDB locode format 'JP TYO').
export const YARD_PORTS = ['JP TYO', 'JP YOK', 'JP NGO', 'JP OSA', 'JP UKB', 'JP HKT', 'JP SMZ',
  'KR PUS', 'KR INC', 'CN SHA', 'CN NGB', 'CN TAO', 'SG SIN'];

export const EN_SOURCES = ['The Loadstar', 'Splash247', 'FreightWaves', 'Supply Chain Dive', 'Air Cargo News',
  'Air Cargo Week', 'RailFreight', 'RailFreight BeltAndRoad', 'PortSEurope', 'Cargo Forwarder', 'gCaptain', 'JOC'];

async function rest(table, query, { retries = 3, count = false } = {}) {
  const url = `${SB_URL}/rest/v1/${table}?${query}`;
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(url, {
        headers: { apikey: SB_KEY, Accept: 'application/json', ...(count ? { Prefer: 'count=exact', Range: '0-0' } : {}) },
        signal: AbortSignal.timeout(20000),
      });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
      if (count) return Number((r.headers.get('content-range') || '').split('/')[1] || 0);
      return await r.json();
    } catch (e) {
      lastErr = e;
      await new Promise(res => setTimeout(res, 1500 * 2 ** i)); // 1.5s, 3s, 6s
    }
  }
  throw new Error(`${table}: ${lastErr?.message || lastErr}`);
}

// PostgREST caps responses (1000 rows by default), so page through with limit/offset.
async function restAll(table, query, page = 1000) {
  const rows = [];
  for (let off = 0; ; off += page) {
    const part = await rest(table, `${query}&limit=${page}&offset=${off}`);
    rows.push(...part);
    if (part.length < page) return rows;
  }
}

const raw = name => JSON.parse(fs.readFileSync(path.join(RAW_DIR, name + '.json'), 'utf8'));

// ── Section fetchers: each returns raw rows ─────────────────────────────────
const FETCH = {
  async indices() {
    const since = daysAgo(800);
    const out = [];
    for (const code of INDEX_CODES) {
      out.push(...await restAll('freight_indices',
        `select=index_code,week_date,value,change_pct,source,source_url&index_code=eq.${code}&week_date=gte.${since}&order=week_date.asc`));
    }
    return out;
  },
  sppi: () => restAll('jp_price_indices',
    `select=series_code,series_name,year,month,value,base_year,source,source_url&series_code=in.(${Object.keys(SPPI_SERIES).join(',')})&year=gte.2020&order=year.asc,month.asc`),
  ports: () => restAll('port_throughput',
    `select=port_code,country,year,month,teu,yoy_pct,is_preliminary,source,source_url&country=in.(JP,KR,HK,TW)&year=gte.${now.getUTCFullYear() - 3}&order=year.asc,month.asc`),
  trade: () => restAll('jp_trade_stats',
    `select=country_name,region,year,month,export_jpy,import_jpy,yoy_export_pct,yoy_import_pct,unit,source,source_url&is_aggregate=is.true&year=gte.${now.getUTCFullYear() - 2}&order=year.asc,month.asc`),
  blank: () => rest('blank_sailings',
    `select=week_start,blank_pct,blanked_teu,planned_teu,source&region=eq.${encodeURIComponent('Drewry East-West')}&order=week_start.desc&limit=26`),
  rail: () => rest('index1520_route_statistics',
    'select=period,departure_name,destination_name,current_teu,relative_teu,current_transit_time,relative_transit_time&order=period.desc,current_teu.desc.nullslast&limit=80'),
  async news() {
    const q = (lang, extra = '') => rest('maritime_news',
      `select=title,url,source,published_at,category,lang&lang=eq.${lang}&published_at=not.is.null${extra}&order=published_at.desc&limit=40`);
    // The English feed also contains politics and scraper noise, so only trade-press sources are used.
    const src = EN_SOURCES.map(s => `"${s}"`).join(',');
    const [ja, en] = await Promise.all([q('ja'), q('en', `&source=in.(${encodeURIComponent(src)})`)]);
    return [...ja, ...en];
  },
  // EconDB estimates collected hourly by mpci-engine (econdb-collector.yml)
  yard: () => restAll('econdb_widget_timeseries',
    `select=locode,endpoint_type,series_code,observed_at,value&locode=in.(${YARD_PORTS.map(p => `"${p}"`).join(',')})` +
    `&endpoint_type=in.(containers_in_terminal,weekly_schedule_profile)&observed_at=gte.${daysAgo(120)}&order=observed_at.asc`),
  // MJPI (MTL JAPAN port activity index, trial). Computed by mpci-engine/scripts/mjpi.py; only scope JP5 is readable by anon.
  async mjpi() {
    const [d, v] = await Promise.all([
      restAll('mjpi_daily', 'select=obs_date,mjpi,yoy_pct&scope=eq.JP5&mjpi=not.is.null&order=obs_date.asc'),
      rest('mjpi_validation', 'select=run_at,n_months,r_level,r_yoy,direction_hit,mape_nowcast&scope=eq.JP5&order=run_at.desc&limit=1'),
    ]);
    return { d, v: v[0] || null };
  },
  async congestion() {
    const [ports, done, total, last] = await Promise.all([
      rest('econdb_ports', 'select=locode', { count: true }),
      rest('econdb_fetch_jobs', 'select=id&status=eq.done', { count: true }),
      rest('econdb_fetch_jobs', 'select=id', { count: true }),
      rest('econdb_fetch_jobs', 'select=finished_at&status=eq.done&order=finished_at.desc&limit=1'),
    ]);
    return [{ ports, done, total, last_finished: last[0]?.finished_at || null }];
  },
};

// ── Transforms: raw rows → compact page data ────────────────────────────────
const num = v => (v === null || v === undefined || v === '' ? null : Number(v));
const r1 = v => (v === null ? null : Math.round(v * 10) / 10);

const TRANSFORM = {
  indices(rows) {
    const out = {};
    for (const r of rows) {
      const v = num(r.value);
      if (v === null) continue;
      const o = (out[r.index_code] ||= { source: r.source, source_url: r.source_url, s: [] });
      o.s.push([r.week_date, v]);
      o.source = r.source || o.source;
      o.source_url = r.source_url || o.source_url;
    }
    for (const o of Object.values(out)) {
      o.s.sort((a, b) => (a[0] < b[0] ? -1 : 1));
      // de-duplicate same-date rows (keep the last)
      o.s = o.s.filter((p, i, a) => i === a.length - 1 || a[i + 1][0] !== p[0]);
    }
    return out;
  },
  sppi(rows) {
    const out = {};
    for (const r of rows) {
      const key = SPPI_SERIES[r.series_code]; const v = num(r.value);
      if (!key || v === null) continue;
      const o = (out[key] ||= { name: r.series_name, base: r.base_year, source: r.source, source_url: r.source_url, s: [] });
      o.s.push([`${r.year}-${String(r.month).padStart(2, '0')}`, v]);
    }
    for (const o of Object.values(out)) o.s.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    return out;
  },
  ports(rows) {
    const out = {};
    for (const r of rows) {
      const teu = num(r.teu);
      if (teu === null) continue;
      const o = (out[r.port_code] ||= { country: r.country, source: r.source, source_url: r.source_url, s: [] });
      o.s.push([`${r.year}-${String(r.month).padStart(2, '0')}`, teu, r1(num(r.yoy_pct)), !!r.is_preliminary]);
    }
    return out;
  },
  trade(rows) {
    const out = {};
    for (const r of rows) {
      const o = (out[r.country_name] ||= { region: r.region, s: [] });
      // export_jpy / import_jpy are in thousand JPY → store as 億円 (1e8 JPY)
      o.s.push([`${r.year}-${String(r.month).padStart(2, '0')}`,
        r.export_jpy === null ? null : Math.round(num(r.export_jpy) / 1e5),
        r.import_jpy === null ? null : Math.round(num(r.import_jpy) / 1e5),
        r1(num(r.yoy_export_pct)), r1(num(r.yoy_import_pct))]);
    }
    return { source: rows[0]?.source || '財務省貿易統計', source_url: rows[0]?.source_url || null, countries: out };
  },
  blank(rows) {
    return rows.map(r => [r.week_start, r1(num(r.blank_pct)), num(r.blanked_teu), num(r.planned_teu)])
      .filter(r => r[1] !== null).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  },
  rail(rows) {
    const latest = rows[0]?.period;
    return {
      period: latest || null,
      routes: rows.filter(r => r.period === latest).map(r => ({
        from: r.departure_name, to: r.destination_name, teu: num(r.current_teu),
        teu_yoy: r1(num(r.relative_teu)), days: r1(num(r.current_transit_time)), days_yoy: r1(num(r.relative_transit_time)),
      })),
    };
  },
  news(rows) {
    // Headline + source + link to the original only. Article bodies are never copied.
    const ent = s => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&quot;/g, '"').replace(/&apos;|&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const pick = lang => {
      const seen = new Set(), perSource = {};
      return rows
        .filter(r => r.lang === lang && r.title && r.published_at && /^https?:\/\//.test(r.url || ''))
        .map(r => ({ ...r, title: ent(r.title).trim() }))
        .filter(r => r.title.length > 12 && !/(\.\.\.|…)$/.test(r.title) && !seen.has(r.url) && seen.add(r.url))
        .sort((a, b) => (a.published_at < b.published_at ? 1 : -1))
        // at most 3 headlines per outlet so one feed doesn't fill the list
        .filter(r => (perSource[r.source] = (perSource[r.source] || 0) + 1) <= 3)
        .slice(0, 12).map(r => ({ t: r.title, u: r.url, s: r.source, d: r.published_at }));
    };
    const out = { ja: pick('ja'), en: pick('en') };
    return out.ja.length || out.en.length ? out : {};
  },
  yard(rows) {
    const cut = daysAgo(7), d7 = new Date(now.getTime() - 7 * 864e5).toISOString();
    const out = {};
    for (const p of YARD_PORTS) out[p] = { weeks: {}, teu7: 0, ly7: 0, pts: 0 };
    for (const r of rows) {
      const o = out[r.locode]; const v = num(r.value);
      if (!o || v === null) continue;
      if (r.endpoint_type === 'containers_in_terminal') {
        const d = r.observed_at.slice(0, 10);
        if (d <= cut) (o.weeks[d] ||= {})[r.series_code] = v;  // complete weeks only
      } else if (r.observed_at >= d7 && r.observed_at <= now.toISOString()) {
        if (r.series_code === 'TEU') { o.teu7 += v; o.pts++; } else if (r.series_code === 'TEU_Last_Year') o.ly7 += v;
      }
    }
    const res = {};
    for (const [p, o] of Object.entries(out)) {
      const weeks = Object.entries(o.weeks)
        .filter(([, s]) => ['imports', 'exports', 'transshipments', 'min', 'max'].every(k => k in s))
        .map(([d, s]) => [d, Math.round(s.imports + s.exports + s.transshipments), Math.round(s.min), Math.round(s.max)])
        .sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-16);
      res[p] = { weeks, berth_ratio: o.pts && o.ly7 > 0 ? Math.round(o.teu7 / o.ly7 * 1000) / 1000 : null };
    }
    // keep the section 'ok' even when ports are still being collected; the page shows that per port
    return res;
  },
  congestion: rows => rows[0],
  mjpi({ d, v }) {
    if (Array.isArray(v)) v = v[0] || null;
    const s = (d || []).map(r => [r.obs_date, r1(num(r.mjpi)), r1(num(r.yoy_pct))]).filter(r => r[1] !== null);
    if (!s.length) return undefined;
    // weekly points for the chart + the latest day; the page also needs the value 28 days earlier
    const last = s.at(-1);
    // chart from 2022: earlier values rest on a baseline of fewer than 3 years (PortWatch starts in 2019)
    const wk = s.filter((r, i) => (s.length - 1 - i) % 7 === 0 && r[0] >= '2022-01-01');
    const d28 = s.find(r => r[0] === new Date(Date.parse(last[0]) - 28 * 864e5).toISOString().slice(0, 10)) || null;
    const val = v ? { run_at: v.run_at, n: v.n_months, r_level: num(v.r_level), r_yoy: num(v.r_yoy),
      hit: num(v.direction_hit), mape: num(v.mape_nowcast) } : null;
    return { last, d28, s: wk, val };
  },
};

// ── Run ─────────────────────────────────────────────────────────────────────
const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { sections: {} };
const result = { generated_at: now.toISOString(), sections: {} };
const failed = [];

for (const name of Object.keys(FETCH)) {
  try {
    const rows = RAW_DIR ? raw(name) : await FETCH[name]();
    const data = TRANSFORM[name](rows);
    const empty = data === undefined || (Array.isArray(data) ? !data.length : !Object.keys(data || {}).length);
    if (empty) throw new Error('no rows returned');
    result.sections[name] = { ok: true, fetched_at: now.toISOString(), data };
    console.log(`ok   ${name}`);
  } catch (e) {
    failed.push(name);
    const old = prev.sections?.[name];
    // Keep last good data for reference, but flag it so the page never shows it as current.
    result.sections[name] = { ok: false, error: String(e.message || e).slice(0, 300),
      fetched_at: old?.ok ? old.fetched_at : old?.fetched_at || null, data: old?.data ?? null };
    console.error(`FAIL ${name}: ${e.message || e}`);
  }
}

fs.writeFileSync(OUT, JSON.stringify(result));
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(1)}KB)` + (failed.length ? `, failed: ${failed.join(', ')}` : ''));
if (failed.length) fs.writeFileSync(path.join(here, '.intel-failed'), failed.join('\n'));
else if (fs.existsSync(path.join(here, '.intel-failed'))) fs.unlinkSync(path.join(here, '.intel-failed'));
