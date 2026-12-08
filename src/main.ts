import './style.css';
import { categories, guestbook, terms, tips, toBoomer, toTeen, type Category, type Rule, type Term } from './data';
import { buzz, chime, click, isMuted, modem, setMuted, speak } from './sound';

const $ = <T extends HTMLElement = HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (el === null) throw new Error(`Missing ${sel}`);
  return el;
};

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** a[i], for an index known to be inside the array. */
const at = <T>(a: readonly T[], i: number): T => a[i] as T;
const pick = <T>(a: readonly T[]): T => at(a, Math.floor(Math.random() * a.length));

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [at(a, j), at(a, i)];
  }
  return a;
}

function store<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // Private mode: nothing is kept.
  }
}

// ---------- Splash: connecting to the information superhighway ----------

function splash(): void {
  const el = $('#splash');
  if (location.hash.includes('nosplash')) {
    el.remove();
    tipSoon();
    return;
  }
  const bar = $('#splash-bar');
  const status = $('#splash-status');
  const steps = ['Dialing 1-800-GEN-SPEAK...', 'Verifying user name and password...', 'Downloading slang (14.4 KB)...', 'Connected at 56,000 bps!'];
  let length = 3.2; // seconds
  let started = performance.now();
  let done = false;
  const close = (): void => {
    if (done) return;
    done = true;
    el.classList.add('gone');
    setTimeout(() => el.remove(), 400);
    tipSoon();
  };
  const tick = (): void => {
    if (done) return;
    const p = Math.min(1, (performance.now() - started) / 1000 / length);
    bar.style.width = `${Math.round(p * 100)}%`;
    status.textContent = at(steps, Math.min(steps.length - 1, Math.floor(p * steps.length)));
    if (p >= 1) setTimeout(close, 500);
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  $('#splash-skip').addEventListener('click', close);
  $('#splash-sound').addEventListener('click', (e) => {
    (e.currentTarget as HTMLButtonElement).disabled = true;
    setSound(true);
    length = modem() + 0.2;
    started = performance.now();
  });
}

// ---------- Sound toggle ----------

function setSound(on: boolean): void {
  setMuted(!on);
  const b = $<HTMLButtonElement>('#sound-toggle');
  b.textContent = on ? 'Sound: ON' : 'Sound: OFF';
  b.setAttribute('aria-pressed', String(on));
}

// ---------- Views ----------

const views = ['home', 'lessons', 'translator', 'quiz', 'guestbook'] as const;
type View = (typeof views)[number];

function show(v: View): void {
  for (const name of views) $(`#view-${name}`).hidden = name !== v;
  document.querySelectorAll<HTMLAnchorElement>('.sidebar a[data-view]').forEach((a) => {
    a.classList.toggle('active', a.dataset.view === v);
    if (a.dataset.view === v) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function route(): void {
  const h = location.hash.replace('#', '').split(/[,&]/)[0] ?? '';
  show((views as readonly string[]).includes(h) ? (h as View) : 'home');
}

const stars = (n: number): string => {
  const label = at(['NO! NEVER!', 'Risky', 'Probably OK', 'Go for it!'], n);
  return `<span class="safe safe-${n}" title="Safe at Thanksgiving dinner: ${label}">${'&#9733;'.repeat(n)}${'&#9734;'.repeat(3 - n)} ${label}</span>`;
};

// ---------- Home ----------

function home(): void {
  const day = Math.floor(Date.now() / 86_400_000);
  const wotd = at(terms, day % terms.length);
  const confusing = [
    ['6-7', 99],
    ['skibidi', 94],
    ['Italian brainrot', 88],
    ["it's giving", 71],
    ['situationship', 64],
  ] as const;
  $('#view-home').innerHTML = `
    <div class="panel">
      <h2 class="h-bar">Welcome, Valued Visitor!</h2>
      <p class="welcome"><span class="new">NEW!</span> <b>Dear Parent or Grandparent,</b></p>
      <p>Do your grandkids say things like <q>that casserole is bussin no cap</q> and you nod and smile and
      wonder if they need a doctor? <b>You are not alone!</b> GenSpeak 2000 is the <u>World Wide Web's #1</u>
      course in the language of today's young people, brought to you <i>right through your computer screen</i>.</p>
      <ul class="features">
        <li><a href="#lessons">${terms.length} Lessons</a> with real example sentences and our exclusive <b>Thanksgiving Safety Rating&trade;</b></li>
        <li>A two-way <a href="#translator">Translator</a>: turn "Hello, young man" into "wsg twin" and back again</li>
        <li>A <a href="#quiz">Pop Quiz</a> with a <b>PRINTABLE DIPLOMA</b> for the refrigerator</li>
        <li>Our computer <b>reads every word ALOUD</b> so you can say it right (speakers required)</li>
      </ul>
      <div class="cta-row">
        <a class="btn big" href="#lessons">START LEARNING &gt;&gt;</a>
        <a class="btn big alt" href="#quiz">Take the Quiz!</a>
      </div>
    </div>
    <div class="two-col">
      <div class="panel wotd">
        <h3 class="h-bar small">Word of the Day</h3>
        <p class="wotd-term">${esc(wotd.term)}</p>
        <p>${esc(wotd.means)}</p>
        <p class="example"><b>Example:</b> <q>${esc(wotd.teen)}</q></p>
        <button type="button" class="btn small" data-say="${esc(wotd.say)}. ${esc(wotd.teen)}">Hear it!</button>
      </div>
      <div class="panel">
        <h3 class="h-bar small">Most Confusing Words This Week</h3>
        <table class="chart" aria-label="Confusion levels">
          ${confusing
            .map(
              ([w, n]) =>
                `<tr><td class="chart-w">${esc(w)}</td><td><div class="chart-bar" style="width:${n}%"><span>${n}%</span></div></td></tr>`,
            )
            .join('')}
        </table>
        <p class="tiny">Source: survey of 3 grandparents at a bus stop.</p>
      </div>
    </div>
    <div class="ad" role="note">
      <div class="ad-flash">ORDER NOW!</div>
      <div><b>"TEXTING THE GRANDKIDS"</b> on 6 VHS tapes! Learn to type "lol" in under 30 days.
      <span class="tiny">Only 3 easy payments of $19.95. Operators are standing by. Not a real offer.</span></div>
    </div>`;
}

// ---------- Lessons ----------

let filter: Category | 'all' = 'all';
let search = '';

function lessonCard(t: Term, i: number): string {
  return `
    <article class="card" id="term-${i}">
      <div class="card-head">
        <span class="card-num">Lesson ${i + 1}</span>
        <span class="tag tag-${t.cat}">${esc(categories[t.cat].split(' (')[0] ?? '')}</span>
      </div>
      <h3 class="card-term">${esc(t.term)}</h3>
      <p class="say">Say it like: <i>"${esc(t.say)}"</i>
        <button type="button" class="btn small" data-say="${esc(t.say)}. ${esc(t.teen)}">Hear it!</button></p>
      <p>${esc(t.means)}</p>
      <table class="compare">
        <tr><th>The youth say:</th><td><q>${esc(t.teen)}</q></td></tr>
        <tr><th>Grandpa says:</th><td><q>${esc(t.boomer)}</q></td></tr>
      </table>
      <p class="safe-row">Safe at Thanksgiving? ${stars(t.safe)}</p>
      ${t.note ? `<p class="note"><b>NOTE:</b> ${esc(t.note)}</p>` : ''}
    </article>`;
}

function lessons(): void {
  const root = $('#view-lessons');
  root.innerHTML = `
    <div class="panel">
      <h2 class="h-bar">The Lessons</h2>
      <p>Pick a subject, or search for that word your grandson keeps saying.</p>
      <div class="filters" role="group" aria-label="Subject">
        <button type="button" class="btn small" data-filter="all">All</button>
        ${(Object.keys(categories) as Category[])
          .map((c) => `<button type="button" class="btn small" data-filter="${c}">${esc(categories[c])}</button>`)
          .join('')}
      </div>
      <label class="search">Search: <input type="search" id="lesson-search" placeholder="e.g. rizz" /></label>
    </div>
    <div id="cards"></div>`;
  const draw = (): void => {
    const q = search.trim().toLowerCase();
    const list = terms
      .map((t, i) => [t, i] as const)
      .filter(([t]) => (filter === 'all' || t.cat === filter) && (q === '' || `${t.term} ${t.means} ${t.teen}`.toLowerCase().includes(q)));
    $('#cards').innerHTML = list.length
      ? list.map(([t, i]) => lessonCard(t, i)).join('')
      : `<div class="panel"><p>No lessons found for <b>${esc(search)}</b>. Perhaps it is too new. Or perhaps you made it up. Very unc of you.</p></div>`;
    root.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => b.classList.toggle('pressed', b.dataset.filter === filter));
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]');
    if (b === null) return;
    click();
    filter = b.dataset.filter as Category | 'all';
    draw();
  });
  $<HTMLInputElement>('#lesson-search').addEventListener('input', (e) => {
    search = (e.target as HTMLInputElement).value;
    draw();
  });
  draw();
}

// ---------- Translator ----------

/** Applies the rules in order. What one rule wrote is not touched by the rules after it. */
function translate(text: string, rules: Rule[]): string {
  const done: string[] = [];
  let s = text;
  for (const r of rules) {
    s = s.replace(r.from, (...m: unknown[]) => {
      const groups = m.slice(1).filter((g): g is string => typeof g === 'string');
      let out = Array.isArray(r.to) ? pick(r.to) : r.to;
      out = out.replace(/\$(\d)/g, (_, n: string) => groups[Number(n) - 1] ?? '');
      done.push(out);
      return `\u0000${done.length - 1}\u0000`;
    });
  }
  return s.replace(/\u0000(\d+)\u0000/g, (_, n: string) => at(done, Number(n)));
}

function teenify(text: string): string {
  if (text.trim() === '') return '';
  let s = translate(text, toTeen).toLowerCase();
  // No capital letters, no periods: a period at the end is a sign of anger.
  s = s.replace(/\.(\s|$)/g, '$1').replace(/!+/g, ' fr').trim();
  const tail = pick(['', ' no cap', ' fr fr', ' 💀', ' 😭', ' ngl', ' frfr', ' (real)']);
  if (!/(no cap|fr|💀|😭)$/.test(s)) s += tail;
  return s;
}

function boomerify(text: string): string {
  if (text.trim() === '') return '';
  let s = translate(text, toBoomer).trim();
  s = s.replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
  if (!/[.!?)]$/.test(s)) s += '.';
  return `Dear Sir or Madam,\n\n${s}\n\nYours sincerely.`;
}

