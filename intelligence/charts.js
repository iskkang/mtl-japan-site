// Interactive charts for /intelligence/. All figures are also in the page's tables,
// so if ECharts fails to load the page still works (the fallback text stays visible).
(function () {
  var el = document.getElementById('intelData');
  if (!el) return;
  var D = JSON.parse(el.textContent);
  var ja = D.lg === 'ja';
  var INK = '#10232a', MUTE = '#4d6268', LINE = '#e1e4e7', DEEP = '#0b6b7a', ACC = '#f26b1d';
  var FONT = getComputedStyle(document.body).fontFamily;
  var charts = [];

  function nf(v, d) { return v == null ? '—' : Number(v).toLocaleString('en-US', { maximumFractionDigits: d == null ? 0 : d }); }
  function mlabel(s) { var p = s.split('-'); return ja ? p[0] + '/' + (+p[1]) : new Date(Date.UTC(+p[0], +p[1] - 1, 1)).toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }); }
  function base() {
    return {
      textStyle: { fontFamily: FONT, color: INK },
      grid: { left: 56, right: 18, top: 24, bottom: 36, containLabel: false },
      tooltip: { trigger: 'axis', backgroundColor: '#fff', borderColor: LINE, textStyle: { color: INK, fontSize: 13 } },
      xAxis: { axisLine: { lineStyle: { color: LINE } }, axisTick: { show: false }, axisLabel: { color: MUTE, fontSize: 11 } },
      yAxis: { type: 'value', scale: true, splitLine: { lineStyle: { color: LINE } }, axisLabel: { color: MUTE, fontSize: 11 } },
    };
  }
  function mount(id) {
    var box = document.getElementById(id);
    if (!box || !window.echarts) return null;
    box.innerHTML = '';
    var c = echarts.init(box, null, { renderer: 'svg' });
    charts.push(c);
    return c;
  }

  // Freight index chart with index chips and period buttons
  function freight() {
    var c = mount('fxChart');
    if (!c || !D.fx) return;
    var codes = Object.keys(D.fx);
    if (!codes.length) return;
    var state = { code: codes[0], p: '1y' };
    var DAYS = { '3m': 92, '6m': 183, '1y': 366, '2y': 731 };
    var meta = document.getElementById('fxMeta');
    function draw() {
      var o = D.fx[state.code];
      var last = o.s[o.s.length - 1][0];
      var from = new Date(new Date(last).getTime() - DAYS[state.p] * 864e5).toISOString().slice(0, 10);
      var pts = o.s.filter(function (x) { return x[0] >= from; });
      var opt = base();
      opt.xAxis.type = 'time';
      opt.yAxis.name = o.u; opt.yAxis.nameTextStyle = { color: MUTE, fontSize: 11, align: 'left' };
      opt.tooltip.valueFormatter = function (v) { return nf(v, v < 100 ? 2 : 0) + ' ' + o.u; };
      opt.series = [{ type: 'line', name: state.code, data: pts, showSymbol: pts.length < 30, symbolSize: 5, lineStyle: { width: 2.2, color: DEEP }, itemStyle: { color: DEEP },
        areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(11,107,122,.18)' }, { offset: 1, color: 'rgba(11,107,122,0)' }] } },
        markPoint: { symbol: 'circle', symbolSize: 8, itemStyle: { color: ACC }, label: { show: false }, data: [{ coord: pts[pts.length - 1] }] } }];
      c.setOption(opt, true);
      if (meta) meta.textContent = o.n + ' · ' + (ja ? 'データ ' : 'Data ') + pts.length + (ja ? '件（' : ' points (') + pts[0][0] + ' – ' + last + (ja ? '）' : ')');
    }
    function bind(groupId, attr, key) {
      var g = document.getElementById(groupId);
      if (!g) return;
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        state[key] = b.getAttribute(attr);
        g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    }
    bind('fxChips', 'data-c', 'code');
    bind('fxPd', 'data-p', 'p');
    draw();
  }

  // Japan 6 major ports: monthly TEU bars + YoY line
  function ports() {
    var c = mount('jpChart');
    if (!c || !D.jp) return;
    var s = D.jp.s.slice(-24), y = D.jp.yoy.slice(-24);
    var opt = base();
    opt.grid.right = 48;
    opt.xAxis.type = 'category'; opt.xAxis.data = s.map(function (x) { return mlabel(x[0]); });
    opt.yAxis = [opt.yAxis, { type: 'value', axisLabel: { color: MUTE, fontSize: 11, formatter: '{value}%' }, splitLine: { show: false } }];
    opt.yAxis[0].scale = false; opt.yAxis[0].min = 0; // bars must start at zero
    opt.yAxis[0].axisLabel.formatter = function (v) { return (v / 1e6).toFixed(1) + 'M'; };
    opt.tooltip.formatter = function (ps) {
      var i = ps[0].dataIndex;
      return s[i][0] + '<br>' + nf(s[i][1]) + ' TEU' + (y[i] != null ? '<br>' + D.l.yoy + ' ' + (y[i] > 0 ? '+' : '') + y[i] + '%' : '');
    };
    opt.series = [
      { type: 'bar', data: s.map(function (x) { return x[1]; }), itemStyle: { color: DEEP, borderRadius: [3, 3, 0, 0] }, barMaxWidth: 22 },
      { type: 'line', yAxisIndex: 1, data: y, connectNulls: false, symbolSize: 5, lineStyle: { color: ACC, width: 2 }, itemStyle: { color: ACC } },
    ];
    c.setOption(opt, true);
  }

  // Japan total exports / imports
  function trade() {
    var c = mount('trChart');
    if (!c || !D.tr) return;
    var s = D.tr.slice(-24);
    var opt = base();
    opt.legend = { top: 0, right: 0, textStyle: { color: MUTE, fontSize: 12 }, itemWidth: 14 };
    opt.grid.top = 32;
    opt.xAxis.type = 'category'; opt.xAxis.data = s.map(function (x) { return mlabel(x[0]); });
    opt.yAxis.axisLabel.formatter = function (v) { return nf(v / 10000, 1) + (ja ? '兆' : 'tn'); };
    opt.tooltip.valueFormatter = function (v) { return nf(v) + (ja ? ' 億円' : ' ×¥100m'); };
    opt.series = [
      { name: D.l.exL, type: 'line', data: s.map(function (x) { return x[1]; }), symbolSize: 5, lineStyle: { color: DEEP, width: 2.2 }, itemStyle: { color: DEEP } },
      { name: D.l.imL, type: 'line', data: s.map(function (x) { return x[2]; }), symbolSize: 5, lineStyle: { color: ACC, width: 2.2 }, itemStyle: { color: ACC } },
    ];
    c.setOption(opt, true);
  }

  // Japan inland logistics prices (SPPI, 2020 = 100)
  function inland() {
    var c = mount('inChart');
    if (!c || !D.inl) return;
    var names = Object.keys(D.inl); if (!names.length) return;
    var COLORS = [ACC, DEEP, '#4057c8', '#8a939b'];
    var opt = base();
    opt.legend = { top: 0, right: 0, textStyle: { color: MUTE, fontSize: 12 }, itemWidth: 14 };
    opt.grid.top = 32;
    opt.xAxis.type = 'time';
    opt.tooltip.valueFormatter = function (v) { return nf(v, 1); };
    opt.series = names.map(function (n, i) {
      return { name: n, type: 'line', data: D.inl[n], showSymbol: false, lineStyle: { width: i === 0 ? 2.8 : 1.8, color: COLORS[i % 4] }, itemStyle: { color: COLORS[i % 4] },
        markLine: i === 0 ? { silent: true, symbol: 'none', lineStyle: { color: LINE, type: 'dashed' }, data: [{ yAxis: 100 }], label: { show: false } } : undefined };
    });
    c.setOption(opt, true);
  }

  // MJPI (own index, trial): one line around the 100 baseline
  function mjpi() {
    var c = mount('mjChart');
    if (!c || !D.mj || !D.mj.length) return;
    var opt = base();
    opt.xAxis.type = 'time';
    opt.tooltip.valueFormatter = function (v) { return nf(v, 1); };
    opt.series = [{ name: 'MJPI', type: 'line', data: D.mj, showSymbol: false, lineStyle: { width: 2.4, color: DEEP }, itemStyle: { color: DEEP },
      areaStyle: { color: 'rgba(11,107,122,.06)', origin: 100 },
      markLine: { silent: true, symbol: 'none', lineStyle: { color: ACC, type: 'dashed' }, data: [{ yAxis: 100 }], label: { show: true, position: 'insideEndTop', color: MUTE, fontSize: 11, formatter: ja ? '過去3年平均＝100' : '3-yr avg = 100' } } }];
    c.setOption(opt, true);
  }

  function init() {
    try { mjpi(); } catch (e) { console.error(e); }
    try { inland(); } catch (e) { console.error(e); }
    try { freight(); } catch (e) { console.error(e); }
    try { ports(); } catch (e) { console.error(e); }
    try { trade(); } catch (e) { console.error(e); }
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { charts.forEach(function (c) { c.resize(); }); }, 120); });
  }
  if (window.echarts) init();
  else window.addEventListener('load', function () { if (window.echarts) init(); });
})();
