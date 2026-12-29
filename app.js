// Языки, день и ночь, снимки, просьбы словами. Контакт вписать сюда: тогда внизу появится кнопка «Написать нам»
const CONTACT = ''; // например https://t.me/имя
// Установщик лежит в «Releases» на GitHub. Адрес всегда ведёт на последний выпуск, поэтому имя файла в новых выпусках не менять
const DOWNLOAD = 'https://github.com/Vllla/landgen/releases/latest/download/LandGen-Setup.exe';
{
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], N = { uk: 0, en: 1 }, W = window.WORDS;
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, load = k => { try { return localStorage.getItem(k); } catch { return null; } };
const ru = { title: document.title, desc: $('meta[name=description]').content, pcOnly: 'LandGen работает на компьютере с Windows 10 или 11. Открой этот сайт на нём и скачай оттуда.' };
for (const [a, get] of [['t', e => e.textContent], ['ta', e => e.getAttribute('aria-label')], ['tl', e => e.alt]]) for (const e of $$(`[data-${a}]`)) ru[e.dataset[a]] ??= get(e);
const t = k => lang === 'ru' ? ru[k] : W[k]?.[N[lang]] ?? ru[k];
let lang = new URLSearchParams(location.search).get('lang') || load('lgs-lang') || (navigator.languages || []).map(x => x.slice(0, 2)).find(x => ['ru', 'uk', 'en'].includes(x)) || 'en'; if (!['ru', 'uk', 'en'].includes(lang)) lang = 'ru';

const STYLES = [['calm', 'Спокойный', 'Спокійний', 'Calm'], ['bold', 'Яркий', 'Яскравий', 'Bold'], ['premium', 'Премиум', 'Преміум', 'Premium'], ['tech', 'Технический', 'Технічний', 'Technical'], ['soft', 'Нежный', 'Ніжний', 'Soft'], ['column', 'Лента', 'Стрічка', 'Feed'], ['shop', 'Витрина', 'Вітрина', 'Showcase'], ['night', 'Чёрная пятница', 'Чорна п’ятниця', 'Black Friday'], ['cover', 'Обложка', 'Обкладинка', 'Cover'], ['center', 'По центру', 'По центру', 'Centered'], ['brut', 'Дерзкий', 'Зухвалий', 'Daring'], ['bento', 'Плитка', 'Плитка', 'Tiles'], ['mag', 'Журнал', 'Журнал', 'Magazine'], ['glass', 'Стекло', 'Скло', 'Glass'], ['eco', 'Природный', 'Природний', 'Natural'], ['retro', 'Ретро', 'Ретро', 'Retro']];
$('#sts').innerHTML = STYLES.map(([k]) => `<li><button class="shot"><img src="st/${k}.webp" width="600" height="450" loading="lazy" alt=""><span></span></button></li>`).join('');