function translator(): void {
  const root = $('#view-translator');
  root.innerHTML = `
    <div class="panel">
      <h2 class="h-bar">The Translator</h2>
      <p>Powered by our <b>Artificial Intelligence Engine 3.1</b> (a list of words in a file). Type below and press the button!</p>
    </div>
    <div class="two-col">
      <form class="panel tr" id="tr-teen">
        <h3 class="h-bar small">Grown-up &rarr; Youth</h3>
        <label for="tr-teen-in">What you want to say:</label>
        <textarea id="tr-teen-in" rows="4">Hello, young man! Grandma's meatloaf is very good, honestly. Great job on the report card.</textarea>
        <button type="submit" class="btn">Translate! &gt;&gt;</button>
        <label for="tr-teen-out">How the youth would say it:</label>
        <output id="tr-teen-out" class="out" aria-live="polite"></output>
        <button type="button" class="btn small" data-say-from="#tr-teen-out">Hear it!</button>
      </form>
      <form class="panel tr" id="tr-boomer">
        <h3 class="h-bar small">Youth &rarr; Grown-up</h3>
        <label for="tr-boomer-in">Paste a text message from a young person:</label>
        <textarea id="tr-boomer-in" rows="4">wsg unc 💀 ngl the stuffing was bussin no cap. bro crashed out over the wifi tho, we're cooked fr</textarea>
        <button type="submit" class="btn">Translate! &gt;&gt;</button>
        <label for="tr-boomer-out">What they mean:</label>
        <output id="tr-boomer-out" class="out letter" aria-live="polite"></output>
        <button type="button" class="btn small" data-say-from="#tr-boomer-out">Hear it!</button>
      </form>
    </div>
    <p class="tiny">Translations are not guaranteed. Do not use in court.</p>`;
  const wire = (id: string, fn: (s: string) => string): void => {
    const form = $<HTMLFormElement>(`#tr-${id}`);
    const input = $<HTMLTextAreaElement>(`#tr-${id}-in`);
    const out = $(`#tr-${id}-out`);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      click();
      out.classList.add('working');
      out.textContent = 'Processing... please wait';
      setTimeout(() => {
        out.classList.remove('working');
        out.textContent = fn(input.value) || 'Please type something first!';
      }, 700);
    });
    out.textContent = fn(input.value);
  };
  wire('teen', teenify);
  wire('boomer', boomerify);
}

