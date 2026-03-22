/**
 * Maps physical key (event.key) to touch-typing finger class.
 * Children see matching colors on the keyboard below.
 */
const keyFinger = {
  "`": "f-lp",
  "~": "f-lp",
  "1": "f-lp",
  "!": "f-lp",
  Tab: "f-lp",
  q: "f-lp",
  Q: "f-lp",
  a: "f-lp",
  A: "f-lp",
  z: "f-lp",
  Z: "f-lp",
  "\\": "f-rp",
  "|": "f-rp",

  "2": "f-lr",
  "@": "f-lr",
  w: "f-lr",
  W: "f-lr",
  s: "f-lr",
  S: "f-lr",
  x: "f-lr",
  X: "f-lr",

  "3": "f-lm",
  "#": "f-lm",
  e: "f-lm",
  E: "f-lm",
  d: "f-lm",
  D: "f-lm",
  c: "f-lm",
  C: "f-lm",

  "4": "f-li",
  $: "f-li",
  r: "f-li",
  R: "f-li",
  f: "f-li",
  F: "f-li",
  v: "f-li",
  V: "f-li",
  "5": "f-li",
  "%": "f-li",
  t: "f-li",
  T: "f-li",
  g: "f-li",
  G: "f-li",
  b: "f-li",
  B: "f-li",

  "6": "f-ri",
  "^": "f-ri",
  y: "f-ri",
  Y: "f-ri",
  h: "f-ri",
  H: "f-ri",
  n: "f-ri",
  N: "f-ri",
  "7": "f-ri",
  "&": "f-ri",
  u: "f-ri",
  U: "f-ri",
  j: "f-ri",
  J: "f-ri",
  m: "f-ri",
  M: "f-ri",

  "8": "f-rm",
  "*": "f-rm",
  i: "f-rm",
  I: "f-rm",
  k: "f-rm",
  K: "f-rm",
  ",": "f-rm",
  "<": "f-rm",

  "9": "f-rr",
  "(": "f-rr",
  o: "f-rr",
  O: "f-rr",
  l: "f-rr",
  L: "f-rr",
  ".": "f-rr",
  ">": "f-rr",

  "0": "f-rp",
  ")": "f-rp",
  p: "f-rp",
  P: "f-rp",
  ";": "f-rp",
  ":": "f-rp",
  "/": "f-rp",
  "?": "f-rp",
  "'": "f-rp",
  '"': "f-rp",
  "[": "f-rp",
  "{": "f-rp",
  "]": "f-rp",
  "}": "f-rp",
  "-": "f-rp",
  _: "f-rp",
  "=": "f-rp",
  "+": "f-rp",
  Backspace: "f-rp",
  Enter: "f-rp",

  " ": "f-thumb",
};

const KEY_ALIASES = {
  BSLASH: "\\",
  PIPE: "|",
};

/** Pipe-separated; use BSLASH and PIPE tokens where needed */
function getKeyList(el) {
  const raw = el.dataset.keys;
  if (!raw || !String(raw).trim()) return [];
  return String(raw)
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (Object.prototype.hasOwnProperty.call(KEY_ALIASES, s) ? KEY_ALIASES[s] : s));
}

const sampleLessons = [
  "a sad dad had a salad",
  "the quick fox jumps high",
  "pink purple blue are fun",
  "unicorns love to type",
  "hello tvesha keep practicing",
];

let lessonIndex = 0;
let text = sampleLessons[0];
let position = 0;
let errors = 0;
let startedAt = null;
let advanceTimer = null;

const textEl = document.getElementById("text-display");
const wpmEl = document.getElementById("wpm");
const accEl = document.getElementById("accuracy");
const restartBtn = document.getElementById("restart");
const keys = document.querySelectorAll(".key[data-keys]");

