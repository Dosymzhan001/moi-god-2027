'use strict';
{
/* ---------- помощники ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => iso(new Date());
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => dt(s).getDay() || 7;
const mon = s => add(s, 1 - dow(s));
const diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const DN = ['', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const MG = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MN = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const dm = s => { const d = dt(s); return d.getDate() + ' ' + MG[d.getMonth()]; };
const dmy = s => dm(s) + (s.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + s.slice(0, 4));
const wd = s => ['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'][dt(s).getDay()];
const nf = (n, d = 0) => Number(n || 0).toLocaleString('ru-RU', {maximumFractionDigits: d}).replace(/^-/, '−');
const kzt = n => nf(n) + ' ₸';
const pl = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
const num = v => { const n = parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const sum = (a, f) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
const clamp = x => Math.max(0, Math.min(1, x || 0));
const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const dur = m => Math.floor(m / 60) + ' ч' + (m % 60 ? ' ' + m % 60 + ' мин' : '');
const slept = d => d && d.bed && d.wake ? (mins(d.wake) - mins(d.bed) + 1440) % 1440 : 0;

/* ---------- значки ---------- */
const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  sun: I('<circle cx="12" cy="12" r="4.2"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1 1M17.4 17.4l1 1M18.4 5.6l-1 1M6.6 17.4l-1 1"/>'),
  flag: I('<path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/>'),
  star: I('<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4L12 16.300l-4.800 2.600 1-5.400-4-3.800 5.400-.7z"/>'),
  grid: I('<path d="M5 12.500l3 3 5-6M15 15h5M15 9h5"/>'),
  coin: I('<path d="M6 5h12M6 9.500h12M12 9.500V20"/>'),
  ok: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), prev: I('<path d="M15 5l-7 7 7 7"/>'), next: I('<path d="M9 5l7 7-7 7"/>'),
  book: I('<path d="M6 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6zM6 4v16M10 9h4.500M10 13h4.500"/>'), pin: I('<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5"/>'), bin: I('<path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13"/>'), x: I('<path d="M7 7l10 10M17 7L7 17"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'), edit: I('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>')
};
const PIC = {phone: '#ffe3da', laptop: '#d8f0f3', glasses: '#fff0c4', house: '#e2f3ea', wheel: '#ffe6d6', ball: '#dcf2df', plane: '#d3edf5', heart: '#ffe4df', star: '#fff2cd'};
const pic = (n, c = '', w = 240, h = 240) => `<img src="img/${n}.webp" alt="" width="${w}" height="${h}" class="${c}" draggable="false">`;
const PN = {phone:'Телефон', laptop:'Компьютер', glasses:'Очки', house:'Дом', wheel:'Руль', ball:'Мяч', plane:'Самолёт', heart:'Сердце', star:'Звезда'};

/* ---------- состояние ---------- */
const COL = ['config','goals','dreams','habits','tasks','days','tx','debts','jars','poems','books','diary','notes'];
const S = {tab: 'today', date: today(), day0: today(), week: mon(today()), month: today().slice(0, 7), got: {}, fresh: {}, open: {}, db: null, off: false, sub: 'diary', note: '', nk: {}, dd: today(), cm: today().slice(0, 7), dq: '', nq: ''};
for (const c of COL) S[c] = [];
let D = {}, TXD = new Set();
const cfg = () => S.config.find(c => c.id === 'main') || {};
const YEAR = () => cfg().year || 2027;
const norm = (k, date) => { let v = null; for (const n of (cfg().norms || {})[k] || []) if (n.from <= date) v = n.v; return v; };
const get = (col, id) => S[col].find(x => x.id === id);
const order = a => [...a].sort((x, y) => (x.order ?? 99) - (y.order ?? 99) || String(x.id).localeCompare(String(y.id)));

/* ---------- запись ---------- */
const queue = {};
function write(path, fn, okText) {
  if (!S.db) { toast('Нет связи с хранилищем, запись не сохранена'); return Promise.resolve(false); }
  const p = (queue[path] || Promise.resolve()).then(fn).then(() => { if (okText) toast(okText); return true; })
    .catch(e => { toast(e && e.code === 'quota_exceeded' ? 'Хранилище заполнено, запись не сохранена' : 'Не сохранилось. Проверьте интернет и повторите'); return false; });
  return queue[path] = p;
}
const upd = (col, id, patch, t) => write(col + '/' + id, () => S.db.doc(col + '/' + id).update(patch), t);
const put = (col, id, data, t) => write(col + '/' + id, () => S.db.doc(col + '/' + id).set(data), t);
const make = (col, data, t) => { const r = S.db && S.db.collection(col).doc(); return r ? put(col, r.id, data, t) : write(col, null); };
function day(date, patch, t) {
  const path = 'days/' + date;
  return write(path, async () => {
    const ref = S.db.doc(path);
    if (D[date]) return ref.update(patch);
    const s = await ref.get();
    return s.exists ? ref.update(patch) : ref.set({date, ...patch});
  }, t);
}
function del(col, id, src) {
  const old = src || get(col, id); if (!old) return;
  const {id: _, ...data} = old;
  write(col + '/' + id, () => S.db.doc(col + '/' + id).delete()).then(ok => ok && toast('Удалено', () => put(col, id, data)));
}
let tt;
function toast(text, undo) {
  const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = text; t.append(s);
  if (undo) { const b = document.createElement('button'); b.textContent = 'Вернуть'; b.onclick = () => { t.hidden = true; undo(); }; t.append(b); }
  t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, undo ? 7000 : 3200);
}

/* ---------- расчёты ---------- */
const phase = (h, date) => { let p = null; for (const x of h.phases || []) if (x.from <= date) p = x; return p; };
const due = (h, date) => { const p = phase(h, date); return !!p && (p.days || []).includes(dow(date)); };
function done(h, date) {
  const d = D[date] || {};
  if (d.habits && d.habits[h.id]) return true;
  switch (h.auto) {
    case 'steps': return d.steps > 0 && d.steps >= (norm('steps', date) || 0);
    case 'wake': return !!d.wake && mins(d.wake) <= mins(norm('wake', date) || '06:00') + 15;
    case 'workout': return !!(d.workout && d.workout.min > 0);
    case 'weight': return d.weight > 0;
    case 'read': return d.read > 0;
    case 'tx': return TXD.has(date);
  }
  return false;
}
const hname = (h, date) => h.auto === 'steps' ? nf(norm('steps', date) || 8000) + ' шагов' : h.auto === 'wake' ? 'Подъём в ' + (norm('wake', date) || '06:00').replace(/^0/, '') : h.title;
const streak = h => { let n = 0, d = today(); if (due(h, d) && !done(h, d)) d = add(d, -1); for (let i = 0; i < 400; i++, d = add(d, -1)) { if (!phase(h, d)) break; if (!due(h, d)) continue; if (done(h, d)) n++; else break; } return n; };
const days = () => Object.keys(D).sort();
const lastWeight = () => { const k = days().filter(d => D[d].weight > 0 && d <= today()).pop(); return k ? D[k].weight : null; };
const paid = id => sum(S.tx.filter(t => t.type === 'debt' && t.ref === id), t => t.amount);
const rest = d => Math.max(0, (d.start || 0) - paid(d.id));
const jar = id => sum(S.tx.filter(t => t.ref === id && (t.type === 'save' || t.type === 'take')), t => t.type === 'save' ? t.amount : -t.amount);
const inMonth = m => S.tx.filter(t => t.date && t.date.slice(0, 7) === m);
const tot = (a, type) => sum(a.filter(t => t.type === type), t => t.amount);
function avgSteps() { const k = days().filter(d => D[d].steps > 0 && d <= today() && d > add(today(), -15)).slice(-7); return k.length ? sum(k, d => D[d].steps) / k.length : null; }

function prog(g) {
  const s = g.src || {type: 'tasks'}, y = String(YEAR()), span = (v, a, b) => clamp((v - a) / (b - a));
  switch (s.type) {
    case 'debt': { const all = sum(S.debts, d => d.start), r = sum(S.debts, rest); return {p: all ? 1 - r / all : 0, t: all ? 'Осталось ' + kzt(r) + ' из ' + kzt(all) : 'Добавьте долги в разделе «Финансы»'}; }
    case 'save': { const v = sum(s.jars || S.jars.map(j => j.id), jar); return {p: clamp(v / s.target), t: kzt(v) + ' из ' + kzt(s.target)}; }
    case 'weight': { const v = lastWeight() ?? s.start; return {p: span(v, s.start, s.target), t: 'Сейчас ' + nf(v, 1) + ' кг, цель ' + nf(s.target, 1) + ' кг'}; }
    case 'steps': { const v = avgSteps(); return {p: v ? span(v, s.start, s.target) : 0, t: v ? 'В среднем ' + nf(v) + ' шагов в день' : 'Запишите шаги за первый день'}; }
    case 'workouts': { const n = days().filter(d => d.startsWith(y) && D[d].workout && D[d].workout.min > 0).length; return {p: clamp(n / s.target), t: n + ' из ' + s.target + ' тренировок'}; }
    case 'habit': { const h = get('habits', s.habit); const n = h ? days().filter(d => d.startsWith(y) && done(h, d)).length : 0; return {p: clamp(n / s.target), t: n + ' из ' + s.target + ' дней'}; }
    case 'books': { const n = S.books.filter(b => String(b.done || '').startsWith(y)).length; return {p: clamp(n / s.target), t: n + ' из ' + s.target + ' книг'}; }
    case 'poems': { const n = S.poems.length; return {p: clamp(n / s.target), t: n + ' из ' + s.target + ' стихов'}; }
    case 'income': { const ms = {}; for (const t of S.tx) if (t.type === 'income' && t.date.startsWith(y)) ms[t.date.slice(0, 7)] = (ms[t.date.slice(0, 7)] || 0) + t.amount; const v = Math.max(0, ...Object.values(ms)); return {p: span(v, s.start, s.target), t: v ? 'Лучший месяц: ' + kzt(v) : 'Запишите доход за месяц'}; }
    case 'manual': return {p: s.start != null ? span(s.cur ?? s.start, s.start, s.target) : clamp((s.cur || 0) / s.target), t: nf(s.cur || 0, 1) + ' из ' + nf(s.target, 1) + (s.unit ? ' ' + s.unit : '')};
    default: { const a = S.tasks.filter(t => t.goal === g.id), n = a.filter(t => t.done).length; return {p: a.length ? n / a.length : 0, t: a.length ? n + ' из ' + a.length + ' ' + pl(a.length, 'шага', 'шагов', 'шагов') : 'Добавьте шаги'}; }
  }
}
const overall = () => S.goals.length ? sum(S.goals, g => prog(g).p) / S.goals.length : 0;
const pct = p => (p > 0 && p < .01 ? '<1' : Math.round(p * 100)) + '%';
const bar = (p, over) => `<div class="bar${over ? ' over' : ''}"><i style="width:${(clamp(p) * 100).toFixed(1)}%"></i></div>`;

