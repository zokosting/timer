(function(){
  const input = document.getElementById('nameInput');
  const form = document.getElementById('optForm');
  const status = document.getElementById('status');
  const DEFAULT_NAME = 'Ángel';

  function getStorage() {
    return (typeof browser !== 'undefined' && browser.storage) ? browser.storage.local : chrome.storage.local;
  }

  function setStorage(obj, cb) {
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.set(obj).then(cb);
    } else {
      chrome.storage.local.set(obj, cb);
    }
  }

  function loadCurrent() {
    if (typeof browser !== 'undefined' && browser.storage) {
      browser.storage.local.get({ userName: DEFAULT_NAME }).then(res => {
        input.value = res.userName || DEFAULT_NAME;
      });
    } else {
      chrome.storage.local.get({ userName: DEFAULT_NAME }, res => {
        input.value = res.userName || DEFAULT_NAME;
      });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const clean = input.value.trim() || DEFAULT_NAME;
    setStorage({ userName: clean }, () => {
      input.value = clean;
      status.textContent = 'Guardado';
      setTimeout(() => { status.textContent = ''; }, 1500);
    });
  });

  loadCurrent();
})();