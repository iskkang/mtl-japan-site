// Mock exam app for /guide/mock-exam/. Reads window.MTLX = { q, cats, parts } from bank.js.
(function () {
  const X = window.MTLX, root = document.getElementById('mx');
  if (!X || !root) return;
  const CATS = X.cats, PARTS = X.parts, BANK = X.q;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  const fmt = n => (Math.round(n * 100) / 100).toLocaleString('ja-JP');
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const track = (name, p) => { try { if (window.gtag) gtag('event', name, p); } catch (e) {} };

  // Turn a bank question into a presented item: options shuffled (numeric lists keep their order).
  function present(q) {
    if (q.t === 'tf') return { q, opts: ['○ 正しい', '× 誤り'], ans: q.a ? 0 : 1, pick: null };
    const idx = q.o.map((_, i) => i), numeric = q.o.every(o => /^[\d.,]/.test(o));
    const order = numeric ? idx : shuffle(idx);
    return { q, opts: order.map(i => q.o[i]), ans: order.indexOf(q.a), pick: null };
  }

  // Pick n questions of a type, spread across categories (round-robin), then shuffle.
  function sample(pool, n) {
    const by = {};
    shuffle(pool).forEach(q => (by[q.c] = by[q.c] || []).push(q));
    const keys = shuffle(Object.keys(by)), out = [];
    while (out.length < n && keys.some(k => by[k].length)) for (const k of keys) { if (out.length >= n) break; if (by[k].length) out.push(by[k].pop()); }
    return shuffle(out);
  }

  let S = null, timer = null;

  // ── start screen ──
  function home() {
    clearInterval(timer); S = null;
    const best = store.get('mtljp-exam-best');
    const catOpts = Object.keys(CATS).map(k => `<option value="${k}">${esc(CATS[k][0])}（${BANK.filter(q => q.c === k).length}問）</option>`).join('');
    root.innerHTML = `<div class="mx-modes">
<div class="mx-card mx-main"><span class="mx-tag">本番形式</span><h3>模擬試験 65問・60分</h3>
<p>正誤式20問・選択式20問・語群選択式10問・三答択一式15問。パートごとに制限時間があり、150点満点で採点します。</p>
${best ? `<p class="mx-best">これまでの最高点：<b>${fmt(best.s)}点</b>（${esc(best.d)}）</p>` : ''}
<button class="btn pri" data-go="exam">模擬試験を始める</button></div>
<div class="mx-card"><span class="mx-tag soft">練習</span><h3>分野別 10問</h3><p>1問ずつ答えて、すぐに正解と解説を確認できます。</p>
<label class="mx-sel">分野<select id="mx-cat">${catOpts}</select></label>
<button class="btn sec" data-go="cat">この分野で練習する</button></div>
<div class="mx-card"><span class="mx-tag soft">練習</span><h3>ランダム 10問</h3><p>全分野・全形式から10問。すき間時間の腕試しに。</p>
<button class="btn sec" data-go="rand">ランダムで始める</button></div>
</div>`;
  }

  function startExam() {
    const parts = PARTS.map(p => ({ ...p, items: sample(BANK.filter(q => q.t === p.t), p.n).map(present) }));
    S = { mode: 'exam', parts, pi: 0, qi: 0, left: 0, started: false };
    track('mock_exam_start', { mode: 'exam' });
    partIntro();
  }
  function startPractice(mode, cat) {
    const pool = cat ? BANK.filter(q => q.c === cat) : BANK;
    const items = shuffle(pool).slice(0, 10).map(present);
    S = { mode, cat, parts: [{ name: cat ? CATS[cat][0] : 'ランダム', items, pt: 1 }], pi: 0, qi: 0 };
    track('mock_exam_start', { mode, cat: cat || 'all' });
    question();
  }

  function partIntro() {
    clearInterval(timer);
    const p = S.parts[S.pi];
    root.innerHTML = `<div class="mx-box mx-intro"><p class="mx-step">${S.pi + 1} / ${S.parts.length}</p><h3>${esc(p.name)}</h3>
<p>${p.n}問・制限時間${p.min}分・配点${fmt(p.n * p.pt)}点（1問${fmt(p.pt)}点）</p>
<p class="mx-note">時間内なら前の問題に戻って答えを変えられます。時間切れになると、未回答の問題は不正解として次のパートに進みます。</p>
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

  function question() {
    const p = S.parts[S.pi], it = p.items[S.qi], q = it.q, exam = S.mode === 'exam', done = !exam && it.pick !== null;
    const total = p.items.length, answered = p.items.filter(x => x.pick !== null).length;
    let body = esc(q.q);
    if (q.t === 'fill') body = body.replace('（　）', '<span class="mx-blank">（　　　）</span>');
    const opts = it.opts.map((o, i) => {
      let cls = it.pick === i ? ' sel' : '';
      if (done) cls += i === it.ans ? ' ok' : (it.pick === i ? ' ng' : '');
      return `<button class="mx-opt${cls}" data-i="${i}"${done ? ' disabled' : ''}><span class="mx-k">${q.t === 'tf' ? '' : (i + 1)}</span>${esc(o)}</button>`;
    }).join('');
    const fb = done ? `<div class="mx-fb ${it.pick === it.ans ? 'ok' : 'ng'}" role="status"><b>${it.pick === it.ans ? '正解' : '不正解'}</b>${it.pick === it.ans ? '' : `　正解：${esc(it.opts[it.ans])}`}<p>${esc(q.e)}</p>${guide(q)}</div>` : '';
    const last = S.qi === total - 1;
    const nav = exam
      ? `<div class="mx-nav"><button class="btn sec" id="mx-prev"${S.qi ? '' : ' disabled'}>前へ</button>${last ? `<button class="btn pri" id="mx-end">${S.pi < S.parts.length - 1 ? 'このパートを終えて次へ' : '解答を終了して採点'}</button>` : `<button class="btn pri" id="mx-next">次へ</button>`}</div>`
      : `<div class="mx-nav">${done ? `<button class="btn pri" id="mx-next">${last ? '結果を見る' : '次の問題へ'}</button>` : ''}</div>`;
    const dots = exam ? `<div class="mx-dots">${p.items.map((x, i) => `<button class="${x.pick !== null ? 'a' : ''}${i === S.qi ? ' c' : ''}" data-j="${i}" aria-label="${i + 1}問目">${i + 1}</button>`).join('')}</div>` : '';
    root.innerHTML = `<div class="mx-box">
<div class="mx-bar"><span>${esc(p.name)}</span><span>${S.qi + 1} / ${total}${exam ? `（回答済 ${answered}）` : ''}</span>${exam ? `<span class="mx-time" id="mx-time">${mmss(S.left)}</span>` : `<span class="mx-cat">${esc(CATS[q.c][0])}</span>`}</div>
<div class="mx-prog"><i style="width:${((S.qi + 1) / total) * 100}%"></i></div>
<p class="mx-q">${body}</p>
<div class="mx-opts${q.t === 'tf' ? ' tf' : ''}">${opts}</div>${fb}${nav}${dots}</div>`;
    root.querySelectorAll('.mx-opt').forEach(b => b.onclick = () => choose(+b.dataset.i));
    const on = (id, f) => { const e = root.querySelector(id); if (e) e.onclick = f; };
    on('#mx-prev', () => { S.qi--; question(); });
    on('#mx-next', () => { if (S.qi < total - 1) { S.qi++; question(); } else if (exam) nextPart(); else results(); });
    on('#mx-end', () => { const un = p.items.filter(x => x.pick === null).length; if (!un || confirmEnd(un)) nextPart(); });
    root.querySelectorAll('.mx-dots button').forEach(b => b.onclick = () => { S.qi = +b.dataset.j; question(); });
    root.querySelector('.mx-q').scrollIntoView({ block: 'nearest' });
  }
  function confirmEnd(un) {
    // In-page confirmation (no browser dialog): first click warns, second click proceeds.
    const b = root.querySelector('#mx-end');
    if (b.dataset.warned) return true;
    b.dataset.warned = '1'; b.textContent = `未回答が${un}問あります。もう一度押すと次へ進みます`;
    return false;
  }
  function choose(i) {
    const it = S.parts[S.pi].items[S.qi];
    if (S.mode !== 'exam' && it.pick !== null) return;
    it.pick = i;
    if (S.mode === 'exam' && S.qi < S.parts[S.pi].items.length - 1) { S.qi++; }
    question();
  }
  function guide(q) {
    const g = q.g || CATS[q.c][1];
    return g ? `<a class="mx-link" href="/guide/${g}/">関連する実務ガイドを読む →</a>` : '';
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
    const sad = `<path d="M34 33 L47 37 M73 37 L86 33" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" transform="rotate(180 60 35)"/>`;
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
      xeye(42) + xeye(78) + mouths.zig,                                  // 0 奈落
      worry + shut(42) + shut(78) + drops(2) + mouths.wail,              // 1 号泣
      worry + eyeDot(42) + eyeDot(78) + drops(1) + mouths.frown,         // 2 涙目
      worry + eyeDot(42) + eyeDot(78) + mouths.frown,                    // 3 しょんぼり
      worry + eyeDot(42) + eyeDot(78) + mouths.o + `<path d="M97 30 q-5 8 0 11 q5 -3 0 -11Z" fill="${tear}"/>`, // 4 不安
      worry + eyeDot(42) + eyeDot(78) + mouths.wavy,                     // 5 困り顔
      eyeDot(42) + eyeDot(78) + mouths.smile,                            // 6 ほっと
      eyeDot(42) + eyeDot(78) + mouths.omega,                            // 7 にっこり
      eyeDot(42) + eyeDot(78) + mouths.open,                             // 8 うれしい
      happy(42) + happy(78) + mouths.big                                 // 9 大喜び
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
    const items = S.parts.flatMap(p => p.items.map(it => ({ ...it, pt: p.pt })));
    const right = items.filter(it => it.pick === it.ans);
    const exam = S.mode === 'exam';
    const score = exam ? right.reduce((s, it) => s + it.pt, 0) : right.length;
    const max = exam ? 150 : items.length;
    const pass = exam && score >= 120;
    const tier = tierOf((score / max) * 100);
    // category accuracy
    const cs = {};
    items.forEach(it => { const c = cs[it.q.c] = cs[it.q.c] || [0, 0]; c[1]++; if (it.pick === it.ans) c[0]++; });
    const rows = Object.keys(cs).sort((a, b) => cs[a][0] / cs[a][1] - cs[b][0] / cs[b][1]);
    const weak = rows.filter(k => cs[k][0] / cs[k][1] < 0.8).slice(0, 3);
    if (exam) {
      const best = store.get('mtljp-exam-best');
      if (!best || score > best.s) store.set('mtljp-exam-best', { s: score, d: new Date().toLocaleDateString('ja-JP') });
    }
    track('mock_exam_finish', { mode: S.mode, score, max });
    const partRows = exam ? `<table class="mx-tbl"><thead><tr><th>パート</th><th>正解</th><th>得点</th></tr></thead><tbody>${S.parts.map(p => { const r = p.items.filter(it => it.pick === it.ans).length; return `<tr><td>${esc(p.name)}</td><td>${r} / ${p.items.length}</td><td>${fmt(r * p.pt)} / ${fmt(p.items.length * p.pt)}</td></tr>`; }).join('')}</tbody></table>` : '';
    const bars = rows.map(k => { const [r, n] = cs[k], pc = Math.round((r / n) * 100); return `<div class="mx-cb"><span>${esc(CATS[k][0])}</span><div><i class="${pc < 80 ? 'lo' : ''}" style="width:${pc}%"></i></div><b>${pc}%</b><small>${r}/${n}</small></div>`; }).join('');
    const weakHtml = weak.length ? `<div class="mx-weak"><b>重点的に復習したい分野</b><ul>${weak.map(k => `<li>${esc(CATS[k][0])}${CATS[k][1] ? `　<a href="/guide/${CATS[k][1]}/">関連ガイド</a>` : ''}　<button class="mx-lnk" data-cat="${k}">この分野を10問練習</button></li>`).join('')}</ul></div>` : '';
    const review = items.map((it, i) => `<li class="${it.pick === it.ans ? 'ok' : 'ng'}"><p class="mx-rq"><span>${i + 1}</span>${esc(it.q.q)}</p><p>あなたの回答：${it.pick === null ? '未回答' : esc(it.opts[it.pick])}${it.pick === it.ans ? '' : `／正解：<b>${esc(it.opts[it.ans])}</b>`}</p><p class="mx-re">${esc(it.q.e)}</p></li>`).join('');
    root.innerHTML = `<div class="mx-box mx-res">
<p class="mx-step">${exam ? '模擬試験の結果' : esc(S.parts[0].name) + ' 10問の結果'}</p>
<div class="mx-hero mx-t${tier}">${faceSvg(tier)}<div><div class="mx-score"><b>${fmt(score)}</b><span>/ ${max}${exam ? '点' : '問'}</span>${exam ? `<em class="${pass ? 'pass' : 'fail'}">${pass ? '合格ライン到達' : '合格ラインまであと' + fmt(120 - score) + '点'}</em>` : ''}</div><p class="mx-msg"><b>${MOODS[tier][0]}</b>${MOODS[tier][1]}</p></div></div>
${exam ? '<p class="mx-note">合格ラインの目安は150点中120点（8割）です。本試験は貿易実務英語（50点）を含む200点満点で、合計160点を基準に合否が決まります。</p>' : ''}
${partRows}
<h3>分野別の正答率</h3><div class="mx-cbs">${bars}</div>
${weakHtml}
<div class="mx-again"><button class="btn pri" data-go="${S.mode}"${S.cat ? ` data-c="${S.cat}"` : ''}>もう一度挑戦する</button><button class="btn sec" data-go="home">メニューに戻る</button></div>
<details class="mx-rv"><summary>全問の解答と解説を見る（不正解 ${items.length - right.length}問）</summary><label class="mx-only"><input type="checkbox" id="mx-ng"> 不正解だけ表示</label><ol>${review}</ol></details>
</div>`;
    const ng = root.querySelector('#mx-ng');
    if (ng) ng.onchange = () => root.querySelector('.mx-rv ol').classList.toggle('ngonly', ng.checked);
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
})();
