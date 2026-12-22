'use strict';

/* =====================================================================
   Doomsday math (pure, no DOM)
   ===================================================================== */

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The doomsday you memorize in each month (Jan and Feb shift by one in leap years).
const MONTH_DOOMSDAY = [3, 28, 14, 4, 9, 6, 11, 8, 5, 10, 7, 12];

// Conway's own names for the day numbers.
const CONWAY_NAMES = ['Noneday', 'Oneday', 'Twosday', 'Treblesday', 'Foursday', 'Fiveday', 'Sixaday'];

const mod7 = (n) => ((n % 7) + 7) % 7;
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (m, leap) => [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
const pad2 = (n) => String(n).padStart(2, '0');
const rand = (n) => Math.floor(Math.random() * n);

function randomDate(fromYear, toYear) {
  const start = Date.UTC(fromYear, 0, 1);
  const end = Date.UTC(toYear, 11, 31);
  const days = Math.round((end - start) / 864e5) + 1;
  const d = new Date(start + Math.floor(Math.random() * days) * 864e5);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() };
}

function formatDate({ y, m, d }) {
  return `${MONTHS[m]} ${d}, ${y}`;
}

// The true answer, straight from the calendar.
function weekday({ y, m, d }) {
  const t = new Date(Date.UTC(2000, m, d));
  t.setUTCFullYear(y, m, d);
  return t.getUTCDay();
}

// Doomsday of the century's 00 year: 1600s Tue, 1700s Sun, 1800s Fri, 1900s Wed, then repeats.
const anchorDay = (century) => mod7(2 + 5 * (century % 4));

// The same answer worked out the way you'd do it in your head.
function doomsdaySteps({ y, m, d }) {
  const century = Math.floor(y / 100);
  const anchor = anchorDay(century);
  const yy = y % 100;
  const dozens = Math.floor(yy / 12);
  const rest = yy % 12;
  const leaps = Math.floor(rest / 4);
  const sum = anchor + dozens + rest + leaps;
  const yearDoomsday = mod7(sum);

  const leap = isLeap(y);
  const ref = MONTH_DOOMSDAY[m] + (leap && m < 2 ? 1 : 0);
  const offset = d - ref;
  const answer = mod7(yearDoomsday + offset);

  return { century, anchor, yy, dozens, rest, leaps, sum, yearDoomsday, leap, ref, offset, answer };
}

/* =====================================================================
   Flash cards (pure, no DOM)
   A deck is a list of templates { id, format, build }. Each format asks the same
   facts a different way. build() returns the card itself:
   { input, caption, prompt, answer, tip, yes / no (button labels), choices, reveal }
   input is one of: days, pad, padr (pad with a remainder key), yesno, month, choice
   ===================================================================== */

const dayLabel = (n) => `${DAYS[n]} (${n})`;
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th'}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const pick = (list) => list[rand(list.length)];
const refDay = (m, leap) => MONTH_DOOMSDAY[m] + (leap && m < 2 ? 1 : 0);

// Every doomsday in a month: the memorized one, plus or minus 7s.
function doomsdaysIn(m, leap) {
  const out = [];
  for (let d = refDay(m, leap) % 7 || 7; d <= daysInMonth(m, leap); d += 7) out.push(d);
  return out;
}

function nextLeap(y) {
  let z = y + 1;
  while (!isLeap(z)) z += 1;
  return z;
}

const weekNote = (r) => (r >= 7 ? ` In the week, that’s ${r % 7} (${r} − ${r - (r % 7)}).` : '');

const ANCHOR_TIPS = [
  '“Y-Tue-K”: 2000 is a Tuesday, and so is 1600, 400 years earlier.',
  'Two days back from Tuesday: the 1700s and 2100s are Sunday.',
  'Two more days back: the 1800s and 2200s are Friday.',
  '“We-in-dis-day”: the 1900s, and the 2300s, are Wednesday.',
];

function monthTip(m) {
  if ([3, 5, 7, 9, 11].includes(m)) return `Even months double up: ${MONTHS[m]} ${m + 1} is ${m + 1}/${m + 1}.`;
  if (m === 4 || m === 8) return '“Working 9 to 5 at 7-Eleven”: May 9 is 5/9, and Sep 5 is 9/5.';
  if (m === 6 || m === 10) return '“Working 9 to 5 at 7-Eleven”: Jul 11 is 7/11, and Nov 7 is 11/7.';
  if (m === 2) return 'Pi Day: Mar 14 is 3/14.';
  if (m === 0) return 'Jan 3 in common years, Jan 4 in leap years: three years in four it’s the 3rd, the fourth year it’s the 4th.';
  return 'The last day of February: the 28th, or the 29th in leap years.';
}

const twelveTip = (n) => `12 × ${n} = 10 × ${n} + 2 × ${n} = ${10 * n} + ${2 * n} = ${12 * n}.`;

function mod7Tip(n) {
  const r = n % 7;
  const name = `${DAYS[r]} (“${CONWAY_NAMES[r]}”)`;
  if (n < 7) return `${n} is already under 7: ${name}.`;
  if (r === 0) return `${n} is ${n / 7} × 7 with nothing left over: ${name}.`;
  return `${n} − ${n - r} = ${r}: ${name}.`;
}

function offsetTip(d, off) {
  const k = Math.abs(off);
  const r = k % 7;
  const sign = off > 0 ? '+' : '−';
  const head = k >= 7
    ? `${k} − ${k - r} = ${r}, so ${DAYS[d]} ${sign} ${k} is ${DAYS[d]} ${sign} ${r}`
    : `${DAYS[d]} ${sign} ${k}`;
  const back = off < 0 && r ? ` Going back ${r} is the same as going forward ${7 - r}.` : '';
  return `${head}: ${dayLabel(mod7(d + off))}.${back}`;
}

function diffTip(a, b) {
  const r = a - b;
  let how = '';
  if (b >= 10) {
    const tens = b - (b % 10);
    const ones = b % 10;
    how = ones ? ` Take off ${tens}, then ${ones}: ${a} → ${a - tens} → ${r}.` : '';
  } else if (a >= 10 && a % 10 > 0 && a % 10 < b) {
    const ones = a % 10;
    how = ` Go down to ${a - ones} first, then ${b - ones} more: ${a} → ${a - ones} → ${r}.`;
  }
  return `${a} − ${b} = ${r}.${how}${weekNote(r)}`;
}

function countUpTip(b, a) {
  const r = a - b;
  const ten = Math.ceil((b + 1) / 10) * 10;
  const how = b % 10 && ten < a
    ? `Count up from ${b}: ${ten - b} gets you to ${ten}, then ${a - ten} more. ${ten - b} + ${a - ten} = ${r}.`
    : `${b} + ${r} = ${a}.`;
  return how + weekNote(r);
}

function divTip(yy) {
  const q = Math.floor(yy / 12);
  const r = yy % 12;
  const leaps = r >= 4 ? ` Then ${r} ÷ 4 = ${plural(Math.floor(r / 4), 'leap year')} in the remainder.` : '';
  return `12 × ${q} = ${12 * q}, and ${yy} − ${12 * q} = ${r}.${leaps}`;
}

