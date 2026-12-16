/* Table of contents for article pages.
   The <details> element is collapsed by default; this script fills its list
   from the h2/h3 headings of the article body. Articles without subheadings
   get no table of contents at all. */
(function () {
  'use strict';

  var toc = document.querySelector('.toc');
  if (!toc) return;
  var list = toc.querySelector('.toc-list');
  if (!list) return;

  var headings = document.querySelectorAll('.post-content h2, .post-content h3');
  if (!headings.length) {
    toc.remove();
    return;
  }

  var html = '';
  headings.forEach(function (h, i) {
    if (!h.id) h.id = 'toc-h-' + (i + 1);
    var cls = h.tagName.toLowerCase() === 'h3' ? ' class="toc-h3"' : '';
    html += '<li' + cls + '><a href="#' + h.id + '">' + h.textContent + '</a></li>';
  });
  list.innerHTML = html;
})();
