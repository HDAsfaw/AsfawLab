/* Single-document builds only (the preview file and the published page).
   The seven pages are views of one document. The address carries the view as
   a plain #name: #research, #team, … or the id of something on a page, such as
   #pub-hassan2023raman or #request, so any view can be bookmarked or shared.
   Not part of the multi-page site. */
(function () {
  "use strict";
  var App = window.AsfawLab;
  var doc = document;
  var FILES = {
    "index.html": "index",
    "research.html": "research",
    "pi-habtom-asfaw.html": "pi",
    "team.html": "team",
    "publications.html": "publications",
    "teaching.html": "teaching",
    "office-hours.html": "office",
  };
  /* The #name of each view; the home view is #home. */
  var VIEWS = {
    index: "home",
    research: "research",
    pi: "pi",
    team: "team",
    publications: "publications",
    teaching: "teaching",
    office: "office-hours",
  };
  var BY_NAME = {};
  Object.keys(VIEWS).forEach(function (k) {
    BY_NAME[VIEWS[k]] = k;
  });

  var current = null;
  var currentParams = new URLSearchParams("");
  var pending = null;

  function pageOf(id) {
    var el = id ? doc.getElementById(id) : null;
    var view = el && el.closest ? el.closest("#main > .page") : null;
    return view ? view.getAttribute("data-page") : null;
  }

  /* A link's href as a route, or null when the browser should follow it. */
  function parse(href) {
    var m = /^([\w.-]+\.html)?(\?[^#]*)?(?:#(.*))?$/.exec(href);
    if (!m || (m[1] && !FILES[m[1]])) return null;
    var hash = decodeURIComponent(m[3] || "");
    var page = m[1] ? FILES[m[1]] : hash ? pageOf(hash) : current;
    if (!page) return null;
    return { page: page, params: new URLSearchParams(m[2] || ""), hash: hash };
  }

  /* The address's #name as a route. */
  function resolve(name) {
    name = decodeURIComponent(name || "");
    if (!name || BY_NAME[name]) return { page: BY_NAME[name] || "index", params: new URLSearchParams(""), hash: "" };
    var page = pageOf(name);
    return page ? { page: page, params: new URLSearchParams(""), hash: name } : null;
  }

  function show(to) {
    var first = current === null;
    var changed = to.page !== current;
    doc.querySelectorAll("#main > .page").forEach(function (p) {
      p.hidden = p.getAttribute("data-page") !== to.page;
    });
    var view = doc.querySelector('#main > .page[data-page="' + to.page + '"]');
    doc.body.setAttribute("data-page", to.page);
    if (view) doc.title = view.getAttribute("data-title");
    doc.querySelectorAll("#site-nav a").forEach(function (a) {
      if (FILES[a.getAttribute("href")] === to.page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    current = to.page;
    currentParams = to.params;
    App.emit("page", to);
    window.dispatchEvent(new Event("resize"));
    var target = to.hash ? App.openTarget(to.hash) : null;
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    else if (changed || !to.hash) window.scrollTo({ top: 0, behavior: "instant" });
    if (changed && !first && !to.hash && view) {
      /* Move focus to the new view's heading, for keyboard and screen-reader users. */
      var h1 = view.querySelector("h1");
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.focus({ preventScroll: true });
      }
    }
  }

  function go(to) {
    var name = to.hash || VIEWS[to.page];
    pending = to;
    if (decodeURIComponent(window.location.hash.slice(1)) !== name) {
      window.location.hash = name;
    } else {
      pending = null;
      show(to);
    }
  }

  window.addEventListener("hashchange", function () {
    var name = decodeURIComponent(window.location.hash.slice(1));
    var to = pending && (pending.hash || VIEWS[pending.page]) === name ? pending : resolve(name);
    pending = null;
    if (to) show(to);
  });

  App.navigate = function (url) {
    var to = parse(url);
    if (to) go(to);
    else window.location.href = url;
  };
  App.params = function () {
    return currentParams;
  };

  doc.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var href = a.getAttribute("href");
    if (/^(https?:|mailto:|tel:|data:|blob:)/.test(href)) return;
    var to = parse(href);
    if (!to) return;
    e.preventDefault();
    go(to);
  });

  App.ready(function () {
    show(resolve(window.location.hash.slice(1)) || resolve(""));
  });
})();
