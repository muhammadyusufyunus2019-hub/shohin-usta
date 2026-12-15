const hero = document.querySelector('.hero');
const stage = hero.querySelector('.stage');
const phones = [...hero.querySelectorAll('.phone')];
const chips = [...hero.querySelectorAll('.chip')];
const pauseBtn = hero.querySelector('.pause');
const PAUSE_MS = 5000;
let current = 0;
let timer;
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
let held = false;

function show(index) {
  current = (index + phones.length) % phones.length;
  hero.dataset.slide = current;
  // 0 = markazda, 1 = burchakdagi keyingi, 2 = yashirin, 3 = chiqib ketgan
  phones.forEach((p, i) => { p.dataset.pos = (i - current + phones.length) % phones.length; });
  chips.forEach((c, i) => c.setAttribute('aria-pressed', i === current));
  schedule();
}

function schedule() {
  clearTimeout(timer);
  if (!paused && !held && !document.hidden) timer = setTimeout(() => show(current + 1), PAUSE_MS);
}

function setPaused(value) {
  paused = value;
  pauseBtn.classList.toggle('paused', paused);
  pauseBtn.setAttribute('aria-label', paused ? 'Slayderni davom ettirish' : 'Slayderni to‘xtatish');
  schedule();
}

hero.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(current + Number(b.dataset.step))));
chips.forEach((c, i) => c.addEventListener('click', () => show(i)));
pauseBtn.addEventListener('click', () => setPaused(!paused));
document.addEventListener('visibilitychange', schedule);

// Matn o‘qilayotganda yoki klaviatura bilan yurilganda slayd almashmaydi
const copy = hero.querySelector('.copy');
copy.addEventListener('mouseenter', () => { held = true; schedule(); });
copy.addEventListener('mouseleave', () => { held = false; schedule(); });
hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { held = true; schedule(); } });
hero.addEventListener('focusout', () => { held = false; schedule(); });

// Telefonda barmoq bilan surish
let startX = null;
stage.addEventListener('pointerdown', e => { startX = e.clientX; });
window.addEventListener('pointerup', e => {
  if (startX === null) return;
  const dx = e.clientX - startX;
  startX = null;
  if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
});
window.addEventListener('pointercancel', () => { startX = null; });
stage.addEventListener('dragstart', e => e.preventDefault());

// Mobil menyu
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
}
menuBtn.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => toggleMenu(false));
document.addEventListener('click', e => { if (!e.target.closest('.top')) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menuBtn.focus(); }
});

stage.classList.add('ready');
setPaused(paused);
show(0);