function renderText(wrongOverride) {
  const before = text.slice(0, position);
  const cur = text[position] || "";
  const after = text.slice(position + 1);

  let currentHtml = "";
  if (cur) {
    const cls = wrongOverride ? "current wrong" : "current";
    currentHtml = `<span class="${cls}">${escapeHtml(cur === " " ? "␣" : cur)}</span>`;
  }

  textEl.innerHTML = `<span class="done">${escapeHtml(before)}</span>${currentHtml}<span>${escapeHtml(after)}</span>`;
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fingerForKey(key) {
  return keyFinger[key] || null;
}

function highlightNextKey() {
  keys.forEach((k) => k.classList.remove("next"));
  const nextChar = text[position];
  if (nextChar == null) return;

  const candidates =
    nextChar === " "
      ? [" "]
      : [nextChar, nextChar.toLowerCase(), nextChar.toUpperCase()];

  for (const c of candidates) {
    const fg = fingerForKey(c);
    if (!fg) continue;
    keys.forEach((el) => {
      const list = getKeyList(el);
      if (list.includes(c)) el.classList.add("next");
    });
    break;
  }
}

function updateStats() {
  const typed = position + errors;
  const acc = typed === 0 ? 100 : Math.round((position / typed) * 100);
  accEl.textContent = `${acc}%`;

  if (!startedAt || position === 0) {
    wpmEl.textContent = "0";
    return;
  }
  const mins = (Date.now() - startedAt) / 60000;
  const words = position / 5;
  const wpm = mins > 0 ? Math.round(words / mins) : 0;
  wpmEl.textContent = String(wpm);
}

function startLesson() {
  if (advanceTimer !== null) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
  text = sampleLessons[lessonIndex % sampleLessons.length];
  position = 0;
  errors = 0;
  startedAt = null;
  renderText(false);
  highlightNextKey();
  updateStats();
}

function nextLessonIndexAvoidingRepeat() {
  const n = sampleLessons.length;
  if (n <= 1) {
    return lessonIndex % n;
  }
  const justFinished = text;
  let idx = ((lessonIndex % n) + 1) % n;
  let tries = 0;
  while (sampleLessons[idx] === justFinished && tries < n) {
    idx = (idx + 1) % n;
    tries += 1;
  }
  return idx;
}

function scheduleNextLine() {
  if (advanceTimer !== null) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
  advanceTimer = window.setTimeout(() => {
    advanceTimer = null;
    lessonIndex = nextLessonIndexAvoidingRepeat();
    startLesson();
  }, 1000);
}

function handleKeydown(e) {
  if (position >= text.length) return;

  if (e.key === "Tab") {
    e.preventDefault();
    return;
  }

  if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Escape"].includes(e.key)) {
    return;
  }

  if (e.key === "Backspace") {
    e.preventDefault();
    if (position > 0) {
      position -= 1;
      renderText(false);
      highlightNextKey();
      updateStats();
    }
    return;
  }

  const expected = text[position];
  if (expected === undefined) return;

  e.preventDefault();

  const pressed = e.key.length === 1 ? e.key : e.key;
  const match =
    pressed === expected ||
    (expected === " " && pressed === " ") ||
    (expected !== " " &&
      pressed.toLowerCase() === expected.toLowerCase() &&
      /[a-zA-Z]/.test(expected));

  keys.forEach((k) => {
    const list = getKeyList(k);
    if (list.includes(pressed) || list.includes(e.key)) {
      k.classList.add("pressed");
      setTimeout(() => k.classList.remove("pressed"), 120);
    }
  });

  if (!startedAt) startedAt = Date.now();

  if (match) {
    position += 1;
    renderText(false);
    highlightNextKey();
    updateStats();
    if (position >= text.length) {
      scheduleNextLine();
    }
  } else {
    errors += 1;
    renderText(true);
    updateStats();
    setTimeout(() => renderText(false), 200);
  }
}

document.addEventListener("keydown", handleKeydown);
restartBtn.addEventListener("click", startLesson);

startLesson();