/* ---------- экран «Сегодня» ---------- */
/* город живёт отдельно от остальной страницы: перерисовка экрана его не сбрасывает */
const stage = document.createElement('div'), still = matchMedia('(prefers-reduced-motion:reduce)');
stage.className = 'stage'; stage.setAttribute('aria-hidden', 'true');
stage.innerHTML = '<i class="sunb"></i><img alt="" width="2640" height="550" draggable="false"><span class="turn">Потяните город, чтобы повернуть</span>';
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
let city = null, asked = false, wasDark = null;
function paint() { const d = dark(); if (d === wasDark) return; wasDark = d; stage.children[1].src = d ? 'img/city-n.webp' : 'img/city.webp'; if (city) city.set(d); }
function setStage(p) {
  const slot = $('#stage'); if (!slot) return;
  slot.append(stage); paint(); stage.firstChild.style.setProperty('--p', p.toFixed(3));
  if (city) { city.size(); city.draw(); }
  if (asked) return; asked = true;
  const e = document.createElement('script'); e.src = 'city.js';
  e.onload = () => { try {
    city = window.City.mount(stage); city.set(dark()); stage.classList.add('on');
    city.canvas.addEventListener('webglcontextlost', () => { stage.classList.remove('on'); city.canvas.remove(); city = null; });
    new ResizeObserver(() => city && city.size()).observe(stage);
    if (!still.matches) city.swing();
    setTimeout(() => stage.classList.add('quiet'), 7000);
  } catch (x) { city = null; } };
  setTimeout(() => document.head.append(e), 300);
}
let grab = null;
stage.addEventListener('pointerdown', e => { if (!city) return; grab = e.clientX; city.hold(true); });
addEventListener('pointermove', e => { if (grab == null || !city) return; city.turn((grab - e.clientX) * .006); grab = e.clientX; stage.classList.add('quiet'); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (grab != null) { grab = null; city && city.hold(false); } });
new MutationObserver(paint).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', paint);

function vToday() {
  const d = S.date, T = today(), v = D[d] || {}, dy = live('diary', d);
  const hs = order(S.habits).filter(h => !h.off && due(h, d));
  const ts = S.tasks.filter(t => t.done ? t.doneAt === d : (d === T && t.due && t.due <= T) || t.due === d).sort((a, b) => String(a.due).localeCompare(String(b.due)));
  const all = hs.length + ts.length, n = hs.filter(h => done(h, d)).length + ts.filter(t => t.done).length;
  const next = S.tasks.filter(t => !t.done && t.due > d).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
  const ov = overall(), y = YEAR(), el = clamp((diff(y + '-01-01', T) + 1) / 365);
  const sl = slept(v), wk = v.workout || {}, poem = S.poems.filter(p => p.date >= mon(d) && p.date <= add(mon(d), 6)).pop(), lw = lastWeight() ?? (cfg().start || {}).weight;
  const TI = {weight: 'scale', steps: 'shoe', sleep: 'moon', workout: 'dumbbell', read: 'book', poem: 'scroll'};
  const tile = (k, label, val, sub) => `<button class="tile" data-a="form" data-k="${k}" data-date="${d}">${pic(TI[k])}<span class="s">${label}</span>${val ? `<span class="num">${val}</span>` : '<span class="none">Записать</span>'}<span class="s">${sub || '&nbsp;'}</span></button>`;
  return `<div class="hero"><div id="stage" data-p="${all ? n / all : 0}"></div><div class="wrap">
<div class="row sp"><button class="ic" data-a="date" data-n="-1" aria-label="Предыдущий день">${IC.prev}</button>
<b>${d === T ? 'Сегодня' : `<button data-a="date" data-n="0" style="min-height:44px;font-weight:600;text-decoration:underline">Вернуться к сегодня</button>`}</b>
<button class="ic" data-a="date" data-n="1" aria-label="Следующий день"${d >= T ? ' disabled style="opacity:.35"' : ''}>${IC.next}</button></div>
<h1>${wd(d)},<br>${dm(d)}</h1><p>${all ? n === all ? 'Всё сделано. Отличный день!' : `Сделано ${n} из ${all}` : 'На этот день дел нет'}</p></div></div>
<div class="wrap">
<section class="over"><div class="row sp" style="margin-bottom:8px"><h3>Общий прогресс целей</h3><span class="num">${pct(ov)}</span></div>${bar(ov)}<p class="s" style="margin-top:6px">Прошло ${pct(el)} года</p></section>
<div class="two"><div>
<section><div class="sech"><h2>Дела дня</h2><button class="btn t" data-a="form" data-k="task" data-date="${d}">Добавить дело</button></div>
${all ? '<ul>' + ts.map(t => taskLi(t, d)).join('') + hs.map(h => { const ok = done(h, d); return `<li><button class="chk" aria-pressed="${ok}" data-a="habit" data-id="${esc(h.id)}" data-date="${d}" id="h-${esc(h.id)}"><span class="box">${IC.ok}</span><span><b>${esc(hname(h, d))}</b>${h.note ? `<small>${esc(h.note)}</small>` : ''}</span></button></li>`; }).join('') + '</ul>' : '<p class="empty">Добавьте дело на этот день или привычку в разделе «Привычки».</p>'}</section>
<section><div class="sech"><h2>Дневник</h2><button class="btn t" data-a="write" data-date="${d}">${dy.text ? 'Открыть запись' : 'Написать'}</button></div>${moods(d)}${dy.text ? `<p class="s clip3" style="margin-top:10px">${esc(dy.text)}</p>` : ''}</section>
</div><div>
<section><div class="sech"><h2>Показатели</h2></div><div class="tiles">
${tile('weight', 'Вес', v.weight ? nf(v.weight, 1) + ' кг' : '', lw ? 'Последний: ' + nf(lw, 1) + ' кг' : '')}
${tile('steps', 'Шаги', v.steps ? nf(v.steps) : '', norm('steps', d) ? 'Норма ' + nf(norm('steps', d)) : '')}
${tile('sleep', 'Сон', sl ? dur(sl) : '', norm('bed', d) ? 'Отбой в ' + norm('bed', d) : '')}
${tile('workout', 'Тренировка', wk.min ? wk.min + ' мин' : '', wk.min ? esc(wk.type) : 'Зал, ходьба, плавание')}
${tile('read', 'Чтение', v.read ? v.read + ' мин' : '', 'Цель: 20 минут')}
${tile('poem', 'Стих недели', poem ? 'Выучен' : '', poem ? esc(poem.title) : S.poems.length + ' из 52')}
</div></section>
<section><div class="sech"><h2>Деньги</h2></div><div class="row" style="flex-wrap:wrap"><button class="btn" data-a="form" data-k="tx" data-type="expense" data-date="${d}">Записать расход</button><button class="btn q" data-a="form" data-k="tx" data-type="income" data-date="${d}">Записать доход</button></div>
<p class="s" style="margin-top:10px">Расходы за день: ${kzt(sum(S.tx.filter(t => t.date === d && t.type === 'expense'), t => t.amount))}</p></section>
${next.length ? `<section><div class="sech"><h2>Скоро</h2></div><ul>${next.map(t => taskLi(t, d)).join('')}</ul></section>` : ''}
</div></div></div>`;
}
function taskLi(t, d) {
  const late = !t.done && t.due && t.due < today();
  return `<li class="li"><button class="chk" aria-pressed="${!!t.done}" data-a="task" data-id="${esc(t.id)}" data-date="${d || today()}" id="t-${esc(t.id)}"><span class="box">${IC.ok}</span><span><b>${esc(t.title)}</b>${t.due ? `<small class="${late ? 'bad' : ''}">${late ? 'Просрочено, срок был ' : 'До '}${dmy(t.due)}</small>` : ''}</span></button><button class="ic" data-a="form" data-k="task" data-id="${esc(t.id)}" aria-label="Изменить дело">${IC.edit}</button></li>`;
}

/* ---------- цели ---------- */
function vGoals() {
  const areas = [...new Set(order(S.goals).map(g => g.area || 'Другое'))];
  return `<div class="head"><div class="wrap">${pic('peak', 'art', 440, 440)}<h1>Цели</h1><p class="num" style="font-size:34px">${pct(overall())}</p><p>Прогресс считается сам по вашим записям и отмеченным шагам.</p></div></div>
<div class="wrap"><div class="two">${areas.map(a => `<section><h2>${esc(a)}</h2>${order(S.goals).filter(g => (g.area || 'Другое') === a).map(g => {
    const p = prog(g), ts = S.tasks.filter(t => t.goal === g.id).sort((x, y) => String(x.due).localeCompare(String(y.due)));
    return `<details data-o="g-${esc(g.id)}"${S.open['g-' + g.id] ? ' open' : ''}><summary><span class="row sp"><h3>${esc(g.title)}</h3><span class="num">${pct(p.p)}</span></span>${bar(p.p)}<span class="s">${esc(p.t)}${g.due ? ', срок ' + dmy(g.due) : ''}</span></summary><div>
<dl>${[['Результат', g.result], ['Месяц', g.month], ['Неделя', g.week], ['День', g.day]].filter(x => x[1]).map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>
${ts.length ? '<ul>' + ts.map(t => taskLi(t)).join('') + '</ul>' : ''}
<div class="row" style="flex-wrap:wrap"><button class="btn q" data-a="form" data-k="goal" data-id="${esc(g.id)}">Изменить</button><button class="btn t" data-a="form" data-k="task" data-goal="${esc(g.id)}">Добавить шаг</button></div></div></details>`; }).join('')}</section>`).join('')}</div>
${S.goals.length ? '' : '<p class="empty">Целей пока нет. Добавьте первую.</p>'}
<section><button class="btn" data-a="form" data-k="goal">Добавить цель</button></section></div>`;
}

