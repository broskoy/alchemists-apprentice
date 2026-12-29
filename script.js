'use strict';

const $ = (id) => document.getElementById(id);

// ---------- Ingredients and potions ----------

// `first` and `last` build potion names, such as "Burning tide".
// `art` is the effect drawn on the ingredient, centred on 0,0 and about 14 units wide.
const INGREDIENTS = [
  {
    name: 'Ember root',
    first: 'Burning',
    last: 'flame',
    color: '#d7352b',
    art: '<path fill="#ffd24a" d="M0-7C5-3 6 0 5 3A5 5 0 0 1-5 3C-5 1-4 0-3-2C-2-1-1-1-1-2C-1-4-1-5 0-7z"/><path fill="#fff3c4" d="M0 0C3 3 2 6 0 6S-3 3 0 0z"/>',
  },
  {
    name: 'Moonwater',
    first: 'Moonlit',
    last: 'tide',
    color: '#2b62d9',
    art: '<path fill="#e6eeff" d="M2-7A7 7 0 1 0 7 3A6 6 0 0 1 2-7z"/>',
  },
  {
    name: 'Sunpetal',
    first: 'Sunlit',
    last: 'bloom',
    color: '#f6c62f',
    art: '<g fill="#e2571a"><circle cy="-4" r="2.9"/><circle cx="4" cy="-1" r="2.9"/><circle cx="2.4" cy="3.6" r="2.9"/><circle cx="-2.4" cy="3.6" r="2.9"/><circle cx="-4" cy="-1" r="2.9"/></g><circle r="2.3" fill="#fff6c9"/>',
  },
  {
    name: 'Fern moss',
    first: 'Mossy',
    last: 'fern',
    color: '#1f8048',
    art: '<path fill="#b9f28c" d="M-6 6C-7-2-1-6 6-6C6 2 2 7-6 6z"/><path d="M-6 6L3-3" stroke="#1f6b3a" stroke-width="1.4"/>',
  },
  {
    name: 'Amethyst',
    first: 'Crystal',
    last: 'shard',
    color: '#7d3fc2',
    art: '<path fill="#f3e6ff" d="M6.5-3.5L7 .5L3 6.5H0L3.5-1.5z"/><path fill="#cfa6fa" d="M-6.5-2L-3.5-.5L-1 6.5H-3.5L-7 1.5z"/><path fill="#e9d2ff" d="M0-8L3-3.5L1.5 6.5H-1.5L-3-3.5z"/><path fill="#b98af0" d="M0-8L3-3.5L1.5 6.5H0z"/>',
  },
  {
    name: 'Honey amber',
    first: 'Honeyed',
    last: 'amber',
    color: '#f08228',
    art: '<path fill="#7c2d00" d="M-7-6.5H7V-1A1.7 1.7 0 0 1 3.6-1V-2A1.1 1.1 0 0 0 1.4-2V5A1.9 1.9 0 0 1-2.4 5V-1A1 1 0 0 0-4.4-1V1A1.3 1.3 0 0 1-7 1z"/>',
  },
  {
    name: 'Frost salt',
    first: 'Frozen',
    last: 'frost',
    color: '#5cd0e6',
    art: '<path fill="none" stroke="#0b4a78" stroke-width="1.7" stroke-linecap="round" d="M0-6.5V6.5M-5.6-3.2L5.6 3.2M-5.6 3.2L5.6-3.2M-2-5.5L0-3.5L2-5.5M-2 5.5L0 3.5L2 5.5"/>',
  },
  {
    name: 'Bubble coral',
    first: 'Bubbling',
    last: 'foam',
    color: '#f79cc4',
    art: '<g fill="#fff" stroke="#b3245f" stroke-width="1.3"><circle cx="-2" cy="2.5" r="3.7"/><circle cx="3.8" cy="-1.5" r="2.5"/><circle cx="-1.5" cy="-5" r="1.7"/></g>',
  },
  {
    name: 'Iron bark',
    first: 'Ironbound',
    last: 'bark',
    color: '#74472a',
    art: '<g fill="none" stroke="#efc08a" stroke-width="1.5"><circle r="6"/><circle r="3.3"/></g><circle r="1.1" fill="#efc08a"/>',
  },
  {
    name: 'Star dust',
    first: 'Starry',
    last: 'dust',
    color: '#ecebe4',
    art: '<path fill="#c08a00" d="M-1-5.5Q0 0 6 1Q0 2-1 7.5Q-2 2-7.5 1Q-2 0-1-5.5z"/><path fill="#c08a00" d="M4.5-7Q5-4.5 7.5-4Q5-3.5 4.5-1Q4-3.5 1.5-4Q4-4.5 4.5-7z"/>',
  },
];
const ALL_INGREDIENTS = INGREDIENTS.map((_, i) => i);

