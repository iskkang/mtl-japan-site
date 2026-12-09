// Mock exam (貿易実務 C級レベル) — question bank and category labels.
// Questions are original; only the exam format (4 parts, time limits, 80% pass line) follows the public outline.
import q1 from './q1.mjs';
import q2 from './q2.mjs';
import q3 from './q3.mjs';
import q4 from './q4.mjs';
import q5 from './q5.mjs';
import q6 from './q6.mjs';

export const BANK = [...q1, ...q2, ...q3, ...q4, ...q5, ...q6];

// category key → [label, related guide slug or '']
export const CATS = {
  flow: ['貿易の流れ・契約', ''],
  terms: ['インコタームズ', 'incoterms'],
  docs: ['貿易書類', 'freight-cost'],
  pay: ['決済・外国為替', ''],
  ins: ['貨物保険・貿易保険', ''],
  sea: ['海上輸送', 'freight-cost'],
  air: ['航空貨物', 'cbm-calculator'],
  cust: ['通関・関税・EPA', 'epa-origin'],
  env: ['環境・安全保障貿易管理', ''],
  mkt: ['マーケティング', ''],
};

// Exam parts, in order. pt = points per question (part total / count).
export const PARTS = [
  { t: 'tf', name: '第1問 正誤式（○×）', n: 20, min: 15, pt: 1.5 },
  { t: 'mc', name: '第2問 選択式（四択）', n: 20, min: 20, pt: 2.25 },
  { t: 'fill', name: '第3問 語群選択式', n: 10, min: 10, pt: 3 },
  { t: 'tri', name: '第4問 三答択一式', n: 15, min: 15, pt: 3 },
];