/* ---------- мечты ---------- */
function vDreams() {
  const n = S.dreams.filter(d => d.done).length;
  return `<div class="head"><div class="wrap">${pic('balloon', 'art', 440, 440)}<h1>Мечты</h1><p>${S.dreams.length ? `Сбылось ${n} из ${S.dreams.length}. Покупаем на свои деньги, без кредитов и рассрочек.` : 'Добавьте первую мечту.'}</p></div></div>
<div class="wrap"><div class="dreams">${order(S.dreams).map(d => {
    const pn = PIC[d.pic] ? d.pic : 'star', c = PIC[pn], have = d.jar ? jar(d.jar) : d.saved || 0, cost = d.jar && get('jars', d.jar) ? get('jars', d.jar).target : d.cost;
    return `<article class="dream"><div class="pic" style="--c:${c}">${pic(pn, '', 640, 440)}</div><div class="tx"><div class="row sp"><h3>${esc(d.title)}</h3>${d.when ? `<span class="s" style="flex:none;max-width:45%">${esc(d.when)}</span>` : ''}</div>${d.note ? `<p class="s">${esc(d.note)}</p>` : ''}
${cost ? bar(d.done ? 1 : have / cost) + `<p class="s">${kzt(have)} из ${kzt(cost)}</p>` : ''}
<div class="row sp"><button class="btn ${d.done ? 'q' : ''}" data-a="dream" data-id="${esc(d.id)}">${d.done ? 'Сбылась' : 'Отметить: сбылась'}</button><button class="ic" data-a="form" data-k="dream" data-id="${esc(d.id)}" aria-label="Изменить мечту">${IC.edit}</button></div></div></article>`; }).join('')}</div>
<section><button class="btn" data-a="form" data-k="dream">Добавить мечту</button></section></div>`;
}

/* ---------- привычки и трекеры ---------- */
function vHabits() {
  const w = S.week, T = today(), ds = [0, 1, 2, 3, 4, 5, 6].map(i => add(w, i));
  const hs = order(S.habits).filter(h => !h.off);
  const now = hs.filter(h => ds.some(d => due(h, d))), later = hs.filter(h => !phase(h, ds[6]));
  const y = String(YEAR()), b7 = days().filter(d => d > add(T, -7) && d <= T), ws = days().filter(d => d >= mon(T) && d <= T && D[d].workout && D[d].workout.min > 0).length;
  const sl = b7.filter(d => slept(D[d])), rd = sum(b7, d => D[d].read), bk = [...S.books].sort((a, b) => String(b.done || '9').localeCompare(String(a.done || '9')));
  const trk = (title, line, btn, k, body) => `<div class="trk"><div class="sech"><div><h3>${title}</h3><p class="s">${line}</p></div><button class="btn q" data-a="form" data-k="${k}" data-date="${T}">${btn}</button></div>${body}</div>`;
  return `<div class="head"><div class="wrap">${pic('sprout', 'art', 440, 440)}<h1>Привычки</h1><p>Лучше три привычки каждый день, чем десять один раз.</p></div></div><div class="wrap">
<section><div class="sech"><button class="ic" data-a="week" data-n="-7" aria-label="Предыдущая неделя">${IC.prev}</button><h2 style="text-align:center">${ds[0].slice(0, 7) === ds[6].slice(0, 7) ? +ds[0].slice(8) + '–' + dm(ds[6]) : dm(ds[0]) + ' – ' + dm(ds[6])}</h2><button class="ic" data-a="week" data-n="7" aria-label="Следующая неделя">${IC.next}</button></div>
${now.map(h => { const dd = ds.filter(d => due(h, d)), k = dd.filter(d => done(h, d)).length, st = streak(h);
    return `<div class="hab"><div class="row sp"><div><h3>${esc(hname(h, ds.includes(T) ? T : ds[6]))}</h3><p class="s">${k} из ${dd.length} за неделю${st > 1 ? `, подряд ${st} ${pl(st, 'раз', 'раза', 'раз')}` : ''}</p></div><button class="ic" data-a="form" data-k="habit" data-id="${esc(h.id)}" aria-label="Изменить привычку">${IC.edit}</button></div>
<div class="dots">${ds.map(d => { const u = due(h, d), ok = done(h, d); return `<button class="dot${ok ? ' on' : u ? '' : ' off'}${d === T ? ' now' : ''}" data-a="habit" data-id="${esc(h.id)}" data-date="${d}" aria-pressed="${ok}" aria-label="${esc(hname(h, d))}, ${dm(d)}"${d > T ? ' disabled' : ''}>${DN[dow(d)]}</button>`; }).join('')}</div></div>`; }).join('') || '<p class="empty">На этой неделе привычек нет.</p>'}
${later.length ? `<h3 style="margin-top:22px">Добавим позже</h3><ul>${later.map(h => `<li class="row sp" style="border-bottom:1px solid var(--line);min-height:52px"><span>${esc(h.title)}</span><span class="row"><span class="s" style="white-space:nowrap">с ${dmy(h.phases[0].from)}</span><button class="ic" data-a="form" data-k="habit" data-id="${esc(h.id)}" aria-label="Изменить привычку">${IC.edit}</button></span></li>`).join('')}</ul>` : ''}
<div style="padding-top:18px"><button class="btn" data-a="form" data-k="habit">Добавить привычку</button></div></section>
<section><h2>Трекеры</h2><div class="two">
${trk('Вес', lastWeight() ? 'Последний замер: ' + nf(lastWeight(), 1) + ' кг' : 'Взвешивайтесь в понедельник утром', 'Записать', 'weight', '<svg class="chart" data-c="weight" role="img" aria-label="График веса"></svg>')}
${trk('Шаги за 14 дней', 'Норма сейчас: ' + nf(norm('steps', T) || 8000), 'Записать', 'steps', '<svg class="chart" data-c="steps" role="img" aria-label="Шаги по дням"></svg>')}
${trk('Сон за 14 дней', sl.length ? 'В среднем ' + dur(Math.round(sum(sl, d => slept(D[d])) / sl.length)) + ' за неделю' : 'Запишите, когда легли и встали', 'Записать', 'sleep', '<svg class="chart" data-c="sleep" role="img" aria-label="Сон по дням"></svg>')}
${trk('Тренировки по неделям', 'На этой неделе: ' + ws, 'Записать', 'workout', '<svg class="chart" data-c="workout" role="img" aria-label="Тренировки по неделям"></svg>')}
${trk('Чтение', rd ? 'За 7 дней: ' + rd + ' минут' : 'Книга или аудиокнига в дороге', 'Добавить книгу', 'book', `<ul>${bk.slice(0, 12).map(b => `<li class="li"><button class="txn" style="border:0" data-a="form" data-k="book" data-id="${esc(b.id)}"><span>${esc(b.title)}${b.author ? `<br><small>${esc(b.author)}</small>` : ''}</span><span class="s">${b.done ? 'Прочитана ' + dm(b.done) : 'Читаю'}</span></button></li>`).join('') || '<li class="empty">Добавьте книгу, которую читаете сейчас.</li>'}</ul>`)}
${trk('Стихи', S.poems.length + ' из 52 за год', 'Добавить стих', 'poem', `<div class="poems" aria-hidden="true">${Array.from({length: 52}, (_, i) => `<i class="${i < S.poems.length ? 'on' : ''}">${i + 1}</i>`).join('')}</div><ul>${[...S.poems].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map(p => `<li class="li"><button class="txn" style="border:0" data-a="form" data-k="poem" data-id="${esc(p.id)}"><span>${esc(p.title)}${p.author ? `<br><small>${esc(p.author)}</small>` : ''}</span><span class="s">${dm(p.date)}</span></button></li>`).join('')}</ul>`)}
</div></section></div>`;
}

