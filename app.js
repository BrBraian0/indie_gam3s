(function () {
  "use strict";
  var games = window.GAMES || [];
  var $ = function (id) { return document.getElementById(id); };

  function slug(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  games.forEach(function (g) { g.id = g.id || slug(g.titulo); });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function icon(name) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg"); s.setAttribute("class", "ico");
    var u = document.createElementNS(ns, "use"); u.setAttribute("href", "#i-" + name);
    s.appendChild(u); return s;
  }
  function coverStyle(g) {
    if (g.capa) return "background-image:url('" + encodeURI(g.capa) + "')";
    return "background:linear-gradient(135deg," + (g.cor1 || "#ef4444") + "," + (g.cor2 || "#3b82f6") + ")";
  }
  function safeUrl(u) { return /^(https?:\/\/|jogos\/)/i.test(u || "") ? u : ""; }

  // ---------- tema ----------
  var root = document.documentElement;
  try { var saved = localStorage.getItem("tema"); if (saved) root.setAttribute("data-theme", saved); } catch (e) {}
  $("theme").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("tema", next); } catch (e) {}
  });

  // ---------- link de issue (GitHub Pages) ----------
  (function () {
    var host = location.hostname, path = location.pathname.split("/").filter(Boolean);
    if (host.endsWith(".github.io") && path[0]) {
      $("issue-link").href = "https://github.com/" + host.split(".")[0] + "/" + path[0] + "/issues/new?template=enviar-jogo.yml";
    }
  })();

  // ---------- link do jogo ----------
  function gameUrl(g) { return location.origin + location.pathname + "#jogo=" + g.id; }
  function share(g, done) {
    var url = gameUrl(g);
    if (navigator.share) { navigator.share({ title: g.titulo, url: url }).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { done("Link copiado!"); }, function () { done(url); });
    } else { done(url); }
  }

  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = el("div", "toast glass"); toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  // ---------- destaque ----------
  function renderFeatured() {
    var box = $("destaque"); box.textContent = "";
    var g = games.filter(function (x) { return x.destaque; })[0] || games[0];
    if (!g) return;
    var hero = el("div", "hero");
    var img = el("div", "hero-img"); img.setAttribute("style", coverStyle(g));
    hero.appendChild(img);
    hero.appendChild(el("span", "trend", "🔥 Em destaque"));
    var inn = el("div", "in");
    var chips = el("div", "chips");
    (g.generos || []).forEach(function (t) { chips.appendChild(el("span", "chip", t)); });
    if (g.jogar) chips.appendChild(el("span", "chip", "▶ Jogável"));
    inn.appendChild(chips);
    inn.appendChild(el("h3", null, g.titulo));
    inn.appendChild(el("p", null, g.descricao));
    var row = el("div", "row");
    var main = el("a", "play", g.jogar ? "▶ Jogar agora" : "Ver o jogo ↗");
    main.href = safeUrl(g.jogar || g.link) || "#"; main.target = "_blank"; main.rel = "noopener";
    row.appendChild(main);
    var lk = el("button", "ic glass"); lk.type = "button"; lk.setAttribute("aria-label", "Copiar link do jogo");
    lk.appendChild(icon("link"));
    lk.addEventListener("click", function () { share(g, toast); });
    var more = el("button", "ic glass"); more.type = "button"; more.setAttribute("aria-label", "Mais detalhes");
    more.appendChild(icon("more"));
    more.addEventListener("click", function () { openModal(g); });
    row.appendChild(lk); row.appendChild(more);
    inn.appendChild(row);
    hero.appendChild(inn);
    box.appendChild(hero);
  }

  // ---------- abas e lista ----------
  var genre = "";
  function renderTabs() {
    var set = {};
    games.forEach(function (g) { (g.generos || []).forEach(function (v) { set[v] = 1; }); });
    var tabs = $("tabs"); tabs.textContent = "";
    [""].concat(Object.keys(set).sort()).forEach(function (v) {
      var b = el("button", "tab glass", v || "Todos");
      b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", v === genre ? "true" : "false");
      b.addEventListener("click", function () { genre = v; renderTabs(); renderList(); });
      tabs.appendChild(b);
    });
  }

  function renderList() {
    var q = $("search").value.trim().toLowerCase();
    var list = games.filter(function (g) {
      var hay = [g.titulo, g.dev, g.descricao].concat(g.tags || [], g.generos || [], g.plataformas || []).join(" ").toLowerCase();
      return (!q || hay.indexOf(q) > -1) && (!genre || (g.generos || []).indexOf(genre) > -1);
    });
    var grid = $("grid"); grid.textContent = "";
    list.forEach(function (g) {
      var c = el("button", "card"); c.type = "button";
      var img = el("div", "img"); img.setAttribute("style", coverStyle(g));
      if (!g.capa) img.textContent = g.emoji || "🎮";
      c.appendChild(img);
      if (g.jogar) c.appendChild(el("span", "badge", "▶ Jogável"));
      var bt = el("div", "bt");
      bt.appendChild(el("b", null, g.titulo));
      bt.appendChild(el("small", null, [g.dev, (g.generos || [])[0]].filter(Boolean).join(" · ")));
      c.appendChild(bt);
      c.addEventListener("click", function () { openModal(g); });
      grid.appendChild(c);
    });
    var add = el("a", "card add"); add.href = "#enviar";
    var inner = el("div"); var plus = el("span"); plus.appendChild(icon("plus"));
    inner.appendChild(plus); inner.appendChild(document.createTextNode("Seu jogo aqui"));
    add.appendChild(inner); grid.appendChild(add);
    $("empty").hidden = list.length > 0;
    $("count").textContent = list.length + (list.length === 1 ? " jogo" : " jogos");
  }
  $("search").addEventListener("input", renderList);

  // ---------- janela de detalhes ----------
  var modal = $("modal"), current = null;
  function openModal(g) {
    current = g;
    var cover = $("m-cover"); cover.setAttribute("style", coverStyle(g));
    cover.textContent = g.capa ? "" : (g.emoji || "🎮");
    $("m-title").textContent = g.titulo;
    $("m-meta").textContent = [g.dev, g.ano, g.status].filter(Boolean).join(" · ");
    $("m-desc").textContent = g.descricao || "";
    var tags = $("m-tags"); tags.textContent = "";
    (g.generos || []).concat(g.plataformas || [], g.tags || []).forEach(function (t) { tags.appendChild(el("span", "chip", t)); });
    var play = $("m-play"), link = $("m-link");
    if (safeUrl(g.jogar)) { play.href = g.jogar; play.hidden = false; } else { play.hidden = true; }
    if (/^https?:\/\//i.test(g.link || "")) { link.href = g.link; link.hidden = false; } else { link.hidden = true; }
    $("m-toast").hidden = true;
    modal.hidden = false; document.body.style.overflow = "hidden";
    if (location.hash !== "#jogo=" + g.id) history.replaceState(null, "", "#jogo=" + g.id);
  }
  function closeModal() {
    modal.hidden = true; document.body.style.overflow = "";
    if (location.hash.indexOf("#jogo=") === 0) history.replaceState(null, "", location.pathname + location.search);
  }
  $("m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  $("m-share").addEventListener("click", function () {
    if (!current) return;
    share(current, function (m) { var t = $("m-toast"); t.textContent = m; t.hidden = false; });
  });

  function openFromHash() {
    var m = location.hash.match(/^#jogo=(.+)$/);
    if (!m) return;
    var g = games.filter(function (x) { return x.id === decodeURIComponent(m[1]); })[0];
    if (g) openModal(g);
  }

  // ---------- barra de baixo: item ativo ----------
  var links = document.querySelectorAll(".nav a");
  function setActive(id) { links.forEach(function (a) { a.classList.toggle("on", a.dataset.sec === id); }); }
  setActive("top");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id === "destaque" ? "top" : e.target.id); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    ["destaque", "jogos", "enviar", "sobre"].forEach(function (id) { var s = $(id); if (s) io.observe(s); });
  }

  renderFeatured(); renderTabs(); renderList(); openFromHash();
  window.addEventListener("hashchange", function () { if (modal.hidden) openFromHash(); });
})();
