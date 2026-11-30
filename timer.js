(function(){
  const storage = (typeof browser !== 'undefined' && browser.storage) ? browser.storage.local : chrome.storage.local;
  const DEFAULT_NAME = 'tú';

  function applyTitle(name) {
    const clean = (name || '').trim() || DEFAULT_NAME;
    document.title = `¡Hola, ${clean}!`;
  }

  function loadName() {
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.get({ userName: DEFAULT_NAME }).then(res => applyTitle(res.userName));
    } else {
      chrome.storage.local.get({ userName: DEFAULT_NAME }, res => applyTitle(res.userName));
    }
  }

  if (typeof browser !== 'undefined' && browser.storage && browser.storage.onChanged) {
    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.userName) applyTitle(changes.userName.newValue);
    });
  } else if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.userName) applyTitle(changes.userName.newValue);
    });
  }

  loadName();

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

  const birth = new Date('1980-09-11T00:00:00Z').getTime();
  const endLife = birth + 4000 * 7 * 24 * 60 * 60 * 1000;
  const pct = (s, e, n) => Math.max(0, Math.min(1, (n - s) / (e - s)));
  const sDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sMonth = d => new Date(d.getFullYear(), d.getMonth(), 1);
  const sNextMonth = d => new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const sYear = d => new Date(d.getFullYear(), 0, 1);
  const sNextYear = d => new Date(d.getFullYear() + 1, 0, 1);
  const fmt = n => (n * 100).toFixed(2) + '%';

  function tick(){
    const n = new Date(), ms = n.getTime();

    const hour = n.getHours();
    const minute = n.getMinutes();
    
    if (hour >= 20 || hour < 8 || (hour === 8 && minute < 45)) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }

    el.yearLabel.textContent = n.getFullYear();
    el.monthLabel.textContent = n.toLocaleDateString('es-ES', { month: 'long' });
    el.dayLabel.textContent = n.getDate();
    el.weekLabel.textContent = n.toLocaleDateString('es-ES', { weekday: 'long' });

    const startWeek = new Date(n);
    const day = n.getDay();
    const offset = (day + 6) % 7;
    startWeek.setHours(0, 0, 0, 0);
    startWeek.setDate(n.getDate() - offset);
    const endWeek = new Date(startWeek);
    endWeek.setDate(startWeek.getDate() + 7);

    const pw = pct(startWeek.getTime(), endWeek.getTime(), ms);
    const pl = pct(birth, endLife, ms);
    const py = pct(sYear(n).getTime(), sNextYear(n).getTime(), ms);
    const pm = pct(sMonth(n).getTime(), sNextMonth(n).getTime(), ms);
    const pd = pct(sDay(n).getTime(), sDay(n).getTime() + 86400000, ms);

    el.yearFill.style.width = (py * 100).toFixed(2) + '%';
    el.monthFill.style.width = (pm * 100).toFixed(2) + '%';
    el.dayFill.style.width = (pd * 100).toFixed(2) + '%';
    el.weekFill.style.width = (pw * 100).toFixed(2) + '%';
    el.lifeFill.style.width = (pl * 100).toFixed(2) + '%';

    el.yearPct.textContent = fmt(py) + ' del año';
    el.monthPct.textContent = fmt(pm) + ' del mes';
    el.dayPct.textContent = fmt(pd) + ' del día';
    el.weekPct.textContent = fmt(pw) + ' de la semana';
    el.lifePct.textContent = fmt(pl);

    const dayRedPct = (22 / 24) * 100;
    const weekRedPct = (6 / 7) * 100;
    const daysInMonth = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
    const monthRedPct = (24 / daysInMonth) * 100;
    const yearRedPct = (11 / 12) * 100;

    el.dayRedLine.style.left = dayRedPct + '%';
    el.weekRedLine.style.left = weekRedPct + '%';
    el.monthRedLine.style.left = monthRedPct + '%';
    el.yearRedLine.style.left = yearRedPct + '%';

    setTimeout(tick, 1000 - n.getMilliseconds());
  }
  tick();
})();