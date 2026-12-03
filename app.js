(function () {
  "use strict";
  var games = window.GAMES || [];
  function slug(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  games.forEach(function (g) { g.id = g.id || slug(g.titulo); });

  // Tema claro/escuro
  var root = document.documentElement;
  try { var saved = localStorage.getItem("tema"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  if (!root.getAttribute("data-theme") && window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches) {
    root.setAttribute("data-theme", "light");
  }
  document.getElementById("theme").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("tema", next); } catch (e) {}
  });
  var $ = function (id) { return document.getElementById(id); };

  var grid = $("grid"), empty = $("empty"), count = $("count");
  var search = $("search"), genreSel = $("genre"), platSel = $("platform");

  // Link para abrir issue — preenchido automaticamente no GitHub Pages
  (function setIssueLink() {
    var host = location.hostname, path = location.pathname.split("/").filter(Boolean);
    var a = $("issue-link");
    if (host.endsWith(".github.io") && path[0]) {
      a.href = "https://github.com/" + host.split(".")[0] + "/" + path[0] + "/issues/new";
    } else {
      a.href = "https://github.com/BrBraian0/indie_gam3s/issues/new";
    }
  })();

  function uniq(key) {
    var s = {};
    games.forEach(function (g) { (g[key] || []).forEach(function (v) { s[v] = 1; }); });
    return Object.keys(s).sort();
  }
  function fill(sel, values) {
    values.forEach(function (v) {
      var o = document.createElement("option"); o.value = v; o.textContent = v; sel.appendChild(o);
    });
  }
  fill(genreSel, uniq("generos"));
  fill(platSel, uniq("plataformas"));

  function coverStyle(g) {
    if (g.capa) return "background:url('" + encodeURI(g.capa) + "') center/cover";
    return "background:linear-gradient(135deg," + (g.cor1 || "#7c5cff") + "," + (g.cor2 || "#19d3a2") + ")";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function tagList(list) {
    var box = el("div", "tags");
    list.forEach(function (t) { box.appendChild(el("span", "tag", t)); });
    return box;
  }

  function render() {
    var q = search.value.trim().toLowerCase();
    var gen = genreSel.value, plat = platSel.value;
    var list = games.filter(function (g) {
      var hay = [g.titulo, g.dev].concat(g.tags || [], g.generos || []).join(" ").toLowerCase();
      return (!q || hay.indexOf(q) > -1) &&
             (!gen || (g.generos || []).indexOf(gen) > -1) &&
             (!plat || (g.plataformas || []).indexOf(plat) > -1);
    });
    grid.textContent = "";
    list.forEach(function (g) {
      var card = el("button", "card");
      card.type = "button";
      var cover = el("div", "cover");
      cover.setAttribute("style", coverStyle(g));
      if (!g.capa) cover.textContent = g.emoji || "🎮";
      if (g.status) cover.appendChild(el("span", "badge", g.status));
      if (g.jogar) cover.appendChild(el("span", "badge play", "▶ Jogável"));
      var body = el("div", "card-body");
      body.appendChild(el("h3", null, g.titulo));
      body.appendChild(el("span", "muted", g.dev));
      body.appendChild(el("p", null, g.descricao));
      body.appendChild(tagList((g.generos || []).concat(g.plataformas || [])));
      card.appendChild(cover); card.appendChild(body);
      card.addEventListener("click", function () { openModal(g); });
      grid.appendChild(card);
    });
    empty.hidden = list.length > 0;
    count.textContent = list.length + (list.length === 1 ? " jogo" : " jogos");
  }

  var modal = $("modal");
  var current = null;
  function openModal(g) {
    current = g;
    if (location.hash !== "#jogo=" + g.id) history.replaceState(null, "", "#jogo=" + g.id);
    var cover = $("m-cover");
    cover.setAttribute("style", coverStyle(g));
    cover.textContent = g.capa ? "" : (g.emoji || "🎮");
    $("m-title").textContent = g.titulo;
    $("m-meta").textContent = [g.dev, g.ano, g.status].filter(Boolean).join(" · ");
    $("m-desc").textContent = g.descricao;
    var tags = $("m-tags"); tags.textContent = "";
    (g.generos || []).concat(g.plataformas || [], g.tags || []).forEach(function (t) {
      tags.appendChild(el("span", "tag", t));
    });
    var play = $("m-play");
    if (g.jogar) { play.href = g.jogar; play.hidden = false; } else { play.hidden = true; }
    var link = $("m-link");
    if (/^https?:\/\//i.test(g.link || "")) { link.href = g.link; link.hidden = false; }
    else { link.hidden = true; }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true; document.body.style.overflow = "";
    if (location.hash.indexOf("#jogo=") === 0) history.replaceState(null, "", location.pathname + location.search + "#jogos");
  }
  $("m-share").addEventListener("click", function () {
    if (!current) return;
    var url = location.origin + location.pathname + "#jogo=" + current.id;
    var btn = this;
    function done(t) { btn.textContent = t; setTimeout(function () { btn.textContent = "🔗 Copiar link"; }, 1800); }
    if (navigator.share) { navigator.share({ title: current.titulo, url: url }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { done("✓ Link copiado"); }, function () { done(url); }); }
    else { done(url); }
  });
  $("m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  [search, genreSel, platSel].forEach(function (c) { c.addEventListener("input", render); });
  render();

  function openFromHash() {
    var m = location.hash.match(/^#jogo=(.+)$/);
    if (!m) return;
    var g = games.filter(function (x) { return x.id === decodeURIComponent(m[1]); })[0];
    if (g) openModal(g);
  }
  openFromHash();
  window.addEventListener("hashchange", function () { if (!modal.hidden) return; openFromHash(); });
})();
