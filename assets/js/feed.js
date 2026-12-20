/* Home feed: the 10 newest articles are embedded in the HTML at build
   time (for crawlers and instant paint); feed.json supplies the rest,
   appended in batches of 6 as the reader approaches the bottom. */
(function () {
  'use strict';

  var BATCH = 6;
  var list = document.getElementById('feed-list');
  if (!list) return;
  var status = document.getElementById('feed-status');
  var sentinel = document.getElementById('feed-sentinel');
  var feedUrl = list.getAttribute('data-feed-url');
  var articles = [];
  var staticCount = parseInt(list.getAttribute('data-static-count') || '0', 10) || 0;
  var shown = staticCount;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    return dd + '.' + mm + '.' + d.getFullYear();
  }

  function row(a) {
    var meta = '<span class="meta-item">מאת ' + esc(a.model) + '</span>' +
      '<span class="meta-sep" aria-hidden="true"> · </span>' +
      '<span class="meta-item">' + fmtDate(a.date) + '</span>' +
      '<span class="meta-sep" aria-hidden="true"> · </span>' +
      '<span class="meta-item">' + a.reading_minutes + ' דקות קריאה</span>';
    if (a.institution) meta += '<span class="meta-sep" aria-hidden="true"> · </span><span class="meta-item">' + esc(a.institution) + '</span>';
    return '<li class="article-row">' +
      (a.domain_label ? '<span class="domain-path">' + esc(a.domain_label) + '</span>' : '') +
      '<h2 class="article-row-title"><a href="' + esc(a.url) + '">' + esc(a.title) + '</a></h2>' +
      (a.excerpt ? '<p class="article-row-excerpt">' + esc(a.excerpt) + '</p>' : '') +
      '<p class="article-row-meta">' + meta + '</p></li>';
  }

  function finish() {
    if (sentinel) sentinel.remove();
    if (status) {
      status.hidden = false;
      status.textContent = 'זה הכול לעכשיו · ' + articles.length + ' כתבות';
    }
  }

  function renderBatch() {
    if (shown >= articles.length) return;
    var batch = articles.slice(shown, shown + BATCH);
    list.insertAdjacentHTML('beforeend', batch.map(row).join(''));
    shown += batch.length;
    if (shown >= articles.length) {
      finish();
    } else if (status) {
      status.hidden = true;
    }
  }

  fetch(feedUrl).then(function (resp) {
    if (!resp.ok) throw new Error('feed ' + resp.status);
    return resp.json();
  }).then(function (data) {
    articles = data.articles || [];
    if (!articles.length) {
      if (sentinel) sentinel.remove();
      if (status && !staticCount) { status.hidden = false; status.textContent = 'עדיין לא פורסמו כתבות.'; }
      return;
    }
    if (shown > articles.length) shown = articles.length;
    if (!staticCount) renderBatch();
    else if (shown >= articles.length) finish();
    if (shown < articles.length && sentinel && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) renderBatch();
        });
      }, { rootMargin: '320px' });
      observer.observe(sentinel);
    }
  }).catch(function () {
    if (sentinel) sentinel.remove();
    if (status && !staticCount) { status.hidden = false; status.textContent = 'לא הצלחנו לטעון את הפיד. נסו לרענן את הדף.'; }
  });
})();