// ---------- Quiz ----------

const ranks: [number, string, string][] = [
  [0, 'Certified Unc', 'Still on dial-up. But we love you.'],
  [4, 'Lowkey Hip', 'You could follow a group chat. Barely.'],
  [7, 'Highkey Hip', 'The grandkids are a little worried.'],
  [9, 'Rizzler Emeritus', 'You have aura. Do not let it go to your head.'],
  [10, 'Goated Sigma Grandparent', 'Ate and left no crumbs. The youth fear you.'],
];

interface Question {
  term: Term;
  options: Term[];
}

function makeQuiz(): Question[] {
  const pool = shuffle(terms.filter((t) => t.cat !== 'emoji' || Math.random() < 0.5).slice());
  return pool.slice(0, 10).map((term) => {
    const others = shuffle(terms.filter((t) => t !== term && t.boomer !== term.boomer)).slice(0, 3);
    return { term, options: shuffle([term, ...others]) };
  });
}

function quiz(): void {
  const root = $('#view-quiz');
  let qs = makeQuiz();
  let n = 0;
  let score = 0;
  let answered = false;

  const intro = (): void => {
    root.innerHTML = `
      <div class="panel">
        <h2 class="h-bar">Pop Quiz!</h2>
        <p>10 questions. Your grandchild says something. You pick what they mean. Score high and print your
        <b>Official GenSpeak Diploma</b>!</p>
        <p class="tiny">No peeking at the Lessons. We will know.</p>
        <button type="button" class="btn big" id="quiz-start">BEGIN QUIZ &gt;&gt;</button>
      </div>`;
    $('#quiz-start').addEventListener('click', () => {
      qs = makeQuiz();
      n = 0;
      score = 0;
      question();
    });
  };

  const question = (): void => {
    answered = false;
    const q = at(qs, n);
    root.innerHTML = `
      <div class="panel">
        <h2 class="h-bar">Question ${n + 1} of ${qs.length} <span class="score">Score: ${score}</span></h2>
        <div class="progress"><div style="width:${(n / qs.length) * 100}%"></div></div>
        <p class="qtext">Your grandchild says:</p>
        <p class="speech"><q>${esc(q.term.teen)}</q></p>
        <p class="qtext">What do they mean?</p>
        <div class="answers">
          ${q.options.map((o, i) => `<button type="button" class="btn answer" data-i="${i}"><b>${'ABCD'.charAt(i)}.</b> ${esc(o.boomer)}</button>`).join('')}
        </div>
        <div id="quiz-feedback" aria-live="polite"></div>
      </div>`;
    root.querySelectorAll<HTMLButtonElement>('.answer').forEach((b) =>
      b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const chosen = at(q.options, Number(b.dataset.i));
        const right = chosen === q.term;
        if (right) score++;
        root.querySelectorAll<HTMLButtonElement>('.answer').forEach((x) => {
          x.disabled = true;
          if (at(q.options, Number(x.dataset.i)) === q.term) x.classList.add('right');
        });
        if (!right) b.classList.add('wrong');
        if (right) chime();
        else buzz();
        $('#quiz-feedback').innerHTML = `
          <p class="${right ? 'yay' : 'nay'}">${right ? pick(['CORRECT! +500 aura.', 'Correct! You ate.', 'RIGHT! No cap.', 'Correct! Slay!']) : pick(['WRONG! -1000 aura.', 'Incorrect. Unc behavior.', 'Nope. Skill issue.', 'Wrong. It\'s so over.'])}</p>
          <p>The word was <b>${esc(q.term.term)}</b>: ${esc(q.term.means)}</p>
          <button type="button" class="btn" id="quiz-next">${n + 1 < qs.length ? 'Next Question &gt;&gt;' : 'See My Results!'}</button>`;
        $('#quiz-next').addEventListener('click', () => {
          n++;
          if (n < qs.length) question();
          else results();
        });
        $('#quiz-next').focus();
      }),
    );
  };

  const results = (): void => {
    const [, title, blurb] = ranks.filter(([min]) => score >= min).pop() ?? at(ranks, 0);
    const name = store('gs-name', '');
    chime();
    root.innerHTML = `
      <div class="panel">
        <h2 class="h-bar">Your Results</h2>
        <p class="big-score">${score} / ${qs.length}</p>
        <p>Your rank: <b class="rank">${esc(title)}</b>. ${esc(blurb)}</p>
        <label class="search">Your name for the diploma: <input id="dip-name" maxlength="40" value="${esc(name)}" placeholder="e.g. Grandma Jean" /></label>
      </div>
      <div class="diploma" id="diploma"></div>
      <div class="cta-row">
        <button type="button" class="btn big" id="dip-print">Print Diploma</button>
        <button type="button" class="btn big alt" id="quiz-again">Try Again</button>
      </div>`;
    const drawDiploma = (): void => {
      const who = $<HTMLInputElement>('#dip-name').value.trim() || 'A Very Hip Person';
      save('gs-name', $<HTMLInputElement>('#dip-name').value.trim());
      const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      $('#diploma').innerHTML = `
        <div class="dip-inner">
          <p class="dip-top">GenSpeak 2000 Online Academy</p>
          <p>This certifies that</p>
          <p class="dip-name">${esc(who)}</p>
          <p>has completed the Pop Quiz with a score of <b>${score} out of ${qs.length}</b> and is hereby declared</p>
          <p class="dip-rank">${esc(title)}</p>
          <p class="dip-foot"><span>${esc(date)}</span><span class="seal" aria-hidden="true">NO<br />CAP</span><span><i>Prof. Floppy</i><br />Dean of Slang</span></p>
        </div>`;
    };
    drawDiploma();
    $('#dip-name').addEventListener('input', drawDiploma);
    $('#dip-print').addEventListener('click', () => {
      $('#diploma-print').innerHTML = $('#diploma').outerHTML;
      window.print();
    });
    $('#quiz-again').addEventListener('click', () => {
      qs = makeQuiz();
      n = 0;
      score = 0;
      question();
    });
  };

  intro();
}

