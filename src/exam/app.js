// Mock exam / practice app. Reads window.MTLX = { q, cats, parts, meta } from bank.js.
// Question types: tf (○×), mc (single choice), fill (single blank), tri (3 choices),
//                 multi (select all correct), wb (word bank: several blanks), calc (numeric answer).
(function () {
  const X = window.MTLX, root = document.getElementById('mx');
  if (!X || !root) return;
  const CATS = X.cats, BANK = X.q;
  const M = Object.assign({
    key: 'mtljp-exam-best',
    examTitle: '模擬試験', examDesc: '', examLabel: '模擬試験を始める', resultTitle: '模擬試験の結果',
    pass: { type: 'total', line: 0 }, note: '', catLabel: '分野', groups: null
  }, X.meta || {});
  // Normalise parts: each part has segs [{t, n, pt}] (legacy parts give t/n/pt directly).
  const PARTS = X.parts.map(p => {
    const segs = p.segs || [{ t: p.t, n: p.n, pt: p.pt }];
    return { ...p, segs, n: segs.reduce((s, g) => s + g.n, 0), max: segs.reduce((s, g) => s + g.n * g.pt, 0) };
  });
  const EXAM_MAX = PARTS.reduce((s, p) => s + p.max, 0);
  const IROHA = ['イ', 'ロ', 'ハ', 'ニ', 'ホ', 'ヘ', 'ト'];
  const TYPE = { tf: '正誤式', mc: '択一式', fill: '語群選択式', tri: '三答択一式', multi: '複数選択式', wb: '語群選択式', calc: '計算式' };

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString('ja-JP');
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const track = (name, p) => { try { if (window.gtag) gtag('event', name, p); } catch (e) {} };
  const digits = s => String(s == null ? '' : s).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[^\d]/g, '');

  // ── items ──
  function present(q, pt) {
    const it = { q, t: q.t, pt: pt == null ? 1 : pt, pick: null, done: false };
    if (q.t === 'tf') return Object.assign(it, { opts: ['○ 正しい', '× 誤り'], ans: q.a ? 0 : 1 });
    if (q.t === 'calc') return Object.assign(it, { ans: q.a });
    if (q.t === 'wb') return Object.assign(it, { opts: q.o.slice(), ans: q.a.slice(), pick: q.a.map(() => null) });
    const idx = q.o.map((_, i) => i), numeric = q.o.every(o => /^[\d.,]/.test(o));
    const order = numeric ? idx : shuffle(idx);
    const opts = order.map(i => q.o[i]);
    if (q.t === 'multi') return Object.assign(it, { opts, ans: q.a.map(a => order.indexOf(a)).sort((a, b) => a - b), pick: [] });
    return Object.assign(it, { opts, ans: order.indexOf(q.a) });
  }
  const answered = it => it.t === 'multi' ? it.pick.length > 0 : it.t === 'wb' ? it.pick.some(v => v !== null) : it.t === 'calc' ? !!digits(it.pick) : it.pick !== null;
  function earned(it) {
    if (it.t === 'wb') return it.ans.reduce((s, a, k) => s + (it.pick[k] !== null && it.opts[it.pick[k]] === it.opts[a] ? it.pt / it.ans.length : 0), 0);
    if (it.t === 'multi') return it.pick.length === it.ans.length && it.pick.slice().sort((a, b) => a - b).every((v, k) => v === it.ans[k]) ? it.pt : 0;
    if (it.t === 'calc') return digits(it.pick) !== '' && Number(digits(it.pick)) === Number(it.ans) ? it.pt : 0;
    return it.pick === it.ans ? it.pt : 0;
  }
  const isOk = it => Math.abs(earned(it) - it.pt) < 1e-9;
  function text(it, which) {
    const v = which === 'ans' ? it.ans : it.pick;
    if (it.t === 'calc') return digits(v) ? Number(digits(v)).toLocaleString('ja-JP') + (it.q.u || '円') : '未回答';
    if (it.t === 'multi') return v.length ? v.slice().sort((a, b) => a - b).map(i => i + 1).join('・') : '未回答';
    if (it.t === 'wb') return v.map((x, k) => `（${IROHA[k]}）${x === null ? '—' : x + 1 + ' ' + it.opts[x]}`).join('　');
    return v === null ? '未回答' : it.opts[v];
  }

  // Pick n questions of a type, spread across categories (round-robin).
  function sample(pool, n, keepOrder) {
    const by = {};
    shuffle(pool).forEach(q => (by[q.c] = by[q.c] || []).push(q));
    const keys = shuffle(Object.keys(by)), out = [];
    while (out.length < n && keys.some(k => by[k].length)) for (const k of keys) { if (out.length >= n) break; if (by[k].length) out.push(by[k].pop()); }
    return keepOrder ? out : shuffle(out);
  }

  let S = null, timer = null;

  function catOptions() {
    const one = k => `<option value="${k}">${esc(CATS[k][0])}（${BANK.filter(q => q.c === k).length}問）</option>`;
    if (!M.groups) return Object.keys(CATS).map(one).join('');
    return M.groups.map(g => `<optgroup label="${esc(g[0])}">${g[1].map(one).join('')}</optgroup>`).join('');
  }
  function partDesc(p) {
    return p.segs.map(g => `${TYPE[g.t] || g.t}${g.n}問（各${fmt(g.pt)}点${g.t === 'multi' ? '・完全正解のみ得点' : g.t === 'wb' ? '・空欄ごとに採点' : ''}）`).join('・');
  }

  // ── start screen ──
  function home() {
    clearInterval(timer); S = null;
    const best = store.get(M.key);
    root.innerHTML = `<div class="mx-modes">
<div class="mx-card mx-main"><span class="mx-tag">本番形式</span><h3>${esc(M.examTitle)}</h3>
<p>${esc(M.examDesc)}</p>
${best ? `<p class="mx-best">これまでの最高点：<b>${fmt(best.s)}点</b>（${esc(best.d)}）</p>` : ''}
<button class="btn pri" data-go="exam">${esc(M.examLabel)}</button></div>
<div class="mx-card"><span class="mx-tag soft">練習</span><h3>${esc(M.catLabel)}別 10問</h3><p>1問ずつ答えて、すぐに正解と解説を確認できます。</p>
<label class="mx-sel">${esc(M.catLabel)}<select id="mx-cat">${catOptions()}</select></label>
<button class="btn sec" data-go="cat">この${esc(M.catLabel)}で練習する</button></div>
<div class="mx-card"><span class="mx-tag soft">練習</span><h3>ランダム 10問</h3><p>全${esc(M.catLabel)}・全形式から10問。すき間時間の腕試しに。</p>
<button class="btn sec" data-go="rand">ランダムで始める</button></div>
</div>`;
  }

  function startExam() {
    const parts = PARTS.map(p => {
      const mixed = p.segs.length > 1;
      const items = p.segs.flatMap(g => sample(BANK.filter(q => q.t === g.t && (!g.c || g.c.includes(q.c))), g.n, mixed).map(q => present(q, g.pt)));
      return { ...p, items };
    });
    S = { mode: 'exam', parts, pi: 0, qi: 0, left: 0 };
    track('mock_exam_start', { mode: 'exam', exam: M.key });
    partIntro();
  }
  function startPractice(mode, cat) {
    const pool = cat ? BANK.filter(q => q.c === cat) : BANK;
    const items = shuffle(pool).slice(0, 10).map(q => present(q, 1));
    S = { mode, cat, parts: [{ name: cat ? CATS[cat][0] : 'ランダム', items, max: items.length }], pi: 0, qi: 0 };
    track('mock_exam_start', { mode, cat: cat || 'all', exam: M.key });
    question();
  }

  function partIntro() {
    clearInterval(timer);
    const p = S.parts[S.pi];
    root.innerHTML = `<div class="mx-box mx-intro"><p class="mx-step">${S.pi + 1} / ${S.parts.length}</p><h3>${esc(p.name)}</h3>
<p>${p.items.length}問・制限時間${p.min}分・配点${fmt(p.max)}点</p><p class="mx-note">${esc(partDesc(p))}</p>
<p class="mx-note">時間内なら前の問題に戻って答えを変えられます。時間切れになると、未回答の問題は不正解として${S.pi < S.parts.length - 1 ? '次のパートに進みます' : '採点に進みます'}。</p>
<button class="btn pri" id="mx-go">${S.pi ? '次のパートを始める' : '第1問を始める'}</button></div>`;
    root.querySelector('#mx-go').onclick = () => { S.qi = 0; S.left = p.min * 60; tick(); timer = setInterval(tick, 1000); question(); };
  }
  function tick() {
    const el = root.querySelector('#mx-time');
    if (el) { el.textContent = mmss(S.left); el.classList.toggle('low', S.left <= 60); }
    if (S.left <= 0) { clearInterval(timer); nextPart(); return; }
    S.left--;
  }
  function nextPart() {
    clearInterval(timer);
    if (S.pi < S.parts.length - 1) { S.pi++; partIntro(); } else results();
  }

  // ── question screen ──
  function body(it) {
    let b = esc(it.q.q).replace(/\n/g, '<br>');
    if (it.t === 'fill') b = b.replace('（　）', '<span class="mx-blank">（　　　）</span>');
    if (it.t === 'wb') b = b.replace(/（([イロハニホヘト])）/g, '<span class="mx-blank">（$1）</span>');
    return b;
  }
  function optsHtml(it, show) {
    const exam = S.mode === 'exam';
    if (it.t === 'calc') {
      const v = exam ? (it.pick || '') : (it.tmp || it.pick || '');
      return `<div class="mx-calc"><label>解答<input id="mx-num" inputmode="numeric" autocomplete="off" value="${esc(v)}"${show ? ' disabled' : ''} aria-label="解答（数字）"></label><span>${esc(it.q.u || '円')}</span></div>${show ? '' : `<p class="mx-hint">半角・全角の数字で入力（カンマは不要）</p>`}`;
    }
    if (it.t === 'wb') {
      const cur = exam ? it.pick : (it.tmp || it.pick);
      const list = `<ol class="mx-wbl">${it.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol>`;
      const sels = it.ans.map((a, k) => {
        const v = cur[k], hit = v !== null && it.opts[v] === it.opts[a], cls = show ? (hit ? ' ok' : ' ng') : '';
        return `<label class="mx-wbs${cls}">（${IROHA[k]}）<select data-k="${k}"${show ? ' disabled' : ''}><option value="">選択</option>${it.opts.map((o, i) => `<option value="${i}"${v === i ? ' selected' : ''}>${i + 1}. ${esc(o)}</option>`).join('')}</select>${show && !hit ? `<em>正解 ${a + 1}</em>` : ''}</label>`;
      }).join('');
      return `${list}<div class="mx-wbg">${sels}</div>`;
    }
    const multi = it.t === 'multi';
    const cur = multi ? (exam ? it.pick : (it.tmp || it.pick)) : it.pick;
    return `<div class="mx-opts${it.t === 'tf' ? ' tf' : ''}${multi ? ' multi' : ''}">${it.opts.map((o, i) => {
      const on = multi ? cur.includes(i) : cur === i;
      let cls = on ? ' sel' : '';
      if (show) cls += (multi ? it.ans.includes(i) : i === it.ans) ? ' ok' : (on ? ' ng' : '');
      return `<button class="mx-opt${cls}" data-i="${i}"${show ? ' disabled' : ''}${multi ? ` aria-pressed="${on}"` : ''}><span class="mx-k">${it.t === 'tf' ? '' : (multi ? (on ? '✓' : i + 1) : i + 1)}</span>${esc(o)}</button>`;
    }).join('')}</div>${multi && !show ? '<p class="mx-hint">正しいものをすべて選んでください（すべて正解した場合のみ得点）。</p>' : ''}`;
  }
  const needsSubmit = it => ['multi', 'wb', 'calc'].includes(it.t);

  function question() {
    const p = S.parts[S.pi], it = p.items[S.qi], q = it.q, exam = S.mode === 'exam', done = !exam && it.done;
    const total = p.items.length, ans = p.items.filter(answered).length;
    const fb = done ? `<div class="mx-fb ${isOk(it) ? 'ok' : 'ng'}" role="status"><b>${isOk(it) ? '正解' : earned(it) > 0 ? '一部正解' : '不正解'}</b>${isOk(it) ? '' : `　正解：${esc(text(it, 'ans'))}`}<p>${esc(q.e)}</p>${q.r ? `<p class="mx-ref">根拠：${esc(q.r)}</p>` : ''}${guide(q)}</div>` : '';
    const last = S.qi === total - 1;
    const submit = !exam && !done && needsSubmit(it) ? `<button class="btn pri" id="mx-sub">解答する</button>` : '';
    const nav = exam
      ? `<div class="mx-nav"><button class="btn sec" id="mx-prev"${S.qi ? '' : ' disabled'}>前へ</button>${last ? `<button class="btn pri" id="mx-end">${S.pi < S.parts.length - 1 ? 'このパートを終えて次へ' : '解答を終了して採点'}</button>` : `<button class="btn pri" id="mx-next">次へ</button>`}</div>`
      : `<div class="mx-nav">${submit}${done ? `<button class="btn pri" id="mx-next">${last ? '結果を見る' : '次の問題へ'}</button>` : ''}</div>`;
    const dots = exam ? `<div class="mx-dots">${p.items.map((x, i) => `<button class="${answered(x) ? 'a' : ''}${i === S.qi ? ' c' : ''}" data-j="${i}" aria-label="${i + 1}問目">${i + 1}</button>`).join('')}</div>` : '';
    const tag = `<span class="mx-type">${TYPE[it.t] || ''}${exam ? `・${fmt(it.pt)}点` : ''}</span>`;
    root.innerHTML = `<div class="mx-box">
<div class="mx-bar"><span>${esc(p.name)}</span><span>${S.qi + 1} / ${total}${exam ? `（回答済 ${ans}）` : ''}</span>${exam ? `<span class="mx-time" id="mx-time">${mmss(S.left)}</span>` : `<span class="mx-cat">${esc(CATS[q.c][0])}</span>`}</div>
<div class="mx-prog"><i style="width:${((S.qi + 1) / total) * 100}%"></i></div>
${M.showType ? tag : ''}<p class="mx-q">${body(it)}</p>
${optsHtml(it, done)}${fb}${nav}${dots}</div>`;
    bind(it, exam);
    root.querySelector('.mx-q').scrollIntoView({ block: 'nearest' });
  }
  function bind(it, exam) {
    const p = S.parts[S.pi], total = p.items.length;
    const on = (id, f) => { const e = root.querySelector(id); if (e) e.onclick = f; };
    root.querySelectorAll('.mx-opt').forEach(b => b.onclick = () => choose(+b.dataset.i));
    root.querySelectorAll('.mx-wbs select').forEach(s => s.onchange = () => {
      const k = +s.dataset.k, v = s.value === '' ? null : +s.value;
      if (exam) { it.pick[k] = v; refreshDots(); } else { it.tmp = it.tmp || it.pick.slice(); it.tmp[k] = v; }
    });
    const num = root.querySelector('#mx-num');
    if (num) num.oninput = () => { if (exam) { it.pick = num.value; refreshDots(); } else it.tmp = num.value; };
    on('#mx-sub', () => {
      if (it.t === 'multi') it.pick = (it.tmp || []).slice();
      else if (it.t === 'wb') it.pick = (it.tmp || it.pick).slice();
      else it.pick = it.tmp || '';
      it.done = true; question();
    });
    on('#mx-prev', () => { S.qi--; question(); });
    on('#mx-next', () => { if (S.qi < total - 1) { S.qi++; question(); } else if (exam) nextPart(); else results(); });
    on('#mx-end', () => { const un = p.items.filter(x => !answered(x)).length; if (!un || confirmEnd(un)) nextPart(); });
    root.querySelectorAll('.mx-dots button').forEach(b => b.onclick = () => { S.qi = +b.dataset.j; question(); });
  }
  function refreshDots() {
    const p = S.parts[S.pi];
    root.querySelectorAll('.mx-dots button').forEach((b, i) => b.classList.toggle('a', answered(p.items[i])));
  }
  function confirmEnd(un) {
    // In-page confirmation (no browser dialog): first click warns, second click proceeds.
    const b = root.querySelector('#mx-end');
    if (b.dataset.warned) return true;
    b.dataset.warned = '1'; b.textContent = `未回答が${un}問あります。もう一度押すと次へ進みます`;
    return false;
  }
  function choose(i) {
    const p = S.parts[S.pi], it = p.items[S.qi], exam = S.mode === 'exam';
    if (!exam && it.done) return;
    if (it.t === 'multi') {
      const cur = exam ? it.pick : (it.tmp = it.tmp || it.pick.slice());
      const k = cur.indexOf(i); if (k >= 0) cur.splice(k, 1); else cur.push(i);
      question(); return;
    }
    it.pick = i;
    if (exam) { if (S.qi < p.items.length - 1) S.qi++; } else it.done = true;
    question();
  }
  function guide(q) {
    const g = q.g || CATS[q.c][1];
    if (!g) return '';
    const href = g.charAt(0) === '/' ? g : `/guide/${g}/`;
    return `<a class="mx-link" href="${href}">${esc(M.guideLabel || '関連する実務ガイドを読む')} →</a>`;
  }

  // ── 結果の表情（10段階・オリジナルSVG） ──
  const MOODS = [
    ['奈落…', 'ここが底です。基本の用語から一緒に積み上げましょう。'],
    ['号泣', 'まずは分野別練習で、1分野ずつ確実に。'],
    ['涙目', '解説を読みながら、もう一度挑戦してみましょう。'],
    ['しょんぼり', '苦手分野がはっきりしました。そこから攻略を。'],
    ['ちょっと不安', '基礎はつかめています。弱点の分野を重点的に。'],
    ['困り顔', '半分は正解。あと少し知識を広げれば一気に伸びます。'],
    ['ほっと一息', '合格ラインまであと少し。間違えた問題の見直しを。'],
    ['にっこり', 'あと一歩で合格ライン！ケアレスミスを減らしましょう。'],
    ['うれしい！', '合格ライン突破！この調子で本番へ。'],
    ['大喜び！', '素晴らしい！本番も自信を持って臨めます。']
  ];
  function faceSvg(t) {
    const ink = '#1d2a33', red = '#d9361c', tear = '#7cc4e8';
    const eyeDot = (x) => `<circle cx="${x}" cy="46" r="5.2" fill="${ink}"/><circle cx="${x + 1.8}" cy="44.2" r="1.7" fill="#fff"/>`;
    const happy = (x) => `<path d="M${x - 6} 47 Q${x} 39 ${x + 6} 47" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const shut = (x) => `<path d="M${x - 6} 45 Q${x} 50 ${x + 6} 45" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const xeye = (x) => `<path d="M${x - 5} 41 L${x + 5} 51 M${x + 5} 41 L${x - 5} 51" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const worry = `<path d="M34 35 L47 31 M73 31 L86 35" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`;
    const drops = (n) => `<path d="M41 54 q-3 6 0 8 q3 -2 0 -8Z M79 54 q-3 6 0 8 q3 -2 0 -8Z" fill="${tear}"/>` + (n > 1 ? `<path d="M41 52 L40 70 M79 52 L80 70" stroke="${tear}" stroke-width="4" stroke-linecap="round" opacity=".85"/>` : '');
    const mouths = {
      big: `<path d="M46 58 Q60 80 74 58 Z" fill="${red}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M53 68 Q60 74 67 68" fill="#f08a73"/>`,
      open: `<path d="M50 59 Q60 74 70 59 Z" fill="${red}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
      omega: `<path d="M51 60 Q55.5 67 60 61 Q64.5 67 69 60" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`,
      smile: `<path d="M53 61 Q60 67 67 61" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`,
      wavy: `<path d="M48 64 q4 -5 8 0 t8 0 t8 0" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`,
      o: `<ellipse cx="60" cy="64" rx="4" ry="5" fill="${red}" stroke="${ink}" stroke-width="2"/>`,
      frown: `<path d="M52 67 Q60 59 68 67" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`,
      wail: `<path d="M47 72 Q60 50 73 72 Z" fill="${red}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`,
      zig: `<path d="M49 66 l4 -4 l4 4 l4 -4 l4 4 l4 -4" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
    };
    const parts = [
      xeye(42) + xeye(78) + mouths.zig,
      worry + shut(42) + shut(78) + drops(2) + mouths.wail,
      worry + eyeDot(42) + eyeDot(78) + drops(1) + mouths.frown,
      worry + eyeDot(42) + eyeDot(78) + mouths.frown,
      worry + eyeDot(42) + eyeDot(78) + mouths.o + `<path d="M97 30 q-5 8 0 11 q5 -3 0 -11Z" fill="${tear}"/>`,
      worry + eyeDot(42) + eyeDot(78) + mouths.wavy,
      eyeDot(42) + eyeDot(78) + mouths.smile,
      eyeDot(42) + eyeDot(78) + mouths.omega,
      eyeDot(42) + eyeDot(78) + mouths.open,
      happy(42) + happy(78) + mouths.big
    ];
    const blush = t >= 5 || t === 1 ? `<ellipse cx="31" cy="57" rx="6" ry="3.2" fill="#f7b5b5" opacity=".75"/><ellipse cx="89" cy="57" rx="6" ry="3.2" fill="#f7b5b5" opacity=".75"/>` : '';
    const star = (x, y, r) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#f2b51d"/>`;
    const extra = t === 9 ? star(10, 14, 7) + star(110, 10, 6) + star(114, 70, 5) : t === 8 ? star(110, 12, 6) : t === 0 ? `<path d="M30 0 v8 M60 -4 v8 M90 0 v8" stroke="#9aa7b0" stroke-width="2.4" stroke-linecap="round"/>` : '';
    const fill = t === 0 ? '#e6eaee' : '#fff';
    return `<svg class="mx-face" viewBox="-4 -8 128 118" role="img" aria-label="${MOODS[t][0]}"><defs><linearGradient id="mxg" x1="0" y1="0" x2="1" y2="1"><stop offset=".55" stop-color="${fill}"/><stop offset="1" stop-color="#dbeaf4"/></linearGradient></defs>${extra}<path d="M60 10 C93 10 113 28 113 50 C113 72 93 88 64 88 L58 88 L42 104 L46 87 C24 83 7 68 7 50 C7 28 27 10 60 10Z" fill="url(#mxg)" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>${blush}${parts[t]}</svg>`;
  }
  const tierOf = (pc) => Math.max(0, Math.min(9, Math.floor(pc / 10)));

  function results() {
    clearInterval(timer);
    const exam = S.mode === 'exam';
    const items = S.parts.flatMap(p => p.items);
    const score = exam ? items.reduce((s, it) => s + earned(it), 0) : items.filter(isOk).length;
    const max = exam ? EXAM_MAX : items.length;
    const partScore = S.parts.map(p => ({ p, s: p.items.reduce((s, it) => s + earned(it), 0), ok: p.items.filter(isOk).length }));
    let pass = false, gap = 0;
    if (exam && M.pass.type === 'each') {
      pass = partScore.every(x => x.s >= x.p.max * M.pass.rate - 1e-9);
    } else if (exam) { pass = score >= M.pass.line; gap = M.pass.line - score; }
    let tier = tierOf((score / max) * 100);
    if (exam && !pass) tier = Math.min(tier, 7);
    if (exam && pass) tier = Math.max(tier, 8);
    const cs = {};
    items.forEach(it => { const c = cs[it.q.c] = cs[it.q.c] || [0, 0]; c[1]++; if (isOk(it)) c[0]++; });
    const rows = Object.keys(cs).sort((a, b) => cs[a][0] / cs[a][1] - cs[b][0] / cs[b][1]);
    const weak = rows.filter(k => cs[k][0] / cs[k][1] < 0.8).slice(0, 3);
    if (exam) {
      const best = store.get(M.key);
      if (!best || score > best.s) store.set(M.key, { s: score, d: new Date().toLocaleDateString('ja-JP') });
    }
    track('mock_exam_finish', { mode: S.mode, score, max, exam: M.key });
    const badge = !exam ? '' : M.pass.type === 'each'
      ? `<em class="${pass ? 'pass' : 'fail'}">${pass ? '合格基準到達' : '合格基準に未到達'}</em>`
      : `<em class="${pass ? 'pass' : 'fail'}">${pass ? '合格ライン到達' : '合格ラインまであと' + fmt(gap) + '点'}</em>`;
    const partRows = exam ? `<table class="mx-tbl"><thead><tr><th>${M.pass.type === 'each' ? '科目' : 'パート'}</th><th>正解</th><th>得点</th>${M.pass.type === 'each' ? '<th>基準</th>' : ''}</tr></thead><tbody>${partScore.map(x => `<tr><td>${esc(x.p.name)}</td><td>${x.ok} / ${x.p.items.length}</td><td>${fmt(x.s)} / ${fmt(x.p.max)}</td>${M.pass.type === 'each' ? `<td>${x.s >= x.p.max * M.pass.rate - 1e-9 ? '◯' : '×'}（${fmt(Math.ceil(x.p.max * M.pass.rate))}点）</td>` : ''}</tr>`).join('')}</tbody></table>` : '';
    const bars = rows.map(k => { const [r, n] = cs[k], pc = Math.round((r / n) * 100); return `<div class="mx-cb"><span>${esc(CATS[k][0])}</span><div><i class="${pc < 80 ? 'lo' : ''}" style="width:${pc}%"></i></div><b>${pc}%</b><small>${r}/${n}</small></div>`; }).join('');
    const link = k => { const g = CATS[k][1]; return g ? `　<a href="${g.charAt(0) === '/' ? g : `/guide/${g}/`}">${esc(M.weakLinkLabel || '関連ガイド')}</a>` : ''; };
    const weakHtml = weak.length ? `<div class="mx-weak"><b>重点的に復習したい${esc(M.catLabel)}</b><ul>${weak.map(k => `<li>${esc(CATS[k][0])}${link(k)}　<button class="mx-lnk" data-cat="${k}">この${esc(M.catLabel)}を10問練習</button></li>`).join('')}</ul></div>` : '';
    const review = items.map((it, i) => `<li class="${isOk(it) ? 'ok' : 'ng'}"><p class="mx-rq"><span>${i + 1}</span>${esc(it.q.q)}</p>${it.t === 'multi' || (it.t === 'mc' && it.opts.length > 4) ? `<ol class="mx-ro">${it.opts.map(o => `<li>${esc(o)}</li>`).join('')}</ol>` : ''}<p>あなたの回答：${esc(text(it, 'pick'))}${isOk(it) ? '' : `／正解：<b>${esc(text(it, 'ans'))}</b>`}</p><p class="mx-re">${esc(it.q.e)}${it.q.r ? `（根拠：${esc(it.q.r)}）` : ''}</p></li>`).join('');
    root.innerHTML = `<div class="mx-box mx-res">
<p class="mx-step">${exam ? esc(M.resultTitle) : esc(S.parts[0].name) + ' 10問の結果'}</p>
<div class="mx-hero mx-t${tier}">${faceSvg(tier)}<div><div class="mx-score"><b>${fmt(score)}</b><span>/ ${fmt(max)}${exam ? '点' : '問'}</span>${badge}</div><p class="mx-msg"><b>${MOODS[tier][0]}</b>${MOODS[tier][1]}</p></div></div>
${exam && M.note ? `<p class="mx-note">${esc(M.note)}</p>` : ''}
${partRows}
<h3>${esc(M.catLabel)}別の正答率</h3><div class="mx-cbs">${bars}</div>
${weakHtml}
<div class="mx-again"><button class="btn pri" data-go="${S.mode}"${S.cat ? ` data-c="${S.cat}"` : ''}>もう一度挑戦する</button><button class="btn sec" data-go="home">メニューに戻る</button></div>
<details class="mx-rv"><summary>全問の解答と解説を見る（不正解 ${items.filter(it => !isOk(it)).length}問）</summary><label class="mx-only"><input type="checkbox" id="mx-ng"> 不正解だけ表示</label><ol>${review}</ol></details>
</div>`;
    const ng = root.querySelector('#mx-ng');
    if (ng) ng.onchange = () => root.querySelector('.mx-rv > ol').classList.toggle('ngonly', ng.checked);
    root.querySelectorAll('.mx-lnk').forEach(b => b.onclick = () => startPractice('cat', b.dataset.cat));
    root.scrollIntoView({ block: 'start' });
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const go = b.dataset.go;
    if (go === 'exam') startExam();
    else if (go === 'cat') startPractice('cat', b.dataset.c || root.querySelector('#mx-cat').value);
    else if (go === 'rand') startPractice('rand');
    else home();
  });
  document.addEventListener('keydown', e => {
    if (!S || e.target.closest('input,select,textarea')) return;
    const n = parseInt(e.key, 10), btn = root.querySelectorAll('.mx-opt:not([disabled])')[n - 1];
    if (btn) btn.click();
  });
  home();
  try {
    const c = new URLSearchParams(location.search).get('c');
    if (c && CATS[c]) { startPractice('cat', c); root.scrollIntoView({ block: 'start' }); }
  } catch (e) {}
})();
