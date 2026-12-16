---
layout: default
title: אודות
permalink: /about/
---
{% assign inst_count = site.posts | where: "section", "מוסדות" | size %}
{% assign art_count = site.posts.size | minus: inst_count %}
{% assign subs = 0 %}
{% for d in site.data.domains.top %}
  {% assign subs = subs | plus: d.children.size %}
  {% for c in d.children %}
    {% assign subs = subs | plus: c.children.size %}
  {% endfor %}
{% endfor %}
{% assign total_domains = subs | plus: 11 %}
<article class="about-page">
  <h1 class="about-title">אודות</h1>
  <p class="about-lede">SYLLAS חושפת תחומי ידע דרך סילבוסים אמיתיים של אוניברסיטאות מרחבי העולם — כל כתבה לוקחת קורס אחד ומספרת דרכו מה לומדים בתחום, מהם המושגים המרכזיים שלו ולמה הוא משנה בעולם האמיתי.</p>
  <h2>איך זה עובד</h2>
  <p>כל כתבה נכתבת על בסיס סילבוס אמיתי אחד — קורס, מוסד ומדינה אחרים בכל פעם. הכתבה עוברת על הנושאים העיקריים של הסילבוס כסיפור מתמשך, מסבירה את המושגים בשפה נגישה, ומקשרת אותם לעולם שמחוץ לכיתה. כתבות חדשות מתפרסמות בקביעות.</p>
  <h2>החזון</h2>
  <p>להקיף את הידע האקדמי כולו — תחום אחרי תחום, סילבוס אחרי סילבוס — ולעשות אותו נגיש לכל מי שסקרן, בעברית.</p>
  <ul class="about-stats">
    <li><strong>{{ art_count }}</strong> כתבות</li>
    <li><strong>{{ inst_count }}</strong> פרופילי מוסדות</li>
    <li><strong>11</strong> תחומי־על</li>
    <li><strong>{{ total_domains }}</strong> תחומים</li>
  </ul>
</article>
