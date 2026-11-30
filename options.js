(function(){
  const input  = document.getElementById('nameInput');
  const birth  = document.getElementById('birthInput');
  const form   = document.getElementById('optForm');
  const status = document.getElementById('status');
  const DEFAULT_NAME = 'tú';
  const DEFAULTS = { userName: DEFAULT_NAME, birthDate: '' };

  function setStorage(obj, cb) {
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.set(obj).then(cb);
    } else {
      chrome.storage.local.set(obj, cb);
    }
  }

  function loadCurrent() {
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.get(DEFAULTS).then(res => {
        input.value = res.userName || DEFAULT_NAME;
        birth.value = res.birthDate || '';
      });
    } else {
      chrome.storage.local.get(DEFAULTS, res => {
        input.value = res.userName || DEFAULT_NAME;
        birth.value = res.birthDate || '';
      });
    }
  }

  function showStatus(msg, isError) {
    status.textContent = msg;
    status.classList.toggle('error', !!isError);
    if (!isError) setTimeout(() => { status.textContent = ''; }, 1500);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const clean    = input.value.trim() || DEFAULT_NAME;
    const birthVal = (birth.value || '').trim();

    if (birthVal && !/^\d{4}-\d{2}-\d{2}$/.test(birthVal)) {
      showStatus('Fecha inválida', true);
      return;
    }

    setStorage({ userName: clean, birthDate: birthVal }, () => {
      input.value = clean;
      showStatus('Guardado', false);
    });
  });

  loadCurrent();
})();