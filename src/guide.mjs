// Japanese practical guides (/guide/...): search entry points that lead to MTL JAPAN's own routes.
// No freight rates and no transit days are published here on purpose (rates are quoted per shipment;
// China rail transit times vary too much to print).

const C = { ink: '#10232a', mute: '#4d6268', bord: '#cdd2d7', acc: '#f26b1d', deep: '#0b6b7a', soft: '#f4f5f6', deep2: '#e8f4f5' };

const arrowDefs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.mute}"/></marker></defs>`;
const box = (x, y, w, h, fill = 'none', stroke = C.bord, sw = 1.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 13}" font-weight="${o.fw || 400}" fill="${o.c || C.ink}">${s}</text>`;

// 1) Cost structure: origin → freight → destination, tax under destination
export const SVG_COST = (() => {
  const w = 216, x1 = 24, x2 = 272, x3 = 520, y0 = 20, h = 84, ty = 144, th = 64;
  const card = (x, n, a, b) => box(x, y0, w, h, '#fff') + t(x + w / 2, y0 + 28, n, { fw: 700, fs: 14 }) + t(x + w / 2, y0 + 52, a, { fs: 12, c: C.mute }) + t(x + w / 2, y0 + 70, b, { fs: 12, c: C.mute });
  return `<svg viewBox="0 0 760 228" role="img" aria-label="国際輸送の費用は、出発地・国際輸送・到着地・税の4つに分かれる">${arrowDefs('ga1')}
<g fill="none" stroke="${C.mute}" stroke-width="1.4"><path d="M${x1 + w} ${y0 + h / 2}H${x2}" marker-end="url(#ga1)"/><path d="M${x2 + w} ${y0 + h / 2}H${x3}" marker-end="url(#ga1)"/><path d="M${x3 + w / 2} ${y0 + h}V${ty}" marker-end="url(#ga1)"/></g>
${card(x1, '① 出発地', '集荷トラック・輸出通関', 'THC・B/L・AWB作成料')}${card(x2, '② 国際輸送', '海上・航空・鉄道の運賃', '燃料などのサーチャージ')}${card(x3, '③ 到着地', 'THC・CFS・D/O発行料', '輸入通関・国内配送')}
${box(x3, ty, w, th, C.soft)}${t(x3 + w / 2, ty + 27, '④ 税', { fw: 700, fs: 14 })}${t(x3 + w / 2, ty + 48, '関税・輸入消費税', { fs: 12, c: C.mute })}
${t(x3 - 16, ty + 36, '輸入国で、課税価格に応じて', { a: 'end', fs: 12, c: C.mute })}</svg>`;
})();

