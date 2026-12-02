(function(){
  const storage = (typeof browser !== 'undefined' && browser.storage)
    ? browser.storage.local
    : chrome.storage.local;

  const DEFAULT_NAME = 'tú';
  const LIFE_WEEKS   = 4000;
  const WEEK_MS      = 7 * 24 * 60 * 60 * 1000;

  let birthMs   = null;
  let endLifeMs = null;

  function applyTitle(name) {
    const clean = (name || '').trim() || DEFAULT_NAME;
    document.title = `¡Hola, ${clean}!`;
  }

  // "YYYY-MM-DD" -> timestamp en hora local (o null si inválido)
  function parseBirthDate(str) {
    if (!str || typeof str !== 'string') return null;
    const m = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return isNaN(d.getTime()) ? null : d.getTime();
  }

  function setBirth(str) {
    birthMs   = parseBirthDate(str);
    endLifeMs = birthMs === null ? null : birthMs + LIFE_WEEKS * WEEK_MS;
  }

  function loadAll() {
    const defaults = { userName: DEFAULT_NAME, birthDate: '' };
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.get(defaults).then(res => {
        applyTitle(res.userName);
        setBirth(res.birthDate);
      });
    } else {
      chrome.storage.local.get(defaults, res => {
        applyTitle(res.userName);
        setBirth(res.birthDate);
      });
    }
  }

  if (typeof browser !== 'undefined' && browser.storage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.userName)  applyTitle(changes.userName.newValue);
      if (changes.birthDate) setBirth(changes.birthDate.newValue);
    });
  } else if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      if (changes.userName)  applyTitle(changes.userName.newValue);
      if (changes.birthDate) setBirth(changes.birthDate.newValue);
    });
  }

  loadAll();

  const el = {
    yearLabel: document.getElementById('yearLabel'),
    monthLabel: document.getElementById('monthLabel'),
    dayLabel: document.getElementById('dayLabel'),
    weekLabel: document.getElementById('weekLabel'),
    lifeLabel: document.getElementById('lifeLabel'),
    yearFill: document.getElementById('yearFill'),
    monthFill: document.getElementById('monthFill'),
    dayFill: document.getElementById('dayFill'),
    weekFill: document.getElementById('weekFill'),
    lifeFill: document.getElementById('lifeFill'),
    yearPct: document.getElementById('yearPct'),
    monthPct: document.getElementById('monthPct'),
    dayPct: document.getElementById('dayPct'),
    weekPct: document.getElementById('weekPct'),
    lifePct: document.getElementById('lifePct'),
    yearRedLine: document.getElementById('yearRedLine'),
    monthRedLine: document.getElementById('monthRedLine'),
    dayRedLine: document.getElementById('dayRedLine'),
    weekRedLine: document.getElementById('weekRedLine')
  };

  const pct     = (s, e, n) => Math.max(0, Math.min(1, (n - s) / (e - s)));
  const fmt     = n => (n * 100).toFixed(2) + '%';
  // Ancho exacto del relleno (sin mínimos ni máximos) y borde redondeado solo al final
  const setFill = (node, p) => {
    node.style.width = (p * 100).toFixed(2) + '%';
    node.classList.toggle('full', p >= 0.98);
  };
  const sDay      = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sMonth    = d => new Date(d.getFullYear(), d.getMonth(), 1);
  const sNextMonth= d => new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const sYear     = d => new Date(d.getFullYear(), 0, 1);
  const sNextYear = d => new Date(d.getFullYear() + 1, 0, 1);

  function updateLife(ms) {
    if (birthMs !== null && endLifeMs !== null) {
      const pl = pct(birthMs, endLifeMs, ms);
      setFill(el.lifeFill, pl);
      el.lifeFill.classList.remove('inactive');
      el.lifePct.textContent  = fmt(pl);
      el.lifeLabel.textContent = '4000 semanas';
    } else {
      setFill(el.lifeFill, 0);
      el.lifeFill.classList.add('inactive');
      el.lifePct.textContent  = 'Configura la fecha de nacimiento';
      el.lifeLabel.textContent = '4000 semanas';
    }
  }

  function tick(){
    const n  = new Date();
    const ms = n.getTime();

    const hour   = n.getHours();
    const minute = n.getMinutes();
    if (hour >= 20 || hour < 8 || (hour === 8 && minute < 45)) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }

    el.yearLabel.textContent  = n.getFullYear();
    el.monthLabel.textContent = n.toLocaleDateString('es-ES', { month: 'long' });
    el.dayLabel.textContent   = n.getDate();
    el.weekLabel.textContent  = n.toLocaleDateString('es-ES', { weekday: 'long' });

    const y = n.getFullYear(), mo = n.getMonth(), d = n.getDate();
    const at = (yy, mm, dd, hh = 0) => new Date(yy, mm, dd, hh).getTime();

    // Semana (lunes a domingo)
    const startWeek = new Date(n);
    startWeek.setHours(0, 0, 0, 0);
    startWeek.setDate(d - ((n.getDay() + 6) % 7));
    const wS = startWeek.getTime();
    const wE = at(startWeek.getFullYear(), startWeek.getMonth(), startWeek.getDate() + 7);
    const wR = at(startWeek.getFullYear(), startWeek.getMonth(), startWeek.getDate() + 6); // domingo 00:00

    // Día, mes, año
    const dS = at(y, mo, d),  dE = at(y, mo, d + 1), dR = at(y, mo, d, 21);   // 21:00
    const mS = at(y, mo, 1),  mE = at(y, mo + 1, 1), mR = at(y, mo, 25);      // día 25
    const yS = at(y, 0, 1),   yE = at(y + 1, 0, 1),  yR = at(y, 10, 30);      // 30 de noviembre

    const pw = pct(wS, wE, ms);
    const pd = pct(dS, dE, ms);
    const pm = pct(mS, mE, ms);
    const py = pct(yS, yE, ms);

    setFill(el.yearFill, py);
    setFill(el.monthFill, pm);
    setFill(el.dayFill, pd);
    setFill(el.weekFill, pw);

    el.yearPct.textContent  = fmt(py) + ' del año';
    el.monthPct.textContent = fmt(pm) + ' del mes';
    el.dayPct.textContent   = fmt(pd) + ' del día';
    el.weekPct.textContent  = fmt(pw) + ' de la semana';

    updateLife(ms);

    el.dayRedLine.style.left   = (pct(dS, dE, dR) * 100).toFixed(3) + '%';
    el.weekRedLine.style.left  = (pct(wS, wE, wR) * 100).toFixed(3) + '%';
    el.monthRedLine.style.left = (pct(mS, mE, mR) * 100).toFixed(3) + '%';
    el.yearRedLine.style.left  = (pct(yS, yE, yR) * 100).toFixed(3) + '%';

    setTimeout(tick, 1000 - n.getMilliseconds());
  }

  tick();
})();