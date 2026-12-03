(function () {
  "use strict";
  var games = window.GAMES || [];
  var mods = window.MODS || [];
  var $ = function (id) { return document.getElementById(id); };

  function slug(t) {
    return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  games.forEach(function (g) { g.id = g.id || slug(g.titulo); });
  mods.forEach(function (m) { m.id = m.id || slug(m.titulo); m.isMod = true; });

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
  function safeUrl(u) { return /^(https?:\/\/|jogos\/|mods\/)/i.test(u || "") ? u : ""; }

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
      var base = "https://github.com/" + host.split(".")[0] + "/" + path[0] + "/issues/new?template=";
      $("issue-link").href = base + "enviar-jogo.yml";
      $("mod-issue-link").href = base + "enviar-mod.yml";
    }
  })();

  // ---------- link do jogo ----------
  function gameUrl(g) { return location.origin + location.pathname + (g.isMod ? "#mod=" : "#jogo=") + g.id; }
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
    cover.textContent = g.capa ? "" : (g.emoji || (g.isMod ? "🧩" : "🎮"));
    $("m-title").textContent = g.titulo;
    $("m-meta").textContent = g.isMod
      ? ["Mod de " + g.jogo, g.autor, g.versao ? "v" + g.versao : ""].filter(Boolean).join(" · ")
      : [g.dev, g.ano, g.status].filter(Boolean).join(" · ");
    $("m-desc").textContent = g.descricao || "";
    var tags = $("m-tags"); tags.textContent = "";
    var tl = g.isMod ? [g.categoria, g.loader].concat(g.tags || []) : (g.generos || []).concat(g.plataformas || [], g.tags || []);
    tl.filter(Boolean).forEach(function (t) { tags.appendChild(el("span", "chip", t)); });
    var note = $("m-note"); note.textContent = "";
    if (g.isMod && g.instalar) {
      note.appendChild(el("p", null, "Como instalar: " + g.instalar));
      note.appendChild(el("p", null, "Faça backup do jogo antes e baixe só de autores em que você confia."));
      note.hidden = false;
    } else { note.hidden = true; }
    var play = $("m-play"), link = $("m-link");
    var main = g.isMod ? g.arquivo : g.jogar;
    play.textContent = g.isMod ? "⬇ Baixar arquivo" : "▶ Jogar agora";
    if (safeUrl(main)) { play.href = main; play.hidden = false; } else { play.hidden = true; }
    link.textContent = g.isMod ? "Página do mod ↗" : "Ver o jogo ↗";
    if (/^https?:\/\//i.test(g.link || "")) { link.href = g.link; link.hidden = false; } else { link.hidden = true; }
    $("m-toast").hidden = true;
    modal.hidden = false; document.body.style.overflow = "hidden";
    var h = (g.isMod ? "#mod=" : "#jogo=") + g.id;
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  function closeModal() {
    modal.hidden = true; document.body.style.overflow = "";
    if (/^#(jogo|mod)=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  }
  $("m-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  $("m-share").addEventListener("click", function () {
    if (!current) return;
    share(current, function (m) { var t = $("m-toast"); t.textContent = m; t.hidden = false; });
  });

  function openFromHash() {
    var m = location.hash.match(/^#(jogo|mod)=(.+)$/);
    if (!m) return;
    var list = m[1] === "mod" ? mods : games;
    var g = list.filter(function (x) { return x.id === decodeURIComponent(m[2]); })[0];
    if (g) openModal(g);
  }

  // ---------- mods ----------
  var modGame = "";
  function renderModTabs() {
    var set = {};
    mods.forEach(function (m) { if (m.jogo) set[m.jogo] = 1; });
    var tabs = $("mod-tabs"); tabs.textContent = "";
    tabs.hidden = mods.length === 0;
    [""].concat(Object.keys(set).sort()).forEach(function (v) {
      var b = el("button", "tab glass", v || "Todos");
      b.type = "button"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", v === modGame ? "true" : "false");
      b.addEventListener("click", function () { modGame = v; renderModTabs(); renderMods(); });
      tabs.appendChild(b);
    });
  }
  function renderMods() {
    var q = $("search").value.trim().toLowerCase();
    var list = mods.filter(function (m) {
      var hay = [m.titulo, m.jogo, m.autor, m.descricao, m.categoria, m.loader].concat(m.tags || []).join(" ").toLowerCase();
      return (!q || hay.indexOf(q) > -1) && (!modGame || m.jogo === modGame);
    });
    var grid = $("mod-grid"); grid.textContent = "";
    list.forEach(function (m) {
      var c = el("button", "card"); c.type = "button";
      var img = el("div", "img"); img.setAttribute("style", coverStyle(m));
      if (!m.capa) img.textContent = m.emoji || "🧩";
      c.appendChild(img);
      if (m.categoria) c.appendChild(el("span", "badge", m.categoria));
      var bt = el("div", "bt");
      bt.appendChild(el("b", null, m.titulo));
      bt.appendChild(el("small", null, [m.jogo, m.autor].filter(Boolean).join(" · ")));
      c.appendChild(bt);
      c.addEventListener("click", function () { openModal(m); });
      grid.appendChild(c);
    });
    if (mods.length) {
      var add = el("a", "card add"); add.href = "#enviar";
      var inner = el("div"); var plus = el("span"); plus.appendChild(icon("plus"));
      inner.appendChild(plus); inner.appendChild(document.createTextNode("Seu mod aqui"));
      add.appendChild(inner); grid.appendChild(add);
    }
    $("mod-empty").hidden = list.length > 0;
    $("mod-empty-text").textContent = mods.length
      ? "Nenhum mod encontrado com esse filtro."
      : "Ainda não há mods por aqui. Seja o primeiro a compartilhar!";
    $("mod-count").textContent = list.length + (list.length === 1 ? " mod" : " mods");
  }
  $("search").addEventListener("input", renderMods);

  // ---------- atalho: ler manifest.json do .zip do mod ----------
  (function () {
    var zipIn = $("q-zip"); if (!zipIn) return;
    var F = { nome: $("q-nome"), versao: $("q-versao"), jogo: $("q-jogo"), autor: $("q-autor"),
      cat: $("q-cat"), desc: $("q-desc"), req: $("q-req"), link: $("q-link") };
    var status = $("q-status"), go = $("q-go");
    var formBase = function () {
      var h = location.hostname, p = location.pathname.split("/").filter(Boolean);
      var who = h.endsWith(".github.io") && p[0] ? h.split(".")[0] + "/" + p[0] : "BrBraian0/indie_gam3s";
      return "https://github.com/" + who + "/issues/new?template=enviar-mod.yml";
    };
    function readManifest(buf) {
      var v = new DataView(buf), n = buf.byteLength, e = -1, i;
      for (i = n - 22; i >= Math.max(0, n - 70000); i--) { if (v.getUint32(i, true) === 0x06054b50) { e = i; break; } }
      if (e < 0) return Promise.reject(new Error("zip"));
      var count = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true), found = null;
      for (i = 0; i < count; i++) {
        if (v.getUint32(p, true) !== 0x02014b50) break;
        var method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true),
            nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true),
            off = v.getUint32(p + 42, true),
            name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl));
        if (/(^|\/)manifest\.json$/i.test(name) && (!found || name.length < found.name.length)) found = { name: name, method: method, csize: csize, off: off };
        p += 46 + nl + xl + cl;
      }
      if (!found) return Promise.resolve(null);
      var lo = found.off, ln = v.getUint16(lo + 26, true), lx = v.getUint16(lo + 28, true);
      var data = new Uint8Array(buf, lo + 30 + ln + lx, found.csize);
      if (found.method === 0) return Promise.resolve(new TextDecoder().decode(data));
      if (found.method !== 8 || !window.DecompressionStream) return Promise.reject(new Error("metodo"));
      var ds = new DecompressionStream("deflate-raw");
      return new Response(new Blob([data]).stream().pipeThrough(ds)).text();
    }
    function fromManifest(txt) {
      var m = JSON.parse(txt.replace(/^﻿/, ""));
      if (m.name) F.nome.value = String(m.name).replace(/_/g, " ");
      if (m.version_number) F.versao.value = m.version_number;
      if (m.description) F.desc.value = m.description;
      if (m.website_url) F.link.value = m.website_url;
      var reqs = (m.dependencies || []).map(function (d) { return String(d).split("-").slice(1, -1).join("-") || d; })
        .map(function (d) { return d.replace(/Pack_.*|Pack$/i, "").replace(/_/g, " "); });
      if (reqs.length) F.req.value = reqs.join(", ");
    }
    zipIn.addEventListener("change", function () {
      var f = zipIn.files[0]; if (!f) return;
      status.textContent = "Lendo o arquivo…";
      if (!F.nome.value) F.nome.value = f.name.replace(/\.zip$/i, "").replace(/[_-]+/g, " ");
      f.arrayBuffer().then(readManifest).then(function (txt) {
        if (txt) { fromManifest(txt); status.textContent = "Dados lidos do manifest.json. Confira e complete o que faltar."; }
        else status.textContent = "Não achei manifest.json no zip. Preencha os campos abaixo.";
      }).catch(function () { status.textContent = "Não consegui ler o zip. Preencha os campos abaixo."; });
    });
    go.addEventListener("click", function (ev) {
      if (!F.nome.value.trim() || !F.jogo.value.trim()) {
        ev.preventDefault(); status.textContent = "Preencha pelo menos o nome do mod e o jogo."; return;
      }
      var q = { title: "[Mod] " + F.nome.value.trim(), titulo: F.nome.value.trim(), jogo: F.jogo.value.trim(),
        autor: F.autor.value.trim(), versao: F.versao.value.trim(), loader: F.req.value.trim(),
        categoria: F.cat.value, descricao: F.desc.value.trim(), link: F.link.value.trim() };
      var url = formBase();
      Object.keys(q).forEach(function (k) { if (q[k]) url += "&" + k + "=" + encodeURIComponent(q[k]); });
      go.href = url;
    });
  })();

  // ---------- menu lateral ----------
  var drawer = $("drawer"), overlay = $("overlay"), menuBtn = $("menu-btn");
  function openDrawer() {
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false; menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
    if (modal.hidden) document.body.style.overflow = "";
  }
  menuBtn.addEventListener("click", openDrawer);
  $("drawer-close").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);
  drawer.querySelectorAll("a.item").forEach(function (a) { a.addEventListener("click", closeDrawer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) closeDrawer(); });

  var links = drawer.querySelectorAll(".drawer-nav a");
  function setActive(id) { links.forEach(function (a) { a.classList.toggle("on", a.dataset.sec === id); }); }
  setActive("top");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id === "destaque" ? "top" : e.target.id); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    ["destaque", "jogos", "mods", "enviar", "sobre"].forEach(function (id) { var x = $(id); if (x) io.observe(x); });
  }

  // ---------- tela "como divulgar" ----------
  function route() {
    var on = location.hash === "#enviar";
    document.body.classList.toggle("only-enviar", on);
    if (on) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();

  renderFeatured(); renderTabs(); renderList(); renderModTabs(); renderMods(); openFromHash();
  window.addEventListener("hashchange", function () { if (modal.hidden) openFromHash(); });
})();
