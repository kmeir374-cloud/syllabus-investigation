/* Wikipedia link previews for the syllabus site.
   Desktop: hover a Hebrew Wikipedia link and a preview card appears.
   Touch (tablet and phone): first tap opens the preview, second tap
   follows the link. Previews come from the Wikipedia summary API and
   are cached in memory. Links to other sites are untouched. */
(function () {
  'use strict';

  var API = 'https://he.wikipedia.org/api/rest_v1/page/summary/';
  var HOVER_DELAY = 400;
  var HIDE_GRACE = 150;
  var cache = new Map();
  var card = null;
  var cardLink = null;
  var showTimer = null;
  var hideTimer = null;
  var requestToken = 0;

  function isWikiLink(a) {
    return a && a.tagName === 'A' && /he\.wikipedia\.org\/wiki\//.test(a.href);
  }

  function titleFromLink(a) {
    var m = a.href.match(/\/wiki\/([^#?]+)/);
    return m ? m[1] : null;
  }

  function ensureCard() {
    if (card) return card;
    card = document.createElement('div');
    card.className = 'wiki-preview';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'תצוגה מקדימה מוויקיפדיה');
    card.hidden = true;
    card.innerHTML =
      '<button type="button" class="wiki-preview-close" aria-label="סגור תצוגה מקדימה">&times;</button>' +
      '<div class="wiki-preview-body"></div>';
    card.querySelector('.wiki-preview-close').addEventListener('click', hideCard);
    card.addEventListener('mouseenter', cancelHide);
    card.addEventListener('mouseleave', scheduleHide);
    document.body.appendChild(card);
    return card;
  }

  function renderLoading(title) {
    var body = ensureCard().querySelector('.wiki-preview-body');
    body.innerHTML =
      '<h3 class="wiki-preview-title">' + escapeHtml(decodeURIComponent(title).replace(/_/g, ' ')) + '</h3>' +
      '<p class="wiki-preview-extract wiki-preview-loading">טוען תצוגה מקדימה…</p>';
  }

  function renderSummary(link, data) {
    var body = ensureCard().querySelector('.wiki-preview-body');
    var html = '<h3 class="wiki-preview-title">' + escapeHtml(data.title || '') + '</h3>';
    if (data.thumbnail && data.thumbnail.source) {
      html += '<img class="wiki-preview-thumb" src="' + escapeHtml(data.thumbnail.source) + '" alt="" loading="lazy">';
    }
    html += '<p class="wiki-preview-extract">' + escapeHtml(data.extract || '') + '</p>';
    html += '<a class="wiki-preview-open" href="' + escapeHtml(link.href) + '">פתח את הערך בוויקיפדיה</a>';
    body.innerHTML = html;
    positionCard(link);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function positionCard(link) {
    var rect = link.getBoundingClientRect();
    var c = ensureCard();
    c.hidden = false;
    c.style.visibility = 'hidden';
    c.style.left = '0px';
    c.style.top = '0px';
    var w = c.offsetWidth;
    var h = c.offsetHeight;
    var left = rect.right - w;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    var top = rect.bottom + 8;
    if (top + h + 8 > window.innerHeight) top = rect.top - h - 8;
    if (top < 8) top = 8;
    c.style.left = left + 'px';
    c.style.top = top + 'px';
    c.style.visibility = '';
  }

  function showPreview(link) {
    cancelHide();
    var title = titleFromLink(link);
    if (!title) return;
    cardLink = link;
    renderLoading(title);
    positionCard(link);
    if (cache.has(title)) {
      renderSummary(link, cache.get(title));
      return;
    }
    var token = ++requestToken;
    fetch(API + title, { headers: { Accept: 'application/json' } })
      .then(function (resp) { return resp.ok ? resp.json() : null; })
      .then(function (data) {
        if (!data || token !== requestToken || cardLink !== link) return;
        cache.set(title, data);
        renderSummary(link, data);
      })
      .catch(function () { hideCard(); });
  }

  function hideCard() {
    cancelHide();
    if (card) card.hidden = true;
    cardLink = null;
  }

  function scheduleHide() {
    cancelHide();
    hideTimer = setTimeout(hideCard, HIDE_GRACE);
  }

  function cancelHide() {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  }

  function scheduleShow(link) {
    cancelHide();
    if (showTimer) clearTimeout(showTimer);
    showTimer = setTimeout(function () { showPreview(link); }, HOVER_DELAY);
  }

  function cancelShow() {
    if (showTimer) { clearTimeout(showTimer); showTimer = null; }
  }

  function bindLink(link) {
    link.addEventListener('mouseenter', function () { scheduleShow(link); });
    link.addEventListener('mouseleave', function () {
      cancelShow();
      scheduleHide();
    });
    link.addEventListener('focus', function () { scheduleShow(link); });
    link.addEventListener('blur', function () {
      cancelShow();
      scheduleHide();
    });
    link.addEventListener('touchstart', function () {
      if (cardLink === link && card && !card.hidden) return;
      link._suppressNextClick = true;
      showPreview(link);
    }, { passive: true });
    link.addEventListener('click', function (ev) {
      if (link._suppressNextClick) {
        link._suppressNextClick = false;
        ev.preventDefault();
      }
    });
  }

  function bindDocument() {
    document.addEventListener('touchstart', function (ev) {
      if (card && !card.hidden && !card.contains(ev.target) && !isWikiLink(ev.target.closest('a'))) {
        hideCard();
      }
    }, { passive: true });
    document.addEventListener('click', function (ev) {
      if (card && !card.hidden && !card.contains(ev.target) && !isWikiLink(ev.target.closest('a'))) {
        hideCard();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') hideCard();
    });
    window.addEventListener('scroll', hideCard, { passive: true });
    window.addEventListener('resize', hideCard);
  }

  function init() {
    var links = document.querySelectorAll('a[href*="he.wikipedia.org/wiki/"]');
    links.forEach(bindLink);
    bindDocument();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