// 2) Incoterms: where risk passes (dot) and how far the seller pays freight (dashed)
export const INCOTERMS = [
  ['EXW', '工場渡し', 'すべて', '売主の工場・倉庫', '買主', '買主', 0, 0],
  ['FCA', '運送人渡し', 'すべて', '指定場所で運送人に渡したとき', '買主', '買主', 1, 1],
  ['FAS', '船側渡し', '海上のみ', '船積み港で本船の横に置いたとき', '買主', '買主', 2, 2],
  ['FOB', '本船渡し', '海上のみ', '船積み港で本船に積んだとき', '買主', '買主', 2, 2],
  ['CFR', '運賃込み', '海上のみ', '船積み港で本船に積んだとき', '売主', '買主', 2, 3],
  ['CIF', '運賃保険料込み', '海上のみ', '船積み港で本船に積んだとき', '売主（保険も）', '買主', 2, 3],
  ['CPT', '輸送費込み', 'すべて', '最初の運送人に渡したとき', '売主', '買主', 1, 4],
  ['CIP', '輸送費保険料込み', 'すべて', '最初の運送人に渡したとき', '売主（保険も）', '買主', 1, 4],
  ['DAP', '仕向地持込渡し', 'すべて', '仕向地で荷下ろし前の状態で渡したとき', '売主', '買主', 4, 4],
  ['DPU', '荷卸込持込渡し', 'すべて', '仕向地で荷下ろしして渡したとき', '売主', '買主', 5, 5],
  ['DDP', '関税込持込渡し', 'すべて', '仕向地で渡したとき', '売主', '売主', 6, 6],
];
export const SVG_INCO = (() => {
  const stages = ['売主の工場', '運送人へ', '本船上', '仕向港', '仕向地', '荷下ろし後', '輸入通関後'];
  const X = i => 228 + i * 80, Y = i => 70 + 26 * i, yEnd = Y(10) + 14, yLeg = Y(10) + 44;
  let s = `<svg viewBox="0 0 760 ${yLeg + 22}" role="img" aria-label="インコタームズ2020の11条件で、危険が買主に移る地点と売主が運賃を払う範囲">`;
  stages.forEach((n, i) => { s += `<line x1="${X(i)}" x2="${X(i)}" y1="52" y2="${yEnd}" stroke="#e1e4e7"/>` + t(X(i), 40, n, { fs: 11.5, c: C.mute }); });
  INCOTERMS.forEach(([k, j, , , , , r, c], i) => {
    const y = Y(i), bold = c > r;
    if (r > 0) s += `<rect x="${X(0)}" y="${y - 5}" width="${X(r) - X(0)}" height="10" rx="5" fill="${C.deep}" fill-opacity=".28"/>`;
    if (c > r) s += `<line x1="${X(r)}" x2="${X(c)}" y1="${y}" y2="${y}" stroke="${C.acc}" stroke-width="2.6" stroke-dasharray="5 4"/>`;
    s += `<circle cx="${X(r)}" cy="${y}" r="5.5" fill="${C.deep}"/>` + t(24, y + 4, `${k} ${j}`, { a: 'start', fs: 12.5, fw: bold ? 700 : 400 });
  });
  s += `<circle cx="30" cy="${yLeg}" r="5.5" fill="${C.deep}"/>${t(42, yLeg + 4, '危険が買主に移る地点', { a: 'start', fs: 11.5, c: C.mute })}`
    + `<rect x="210" y="${yLeg - 5}" width="36" height="10" rx="5" fill="${C.deep}" fill-opacity=".28"/>${t(254, yLeg + 4, '売主が危険も費用も負う区間', { a: 'start', fs: 11.5, c: C.mute })}`
    + `<line x1="450" x2="486" y1="${yLeg}" y2="${yLeg}" stroke="${C.acc}" stroke-width="2.6" stroke-dasharray="5 4"/>${t(494, yLeg + 4, '売主が運賃だけ払う区間', { a: 'start', fs: 11.5, c: C.mute })}</svg>`;
  return s;
})();

// 3) MTL JAPAN routes (no transit days, no local bases)
export const SVG_ROUTES = (() => {
  const H = 72, r = [92, 188, 284], c2 = 184, c3 = 384, c4 = 584, w = 160;
  const cell = (x, cy, wd, n, a, b) => box(x, cy - H / 2, wd, H, '#fff') + (b
    ? t(x + wd / 2, cy - 12, n, { fw: 700 }) + t(x + wd / 2, cy + 8, a, { fs: 11.5, c: C.mute }) + t(x + wd / 2, cy + 24, b, { fs: 11.5, c: C.mute })
    : t(x + wd / 2, cy - 4, n, { fw: 700 }) + t(x + wd / 2, cy + 16, a, { fs: 11.5, c: C.mute }));
  let p = '';
  r.forEach(y => { p += `<path d="M144 ${y}H${c2}" marker-end="url(#ga3)"/><path d="M${c2 + w} ${y}H${c3}" marker-end="url(#ga3)"/>`; });
  p += `<path d="M${c3 + w} ${r[0]}H${c4}" marker-end="url(#ga3)"/><path d="M${c3 + w} ${r[1]}H${c4}" marker-end="url(#ga3)"/>`;
  return `<svg viewBox="0 0 760 344" role="img" aria-label="日本の港から中国を経由して、中央アジア・モンゴル・中国経由鉄道の3方面へ">${arrowDefs('ga3')}
<g fill="none" stroke="${C.mute}" stroke-width="1.4">${p}</g>
${box(24, 56, 120, 264, C.deep2, C.deep, 2)}${t(84, 184, '日本の主要港', { fw: 700 })}${t(84, 204, '海上で中国へ', { fs: 11.5, c: C.mute })}
${cell(c2, r[0], w, '中国の港', '海上・直送')}${cell(c3, r[0], w, '中国区間', 'トラック')}${cell(c4, r[0], 152, '中央アジア', 'アルマティ・ビシュケク', 'タシケント')}
${cell(c2, r[1], w, '天津新港', '海上')}${cell(c3, r[1], w, 'ザミンウード', '鉄道かトラック')}${cell(c4, r[1], 152, 'モンゴル', 'ウランバートル')}
${cell(c2, r[2], w, '青島・連雲港', '天津・煙台も可')}${cell(c3, r[2], 352, 'TCR（中国経由の鉄道）', '中国の接続港から鉄道で内陸へ')}</svg>`;
})();

