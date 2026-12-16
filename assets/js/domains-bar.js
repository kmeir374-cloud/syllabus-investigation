/* Domains bar: stays open until explicitly closed, across page navigation.
   Open state persists in localStorage; on a domain page it opens by default
   unless the user explicitly closed it. */
(function () {
  'use strict';

  var KEY = 'syllas-domains-open';
  var bar = document.getElementById('domains-bar');
  var toggle = document.getElementById('domains-toggle');
  if (!bar || !toggle) return;

  function openBar() {
    bar.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
  }

  function closeBar() {
    bar.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  function store(value) {
    try { localStorage.setItem(KEY, value); } catch (e) { /* private mode */ }
  }

  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  var isDomainPage = document.body.getAttribute('data-domain-page') === 'true';

  if (stored === '1' || (stored === null && isDomainPage)) {
    openBar();
  } else {
    closeBar();
  }

  toggle.addEventListener('click', function () {
    if (bar.hidden) {
      openBar();
      store('1');
    } else {
      closeBar();
      store('0');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !bar.hidden) {
      closeBar();
      store('0');
    }
  });
})();
