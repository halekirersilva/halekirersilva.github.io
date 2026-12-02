<%
const tr = lang === 'tr';
const L = tr ? { h: 'Duyurular', none: 'Henüz duyuru yok.', all: 'Tüm duyurular' }
             : { h: 'Announcements', none: 'No announcements yet.', all: 'All announcements' };
const months = tr ? ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
                  : ['January','February','March','April','May','June','July','August','September','October','November','December'];
const ymd = (d) => { const m = String(d).match(/(\d{4})-(\d{2})-(\d{2})/); return m ? m : null; };
const fmt = (d) => { const m = ymd(d); if (!m) return String(d); const day = +m[3], mon = months[+m[2] - 1];
  return tr ? `${day} ${mon} ${m[1]}` : `${mon} ${day}, ${m[1]}`; };
const sorted = items.filter(i => i[lang]).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const shown = home ? sorted.slice(0, 3) : sorted;
%>
<% if (home && shown.length === 0) { %>
<% } else { %>
<% if (home) { %>
```{=html}
<h2 id="announcements" class="anchored"><%= L.h %></h2>
```

<% } %>
::: {.announcements}
<% if (shown.length === 0) { %>
[<%= L.none %>]{.ann-empty}
<% } %>
<% shown.forEach((it, k) => { %>
<% if (k > 0) { %>
---

<% } %>
::: {.ann-item}
[<%= fmt(it.date) %>]{.ann-date}

<%= home ? String(it[lang]).trim().split(/\n\s*\n/)[0] : it[lang] %>
:::
<% }) %>
:::
<% if (home && sorted.length > 0) { %>

[<%= L.all %> →](announcements.qmd){.ann-all}
<% } %>
<% if (home) { %>

```{=html}
<script>
/* Wide screens: show the home announcements under the photo and links (left column). Phones: stay at the bottom. */
(function () {
  var box = document.getElementById("listing-ann"), side = document.querySelector(".quarto-about-trestles .about-entity");
  if (!box || !side) return;
  var mark = document.createComment("ann"); box.parentNode.insertBefore(mark, box);
  var mq = window.matchMedia("(min-width: 992px)");
  function place() { if (mq.matches) { side.appendChild(box); box.classList.add("ann-side"); }
                     else { mark.parentNode.insertBefore(box, mark.nextSibling); box.classList.remove("ann-side"); } }
  place(); mq.addEventListener("change", place);
})();
</script>
```
<% } %>
<% } %>