const fig = (svg, cap) => `<figure class="gfig">${svg}<figcaption>${cap}</figcaption></figure>`;
const src = links => `<p class="src">出典：${links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('、')}</p>`;
const table = (head, rows) => `<div class="tscroll"><table class="gt"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const JETRO_TAX = ['JETRO 輸入税額の計算方法', 'https://www.jetro.go.jp/world/qa/04M-100421.html'];
const JETRO_CT = ['JETRO 輸入における消費税の課税', 'https://www.jetro.go.jp/world/qa/04A-000915.html'];

export const GUIDES = [
  {
    slug: 'freight-cost',
    nav: '国際輸送の費用',
    title: '国際輸送の費用はこう決まる｜輸入・輸出の費用の内訳と見積の比べ方｜MTL JAPAN',
    desc: '国際輸送の費用は「出発地」「国際輸送」「到着地」「税」の4つに分かれます。費用の内訳、関税・輸入消費税のかかり方、見落としやすい費用、見積を比べるときの確認点を図で解説します。',
    h1: '国際輸送の費用はこう決まる',
    lead: '輸入でも輸出でも、国際輸送の費用は「出発地」「国際輸送」「到着地」「税」の4つの組み合わせです。見積を比べるときは、4つのうちどこまでが含まれているかを先にそろえると、金額の差の理由が見えてきます。',
    body: `
<h2>費用の内訳</h2>
${fig(SVG_COST, '国際輸送の費用 · 4つの区分')}
${table(['区分', '主な費用', '決まり方'], [
  ['出発地', '集荷トラック、輸出通関、ターミナル取扱料（THC）、書類作成料（B/L・AWB）', '1件ごと、またはコンテナ・重量ごと'],
  ['国際輸送', '海上運賃・航空運賃・鉄道運賃、燃料などのサーチャージ', 'FCLはコンテナ単位、LCLは容積か重量の大きい方、航空は容積重量か実重量の大きい方'],
  ['到着地', 'ターミナル取扱料、LCLの仕分け料（CFS）、D/O発行料、輸入通関、配送', '1件ごと、または量に応じて'],
  ['税', '関税、輸入消費税', '課税価格に応じて'],
])}
<p>日本に輸入する場合、関税はCIF価格（商品代金＋運賃＋保険料）にかかり、輸入消費税（10%、軽減税率の対象は8%）はCIF価格に関税額を足した額にかかります。</p>
${src([JETRO_TAX, JETRO_CT])}
<h2>見落としやすい費用</h2>
<ul class="gl">
<li><b>保管料</b>：港や空港の無料保管期間を過ぎると、日数に応じてかかります。</li>
<li><b>デマレージ・ディテンション</b>：コンテナを決められた日数内に引き取らない、返さない場合にかかる超過料金です。</li>
<li><b>検査関連費用</b>：税関検査になると、移動や立会いの費用が追加になることがあります。</li>
</ul>
<h2>見積を比べるときの3つの確認</h2>
<ol class="gl">
<li>どこからどこまでの費用か（4つの区分のうち、どこが含まれているか）</li>
<li>サーチャージが込みか別か、別の場合はいつの時点の金額か</li>
<li>見積の有効期限と通貨</li>
</ol>
<p>どの区分を誰が払うかは、取引条件（インコタームズ）で決まります。→ <a href="/guide/incoterms/">インコタームズ早見表</a></p>`,
  },
  {
    slug: 'incoterms',
    nav: 'インコタームズ早見表',
    title: 'インコタームズ2020早見表｜11条件の危険と費用の分かれ目を図で解説｜MTL JAPAN',
    desc: 'インコタームズ2020の11条件（EXW・FCA・FOB・CIF・CPT・DAP・DDPなど）で、危険が買主に移る地点と、売主が運賃を払う範囲を1枚の図と表で解説。航空・コンテナ輸送でFOB・CIFを使わない理由も。',
    h1: 'インコタームズ早見表',
    lead: 'インコタームズは、売主と買主のどちらが、どこまでの費用と危険を負うかを決める国際ルールです。現在の最新版はインコタームズ2020で、次の改訂（2030年版）は作業計画に入っているものの、公表日は決まっていません。契約書には「Incoterms® 2020」と版を明記します。',
    body: `