function sumTip(nums, total) {
  const [a, b, c, d] = nums;
  const pairs = `${a} + ${b} = ${a + b}, ${c} + ${d} = ${c + d}, ${a + b} + ${c + d} = ${total}.`;
  let acc = a % 7;
  const steps = [a >= 7 ? `${a} → ${acc}` : null];
  for (const n of [b, c, d]) {
    const s = acc + n;
    steps.push(`${acc} + ${n} = ${s}${s >= 7 ? ` → ${s % 7}` : ''}`);
    acc = s % 7;
  }
  return `${pairs} Or drop 7s as you go: ${steps.filter(Boolean).join(', ')}. That’s the same day as ${total}.`;
}

function yearNumberTip(s) {
  const yy = `’${pad2(s.yy)}`;
  const total = s.dozens + s.rest + s.leaps;
  if (!s.rest) return `${yy} is exactly ${s.dozens} dozen, with nothing left over: ${s.dozens} + 0 + 0 = ${total}.`;
  return `${yy} is ${s.dozens} dozen (${12 * s.dozens}) with ${s.rest} left over, and ${s.rest} ÷ 4 = ${plural(s.leaps, 'leap year')}. ${s.dozens} + ${s.rest} + ${s.leaps} = ${total}.`;
}

function leapTip(y) {
  const yy = y % 100;
  const verdict = (leap) => (leap ? `so ${y} is a leap year` : `so ${y} is not a leap year`);
  if (yy === 0) {
    const c = y / 100;
    if (c % 2) return `${y} ends in 00, so use the first two digits. ${c} is odd, ${verdict(false)}.`;
    const h = c / 2;
    return `${y} ends in 00, so use the first two digits: ${c} ÷ 2 = ${h}, which is ${h % 2 ? 'odd' : 'even'}, ${verdict(h % 2 === 0)}.`;
  }
  if (yy % 2) return `${pad2(yy)} is odd, ${verdict(false)}.`;
  const h = yy / 2;
  return `${pad2(yy)} ÷ 2 = ${h}, which is ${h % 2 ? 'odd' : 'even'}, ${verdict(h % 2 === 0)}.`;
}

function divisible4Tip(n) {
  if (n % 2) return `${n} is odd, so it isn’t divisible by 4.`;
  const h = n / 2;
  return `${n} ÷ 2 = ${h}, which is ${h % 2 ? 'odd' : 'even'}, so ${n} is ${h % 2 ? 'not ' : ''}divisible by 4.`;
}

function nextLeapTip(y) {
  const cand = y + 4 - (y % 4);
  if (isLeap(cand)) return `The next multiple of 4 after ${y} is ${cand}, and that’s a leap year.`;
  return `The next multiple of 4 is ${cand}, but a 00 year is a leap year only when its first two digits divide by 4, and ${cand / 100} doesn’t. So it’s ${nextLeap(y)}.`;
}

const DECKS = {
  anchors() {
    const cards = [];
    for (let c = 16; c <= 23; c++) {
      const day = anchorDay(c);
      const tip = `The ${c}00s anchor is ${dayLabel(day)}. ${ANCHOR_TIPS[c % 4]}`;
      cards.push({
        id: `c${c}`,
        format: 'century',
        build: () => ({ input: 'days', caption: 'Century anchor day', prompt: `${c}00s`, answer: day, tip }),
      });
      cards.push({
        id: `y${c}`,
        format: 'year',
        build: () => {
          const y = c * 100 + rand(100);
          return { input: 'days', caption: 'Anchor day for its century', prompt: String(y), answer: day, tip: `${y} is in the ${c}00s. ${tip}` };
        },
      });
    }
    // Day to century: one right answer among four centuries in a row.
    for (const block of [16, 20]) {
      const options = [block, block + 1, block + 2, block + 3];
      for (const c of options) {
        const day = anchorDay(c);
        const twin = c < 20 ? c + 4 : c - 4;
        cards.push({
          id: `r${c}`,
          format: 'reverse',
          build: () => ({
            input: 'choice',
            caption: 'Which century has this anchor?',
            prompt: DAYS[day],
            answer: c,
            choices: options.map((o) => ({ value: o, label: `${o}00s` })),
            tip: `${DAYS[day]} is the anchor for the ${Math.min(c, twin)}00s and the ${Math.max(c, twin)}00s. ${ANCHOR_TIPS[c % 4]}`,
          }),
        });
      }
    }
    return cards;
  },

  months() {
    const cards = [];
    MONTHS.forEach((mon, m) => {
      // Month to its doomsday (Jan and Feb once for each kind of year).
      for (const leap of m < 2 ? [false, true] : [false]) {
        const day = refDay(m, leap);
        cards.push({
          id: `f${m}${leap ? 'L' : ''}`,
          format: 'forward',
          build: () => ({
            input: 'pad',
            caption: m < 2 ? `Doomsday in a ${leap ? 'leap' : 'common'} year` : 'Month doomsday',
            prompt: MONTHS_LONG[m],
            answer: String(day),
            tip: `${mon} ${day}. ${monthTip(m)}`,
          }),
        });
      }

      const day = refDay(m, false);
      const all = doomsdaysIn(m, false);

      // Doomsday date to its month. In a common year every month's date is different.
      cards.push({
        id: `r${m}`,
        format: 'reverse',
        build: () => ({ input: 'month', caption: 'Whose doomsday? (common year)', prompt: `The ${ordinal(day)}`, answer: m, tip: `${mon} ${day}. ${monthTip(m)}` }),
      });

      // Any date 7, 14 or 21 days from the doomsday is one too.
      cards.push({
        id: `i${m}`,
        format: 'is',
        build: () => {
          let d;
          if (Math.random() < 0.5) d = pick(all);
          else do { d = 1 + rand(daysInMonth(m, false)); } while (all.includes(d));
          const yes = all.includes(d);
          const gap = d - day;
          const tip = gap === 0
            ? `${mon} ${day} is the month’s doomsday. ${monthTip(m)}`
            : `${mon} ${day} is the doomsday, and the ${ordinal(d)} is ${plural(Math.abs(gap), 'day')} ${gap > 0 ? 'later' : 'earlier'}. ${yes ? 'That’s a multiple of 7, so it’s a doomsday too.' : 'That isn’t a multiple of 7.'}`;
          return {
            input: 'yesno',
            yes: 'Doomsday',
            no: 'Not a doomsday',
            caption: m < 2 ? 'A doomsday? (common year)' : 'Is this a doomsday?',
            prompt: `${mon} ${d}`,
            answer: yes ? 'yes' : 'no',
            reveal: `${mon} ${d} is ${yes ? '' : 'not '}a doomsday.`,
            tip,
          };
        },
      });

      // Jump to the nearest doomsday, so you count only a few days.
      cards.push({
        id: `n${m}`,
        format: 'nearest',
        build: () => {
          let d;
          do { d = 1 + rand(daysInMonth(m, false)); } while (all.includes(d));
          const best = all.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));
          return {
            input: 'pad',
            caption: m < 2 ? 'Closest doomsday (common year)' : 'Closest doomsday that month',
            prompt: `${mon} ${d}`,
            answer: String(best),
            tip: `${MONTHS_LONG[m]}’s doomsdays: ${all.join(', ')}. The ${ordinal(best)} is ${plural(Math.abs(best - d), 'day')} from the ${ordinal(d)}.`,
          };
        },
      });
    });
    return cards;
  },

  twelves() {
    return [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => {
      const p = 12 * n;
      const why = twelveTip(n);
      const fill = 'Fill in the missing number';
      return [
        { id: `m${n}`, format: 'times', build: () => ({ input: 'pad', caption: 'Multiply', prompt: Math.random() < 0.5 ? `12 × ${n}` : `${n} × 12`, answer: String(p), tip: why }) },
        { id: `d${n}`, format: 'divide', build: () => ({ input: 'pad', caption: 'Divide', prompt: `${p} ÷ 12`, answer: String(n), tip: `${why} So ${p} ÷ 12 = ${n}.` }) },
        { id: `f${n}`, format: 'factor', build: () => ({ input: 'pad', caption: fill, prompt: Math.random() < 0.5 ? `12 × ? = ${p}` : `? × 12 = ${p}`, answer: String(n), tip: `${why} So the missing number is ${n}.` }) },
        { id: `q${n}`, format: 'divisor', build: () => ({ input: 'pad', caption: fill, prompt: `${p} ÷ ? = 12`, answer: String(n), tip: `${why} So ${p} ÷ ${n} = 12.` }) },
      ];
    });
  },

  mod7() {
    const cards = Array.from({ length: 50 }, (_, n) => ({
      id: `n${n}`,
      format: 'number',
      build: () => ({ input: 'days', caption: 'Which day is this number?', prompt: String(n), answer: n % 7, tip: mod7Tip(n) }),
    }));
    for (let d = 0; d < 7; d++) {
      // Day to number: exactly one of seven numbers in a row lands on each day.
      cards.push({
        id: `r${d}`,
        format: 'reverse',
        build: () => {
          const start = 7 + rand(36);
          const options = Array.from({ length: 7 }, (_, i) => start + i);
          const x = options.find((v) => v % 7 === d);
          return { input: 'choice', caption: 'Which number is this day?', prompt: DAYS[d], answer: x, choices: options.map((v) => ({ value: v, label: String(v) })), tip: mod7Tip(x) };
        },
      });
      // Day plus or minus a count: the last step of every date.
      for (const dir of [1, -1]) {
        cards.push({
          id: `o${d}${dir > 0 ? 'f' : 'b'}`,
          format: 'offset',
          build: () => {
            const k = dir > 0 ? 2 + rand(29) : 2 + rand(20);
            return {
              input: 'days',
              caption: dir > 0 ? 'Count forward' : 'Count back',
              prompt: `${DAYS[d].slice(0, 3)} ${dir > 0 ? '+' : '−'} ${k}`,
              answer: mod7(d + dir * k),
              tip: offsetTip(d, dir * k),
            };
          },
        });
      }
    }
    return cards;
  },
};