/* ---------- финансы ---------- */
const TT = {income: 'Доход', expense: 'Расход', debt: 'Платёж по долгу', save: 'В накопления', take: 'Из накоплений'};
const cats = () => [...new Set([...Object.keys(cfg().budget || {}), 'Здоровье', 'Учёба', 'Документы', 'Поездка', 'Покупки', 'Прочее'])];
const txName = t => t.type === 'debt' ? 'Долг: ' + ((get('debts', t.ref) || {}).title || 'удалён') : t.type === 'save' || t.type === 'take' ? (t.type === 'save' ? 'Отложено: ' : 'Взято: ') + ((get('jars', t.ref) || {}).title || 'удалено') : t.cat || TT[t.type];
function vMoney() {
  const m = S.month, a = inMonth(m), [y, mm] = m.split('-').map(Number);
  const inc = tot(a, 'income'), ex = tot(a, 'expense'), de = tot(a, 'debt'), sv = tot(a, 'save') - tot(a, 'take'), left = inc - ex - de - sv;
  const plan = (cfg().plan || {})[m] || {}, bud = cfg().budget || {}, bt = sum(Object.values(bud), x => x);
  const byc = {}; for (const t of a) if (t.type === 'expense') byc[t.cat || 'Прочее'] = (byc[t.cat || 'Прочее'] || 0) + t.amount;
  const cl = [...new Set([...Object.keys(bud), ...Object.keys(byc)])];
  const list = [...a].sort((p, q) => q.date.localeCompare(p.date) || String(q.at || '').localeCompare(String(p.at || '')));
  const box = (n, v, p) => `<div><p class="s">${n}</p><p class="num">${kzt(v)}</p><p class="s">${p ? 'план ' + kzt(p) : '&nbsp;'}</p></div>`;
  const yr = Array.from({length: 12}, (_, i) => y + '-' + pad(i + 1)).map(k => { const b = inMonth(k); return [k, tot(b, 'income'), tot(b, 'expense'), tot(b, 'debt'), tot(b, 'save') - tot(b, 'take')]; }).filter(r => r.slice(1).some(x => x));
  return `<div class="head"><div class="wrap">${pic('coins', 'art low', 440, 440)}<div class="row sp"><button class="ic" data-a="month" data-n="-1" aria-label="Предыдущий месяц">${IC.prev}</button><b>${MN[mm - 1]} ${y}</b><button class="ic" data-a="month" data-n="1" aria-label="Следующий месяц">${IC.next}</button></div>
<p style="margin-top:16px">${left < 0 ? 'Потрачено больше, чем пришло' : 'Осталось в этом месяце'}</p><p class="num big" style="margin:0">${kzt(left)}</p>
<div class="four" style="--soft:var(--onsky)">${box('Доходы', inc, plan.income)}${box('Расходы', ex, bt)}${box('На долги', de, plan.debt)}${box('Отложено', sv, plan.save)}</div></div></div>
<div class="wrap"><section class="bare"><div class="row" style="flex-wrap:wrap"><button class="btn" data-a="form" data-k="tx" data-type="expense">Расход</button><button class="btn q" data-a="form" data-k="tx" data-type="income">Доход</button><button class="btn q" data-a="form" data-k="tx" data-type="debt">Платёж по долгу</button><button class="btn q" data-a="form" data-k="tx" data-type="save">Отложить</button></div></section>
<div class="two"><div>
<section><div class="sech"><h2>Расходы по категориям</h2><button class="btn t" data-a="form" data-k="budget">Лимиты</button></div>
${cl.length ? cl.map(c => { const v = byc[c] || 0, b = bud[c] || 0; return `<div class="cat"><div class="row sp"><span>${esc(c)}</span><span><b class="num${b && v > b ? ' bad' : ''}">${kzt(v)}</b>${b ? `<small> из ${nf(b)}</small>` : ''}</span></div>${bar(b ? v / b : ex ? v / ex : 0, b && v > b)}</div>`; }).join('') : '<p class="empty">Расходов пока нет.</p>'}</section>
<section><div class="sech"><h2>Долги</h2><button class="btn t" data-a="form" data-k="debt">Добавить</button></div>
${order(S.debts).map(d => { const r = rest(d); return `<div class="cat" style="padding-block:12px"><div class="row sp"><h3>${esc(d.title)}</h3><button class="ic" data-a="form" data-k="debt" data-id="${esc(d.id)}" aria-label="Изменить долг">${IC.edit}</button></div><div class="row sp"><span class="num" style="font-size:22px">${r ? kzt(r) : 'Закрыт'}</span><span class="s">из ${kzt(d.start)}</span></div>${bar(d.start ? 1 - r / d.start : 1)}<div class="row sp"><span class="s">${d.monthly ? 'Платёж ' + kzt(d.monthly) + ' в месяц' : ''}${d.rate ? ', ставка ' + nf(d.rate, 1) + '%' : ''}</span>${r ? `<button class="btn t" data-a="form" data-k="tx" data-type="debt" data-ref="${esc(d.id)}">Внести платёж</button>` : ''}</div></div>`; }).join('') || '<p class="empty">Долгов нет.</p>'}</section>
<section><div class="sech"><h2>Накопления</h2><button class="btn t" data-a="form" data-k="jar">Добавить</button></div>
${order(S.jars).map(j => { const v = jar(j.id); return `<div class="cat" style="padding-block:12px"><div class="row sp"><h3>${esc(j.title)}</h3><button class="ic" data-a="form" data-k="jar" data-id="${esc(j.id)}" aria-label="Изменить накопление">${IC.edit}</button></div><div class="row sp"><span class="num" style="font-size:22px">${kzt(v)}</span><span class="s">из ${kzt(j.target)}</span></div>${bar(v / j.target)}<div class="row sp"><span class="s">${esc(j.note)}</span><span class="row" style="gap:0"><button class="btn t" data-a="form" data-k="tx" data-type="save" data-ref="${esc(j.id)}">Отложить</button>${v > 0 ? `<button class="btn t" data-a="form" data-k="tx" data-type="take" data-ref="${esc(j.id)}">Взять</button>` : ''}</span></div></div>`; }).join('') || '<p class="empty">Добавьте первую цель накоплений.</p>'}</section>
</div><div>
<section><div class="sech"><h2>Записи за месяц</h2></div>${list.length ? list.slice(0, S.more ? 999 : 25).map(t => `<button class="txn" data-a="form" data-k="tx" data-id="${esc(t.id)}"><span>${esc(txName(t))}<br><small>${dm(t.date)}${t.note ? ', ' + esc(t.note) : ''}</small></span><span class="num">${t.type === 'income' || t.type === 'take' ? '+' : '−'}${kzt(t.amount)}</span></button>`).join('') + (list.length > 25 && !S.more ? '<button class="btn t" data-a="more">Показать все</button>' : '') : '<p class="empty">Записей пока нет. Начните с зарплаты и сегодняшних расходов.</p>'}</section>
<section><div class="sech"><h2>Итоги ${y} года</h2></div>${yr.length ? `<div class="scroll" tabindex="0"><table><thead><tr><th>Тыс. ₸</th><th>Доход</th><th>Расход</th><th>Долги</th><th>Отлож.</th></tr></thead><tbody>${yr.map(r => `<tr><td>${MN[+r[0].slice(5) - 1]}</td>${r.slice(1).map(x => `<td>${nf(x / 1000)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="empty">Итоги появятся после первых записей.</p>'}</section>
</div></div>
<footer><div class="row" style="flex-wrap:wrap"><button class="btn q" data-a="backup" id="bk"${S.dl ? '' : ' hidden'}>Скачать копию данных</button>${S.db.load ? '<button class="btn q" data-a="restore" id="rs">Загрузить копию</button><button class="btn t" data-a="leave" id="out">Выйти</button>' : ''}</div>${window.Cloud ? `<p class="s" style="margin:12px 0 0">Вы вошли как ${esc(Cloud.email() || '')}</p>` : ''}</footer></div>`;
}

/* ---------- записи: дневник и заметки ---------- */
/* правки живут здесь, пока не сохранены в облаке: текст не теряется при плохой связи */
let edits = {}, stat = 'Сохраняется само';
const etimer = {};
const setStat = t => { stat = t; const e = $('#stat'); if (e) e.textContent = t; };
const live = (col, id) => ({...(get(col, id) || {}), ...(edits[col + '/' + id] || {})});
const liveAll = col => [...new Set([...S[col].map(x => x.id), ...Object.keys(edits).filter(p => p.startsWith(col + '/')).map(p => p.split('/')[1])])].map(id => ({...live(col, id), id}));
function edit(col, id, patch, now) {
  const p = col + '/' + id; edits[p] = {...edits[p], ...patch};
  setStat('Сохраняю…'); clearTimeout(etimer[p]); etimer[p] = setTimeout(() => flush(p), now ? 0 : 900);
}
function flush(p) {
  clearTimeout(etimer[p]); delete etimer[p];
  if (!edits[p] || !S.db) return;
  const [col, id] = p.split('/');
  queue[p] = (queue[p] || Promise.resolve()).then(async () => {
    const sent = edits[p]; if (!sent) return;
    const ref = S.db.doc(p), now = new Date().toISOString(), data = {...sent, updated: now};
    let doc = data;
    if (get(col, id) || (await ref.get()).exists) await ref.update(data);
    else { const {id: _, ...full} = live(col, id); doc = {...(col === 'notes' ? {kind: S.nk[id] || 'text', created: now} : {date: id}), ...full, ...data}; await ref.set(doc); }
    /* сразу кладём сохранённое и к себе: ответ хранилища приходит чуть позже */
    S[col] = get(col, id) ? S[col].map(x => x.id === id ? {...x, ...doc} : x) : [...S[col], {...doc, id}];
    const left = {...edits[p]}; for (const k in sent) if (left[k] === sent[k]) delete left[k];
    if (Object.keys(left).length) edits[p] = left; else { delete edits[p]; setStat('Сохранено'); }
  }).catch(e => {
    if (e && e.code === 'quota_exceeded') { setStat('Не сохранилось: хранилище заполнено'); return; }
    setStat('Пока не сохранилось. Не закрывайте страницу, я повторю'); clearTimeout(etimer[p]); etimer[p] = setTimeout(() => flush(p), 6000);
  });
}
const flushAll = () => Object.keys(edits).forEach(flush);
const blank = n => !(n.title || '').trim() && !(n.text || '').trim() && !(n.items || []).some(x => (x.t || '').trim());
function leave(id) {
  const p = 'notes/' + id;
  if (!blank(live('notes', id))) return flush(p);
  clearTimeout(etimer[p]); delete edits[p];
  if (get('notes', id)) write(p, () => S.db.doc(p).delete());
}

const MOOD = {5: ['Отлично', pic('sun')], 4: ['Хорошо', pic('suncloud')], 3: ['Обычно', pic('cloud')], 2: ['Тяжело', pic('rain')], 1: ['Плохо', pic('storm')]};
const moods = d => { const m = live('diary', d).mood; return `<div class="moods" role="group" aria-label="Погода дня">${[5, 4, 3, 2, 1].map(n => `<button data-a="mood" data-date="${d}" data-n="${n}" aria-pressed="${m === n}">${MOOD[n][1]}<span>${MOOD[n][0]}</span></button>`).join('')}</div>`; };
const ASK = ['Что сегодня получилось лучше, чем вчера?', 'За что вы благодарны этому дню?', 'Что забрало больше всего сил?', 'Кому вы сегодня помогли?', 'Что нового вы узнали?', 'Какой момент дня хочется запомнить?', 'Что завтра сделать первым?', 'Что сегодня можно было не делать?', 'Что вас рассмешило?', 'Какая покупка была нужной, а какая нет?', 'Что вы сделали для здоровья?', 'О чём вы думали по дороге домой?', 'Что порадовало на работе?', 'С кем хочется поговорить на этой неделе?', 'Что вы давно откладываете и какой там первый шаг?', 'Какая строчка из стиха подходит к этому дню?', 'Чем вы сегодня гордитесь?', 'Что помогло держаться плана?', 'Как вы себя чувствуете: сон, силы, настроение?', 'Что бы вы посоветовали себе сегодня утром?', 'Какая мечта стала чуть ближе?', 'Что хочется повторить завтра?', 'Какой разговор был важным?', 'Что вас беспокоит и что с этим можно сделать?', 'Где получилось сэкономить?', 'Какое дело далось легко?', 'Что вы поняли о себе за эту неделю?', 'Если бы этот день был книгой, как бы она называлась?'];
const ask = d => ASK[((diff('2027-01-01', d) % ASK.length) + ASK.length) % ASK.length];

function facts(d) {
  const v = D[d] || {}, w = v.workout || {}, hs = S.habits.filter(h => !h.off && due(h, d)), n = hs.filter(h => done(h, d)).length;
  const sp = sum(S.tx.filter(t => t.date === d && t.type === 'expense'), t => t.amount), ts = S.tasks.filter(t => t.done && t.doneAt === d).length;
  return [n && `привычки ${n} из ${hs.length}`, ts && `${ts} ${pl(ts, 'дело', 'дела', 'дел')}`, v.steps && nf(v.steps) + ' шагов', slept(v) && 'сон ' + dur(slept(v)), w.min && String(w.type || 'тренировка').toLowerCase() + ' ' + w.min + ' мин', v.read && 'чтение ' + v.read + ' мин', v.weight && 'вес ' + nf(v.weight, 1) + ' кг', sp && 'траты ' + kzt(sp)].filter(Boolean);
}
function weekSum(w) {
  const T = today(), ds = [0, 1, 2, 3, 4, 5, 6].map(i => add(w, i)).filter(d => d <= T), val = f => ds.map(f).filter(x => x > 0), avg = a => sum(a, x => x) / a.length;
  let all = 0, ok = 0; for (const d of ds) for (const h of S.habits) if (!h.off && due(h, d)) { all++; if (done(h, d)) ok++; }
  const st = val(d => (D[d] || {}).steps), sl = val(d => slept(D[d])), wo = val(d => ((D[d] || {}).workout || {}).min), sp = sum(S.tx.filter(t => t.type === 'expense' && t.date >= w && t.date <= add(w, 6)), t => t.amount);
  const kg = days().filter(d => D[d].weight > 0 && d <= add(w, 6)), a = kg.filter(d => d >= w).pop(), b = kg.filter(d => d < w).pop(), dk = a && b ? D[a].weight - D[b].weight : null;
  return [all && ok && ['Привычки', pct(ok / all)], st.length && ['Шаги в среднем', nf(avg(st))], sl.length && ['Сон в среднем', dur(Math.round(avg(sl)))], wo.length && ['Тренировки', String(wo.length)], dk != null && ['Вес за неделю', (dk > 0 ? '+' : '') + nf(dk, 1) + ' кг'], sp && ['Расходы', kzt(sp)]].filter(Boolean);
}
const seg = () => `<div class="seg">${[['diary', 'Дневник'], ['notes', 'Заметки']].map(x => `<a href="#${x[0]}"${S.sub === x[0] ? ' aria-current="true"' : ''}>${x[1]}</a>`).join('')}</div>`;
const area = (e, id, v, ph, label) => `<textarea class="paper" id="${id}" data-live data-e="${esc(e)}" aria-label="${label}" placeholder="${esc(ph)}">\n${esc(v)}</textarea>`;
const has = e => e.mood || (e.text || '').trim() || (e.win || '').trim();
const find = (q, ...t) => !q || t.join(' ').toLowerCase().includes(q.trim().toLowerCase());

function diaryList() {
  const a = liveAll('diary').filter(e => has(e) && e.id !== S.dd && find(S.dq, dmy(e.id), e.text, e.win)).sort((x, y) => y.id.localeCompare(x.id));
  if (!a.length) return `<p class="empty">${S.dq ? 'Ничего не нашлось.' : 'Здесь появятся записи за другие дни.'}</p>`;
  return a.slice(0, S.dmore ? 999 : 12).map(e => `<button class="txn" data-a="dday" data-date="${esc(e.id)}"><i class="w">${e.mood && MOOD[e.mood] ? MOOD[e.mood][1] : ''}</i><span class="g"><small>${dmy(e.id)}, ${wd(e.id).toLowerCase()}</small><span class="clip">${esc((e.text || '').trim() || (e.win || '').trim() || MOOD[e.mood][0])}</span></span></button>`).join('')
    + (a.length > 12 && !S.dmore ? '<button class="btn t" data-a="dmore">Показать все</button>' : '');
}
function vDiary() {
  const d = S.dd, T = today(), e = live('diary', d), fs = facts(d), ws = weekSum(mon(d)), [y, m] = S.cm.split('-').map(Number);
  const f0 = S.cm + '-01', n = new Date(y, m, 0).getDate(), cells = Array.from({length: n}, (_, i) => S.cm + '-' + pad(i + 1));
  return `<div class="head"><div class="wrap">${pic('diary', 'art', 440, 440)}<h1>Записи</h1>${seg()}</div></div><div class="wrap"><div class="two"><div>
<section><div class="sech"><button class="ic" data-a="dday" data-date="${add(d, -1)}" id="dprev" aria-label="Предыдущий день">${IC.prev}</button><div style="text-align:center"><h2>${dmy(d)}</h2><p class="s">${d === T ? 'Сегодня, ' : ''}${wd(d).toLowerCase()}</p></div><button class="ic" data-a="dday" data-date="${add(d, 1)}" id="dnext" aria-label="Следующий день"${d >= T ? ' disabled style="opacity:.35"' : ''}>${IC.next}</button></div>
<h3 style="margin:10px 0 6px">Какая сегодня погода внутри?</h3>${moods(d)}
<h3 style="margin:22px 0 8px">${ask(d)}</h3>${area('diary|' + d + '|text', 'dtext', e.text, 'Ответьте на вопрос или пишите о чём угодно', 'Запись в дневник')}
<label for="dwin" style="margin-top:14px">Победа дня<input id="dwin" data-live data-e="diary|${d}|win" autocomplete="off" value="${esc(e.win)}" placeholder="Даже маленькая"></label>
<p class="s" id="stat" role="status" style="margin-top:8px">${stat}</p>
${fs.length ? `<p class="s" style="margin-top:14px">Сайт запомнил за этот день: ${esc(fs.join(', '))}.</p>` : ''}</section>
${ws.length ? `<section><h2 style="margin-bottom:12px">Неделя в цифрах</h2><div class="wk">${ws.map(x => `<div><p class="s">${x[0]}</p><p class="num">${esc(x[1])}</p></div>`).join('')}</div></section>` : ''}
</div><div>
<section><div class="sech"><button class="ic" data-a="cm" data-n="-1" aria-label="Предыдущий месяц">${IC.prev}</button><h2>${MN[m - 1]} ${y}</h2><button class="ic" data-a="cm" data-n="1" aria-label="Следующий месяц">${IC.next}</button></div>
<div class="cal">${DN.slice(1).map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(dow(f0) - 1)}${cells.map(c => { const x = live('diary', c), mo = MOOD[x.mood]; return `<button data-a="dday" data-date="${c}"${c === d ? ' aria-current="date"' : ''}${c > T ? ' disabled' : ''} aria-label="${dm(c)}${mo ? ', ' + mo[0].toLowerCase() : has(x) ? ', есть запись' : ''}"><span>${+c.slice(8)}</span>${mo ? mo[1] : has(x) ? '<i class="pt"></i>' : ''}</button>`; }).join('')}</div></section>
<section><h2 style="margin-bottom:10px">Прошлые записи</h2><input type="search" id="dq" data-live data-q="dq" aria-label="Найти в дневнике" placeholder="Найти в дневнике" value="${esc(S.dq)}"><div id="dql">${diaryList()}</div></section>
</div></div></div>`;
}

const kind = n => n.kind || S.nk[n.id] || 'text';
const when = n => { if (!n.updated) return ''; const t = new Date(n.updated), d = iso(t); return d === today() ? pad(t.getHours()) + ':' + pad(t.getMinutes()) : dmy(d); };
function notesList() {
  const a = liveAll('notes').filter(n => !blank(n) && find(S.nq, n.title, n.text, ...(n.items || []).map(x => x.t))).sort((x, y) => !!y.pin - !!x.pin || String(y.updated || '').localeCompare(String(x.updated || '')));
  if (!a.length) return `<p class="empty">${S.nq ? 'Ничего не нашлось.' : 'Заметок пока нет. Запишите мысль, идею для урока или список покупок.'}</p>`;
  return a.map(n => {
    const it = (n.items || []).filter(x => (x.t || '').trim()), txt = (n.text || '').trim(), first = txt.split('\n')[0], t = (n.title || '').trim() || first || 'Без названия', body = (n.title || '').trim() ? txt : txt.slice(first.length).trim();
    return `<a class="note" href="#notes/${esc(n.id)}"><span class="row sp"><h3 class="one">${esc(t)}</h3>${n.pin ? `<span class="pin" role="img" aria-label="Закреплена">${IC.pin}</span>` : ''}</span>${kind(n) === 'list' ? it.slice(0, 4).map(x => `<span class="ln${x.d ? ' on' : ''}"><i></i><span class="one">${esc(x.t)}</span></span>`).join('') : body ? `<span class="clip3">${esc(body)}</span>` : ''}<small>${kind(n) === 'list' && it.length ? `Готово ${it.filter(x => x.d).length} из ${it.length}, ` : ''}${when(n)}</small></a>`; }).join('');
}
function vNotes() {
  return `<div class="head"><div class="wrap">${pic('diary', 'art', 440, 440)}<h1>Записи</h1>${seg()}</div></div><div class="wrap">
<section class="bare"><div class="row" style="flex-wrap:wrap;margin-bottom:14px"><button class="btn" data-a="newnote" data-n="text">Новая заметка</button><button class="btn q" data-a="newnote" data-n="list">Новый список</button></div>
<input type="search" id="nq" data-live data-q="nq" aria-label="Найти в заметках" placeholder="Найти в заметках" value="${esc(S.nq)}"><div id="nql" class="notes">${notesList()}</div></section></div>`;
}
const items = n => (n.items || []).map((x, i) => `<li class="item"><button class="tick" data-a="item" data-n="${i}" aria-pressed="${!!x.d}" aria-label="Готово: ${esc(x.t)}"><span class="box">${IC.ok}</span></button><input data-live data-i="${i}" id="it-${i}" autocomplete="off" aria-label="Пункт ${i + 1}" value="${esc(x.t)}"><button class="ic" data-a="itemdel" data-n="${i}" aria-label="Убрать пункт">${IC.x}</button></li>`).join('');
function vNote() {
  const id = S.note, n = {...live('notes', id), id}, e = 'notes|' + id + '|';
  return `<div class="wrap edit"><div class="row sp" style="padding-block:10px"><a class="btn t back" href="#notes">${IC.prev}Все заметки</a><span class="row" style="gap:4px"><button class="ic${n.pin ? ' on' : ''}" data-a="pin" aria-pressed="${!!n.pin}" aria-label="Закрепить сверху">${IC.pin}</button><button class="ic" data-a="notedel" aria-label="Удалить заметку">${IC.bin}</button></span></div>
<input class="ttl" id="ntitle" data-live data-e="${esc(e)}title" autocomplete="off" aria-label="Название" placeholder="Название" value="${esc(n.title)}">
${kind(n) === 'list' ? `<ul id="nitems">${items(n)}</ul><div class="row addit" style="margin-top:10px"><input id="nadd" data-live autocomplete="off" enterkeyhint="next" aria-label="Новый пункт" placeholder="Новый пункт"><button class="btn" type="button" data-a="additem">Добавить</button></div>` : area(e + 'text', 'ntext', n.text, 'Пишите здесь', 'Текст заметки')}
<div class="row sp" style="flex-wrap:wrap;margin-top:12px"><p class="s" id="stat" role="status">${stat}</p><button class="btn q" data-a="notetask">Сделать делом</button></div></div>`;
}
const vRec = () => S.sub === 'notes' ? S.note ? vNote() : vNotes() : vDiary();
const grow = t => { if (t && t.classList.contains('paper')) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } };

/* ---------- графики ---------- */
function charts() {
  const T = today();
  for (const el of document.querySelectorAll('svg[data-c]')) {
    const W = el.clientWidth, H = 190; if (!W) continue;
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const k = el.dataset.c;
    if (k === 'weight') {
      const g = S.goals.find(g => g.src && g.src.type === 'weight'), st = (cfg().start || {}).weight, y0 = YEAR() + '-01-01';
      const pts = days().filter(d => D[d].weight > 0 && d >= y0).map(d => [d, D[d].weight]);
      if (st && (!pts.length || pts[0][0] > y0)) pts.unshift([y0, st]);
      if (!pts.length) { el.innerHTML = `<text x="0" y="90">Здесь появится график веса</text>`; continue; }
      const tg = g ? g.src.target : null, vs = pts.map(p => p[1]).concat(tg ?? []), lo = Math.min(...vs) - 2, hi = Math.max(...vs) + 3;
      const x = d => 6 + diff(y0, d) / 364 * (W - 46), yy = v => 14 + (hi - v) / (hi - lo) * (H - 44), L = pts[pts.length - 1];
      el.innerHTML = (tg ? `<line x1="6" x2="${W}" y1="${yy(tg)}" y2="${yy(tg)}" stroke="var(--sun)" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><text x="6" y="${yy(tg) - 9}">Цель ${nf(tg, 1)} кг</text>` : '')
        + `<polyline points="${pts.map(p => x(p[0]) + ',' + yy(p[1])).join(' ')}" fill="none" stroke="var(--fill)" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(p => `<circle cx="${x(p[0])}" cy="${yy(p[1])}" r="${p === L ? 6 : 3}" fill="var(--fill)"/>`).join('')}`
        + `<text class="v" x="${Math.min(x(L[0]) + 11, W - 54)}" y="${yy(L[1]) + (pts.length > 1 ? -10 : 5)}">${nf(L[1], 1)} кг</text>` + [0, 3, 6, 9].map(i => `<text x="${x(YEAR() + '-' + pad(i + 1) + '-01')}" y="${H - 4}">${MN[i].slice(0, 3)}</text>`).join('');
      continue;
    }
    let rows, nv = null, fmt = v => nf(v);
    if (k === 'workout') { const w = mon(T); rows = [7, 6, 5, 4, 3, 2, 1, 0].map(i => { const a = add(w, -7 * i); return [String(dt(a).getDate()) + '.' + pad(dt(a).getMonth() + 1), days().filter(d => d >= a && d <= add(a, 6) && D[d].workout && D[d].workout.min > 0).length]; }); nv = 3; }
    else { rows = Array.from({length: 14}, (_, i) => add(T, i - 13)).map(d => [String(dt(d).getDate()), k === 'steps' ? (D[d] || {}).steps || 0 : slept(D[d]) / 60]); nv = k === 'steps' ? norm('steps', T) || 8000 : 7.5; fmt = k === 'steps' ? v => nf(v / 1000, 1) : v => nf(v, 1); }
    const mx = Math.max(nv * 1.15, ...rows.map(r => r[1])), bw = W / rows.length, h = v => v / mx * (H - 48), base = H - 22;
    el.innerHTML = rows.map((r, i) => `<rect x="${i * bw + bw * .14}" y="${base - Math.max(h(r[1]), 3)}" width="${bw * .72}" height="${Math.max(h(r[1]), 3)}" rx="5" fill="${r[1] >= nv ? 'var(--sun)' : r[1] ? 'var(--fill)' : 'var(--line)'}"/>${r[1] ? `<text class="v" text-anchor="middle" x="${i * bw + bw / 2}" y="${base - h(r[1]) - 6}">${fmt(r[1])}</text>` : ''}${rows.length < 10 || bw > 30 || i % 2 ? `<text text-anchor="middle" x="${i * bw + bw / 2}" y="${H - 3}">${r[0]}</text>` : ''}`).join('')
      + `<line x1="0" x2="${W}" y1="${base - h(nv)}" y2="${base - h(nv)}" stroke="var(--soft)" stroke-width="1.500" stroke-dasharray="1 6" stroke-linecap="round"/>`;
  }
}

/* ---------- отрисовка ---------- */
const TABS = [['today', 'Сегодня', 'sun', vToday], ['goals', 'Цели', 'flag', vGoals], ['dreams', 'Мечты', 'star', vDreams], ['habits', 'Привычки', 'grid', vHabits], ['money', 'Финансы', 'coin', vMoney], ['diary', 'Записи', 'book', vRec]];
/* soft: перерисовка из-за новых данных. Она не трогает поле, в котором человек пишет, и не мешает нажатию */
let raf = 0, hard = false, late = false, down = false, held = false, route0 = '';
const render = soft => { if (!S.db) return; if (soft !== true) hard = true; if (down) { held = true; return; } if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
const release = () => { down = false; if (held) { held = false; render(true); } };
addEventListener('pointerdown', () => { down = true; }, true);
addEventListener('click', () => setTimeout(release, 0), true);
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(release, 350), true);
function draw() {
  $('#nav').innerHTML = TABS.map(t => `<a href="#${t[0]}"${S.tab === t[0] ? ' aria-current="page"' : ''}>${IC[t[2]]}<span>${t[1]}</span></a>`).join('');
  if (!COL.every(c => S.got[c])) return;
  D = {}; for (const d of S.days) D[d.id] = d;
  TXD = new Set(S.tx.map(t => t.date));
  const v = $('#view'), f = document.activeElement, h = hard; hard = false;
  if (!h && f && v.contains(f) && f.closest('[data-live]')) { late = true; return; }
  const caret = f && f.selectionStart != null && v.contains(f) ? [f.selectionStart, f.selectionEnd] : null, top = scrollY, same = route0 === location.hash; route0 = location.hash;
  const sel = f && v.contains(f) ? f.id ? '#' + CSS.escape(f.id) : f.dataset.a ? '[data-a="' + f.dataset.a + '"]' + ['k', 'id', 'date', 'n', 'type', 'ref'].filter(k => f.dataset[k] != null).map(k => `[data-${k}="${CSS.escape(f.dataset[k])}"]`).join('') : '' : '';
  v.innerHTML = TABS.find(t => t[0] === S.tab)[3]();
  if (sel) { const e = v.querySelector(sel); if (e) { e.focus({preventScroll: true}); if (caret) try { e.setSelectionRange(...caret); } catch (x) {} } }
  if ($('#stage')) setStage(+$('#stage').dataset.p);
  v.querySelectorAll('.paper').forEach(grow);
  if (same && scrollY !== top) scrollTo(0, top);
  if (S.focus) { const e = $(S.focus); S.focus = ''; e && e.focus(); }
  charts();
}
function route() {
  const [h, id = ''] = location.hash.slice(1).split('/'), k = h === 'notes' ? 'diary' : h, t = TABS.some(x => x[0] === k) ? k : 'today';
  const was = S.tab + S.sub + S.note, old = S.note;
  S.tab = t; if (t === 'diary') S.sub = h; S.note = h === 'notes' ? id : '';
  if (old && old !== S.note) leave(old); else flushAll();
  render(); if (was !== S.tab + S.sub + S.note) scrollTo(0, 0);
}

/* ---------- формы ---------- */
const DAYS = [1, 2, 3, 4, 5, 6, 7].map(i => [String(i), DN[i]]);
const F = {
  weight: c => ({title: 'Вес', f: [{k: 'weight', l: 'Килограммы', t: 'num', v: (D[c.date] || {}).weight, r: 1}, dateF(c)], s: v => day(v.date, {weight: v.weight}, 'Вес записан'), clr: 'weight'}),
  steps: c => ({title: 'Шаги', f: [{k: 'steps', l: 'Сколько шагов за день', t: 'num', v: (D[c.date] || {}).steps, r: 1}, dateF(c)], s: v => day(v.date, {steps: Math.round(v.steps)}, 'Шаги записаны'), clr: 'steps'}),
  read: c => ({title: 'Чтение', f: [{k: 'read', l: 'Сколько минут читали', t: 'num', v: (D[c.date] || {}).read || 20, r: 1}, dateF(c)], s: v => day(v.date, {read: Math.round(v.read)}, 'Чтение записано'), clr: 'read'}),
  sleep: c => ({title: 'Сон', f: [{k: 'bed', l: 'Во сколько легли', t: 'time', v: (D[c.date] || {}).bed || norm('bed', c.date) || '22:30', r: 1}, {k: 'wake', l: 'Во сколько встали', t: 'time', v: (D[c.date] || {}).wake || norm('wake', c.date) || '06:00', r: 1}, {...dateF(c), l: 'День, когда проснулись'}], s: v => day(v.date, {bed: v.bed, wake: v.wake}, 'Сон записан'), clr: 'sleep'}),
  workout: c => { const w = (D[c.date] || {}).workout || {}; return {title: 'Тренировка', f: [{k: 'type', l: 'Что делали', t: 'opts', o: ['Зал', 'Ходьба', 'Плавание', 'Бег', 'Дома'], v: w.type || 'Зал'}, {k: 'min', l: 'Минуты', t: 'num', v: w.min || 50, r: 1}, {k: 'knee', l: 'Колени', t: 'opts', o: ['Не болели', 'Немного болели', 'Болели'], v: w.knee || 'Не болели'}, dateF(c)], s: v => day(v.date, {workout: {type: v.type, min: Math.round(v.min), knee: v.knee}}, v.knee === 'Болели' ? 'Записано. Если боль не проходит, покажитесь врачу' : 'Тренировка записана'), clr: 'workout'}; },
  poem: c => { const p = get('poems', c.id) || {}; return {title: c.id ? 'Стих' : 'Новый стих', f: [{k: 'title', l: 'Название или первая строка', v: p.title, r: 1}, {k: 'author', l: 'Автор', v: p.author}, {k: 'date', l: 'Когда выучили', t: 'date', v: p.date || c.date || today(), r: 1}], s: v => save('poems', c.id, v, 'Стих записан'), col: 'poems'}; },
  book: c => { const b = get('books', c.id) || {}; return {title: c.id ? 'Книга' : 'Новая книга', f: [{k: 'title', l: 'Название', v: b.title, r: 1}, {k: 'author', l: 'Автор', v: b.author}, {k: 'done', l: 'Дочитали (пусто, если ещё читаете)', t: 'date', v: b.done}], s: v => save('books', c.id, v, 'Книга записана'), col: 'books'}; },
  task: c => { const t = get('tasks', c.id) || {}; return {title: c.id ? 'Изменить дело' : 'Новое дело', f: [{k: 'title', l: 'Что сделать', v: t.title || c.title, r: 1}, {k: 'due', l: 'Срок', t: 'date', v: c.id ? t.due : c.date || today(), r: 1}, {k: 'goal', l: 'К какой цели относится', t: 'sel', o: [['', 'Без цели'], ...order(S.goals).map(g => [g.id, g.title])], v: t.goal || c.goal || ''}], s: v => save('tasks', c.id, v, 'Дело сохранено'), col: 'tasks'}; },
  goal: c => { const g = get('goals', c.id) || {}, s = g.src || {type: 'tasks'}, m = s.type === 'manual', auto = c.id && !m && s.type !== 'tasks';
    return {title: c.id ? 'Изменить цель' : 'Новая цель', f: [{k: 'title', l: 'Цель', v: g.title, r: 1}, {k: 'area', l: 'Раздел', t: 'opts', o: [...new Set(['Здоровье', 'Финансы', 'Развитие', 'Мечты', ...S.goals.map(x => x.area).filter(Boolean)])], v: g.area || 'Развитие'}, {k: 'result', l: 'Какой результат нужен', t: 'area', v: g.result}, {k: 'due', l: 'Срок', t: 'date', v: g.due},
      ...(auto ? s.target != null ? [{k: 'target', l: 'Нужное значение', t: 'num', v: s.target}] : [] : [{k: 'target', l: 'Цель числом (пусто, если считаем по шагам)', t: 'num', v: m ? s.target : null}, {k: 'cur', l: 'Сколько уже есть', t: 'num', v: m ? s.cur : null}, {k: 'unit', l: 'Единица, например км', v: m ? s.unit : ''}]),
      {k: 'month', l: 'Каждый месяц', v: g.month}, {k: 'week', l: 'Каждую неделю', v: g.week}, {k: 'day', l: 'Каждый день', v: g.day}],
      s: ({target, cur, unit, ...v}) => save('goals', c.id, {...v, src: auto ? {...s, ...(target ? {target} : {})} : target ? {type: 'manual', target, cur: cur || 0, unit: unit || ''} : {type: 'tasks'}, order: g.order ?? 50 + S.goals.length}, 'Цель сохранена'), col: 'goals'}; },
  dream: c => { const d = get('dreams', c.id) || {}; return {title: c.id ? 'Изменить мечту' : 'Новая мечта', f: [{k: 'title', l: 'Мечта', v: d.title, r: 1}, {k: 'pic', l: 'Картинка', t: 'opts', o: Object.entries(PN), v: d.pic || 'star'}, {k: 'when', l: 'Когда', v: d.when}, ...(d.jar ? [] : [{k: 'cost', l: 'Сколько стоит, ₸', t: 'num', v: d.cost}, {k: 'saved', l: 'Уже отложено, ₸', t: 'num', v: d.saved}]), {k: 'note', l: 'Заметка', t: 'area', v: d.note}], s: v => save('dreams', c.id, {...v, order: d.order ?? 50 + S.dreams.length}, 'Мечта сохранена'), col: 'dreams'}; },
  habit: c => { const h = get('habits', c.id) || {}, fut = h.phases && h.phases[0] && h.phases[0].from > today(), p = h.phases ? phase(h, today()) || h.phases[0] : null; const fixed = h.auto === 'steps' || h.auto === 'wake';
    return {title: c.id ? 'Изменить привычку' : 'Новая привычка', f: [...(fixed ? [] : [{k: 'title', l: 'Привычка', v: h.title, r: 1}]), {k: 'note', l: 'Подсказка', v: h.note}, {k: 'days', l: 'По каким дням', t: 'days', v: p ? p.days : [1, 2, 3, 4, 5, 6, 7]}, ...(!c.id || fut ? [{k: 'from', l: 'С какого дня', t: 'date', v: p ? p.from : today(), r: 1}] : [])],
      s: ({days: ds, from, ...v}) => { let ph; if (!c.id || fut) ph = [{from, days: ds}]; else { const cur = phase(h, today()); ph = String(cur.days) === String(ds) ? h.phases : [...h.phases.filter(x => x.from < today()), {from: today(), days: ds}]; } return save('habits', c.id, {...v, phases: ph, order: h.order ?? 50 + S.habits.length}, 'Привычка сохранена'); }, col: 'habits'}; },
  debt: c => { const d = get('debts', c.id) || {}; return {title: c.id ? 'Изменить долг' : 'Новый долг', f: [{k: 'title', l: 'Кому или какой кредит', v: d.title, r: 1}, {k: 'rest', l: 'Сколько осталось отдать сейчас, ₸', t: 'num', v: c.id ? rest(d) : null, r: 1}, {k: 'monthly', l: 'Платёж в месяц, ₸', t: 'num', v: d.monthly}, {k: 'rate', l: 'Ставка, % в год', t: 'num', v: d.rate}], s: ({rest: r, ...v}) => save('debts', c.id, {...v, start: r + (c.id ? paid(c.id) : 0), order: d.order ?? 50 + S.debts.length}, 'Долг сохранён'), col: 'debts'}; },
  jar: c => { const j = get('jars', c.id) || {}; return {title: c.id ? 'Изменить накопление' : 'Новое накопление', f: [{k: 'title', l: 'На что копим', v: j.title, r: 1}, {k: 'target', l: 'Сколько нужно, ₸', t: 'num', v: j.target, r: 1}, {k: 'note', l: 'Заметка', v: j.note}], s: v => save('jars', c.id, {...v, order: j.order ?? 50 + S.jars.length}, 'Накопление сохранено'), col: 'jars'}; },
  budget: () => { const b = cfg().budget || {}, k = cats(); return {title: 'Лимиты на месяц', f: k.map((n, i) => ({k: 'b' + i, l: n + ', ₸', t: 'num', v: b[n]})), s: v => { const o = {}; k.forEach((n, i) => { if (v['b' + i] || n in b) o[n] = v['b' + i] || 0; }); return cfg().id ? upd('config', 'main', {budget: o}, 'Лимиты сохранены') : put('config', 'main', {year: YEAR(), budget: o}, 'Лимиты сохранены'); }}; },
  tx: c => { const t = get('tx', c.id) || {}, type = t.type || c.type || 'expense', d0 = get('debts', c.ref);
    const lists = {income: ['Зарплата', 'Замены', 'Свои уроки', 'Другое'], expense: cats()}, refs = order(type === 'debt' ? S.debts : S.jars).map(x => [x.id, x.title]);
    if (!lists[type] && !refs.length) { toast(type === 'debt' ? 'Сначала добавьте долг' : 'Сначала добавьте накопление'); return null; }
    return {title: TT[type], f: [{k: 'amount', l: 'Сумма, ₸', t: 'num', v: t.amount ?? (type === 'debt' && d0 ? Math.min(d0.monthly || rest(d0), rest(d0)) : null), r: 1}, lists[type] ? {k: 'cat', l: 'Категория', t: 'opts', o: lists[type].includes(t.cat) || !t.cat ? lists[type] : [t.cat, ...lists[type]], v: t.cat || (type === 'expense' ? 'Еда и быт' : 'Зарплата')} : {k: 'ref', l: type === 'debt' ? 'Какой долг' : 'Какое накопление', t: 'opts', o: refs, v: t.ref || c.ref || refs[0][0]}, {k: 'date', l: 'Дата', t: 'date', v: t.date || c.date || (S.tab === 'money' && S.month !== today().slice(0, 7) ? S.month + '-01' : today()), r: 1}, {k: 'note', l: 'Заметка', v: t.note}],
      s: v => save('tx', c.id, {type, ...v, at: t.at || new Date().toISOString()}, 'Записано'), col: 'tx'}; }
};
const dateF = c => ({k: 'date', l: 'День', t: 'date', v: c.date || today(), r: 1});
const save = (col, id, data, t) => id ? upd(col, id, data, t) : make(col, data, t);
let cur = null;
function field(f) {
  const id = 'f-' + f.k, v = f.v ?? '';
  if (f.t === 'opts' || f.t === 'days') { const o = f.t === 'days' ? DAYS : f.o.map(x => Array.isArray(x) ? x : [x, x]); return `<fieldset><legend>${esc(f.l)}</legend><div class="opts">${o.map((x, i) => `<label><input type="${f.t === 'days' ? 'checkbox' : 'radio'}" name="${id}" id="${id}-${i}" value="${esc(x[0])}"${(f.t === 'days' ? (f.v || []).map(String).includes(x[0]) : String(v) === String(x[0])) ? ' checked' : ''}><span>${esc(x[1])}</span></label>`).join('')}</div></fieldset>`; }
  if (f.t === 'sel') return `<label for="${id}">${esc(f.l)}<select id="${id}">${f.o.map(x => `<option value="${esc(x[0])}"${x[0] === v ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select></label>`;
  if (f.t === 'area') return `<label for="${id}">${esc(f.l)}<textarea id="${id}">${esc(v)}</textarea></label>`;
  return `<label for="${id}">${esc(f.l)}<input id="${id}" type="${f.t === 'date' || f.t === 'time' ? f.t : 'text'}"${f.t === 'num' ? ' inputmode="decimal"' : ''} autocomplete="off" value="${esc(f.t === 'num' && v !== '' ? String(v).replace('.', ',') : v)}"${f.r ? ' required' : ''}></label>`;
}
const raw = f => f.t === 'days' ? [...document.querySelectorAll(`[name="f-${f.k}"]:checked`)].map(e => +e.value) : f.t === 'opts' ? (document.querySelector(`[name="f-${f.k}"]:checked`) || {}).value ?? '' : $('#f-' + f.k).value.trim();
function openForm(k, c, vals) {
  if (!S.db) return toast('Нет связи с хранилищем');
  const m = F[k](c); if (!m) return;
  if (vals) for (const f of m.f) if (f.k in vals) f.v = vals[f.k];
  cur = {k, c, m};
  const has = c.id || (m.clr && D[c.date] && D[c.date][m.clr === 'sleep' ? 'wake' : m.clr]);
  $('#sheet').innerHTML = `<div class="form"><h2 id="sheett">${esc(m.title)}</h2>${m.f.map(field).join('')}<p class="bad" id="ferr" role="alert" hidden></p><div class="row" style="flex-wrap:wrap"><button class="btn" type="button" data-a="save">Сохранить</button><button class="btn q" type="button" data-a="close">Отмена</button>${has ? '<button class="btn d" type="button" data-a="del">Удалить</button>' : ''}</div></div>`;
  if (!$('#sheet').open) $('#sheet').showModal();
  const e = $('#sheet input[type=text]'); e && e.focus();
}
const closeForm = () => { cur = null; $('#sheet').close(); };
$('#sheet').addEventListener('close', () => { cur = null; });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeForm(); });
function submit() {
  if (!cur) return;
  const v = {}, bad = t => { const p = $('#ferr'); p.textContent = t; p.hidden = false; };
  for (const f of cur.m.f) {
    let x = raw(f);
    if (f.t === 'num') { const n = num(x); if (x !== '' && (n === null || n < 0)) return bad('Введите число: ' + f.l.toLowerCase()); if (f.r && !n && f.k !== 'rest') return bad('Заполните: ' + f.l.toLowerCase()); if (f.r && x === '') return bad('Заполните: ' + f.l.toLowerCase()); x = n; }
    else if (f.r && !x) return bad('Заполните: ' + f.l.toLowerCase());
    if (f.t === 'days' && !x.length) return bad('Выберите хотя бы один день');
    v[f.k] = x;
  }
  if (cur.k === 'weight' && (v.weight < 30 || v.weight > 300)) return bad('Проверьте вес: нужно число от 30 до 300');
  if (cur.k === 'workout' && v.min > 600) return bad('Проверьте минуты');
  const m = cur.m; closeForm(); m.s(v);
}

/* ---------- нажатия ---------- */
const A = {
  form: d => openForm(d.k, {...d}),
  close: closeForm,
  save: submit,
  additem: () => { const f = $('#nadd'), t = f.value.trim(); f.focus(); if (!t) return; edit('notes', S.note, {items: [...(live('notes', S.note).items || []), {t, d: false}]}, true); f.value = ''; $('#nitems').innerHTML = items(live('notes', S.note)); },
  del: () => { const {c, m} = cur; closeForm(); if (m.col) return del(m.col, c.id); const o = D[c.date] || {}, ks = m.clr === 'sleep' ? ['bed', 'wake'] : [m.clr], back = {}, nul = {}; for (const k of ks) { back[k] = o[k]; nul[k] = null; } day(c.date, nul).then(ok => ok && toast('Удалено', () => day(c.date, back))); },
  date: d => { S.date = d.n === '0' ? today() : add(S.date, +d.n); render(); },
  week: d => { S.week = add(S.week, +d.n); render(); },
  month: d => { const [y, m] = S.month.split('-').map(Number), x = new Date(y, m - 1 + +d.n, 1); S.month = iso(x).slice(0, 7); S.more = false; render(); },
  more: () => { S.more = true; render(); },
  habit: d => {
    const h = get('habits', d.id), on = done(h, d.date), man = ((D[d.date] || {}).habits || {})[h.id];
    const form = {steps: 'steps', wake: 'sleep', workout: 'workout', weight: 'weight', read: 'read'}[h.auto];
    if (form && !man) return openForm(form, {date: d.date});
    if (h.auto === 'tx' && on && !man) return toast('Отмечено само: за этот день есть записи в финансах');
    day(d.date, {habits: {[h.id]: !on}});
  },
  task: d => { const t = get('tasks', d.id); upd('tasks', t.id, t.done ? {done: false, doneAt: ''} : {done: true, doneAt: d.date > today() ? today() : d.date}); },
  dream: d => { const x = get('dreams', d.id); upd('dreams', x.id, {done: !x.done}, x.done ? '' : 'Поздравляю! Мечта сбылась'); },
  mood: d => { const m = live('diary', d.date).mood; edit('diary', d.date, {mood: m === +d.n ? null : +d.n}, true); render(); },
  write: d => { S.dd = d.date; S.cm = d.date.slice(0, 7); location.hash = 'diary'; },
  dday: (d, b) => { if (d.date > today()) return; flushAll(); if (!b.id) scrollTo(0, 0); S.dd = d.date; S.cm = d.date.slice(0, 7); setStat('Сохраняется само'); render(); },
  dmore: () => { S.dmore = true; render(); },
  cm: d => { const [y, m] = S.cm.split('-').map(Number); S.cm = iso(new Date(y, m - 1 + +d.n, 1)).slice(0, 7); render(); },
  newnote: d => { if (!S.db) return toast('Нет связи с хранилищем'); const id = S.db.collection('notes').doc().id; S.nk[id] = d.n; S.focus = d.n === 'list' ? '#ntitle' : '#ntext'; setStat('Сохраняется само'); location.hash = 'notes/' + id; },
  pin: () => { const n = live('notes', S.note); if (blank(n)) return toast('Сначала напишите что-нибудь'); edit('notes', S.note, {pin: !n.pin}, true); toast(n.pin ? 'Заметка откреплена' : 'Заметка закреплена сверху'); render(); },
  notedel: () => { const id = S.note, p = 'notes/' + id, n = {...live('notes', id), id}; clearTimeout(etimer[p]); delete edits[p]; S.note = ''; if (!blank(n)) del('notes', id, n); location.hash = 'notes'; },
  notetask: () => { const n = live('notes', S.note), t = (n.title || '').trim() || (n.text || '').trim().split('\n')[0]; if (!t) return toast('Сначала напишите что-нибудь'); openForm('task', {title: t.slice(0, 140)}); },
  item: d => { const n = live('notes', S.note); edit('notes', S.note, {items: n.items.map((x, i) => i === +d.n ? {...x, d: !x.d} : x)}, true); render(); },
  itemdel: d => { const n = live('notes', S.note), old = n.items, id = S.note; edit('notes', id, {items: old.filter((x, i) => i !== +d.n)}, true); render(); toast('Пункт убран', () => { edit('notes', id, {items: old}, true); render(); }); },
  restore: () => {
    const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.id = 'rsf'; f.hidden = true; document.body.append(f);
    f.onchange = async () => {
      const file = f.files[0]; f.remove(); if (!file) return;
      let list; try { list = unpack(JSON.parse(await file.text())); } catch (e) { list = []; }
      if (!list.length) return toast('Это не копия данных сайта');
      if (S.goals.length && !confirm('Записей в файле: ' + list.length + '. Записи с теми же номерами заменятся данными из файла, остальные останутся. Загрузить?')) return;
      toast('Загружаю…');
      try { await S.db.load(list); toast('Загружено записей: ' + list.length); } catch (e) { toast('Не загрузилось. Проверьте интернет и повторите'); }
    };
    f.click();
  },
  leave: async () => { flushAll(); if (!await Cloud.leave()) toast('Есть записи, которые ещё не ушли в облако. Подключитесь к интернету и повторите'); },
  backup: async () => { const o = {}; for (const c of COL) o[c] = S[c]; try { await S.dl.save({filename: 'moi-god-' + today() + '.json', data: new Blob([JSON.stringify(o, null, 1)], {type: 'application/json'})}); } catch (e) { toast('Копия не скачана'); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { e.preventDefault(); A[b.dataset.a](b.dataset, b); } });
document.addEventListener('toggle', e => { const o = e.target.dataset && e.target.dataset.o; if (o) S.open[o] = e.target.open; }, true);
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.e) { const [col, id, k] = d.e.split('|'); edit(col, id, {[k]: t.value}); grow(t); }
  else if (d.i != null) edit('notes', S.note, {items: (live('notes', S.note).items || []).map((x, i) => i === +d.i ? {...x, t: t.value} : x)});
  else if (d.q) { S[d.q] = t.value; $('#' + d.q + 'l').innerHTML = d.q === 'nq' ? notesList() : diaryList(); }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
  if (e.target.id === 'nadd') { e.preventDefault(); A.additem(); }
  else if (e.target.closest('#sheet') && !/radio|checkbox/.test(e.target.type)) { e.preventDefault(); submit(); }
});
document.addEventListener('focusout', e => { if (e.target.closest && e.target.closest('[data-live]')) { flushAll(); if (late) { late = false; render(true); } } });
document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll(); });
addEventListener('pagehide', flushAll);
addEventListener('hashchange', () => S.db && route());
const ro = new ResizeObserver(() => charts()); ro.observe($('#view'));
/* страница может быть открыта с вечера: утром переходим на новый день */
const tick = () => { const t = today(); if (t !== S.day0) { if (S.date === S.day0) S.date = t; if (S.week === mon(S.day0)) S.week = mon(t); if (S.month === S.day0.slice(0, 7)) S.month = t.slice(0, 7); if (S.dd === S.day0 && S.tab !== 'diary') { S.dd = t; S.cm = t.slice(0, 7); } S.day0 = t; render(true); } };
document.addEventListener('visibilitychange', tick); setInterval(tick, 60000);

