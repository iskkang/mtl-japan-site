/* インボイス・パッキングリスト作成ツール — すべてブラウザ内で完結（外部送信なし） */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'mtljp-invoice-v1';
  var CUR = { USD: { s: '$', d: 2 }, JPY: { s: '¥', d: 0 }, KRW: { s: '₩', d: 0 }, EUR: { s: '€', d: 2 }, CNY: { s: 'CN¥', d: 2 } };
  var META = ['shipperName', 'shipperAddr', 'shipperTel', 'shipperAttn', 'consigneeName', 'consigneeAddr', 'consigneeTel', 'consigneeAttn',
    'invoiceNo', 'date', 'incoterms', 'incoPlace', 'currency', 'payment', 'pol', 'pod', 'origin', 'vessel', 'bl', 'marks'];
  var ITEM = ['desc', 'hs', 'qty', 'unit', 'price', 'nw', 'gw', 'cbm'];

  var form = $('#invForm'), rowsEl = $('#rows'), pvWrap = $('#pvWrap'), stage = $('#stage');
  if (!form || !rowsEl) return;

  /* ── analytics ────────────────────────────────────────────────────────────
     GA4 interaction events only: no field values or customer names leave the page,
     just which control was used and how many item rows were in play. */
  function track(name, p) { try { if (window.gtag) gtag('event', name, p); } catch (e) { } }

  /* ── state ─────────────────────────────────────────────────────────────── */
  function pad(n) { return String(n).padStart(2, '0'); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function item(o) { var r = { desc: '', hs: '', qty: '', unit: 'PCS', price: '', nw: '', gw: '', cbm: '' }; if (o) ITEM.forEach(function (k) { if (typeof o[k] === 'string') r[k] = o[k]; }); return r; }
  var S = (function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          var m = {};
          META.forEach(function (k) { m[k] = o.meta && typeof o.meta[k] === 'string' ? o.meta[k] : ''; });
          if (!m.date) m.date = today();
          if (!CUR[m.currency]) m.currency = 'USD';
          var items = Array.isArray(o.items) && o.items.length ? o.items.map(item) : [item()];
          return { meta: m, items: items };
        }
      }
    } catch (e) { }
    return { meta: { date: today(), currency: 'USD' }, items: [item()] };
  })();

  var saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }, 250);
  }

  /* ── numbers ───────────────────────────────────────────────────────────── */
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[,\s]/g, '')); return isFinite(n) ? n : 0; }
  function fmt(v, d) { return (isFinite(v) ? v : 0).toLocaleString('ja-JP', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function cur() { return CUR[S.meta.currency] || CUR.USD; }
  function money(v) { return cur().s + fmt(v, cur().d); }
  function amt(v) { return fmt(v, cur().d); }
  function wgt(v) { return v ? (fmt(v, 2) + ' kg') : '—'; }
  function vol(v) { return v ? (v.toLocaleString('ja-JP', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' m³') : '—'; }
  function wnum(v) { return v ? Math.round(v * 100) / 100 : ''; }
  function cnum(v) { return v ? Math.round(v * 10000) / 10000 : ''; }

  function totals() {
    var t = { amt: 0, qty: 0, nw: 0, gw: 0, cbm: 0, lines: [] };
    S.items.forEach(function (it) {
      var a = num(it.qty) * num(it.price);
      t.lines.push({ amount: a });
      t.amt += a;
      t.qty += num(it.qty);
      t.nw += num(it.nw);
      t.gw += num(it.gw);
      t.cbm += num(it.cbm);
    });
    return t;
  }

  /* ── form ──────────────────────────────────────────────────────────────── */
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var ROWF = [
    ['desc', '品名 / Description', 'text', '精密機械部品 / Precision Machined Parts'],
    ['hs', 'HS Code', 'text', '8487.90'],
    ['qty', '数量', 'text', '120'],
    ['unit', '単位', 'text', 'PCS'],
    ['price', '単価', 'text', '45.00'],
    ['nw', 'N.W.(kg)', 'text', '86.4'],
    ['gw', 'G.W.(kg)', 'text', '92.0'],
    ['cbm', 'CBM', 'text', '0.486']
  ];
  function rowsHtml() {
    var dis = S.items.length < 2 ? ' disabled' : '';
    return S.items.map(function (it, i) {
      var cells = ROWF.map(function (f) {
        return '<label><span class="inv-itl">' + f[1] + '</span><input type="text" inputmode="' + (f[0] === 'desc' || f[0] === 'hs' || f[0] === 'unit' ? 'text' : 'decimal') +
          '" data-i="' + i + '" data-k="' + f[0] + '" value="' + esc(it[f[0]]) + '" placeholder="' + f[3] + '" aria-label="' + (i + 1) + '行目 ' + f[1] + '"></label>';
      }).join('');
      return '<div class="inv-itrow">' + cells +
        '<div class="inv-amt"><span class="inv-itl">金額</span><b>' + (num(it.qty) && num(it.price) ? amt(num(it.qty) * num(it.price)) : '—') + '</b></div>' +
        '<button type="button" class="inv-del" data-del="' + i + '" aria-label="' + (i + 1) + '行目を削除"' + dis + '>×</button></div>';
    }).join('');
  }
  function syncForm() {
    META.forEach(function (k) { var el = form.elements[k]; if (el) el.value = S.meta[k] || ''; });
    rowsEl.innerHTML = rowsHtml();
  }

  /* ── preview: Commercial Invoice ───────────────────────────────────────── */
  function partyBox(cls, name, addr, tel, attn) {
    var lines = [];
    if (tel) lines.push('TEL ' + tel);
    if (attn) lines.push('Attn. ' + attn);
    return '<div class="doc-box"><span class="doc-l">' + cls + '</span><b>' + (esc(name) || '—') + '</b><p>' + esc(addr) + '</p>' +
      (lines.length ? '<p>' + esc(lines.join(' / ')) + '</p>' : '') + '</div>';
  }
  function kv(pairs) {
    var out = '';
    for (var i = 0; i < pairs.length; i += 2) {
      var a = pairs[i], b = pairs[i + 1];
      out += '<tr><th>' + a[0] + '</th><td>' + (a[1] || '') + '</td>' +
        (b ? '<th>' + b[0] + '</th><td>' + (b[1] || '') + '</td>' : '<th></th><td></td>') + '</tr>';
    }
    return '<table class="doc-kv"><tbody>' + out + '</tbody></table>';
  }
  function inco() {
    var m = S.meta, t = (m.incoterms || '').trim(), p = (m.incoPlace || '').trim();
    if (!t && !p) return '';
    return esc((t + (p ? ' ' + p : '')).trim());
  }
  function docHead(title, sub) {
    return '<div class="doc-h"><div><b>' + title + '</b><small>' + sub + '</small></div></div>';
  }
  function docParties() {
    var m = S.meta;
    return '<div class="doc-parties">' +
      partyBox('Shipper / Exporter 輸出者', m.shipperName, m.shipperAddr, m.shipperTel, m.shipperAttn) +
      partyBox('Consignee / Importer 輸入者', m.consigneeName, m.consigneeAddr, m.consigneeTel, m.consigneeAttn) + '</div>';
  }
  function docFoot() {
    return '<div class="doc-foot"><span>作成：MTL JAPAN インボイス・パッキングリスト作成ツール（無料）</span><span>jpn.mtlship.com/guide/invoice-generator/</span></div>';
  }

  function ciHtml(T) {
    var m = S.meta, d = cur().d;
    var rows = S.items.map(function (it, i) {
      return '<tr><td class="c">' + (i + 1) + '</td><td class="d">' + (esc(it.desc) || '—') + '</td><td>' + esc(it.hs) + '</td>' +
        '<td class="n">' + (num(it.qty) ? fmt(num(it.qty), 0) : '') + '</td><td>' + esc(it.unit) + '</td>' +
        '<td class="n">' + (num(it.price) ? amt(num(it.price)) : '') + '</td>' +
        '<td class="n">' + (num(it.qty) || num(it.price) ? amt(num(it.qty) * num(it.price)) : '') + '</td>' +
        '<td class="n">' + (num(it.nw) ? fmt(num(it.nw), 2) : '') + '</td>' +
        '<td class="n">' + (num(it.gw) ? fmt(num(it.gw), 2) : '') + '</td>' +
        '<td class="n">' + (num(it.cbm) ? fmt(num(it.cbm), 3) : '') + '</td></tr>';
    }).join('');
    return '<div class="doc">' + docHead('COMMERCIAL INVOICE', '商業送り状') + docParties() +
      kv([
        ['Invoice No.', esc(m.invoiceNo) || '—'], ['Date', esc(m.date) || '—'],
        ['Incoterms', inco()], ['Currency', esc(m.currency)],
        ['Port of Loading', esc(m.pol)], ['Port of Destination', esc(m.pod)],
        ['Country of Origin', esc(m.origin)], ['Payment Terms', esc(m.payment)],
        ['Vessel / Flight', esc(m.vessel)], ['B/L or AWB No.', esc(m.bl)],
        ['Marks &amp; Nos.', esc(m.marks)], ['', '']
      ]) +
      '<table class="doc-it"><colgroup><col style="width:7mm"><col><col style="width:18mm"><col style="width:12mm"><col style="width:9mm">' +
      '<col style="width:18mm"><col style="width:21mm"><col style="width:13mm"><col style="width:13mm"><col style="width:12mm"></colgroup>' +
      '<thead><tr><th>No.</th><th>Description of Goods</th><th>HS Code</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Amount</th><th>N.W.(kg)</th><th>G.W.(kg)</th><th>CBM</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div class="doc-total"><table><tbody><tr class="big"><th>TOTAL（' + esc(m.currency) + '）</th><td>' + money(T.amt) + '</td></tr></tbody></table></div>' +
      '<div class="doc-sums">' +
      '<div><span>Total Qty</span><b>' + (T.qty ? fmt(T.qty, 0) : '—') + '</b></div>' +
      '<div><span>Total N.W.</span><b>' + wgt(T.nw) + '</b></div>' +
      '<div><span>Total G.W.</span><b>' + wgt(T.gw) + '</b></div>' +
      '<div><span>Total CBM</span><b>' + vol(T.cbm) + '</b></div></div>' +
      '<p class="doc-decl">We hereby certify that the information stated in this invoice is true and correct.<br>' +
      '（本インボイスの記載事項は、事実と相違ないことを証明します。）</p>' +
      '<div class="doc-sign"><div>Authorized Signature（署名）<br><b>' + (esc(m.shipperName) || '') + '</b></div><div>Date（署名日）<br><b>' + (esc(m.date) || '') + '</b></div></div>' +
      docFoot() + '</div>';
  }

  function plHtml(T) {
    var m = S.meta;
    var rows = S.items.map(function (it, i) {
      return '<tr><td class="c">' + (i + 1) + '</td><td class="d">' + (esc(it.desc) || '—') + '</td><td>' + esc(it.hs) + '</td>' +
        '<td class="n">' + (num(it.qty) ? fmt(num(it.qty), 0) : '') + '</td><td>' + esc(it.unit) + '</td>' +
        '<td class="n">' + (num(it.nw) ? fmt(num(it.nw), 2) : '') + '</td>' +
        '<td class="n">' + (num(it.gw) ? fmt(num(it.gw), 2) : '') + '</td>' +
        '<td class="n">' + (num(it.cbm) ? fmt(num(it.cbm), 3) : '') + '</td></tr>';
    }).join('');
    return '<div class="doc">' + docHead('PACKING LIST', '梱包明細書') + docParties() +
      kv([
        ['Invoice No.', esc(m.invoiceNo) || '—'], ['Date', esc(m.date) || '—'],
        ['Port of Loading', esc(m.pol)], ['Port of Destination', esc(m.pod)],
        ['Vessel / Flight', esc(m.vessel)], ['B/L or AWB No.', esc(m.bl)],
        ['Country of Origin', esc(m.origin)], ['Marks &amp; Nos.', esc(m.marks)],
        ['Incoterms', inco()], ['Payment Terms', esc(m.payment)]
      ]) +
      '<table class="doc-it"><colgroup><col style="width:7mm"><col><col style="width:20mm"><col style="width:13mm"><col style="width:10mm">' +
      '<col style="width:15mm"><col style="width:15mm"><col style="width:14mm"></colgroup>' +
      '<thead><tr><th>No.</th><th>Description of Goods</th><th>HS Code</th><th>Qty</th><th>Unit</th><th>N.W.(kg)</th><th>G.W.(kg)</th><th>CBM</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<div class="doc-sums">' +
      '<div><span>Total Qty</span><b>' + (T.qty ? fmt(T.qty, 0) : '—') + '</b></div>' +
      '<div><span>Total N.W.</span><b>' + wgt(T.nw) + '</b></div>' +
      '<div><span>Total G.W.</span><b>' + wgt(T.gw) + '</b></div>' +
      '<div><span>Total CBM</span><b>' + vol(T.cbm) + '</b></div></div>' +
      '<p class="doc-decl">The goods are packed in ordinary export packing, marked and numbered as stated above.</p>' +
      '<div class="doc-sign"><div>Packed by / Authorized Signature<br><b>' + (esc(m.shipperName) || '') + '</b></div><div>Date<br><b>' + (esc(m.date) || '') + '</b></div></div>' +
      docFoot() + '</div>';
  }

  /* ── summary + render ──────────────────────────────────────────────────── */
  function renderSummary(T) {
    var m = S.meta;
    $('#sumAmt').textContent = T.lines.length ? money(T.amt) : '—';
    $('#sumQty').textContent = T.qty ? fmt(T.qty, 0) : '—';
    $('#sumNw').textContent = wgt(T.nw);
    $('#sumGw').textContent = wgt(T.gw);
    $('#sumCbm').textContent = vol(T.cbm);
    $('#sumRows').textContent = S.items.length + ' 行';
    var warn = [];
    if (!m.invoiceNo) warn.push('Invoice No.');
    if (!m.shipperName) warn.push('Shipper（輸出者）');
    if (!m.consigneeName) warn.push('Consignee（輸入者）');
    if (!S.items.some(function (it) { return num(it.qty) && num(it.price); })) warn.push('数量と単価');
    var el = $('#warn');
    if (warn.length) { el.hidden = false; el.textContent = '未入力：' + warn.join('、') + '。空欄のままでも出力できますが、通関では不足書類になることがあります。'; }
    else { el.hidden = true; }
  }
  function fitStage() {
    var sh = $('#' + view);
    if (!sh) return;
    var avail = Math.max(320, (pvWrap ? pvWrap.clientWidth : 900) - 2);
    var w = 794.5;
    var sc = Math.min(1, avail / w);
    sh.style.transform = sc < 0.999 ? 'scale(' + sc + ')' : '';
    stage.style.width = (w * sc) + 'px';
    stage.style.height = (sh.offsetHeight * sc) + 'px';
  }
  var view = 'ci';
  function update() {
    var T = totals();
    renderSummary(T);
    $('#ci').innerHTML = ciHtml(T);
    $('#pl').innerHTML = plHtml(T);
    $$('.inv-itrow').forEach(function (row, i) {
      var b = row.querySelector('.inv-amt b');
      if (b && T.lines[i]) b.textContent = (num(S.items[i].qty) && num(S.items[i].price)) ? amt(T.lines[i].amount) : '—';
    });
    fitStage();
    save();
  }

  /* ── events ────────────────────────────────────────────────────────────── */
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  var edited = false;
  function firstEdit(el) {
    if (edited) return;
    edited = true;
    // Which field was touched first — the key only, never the value.
    track('invoice_first_edit', { field: (el && el.dataset && el.dataset.k) || (el && el.name) || '' });
  }
  function onMeta(e) {
    var n = e.target && e.target.name;
    if (!n || META.indexOf(n) < 0) return;
    firstEdit(e.target);
    S.meta[n] = e.target.value;
    update();
  }
  form.addEventListener('input', onMeta);
  form.addEventListener('change', onMeta);
  rowsEl.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || t.dataset.k == null) return;
    firstEdit(t);
    S.items[+t.dataset.i][t.dataset.k] = t.value;
    update();
  });
  rowsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]');
    if (!b) return;
    S.items.splice(+b.dataset.del, 1);
    if (!S.items.length) S.items.push(item());
    rowsEl.innerHTML = rowsHtml();
    update();
  });
  $('#addBtn').addEventListener('click', function () {
    S.items.push(item());
    rowsEl.innerHTML = rowsHtml();
    update();
    var last = rowsEl.querySelector('.inv-itrow:last-child input');
    if (last) last.focus();
  });
  $$('.inv-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      view = b.dataset.view;
      $$('.inv-tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      $('#ci').hidden = view !== 'ci';
      $('#pl').hidden = view !== 'pl';
      fitStage();
    });
  });
  $$('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.act;
      if (a === 'sample') { fillSample(); track('invoice_sample_load', { items_count: S.items.length }); }
      else if (a === 'clear') { clearAll(); }
      else if (a === 'print') { track('invoice_print_pdf', { items_count: S.items.length }); window.print(); }
      else if (a === 'xlsx') { exportXlsx(b); }
    });
  });
  window.addEventListener('resize', fitStage);
  window.addEventListener('beforeprint', function () { $('#ci').hidden = false; $('#pl').hidden = false; fitStage(); });
  window.addEventListener('afterprint', function () { $('#ci').hidden = view !== 'ci'; $('#pl').hidden = view !== 'pl'; fitStage(); });

  var SAMPLE = {
    meta: {
      shipperName: '株式会社サンプル商事 / Sample Trading Co., Ltd.', shipperAddr: '〒100-0005 東京都千代田区丸の内1-1-1 サンプルビル5F, Japan', shipperTel: '+81-3-1234-5678', shipperAttn: '輸出課 山田',
      consigneeName: 'Hanul Trading Co., Ltd.', consigneeAddr: '110 Sejong-daero, Jung-gu, Seoul 04524, Korea', consigneeTel: '+82-2-1234-5678', consigneeAttn: 'Import Dept.',
      invoiceNo: 'MTL-2026-0012', date: today(), incoterms: 'CIF', incoPlace: 'Busan', currency: 'USD', payment: 'T/T 30 days after B/L date',
      pol: 'Tokyo, Japan', pod: 'Busan, Korea', origin: 'Japan', vessel: 'ONE HARMONY V.028E', bl: 'MTLJT2412001', marks: 'MTL / BUSAN / C/No.1-3'
    },
    items: [
      item({ desc: '精密機械部品 / Precision Machined Parts', hs: '8487.90', qty: '120', unit: 'PCS', price: '45.00', nw: '86.4', gw: '92.0', cbm: '0.486' }),
      item({ desc: '産業用センサー / Industrial Sensors', hs: '9026.20', qty: '60', unit: 'PCS', price: '78.00', nw: '24.0', gw: '27.5', cbm: '0.216' }),
      item({ desc: '梱包資材（段ボール）/ Packaging Cartons', hs: '4819.10', qty: '400', unit: 'PCS', price: '1.25', nw: '120.0', gw: '128.0', cbm: '3.200' })
    ]
  };
  function fillSample() {
    S = { meta: {}, items: SAMPLE.items.map(item) };
    META.forEach(function (k) { S.meta[k] = SAMPLE.meta[k] || ''; });
    syncForm();
    update();
  }
  function clearAll() {
    if (!window.confirm('入力内容をすべて消去します。よろしいですか？')) return;
    S = { meta: { date: today(), currency: 'USD' }, items: [item()] };
    syncForm();
    update();
  }

  /* ── .xlsx writer (OOXML, no external library) ─────────────────────────── */
  var CRC = (function () { var t = new Int32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c; } return t; })();
  function crc32(u8) { var c = -1; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function zipStore(files) {
    var enc = utf8, parts = [], central = [], offset = 0, i;
    for (i = 0; i < files.length; i++) {
      var name = enc(files[i].name), data = files[i].data, crc = crc32(data), size = data.length;
      var lh = new Uint8Array(30 + name.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0x21, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, size, true); dv.setUint32(22, size, true);
      dv.setUint16(26, name.length, true); dv.setUint16(28, 0, true);
      lh.set(name, 30);
      parts.push(lh, data);
      var ch = new Uint8Array(46 + name.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, 0, true); cv.setUint16(14, 0x21, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true);
      cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
      ch.set(name, 46);
      central.push(ch);
      offset += lh.length + size;
    }
    var cdSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var eo = new Uint8Array(22), ev = new DataView(eo.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
    var all = parts.concat(central, [eo]);
    var total = all.reduce(function (a, b) { return a + b.length; }, 0);
    var out = new Uint8Array(total), p = 0;
    for (i = 0; i < all.length; i++) { out.set(all[i], p); p += all[i].length; }
    return out;
  }
  function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  var ST = { def: 0, bold: 1, title: 2, small: 3, head: 4, txt: 5, txtc: 6, n0: 7, n2: 8, n3: 9, lbl: 10, kvl: 11, kvv: 12, tl: 13, tn0: 14, tn2: 15, tn3: 16, decl: 17 };
  var XFS = [
    { n: 0, f: 0, fl: 0, bd: 0 },
    { n: 0, f: 1, fl: 0, bd: 0, a: 'left' },
    { n: 0, f: 2, fl: 0, bd: 0, a: 'left', v: 'center' },
    { n: 0, f: 3, fl: 0, bd: 0, a: 'left' },
    { n: 0, f: 1, fl: 2, bd: 1, a: 'center', v: 'center', w: 1 },
    { n: 0, f: 0, fl: 0, bd: 1, a: 'left', v: 'center', w: 1 },
    { n: 0, f: 0, fl: 0, bd: 1, a: 'center', v: 'center' },
    { n: 3, f: 0, fl: 0, bd: 1, a: 'right', v: 'center' },
    { n: 4, f: 0, fl: 0, bd: 1, a: 'right', v: 'center' },
    { n: 164, f: 0, fl: 0, bd: 1, a: 'right', v: 'center' },
    { n: 0, f: 1, fl: 0, bd: 0, a: 'left', v: 'center' },
    { n: 0, f: 1, fl: 2, bd: 1, a: 'left', v: 'center' },
    { n: 0, f: 0, fl: 0, bd: 1, a: 'left', v: 'center', w: 1 },
    { n: 0, f: 1, fl: 2, bd: 1, a: 'right', v: 'center' },
    { n: 3, f: 1, fl: 2, bd: 1, a: 'right', v: 'center' },
    { n: 4, f: 1, fl: 2, bd: 1, a: 'right', v: 'center' },
    { n: 164, f: 1, fl: 2, bd: 1, a: 'right', v: 'center' },
    { n: 0, f: 0, fl: 0, bd: 0, a: 'left', v: 'top', w: 1 }
  ];
  function stylesXml() {
    var xf = XFS.map(function (x) {
      return '<xf numFmtId="' + x.n + '" fontId="' + x.f + '" fillId="' + x.fl + '" borderId="' + x.bd + '" xfId="0"' +
        (x.n ? ' applyNumberFormat="1"' : '') + (x.f ? ' applyFont="1"' : '') + (x.fl ? ' applyFill="1"' : '') + (x.bd ? ' applyBorder="1"' : '') +
        (x.a || x.v || x.w ? ' applyAlignment="1"' : '') + '>' +
        (x.a || x.v || x.w ? '<alignment' + (x.a ? ' horizontal="' + x.a + '"' : '') + (x.v ? ' vertical="' + x.v + '"' : '') + (x.w ? ' wrapText="1"' : '') + '/>' : '') + '</xf>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.000"/></numFmts>' +
      '<fonts count="4">' +
      '<font><sz val="10"/><name val="Yu Gothic"/><family val="2"/><charset val="128"/></font>' +
      '<font><b/><sz val="10"/><name val="Yu Gothic"/><family val="2"/><charset val="128"/></font>' +
      '<font><b/><sz val="16"/><name val="Yu Gothic"/><family val="2"/><charset val="128"/></font>' +
      '<font><sz val="8"/><color rgb="FF4D6268"/><name val="Yu Gothic"/><family val="2"/><charset val="128"/></font>' +
      '</fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFF2F4F5"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border><left style="thin"><color rgb="FFC9CFD4"/></left><right style="thin"><color rgb="FFC9CFD4"/></right>' +
      '<top style="thin"><color rgb="FFC9CFD4"/></top><bottom style="thin"><color rgb="FFC9CFD4"/></bottom><diagonal/></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="' + XFS.length + '">' + xf + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>';
  }
  function sheetXml(sh) {
    var rows = '';
    sh.rows.forEach(function (cells, ri) {
      if (!cells || !cells.length) return;
      var cs = '';
      cells.forEach(function (c, ci) {
        if (!c) return;
        var ref = colName(ci) + (ri + 1), s = c.s || 0;
        if (c.v === '' || c.v == null) { if (s) cs += '<c r="' + ref + '" s="' + s + '"/>'; return; }
        if (c.t === 'n') cs += '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : '') + '><v>' + c.v + '</v></c>';
        else cs += '<c r="' + ref + '"' + (s ? ' s="' + s + '"' : '') + ' t="inlineStr"><is><t xml:space="preserve">' + esc(c.v) + '</t></is></c>';
      });
      if (!cs) return;
      var h = sh.heights && sh.heights[ri];
      rows += '<row r="' + (ri + 1) + '"' + (h ? ' ht="' + h + '" customHeight="1"' : '') + '>' + cs + '</row>';
    });
    var cols = (sh.cols || []).map(function (w, i) { return w ? '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>' : ''; }).join('');
    var merges = (sh.merges || []).length ? '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      (cols ? '<cols>' + cols + '</cols>' : '') +
      '<sheetData>' + rows + '</sheetData>' + merges +
      '<pageMargins left="0.39" right="0.39" top="0.47" bottom="0.47" header="0.2" footer="0.2"/>' +
      '<pageSetup paperSize="9" orientation="' + (sh.landscape ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/></worksheet>';
  }
  function buildSheet(cols) {
    var sh = { cols: cols, rows: [], merges: [], heights: [] };
    sh.add = function (cells, ht) {
      var rn = sh.rows.length + 1, arr = [];
      (cells || []).forEach(function (x) {
        arr[x.c] = { v: x.v === undefined ? '' : x.v, t: x.t || 's', s: x.s || 0 };
        if (x.span > 1) sh.merges.push(colName(x.c) + rn + ':' + colName(x.c + x.span - 1) + rn);
      });
      sh.rows.push(arr);
      if (ht) sh.heights[rn - 1] = ht;
      return rn;
    };
    return sh;
  }
  function partiesRows(sh, m, c2, span2) {
    sh.add([{ c: 0, v: 'SHIPPER / EXPORTER（輸出者）', s: ST.kvl, span: 3 }, { c: c2, v: 'CONSIGNEE / IMPORTER（輸入者）', s: ST.kvl, span: span2 }], 16);
    sh.add([{ c: 0, v: m.shipperName || '—', s: ST.lbl, span: 3 }, { c: c2, v: m.consigneeName || '—', s: ST.lbl, span: span2 }], 16);
    sh.add([
      { c: 0, v: [m.shipperAddr, m.shipperTel ? 'TEL ' + m.shipperTel : '', m.shipperAttn ? 'Attn. ' + m.shipperAttn : ''].filter(Boolean).join('\n'), s: ST.decl, span: 3 },
      { c: c2, v: [m.consigneeAddr, m.consigneeTel ? 'TEL ' + m.consigneeTel : '', m.consigneeAttn ? 'Attn. ' + m.consigneeAttn : ''].filter(Boolean).join('\n'), s: ST.decl, span: span2 }
    ], 48);
  }
  function kvRows(sh, pairs, w) {
    for (var i = 0; i < pairs.length; i += 2) {
      var a = pairs[i], b = pairs[i + 1], row = [];
      row.push({ c: 0, v: a[0], s: ST.kvl, span: w.lab }, { c: w.lab, v: a[1], s: ST.kvv, span: w.val });
      if (b) row.push({ c: w.lab + w.val, v: b[0], s: ST.kvl, span: w.lab2 }, { c: w.lab + w.val + w.lab2, v: b[1], s: ST.kvv, span: w.val });
      sh.add(row, 16);
    }
  }
  function footRows(sh, m, n) {
    var half = Math.floor(n / 2);
    sh.add([]);
    sh.add([{ c: 0, v: 'We hereby certify that the information stated in this document is true and correct.', s: ST.decl, span: n }], 20);
    sh.add([{ c: 0, v: 'Authorized Signature：' + (m.shipperName || ''), s: ST.decl, span: half }, { c: half, v: 'Date：' + (m.date || ''), s: ST.decl, span: n - half }], 30);
    sh.add([{ c: 0, v: '作成：MTL JAPAN インボイス・パッキングリスト作成ツール（無料） / jpn.mtlship.com', s: ST.small, span: n }], 14);
  }
  function xlsxFile() {
    var m = S.meta, T = totals(), d = cur().d;
    var nA = d ? ST.n2 : ST.n0, tA = d ? ST.tn2 : ST.tn0;

    /* Commercial Invoice */
    var ci = buildSheet([5, 32, 13, 8, 7, 12, 14, 10, 10, 9]);
    ci.add([{ c: 0, v: 'COMMERCIAL INVOICE', s: ST.title, span: 10 }], 26);
    ci.add([{ c: 0, v: '商業送り状', s: ST.small, span: 10 }], 14);
    partiesRows(ci, m, 5, 5);
    kvRows(ci, [
      ['Invoice No.', m.invoiceNo || '—'], ['Date', m.date || '—'],
      ['Incoterms', (m.incoterms || '') + (m.incoPlace ? ' ' + m.incoPlace : '')], ['Currency', m.currency || ''],
      ['Port of Loading', m.pol], ['Port of Destination', m.pod],
      ['Country of Origin', m.origin], ['Payment Terms', m.payment],
      ['Vessel / Flight', m.vessel], ['B/L or AWB No.', m.bl],
      ['Marks & Nos.', m.marks], ['', '']
    ], { lab: 2, val: 3, lab2: 2 });
    ci.add([]);
    ci.add([
      { c: 0, v: 'No.', s: ST.head }, { c: 1, v: 'Description of Goods', s: ST.head }, { c: 2, v: 'HS Code', s: ST.head },
      { c: 3, v: 'Qty', s: ST.head }, { c: 4, v: 'Unit', s: ST.head }, { c: 5, v: 'Unit Price', s: ST.head },
      { c: 6, v: 'Amount', s: ST.head }, { c: 7, v: 'N.W.(kg)', s: ST.head }, { c: 8, v: 'G.W.(kg)', s: ST.head }, { c: 9, v: 'CBM', s: ST.head }
    ], 26);
    S.items.forEach(function (it, i) {
      ci.add([
        { c: 0, v: i + 1, t: 'n', s: ST.txtc },
        { c: 1, v: it.desc, s: ST.txt },
        { c: 2, v: it.hs, s: ST.txt },
        { c: 3, v: num(it.qty) || '', t: 'n', s: ST.n0 },
        { c: 4, v: it.unit, s: ST.txtc },
        { c: 5, v: num(it.price) || '', t: 'n', s: nA },
        { c: 6, v: num(it.qty) * num(it.price), t: 'n', s: nA },
        { c: 7, v: wnum(num(it.nw)), t: 'n', s: ST.n2 },
        { c: 8, v: wnum(num(it.gw)), t: 'n', s: ST.n2 },
        { c: 9, v: cnum(num(it.cbm)), t: 'n', s: ST.n3 }
      ]);
    });
    ci.add([
      { c: 0, v: 'TOTAL', s: ST.tl, span: 3 }, { c: 3, v: T.qty || '', t: 'n', s: ST.tn0 },
      { c: 4, v: '', s: ST.tl }, { c: 5, v: '', s: ST.tl },
      { c: 6, v: T.amt, t: 'n', s: tA },
      { c: 7, v: wnum(T.nw), t: 'n', s: ST.tn2 },
      { c: 8, v: wnum(T.gw), t: 'n', s: ST.tn2 },
      { c: 9, v: cnum(T.cbm), t: 'n', s: ST.tn3 }
    ], 20);
    ci.add([{ c: 0, v: 'TOTAL AMOUNT（' + (m.currency || '') + '）', s: ST.kvl, span: 5 }, { c: 5, v: T.amt, t: 'n', s: tA, span: 2 }], 20);
    footRows(ci, m, 10);

    /* Packing List */
    var pl = buildSheet([5, 34, 14, 8, 7, 11, 11, 10]);
    pl.add([{ c: 0, v: 'PACKING LIST', s: ST.title, span: 8 }], 26);
    pl.add([{ c: 0, v: '梱包明細書', s: ST.small, span: 8 }], 14);
    partiesRows(pl, m, 4, 4);
    kvRows(pl, [
      ['Invoice No.', m.invoiceNo || '—'], ['Date', m.date || '—'],
      ['Port of Loading', m.pol], ['Port of Destination', m.pod],
      ['Vessel / Flight', m.vessel], ['B/L or AWB No.', m.bl],
      ['Country of Origin', m.origin], ['Marks & Nos.', m.marks],
      ['Incoterms', (m.incoterms || '') + (m.incoPlace ? ' ' + m.incoPlace : '')], ['Payment Terms', m.payment]
    ], { lab: 2, val: 2, lab2: 2 });
    pl.add([]);
    pl.add([
      { c: 0, v: 'No.', s: ST.head }, { c: 1, v: 'Description of Goods', s: ST.head }, { c: 2, v: 'HS Code', s: ST.head },
      { c: 3, v: 'Qty', s: ST.head }, { c: 4, v: 'Unit', s: ST.head }, { c: 5, v: 'N.W.(kg)', s: ST.head },
      { c: 6, v: 'G.W.(kg)', s: ST.head }, { c: 7, v: 'CBM', s: ST.head }
    ], 26);
    S.items.forEach(function (it, i) {
      pl.add([
        { c: 0, v: i + 1, t: 'n', s: ST.txtc },
        { c: 1, v: it.desc, s: ST.txt },
        { c: 2, v: it.hs, s: ST.txt },
        { c: 3, v: num(it.qty) || '', t: 'n', s: ST.n0 },
        { c: 4, v: it.unit, s: ST.txtc },
        { c: 5, v: wnum(num(it.nw)), t: 'n', s: ST.n2 },
        { c: 6, v: wnum(num(it.gw)), t: 'n', s: ST.n2 },
        { c: 7, v: cnum(num(it.cbm)), t: 'n', s: ST.n3 }
      ]);
    });
    pl.add([
      { c: 0, v: 'TOTAL', s: ST.tl, span: 3 }, { c: 3, v: T.qty || '', t: 'n', s: ST.tn0 }, { c: 4, v: '', s: ST.tl },
      { c: 5, v: wnum(T.nw), t: 'n', s: ST.tn2 }, { c: 6, v: wnum(T.gw), t: 'n', s: ST.tn2 }, { c: 7, v: cnum(T.cbm), t: 'n', s: ST.tn3 }
    ], 20);
    footRows(pl, m, 8);

    var now = new Date().toISOString().replace(/\..*$/, 'Z');
    var files = [
      { name: '[Content_Types].xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
        '</Types>') },
      { name: '_rels/.rels', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
        '</Relationships>') },
      { name: 'docProps/core.xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + esc('Invoice ' + (m.invoiceNo || '')) + '</dc:title><dc:creator>' + esc(m.shipperName || 'MTL JAPAN') + '</dc:creator>' +
        '<cp:lastModifiedBy>MTL JAPAN</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created>' +
        '<dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>') },
      { name: 'docProps/app.xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
        '<Application>MTL JAPAN Invoice Generator</Application></Properties>') },
      { name: 'xl/workbook.xml', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets><sheet name="Commercial Invoice" sheetId="1" r:id="rId1"/><sheet name="Packing List" sheetId="2" r:id="rId2"/></sheets></workbook>') },
      { name: 'xl/_rels/workbook.xml.rels', data: utf8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>' +
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
        '</Relationships>') },
      { name: 'xl/styles.xml', data: utf8(stylesXml()) },
      { name: 'xl/worksheets/sheet1.xml', data: utf8(sheetXml(ci)) },
      { name: 'xl/worksheets/sheet2.xml', data: utf8(sheetXml(pl)) }
    ];
    return { bytes: zipStore(files), name: 'invoice_' + ((m.invoiceNo || 'draft').replace(/[^\w\-]+/g, '_')) + '_' + (m.date || today()) + '.xlsx' };
  }
  function exportXlsx(btn) {
    var old = btn.textContent;
    try {
      var f = xlsxFile();
      var blob = new Blob([f.bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a'), url = URL.createObjectURL(blob);
      a.href = url; a.download = f.name; a.rel = 'noopener';
      document.body.appendChild(a); a.click();
      track('invoice_download_excel', { items_count: S.items.length });
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 3000);
    } catch (e) {
      btn.textContent = '作成できませんでした';
      setTimeout(function () { btn.textContent = old; }, 2500);
      if (window.console) console.error(e);
    }
  }

  /* ── init ──────────────────────────────────────────────────────────────── */
  $('#pl').hidden = true;
  syncForm();
  update();
  window.addEventListener('load', fitStage);
  document.addEventListener('DOMContentLoaded', fitStage);
})();