// A day of the month and that month's doomsday, bigger number first.
function realisticPair() {
  const m = rand(12);
  const leap = Math.random() < 0.25;
  const ref = refDay(m, leap);
  let d;
  do { d = 1 + rand(daysInMonth(m, leap)); } while (d === ref);
  return { m, a: Math.max(d, ref), b: Math.min(d, ref) };
}

const MATH = {
  diff() {
    const { m, a, b } = realisticPair();
    const base = { type: 'diff', input: 'pad', answer: String(a - b) };
    switch (rand(3)) {
      case 0: return { ...base, id: `diff-${a}-${b}`, caption: 'Subtract', prompt: `${a} − ${b}`, tip: diffTip(a, b) };
      case 1: return { ...base, id: `up-${a}-${b}`, caption: 'Fill in the missing number', prompt: `${b} + ? = ${a}`, tip: countUpTip(b, a) };
      default: return { ...base, id: `apart-${m}-${a}-${b}`, caption: 'How many days apart?', prompt: `${MONTHS[m]} ${b} to ${a}`, tip: diffTip(a, b) };
    }
  },

  div() {
    const yy = 12 + rand(88);
    const q = Math.floor(yy / 12);
    const r = yy % 12;
    const base = { type: 'div', input: 'pad', tip: divTip(yy) };
    switch (rand(4)) {
      case 0: return { ...base, id: `div-${yy}`, input: 'padr', caption: 'Divide, with remainder', prompt: `${yy} ÷ 12`, answer: `${q}r${r}` };
      case 1: return { ...base, id: `dozens-${yy}`, caption: 'How many whole 12s fit?', prompt: String(yy), answer: String(q) };
      case 2: return { ...base, id: `left-${yy}`, caption: 'Just the remainder', prompt: `${yy} ÷ 12`, answer: String(r) };
      default: return Math.random() < 0.5
        ? { ...base, id: `fillr-${yy}`, caption: 'Fill in the missing number', prompt: `12 × ${q} + ? = ${yy}`, answer: String(r) }
        : { ...base, id: `fillq-${yy}`, caption: 'Fill in the missing number', prompt: `12 × ? + ${r} = ${yy}`, answer: String(q) };
    }
  },

  // The numbers you add for a real year: anchor, dozens, remainder, leap years.
  sum() {
    const y = 1600 + rand(800);
    const s = doomsdaySteps({ y, m: 0, d: 1 });
    const nums = [s.anchor, s.dozens, s.rest, s.leaps];
    const total = nums.reduce((a, b) => a + b, 0);
    switch (rand(3)) {
      case 0: return { id: `sum-${y}`, type: 'sum', input: 'pad', caption: `Add (from the year ${y})`, prompt: nums.join(' + '), answer: String(total), tip: sumTip(nums, total) };
      case 1: return { id: `sumday-${y}`, type: 'sum', input: 'days', caption: 'Add, then find the day', prompt: nums.join(' + '), answer: total % 7, tip: `${nums.join(' + ')} = ${total}. ${mod7Tip(total)}` };
      default: return { id: `yr-${s.yy}`, type: 'sum', input: 'pad', caption: 'Dozens + left over + leap years', prompt: `’${pad2(s.yy)}`, answer: String(s.dozens + s.rest + s.leaps), tip: yearNumberTip(s) };
    }
  },

  leap() {
    switch (rand(3)) {
      case 0: {
        // Roughly half leap years, with the occasional 00 year.
        const roll = Math.random();
        let y;
        if (roll < 0.1) y = (16 + rand(8)) * 100;
        else if (roll < 0.55) do { y = 1600 + 4 * rand(200); } while (y % 100 === 0);
        else do { y = 1600 + rand(800); } while (y % 4 === 0);
        const leap = isLeap(y);
        return { id: `leap-${y}`, type: 'leap', input: 'yesno', yes: 'Leap year', no: 'Not a leap year', caption: 'Leap year?', prompt: String(y), answer: leap ? 'yes' : 'no', reveal: `${y} is ${leap ? '' : 'not '}a leap year.`, tip: leapTip(y) };
      }
      case 1: {
        let n;
        if (Math.random() < 0.5) n = 4 * (3 + rand(22));
        else do { n = 10 + rand(90); } while (n % 4 === 0);
        const yes = n % 4 === 0;
        return { id: `div4-${n}`, type: 'leap', input: 'yesno', yes: 'Divisible by 4', no: 'Not divisible', caption: 'Divisible by 4?', prompt: String(n), answer: yes ? 'yes' : 'no', reveal: `${n} is ${yes ? '' : 'not '}divisible by 4.`, tip: divisible4Tip(n) };
      }
      default: {
        // Sometimes just before a 00 year, where the century rule kicks in.
        const y = Math.random() < 0.25 ? pick([17, 18, 19, 21, 22, 23]) * 100 - 1 - rand(3) : 1600 + rand(795);
        return { id: `next-${y}`, type: 'leap', input: 'pad', caption: 'Next leap year after', prompt: String(y), answer: String(nextLeap(y)), tip: nextLeapTip(y) };
      }
    }
  },
};

