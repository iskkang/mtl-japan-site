// Builds /intelligence/ (ja) and /en/intelligence/ (en) from src/intel-data.json.
// Same header, footer, fonts and style.css as the rest of jpn.mtlship.com.
// Every number is rendered into the HTML at build time (readable by search engines);
// JavaScript only draws the interactive charts.
import fs from 'fs';
import path from 'path';
import { ctabIn } from './page-shell.mjs';
import { META } from './dict.mjs';
import { INTEL_T, NAMES } from './i18n/intel.mjs';

const here = path.dirname(new URL(import.meta.url).pathname);
const out = path.join(here, '..');
const DATA_FILE = process.env.INTEL_DATA || path.join(here, 'intel-data.json');
const OUT_DIR = process.env.INTEL_OUT_DIR || out;
// Curated weekly CIS / Central Asia briefing. Static and edited by hand, so the daily
// intel-data refresh rebuilds the section without touching its content.
const CIS_FILE = process.env.INTEL_CIS || path.join(here, 'cis-weekly.json');
const CIS = fs.existsSync(CIS_FILE) ? JSON.parse(fs.readFileSync(CIS_FILE, 'utf8')) : null;
if (!fs.existsSync(DATA_FILE)) {
  console.log('intelligence: no intel-data.json yet, skipped (run node src/intel-fetch.mjs)');
} else {
  build(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
}

function build(DATA) {
const css = fs.readFileSync(path.join(here, 'style.css'), 'utf8');
const BASE = 'https://jpn.mtlship.com';
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const GEN = new Date(DATA.generated_at);
const S = DATA.sections || {};

// ── Labels ──────────────────────────────────────────────────────────────────
const IDX = {
  SCFI: { ja: '上海輸出コンテナ運賃指数', en: 'Shanghai Containerized Freight Index', unit: 'pt', pub: 'Shanghai Shipping Exchange', url: 'https://en.sse.net.cn/indices/scfinew.jsp', when: ['毎週金曜発表', 'Published Fridays'] },
  CCFI: { ja: '中国輸出コンテナ運賃指数', en: 'China Containerized Freight Index', unit: 'pt', pub: 'Shanghai Shipping Exchange', url: 'https://en.sse.net.cn/indices/ccfinew.jsp', when: ['毎週金曜発表', 'Published Fridays'] },
  WCI: { ja: 'ドルーリー世界コンテナ指数', en: 'Drewry World Container Index', unit: 'USD/40ft', pub: 'Drewry', url: 'https://www.drewry.co.uk/supply-chain-advisors/supply-chain-expertise/world-container-index-assessed-by-drewry', when: ['毎週木曜発表', 'Published Thursdays'] },
  FBX: { ja: 'フレイトス・バルチック指数（グローバル）', en: 'Freightos Baltic Index (Global)', unit: 'USD/40ft', pub: 'Freightos', url: 'https://fbx.freightos.com/', when: ['週次', 'Weekly'] },
  SPPI_OCEAN: { ja: '日銀 外航貨物輸送 価格指数', en: 'BOJ international ocean freight price index', unit: '2020=100', pub: 'Bank of Japan (SPPI)', url: 'https://www.stat-search.boj.or.jp/' },
  SPPI_AIR: { ja: '日銀 国際航空貨物輸送 価格指数', en: 'BOJ international air freight price index', unit: '2020=100', pub: 'Bank of Japan (SPPI)', url: 'https://www.stat-search.boj.or.jp/' },
  BDI: { ja: 'バルチック海運指数（ドライバルク）', en: 'Baltic Dry Index', unit: 'pt', pub: 'Baltic Exchange', url: 'https://www.balticexchange.com/', when: ['日次（週1回掲載）', 'Daily (shown weekly)'] },
  ERAI: { ja: 'ユーラシア鉄道運賃指数（中国⇔欧州）', en: 'Eurasian Rail Alliance Index (China–Europe)', unit: 'USD/40ft', pub: 'UTLC ERA (index1520)', url: 'https://index1520.com/en/index/quotes/' },
  ERAI_TRANSIT_DAYS: { ja: 'ERAI公表の輸送日数', en: 'ERAI published transit days', unit: 'days', pub: 'UTLC ERA (index1520)', url: 'https://index1520.com/en/index/' },
};
const WCI_ROUTES = [['WCI_SHA_RTM', '上海 → ロッテルダム', 'Shanghai → Rotterdam'], ['WCI_SHA_GOA', '上海 → ジェノバ', 'Shanghai → Genoa'],
  ['WCI_SHA_LAX', '上海 → ロサンゼルス', 'Shanghai → Los Angeles'], ['WCI_SHA_NYC', '上海 → ニューヨーク', 'Shanghai → New York']];
const SPPI_ROWS = [['OCEAN', '外航貨物輸送', 'International ocean freight'], ['OCEAN_XT', '外航貨物輸送（除タンカー）', 'Ocean freight excl. tankers'],
  ['AIR', '国際航空貨物輸送', 'International air freight'], ['PORT', '港湾運送', 'Port handling'], ['ROAD', '道路貨物輸送', 'Road freight'], ['WAREHOUSE', '倉庫', 'Warehousing']];
const INLAND = [['ROAD', '道路貨物輸送（トラック）', 'Road freight (trucking)'], ['RAIL', '鉄道貨物輸送', 'Rail freight'],
  ['PORT', '港湾運送', 'Port handling'], ['WAREHOUSE', '倉庫', 'Warehousing']];
const YARD = [['JP TYO', '東京', 'Tokyo'], ['JP YOK', '横浜', 'Yokohama'], ['JP NGO', '名古屋', 'Nagoya'],
  ['JP OSA', '大阪', 'Osaka'], ['JP UKB', '神戸', 'Kobe'], ['JP HKT', '博多', 'Hakata'], ['JP SMZ', '清水', 'Shimizu'],
  ['KR PUS', '釜山', 'Busan'], ['KR INC', '仁川', 'Incheon'], ['CN SHA', '上海', 'Shanghai'], ['CN NGB', '寧波', 'Ningbo'],
  ['CN TAO', '青島', 'Qingdao'], ['SG SIN', 'シンガポール', 'Singapore']];
const CHIP = { SPPI_OCEAN: ['日銀・外航', 'BOJ ocean'] };
const PORTS = [['JPTYO', '東京', 'Tokyo'], ['JPYOK', '横浜', 'Yokohama'], ['JPKWS', '川崎', 'Kawasaki'], ['JPNGO', '名古屋', 'Nagoya'],
  ['JPOSA', '大阪', 'Osaka'], ['JPUKB', '神戸', 'Kobe'], ['JPHKT', '博多', 'Hakata']];
const ASIA = [['JP_MAJOR6', '日本 主要6港計', 'Japan, 6 major ports'], ['KR_ALL', '韓国 全港計', 'Korea, all ports'],
  ['HK_ALL', '香港', 'Hong Kong'], ['TW_ALL', '台湾 全港計', 'Taiwan, all ports']];
const REGION = { 'Grand Total': ['総額', 'Total'], ASIA: ['アジア', 'Asia'], 'ASIA NIES': ['アジアNIEs', 'Asian NIEs'], ASEAN: ['ASEAN', 'ASEAN'],
  'NORTH AMERICA': ['北米', 'North America'], 'WESTERN EUROPE': ['西欧', 'Western Europe'], EU: ['EU', 'EU'], 'MIDDLE EAST': ['中東', 'Middle East'],
  'C&E EURO': ['中東欧・ロシア等', 'Central & Eastern Europe, Russia etc.'], 'MIDDLE SOUTH AMERICA': ['中南米', 'Latin America'],
  OCEANIA: ['大洋州', 'Oceania'], AFRICA: ['アフリカ', 'Africa'] };
const COUNTRY = { China: ['中国', 'China'], Poland: ['ポーランド', 'Poland'], Germany: ['ドイツ', 'Germany'], Belgium: ['ベルギー', 'Belgium'],
  France: ['フランス', 'France'], Netherlands: ['オランダ', 'Netherlands'], Italy: ['イタリア', 'Italy'], Spain: ['スペイン', 'Spain'],
  Hungary: ['ハンガリー', 'Hungary'], 'Czech Republic': ['チェコ', 'Czech Republic'], Kazakhstan: ['カザフスタン', 'Kazakhstan'], Russia: ['ロシア', 'Russia'] };

const T = {
  ja: {
    path: '/intelligence/', other: '/en/intelligence/', home: '/', html: 'ja', og: 'ja_JP',
    title: '国際物流マーケット・インテリジェンス｜海上運賃・港湾・鉄道・貿易データ｜MTL JAPAN',
    desc: 'SCFI・WCI・FBXなどの海上運賃指数、日本銀行の物流サービス価格指数、日本の主要港コンテナ取扱量、中国⇔欧州の鉄道輸送、日本の貿易統計を毎朝更新。出典と基準日を明記した、日本の荷主・フォワーダー向けの物流市況データです。',
    crumb: '物流マーケット・インテリジェンス', kick: 'MTL JAPAN LOGISTICS INTELLIGENCE', h1: '国際物流マーケット・インテリジェンス',
    lead: '海上運賃、港湾、ユーラシア鉄道、貿易の公開データをひとつの画面にまとめました。すべての数値に出典と基準日を表示しています。',
    upd: 'ページ更新', updNote: '毎朝8時（日本時間）に自動更新。各指標の基準日（対象週・対象月）は数値の横に表示しています。',
    toc: [['cis-weekly', 'CIS・中央アジア週間動向'], ['inland', '国内物流コスト'], ['congestion', '港湾の混雑'], ['activity', '港湾活動指数'], ['freight', '海上運賃'], ['ports', '港湾'], ['rail', 'ユーラシア鉄道'], ['trade', '貿易'], ['news', 'ニュース'], ['method', '出典・算出方法']],
    prevCmp: d => `前回（${d}）比`, stale: '更新遅延', failed: 'このデータは最新の取得に失敗しました。表示は前回取得時点の数値です。', nodata: 'データを取得できませんでした。',
    asof: '基準日', pubd: '発表', src: '出典', unit: '単位', wk: d => `${d}週`,
    in_kick: 'JAPAN INLAND COSTS', in_h2: '日本国内の物流コストはどれだけ上がったか',
    in_lead: '日本銀行「企業向けサービス価格指数」（円ベース、2020年＝100）で、トラック・鉄道・港湾・倉庫の料金水準を見ます。企業間で実際に取引された価格の動きです。',
    in_since: '2020年比', in_yoy: '前年同月比', in_chart: '2020年＝100 の推移',
    in_note: '個々の運賃・料金ではなく、サービス価格全体の動きを示す指数です。',
    cg_kick: 'PORT CONGESTION', cg_h2: '港湾の混雑状況（コンテナヤード滞留）',
    cg_lead: 'コンテナヤードに滞留している実入りコンテナの量を、EconDBが示すその時期の平常範囲と比べます。平常範囲を上回るほどヤードが混んでいる状態です。',
    cg_cols: ['港', '基準週', 'ヤード滞留（TEU）', '平常範囲との比較', '本船予定（前年比）'],
    cg_above: '平常より多い', cg_within: '平常範囲内', cg_below: '平常より少ない', cg_wait: 'データ収集中',
    cg_note: 'EconDBのAISデータに基づく推計値です（実入りコンテナ、輸入・輸出・積替の合計）。平常範囲は同じ時期の過去の変動幅です。本船予定は直近7日間の予定入港船の積載能力（TEU）を前年同期と比べたものです。',
    mj_kick: 'MTL JAPAN PORT INDEX', mj_h2: '日本の港湾活動指数（MJPI）', mj_trial: '試験公開',
    mj_lead: '東京・横浜・名古屋・大阪・神戸の5港で、直近28日間のコンテナ取扱量（推計）を同じ時期の過去3年平均と比べたMTL JAPAN独自の指数です。100を上回れば例年より活発、下回れば例年より落ち着いています。',
    mj_now: 'MJPI（過去3年平均＝100）', mj_yoy: '前年同期比', mj_4w: '4週間前との差', mj_val: '検証（国交省の月次実績と比較）',
    mj_corr: '相関', mj_valtxt: (h, n) => `増減方向の一致 ${h}%（${n}か月）`, mj_chart: 'MJPIの推移（過去3年平均＝100）', mj_pt: 'pt',
    mj_note: '元データはIMF PortWatch（衛星AISによる港湾別のコンテナ船取扱量推計）で、MTL JAPANが集計・算出しています。取扱量は港の活動量であり、混雑の度合いを示すものではありません。試験公開中のため、算出方法や過去の数値は予告なく見直すことがあります。PortWatchの公表に合わせ、基準日は1〜2週間ほど遅れます。',
    cis_h2: 'CIS・中央アジア週間物流動向', cis_kick: 'CIS & CENTRAL ASIA WEEKLY',
    cis_lead: '中央アジア・ロシア極東・中国＝欧州鉄道の物流動向を、週1回、出典と日付を明記してまとめます。数値は各発表時点のもので、リアルタイムの運賃ではありません。',
    cis_metric_h: '主要指標', cis_check: '確認すること', cis_src: '出典', cis_asof: '基準',
    cis_next: d => `次回更新 ${dfmt(d, 'ja')}。`,
    pt_h2: '今週のポイント', pt_sub: '日本の荷主・フォワーダー向けに、公開データから自動で要約しています。', pt_chk: '確認すること', pt_more: '詳しく見る',
    pt_cg_hi: (ps, w) => `${ps}のヤード滞留が、平常範囲の上限を超えています（${w}）。`,
    pt_cg_ok: w => `日本の主要港のヤード滞留は、平常範囲内です（${w}）。`,
    pt_cg_chk_hi: '滞留が多いことは本船の遅延と同じではありません。船積み前に、ターミナルの搬入締切（CUT）と本船スケジュールを船社・フォワーダーに確認してください。',
    pt_cg_chk_ok: '大きな混雑は見られません。年末年始や大型連休の前は搬入締切が早まることがあるため、早めに確認してください。',
    pt_fr: (v, c, w) => `ドルーリー世界コンテナ指数（WCI）は 40ftあたり${v}ドル、前週比${c}（${w}）。`,
    pt_fr_chk_mv: '運賃が動いている局面です。見積の有効期限と、サーチャージ（GRI・PSSなど）の適用日を確認してください。',
    pt_fr_chk_flat: '前週から大きな変動はありません。長めの見積は有効期限を確認しておくと安心です。',
    pt_in: (y, s2, m) => `国内のトラック輸送料金は前年同月比${y}、2020年比${s2}です（日本銀行 SPPI、${m}）。`,
    pt_in_chk_up: '港と工場・倉庫の間の国内配送費は上がり続けています。ドア・ツー・ドアの見積では、国内輸送費の改定時期を確認してください。',
    pt_in_chk_dn: '国内配送費の上昇は落ち着いています。ドア・ツー・ドアの見積は最新の料金表で確認してください。',
    fr_kick: 'OCEAN FREIGHT', fr_h2: '海上コンテナ運賃の推移', fr_lead: '主要な運賃指数の週次推移です。指数ごとに対象航路や算出方法が異なるため、水準ではなく方向感の比較にお使いください。',
    periods: [['3m', '3ヶ月'], ['6m', '6ヶ月'], ['1y', '1年'], ['2y', '2年']], chartFail: 'グラフを表示できませんでした。数値は下の表をご覧ください。',
    wci_h3: '上海発 主要航路（WCI）', sppi_h3: '日本の物流サービス価格（日本銀行 SPPI）', sppi_note: '2020年=100、円ベース。日本企業が支払う輸送・保管サービスの価格です。前月比・前年同月比は掲載値から算出しています。', cat: '区分', mom: '前月比', route: '航路', latest: '最新', prev: '前回', chg: '前回比',
    blank_h3: '東西基幹航路の欠航（ブランクセーリング）', blank_lead: '週ごとの欠航便数と予定便数（太平洋・アジア欧州・大西洋航路）。',
    week: '週', blanked: '欠航便数', planned: '予定便数', rate: '欠航率',
    po_kick: 'PORTS', po_h2: '日本の主要港　コンテナ取扱量', po_lead: '国土交通省の港湾調査による月次の取扱量（TEU）です。取扱量は港の活動量を示すもので、混雑の度合いとは別の指標です。',
    port: '港', month: '月', teu: '取扱量（TEU）', yoy: '前年同月比', prelim: '速報',
    asia_h3: 'アジア主要港との比較', asia_note: '国・地域ごとに集計範囲が異なります（日本は主要6港の合計、韓国・台湾は全港合計）。前年同月比が公表されていない場合は、前年同月の数値から算出しています（「算出」と表示）。',
    calc: '算出', jp6_chart: '日本 主要6港計の月次取扱量（東京・横浜・川崎・名古屋・大阪・神戸）',
    cg_h3: '港湾混雑指標（MPCI）', cg_p: 'EconDBのデータをもとにした港湾混雑指標は、データ収集を再開したところです。指標として十分な期間のデータがそろい、算出方法を検証できるまで公開しません。',
    cg_ports: '収集対象の港', cg_jobs: '収集済みデータ', cg_last: '最終収集',
    ra_kick: 'EURASIAN RAIL', ra_h2: 'ユーラシア鉄道輸送（中国⇔欧州）', ra_lead: 'カザフスタン・ロシア・ベラルーシを経由する1520mm軌間ルートの運賃指数と、国別の輸送実績です。中国⇔欧州の鉄道市場の動向としてご覧ください。',
    ra_svc_h3: '日本発 中央アジア向けLCL（MTL JAPANのサービス）', ra_svc_p: 'このセクションの運賃指数と輸送実績は中国⇔欧州の鉄道市場の参考値で、当社サービスの運賃ではありません。アルマティ・ビシュケク・タシケント向けは、日本から仁川を経由し、中国をトラックで運ぶ混載（LCL）便です（鉄道輸送ではありません）。毎月2回出荷、所要日数は約30〜40日（アルマティ約30日・ビシュケク約35日・タシケント約40日、目安）です。', ra_svc_cta: '日本発LCLの日程・見積を問い合わせる', ra_svc_more: 'LCLの詳細', ra_svc_lcl: '/#lcl',
    from: '発', to: '着', vol: '輸送量（TEU）', vol_yoy: '前年同期比', days: '輸送日数', days_yoy: '前年同期比（日数）', period: '集計期間',
    ra_links: '中央アジア向け輸送のご案内',
    tr_kick: 'TRADE', tr_h2: '日本の貿易（地域別）', tr_lead: '財務省貿易統計による月次の輸出入額です。',
    region: '地域', ex: '輸出（億円）', im: '輸入（億円）', ex_yoy: '輸出 前年比', im_yoy: '輸入 前年比', tr_chart: '輸出入総額の推移（億円）', exL: '輸出', imL: '輸入',
    nw_kick: 'NEWS', nw_h2: '物流ニュース', nw_lead: '海外の物流専門メディアの記事見出しを日本語でまとめています。本文は各メディアの記事でご確認ください。', nw_empty: '現在表示できるニュースはありません。',
    me_kick: 'SOURCES & METHOD', me_h2: 'データの出典と算出方法',
    me_cols: ['データ', '発行元', '頻度', '備考'],
    me_rows: [
      ['SCFI', '上海航運交易所', '週次（金曜発表）', '指数（ポイント）。上海港発のスポット運賃。'],
      ['CCFI', '上海航運交易所', '週次（金曜発表）', '指数（ポイント）。中国の主要港発、中国全体の輸出コンテナ運賃（契約運賃を含む）。'],
      ['WCI', 'Drewry', '週次（木曜発表）', 'USD/40ft。主要8航路の加重平均と航路別運賃。'],
      ['FBX', 'Freightos', '週次', 'USD/40ft。グローバル総合値。'],
      ['企業向けサービス価格指数（SPPI）', '日本銀行', '月次', '2020年=100、円ベース。外航・航空・港湾・道路・倉庫の価格動向。'],
      ['BDI', 'Baltic Exchange', '日次（週次で掲載）', 'ドライバルク船の用船料指数。コンテナ運賃とは別の市場です。'],
      ['欠航（ブランクセーリング）', 'Drewry Cancelled Sailings Tracker', '週次', '東西基幹航路の欠航便数。'],
      ['ヤード滞留・本船予定', 'EconDB', '週次（毎時収集）', 'AISに基づく推計値。平常範囲はEconDBが示す同時期の変動幅。'],
      ['港湾取扱量', '国土交通省 港湾調査（e-Stat）ほか各国港湾当局', '月次', '速報値を含みます。取扱量は活動量であり、混雑度ではありません。'],
      ['港湾活動指数（MJPI）', 'MTL JAPAN算出（元データ: IMF PortWatch）', '日次', '試験公開。主要5港の28日間コンテナ取扱量推計を過去3年平均と比較。'],
      ['ユーラシア鉄道', 'UTLC ERA（index1520）', '月次', 'ERAI運賃指数と国別の輸送実績。'],
      ['貿易統計', '財務省貿易統計', '月次', '金額は千円単位の公表値を億円に換算。'],
    ],
    me_notes: [
      '運賃指数・統計は各発行元のものです。MTL JAPANの独自指数は「港湾活動指数（MJPI）」のみで、その旨を明記しています。',
      '週次の指標は「11/30週」のように対象週の初日（月曜）で表示しています。発表日は指標ごとに異なり（WCIは木曜、SCFI・CCFIは金曜）、祝日などで前後することがあります。',
      'ページ上部の「ページ更新」はこのページを作成した日時で、各指標の基準日とは異なります。',
      '前回比・前年比は、掲載している数値から算出しています（発行元が公表する変化率と異なる場合があります）。',
      '最新データの取得に失敗した場合や、発行元の更新が遅れている場合は「更新遅延」と表示し、古い数値を最新値として扱いません。',
      '港湾活動指数（MJPI）は過去データとの検証を経て試験公開しています。その他の独自指数（運賃・リスク・輸送日数・定時性）は、十分なデータがそろい検証が済むまで公開しません。',
      '掲載内容は情報提供を目的としたもので、実際の運賃・所要日数は貨物や時期により異なります。',
    ],
    cta_h2: '運賃や所要日数を、貨物に合わせてご案内します', cta_p: '出発地・品名・数量（重量・寸法）・希望時期をお知らせください。日本発の中国・韓国・東南アジア向け、中央アジア向けの鉄道・LCL、FCL/LCL、航空輸送まで対応します。',
    cta1: '見積りを依頼する', cta2: 'サービス一覧',
    nav: [['/#services', 'サービス'], ['/#routes', '輸送ルート'], ['/small-lot/', '中央アジア小口輸送（混載）'], ['/#company', '会社概要'], ['/guide/', 'アカデミー']], contact: 'お問い合わせ', contactHref: '/#contact',
    logoSub: '株式会社脈日通運', logoAria: 'MTL JAPAN トップ',
    foot: '<b>株式会社脈日通運（MTL JAPAN CO., LTD.）</b><br>〒102-0073 東京都千代田区九段北1-4-4 九段下ASNビル7F<br>TEL 03-6284-4506 ／ sales_japan@mtlship.com<br>物流市況データ: <a href="https://jpn.logisight.net/" target="_blank" rel="noopener">Logisight Japan</a>',
    dest: [['/kazakhstan/', 'カザフスタン'], ['/uzbekistan/', 'ウズベキスタン'], ['/kyrgyzstan/', 'キルギス'], ['/russia/', 'ロシア'], ['/mongolia/', 'モンゴル']],
  },
  en: {
    path: '/en/intelligence/', other: '/intelligence/', home: '/en/', html: 'en', og: 'en_US',
    title: 'Logistics Market Intelligence | Ocean freight, ports, Eurasian rail and trade data | MTL JAPAN',
    desc: 'Ocean freight indices (SCFI, WCI, FBX), Bank of Japan logistics price indices, container volumes at Japan’s major ports, China–Europe rail and Japan’s trade statistics, updated every morning with sources and reference dates.',
    crumb: 'Logistics Market Intelligence', kick: 'MTL JAPAN LOGISTICS INTELLIGENCE', h1: 'Logistics Market Intelligence',
    lead: 'Public data on ocean freight, ports, Eurasian rail and trade in one place. Every figure shows its source and reference date.',
    upd: 'Page updated', updNote: 'Refreshed automatically every morning at 8:00 JST. The reference period of each indicator (week or month) is shown next to its figure.',
    toc: [['cis-weekly', 'CIS & Central Asia weekly'], ['inland', 'Japan inland costs'], ['congestion', 'Port congestion'], ['activity', 'Port activity index'], ['freight', 'Ocean freight'], ['ports', 'Ports'], ['rail', 'Eurasian rail'], ['trade', 'Trade'], ['news', 'News'], ['method', 'Sources & method']],
    prevCmp: d => `vs previous (${d})`, stale: 'Delayed', failed: 'The latest update of this data failed. Figures shown are from the previous successful update.', nodata: 'Data could not be retrieved.',
    asof: 'As of', pubd: 'Release', src: 'Source', unit: 'Unit', wk: d => `wk of ${d}`,
    in_kick: 'JAPAN INLAND COSTS', in_h2: 'How much have logistics costs in Japan risen?',
    in_lead: 'Bank of Japan Services Producer Price Index (yen basis, 2020 = 100) for trucking, rail freight, port handling and warehousing — prices actually charged between companies.',
    in_since: 'vs 2020', in_yoy: 'YoY', in_chart: 'Trend, 2020 = 100',
    in_note: 'An index of overall service prices, not individual rates or tariffs.',
    cg_kick: 'PORT CONGESTION', cg_h2: 'Port congestion (container yard dwell)',
    cg_lead: 'Laden containers dwelling in the yard, compared with the normal range for the time of year published by EconDB. The further above the range, the more crowded the yard.',
    cg_cols: ['Port', 'Week', 'Yard dwell (TEU)', 'vs normal range', 'Scheduled calls (YoY)'],
    cg_above: 'Above normal', cg_within: 'Within normal', cg_below: 'Below normal', cg_wait: 'Collecting data',
    cg_note: 'EconDB estimates based on AIS data (laden containers: imports, exports and transshipments). The normal range is the past variation for the same time of year. Scheduled calls compare the capacity (TEU) of vessels scheduled in the last 7 days with the same period a year earlier.',
    mj_kick: 'MTL JAPAN PORT INDEX', mj_h2: 'Japan port activity index (MJPI)', mj_trial: 'Trial',
    mj_lead: 'MTL JAPAN’s own index comparing estimated container volume over the last 28 days at Tokyo, Yokohama, Nagoya, Osaka and Kobe with the average for the same period of the previous three years. Above 100 means busier than usual; below 100, quieter.',
    mj_now: 'MJPI (3-year average = 100)', mj_yoy: 'YoY', mj_4w: 'vs 4 weeks earlier', mj_val: 'Validation (vs MLIT monthly volumes)',
    mj_corr: 'r =', mj_valtxt: (h, n) => `direction match ${h}% (${n} months)`, mj_chart: 'MJPI trend (3-year average = 100)', mj_pt: 'pt',
    mj_note: 'Based on IMF PortWatch (satellite AIS estimates of container ship volumes by port), aggregated and calculated by MTL JAPAN. Volume shows port activity, not congestion. As a trial index, the method and past values may be revised without notice. The reference date lags by one to two weeks, in line with PortWatch releases.',
    cis_h2: 'CIS & Central Asia weekly logistics briefing', cis_kick: 'CIS & CENTRAL ASIA WEEKLY',
    cis_lead: 'Logistics developments in Central Asia, the Russian Far East and China–Europe rail, summarised once a week with sources and dates. Figures are as published on the dates shown, not live rates.',
    cis_metric_h: 'Key figures', cis_check: 'What to check', cis_src: 'Sources', cis_asof: 'As of',
    cis_next: d => `Next update ${dfmt(d, 'en')}.`,
    pt_h2: 'This week at a glance', pt_sub: 'Automatically summarised from public data for shippers and forwarders in Japan.', pt_chk: 'What to check', pt_more: 'Details',
    pt_cg_hi: (ps, w) => `Yard dwell at ${ps} is above the top of its normal range (${w}).`,
    pt_cg_ok: w => `Yard dwell at Japan’s major ports is within the normal range (${w}).`,
    pt_cg_chk_hi: 'A busy yard is not the same as a delayed vessel. Before shipping, confirm the terminal cut-off and the vessel schedule with your carrier or forwarder.',
    pt_cg_chk_ok: 'No major congestion. Cut-offs can come earlier before year-end and long holidays, so check them in good time.',
    pt_fr: (v, c, w) => `The Drewry World Container Index (WCI) is USD ${v} per 40ft, ${c} on the previous week (${w}).`,
    pt_fr_chk_mv: 'Rates are moving. Check how long quotes are valid and when surcharges (GRI, PSS, etc.) take effect.',
    pt_fr_chk_flat: 'Little change on the previous week. For longer-term quotes, check the validity period.',
    pt_in: (y, s2, m) => `Trucking prices in Japan are ${y} year on year and ${s2} versus 2020 (Bank of Japan SPPI, ${m}).`,
    pt_in_chk_up: 'Domestic delivery between ports and factories or warehouses keeps getting more expensive. For door-to-door quotes, check when domestic trucking rates are next revised.',
    pt_in_chk_dn: 'Domestic delivery costs have levelled off. Check door-to-door quotes against the latest tariff.',
    fr_kick: 'OCEAN FREIGHT', fr_h2: 'Container freight rate trends', fr_lead: 'Weekly movements of the main freight indices. Each index covers different lanes and uses its own method, so compare direction rather than level.',
    periods: [['3m', '3M'], ['6m', '6M'], ['1y', '1Y'], ['2y', '2Y']], chartFail: 'The chart could not be displayed. See the table below for the figures.',
    wci_h3: 'Main lanes from Shanghai (WCI)', sppi_h3: 'Logistics service prices in Japan (BOJ SPPI)', sppi_note: '2020 = 100, yen basis: prices Japanese companies pay for transport and storage. Month-on-month and YoY changes are calculated from the figures shown.', cat: 'Category', mom: 'MoM', route: 'Lane', latest: 'Latest', prev: 'Previous', chg: 'Change',
    blank_h3: 'Blank sailings on East–West main lanes', blank_lead: 'Cancelled and scheduled sailings per week (Transpacific, Asia–Europe, Transatlantic).',
    week: 'Week', blanked: 'Cancelled', planned: 'Scheduled', rate: 'Share cancelled',
    po_kick: 'PORTS', po_h2: 'Container volumes at Japan’s major ports', po_lead: 'Monthly volumes (TEU) from the MLIT Port Statistics. Volume shows how busy a port is, not how congested it is.',
    port: 'Port', month: 'Month', teu: 'Volume (TEU)', yoy: 'YoY', prelim: 'Prelim.',
    asia_h3: 'Comparison with major Asian ports', asia_note: 'Coverage differs by country (Japan: total of 6 major ports; Korea and Taiwan: all ports). Where no YoY change is published, it is calculated from the same month a year earlier (marked “calc.”).',
    calc: 'calc.', jp6_chart: 'Japan, monthly volume of 6 major ports (Tokyo, Yokohama, Kawasaki, Nagoya, Osaka, Kobe)',
    cg_h3: 'Port congestion indicator (MPCI)', cg_p: 'Data collection for our EconDB-based port congestion indicator has just restarted. It will not be published until enough history is available and the method has been validated.',
    cg_ports: 'Ports tracked', cg_jobs: 'Data collected', cg_last: 'Last collected',
    ra_kick: 'EURASIAN RAIL', ra_h2: 'Eurasian rail (China ⇔ Europe)', ra_lead: 'Rate index and shipment volumes by country on the 1520 mm gauge route via Kazakhstan, Russia and Belarus — a view of the China ⇔ Europe rail market.',
    ra_svc_h3: 'Central Asia LCL from Japan (MTL JAPAN service)', ra_svc_p: 'The rate index and volumes in this section describe the China ⇔ Europe rail market; they are not the rates of our service. Our LCL to Almaty, Bishkek and Tashkent is a consolidated service from Japan via Incheon, then by truck through China (not rail) — twice a month, about 30–40 days in transit (Almaty about 30, Bishkek about 35, Tashkent about 40; approximate).', ra_svc_cta: 'Ask about LCL schedules and rates from Japan', ra_svc_more: 'LCL details', ra_svc_lcl: '/en/#lcl',
    from: 'From', to: 'To', vol: 'Volume (TEU)', vol_yoy: 'YoY', days: 'Transit days', days_yoy: 'YoY (days)', period: 'Period',
    ra_links: 'Shipping to Central Asia',
    tr_kick: 'TRADE', tr_h2: 'Japan’s trade by region', tr_lead: 'Monthly export and import values from the Ministry of Finance Trade Statistics.',
    region: 'Region', ex: 'Exports (¥100m)', im: 'Imports (¥100m)', ex_yoy: 'Exports YoY', im_yoy: 'Imports YoY', tr_chart: 'Total exports and imports (¥100m)', exL: 'Exports', imL: 'Imports',
    nw_kick: 'NEWS', nw_h2: 'Logistics news', nw_lead: 'Headlines from specialist logistics media. Read the full stories on each publisher’s site.', nw_empty: 'No news to show right now.',
    me_kick: 'SOURCES & METHOD', me_h2: 'Data sources and method',
    me_cols: ['Data', 'Publisher', 'Frequency', 'Notes'],
    me_rows: [
      ['SCFI', 'Shanghai Shipping Exchange', 'Weekly (Fridays)', 'Index points. Spot rates from the port of Shanghai.'],
      ['CCFI', 'Shanghai Shipping Exchange', 'Weekly (Fridays)', 'Index points. China’s export container market as a whole, from major Chinese ports (including contract rates).'],
      ['WCI', 'Drewry', 'Weekly (Thursdays)', 'USD per 40ft. Weighted average of 8 lanes plus lane rates.'],
      ['FBX', 'Freightos', 'Weekly', 'USD per 40ft. Global composite.'],
      ['Services Producer Price Index (SPPI)', 'Bank of Japan', 'Monthly', '2020 = 100, yen basis. Ocean, air, port, road and warehouse prices.'],
      ['BDI', 'Baltic Exchange', 'Daily (shown weekly)', 'Dry bulk charter index — a separate market from containers.'],
      ['Blank sailings', 'Drewry Cancelled Sailings Tracker', 'Weekly', 'Cancelled sailings on East–West main lanes.'],
      ['Yard dwell, scheduled calls', 'EconDB', 'Weekly (collected hourly)', 'AIS-based estimates; normal range as published by EconDB.'],
      ['Port volumes', 'MLIT Port Statistics (e-Stat) and national port authorities', 'Monthly', 'Includes preliminary figures. Volume is activity, not congestion.'],
      ['Port activity index (MJPI)', 'MTL JAPAN (source data: IMF PortWatch)', 'Daily', 'Trial. 28-day estimated container volume at 5 major ports vs the 3-year average.'],
      ['Eurasian rail', 'UTLC ERA (index1520)', 'Monthly', 'ERAI rate index and volumes by country.'],
      ['Trade', 'Ministry of Finance Trade Statistics', 'Monthly', 'Published in ¥ thousand, shown in ¥100 million.'],
    ],
    me_notes: [
      'Indices and statistics belong to their publishers. The only MTL JAPAN index on this page is the port activity index (MJPI), which is labelled as such.',
      'Weekly indicators are labelled by the first day (Monday) of the week they cover, e.g. “wk of Nov 30”. Release days differ (WCI on Thursdays, SCFI and CCFI on Fridays) and may shift around holidays.',
      '“Page updated” at the top is when this page was generated, not the reference date of each indicator.',
      'Changes vs previous period and YoY are calculated from the figures shown and may differ from changes published by the source.',
      'If an update fails or a publisher is late, the figure is marked “Delayed” and is never presented as current.',
      'The port activity index (MJPI) is published as a trial after back-testing against historical data. Our other indices (freight, risk, transit time, schedule reliability) will only be published once enough data is available and the method has been validated.',
      'For information only. Actual rates and transit times depend on the cargo and timing.',
    ],
    cta_h2: 'Get rates and transit times for your cargo', cta_p: 'Tell us the origin, commodity, quantity (weight and dimensions) and timing. We handle shipments from Japan to China, Korea and Southeast Asia, rail and LCL to Central Asia, FCL/LCL and air cargo.',
    cta1: 'Request a quote', cta2: 'Our services',
    nav: [['/en/#services', 'Services'], ['/en/#routes', 'Routes'], ['/en/#lcl', 'Central Asia LCL'], ['/en/#company', 'Company']], contact: 'Contact us', contactHref: '/en/#contact',
    logoSub: 'MTL JAPAN CO., LTD.', logoAria: 'MTL JAPAN home',
    foot: '<b>MTL JAPAN CO., LTD.</b><br>7F Kudanshita ASN Bldg., 1-4-4 Kudankita, Chiyoda-ku, Tokyo 102-0073, Japan<br>TEL +81-3-6284-4506 ／ sales_japan@mtlship.com',
    dest: [['/en/#lcl', 'Central Asia LCL'], ['/en/#routes', 'Route map']],
  },
};

// zh / ko / ru copy for this page (same figures, sources and dates as ja / en).
Object.assign(T, INTEL_T);

// ── Helpers ─────────────────────────────────────────────────────────────────
const nf = (v, d = 0) => (v === null || v === undefined || Number.isNaN(v) ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
const vfmt = v => nf(v, Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2);
const pct = v => (v === null || v === undefined || !isFinite(v) ? null : Math.round(v * 10) / 10);
const chgHtml = (v, extra = '') => {
  if (v === null) return '<span class="ch">—</span>';
  const cls = v > 0 ? 'up' : v < 0 ? 'dn' : 'fl';
  const mark = v > 0 ? '▲' : v < 0 ? '▼' : '±';
  return `<span class="ch ${cls}">${mark}${nf(Math.abs(v), 1)}%${extra}</span>`;
};
const LOC = { ja: 'ja-JP', en: 'en-US', zh: 'zh-CN', ko: 'ko-KR', ru: 'ru-RU' };
const dfmt = (s, lg) => {
  const d = new Date(s.length === 7 ? s + '-01' : s);
  if (s.length === 7) return lg === 'ja' ? `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月` : d.toLocaleDateString(LOC[lg], { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return lg === 'ja' ? `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}` : d.toLocaleDateString(LOC[lg], { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
};
const dshort = (s, lg) => { const d = new Date(s); return lg === 'ja' ? `${d.getUTCMonth() + 1}/${d.getUTCDate()}` : d.toLocaleDateString(LOC[lg], { month: 'short', day: 'numeric', timeZone: 'UTC' }); };
const ageDays = s => (GEN - new Date(s.length === 7 ? s + '-28' : s)) / 864e5;
// weekly series: stale after 14 days; monthly (YYYY-MM or 1st-of-month dates): after ~4 months
const isStale = (s, monthly) => ageDays(s) > (monthly ? 125 : 14);
const staleTag = (s, lg, monthly) => (isStale(s, monthly) ? ` <span class="stl">${T[lg].stale}</span>` : '');
const sec = name => S[name] || { ok: false, data: null };
const failBox = (name, lg) => {
  const s = sec(name);
  if (s.ok) return '';
  return `<p class="warn" role="status">${esc(s.data ? T[lg].failed : T[lg].nodata)}</p>`;
};
const last2 = arr => (arr && arr.length ? [arr[arr.length - 1], arr.length > 1 ? arr[arr.length - 2] : null] : [null, null]);
const change = (a, b) => (a && b && b[1] ? pct((a[1] - b[1]) / b[1] * 100) : null);
// English label → zh/ko/ru translation, falling back to the English text if a name is missing.
const nm = (en, lg) => (lg === 'ja' || lg === 'en' ? en : ((NAMES[lg] || {})[en] || en));
const lbl = (o, lg) => (lg === 'ja' ? o[1] : nm(o[2], lg));
// REGION / COUNTRY are [ja, en] pairs (no code), unlike the [code, ja, en] label rows.
const lbl2 = (o, lg) => (lg === 'ja' ? o[0] : nm(o[1], lg));
const idxName = (c, lg) => { const o = IDX[c]; if (!o) return c; return lg === 'ja' ? o.ja : nm(o.en, lg); };
const chipName = (c, lg) => (CHIP[c] ? (lg === 'ja' ? CHIP[c][0] : nm(CHIP[c][1], lg)) : c);

// ── Page ────────────────────────────────────────────────────────────────────
const extra = `
.crumb{font-size:13px;color:var(--mute);margin:0 0 14px}.crumb a{text-decoration:none}.crumb a:hover{text-decoration:underline}
.dhero{background:var(--soft);border-bottom:1px solid var(--line)}
.dhero h1{font-size:clamp(28px,3.8vw,44px)}
.band.t{padding:clamp(28px,3.6vw,56px) max(5vw,16px)}
.upd{display:flex;gap:8px 18px;flex-wrap:wrap;font-size:13px;color:var(--mute);margin-top:18px}.upd b{color:var(--ink)}
.toc{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}.toc a{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1px solid var(--line);border-radius:999px;text-decoration:none;font-size:14px;font-weight:500;background:var(--bg)}.toc a:hover{border-color:var(--deep);color:var(--deep)}
.facts.ix .wrap{grid-template-columns:repeat(4,minmax(0,1fr))}
.facts.ix div.f{padding:18px clamp(14px,2vw,24px);border-top:1px solid rgba(255,255,255,.12)}
.facts.ix div.f:nth-child(-n+4){border-top:0}.facts.ix div.f:nth-child(4n+1){border-left:0}
.facts.ix small{letter-spacing:.06em;margin-bottom:8px}.facts.ix b{font-size:clamp(20px,2vw,26px)}
.facts.ix .nm{display:block;font-size:12px;color:rgba(255,255,255,.6);margin-bottom:6px;line-height:1.4}
.facts .ch.up{color:#ffb27f}.facts .ch.dn{color:#8fd3dc}.facts .ch.fl{color:rgba(255,255,255,.7)}
.ch{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}.ch.up{color:var(--acc-ink)}.ch.dn{color:var(--deep)}.ch.fl{color:var(--mute)}
.stl{display:inline-block;font:700 11px/1 var(--fb);padding:3px 6px;border-radius:4px;background:#fff1e6;color:var(--acc-ink);vertical-align:middle;margin-left:4px}
.facts .stl{background:rgba(255,255,255,.14);color:#ffb27f}
.warn{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:10px;padding:12px 14px;font-size:14px;margin:16px 0 0}
.ig{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:28px;margin-top:24px;align-items:start}
.ig2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px;margin-top:32px;align-items:start}
.panel{border:1px solid var(--line);border-radius:14px;background:var(--bg);overflow:hidden}
.panel h3{font-size:16px;padding:14px 16px;border-bottom:1px solid var(--line);margin:0}
.panel table{margin:0;border-radius:0}.panel th,.panel td{padding:10px 14px;font-size:14px}
.panel .note{padding:0 16px 14px}
td.r,th.r{text-align:right;font-variant-numeric:tabular-nums}
.chart{height:340px;width:100%}.chart.s{height:260px}
.ctrl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--line)}
.ctrl .chips{padding:0;border:0}.ctrl .chip{min-height:36px;font-size:13px;padding:0 12px}
.pd{display:flex;gap:4px}.pd button{min-height:34px;padding:0 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:500 13px var(--fb);cursor:pointer}
.pd button[aria-pressed=true]{background:var(--ink);color:#fff;border-color:var(--ink)}
.cmeta{font-size:12px;color:var(--mute);padding:8px 14px 12px;margin:0}
.nofig{padding:28px 16px;color:var(--mute);font-size:14px}
.kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--line)}
.kpi div{padding:14px 16px;border-left:1px solid var(--line)}.kpi div:first-child{border-left:0}
.kpi small{display:block;font-size:12px;color:var(--mute)}.kpi b{font:800 20px/1.3 Archivo,var(--fh)}
.cg{background:var(--soft);border-radius:14px;padding:20px 22px;margin-top:28px}.cg p{margin:8px 0 0;color:var(--mute);font-size:15px}
.cg .kpi{border:1px solid var(--line);border-radius:12px;background:var(--bg);margin-top:16px}
.kpi4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border:1px solid var(--line);border-radius:14px;background:var(--bg);overflow:hidden}
.kpi4>div{padding:18px 20px;border-left:1px solid var(--line)}.kpi4>div:first-child{border-left:0}
.kpi4 small{display:block;font-size:13px;color:var(--mute);margin-bottom:6px}.kpi4 b{display:block;font:800 30px/1.1 Archivo,var(--fh)}
.kpi4 .sub{display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;font-size:13px;color:var(--mute)}
.bandbar{position:relative;height:14px;min-width:150px;background:linear-gradient(90deg,#eef0f2 0,#eef0f2 16.6%,#dff1f3 16.6%,#dff1f3 83.3%,#fde7d9 83.3%);border-radius:7px}
.bandbar i{position:absolute;top:-3px;width:4px;height:20px;border-radius:2px;background:var(--ink);transform:translateX(-2px)}
.bandbar+small{display:block;font-size:12px;margin-top:4px}
.trial{display:inline-block;vertical-align:middle;margin-left:8px;padding:3px 10px;border:1px solid var(--acc-ink);border-radius:999px;color:var(--acc-ink);font:700 13px/1.4 var(--fb);letter-spacing:.02em}
.pts{padding-top:clamp(22px,3vw,40px);padding-bottom:clamp(22px,3vw,40px)}.pts h2{font-size:clamp(22px,2.4vw,28px);margin:0}
.ptl{list-style:none;counter-reset:pt;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ptl li{counter-increment:pt;position:relative;border:1px solid var(--line);border-radius:14px;padding:18px 20px 16px 56px;background:var(--bg)}
.ptl li::before{content:counter(pt);position:absolute;left:18px;top:16px;width:26px;height:26px;border-radius:50%;background:var(--deep);color:#fff;font:800 14px/26px Archivo,var(--fh);text-align:center}
.ptl .obs{margin:0;font-weight:700;line-height:1.6}.ptl .chk{margin:10px 0 0;font-size:14px;color:var(--mute);line-height:1.7}.ptl .chk b{display:block;color:var(--acc-ink);font-size:12px;letter-spacing:.04em;margin-bottom:2px}
.ptl a{display:inline-block;margin-top:10px;font-size:14px;font-weight:700;color:var(--deep);text-decoration:none}.ptl a:hover{text-decoration:underline}
@media(max-width:980px){.ptl{grid-template-columns:minmax(0,1fr)}}
.cis{border-top:1px solid var(--line)}
.cish{display:flex;gap:10px 18px;align-items:baseline;flex-wrap:wrap}
.cish h2{font-size:clamp(22px,2.6vw,30px)}
.cisw{font:700 13px var(--fb);color:var(--mute);border:1px solid var(--line);border-radius:999px;padding:4px 12px;white-space:nowrap}
.cishl{margin:16px 0 0;font:800 clamp(17px,1.9vw,21px)/1.55 Archivo,var(--fh);letter-spacing:-.01em}
.cissum{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:8px}
.cissum li{position:relative;padding-left:22px;font-size:15px;line-height:1.75}
.cissum li::before{content:"";position:absolute;left:4px;top:.66em;width:6px;height:6px;border-radius:50%;background:var(--acc-ink)}
.cism{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--line);border-radius:14px;margin-top:24px;overflow:hidden;background:var(--bg)}
.cism>div{padding:14px 16px;border-left:1px solid var(--line);border-top:1px solid var(--line)}
.cism>div:nth-child(-n+3){border-top:0}.cism>div:nth-child(3n+1){border-left:0}
.cism small{display:block;font-size:12px;color:var(--mute);line-height:1.45;min-height:2.9em}
.cism b{display:block;font:800 21px/1.25 Archivo,var(--fh);margin-top:4px}
.cism .u{font:600 12px var(--fb);color:var(--mute);margin-left:4px}
.cism .c{display:block;font-size:12px;margin-top:3px;color:var(--mute);line-height:1.6}.cism .c a{color:var(--deep);text-decoration:none}.cism .c a:hover{text-decoration:underline}
.cislist{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:24px}
.cislist article{border:1px solid var(--line);border-radius:14px;padding:18px 20px;background:var(--bg)}
.cislist .meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--mute)}
.cislist .cat{font:700 11px var(--fb);letter-spacing:.04em;color:var(--deep);border:1px solid var(--deep);border-radius:4px;padding:2px 7px}
.cislist h3{font-size:16px;line-height:1.6;margin:10px 0 0}
.cislist p{font-size:14px;line-height:1.8;margin:10px 0 0}
.cislist .chk{font-size:13px;color:var(--mute);margin-top:12px;padding-top:10px;border-top:1px dashed var(--line)}
.cislist .chk b{color:var(--acc-ink);font-size:12px;letter-spacing:.03em;margin-right:6px}
.cislist .src{font-size:12px;color:var(--mute);line-height:1.7;margin-top:8px}
.cislist .src a{color:var(--deep);text-decoration:none;border-bottom:1px solid rgba(0,0,0,.12)}.cislist .src a:hover{text-decoration:underline}
@media(max-width:980px){.cism{grid-template-columns:repeat(2,minmax(0,1fr))}.cism>div:nth-child(n){border-top:1px solid var(--line);border-left:1px solid var(--line)}.cism>div:nth-child(-n+2){border-top:0}.cism>div:nth-child(2n+1){border-left:0}.cislist{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.cism{grid-template-columns:minmax(0,1fr)}.cism>div{border-left:0!important;border-top:1px solid var(--line)!important}.cism>div:first-child{border-top:0!important}}
.svc{border:2px solid var(--deep);background:var(--bg)}.svc h3{color:var(--deep)}
.cg-a{color:var(--acc-ink);font-weight:700}.cg-w{color:var(--deep);font-weight:700}.cg-b{color:var(--mute);font-weight:700}
.news{list-style:none;margin:24px 0 0;padding:0;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px}
.news li{border-bottom:1px solid var(--line);padding:14px 0}
.news a{text-decoration:none;font-weight:700;line-height:1.55;display:block}.news a:hover{color:var(--deep);text-decoration:underline}
.news small{display:block;color:var(--mute);font-size:13px;margin-top:4px}
.mnotes{margin:18px 0 0;padding-left:1.2em;color:var(--mute);font-size:14px}.mnotes li{margin:4px 0}
.ctab{background:var(--ink);color:#fff}.ctab .lead{color:rgba(255,255,255,.8)}
.hd .lsw{margin-right:4px}
@media(max-width:980px){.facts.ix .wrap{grid-template-columns:repeat(2,minmax(0,1fr))}.facts.ix div.f:nth-child(n){border-top:1px solid rgba(255,255,255,.12);border-left:1px solid rgba(255,255,255,.12)}.facts.ix div.f:nth-child(-n+2){border-top:0}.facts.ix div.f:nth-child(2n+1){border-left:0}.ig,.ig2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:980px){.kpi4{grid-template-columns:repeat(2,minmax(0,1fr))}.kpi4>div:nth-child(3){border-left:0}.kpi4>div:nth-child(n+3){border-top:1px solid var(--line)}}
@media(max-width:720px){.news{grid-template-columns:minmax(0,1fr)}.kpi{grid-template-columns:minmax(0,1fr)}.kpi div{border-left:0;border-top:1px solid var(--line)}.kpi div:first-child{border-top:0}.chart{height:280px}}
@media(max-width:600px){.hd .lsw{display:none}
.panel{overflow-x:auto}.panel table:not(.stk){font-size:13px;min-width:100%}
.panel table:not(.stk) thead{display:table-header-group}.panel table:not(.stk) tr{display:table-row;padding:0}
.panel table:not(.stk) td{display:table-cell;border-bottom:1px solid var(--line);padding:9px 8px;font-size:13px}
.panel table:not(.stk) th{padding:9px 8px;font-size:12px}.panel table:not(.stk) td::before{content:none}
.panel table:not(.stk) td:first-child,.panel table:not(.stk) th:first-child{padding-left:14px}
.panel table.stk td::before{width:7.5em}}
`;

for (const lg of ['ja', 'en', 'zh', 'ko', 'ru']) {
  const t = T[lg], m = META[lg];
  const url = BASE + t.path;
  const SP = sec('sppi').data || {};
  const ix = { ...(sec('indices').data || {}) };
  if (SP.OCEAN) ix.SPPI_OCEAN = { s: SP.OCEAN.s.map(([mo, v]) => [mo + '-01', v]) };
  if (SP.AIR) ix.SPPI_AIR = { s: SP.AIR.s.map(([mo, v]) => [mo + '-01', v]) };
  const isMonthly = c => c.startsWith('ERAI') || c.startsWith('SPPI');
  const wkl = d => t.wk(dshort(d, lg));
  const dlab = (c, d) => (isMonthly(c) ? dfmt(d.slice(0, 7), lg) : wkl(d));
  const genStr = lg === 'ja'
    ? GEN.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' JST'
    : GEN.toLocaleString(LOC[lg], { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) + ' JST';

  // Ticker
  const tickCell = code => {
    const o = ix[code]; if (!o || !o.s.length) return '';
    const [a, b] = last2(o.s); const monthly = isMonthly(code);
    const tag = code.startsWith('SPPI') ? (lg === 'ja' ? '日本銀行 SPPI' : nm('BOJ SPPI', lg)) : code;
    return `<div class="f"><small>${tag} · ${dlab(code, a[0])}${staleTag(a[0], lg, monthly)}</small><span class="nm">${esc(idxName(code, lg))}</span><b>${vfmt(a[1])}</b><span>${chgHtml(change(a, b))} <span>${esc(b ? (monthly ? (lg === 'ja' ? '前月比' : nm('vs previous month', lg)) : t.prevCmp(dlab(code, b[0]))) : '')}</span></span></div>`;
  };
  const jp6 = sec('ports').data?.JP_MAJOR6;
  const jp6cell = jp6 && jp6.s.length ? (() => {
    const a = jp6.s[jp6.s.length - 1];
    return `<div class="f"><small>JAPAN PORTS · ${dfmt(a[0], lg)}${staleTag(a[0], lg, true)}</small><span class="nm">${esc(lg === 'ja' ? '日本 主要6港 コンテナ取扱量' : nm('Japan, 6 major ports', lg))}</span><b>${nf(a[1])} TEU</b><span>${chgHtml(a[2])} <span>${lg === 'ja' ? '前年同月比' : nm('YoY', lg)}</span></span></div>`;
  })() : '';

  // Freight chart data
  const chartCodes = ['SCFI', 'CCFI', 'WCI', 'FBX', 'SPPI_OCEAN', 'BDI'].filter(c => ix[c]?.s?.length);
  const chartData = Object.fromEntries(chartCodes.map(c => [c, { n: idxName(c, lg), u: IDX[c].unit, s: ix[c].s }]));

  const routeRows = (list, unitNote) => list.map(r => {
    const o = ix[r[0]]; if (!o?.s?.length) return '';
    const [a, b] = last2(o.s);
    return `<tr><td data-l="${esc(t.route)}">${esc(lbl(r, lg))}</td><td class="r" data-l="${esc(t.latest)}">${vfmt(a[1])}${staleTag(a[0], lg)}</td><td class="r" data-l="${esc(t.prev)}">${b ? vfmt(b[1]) : '—'}</td><td class="r" data-l="${esc(t.chg)}">${chgHtml(change(a, b))}</td></tr>`;
  }).join('');
  const sppiRows = SPPI_ROWS.map(r => {
    const o = SP[r[0]]; if (!o?.s?.length) return '';
    const a = o.s.at(-1), b = o.s.at(-2) || null;
    const [y, mo] = a[0].split('-'); const py = o.s.find(x => x[0] === `${+y - 1}-${mo}`);
    const yoy = py && py[1] ? pct((a[1] - py[1]) / py[1] * 100) : null;
    return `<tr><td data-l="${esc(t.cat)}">${esc(lbl(r, lg))}${staleTag(a[0], lg, true)}</td><td class="r" data-l="2020=100">${nf(a[1], 1)}</td><td class="r" data-l="${esc(t.mom)}">${chgHtml(change(a, b))}</td><td class="r" data-l="${esc(t.yoy)}">${chgHtml(yoy)}</td></tr>`;
  }).join('');
  // Inland costs (SPPI)
  const inlandCards = INLAND.map(r => {
    const o = SP[r[0]]; if (!o?.s?.length) return '';
    const a = o.s.at(-1); const [y, mo] = a[0].split('-');
    const py = o.s.find(x => x[0] === `${+y - 1}-${mo}`);
    const b20 = o.s.filter(x => x[0].startsWith('2020')); const base20 = b20.length ? b20.reduce((s, x) => s + x[1], 0) / b20.length : null;
    const yoy = py ? pct((a[1] - py[1]) / py[1] * 100) : null;
    const since = base20 ? pct((a[1] - base20) / base20 * 100) : null;
    return `<div><small>${esc(lbl(r, lg))} · ${dfmt(a[0], lg)}${staleTag(a[0], lg, true)}</small><b>${since === null ? '—' : (since > 0 ? '+' : '') + nf(since, 1) + '%'}</b><span class="sub"><span>${t.in_since}</span><span>${t.in_yoy} ${chgHtml(yoy)}</span><span>${nf(a[1], 1)}</span></span></div>`;
  }).join('');
  const inlandChart = Object.fromEntries(INLAND.filter(r => SP[r[0]]?.s?.length).map(r => [lbl(r, lg), SP[r[0]].s.map(([m, v]) => [m + '-01', v])]));
  // Yard congestion (EconDB)
  const Y = sec('yard').data || {};
  const yardRows = YARD.map(p => {
    const o = Y[p[0]]; const w = o?.weeks?.at(-1);
    const name = esc(lbl(p, lg));
    if (!w) return `<tr><td data-l="${esc(t.cg_cols[0])}">${name}</td><td colspan="4" class="note" data-l="">${t.cg_wait}</td></tr>`;
    const [d, tot, mn, mx] = w;
    const pos = mx > mn ? (tot - mn) / (mx - mn) : null; // 0 = bottom of normal range, 1 = top
    const cls = pos === null ? '' : pos > 1 ? 'cg-a' : pos < 0 ? 'cg-b' : 'cg-w';
    const lab = pos === null ? '—' : pos > 1 ? t.cg_above : pos < 0 ? t.cg_below : t.cg_within;
    // bar: 0..1 of the normal range drawn at 16.6%..83.3% of the bar width
    const x = pos === null ? null : Math.max(0, Math.min(100, 16.6 + pos * 66.7));
    const br = o.berth_ratio;
    const brTxt = br === null || br === undefined ? '—' : br > 3 ? '>+200%' : chgHtml(pct((br - 1) * 100));
    return `<tr><td data-l="${esc(t.cg_cols[0])}"><b>${name}</b></td><td data-l="${esc(t.cg_cols[1])}">${wkl(d)}${staleTag(d, lg)}</td>` +
      `<td class="r" data-l="${esc(t.cg_cols[2])}">${nf(tot)}<br><small class="note">${lg === 'ja' ? '平常' : nm('normal', lg)} ${nf(mn)}–${nf(mx)}</small></td>` +
      `<td data-l="${esc(t.cg_cols[3])}">${x === null ? '—' : `<div class="bandbar" role="img" aria-label="${esc(lab)}"><i style="left:${x.toFixed(1)}%"></i></div><small class="${cls}">${esc(lab)}</small>`}</td>` +
      `<td class="r" data-l="${esc(t.cg_cols[4])}">${brTxt}</td></tr>`;
  }).join('');
  // MJPI (own index, trial)
  const MJ = sec('mjpi').data;
  const mjCards = MJ?.last ? (() => {
    const [d, v, y] = MJ.last; const st = staleTag(d, lg);
    const diff = MJ.d28 ? Math.round((v - MJ.d28[1]) * 10) / 10 : null;
    const val = MJ.val;
    const diffTxt = diff === null ? '—' : (diff > 0 ? '+' : diff < 0 ? '−' : '±') + nf(Math.abs(diff), 1);
    return `<div><small>${esc(t.mj_now)} · ${dfmt(d, lg)}${st}</small><b>${nf(v, 1)}</b></div>` +
      `<div><small>${esc(t.mj_yoy)}</small><b>${y === null ? '—' : (y > 0 ? '+' : y < 0 ? '−' : '±') + nf(Math.abs(y), 1) + '%'}</b></div>` +
      `<div><small>${esc(t.mj_4w)}</small><b>${diffTxt}${diff === null ? '' : ` <small style="display:inline;font:500 13px var(--fb)">${t.mj_pt}</small>`}</b></div>` +
      `<div><small>${esc(t.mj_val)}</small><b>${val && val.r_level !== null ? `<small style="display:inline;font:500 13px var(--fb)">${esc(t.mj_corr)}</small> ${nf(val.r_level, 2)}` : '—'}</b>` +
      `<span class="sub"><span>${val && val.hit !== null ? esc(t.mj_valtxt(nf(val.hit * 100, 0), val.n)) : ''}</span></span></div>`;
  })() : '';
  const mjChart = MJ?.s?.length ? MJ.s.map(r => [r[0], r[1]]) : null;
  const routeDate = codes => { const ds = codes.map(c => ix[c[0]]?.s?.at(-1)?.[0]).filter(Boolean).sort(); return ds.length ? wkl(ds.at(-1)) + (lg === 'ja' ? '・木曜発表' : nm(', released Thursday', lg)) : '—'; };

  // This week's key points (rule-based, from the data on this page)
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + nf(Math.abs(v), 1) + '%';
  const points = [];
  {
    const jp = YARD.filter(p => p[0].startsWith('JP '));
    const wks = jp.map(p => Y[p[0]]?.weeks?.at(-1)).filter(Boolean);
    if (wks.length) {
      const w = wks.map(x => x[0]).sort().at(-1);
      const hi = jp.filter(p => { const x = Y[p[0]]?.weeks?.at(-1); return x && x[0] === w && x[3] > x[2] && x[1] > x[3]; });
      const names = hi.map(p => lbl(p, lg)).join(lg === 'ja' ? '・' : lg === 'zh' ? '、' : ', ');
      points.push({ id: 'congestion', obs: hi.length ? t.pt_cg_hi(names, wkl(w)) : t.pt_cg_ok(wkl(w)), chk: hi.length ? t.pt_cg_chk_hi : t.pt_cg_chk_ok, stale: isStale(w) });
    }
    const wci = ix.WCI?.s;
    if (wci?.length > 1) {
      const [a, b] = last2(wci); const c = change(a, b);
      if (c !== null) points.push({ id: 'freight', obs: t.pt_fr(nf(a[1]), sgn(c), wkl(a[0]) + (lg === 'ja' ? '・木曜発表' : nm(', released Thursday', lg))), chk: Math.abs(c) >= 3 ? t.pt_fr_chk_mv : t.pt_fr_chk_flat, stale: isStale(a[0]) });
    }
    const rd = SP.ROAD?.s;
    if (rd?.length) {
      const a = rd.at(-1); const [y, mo] = a[0].split('-');
      const py = rd.find(x => x[0] === `${+y - 1}-${mo}`);
      const b20 = rd.filter(x => x[0].startsWith('2020')); const base20 = b20.length ? b20.reduce((q, x) => q + x[1], 0) / b20.length : null;
      const yoy = py ? pct((a[1] - py[1]) / py[1] * 100) : null; const since = base20 ? pct((a[1] - base20) / base20 * 100) : null;
      if (yoy !== null && since !== null) points.push({ id: 'inland', obs: t.pt_in(sgn(yoy), sgn(since), dfmt(a[0], lg)), chk: yoy > 0 ? t.pt_in_chk_up : t.pt_in_chk_dn, stale: isStale(a[0], true) });
    }
  }

  // CIS / Central Asia weekly briefing (curated in src/cis-weekly.json, rendered at build time)
  const cisHtml = CIS ? (() => {
    const cl = CIS.headline[lg] ? lg : 'en';   // the curated briefing is written in ja and en only
    const cisd = s => dfmt(s, lg);
    const a = new Date(CIS.week.start), b = new Date(CIS.week.end);
    const period = lg === 'ja'
      ? `${a.getUTCFullYear()}年${a.getUTCMonth() + 1}月${a.getUTCDate()}日〜${b.getUTCMonth() + 1}月${b.getUTCDate()}日`
      : `${a.toLocaleDateString(LOC[lg], { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${b.toLocaleDateString(LOC[lg], { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;
    const metrics = CIS.metrics.map(m => `<div><small>${esc(m.label[cl])}</small><b>${esc(m.value)}<span class="u">${esc(m.unit)}</span></b><span class="c">${esc(m.change[cl])} · ${esc(t.cis_asof)} ${cisd(m.asof)}<br><a href="${esc(m.src.url)}" target="_blank" rel="noopener nofollow">${esc(m.src.name)}</a></span></div>`).join('');
    const items = CIS.items.map(it => `<article>
<div class="meta"><span class="cat">${esc(it.cat[cl])}</span><span>${cisd(it.date)}</span></div>
<h3>${esc(it.title[cl])}</h3>
<p>${esc(it.body[cl])}</p>
<p class="chk"><b>${esc(t.cis_check)}</b>${esc(it.check[cl])}</p>
<p class="src">${esc(t.cis_src)}: ${it.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.name)}</a> ${cisd(s.date)}`).join(' / ')}</p>
</article>`).join('');
    return `<section class="band t cis" id="cis-weekly" aria-labelledby="cisH"><div class="wrap">
<p class="kick">${esc(t.cis_kick)}</p>
<div class="cish"><h2 id="cisH">${esc(t.cis_h2)}</h2><span class="cisw">${esc(period)}</span></div>
<p class="lead" style="margin-top:10px">${esc(t.cis_lead)}</p>
<p class="cishl">${esc(CIS.headline[cl])}</p>
<ul class="cissum">${CIS.summary[cl].map(s => `<li>${esc(s)}</li>`).join('')}</ul>
<div class="cism" aria-label="${esc(t.cis_metric_h)}">${metrics}</div>
<div class="cislist">${items}</div>
<p class="note" style="margin-top:20px">${esc(CIS.note[cl])} ${esc(t.cis_next(CIS.next_update))}</p>
${cl !== lg ? `<p class="note">${esc(t.cisLangNote)}</p>` : ''}
</div></section>`;
  })() : '';

  const pointsHtml = points.length ? `<section class="band t pts" aria-labelledby="ptH"><div class="wrap">
<h2 id="ptH">${esc(t.pt_h2)}</h2><p class="note" style="margin:6px 0 0">${esc(t.pt_sub)}</p>
<ol class="ptl">${points.map(p => `<li><p class="obs">${esc(p.obs)}${p.stale ? ` <span class="stl">${t.stale}</span>` : ''}</p><p class="chk"><b>${esc(t.pt_chk)}</b>${esc(p.chk)}</p><a href="#${p.id}">${esc(t.pt_more)} →</a></li>`).join('')}</ol>
</div></section>` : '';

  // Blank sailings
  const blank = (sec('blank').data || []).slice(-8).reverse();
  const blankRows = blank.map(r => `<tr><td data-l="${esc(t.week)}">${dfmt(r[0], lg)}</td><td class="r" data-l="${esc(t.blanked)}">${nf(r[2])}</td><td class="r" data-l="${esc(t.planned)}">${r[3] ? nf(r[3]) : '—'}</td><td class="r" data-l="${esc(t.rate)}">${nf(r[1], 1)}%</td></tr>`).join('');

  // Ports
  const P = sec('ports').data || {};
  const portRows = PORTS.map(p => {
    const o = P[p[0]]; if (!o?.s?.length) return '';
    const a = o.s.at(-1);
    return `<tr><td data-l="${esc(t.port)}">${esc(lbl(p, lg))}</td><td data-l="${esc(t.month)}">${dfmt(a[0], lg)}${a[3] ? ` <small class="note">(${t.prelim})</small>` : ''}${staleTag(a[0], lg, true)}</td><td class="r" data-l="${esc(t.teu)}">${nf(a[1])}</td><td class="r" data-l="${esc(t.yoy)}">${chgHtml(a[2])}</td></tr>`;
  }).join('');
  const yoyOf = (o, a) => {
    if (a[2] !== null && a[2] !== undefined) return [a[2], false];
    const [y, mo] = a[0].split('-'); const prevKey = `${+y - 1}-${mo}`;
    const p = o.s.find(x => x[0] === prevKey);
    return p && p[1] ? [pct((a[1] - p[1]) / p[1] * 100), true] : [null, false];
  };
  const asiaRows = ASIA.map(p => {
    const o = P[p[0]]; if (!o?.s?.length) return '';
    const a = o.s.at(-1); const [y, calc] = yoyOf(o, a);
    return `<tr><td data-l="${esc(t.port)}">${esc(lbl(p, lg))}</td><td data-l="${esc(t.month)}">${dfmt(a[0], lg)}${staleTag(a[0], lg, true)}</td><td class="r" data-l="${esc(t.teu)}">${nf(a[1])}</td><td class="r" data-l="${esc(t.yoy)}">${chgHtml(y, calc ? ` <small>(${t.calc})</small>` : '')}</td></tr>`;
  }).join('');
  const jp6Chart = jp6 ? { s: jp6.s.map(x => [x[0], x[1]]), yoy: jp6.s.map(x => x[2]) } : null;
  const SRCNAME = s => {
    if (/해양수산부|수출입컨테이너/.test(s)) return lbl(['', '韓国 海洋水産部（輸出入コンテナ処理実績）', 'Korea Ministry of Oceans and Fisheries (container throughput)'], lg);
    if (/臺灣港務|Taiwan International Ports/.test(s)) return lbl(['', '台湾港務公司', 'Taiwan International Ports Corporation'], lg);
    if (/Hong Kong Maritime/.test(s)) return lbl(['', '香港海事及港口局', 'Hong Kong Maritime and Port Board'], lg);
    if (/国土交通省/.test(s)) return lbl(['', '国土交通省 港湾統計', 'MLIT Port Statistics, Japan'], lg);
    return s;
  };
  const portSrc = [...new Set(Object.values(P).map(o => o.source).filter(Boolean).map(SRCNAME))];

  // Congestion status
  const cg = sec('congestion').data;
  const cgBox = `<div class="cg"><h3>${esc(t.cg_h3)}</h3><p>${esc(t.cg_p)}</p>${cg ? `<div class="kpi"><div><small>${t.cg_ports}</small><b>${nf(cg.ports)}</b></div><div><small>${t.cg_jobs}</small><b>${nf(cg.done)} / ${nf(cg.total)}</b></div><div><small>${t.cg_last}</small><b>${cg.last_finished ? dfmt(cg.last_finished.slice(0, 10), lg) : '—'}</b></div></div>` : ''}</div>`;

  // Rail
  const rail = sec('rail').data;
  const cn = c => (COUNTRY[c] ? lbl2(COUNTRY[c], lg) : nm(c, lg));
  const periodLabel = p => {
    if (!p) return '—';
    const [a, b] = p.split('-');
    const f = s => dfmt(`${s.slice(0, 4)}-${s.slice(4, 6)}`, lg);
    return b ? `${f(a)} – ${f(b)}` : f(a);
  };
  const railRows = (rail?.routes || []).slice(0, 10).map(r => `<tr><td data-l="${esc(t.from)}">${esc(cn(r.from))}</td><td data-l="${esc(t.to)}">${esc(cn(r.to))}</td><td class="r" data-l="${esc(t.vol)}">${nf(r.teu)}</td><td class="r" data-l="${esc(t.vol_yoy)}">${chgHtml(r.teu_yoy)}</td><td class="r" data-l="${esc(t.days)}">${r.days === null ? '—' : nf(r.days, 1)}</td></tr>`).join('');
  const eraiKpi = ['ERAI', 'ERAI_TRANSIT_DAYS'].map(c => {
    const o = ix[c]; if (!o?.s?.length) return '';
    const [a, b] = last2(o.s);
    return `<div><small>${esc(idxName(c, lg))} · ${dfmt(a[0].slice(0, 7), lg)}${staleTag(a[0], lg, true)}</small><b>${c === 'ERAI' ? vfmt(a[1]) + ' <small style="display:inline;font:500 12px var(--fb)">USD/40ft</small>' : nf(a[1], 1) + (lg === 'ja' ? ' 日' : nm(' days', lg))}</b>${c === 'ERAI' ? chgHtml(change(a, b)) : ''}</div>`;
  }).join('');

  // Trade
  const TR = sec('trade').data?.countries || {};
  const latestTrade = Object.values(TR).flatMap(o => o.s.map(x => x[0])).sort().at(-1);
  const tradeRows = Object.keys(REGION).filter(k => TR[k]).map(k => {
    const a = TR[k].s.find(x => x[0] === latestTrade); if (!a) return '';
    const name = lbl2(REGION[k], lg);
    return `<tr${k === 'Grand Total' ? ' style="font-weight:700"' : ''}><td data-l="${esc(t.region)}">${esc(name)}</td><td class="r" data-l="${esc(t.ex)}">${nf(a[1])}</td><td class="r" data-l="${esc(t.ex_yoy)}">${chgHtml(a[3])}</td><td class="r" data-l="${esc(t.im)}">${nf(a[2])}</td><td class="r" data-l="${esc(t.im_yoy)}">${chgHtml(a[4])}</td></tr>`;
  }).join('');
  const tradeChart = TR['Grand Total'] ? TR['Grand Total'].s.map(x => [x[0], x[1], x[2]]) : null;

  // News
  const news = (sec('news').data || {})[lg] || (sec('news').data || {}).en || [];
  const newsList = news.length ? `<ul class="news">${news.slice(0, 10).map(n => `<li><a href="${esc(n.u)}" target="_blank" rel="noopener nofollow">${esc(n.t)}</a><small>${esc(n.s)} · ${dfmt(n.d.slice(0, 10), lg)}</small></li>`).join('')}</ul>` : `<p class="note">${esc(t.nw_empty)}</p>`;

  const srcLine = codes => [...new Set(codes.map(c => IDX[c] && `<a href="${esc(IDX[c].url)}" target="_blank" rel="noopener">${esc(IDX[c].pub)}</a>`).filter(Boolean))].join('、');

  const HREL = { ja: 'ja', en: 'en', zh: 'zh-Hans', ko: 'ko', ru: 'ru' };
  const INTLANGS = ['ja', 'en', 'zh', 'ko', 'ru'];
  const alt = INTLANGS.map(l => `<link rel="alternate" hreflang="${HREL[l]}" href="${BASE}${T[l].path}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${BASE}${T.en.path}">`;
  const lswHtml = `<nav class="lsw" aria-label="Language">${INTLANGS.map(l => `<a href="${T[l].path}" hreflang="${HREL[l]}" lang="${HREL[l]}"${l === lg ? ' aria-current="page"' : ''}>${T[l].name || { ja: '日本語', en: 'English', zh: '中文', ko: '한국어', ru: 'Русский' }[l]}</a>`).join('')}</nav>`;
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'MTL JAPAN', item: BASE + t.home },
      { '@type': 'ListItem', position: 2, name: t.crumb, item: url }] },
    { '@context': 'https://schema.org', '@type': 'WebPage', name: t.h1, description: t.desc, url, inLanguage: m.html, dateModified: DATA.generated_at,
      publisher: { '@type': 'Organization', name: 'MTL JAPAN CO., LTD.', url: BASE + '/', logo: BASE + '/logo.png' } },
  ];

  const html = `<!DOCTYPE html>
<html lang="${m.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:locale" content="${t.og}">
<meta property="og:image" content="https://images.unsplash.com/photo-1724597500306-a4cbb7d1324e?w=1200&h=630&q=70&auto=format&fit=crop">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(o => `<script type="application/ld+json">${ld(o)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${m.fonts}&family=Archivo:wght@600;800&display=swap" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-5CF86XEKJY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-5CF86XEKJY');</script>
<style>
:root{--fb:${m.fb};--fh:${m.fh}}
${css}
${extra}
</style>
</head>
<body>
<header><div class="hd">
<a class="logo" href="${t.home}" aria-label="${esc(t.logoAria)}"><img src="/logo.png" alt="MTL" width="124" height="35"><span><b>MTL JAPAN</b><small>${esc(t.logoSub)}</small></span></a>
<nav class="mn" aria-label="${lg === 'ja' ? 'メイン' : nm('Main', lg)}">${t.nav.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join('')}</nav>
${lswHtml}
<a class="btn pri" href="${t.contactHref}">${esc(t.contact)}</a>
</div></header>
<main>
<section class="band t dhero"><div class="wrap">
<p class="crumb"><a href="${t.home}">MTL JAPAN</a> ／ ${esc(t.crumb)}</p>
<p class="kick">${esc(t.kick)}</p>
<h1>${esc(t.h1)}</h1>
<p class="lead">${esc(t.lead)}</p>
<p class="upd"><span>${esc(t.upd)}: <b>${esc(genStr)}</b></span><span>${esc(t.updNote)}</span></p>
<nav class="toc" aria-label="${lg === 'ja' ? 'ページ内目次' : nm('On this page', lg)}">${t.toc.map(([id, n]) => `<a href="#${id}">${esc(n)}</a>`).join('')}</nav>
</div></section>

${cisHtml}

${pointsHtml}

<section class="facts ix" aria-label="${lg === 'ja' ? '主要指標' : nm('Key indicators', lg)}"><div class="wrap">${['SPPI_OCEAN', 'SPPI_AIR'].map(tickCell).join('')}${jp6cell}${['SCFI', 'CCFI', 'WCI', 'FBX', 'ERAI'].map(tickCell).join('')}</div></section>

<section class="band t" id="inland"><div class="wrap">
<p class="kick">${t.in_kick}</p>
<h2>${esc(t.in_h2)}</h2>
<p class="lead">${esc(t.in_lead)}</p>
${failBox('sppi', lg)}
<div class="kpi4" style="margin-top:24px">${inlandCards}</div>
<div class="panel" style="margin-top:20px"><h3>${esc(t.in_chart)}</h3><div class="chart s" id="inChart" role="img" aria-label="${esc(t.in_chart)}"><p class="nofig">${esc(t.chartFail)}</p></div>
<p class="note">${esc(t.in_note)} ${t.src}: ${lg === 'ja' ? '日本銀行「企業向けサービス価格指数」' : nm('Bank of Japan, Services Producer Price Index', lg)}</p></div>
</div></section>

<section class="band t" id="congestion" style="background:var(--soft)"><div class="wrap">
<p class="kick">${t.cg_kick}</p>
<h2>${esc(t.cg_h2)}</h2>
<p class="lead">${esc(t.cg_lead)}</p>
${failBox('yard', lg)}
<div class="panel" style="margin-top:24px"><table><thead><tr>${t.cg_cols.map((c, i) => `<th${i === 2 || i === 4 ? ' class="r"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${yardRows}</tbody></table>
<p class="note">${esc(t.cg_note)} ${t.src}: <a href="https://www.econdb.com/maritime/" target="_blank" rel="noopener">EconDB</a></p></div>
</div></section>

<section class="band t" id="activity"><div class="wrap">
<p class="kick">${t.mj_kick}</p>
<h2>${esc(t.mj_h2)} <span class="trial">${esc(t.mj_trial)}</span></h2>
<p class="lead">${esc(t.mj_lead)}</p>
${failBox('mjpi', lg)}
${mjCards ? `<div class="kpi4" style="margin-top:24px">${mjCards}</div>
<div class="panel" style="margin-top:20px"><h3>${esc(t.mj_chart)}</h3><div class="chart s" id="mjChart" role="img" aria-label="${esc(t.mj_chart)}"><p class="nofig">${esc(t.chartFail)}</p></div>
<p class="note">${esc(t.mj_note)} ${t.src}: <a href="https://portwatch.imf.org/" target="_blank" rel="noopener">IMF PortWatch</a>${lg === 'ja' ? '（MTL JAPAN算出）' : nm(' (calculated by MTL JAPAN)', lg)}</p></div>` : ''}
</div></section>

<section class="band t" id="freight" style="background:var(--soft)"><div class="wrap">
<p class="kick">${t.fr_kick}</p>
<h2>${esc(t.fr_h2)}</h2>
<p class="lead">${esc(t.fr_lead)}</p>
${failBox('indices', lg)}
<div class="ig">
<div class="panel">
<div class="ctrl"><div class="chips" role="group" aria-label="${lg === 'ja' ? '指数' : nm('Index', lg)}" id="fxChips">${chartCodes.map((c, i) => `<button type="button" class="chip" data-c="${c}" aria-pressed="${i === 0}">${chipName(c, lg)}</button>`).join('')}</div>
<div class="pd" role="group" aria-label="${lg === 'ja' ? '期間' : nm('Period', lg)}" id="fxPd">${t.periods.map(([k, n]) => `<button type="button" data-p="${k}" aria-pressed="${k === '1y'}">${n}</button>`).join('')}</div></div>
<div class="chart" id="fxChart" role="img" aria-label="${esc(t.fr_h2)}"><p class="nofig">${esc(t.chartFail)}</p></div>
<p class="cmeta" id="fxMeta"></p>
</div>
<div>
<div class="panel"><h3>${esc(t.wci_h3)} <small class="note" style="font-weight:500">USD/40ft · ${routeDate(WCI_ROUTES)}</small></h3>
<table><thead><tr><th>${t.route}</th><th class="r">${t.latest}</th><th class="r">${t.prev}</th><th class="r">${t.chg}</th></tr></thead><tbody>${routeRows(WCI_ROUTES)}</tbody></table></div>
<div class="panel" style="margin-top:20px"><h3>${esc(t.sppi_h3)} <small class="note" style="font-weight:500">${SP.OCEAN?.s?.length ? dfmt(SP.OCEAN.s.at(-1)[0], lg) : ''}</small></h3>
${failBox('sppi', lg)}
<table><thead><tr><th>${t.cat}</th><th class="r">2020=100</th><th class="r">${t.mom}</th><th class="r">${t.yoy}</th></tr></thead><tbody>${sppiRows}</tbody></table>
<p class="note">${esc(t.sppi_note)}<br>${t.src}: ${lg === 'ja' ? '日本銀行「企業向けサービス価格指数」' : nm('Bank of Japan, Services Producer Price Index', lg)}</p></div>
</div>
</div>
<div class="ig2">
<div class="panel"><h3>${esc(t.blank_h3)}</h3>
${failBox('blank', lg)}
<p class="note" style="padding:12px 16px 0;margin:0">${esc(t.blank_lead)}</p>
<table><thead><tr><th>${t.week}</th><th class="r">${t.blanked}</th><th class="r">${t.planned}</th><th class="r">${t.rate}</th></tr></thead><tbody>${blankRows}</tbody></table>
<p class="note">${t.src}: Drewry Cancelled Sailings Tracker</p></div>
<div class="panel"><h3>${lg === 'ja' ? '指数一覧' : nm('Index overview', lg)}</h3>
<table><thead><tr><th>${lg === 'ja' ? '指数' : nm('Index', lg)}</th><th>${t.unit}</th><th class="r">${t.asof}</th><th>${t.pubd}</th></tr></thead><tbody>
${['SCFI', 'CCFI', 'WCI', 'FBX', 'SPPI_OCEAN', 'BDI'].filter(c => ix[c]?.s?.length).map(c => `<tr><td data-l="${lg === 'ja' ? '指数' : nm('Index', lg)}"><b>${chipName(c, lg)}</b> ${esc(idxName(c, lg))}</td><td data-l="${t.unit}">${IDX[c].unit}</td><td class="r" data-l="${t.asof}">${dlab(c, ix[c].s.at(-1)[0])}${staleTag(ix[c].s.at(-1)[0], lg, isMonthly(c))}</td><td data-l="${t.pubd}">${esc(IDX[c].when ? IDX[c].when[lg === 'ja' ? 0 : 1] : (lg === 'ja' ? '月次' : 'Monthly'))}</td></tr>`).join('')}
</tbody></table>
<p class="note">${t.src}: ${srcLine(['SCFI', 'WCI', 'FBX', 'SPPI_OCEAN', 'BDI'])}</p></div>
</div>
</div></section>

<section class="band t" id="ports"><div class="wrap">
<p class="kick">${t.po_kick}</p>
<h2>${esc(t.po_h2)}</h2>
<p class="lead">${esc(t.po_lead)}</p>
${failBox('ports', lg)}
<div class="ig">
<div class="panel"><h3>${esc(t.jp6_chart)}</h3><div class="chart s" id="jpChart" role="img" aria-label="${esc(t.jp6_chart)}"><p class="nofig">${esc(t.chartFail)}</p></div></div>
<div class="panel"><table><thead><tr><th>${t.port}</th><th>${t.month}</th><th class="r">${t.teu}</th><th class="r">${t.yoy}</th></tr></thead><tbody>${portRows}</tbody></table></div>
</div>
<div class="panel" style="margin-top:28px"><h3>${esc(t.asia_h3)}</h3>
<table><thead><tr><th>${t.port}</th><th>${t.month}</th><th class="r">${t.teu}</th><th class="r">${t.yoy}</th></tr></thead><tbody>${asiaRows}</tbody></table>
<p class="note">${esc(t.asia_note)}<br>${t.src}: ${esc(portSrc.join(' / '))}</p></div>
${cgBox}
</div></section>

<section class="band t" id="rail" style="background:var(--soft)"><div class="wrap">
<p class="kick">${t.ra_kick}</p>
<h2>${esc(t.ra_h2)}</h2>
<p class="lead">${esc(t.ra_lead)}</p>
${failBox('rail', lg)}
<div class="ig">
<div class="panel"><h3>${esc(lg === 'ja' ? '国別の輸送実績' : nm('Volumes by country', lg))} <small class="note" style="font-weight:500">${t.period}: ${periodLabel(rail?.period)}</small></h3>
<table><thead><tr><th>${t.from}</th><th>${t.to}</th><th class="r">${t.vol}</th><th class="r">${t.vol_yoy}</th><th class="r">${t.days}</th></tr></thead><tbody>${railRows}</tbody></table>
<p class="note">${t.src}: <a href="https://index1520.com/en/" target="_blank" rel="noopener">UTLC ERA (index1520)</a></p></div>
<div>
<div class="panel"><h3>ERAI</h3><div class="kpi" style="grid-template-columns:repeat(2,minmax(0,1fr));border-top:0">${eraiKpi}</div>
<p class="note">${t.src}: <a href="https://index1520.com/en/index/quotes/" target="_blank" rel="noopener">UTLC ERA (index1520)</a></p></div>
<div class="cg svc" style="margin-top:20px"><h3>${esc(t.ra_svc_h3)}</h3><p>${esc(t.ra_svc_p)}</p>
<div class="ctas" style="margin-top:16px"><a class="btn pri" href="${t.contactHref}">${esc(t.ra_svc_cta)}</a><a class="btn sec" href="${t.ra_svc_lcl}">${esc(t.ra_svc_more)}</a></div>
<p class="note" style="margin-top:14px">${esc(t.ra_links)}: ${t.dest.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join(lg === 'ja' ? '・' : ' · ')}</p></div>
</div>
</div>
</div></section>

<section class="band t" id="trade"><div class="wrap">
<p class="kick">${t.tr_kick}</p>
<h2>${esc(t.tr_h2)}</h2>
<p class="lead">${esc(t.tr_lead)}</p>
${failBox('trade', lg)}
<div class="ig">
<div class="panel"><h3>${latestTrade ? dfmt(latestTrade, lg) : '—'}${latestTrade ? staleTag(latestTrade, lg, true) : ''}</h3>
<table><thead><tr><th>${t.region}</th><th class="r">${t.ex}</th><th class="r">${t.ex_yoy}</th><th class="r">${t.im}</th><th class="r">${t.im_yoy}</th></tr></thead><tbody>${tradeRows}</tbody></table>
<p class="note">${t.src}: ${lg === 'ja' ? '財務省貿易統計' : nm('Ministry of Finance, Trade Statistics of Japan', lg)}</p></div>
<div class="panel"><h3>${esc(t.tr_chart)}</h3><div class="chart s" id="trChart" role="img" aria-label="${esc(t.tr_chart)}"><p class="nofig">${esc(t.chartFail)}</p></div></div>
</div>
</div></section>

<section class="band t" id="news" style="background:var(--soft)"><div class="wrap">
<p class="kick">${t.nw_kick}</p>
<h2>${esc(t.nw_h2)}</h2>
<p class="lead">${esc(t.nw_lead)}</p>
${failBox('news', lg)}
${newsList}
</div></section>

<section class="band t" id="method"><div class="wrap">
<p class="kick">${t.me_kick}</p>
<h2>${esc(t.me_h2)}</h2>
<div class="panel" style="margin-top:24px"><table class="stk"><thead><tr>${t.me_cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
${t.me_rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(t.me_cols[i])}">${esc(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
<ul class="mnotes">${t.me_notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
</div></section>

<section class="band ctab"><div class="wrap">
${lg === 'ja' ? ctabIn(`<h2>${esc(t.cta_h2)}</h2>
<p class="lead">${esc(t.cta_p)}</p>
<div class="ctas"><a class="btn pri" href="${t.contactHref}">${esc(t.cta1)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="${t.home}#services">${esc(t.cta2)}</a></div>`) : `<h2>${esc(t.cta_h2)}</h2>
<p class="lead">${esc(t.cta_p)}</p>
<div class="ctas"><a class="btn pri" href="${t.contactHref}">${esc(t.cta1)}</a><a class="btn sec" style="color:#fff;border-color:rgba(255,255,255,.8)" href="${t.home}#services">${esc(t.cta2)}</a></div>`}
</div></section>
</main>
<footer class="band"><div class="wrap">
<div>${t.foot}</div>
<div>${`<nav class="lsw" aria-label="Language">${INTLANGS.map(l => `<a href="${T[l].path}" hreflang="${HREL[l]}" lang="${HREL[l]}"${l === lg ? ' aria-current="page"' : ''}>${{ ja: '日本語', en: 'English', zh: '中文', ko: '한국어', ru: 'Русский' }[l]}</a>`).join('')}</nav>`}© MTL JAPAN CO., LTD.</div>
</div></footer>
<script type="application/json" id="intelData">${JSON.stringify({ lg, fx: chartData, jp: jp6Chart, tr: tradeChart, inl: inlandChart, mj: mjChart, l: { exL: t.exL, imL: t.imL, yoy: t.yoy, teu: 'TEU' } }).replace(/</g, '\\u003c')}</script>
<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js" defer></script>
<script defer src="/intelligence/charts.js"></script>
</body>
</html>
`;
  const dir = path.join(OUT_DIR, t.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(t.path, (Buffer.byteLength(html) / 1024).toFixed(1) + 'KB');
}
fs.mkdirSync(path.join(OUT_DIR, 'intelligence'), { recursive: true });
fs.copyFileSync(path.join(here, 'intel-charts.js'), path.join(OUT_DIR, 'intelligence', 'charts.js'));
}

await import('./post-mmenu.mjs');
await import('./post-mcta.mjs');