<h2>危険と運賃の分かれ目</h2>
${fig(SVG_INCO, 'インコタームズ2020 · 危険と運賃の境目')}
<p>丸が危険の移る地点です。太字のC条件（CFR・CIF・CPT・CIP）では、売主が点線の区間まで運賃を払いますが、その間の危険は買主が負います。</p>
<h2>11の条件の早見表</h2>
${table(['条件', '使える輸送', '危険が買主に移る地点', '国際輸送の運賃', '輸入通関・関税'], INCOTERMS.map(([k, j, m, p, f, d]) => [`<b>${k}</b> ${j}`, m, p, f, d]))}
<h2>実務で気をつけたい点</h2>
<ul class="gl">
<li><b>航空・コンテナ輸送にFOB・CIFを使わない</b>：FOB・CFR・CIFは海上輸送のための条件です。航空便やコンテナ輸送ではFCA・CPT・CIPを使う方が、危険の移る地点がはっきりします。</li>
<li><b>CIFとCIPは保険の範囲が違う</b>：2020年版では、CIFは最低限の補償（ICC(C)）、CIPはより広い補償（ICC(A)）が基準です。</li>
<li><b>C条件は「運賃を払う地点」と「危険が移る地点」が別</b>：売主が仕向地までの運賃を払っても、輸送中の危険は船積み時点で買主に移っています。</li>
</ul>
${src([['JETRO インコタームズ2020', 'https://www.jetro.go.jp/world/qa/04C-070304.html'], ['DHL 次期インコタームズ改訂について', 'https://www.dhl.com/discover/en-br/news-and-insights/next-incoterms-revision']])}`,
  },
  {
    slug: 'cbm-calculator',
    nav: '容積重量・CBM計算',
    title: '容積重量・CBM・才数 計算ツール｜航空の課金重量と海上LCLの運賃トン｜MTL JAPAN',
    desc: '箱のサイズと重さを入れるだけで、合計容積（CBM・才数）、航空便の容積重量と課金重量、海上LCLの運賃トンを計算できる無料ツール。登録不要。航空÷6,000、クーリエ÷5,000に対応。',
    h1: '容積重量・CBM計算ツール',
    lead: '箱のサイズと重さを入れるだけで、合計容積（CBM・才数）、航空便の容積重量と課金重量、海上LCLの運賃トンが分かります。運賃そのものは表示しません。登録は不要です。',
    tool: true,
    body: `
<h2>計算のしくみ</h2>
<table class="facts2"><tbody>
<tr><th scope="row" style="width:12em">航空便の容積重量</th><td>縦(cm) × 横(cm) × 高さ(cm) ÷ 6,000（クーリエは ÷ 5,000 が多い）</td></tr>
<tr><th scope="row">航空便の課金重量</th><td>実重量と容積重量の大きい方。0.5kg単位で切り上げ（航空会社によっては1kg単位）</td></tr>
<tr><th scope="row">海上LCLの運賃トン</th><td>容積(m³) と 重量(kg) ÷ 1,000 の大きい方</td></tr>
<tr><th scope="row">才数</th><td>容積(m³) × 35.94（1才 ≒ 0.0278m³）</td></tr>
</tbody></table>
<p>1m³あたりの重さが約167kgより軽い貨物は、航空では容積で計算されます。サイズは必ず梱包後、パレット込みで測ってください。</p>
<p class="note">計算結果は目安です。実際の課金は、航空会社・船会社の規定と、現地での実測によって決まります。</p>`,
  },
  {
    slug: 'epa-origin',
    nav: 'EPA・原産地証明',
    title: 'EPA・原産地証明の基本｜第三者証明・自己申告・20万円ルール｜MTL JAPAN',
    desc: 'EPA（経済連携協定）で関税を下げるには、原産品であることを決められた方法で証明する必要があります。第三者証明・認定輸出者・自己申告の違い、有効期間1年、20万円以下の提出不要、直送の原則を解説します。',
    h1: 'EPA・原産地証明の基本',
    lead: '経済連携協定（EPA）の相手国との取引では、通常より低い関税率が使える場合があります。日本では20のEPAが発効しています。適用には、協定ごとのルールで原産品と認められ、それを決められた方法で証明する必要があります。',
    body: `