function checkAnswer(card, value) {
  if (value === null || value === undefined || value === '') return false;
  if (card.input === 'pad') return Number(value) === Number(card.answer);
  if (card.input === 'padr') {
    const [q, r] = String(value).split('r');
    const [aq, ar] = card.answer.split('r');
    return q !== '' && r !== undefined && r !== '' && Number(q) === Number(aq) && Number(r) === Number(ar);
  }
  return value === card.answer;
}

function answerText(card) {
  switch (card.input) {
    case 'days': return dayLabel(card.answer);
    case 'month': return MONTHS_LONG[card.answer];
    case 'choice': return card.choices.find((c) => c.value === card.answer).label;
    case 'yesno': return card.answer === 'yes' ? card.yes : card.no;
    default: return card.answer.replace('r', ' r ');
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    DAYS, MONTHS, MONTH_DOOMSDAY, randomDate, formatDate, weekday, doomsdaySteps, anchorDay, isLeap,
    DECKS, MATH, checkAnswer, answerText, mod7Tip, diffTip, divTip, sumTip, leapTip,
    offsetTip, countUpTip, yearNumberTip, divisible4Tip, nextLeapTip, nextLeap, doomsdaysIn,
  };
}

/* =====================================================================
   App
   ===================================================================== */

if (typeof document !== 'undefined') {
  // Year ranges for the Dates tab: wide spans, single centuries, and decades of the 1900s and 2000s.
  const RANGE_GROUPS = [
    ['Wide', [[1600, 2399], [1800, 2199], [1900, 2099]]],
    ['Centuries', [16, 17, 18, 19, 20, 21, 22, 23].map((c) => [c * 100, c * 100 + 99, `${c * 100}s`])],
    ['Decades', Array.from({ length: 20 }, (_, i) => 1900 + i * 10).map((y) => [y, y + 9, y % 100 ? `${y}s` : `${y}–${y + 9}`])],
  ];
  const RANGES = {};
  for (const [, list] of RANGE_GROUPS) for (const [a, b] of list) RANGES[`${a}-${b}`] = [a, b];
  const YEAR_MIN = 1583; // the first full year of the Gregorian calendar
  const YEAR_MAX = 9999;

  const $ = (id) => document.getElementById(id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const store = {
    load(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    save(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
    },
  };

  function fmtClock(ms) {
    const cs = Math.floor(ms / 10);
    const m = Math.floor(cs / 6000);
    const s = Math.floor((cs % 6000) / 100);
    const c = cs % 100;
    return `${m}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
  }

  const fmtSeconds = (ms) => `${(ms / 1000).toFixed(2)} s`;

  function statsHTML(s, withBest) {
    if (!s.total) return 'No answers yet';
    const recent = s.times.slice(-20);
    const parts = [
      `<span><b>${s.right ?? s.correct}/${s.total}</b> right</span>`,
      `<span><b>${s.streak}</b> in a row</span>`,
    ];
    if (recent.length) parts.push(`<span><b>${(recent.reduce((a, b) => a + b, 0) / recent.length / 1000).toFixed(1)} s</b> average</span>`);
    if (withBest && s.best !== null) parts.push(`<span><b>${(s.best / 1000).toFixed(1)} s</b> best</span>`);
    return parts.join('');
  }

  /* ---------------------------------------------------------------
     Dates screen: the full-date trainer
     --------------------------------------------------------------- */

  const els = {
    sheet: $('sheet'),
    range: $('range'),
    clock: $('clock'),
    date: $('date'),
    verdict: $('verdict'),
    days: [...document.querySelectorAll('#sheet .day')],
    next: $('next'),
    steps: $('steps'),
    stats: $('stats'),
    rangeSelect: $('range-select'),
    rangeCustom: $('range-custom'),
    rangeFrom: $('range-from'),
    rangeTo: $('range-to'),
    reset: $('reset'),
    cheats: $('cheats'),
    cheatBlocks: [...document.querySelectorAll('.cheat')],
    switches: [...document.querySelectorAll('.switch[data-cheat]')],
    gridDoomsdays: $('grid-doomsdays'),
    gridTwelves: $('grid-twelves'),
    gridAnchors: $('grid-anchors'),
    settings: $('settings'),
    settingsTop: document.querySelector('.settings__top'),
    openSettings: $('open-settings'),
    settingsDone: $('settings-done'),
    tip: $('install-tip'),
    tipClose: $('install-tip-close'),
  };

  const freshStats = () => ({ total: 0, correct: 0, streak: 0, bestStreak: 0, best: null, times: [] });
  let stats = store.load('dd-stats', freshStats());
  let rangeKey = store.load('dd-range', '1600-2399');
  if (!RANGES[rangeKey] && rangeKey !== 'custom') rangeKey = '1600-2399';
  let customRange = store.load('dd-range-custom', [1990, 1999]);
  const currentRange = () => (rangeKey === 'custom' ? customRange : RANGES[rangeKey]);

  els.rangeSelect.innerHTML = RANGE_GROUPS.map(([label, list]) => `<optgroup label="${label}">${
    list.map(([a, b, name]) => `<option value="${a}-${b}">${name ?? `${a}–${b}`}</option>`).join('')
  }</optgroup>`).join('') + '<option value="custom">Custom…</option>';
  let cheats = store.load('dd-cheats', {}); // e.g. { doomsdays: true, twelves: false }

  let current = null; // the date on screen
  let startedAt = 0;
  let rafId = 0;
  let answered = true;

  function tick() {
    els.clock.textContent = fmtClock(performance.now() - startedAt);
    rafId = requestAnimationFrame(tick);
  }

  function renderRange() {
    const [a, b] = currentRange();
    els.range.textContent = a === b ? String(a) : `${a}–${b}`;
    els.rangeSelect.value = rangeKey;
    els.rangeCustom.hidden = rangeKey !== 'custom';
    els.rangeFrom.value = customRange[0];
    els.rangeTo.value = customRange[1];
    renderAnchors();
  }

  function renderStats() {
    els.stats.innerHTML = statsHTML(stats, true);
  }

  function newDate() {
    current = randomDate(...currentRange());
    answered = false;

    els.sheet.dataset.state = 'asking';
    els.date.textContent = formatDate(current);
    els.verdict.textContent = '';
    els.verdict.className = 'verdict';
    els.steps.hidden = true;
    els.days.forEach((b) => {
      b.disabled = false;
      b.classList.remove('is-right', 'is-wrong', 'is-answer');
    });

    cancelAnimationFrame(rafId);
    startedAt = performance.now();
    tick();
  }

  function answer(choice) {
    if (answered || !current) return;
    answered = true;

    const elapsed = performance.now() - startedAt;
    cancelAnimationFrame(rafId);
    els.clock.textContent = fmtClock(elapsed);

    const truth = weekday(current);
    const right = choice === truth;

    stats.total += 1;
    if (right) {
      stats.correct += 1;
      stats.streak += 1;
      stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
      stats.times = [...stats.times, elapsed].slice(-50);
      if (stats.best === null || elapsed < stats.best) stats.best = elapsed;
    } else {
      stats.streak = 0;
    }
    store.save('dd-stats', stats);

    els.sheet.dataset.state = right ? 'right' : 'wrong';
    els.days.forEach((b, i) => {
      b.disabled = true;
      if (i === choice) b.classList.add(right ? 'is-right' : 'is-wrong');
      else if (i === truth) b.classList.add('is-answer');
    });

    els.verdict.className = `verdict ${right ? 'verdict--right' : 'verdict--wrong'}`;
    els.verdict.innerHTML = right
      ? `<strong>Correct.</strong> It’s a ${DAYS[truth]}, in ${fmtSeconds(elapsed)}.`
      : `<strong>Wrong.</strong> It’s a ${DAYS[truth]}, not a ${DAYS[choice]}.`;

    renderSteps();
    renderStats();
    els.next.focus({ preventScroll: true });
  }

  function renderSteps() {
    const s = doomsdaySteps(current);
    const { y, m, d } = current;
    const reduced = s.sum > 6 ? `${s.sum}, which is ${s.yearDoomsday} after taking out 7s` : `${s.sum}`;
    const refNote = m < 2 ? (s.leap ? ' in a leap year' : ' in a common year') : '';

    let offsetText;
    if (s.offset === 0) offsetText = `so ${MONTHS[m]} ${d} is a doomsday itself`;
    else {
      const n = Math.abs(s.offset);
      offsetText = `${MONTHS[m]} ${d} is ${n} day${n === 1 ? '' : 's'} ${s.offset > 0 ? 'later' : 'earlier'}`;
    }

    els.steps.innerHTML = `
      <li>The ${s.century}00s anchor day is ${dayLabel(s.anchor)}.</li>
      <li>For ’${pad2(s.yy)}: ${s.dozens} dozen, ${s.rest} left over, and ${s.leaps} leap year${s.leaps === 1 ? '' : 's'} in that remainder.
        ${s.anchor} + ${s.dozens} + ${s.rest} + ${s.leaps} = ${reduced}, so ${y}’s doomsday is ${dayLabel(s.yearDoomsday)}.</li>
      <li>${MONTHS[m]} ${s.ref} is a doomsday${refNote}, and ${offsetText}: ${DAYS[s.answer]}.</li>`;
    els.steps.hidden = false;
  }

  /* ---------- Cheat sheets ---------- */

  const cell = (label, value) =>
    `<div class="cell"><span class="cell__label">${label}</span><span class="cell__value">${value}</span></div>`;

  function buildCheats() {
    els.gridDoomsdays.innerHTML = MONTHS.map((mon, i) => cell(mon, MONTH_DOOMSDAY[i])).join('');
    els.gridTwelves.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => cell(`×${n}`, 12 * n)).join('');
  }

  // Only the centuries in the chosen year range.
  function renderAnchors() {
    const [a, b] = currentRange();
    const centuries = [];
    for (let c = Math.floor(a / 100); c <= Math.floor(b / 100); c++) centuries.push(c);
    els.gridAnchors.style.setProperty('--cols', Math.min(centuries.length, 4));
    els.gridAnchors.innerHTML = centuries
      .map((c) => {
        const k = anchorDay(c);
        return cell(`${c}00s`, `${DAYS[k].slice(0, 3)} <small>${k}</small>`);
      })
      .join('');
  }

  function renderCheats() {
    let any = false;
    els.cheatBlocks.forEach((el) => {
      const on = Boolean(cheats[el.dataset.cheat]);
      el.hidden = !on;
      any = any || on;
    });
    els.cheats.hidden = !any;
    els.switches.forEach((sw) => { sw.checked = Boolean(cheats[sw.dataset.cheat]); });
  }

  /* ---------- Settings sheet ---------- */

  function openSettings() {
    if (els.settings.open) return;
    els.settings.style.transform = '';
    els.settings.showModal();
    document.documentElement.classList.add('is-locked');
  }

  function closeSettings() {
    const dlg = els.settings;
    if (!dlg.open || dlg.classList.contains('is-closing')) return;
    if (reducedMotion.matches) { dlg.close(); return; }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      dlg.classList.remove('is-closing');
      dlg.close();
    };
    dlg.classList.add('is-closing');
    dlg.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 350); // in case the animation never reports back
  }

  // Drag the top of the sheet down to dismiss it.
  let dragStart = null;
  let dragDistance = 0;

  els.settingsTop.addEventListener('touchstart', (e) => {
    dragStart = e.touches[0].clientY;
    dragDistance = 0;
    els.settings.style.transition = 'none';
  }, { passive: true });

  els.settingsTop.addEventListener('touchmove', (e) => {
    if (dragStart === null) return;
    dragDistance = Math.max(0, e.touches[0].clientY - dragStart);
    els.settings.style.transform = `translateY(${dragDistance}px)`;
  }, { passive: true });

  const endDrag = () => {
    if (dragStart === null) return;
    dragStart = null;
    if (dragDistance > 80) {
      closeSettings();
    } else {
      els.settings.style.transition = 'transform .2s ease';
      els.settings.style.transform = '';
    }
  };
  els.settingsTop.addEventListener('touchend', endDrag);
  els.settingsTop.addEventListener('touchcancel', endDrag);

  /* ---------------------------------------------------------------
     Drills: flash cards for each piece of the method
     --------------------------------------------------------------- */

  const sevensGrid = () => {
    const head = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => cell(d, i)).join('');
    const body = Array.from({ length: 42 }, (_, i) => `<div class="cell cell--plain">${i + 7}</div>`).join('');
    return `<div class="cheat__grid" style="--cols: 7">${head}${body}</div>`;
  };

  const DRILLS = {
    anchors: {
      title: 'Century anchor days',
      blurb: 'Century to day, day to century, any year',
      deck: true,
      learn: `
        <p>The anchors step back two days each century, then repeat every 400 years.</p>
        <dl class="learn__list">
          <dt>1600s and 2000s</dt><dd>Tuesday (2)</dd>
          <dt>1700s and 2100s</dt><dd>Sunday (0)</dd>
          <dt>1800s and 2200s</dt><dd>Friday (5)</dd>
          <dt>1900s and 2300s</dt><dd>Wednesday (3)</dd>
        </dl>
        <p>“Y-Tue-K”: 2000 is a Tuesday. “We-in-dis-day”: the 1900s are Wednesday. In order the cycle reads Tue, Sun, Fri, Wed.</p>`,
    },
    months: {
      title: 'Month doomsdays',
      blurb: 'Month to date, date to month, nearby doomsdays',
      deck: true,
      pad: true,
      tall: true,
      learn: `
        <dl class="learn__list">
          <dt>Even months double up</dt><dd>4/4, 6/6, 8/8, 10/10, 12/12</dd>
          <dt>“Working 9 to 5 at 7-Eleven”</dt><dd>5/9, 9/5, 7/11, 11/7</dd>
          <dt>March</dt><dd>3/14, Pi Day</dd>
          <dt>January</dt><dd>The 3rd, or the 4th in leap years</dd>
          <dt>February</dt><dd>The last day: the 28th, or the 29th in leap years</dd>
          <dt>Nearby doomsdays</dt><dd>Add or take away 7s: in July, the 4th, 11th, 18th and 25th are all doomsdays. Start from whichever is closest to your date.</dd>
        </dl>
        <p>Any date a multiple of 7 days from a doomsday is one too, so Jul 4 and Jul 25 fall on the same day as Jul 11.</p>`,
    },
    twelves: {
      title: '12 times table',
      blurb: '5 × 12, 60 ÷ 12, 12 × ? = 60, 60 ÷ ? = 12',
      deck: true,
      pad: true,
      tall: true,
      learn: `
        <p>Count by 12s: 12, 24, 36, 48, 60, 72, 84, 96. You never need more, since 96 is the biggest multiple of 12 in a two-digit year.</p>
        <dl class="learn__list">
          <dt>Break it up</dt><dd>12 × n is 10 × n plus 2 × n: 12 × 7 = 70 + 14 = 84.</dd>
          <dt>Landmarks</dt><dd>48 is 4 dozen, the halfway point. 96 is 8 dozen.</dd>
          <dt>Going backward</dt><dd>For a year like ’87, find the biggest multiple that fits (84, so 7), and the rest is the remainder (3).</dd>
        </dl>`,
    },
    math: {
      title: 'Quick math',
      blurb: 'Subtracting, dividing by 12, adding, leap years',
      deck: false,
      pad: true,
      tall: true,
      learn: `
        <dl class="learn__list">
          <dt>Subtract</dt><dd>Take off the tens, then the ones: 27 − 11 → 17 → 16.</dd>
          <dt>Divide by 12</dt><dd>Find the biggest multiple of 12 that fits. What’s left is the remainder: 50 = 48 + 2, so 4 r 2.</dd>
          <dt>Add</dt><dd>Pair numbers up, or drop 7s as you go. Only the day of the week matters, so 12 and 5 mean the same day.</dd>
          <dt>Leap years</dt><dd>Halve the last two digits. If the result is even, it’s a leap year. Odd last two digits never are. For 00 years, do the same with the first two digits: 2000 is a leap year, 1900 isn’t.</dd>
        </dl>`,
    },
    mod7: {
      title: 'Numbers to days',
      blurb: 'Number to day, day to number, counting on',
      deck: true,
      learn: `
        <p>Subtract the biggest multiple of 7 that fits. What’s left is the day: 16 − 14 = 2, Tuesday.</p>
        <p>Multiples of 7: 0, 7, 14, 21, 28, 35, 42, 49. Conway named the days by number: Noneday, Oneday, Twosday, Treblesday, Foursday, Fiveday, Sixaday.</p>
        <p>Counting on from a day works the same way: Thursday + 20 is Thursday + 6, which is Wednesday. Counting back 2 is the same as counting forward 5, since 2 + 5 = 7.</p>
        ${sevensGrid()}
        <p class="learn__caption">Every number in a column lands on that column’s day.</p>`,
    },
  };

  const dEls = {
    screen: $('screen-drill'),
    list: $('drill-list'),
    title: $('drill-title'),
    back: $('drill-back'),
    stats: $('drill-stats'),
    chips: $('math-types'),
    chipButtons: [...document.querySelectorAll('#math-types .chip')],
    card: $('card'),
    caption: $('card-caption'),
    clock: $('card-clock'),
    prompt: $('card-prompt'),
    answer: $('card-answer'),
    verdict: $('card-verdict'),
    inputDays: $('input-days'),
    dayButtons: [...document.querySelectorAll('#input-days .day')],
    inputPad: $('input-pad'),
    keys: [...document.querySelectorAll('#input-pad .key')],
    keyR: document.querySelector('#input-pad [data-key="r"]'),
    check: document.querySelector('#input-pad [data-key="enter"]'),
    inputYesNo: $('input-yesno'),
    inputMonth: $('input-month'),
    monthButtons: [...document.querySelectorAll('#input-month button')],
    inputChoice: $('input-choice'),
    yesNoButtons: [...document.querySelectorAll('#input-yesno button')],
    action: $('drill-action'),
    tip: $('drill-tip'),
    learnBox: $('drill-learn-box'),
    learn: $('drill-learn'),
  };

  const deckCache = {};
  const deckFor = (key) => (deckCache[key] ??= DECKS[key]());
  // Earlier versions saved per-card progress. The drills no longer track it, so clear it out.
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('dd-drill-')).forEach((k) => localStorage.removeItem(k));
  } catch { /* private mode */ }
  const sessions = {};
  let mathTypes = store.load('dd-math-types', { diff: true, div: true, sum: true, leap: true });
  let drill = null; // the drill on screen

  function renderDrillList() {
    const chevron = '<svg class="list__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
    dEls.list.innerHTML = Object.entries(DRILLS).map(([key, info]) => `<li><button class="list__row" type="button" data-drill="${key}">
          <span class="list__text"><span class="list__title">${info.title}</span><span class="list__sub">${info.blurb}</span></span>
          ${chevron}
        </button></li>`).join('');
  }

  function renderDrillStats() {
    dEls.stats.innerHTML = statsHTML(sessions[drill.key], false);
  }

  function renderChips() {
    dEls.chipButtons.forEach((c) => c.setAttribute('aria-pressed', String(Boolean(mathTypes[c.dataset.type]))));
  }

  function enterDrill(key) {
    leaveDrill();
    const info = DRILLS[key];
    drill = { key, info, card: null, answered: false, typed: '', startedAt: 0, raf: 0, counter: 0, lastId: null, requeue: [] };
    sessions[key] ??= { total: 0, right: 0, streak: 0, times: [] };

    dEls.screen.dataset.drill = key;
    dEls.screen.toggleAttribute('data-tall', Boolean(info.tall));
    dEls.title.textContent = info.title;
    dEls.chips.hidden = key !== 'math';
    dEls.answer.hidden = !info.pad;
    dEls.learn.innerHTML = info.learn;
    dEls.learnBox.open = false;
    renderChips();
    renderDrillStats();
    nextCard();
  }

  function leaveDrill() {
    if (!drill) return;
    cancelAnimationFrame(drill.raf);
    drill = null;
  }

  // Endless: missed cards come back after a few others. Otherwise pick a way of asking first,
  // so every format gets its turn, then any card within it at random.
  function pickCard() {
    const d = drill;
    d.counter += 1;

    if (d.key === 'math') {
      const types = Object.keys(MATH).filter((t) => mathTypes[t]);
      let card;
      for (let i = 0; i < 6; i++) {
        card = MATH[pick(types)]();
        if (card.id !== d.lastId) break;
      }
      return card;
    }

    const deck = deckFor(d.key);
    let tpl = null;
    const due = d.requeue.findIndex((r) => r.due <= d.counter && r.id !== d.lastId);
    if (due >= 0) {
      const [r] = d.requeue.splice(due, 1);
      tpl = deck.find((c) => c.id === r.id);
    }

    if (!tpl) {
      let pool = deck.filter((c) => c.id !== d.lastId && !d.requeue.some((r) => r.id === c.id));
      if (!pool.length) pool = deck.filter((c) => c.id !== d.lastId);
      const format = pick([...new Set(pool.map((c) => c.format))]);
      tpl = pick(pool.filter((c) => c.format === format));
    }
    return { id: tpl.id, format: tpl.format, ...tpl.build() };
  }

  function setAction(mode) {
    const next = mode === 'next';
    dEls.action.textContent = next ? 'Next card' : 'Show answer';
    dEls.action.classList.toggle('action--primary', next);
  }

  function nextCard() {
    const d = drill;
    if (!d) return;
    cancelAnimationFrame(d.raf);

    const card = pickCard();
    d.card = card;
    d.lastId = card.id;
    d.answered = false;
    d.typed = '';

    const usesPad = card.input === 'pad' || card.input === 'padr';
    dEls.card.dataset.state = 'asking';
    dEls.caption.textContent = card.caption;
    dEls.prompt.textContent = card.prompt;
    dEls.prompt.classList.toggle('card__prompt--long', card.prompt.length > 11);
    dEls.verdict.innerHTML = '';
    dEls.answer.style.visibility = usesPad ? '' : 'hidden';
    renderTyped();

    dEls.inputDays.hidden = card.input !== 'days';
    dEls.inputPad.hidden = !usesPad;
    dEls.inputYesNo.hidden = card.input !== 'yesno';
    dEls.inputMonth.hidden = card.input !== 'month';
    dEls.inputChoice.hidden = card.input !== 'choice';

    if (card.input === 'yesno') {
      dEls.yesNoButtons[0].textContent = card.yes;
      dEls.yesNoButtons[1].textContent = card.no;
    }
    if (card.input === 'choice') {
      dEls.inputChoice.style.setProperty('--n', card.choices.length);
      dEls.inputChoice.innerHTML = card.choices
        .map((c) => `<button class="day" type="button" data-value="${c.value}">${c.label}</button>`)
        .join('');
    }
    [...dEls.dayButtons, ...dEls.yesNoButtons, ...dEls.monthButtons].forEach((b) => {
      b.disabled = false;
      b.classList.remove('is-right', 'is-wrong', 'is-answer');
    });
    dEls.keys.forEach((k) => { k.disabled = false; });
    dEls.keyR.disabled = card.input !== 'padr';
    dEls.check.disabled = true;

    setAction('reveal');
    dEls.tip.hidden = true;

    d.startedAt = performance.now();
    const run = () => {
      dEls.clock.textContent = fmtClock(performance.now() - d.startedAt);
      d.raf = requestAnimationFrame(run);
    };
    run();
  }

  function isComplete() {
    const { typed, card } = drill;
    return card.input === 'padr' ? /^\d+r\d+$/.test(typed) : /^\d+$/.test(typed);
  }

  function renderTyped() {
    dEls.answer.textContent = drill.typed.replace('r', ' r ');
    dEls.check.disabled = !isComplete();
  }

  function typeKey(key) {
    const d = drill;
    if (!d || d.answered || !d.card.input.startsWith('pad')) return;
    let t = d.typed;
    if (key === 'back') t = t.slice(0, -1);
    else if (key === 'r') { if (d.card.input === 'padr' && /^\d+$/.test(t)) t += 'r'; }
    else if (/^\d$/.test(key)) {
      const part = t.includes('r') ? t.split('r')[1] : t;
      if (part.length < 4) t += key;
    }
    d.typed = t;
    renderTyped();
  }

  // Checks the answer and shows the result. The card then waits for Next card.
  function submit(value) {
    const d = drill;
    if (!d || d.answered) return;
    const { card } = d;
    if (value !== null && card.input.startsWith('pad') && !isComplete()) return;
    d.answered = true;

    cancelAnimationFrame(d.raf);
    const elapsed = performance.now() - d.startedAt;
    dEls.clock.textContent = fmtClock(elapsed);

    const revealed = value === null;
    const right = !revealed && checkAnswer(card, value);

    const s = sessions[d.key];
    s.total += 1;
    if (right) {
      s.right += 1;
      s.streak += 1;
      s.times = [...s.times, elapsed].slice(-50);
    } else {
      s.streak = 0;
    }

    if (d.info.deck && !right) d.requeue.push({ id: card.id, due: d.counter + 3 });

    dEls.card.dataset.state = right ? 'right' : revealed ? 'revealed' : 'wrong';

    const mark = (buttons, valueOf) => buttons.forEach((b) => {
      b.disabled = true;
      const v = valueOf(b);
      if (v === value) b.classList.add(right ? 'is-right' : 'is-wrong');
      else if (v === card.answer) b.classList.add('is-answer');
    });
    if (card.input === 'days') mark(dEls.dayButtons, (b) => dEls.dayButtons.indexOf(b));
    else if (card.input === 'yesno') mark(dEls.yesNoButtons, (b) => b.dataset.value);
    else if (card.input === 'month') mark(dEls.monthButtons, (b) => Number(b.dataset.value));
    else if (card.input === 'choice') mark([...dEls.inputChoice.querySelectorAll('button')], (b) => Number(b.dataset.value));
    else {
      dEls.keys.forEach((k) => { k.disabled = true; });
      if (revealed) dEls.answer.textContent = answerText(card);
    }

    const reveal = card.reveal ?? `It’s ${answerText(card)}.`;
    if (right) dEls.verdict.innerHTML = `<strong>Correct.</strong> ${fmtSeconds(elapsed)}`;
    else if (revealed) dEls.verdict.textContent = reveal;
    else dEls.verdict.innerHTML = `<strong>Wrong.</strong> ${reveal}`;

    dEls.tip.textContent = card.tip;
    dEls.tip.hidden = false;
    setAction('next');
    renderDrillStats();
  }

  dEls.dayButtons.forEach((b, i) => b.addEventListener('click', () => submit(i)));
  dEls.yesNoButtons.forEach((b) => b.addEventListener('click', () => submit(b.dataset.value)));
  dEls.monthButtons.forEach((b) => b.addEventListener('click', () => submit(Number(b.dataset.value))));
  dEls.inputChoice.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-value]');
    if (b) submit(Number(b.dataset.value));
  });
  dEls.keys.forEach((k) => k.addEventListener('click', () => {
    if (k.dataset.key === 'enter') submit(drill.typed);
    else typeKey(k.dataset.key);
  }));
  // Keep focus off the keypad, so Enter on a keyboard always means Check.
  dEls.inputPad.addEventListener('mousedown', (e) => e.preventDefault());

  dEls.action.addEventListener('click', () => {
    if (!drill) return;
    if (drill.answered) nextCard();
    else submit(null);
  });

  dEls.chipButtons.forEach((c) => c.addEventListener('click', () => {
    const next = { ...mathTypes, [c.dataset.type]: !mathTypes[c.dataset.type] };
    if (!Object.values(next).some(Boolean)) return; // keep at least one kind on
    mathTypes = next;
    store.save('dd-math-types', mathTypes);
    renderChips();
    if (drill && !drill.answered && !mathTypes[drill.card.type]) nextCard();
  }));

  dEls.list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-drill]');
    if (!row) return;
    enteredFromList = true;
    location.hash = `drill-${row.dataset.drill}`;
  });

  /* ---------------------------------------------------------------
     Navigation: tab bar, and drills that slide in like iOS screens
     --------------------------------------------------------------- */

  const screens = { dates: $('screen-dates'), drills: $('screen-drills'), drill: $('screen-drill') };
  const tabs = [...document.querySelectorAll('.tab')];
  let route = null;
  let enteredFromList = false;

  function parseRoute() {
    const h = location.hash.replace(/^#/, '');
    if (h.startsWith('drill-') && DRILLS[h.slice(6)]) return { screen: 'drill', drill: h.slice(6) };
    if (h === 'drills') return { screen: 'drills' };
    return { screen: 'dates' };
  }

  function slide(el, cls) {
    if (reducedMotion.matches) return;
    el.classList.remove('is-pushing', 'is-popping');
    void el.offsetWidth; // restart the animation
    el.classList.add(cls);
    el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
  }

  function show(next, motion) {
    const prev = route;
    if (prev?.screen === 'drill' && next.screen !== 'drill') leaveDrill();

    Object.entries(screens).forEach(([name, el]) => { el.hidden = name !== next.screen; });
    const activeTab = next.screen === 'dates' ? 'dates' : 'drills';
    tabs.forEach((t) => {
      if (t.dataset.tab === activeTab) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });

    if (next.screen === 'drills') renderDrillList();
    if (next.screen === 'drill' && (prev?.screen !== 'drill' || prev.drill !== next.drill)) enterDrill(next.drill);
    if (motion) slide(screens[next.screen], motion);
    if (!prev || prev.screen !== next.screen) window.scrollTo(0, 0);
    route = next;
  }

  window.addEventListener('hashchange', () => {
    const next = parseRoute();
    let motion = null;
    if (route?.screen === 'drills' && next.screen === 'drill') motion = 'is-pushing';
    if (route?.screen === 'drill' && next.screen === 'drills') motion = 'is-popping';
    show(next, motion);
  });

  tabs.forEach((t) => t.addEventListener('click', () => {
    const target = t.dataset.tab;
    if (route.screen === target) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    enteredFromList = false;
    history.replaceState(null, '', target === 'drills' ? '#drills' : location.pathname + location.search);
    show(parseRoute(), null);
  }));

  dEls.back.addEventListener('click', () => {
    if (enteredFromList) {
      enteredFromList = false;
      history.back();
    } else {
      history.replaceState(null, '', '#drills');
      show(parseRoute(), 'is-popping');
    }
  });

  /* ---------------------------------------------------------------
     Wiring
     --------------------------------------------------------------- */

  els.next.addEventListener('click', newDate);
  els.days.forEach((b, i) => b.addEventListener('click', () => answer(i)));

  els.rangeSelect.addEventListener('change', () => {
    rangeKey = els.rangeSelect.value;
    store.save('dd-range', rangeKey);
    renderRange();
  });

  // Custom years: any span from 1583 to 9999, in either order.
  function saveCustomRange() {
    const clamp = (v, fallback) => {
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? Math.min(YEAR_MAX, Math.max(YEAR_MIN, n)) : fallback;
    };
    const a = clamp(els.rangeFrom.value, customRange[0]);
    const b = clamp(els.rangeTo.value, customRange[1]);
    customRange = [Math.min(a, b), Math.max(a, b)];
    store.save('dd-range-custom', customRange);
    renderRange();
  }
  els.rangeFrom.addEventListener('change', saveCustomRange);
  els.rangeTo.addEventListener('change', saveCustomRange);

  els.reset.addEventListener('click', () => {
    if (!confirm('Reset your score, streak and times?')) return;
    stats = freshStats();
    store.save('dd-stats', stats);
    renderStats();
  });

  els.switches.forEach((sw) => sw.addEventListener('change', () => {
    cheats = { ...cheats, [sw.dataset.cheat]: sw.checked };
    store.save('dd-cheats', cheats);
    renderCheats();
  }));

  els.openSettings.addEventListener('click', openSettings);
  els.settingsDone.addEventListener('click', closeSettings);
  els.settings.addEventListener('click', (e) => { if (e.target === els.settings) closeSettings(); }); // tap outside
  els.settings.addEventListener('cancel', (e) => { e.preventDefault(); closeSettings(); });          // Esc key
  els.settings.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    els.settings.style.transform = '';
    els.settings.style.transition = '';
  });

  if (navigator.standalone === true) document.documentElement.classList.add('is-standalone');

  // Safari on iPhone, not yet added to the Home Screen: show how, once.
  const inSafariTab = 'standalone' in navigator && navigator.standalone === false && navigator.maxTouchPoints > 0;
  if (inSafariTab && !store.load('dd-tip-done', false)) els.tip.hidden = false;
  els.tipClose.addEventListener('click', () => {
    els.tip.hidden = true;
    store.save('dd-tip-done', true);
  });

  // Native-app touch behavior on iOS: no pinch zoom, and :active styles show on tap.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((type) =>
    document.addEventListener(type, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener('touchstart', () => {}, { passive: true });

  function datesKey(e) {
    const t = e.target;
    if (/^[0-6]$/.test(e.key)) {
      e.preventDefault();
      answer(Number(e.key));
    } else if (e.key === 'n' || ((e.key === ' ' || e.key === 'Enter') && !(t instanceof HTMLButtonElement) && t.tagName !== 'SUMMARY')) {
      e.preventDefault();
      newDate();
    }
  }

  function drillKey(e) {
    const d = drill;
    if (!d || e.target.closest?.('.navbar, .chips, .learn, .tabbar')) return;
    if (d.answered) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextCard(); }
      return;
    }
    const input = d.card.input;
    if (input === 'days' && /^[0-6]$/.test(e.key)) { e.preventDefault(); submit(Number(e.key)); }
    else if (input === 'yesno' && (e.key === 'y' || e.key === 'n')) { e.preventDefault(); submit(e.key === 'y' ? 'yes' : 'no'); }
    else if (input.startsWith('pad')) {
      if (/^\d$/.test(e.key)) { e.preventDefault(); typeKey(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); typeKey('back'); }
      else if (e.key === 'r' || e.key === 'R' || e.key === ' ') { e.preventDefault(); typeKey('r'); }
      else if (e.key === 'Enter') { e.preventDefault(); submit(d.typed); }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || els.settings.open) return;
    const t = e.target;
    if (t instanceof HTMLSelectElement || t instanceof HTMLInputElement) return;
    if (route.screen === 'dates') datesKey(e);
    else if (route.screen === 'drill') drillKey(e);
  });

  buildCheats();
  renderRange();
  renderStats();
  renderCheats();
  show(parseRoute(), null);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}