// ---------- Guestbook ----------

interface Entry {
  name: string;
  when: string;
  text: string;
}

function guestbookView(): void {
  const root = $('#view-guestbook');
  const mine = store<Entry[]>('gs-guestbook', []);
  const draw = (): void => {
    const all = [...mine.slice().reverse(), ...guestbook];
    $('#gb-list').innerHTML = all
      .map((g) => `<div class="gb-entry"><p class="gb-meta"><b>${esc(g.name)}</b> wrote on ${esc(g.when)}:</p><p>${esc(g.text)}</p></div>`)
      .join('');
  };
  root.innerHTML = `
    <div class="panel">
      <h2 class="h-bar">Sign Our Guestbook!</h2>
      <p>Tell the world what you learned! (Your entry is kept on this computer only.)</p>
      <form id="gb-form" class="gb-form">
        <label>Your Name: <input id="gb-name" maxlength="40" required placeholder="Grandpa Joe" /></label>
        <label>Your Message:<textarea id="gb-text" rows="3" maxlength="400" required placeholder="This website is bussin!!"></textarea></label>
        <button type="submit" class="btn">Sign Guestbook</button>
      </form>
    </div>
    <div class="panel"><div id="gb-list"></div></div>`;
  $<HTMLFormElement>('#gb-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $<HTMLInputElement>('#gb-name').value.trim();
    const text = $<HTMLTextAreaElement>('#gb-text').value.trim();
    if (!name || !text) return;
    mine.push({ name, text, when: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
    save('gs-guestbook', mine.slice(-20));
    $<HTMLTextAreaElement>('#gb-text').value = '';
    chime();
    draw();
  });
  draw();
}

// ---------- Professor Floppy ----------

let tipIndex = Math.floor(Math.random() * tips.length);

function tip(): void {
  $('#floppy-text').textContent = at(tips, tipIndex % tips.length);
  tipIndex++;
  $('#floppy').classList.add('talking');
}

function tipSoon(): void {
  setTimeout(tip, 2500);
}

function floppy(): void {
  $('#floppy-guy').addEventListener('click', () => {
    click();
    if ($('#floppy').classList.contains('talking')) $('#floppy').classList.remove('talking');
    else tip();
  });
  $('#floppy-next').addEventListener('click', () => {
    click();
    tip();
  });
  $('#floppy-close').addEventListener('click', () => $('#floppy').classList.remove('talking'));
  // The eyes follow the mouse pointer.
  const pupils = document.querySelectorAll<SVGCircleElement>('#floppy .pupil');
  const base: [number, number][] = [
    [23, 45],
    [37, 45],
  ];
  window.addEventListener('pointermove', (e) => {
    const r = $('#floppy-guy').getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height * 0.7);
    const d = Math.hypot(dx, dy) || 1;
    pupils.forEach((p, i) => {
      p.setAttribute('cx', String(at(base, i)[0] + (dx / d) * 2));
      p.setAttribute('cy', String(at(base, i)[1] + (dy / d) * 2));
    });
  });
}

// ---------- Hit counter ----------

function counter(): void {
  const visits = store('gs-visits', 0) + 1;
  save('gs-visits', visits);
  const days = Math.floor((Date.now() - Date.UTC(2000, 0, 1)) / 86_400_000);
  const n = 1_000_000 + days * 37 + visits;
  $('#counter').innerHTML = String(n)
    .padStart(8, '0')
    .split('')
    .map((d) => `<span>${d}</span>`)
    .join('');
}

// ---------- Start ----------

home();
lessons();
translator();
quiz();
guestbookView();
counter();
floppy();
route();
window.addEventListener('hashchange', () => {
  route();
  window.scrollTo(0, 0);
});
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const say = t.closest<HTMLElement>('[data-say]');
  if (say) speak(say.dataset.say ?? '');
  const from = t.closest<HTMLElement>('[data-say-from]');
  if (from) speak(($(from.dataset.sayFrom ?? '').textContent ?? '').replace(/[💀😭]/gu, ''));
  if (t.closest('.sidebar a')) click();
});
$('#sound-toggle').addEventListener('click', () => {
  setSound(isMuted());
  click();
});
splash();