/* копия данных: {раздел: [{id, …}]} */
const unpack = o => COL.flatMap(c => (Array.isArray(o[c]) ? o[c] : []).filter(x => x && typeof x.id === 'string' && x.id && !x.id.includes('/')).map(({id, ...d}) => [c + '/' + id, d]));

/* ---------- запуск ---------- */
const note = t => { $('#notet').textContent = t || ''; $('#note').hidden = !t; };
const OFF = 'Нет интернета. Можно писать дальше: записи хранятся на этом устройстве и уйдут в облако, когда связь появится.';
async function start(st) {
  if (st && st.s) Object.assign(S, st.s);
  if (st && st.e) edits = {...st.e};
  if (st && st.h && location.hash.slice(1) !== st.h) location.hash = st.h;
  if (!window.FIREBASE) route();
  const use = n => window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('downloads').then(d => { S.dl = d; render(true); });
  const db = await use('db');
  if (!db) { $('#view').innerHTML = '<div class="head"><div class="wrap"><h1>Мой 2027 год</h1><p>Данные не открылись. Войдите в свой аккаунт Claude и обновите страницу.</p></div></div>'; return; }
  S.db = db; if (window.FIREBASE) route(); flushAll();
  const t = setTimeout(() => note(OFF), 10000);
  addEventListener('offline', () => note(OFF)); addEventListener('online', () => note(''));
  let again = st && st.form;
  for (const c of COL) db.collection(c).onSnapshot(s => {
    S[c] = s.docs.map(x => ({...x.data(), id: x.id})); S.got[c] = 1;
    if (!s.metadata.fromCache) { S.fresh[c] = 1; if (COL.every(k => S.fresh[k])) { clearTimeout(t); note(''); } }
    render(true);
    if (again && COL.every(k => S.got[k])) { const f = again; again = null; requestAnimationFrame(() => requestAnimationFrame(() => openForm(f.k, f.c, f.v))); }
  }, () => { clearTimeout(t); note('Связь с хранилищем прервалась. Обновите страницу, чтобы продолжить.'); });
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({h: location.hash.slice(1), e: edits, s: {date: S.date, week: S.week, month: S.month, open: S.open, dd: S.dd, cm: S.cm, nk: S.nk, dq: S.dq, nq: S.nq}, form: cur ? {k: cur.k, c: cur.c, v: Object.fromEntries(cur.m.f.map(f => [f.k, raw(f)]))} : null}));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