// A potion is a sorted pair of ingredient indexes, such as [0, 4]. A half-filled slot holds just one, [0].
function potionsFrom(ingredients, withSelf) {
  return ingredients.flatMap((a, i) => ingredients.slice(withSelf ? i : i + 1).map((b) => [a, b]));
}
const ALL_POTIONS = potionsFrom(ALL_INGREDIENTS, true);

const isFull = (potion) => potion?.length === 2;
const isSelf = ([a, b]) => a === b;
const isSame = (p, q) => p[0] === q[0] && p[1] === q[1];
const sharesIngredient = (p, q) => p.some((x) => q.includes(x));

const potionName = ([a, b]) =>
  a === b ? `Pure ${INGREDIENTS[a].name.toLowerCase()}` : `${INGREDIENTS[a].first} ${INGREDIENTS[b].last}`;
const ingredientNames = (potion) => potion.map((i) => INGREDIENTS[i].name).join(' and ');

// ---------- Rules ----------

const SIZES = [3, 4, 5, 6, 7, 8, 9, 10];
const RESULTS = {
  yes: { mark: '✓', label: 'correct' },
  move: { mark: '↔', label: 'wrong slot' },
  half: { mark: '½', label: 'one shared ingredient' },
  no: { mark: '✕', label: 'nothing shared' },
};

function judge(code, guess, swap) {
  return guess.map((potion, i) => {
    if (isSame(potion, code[i])) return 'yes';
    if (swap && code.some((other) => isSame(other, potion))) return 'move';
    return sharesIngredient(potion, code[i]) ? 'half' : 'no';
  });
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Every game uses its own random ingredients. Of a few random sets, this takes the one with the most potions
// still missing from the book. The code is then drawn fairly from that set, so the book gives nothing away.
const SET_TRIES = 6;
function pickIngredients(size, withSelf, found) {
  let best;
  let mostMissing = -1;
  for (let i = 0; i < SET_TRIES; i++) {
    const set = shuffle([...ALL_INGREDIENTS])
      .slice(0, size)
      .sort((a, b) => a - b);
    const missing = potionsFrom(set, withSelf).filter((p) => !found.includes(p.join())).length;
    if (missing > mostMissing) {
      mostMissing = missing;
      best = set;
    }
  }
  return best;
}

// Gold: solved in no more guesses than the code is long. Silver: solved.
function medalFor(size, best) {
  if (!best) return '';
  return best <= size ? 'gold' : 'silver';
}

// ---------- State ----------

const STORAGE_KEY = 'alchemists-apprentice';

// Saved in full after every change:
//   view: 'menu', 'game' or 'book'    n: size           set: ingredients in play
//   code, guesses, tray (current guess), at (selected slot), done: '', 'won' or 'lost'
//   self, swap: options of this game  opt: options for the next game
//   found: potions in the book        news: potions found by the last win    best: best score by size
//   guideRead: true once the last page of the guide has been seen. New players can't start before that.
let state;
let chosenSize = 4;
let bookFilter = null;

function newGame(size, view, { self, swap }) {
  const { found = [], best = {}, opt = { self: true, swap: true }, guideRead = false } = state ?? {};
  const set = pickIngredients(size, self, found);
  chosenSize = size;
  state = {
    view,
    n: size,
    set,
    self,
    swap,
    opt,
    found,
    best,
    guideRead,
    code: shuffle(potionsFrom(set, self)).slice(0, size),
    guesses: [],
    tray: Array(size).fill(null),
    at: 0,
    done: '',
    news: [],
  };
  draw();
}

const isFound = (potion) => state.found.includes(potion.join());

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be blocked, for example in private windows. The game still works without it.
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const valid =
      SIZES.includes(saved?.n) && saved.code?.length === saved.n && saved.set && saved.found && saved.best;
    if (!valid) return null;
    // Saves from before guideRead existed: anyone who has found a potion knows how to play.
    saved.guideRead ??= saved.found.length > 0;
    return saved;
  } catch {
    return null;
  }
}