<h2>証明の方法は3つ</h2>
${table(['方法', '誰が作るか', '主な協定'], [
  ['第三者証明（原産地証明書）', '輸出国の発給機関。日本からの輸出は日本商工会議所', '日ASEAN、二国間EPAの多く、RCEP'],
  ['認定輸出者による証明', '輸出国当局の認定を受けた輸出者', '日スイス、日メキシコ、日ペルー、RCEPなど'],
  ['自己申告', '輸出者・生産者・輸入者（協定による）', '日EU、日英、CPTPP、日豪、日米（輸入者のみ）、RCEPの一部'],
])}
<p>自己申告に事前の登録は要りません。RCEPで輸出者・生産者が自己申告できるのは、日本・豪州・ニュージーランド・韓国の間に限られます（2026年6月時点）。</p>
${src([['税関 EPA自己申告FAQ', 'https://www.customs.go.jp/roo/information/epa/epa_ex_faq.html'], ['税関 原産地証明制度の一覧', 'https://www.customs.go.jp/roo/procedure/ichiran_ex.pdf'], ['税関 EPA原産地規則マニュアル', 'https://www.customs.go.jp/roo/origin/epa.pdf']])}
<h2>日本に輸入するときの3つのルール</h2>
<ul class="gl">
<li><b>有効期間は1年</b>：原産地証明書等は、発給または作成の日から1年間有効です。</li>
<li><b>20万円以下は提出不要</b>：課税価格の総額が20万円以下の貨物は、原産地証明書等の提出が要りません。</li>
<li><b>直送が原則</b>：第三国を経由する場合は、輸出国からの通しB/Lなど、運送の要件を満たす書類が必要です。</li>
</ul>
${src([['税関 カスタムスアンサー1524', 'https://www.customs.go.jp/tetsuzuki/c-answer/imtsukan/1524_jr.htm']])}
<h2>よくあるつまずき</h2>
<ul class="gl">
<li>証明書のHSコードや原産地基準の記載が実際の貨物と合わず、EPA税率が否認される</li>
<li>同じ品目でも協定ごとに税率とルールが違うのに、一つの協定しか確認していない</li>
<li>第三国で積み替えたのに、運送要件の書類を用意していない</li>
</ul>
<p>日本への輸入では、MTL JAPANが日本側の輸入通関まで自社で対応します。EPAの利用も含めてご相談ください。</p>`,
  },
];

export const SERVICES = `
<section class="band" style="background:var(--soft)"><div class="wrap">
<p class="kick">MTL JAPANの輸送サービス</p>
<h2>日本から、海のない国へ</h2>
<p class="lead">中央アジアやモンゴルは海に面していないため、船だけでは届きません。日本の主要港からの海上輸送に、鉄道やトラックを組み合わせて、内陸の都市まで一貫して手配します。国境での積み替えや通関も、経路に合わせて対応します。</p>
${fig(SVG_ROUTES, 'MTL JAPANのルート · 3方面')}
<p class="note">所要日数は中国国内の鉄道の混雑状況などで大きく変わるため、出荷ごとに最新の見込みをご案内します。</p>
<ul class="gl">
<li><b>内陸まで一窓口</b>：海上、積み替え、鉄道・トラック、国境通関をまとめて手配します。日本への輸入では、日本側の輸入通関も自社で行います。</li>
<li><b>小口から対応</b>：コンテナ1本に満たない貨物も、LCLでお預かりします。</li>
<li><b>日本語・英語・ロシア語などで対応</b>：現地の取引先とのやり取りも支援します。</li>
</ul>
<div class="rel"><a href="/kazakhstan/">カザフスタン向け輸送</a><a href="/kyrgyzstan/">キルギス向け輸送</a><a href="/uzbekistan/">ウズベキスタン向け輸送</a><a href="/mongolia/">モンゴル向け輸送</a><a href="/#routes">輸送ルート図</a></div>
</div></section>`;
