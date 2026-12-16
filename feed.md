---
layout: default
title: פיד
permalink: /feed/
---
<div class="feed-page">
  <ul class="article-rows" id="feed-list" data-feed-url="{{ '/feed.json' | relative_url }}"></ul>
  <p class="feed-status" id="feed-status">טוען כתבות…</p>
  <div class="feed-sentinel" id="feed-sentinel" aria-hidden="true"></div>
</div>
<script src="{{ '/assets/js/feed.js' | relative_url }}" defer></script>