// ---------- Pictures ----------

const FLASK = 'M15 3h10v13c7 2 12 7 12 14 0 9-7 15-17 15S3 39 3 30c0-7 5-12 12-14z';
const CORK = 'M12 3h16';

const ingredientIcon = (i) => `<svg viewBox="-9 -9 18 18" aria-hidden="true">${INGREDIENTS[i].art}</svg>`;

// Two colours swirl together and each side shows its ingredient's effect.
// A self potion is a single colour with one large effect.
function flask(potion) {
  const [a, b] = potion ?? [];
  const colorOf = (i) => INGREDIENTS[i]?.color ?? '#ffffff22';
  const effect = (i, x, y, scale) =>
    i === undefined ? '' : `<g transform="translate(${x} ${y}) scale(${scale})">${INGREDIENTS[i].art}</g>`;

  let contents;
  if (a === b) {
    contents = `<path fill="${colorOf(a)}" d="M0 17h40v30H0z"/>${effect(a, 20, 31, 1.6)}`;
  } else {
    const blend =
      b === undefined ? '' : `stroke:color-mix(in oklab,${colorOf(a)},${colorOf(b)});stroke-width:3`;
    contents = `<path fill="${colorOf(b)}" d="M0 17h40v30H0z"/>
      <path fill="${colorOf(a)}" style="${blend}" d="M-3 17H20C9 25 31 37 20 50H-3z"/>
      ${effect(a, 11.5, 32, 0.95)}${effect(b, 28.5, 29, 0.95)}`;
  }
  return `<svg viewBox="0 0 40 47" aria-hidden="true">
    <g clip-path="url(#flask-shape)"><path fill="#ffffff55" d="M0 0h40v47H0z"/>${contents}</g>
    <path d="${FLASK}" fill="none" stroke="#fbf6e9" stroke-width="2"/>
    <path d="${CORK}" stroke="#c98a55" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

const UNKNOWN_FLASK = `<svg viewBox="0 0 40 47" aria-hidden="true">
  <path d="${FLASK}" fill="#171412" stroke="#5f5a52" stroke-width="2"/>
  <path d="${CORK}" stroke="#5f5a52" stroke-width="5" stroke-linecap="round"/>
  <text x="20" y="36.5" text-anchor="middle" font-size="17" font-weight="800" fill="#8b8477">?</text>
</svg>`;

const MEDALS = {
  '': { disc: '#1f1c19', rim: '#6b655c', text: '#cfc3ae', ribbon: '#1f1c19' },
  silver: { disc: '#d3d7da', rim: '#969ca2', text: '#30353a', ribbon: '#54708f' },
  gold: { disc: '#f2c64f', rim: '#b27f1c', text: '#4a3000', ribbon: '#a23c2b' },
};
function medalPicture(size, medal) {
  const { disc, rim, text, ribbon } = MEDALS[medal];
  return `<svg viewBox="0 0 48 54" aria-hidden="true">
    <path fill="${ribbon}" d="M12 30h11v23l-6-5-7 4zM25 30h11l2 22-7-4-6 5z"/>
    <circle cx="24" cy="21" r="18.5" fill="${disc}" stroke="${rim}" stroke-width="3"/>
    <circle cx="24" cy="21" r="13.5" fill="none" stroke="${rim}" stroke-width="1.2"/>
    <text x="24" y="27.5" text-anchor="middle" font-size="19" font-weight="800" fill="${text}">${size}</text>
  </svg>`;
}

// ---------- Drawing ----------

function draw({ scroll = false } = {}) {
  const restoreFocus = rememberFocus();
  for (const view of ['menu', 'game', 'book']) $(view).hidden = state.view !== view;
  if (state.view === 'menu') drawMenu();
  if (state.view === 'game') drawGame();
  if (state.view === 'book') drawBook();
  if (scroll) $('main').scrollTop = $('main').scrollHeight;
  restoreFocus();
  save();
}

// Drawing replaces buttons, so keyboard users would lose their place without this.
function rememberFocus() {
  const button = document.activeElement;
  const list = button?.parentElement;
  if (!list?.id || !button.matches(':focus-visible')) return () => {};
  const index = [...list.children].indexOf(button);
  return () => {
    if (!button.isConnected) $(list.id).children[index]?.focus();
  };
}

function drawMenu() {
  const { n, guesses, tray, done, best } = state;
  const inProgress = !done && (guesses.length > 0 || tray.some(Boolean));
  $('saved').hidden = !inProgress;
  $('savedText').textContent = `Size ${n} in progress, guess ${guesses.length + 1}`;
  $('new').textContent = inProgress ? 'Start a new game' : 'Start';
  $('sizes').innerHTML = SIZES.map((size) => {
    const score = best[size];
    const medal = medalFor(size, score);
    const label = medal ? `${medal} medal, best ${score}` : 'no medal yet';
    return `<button data-size="${size}" aria-pressed="${size === chosenSize}" aria-label="Size ${size}, ${label}">${medalPicture(size, medal)}</button>`;
  }).join('');
}

function drawGame() {
  const { n, set, code, guesses, tray, at, done, self, swap, news } = state;
  const count = guesses.length;
  const layout = `--n:${n};--c:${columns(n)}`;

  $('where').textContent = done ? `Size ${n}` : `Size ${n}, guess ${count + 1}`;
  $('none').hidden = count > 0 || done !== '';
  const shelves = guesses.map((guess, i) => shelf(guess, judge(code, guess, swap), i + 1, layout));
  if (done === 'lost')
    shelves.push(
      shelf(
        code,
        code.map(() => 'yes'),
        '=',
        layout,
      ),
    );
  $('board').innerHTML = shelves.join('');

  $('play').hidden = done !== '';
  $('over').hidden = done === '';
  if (done) {
    $('msg').textContent = resultMessage();
    $('news').hidden = news.length === 0;
    $('news').innerHTML =
      `<p>${plural(news.length, 'new potion')} in your book</p>` +
      news
        .map((p) => `<button data-potion="${p}" aria-label="${potionName(p)}">${flask(p)}</button>`)
        .join('');
    return;
  }

  $('tray').style.cssText = $('bases').style.cssText = layout;
  $('tray').innerHTML = tray
    .map((potion, i) => {
      const label = potion ? ingredientNames(potion) : 'empty';
      return `<button data-slot="${i}" aria-pressed="${i === at}" aria-label="Slot ${i + 1}, ${label}">${flask(potion)}</button>`;
    })
    .join('');
  const half = tray[at]?.length === 1 ? tray[at][0] : null;
  $('bases').innerHTML = set.map((i) => ingredientButton(i, !self && half === i ? 'disabled' : '')).join('');
  $('go').disabled = !canGuess();
  $('clear').disabled = !tray.some(Boolean);
}

function drawBook() {
  $('pickBase').innerHTML = ALL_INGREDIENTS.map((i) =>
    ingredientButton(i, `aria-pressed="${i === bookFilter}"`),
  ).join('');
  $('about').textContent =
    bookFilter === null
      ? `${state.found.length} of ${ALL_POTIONS.length} found`
      : INGREDIENTS[bookFilter].name;
  $('all').innerHTML = ALL_POTIONS.filter((p) => bookFilter === null || p.includes(bookFilter))
    .map((p) => {
      const found = isFound(p);
      const label = found ? potionName(p) : 'Not found yet';
      return `<button data-potion="${p}" aria-label="${label}">${found ? flask(p) : UNKNOWN_FLASK}</button>`;
    })
    .join('');
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// On phones, codes longer than 5 wrap onto two rows.
const columns = (size) => (size <= 5 ? size : Math.ceil(size / 2));

function ingredientButton(i, attributes) {
  const { name, color } = INGREDIENTS[i];
  return `<button data-ingredient="${i}" style="background:${color}" aria-label="${name}" ${attributes}>${ingredientIcon(i)}</button>`;
}

function shelf(potions, results, label, layout) {
  const cells = potions.map((potion, i) => {
    const { mark, label: result } = RESULTS[results[i]];
    return `<button class="cell ${results[i]}" data-potion="${potion}" aria-label="Slot ${i + 1}, ${ingredientNames(potion)}, ${result}">${flask(potion)}${mark}</button>`;
  });
  return `<div class="row"><b>${label}</b><div class="slots" style="${layout}">${cells.join('')}</div></div>`;
}

function resultMessage() {
  const { n, guesses, done } = state;
  if (done === 'lost') return 'The code is on the last shelf.';
  const medal =
    medalFor(n, guesses.length) === 'gold' ? 'Gold medal!' : `Silver medal. Gold needs ${n} or fewer.`;
  return `Solved in ${guesses.length}. ${medal}`;
}

// ---------- Playing ----------

function show(view) {
  state.view = view;
  draw({ scroll: true });
}

function placePotion(potion) {
  if (state.done) return;
  const { tray, n } = state;
  tray[state.at] = potion;
  // Move on to the next slot that isn't full. If there is none, stay here.
  for (let step = 1; step <= n; step++) {
    const i = (state.at + step) % n;
    if (!isFull(tray[i])) {
      state.at = i;
      break;
    }
  }
  draw();
}

function addIngredient(i) {
  const { tray, at, set, self } = state;
  if (!set.includes(i)) return;
  const current = tray[at];
  if (current?.length !== 1) {
    tray[at] = [i];
    draw();
  } else if (self || current[0] !== i) {
    placePotion([current[0], i].sort((a, b) => a - b));
  }
}

function erase() {
  if (!state.tray[state.at] && state.at > 0) state.at--;
  state.tray[state.at] = null;
  draw();
}

function clearTray() {
  state.tray.fill(null);
  state.at = 0;
  draw();
}

// The last guess stays in the tray, so it can't be sent again until something changes.
function canGuess() {
  const { tray, guesses } = state;
  const last = guesses.at(-1);
  return tray.every(isFull) && !last?.every((potion, i) => isSame(potion, tray[i]));
}

function submitGuess() {
  if (!canGuess()) return;
  const { n, code, tray, guesses, found, best } = state;
  guesses.push([...tray]);
  if (code.every((potion, i) => isSame(potion, tray[i]))) {
    state.done = 'won';
    state.news = code.filter((potion) => !isFound(potion));
    found.push(...state.news.map((potion) => potion.join()));
    best[n] = Math.min(best[n] ?? Infinity, guesses.length);
  }
  state.at = 0;
  draw({ scroll: true });
}

function giveUp() {
  state.done = 'lost';
  show('game');
}

// ---------- Potion book ----------

function openPotion(potion) {
  const found = isFound(potion);
  $('cardArt').innerHTML = found ? flask(potion) : UNKNOWN_FLASK;
  $('cardName').textContent = found ? potionName(potion) : 'Not found yet';
  if (found) {
    $('cardMix').textContent = isSelf(potion)
      ? `${INGREDIENTS[potion[0]].name}, twice`
      : ingredientNames(potion);
  } else {
    $('cardMix').textContent =
      'Solve a code that contains this potion to reveal it.' +
      (isSelf(potion) ? ' It only appears with self potions on.' : '');
  }
  $('card').showModal();
}

// ---------- Options and backup codes ----------

function drawOptions() {
  $('optSelf').setAttribute('aria-checked', state.opt.self);
  $('optSwap').setAttribute('aria-checked', state.opt.swap);
}

function toggleOption(key) {
  state.opt[key] = !state.opt[key];
  drawOptions();
  save();
}

// AA1, then the found potions as 55 bits in hex, then the best score of each size in base 36.
function exportCode() {
  const bits = ALL_POTIONS.map((p) => (isFound(p) ? 1 : 0))
    .join('')
    .padEnd(56, '0');
  const potions = bits
    .match(/.{4}/g)
    .map((b) => parseInt(b, 2).toString(16))
    .join('');
  const scores = SIZES.map((size) => Math.min(35, state.best[size] ?? 0).toString(36)).join('');
  return `AA1-${potions}-${scores}`;
}

// Loading only ever adds: found potions are combined and the better score wins.
function importCode(text) {
  const match = /^AA1-([0-9a-f]{14})-([0-9a-z]{8})$/i.exec(text.replace(/\s/g, ''));
  if (!match) return null;
  const bits = [...match[1]].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('');
  const newPotions = ALL_POTIONS.filter((p, i) => bits[i] === '1' && !isFound(p));
  state.found.push(...newPotions.map((p) => p.join()));

  let betterScores = 0;
  SIZES.forEach((size, i) => {
    const score = parseInt(match[2][i], 36);
    if (score > 0 && score < (state.best[size] ?? Infinity)) {
      state.best[size] = score;
      betterScores++;
    }
  });
  return { potions: newPotions.length, scores: betterScores };
}

const setBackupNote = (text) => ($('backupNote').textContent = text);

function openOptions() {
  drawOptions();
  $('codeOut').value = exportCode();
  $('codeIn').value = '';
  setBackupNote('');
  $('options').showModal();
  $('options').scrollTop = 0;
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText($('codeOut').value);
    setBackupNote('Copied.');
  } catch {
    $('codeOut').select();
    setBackupNote('Couldn’t copy by itself. The code is selected, so copy it from there.');
  }
}

function loadCode() {
  const added = importCode($('codeIn').value);
  if (!added) {
    setBackupNote('That code doesn’t look right. Check that all of it was copied.');
    return;
  }
  state.guideRead = true;
  $('codeOut').value = exportCode();
  draw();
  setBackupNote(
    added.potions || added.scores
      ? `Added ${plural(added.potions, 'potion')} and ${plural(added.scores, 'better score')}.`
      : 'You already have everything in that code.',
  );
}

// ---------- Guide ----------

const pages = $('pages');
const lastPage = pages.children.length - 1;
let currentPage = 0;
let startAfterGuide = false;

// The pictures in the guide are written as data attributes in the HTML.
function drawGuide() {
  const fill = (key, render) => {
    for (const el of pages.querySelectorAll(`[data-${key}]`)) render(el, el.dataset[key]);
  };
  const toPotion = (text) => text.split(',').map(Number);
  fill('flask', (el, value) => (el.innerHTML = flask(toPotion(value))));
  fill('unknown', (el) => (el.innerHTML = UNKNOWN_FLASK));
  fill('medal', (el, value) => (el.innerHTML = medalPicture(5, value)));
  fill('icon', (el, value) => {
    el.style.background = INGREDIENTS[value].color;
    el.innerHTML = ingredientIcon(value);
  });
  fill('result', (el, value) => {
    const [result, potion] = value.split(':');
    el.classList.add('cell', result);
    el.innerHTML = flask(toPotion(potion)) + RESULTS[result].mark;
  });
  $('dots').innerHTML = [...pages.children]
    .map(
      (page, i) =>
        `<button data-page="${i}" aria-label="Page ${i + 1}, ${page.querySelector('h2').textContent}"></button>`,
    )
    .join('');
}

function updateGuide() {
  currentPage = Math.round(pages.scrollLeft / (pages.clientWidth || 1));
  [...$('dots').children].forEach((dot, i) => dot.setAttribute('aria-current', i === currentPage));
  $('prev').disabled = currentPage === 0;
  const finish = startAfterGuide ? 'Start' : 'Got it';
  $('nextPage').textContent = currentPage === lastPage ? finish : 'Next';
  if (currentPage === lastPage && !state.guideRead) {
    state.guideRead = true;
    save();
  }
}

function turnTo(page, behavior = 'smooth') {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pages.scrollTo({ left: page * pages.clientWidth, behavior: reduced ? 'instant' : behavior });
}

function openGuide() {
  $('rules').showModal();
  turnTo(0, 'instant');
  updateGuide();
}

function nextGuidePage() {
  if (currentPage < lastPage) {
    turnTo(currentPage + 1);
    return;
  }
  $('rules').close();
  if (startAfterGuide) newGame(chosenSize, 'game', state.opt);
}

function start() {
  if (state.guideRead) {
    newGame(chosenSize, 'game', state.opt);
  } else {
    startAfterGuide = true;
    openGuide();
  }
}

// ---------- Events ----------

const onClick = (id, handler) => $(id).addEventListener('click', handler);

// One listener for a whole list of buttons. It passes on the value of the clicked button's data attribute.
function onPick(id, key, handler) {
  onClick(id, (event) => {
    const button = event.target.closest(`[data-${key}]`);
    if (button) handler(button.dataset[key]);
  });
}
const onPickPotion = (id, handler) => onPick(id, 'potion', (value) => handler(value.split(',').map(Number)));

onPick('sizes', 'size', (value) => {
  chosenSize = Number(value);
  draw();
});
onClick('new', start);
onClick('resume', () => show('game'));
onClick('reveal', giveUp);
onClick('rulesBtn', openGuide);
onClick('optionsBtn', openOptions);
onClick('bookBtn', () => {
  bookFilter = null;
  show('book');
  $('shelves').scrollTop = 0;
});

for (const id of ['back', 'toMenu']) {
  onClick(id, () => {
    chosenSize = state.n;
    show('menu');
  });
}
onClick('rulesBtn2', openGuide);
onPickPotion('board', placePotion);
onPick('tray', 'slot', (value) => {
  state.at = Number(value);
  draw();
});
onPick('bases', 'ingredient', (value) => addIngredient(Number(value)));
onClick('clear', clearTray);
onClick('go', submitGuess);
onPickPotion('news', openPotion);
onClick('again', () => newGame(state.n, 'game', state));

onClick('bookBack', () => show('menu'));
onPick('pickBase', 'ingredient', (value) => {
  bookFilter = bookFilter === Number(value) ? null : Number(value);
  draw();
});
onPickPotion('all', openPotion);

onClick('optSelf', () => toggleOption('self'));
onClick('optSwap', () => toggleOption('swap'));
onClick('codeCopy', copyCode);
onClick('codeLoad', loadCode);

pages.addEventListener('scroll', updateGuide, { passive: true });
onPick('dots', 'page', (value) => turnTo(Number(value)));
onClick('prev', () => turnTo(currentPage - 1));
onClick('nextPage', nextGuidePage);
$('rules').addEventListener('close', () => (startAfterGuide = false));
$('rules').addEventListener('keydown', (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  turnTo(currentPage + step);
});

// Dialogs close with their close button, with Escape, or with a click outside them.
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    const { clientX: x, clientY: y } = event;
    const outside = event.target === dialog && (x < left || x > right || y < top || y > bottom);
    if (outside || event.target.closest('[data-close]')) dialog.close();
  });
}

addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (state.view !== 'game' || state.done || $('rules').open) return;
  const { key, target } = event;
  if (/^[0-9]$/.test(key)) {
    // 1 is the first ingredient and 0 is the tenth.
    addIngredient(state.set[(Number(key) + 9) % 10]);
  } else if (key === 'Backspace') {
    event.preventDefault();
    erase();
  } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    state.at = (state.at + (key === 'ArrowLeft' ? state.n - 1 : 1)) % state.n;
    draw();
  } else if (key === 'Enter' && !target.closest('button')) {
    submitGuess();
  }
});

// ---------- Start ----------

$('art').innerHTML = [
  [0, 5],
  [1, 6],
  [2, 2],
  [4, 7],
]
  .map(flask)
  .join('');
drawGuide();
state = load();
if (state) {
  chosenSize = state.n;
  draw({ scroll: true });
} else {
  newGame(chosenSize, 'menu', { self: true, swap: true });
}