function look() { // всё, что зависит от языка и темы
  const night = root.dataset.theme === 'dark'; root.lang = lang; document.title = t('title'); $('meta[name=description]').content = t('desc'); $('meta[name=theme-color]').content = night ? '#0d2f29' : '#0b5f52';
  for (const e of $$('[data-t]')) e.textContent = t(e.dataset.t); for (const e of $$('[data-ta]')) e.setAttribute('aria-label', t(e.dataset.ta)); for (const e of $$('[data-tl]')) e.alt = t(e.dataset.tl);
  for (const e of $$('[data-s]')) e.src = `img/${e.dataset.s}-${lang}-${night ? 'n' : 'd'}.webp`; for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  $$('#sts li').forEach((e, i) => { const n = STYLES[i][{ ru: 1, uk: 2, en: 3 }[lang]]; e.querySelector('span').textContent = e.querySelector('img').alt = n; });
  mini(); document.dispatchEvent(new CustomEvent('look', { detail: { lang, night } })); window.LOOK = { lang, night };
}
for (const b of $$('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; save('lgs-lang', lang); look(); };
// тема меняется волной слева направо, как в самой программе: старый вид держит снимок, новый проявляется мягким краем
let goal = root.dataset.theme, wave = 0;
$('#theme').onclick = async () => {
  goal = goal === 'dark' ? 'light' : 'dark'; save('lgs-theme', goal); const my = ++wave, paint = () => { root.dataset.theme = goal; look(); };
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return paint();
  const seen = $$('[data-s]').filter(e => { const r = e.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; }); // снимки другой темы загружаем заранее, иначе мигнут посреди волны
  await Promise.race([Promise.all(seen.map(e => { const i = new Image(); i.src = `img/${e.dataset.s}-${lang}-${goal === 'dark' ? 'n' : 'd'}.webp`; return i.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 900))]); if (my !== wave) return;
  root.classList.add('wave');
  try {
    const v = document.startViewTransition(paint); await v.ready;
    root.animate({ maskPosition: ['100% 0', '0% 0'], webkitMaskPosition: ['100% 0', '0% 0'] }, { duration: 1000, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' }); await v.finished;
  } catch {} // вкладку спрятали или нажали ещё раз: тема всё равно сменилась
  if (my === wave) root.classList.remove('wave');
};

// ---------- просьбы словами ----------
const SAID = { blue: ['Перекрасил в синий.', 'Перефарбував у синій.', 'It’s blue now.'], price: ['Цена 1 499 грн, скидку пересчитал.', 'Ціна 1 499 грн, знижку перерахував.', 'Price is 1,499 UAH, discount recalculated.'], timer: ['Таймер убрал.', 'Таймер прибрав.', 'Timer removed.'], head: ['Заголовок поменял.', 'Заголовок змінив.', 'Headline changed.'], undo: ['Вернул как было.', 'Повернув як було.', 'Back to how it was.'] };
const HEAD = ['Порядок за минуту', 'Порядок за хвилину', 'Tidy in a minute']; let did = [], last = '';
function mini() {
  const i = { ru: 0, uk: 1, en: 2 }[lang], m = $('#mini'), en = lang === 'en', num = n => en ? n.toLocaleString('en-US') : String(n).replace(/(\d)(\d{3})$/, '$1\u00a0$2'), p = did.includes('price') ? 1499 : 1599;
  m.style.setProperty('--c', did.includes('blue') ? '#1d56d8' : '#0d7a67'); $('#mp').textContent = num(p); m.querySelector('s').textContent = num(2100); m.querySelector('.off').textContent = `−${Math.round((1 - p / 2100) * 100)}%`;
  m.querySelector('.tm').style.display = did.includes('timer') ? 'none' : ''; m.querySelector('.h').textContent = did.includes('head') ? HEAD[i] : t('m1'); $('#ans').textContent = last ? SAID[last][i] : ''; $('#chips .un').disabled = !did.length;
}
$('#chips').onclick = e => { const c = e.target.closest('button')?.dataset.c; if (!c) return; if (c === 'undo') { did.pop(); last = 'undo'; } else { if (!did.includes(c)) did.push(c); last = c; } mini(); };

// ---------- снимок крупно ----------
const big = $('#big'); document.addEventListener('click', e => { const s = e.target.closest('.shot'); if (s) { const i = s.querySelector('img'); big.firstChild.src = i.src; big.firstChild.alt = i.alt; big.showModal(); } else if (big.open) big.close(); });
// с телефона и Mac файл не нужен: говорим, что программа для Windows
for (const b of $$('[data-get]')) b.onclick = () => { const p = b.closest('.acts').nextElementSibling, pc = /Windows NT/.test(navigator.userAgent); p.dataset.t = pc ? 'got' : 'pcOnly'; p.textContent = t(p.dataset.t); p.hidden = false; if (pc) { const a = document.createElement('a'); a.href = DOWNLOAD; a.click(); } };
if (CONTACT) { const a = $('#ask'); a.href = CONTACT; a.hidden = false; }
look();
}
