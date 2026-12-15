/* ==========================================================================
   AsfawLab — shared behaviour (no dependencies)

   1  Helpers                6  Reference lists (home, PI, research)
   2  Theme and navigation   7  Charts with table views
   3  Copy and toast         8  Funded projects
   4  Tabs, filters, sorting 9  Hero ring
   5  Publication formatting 10 Site search
   ========================================================================== */
(function () {
  "use strict";

  const LAB = window.LAB || {};
  const doc = document;
  /* The site's root, from this script's own address (…/assets/js/site.js).
     Empty when the script is inlined, as in the one-file preview. */
  const ROOT_URL = (() => {
    const src = doc.currentScript && doc.currentScript.src;
    const tail = /assets\/js\/site\.js(\?.*)?$/;
    return src && tail.test(src) ? src.replace(tail, "") : "";
  })();
  /* A link to a page of the site that works from any address, such as the
     404 page, which GitHub serves at whatever path was asked for. */
  const siteUrl = (rel) =>
    ROOT_URL && !doc.body.hasAttribute("data-bundle") && !/^[a-z][\w+.-]*:/i.test(rel) ? ROOT_URL + rel : rel;

  /* 1 Helpers -------------------------------------------------------------- */
  const $ = (sel, root) => (root || doc).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || doc).querySelectorAll(sel));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const strip = (html) => String(html).replace(/<[^>]*>/g, "");
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const plural = (n, one, many) => fmt(n) + " " + (n === 1 ? one : many);

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        /* storage can be unavailable; the site works without it */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        /* see above */
      }
    },
  };

  const listeners = {};
  let isReady = false;
  const App = (window.AsfawLab = {
    $,
    $$,
    esc,
    strip,
    fmt,
    plural,
    store,
    on(name, fn) {
      (listeners[name] = listeners[name] || []).push(fn);
    },
    emit(name, data) {
      (listeners[name] || []).forEach((fn) => fn(data));
    },
    /* Run fn once the shared set-up has finished. */
    ready(fn) {
      if (isReady) fn();
      else App.on("ready", fn);
    },
    /* Go to another page of the site. The single-file preview replaces this. */
    navigate(url) {
      window.location.href = url;
    },
    /* Query string of the current page. The single-file preview replaces this. */
    params() {
      return new URLSearchParams(window.location.search);
    },
  });

  /* 2 Theme and navigation -------------------------------------------------- */
  function initTheme() {
    const root = doc.documentElement;
    const buttons = $$("[data-theme-toggle]");
    const label = () => {
      const dark = root.getAttribute("data-theme") === "dark";
      buttons.forEach((b) => b.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme"));
    };
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        store.set("asfawlab-theme", next);
        label();
      }),
    );
    label();
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;
    const close = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) close();
    });
    doc.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }

  /* A link to #id of a closed <details> should open it. */
  function openHashTarget() {
    const id = decodeURIComponent((window.location.hash || "").slice(1));
    if (!id) return;
    const target = doc.getElementById(id);
    if (target && target.tagName === "DETAILS") target.open = true;
  }
  App.openTarget = (id) => {
    const target = doc.getElementById(id);
    if (target && target.tagName === "DETAILS") target.open = true;
    return target;
  };

  /* 3 Copy and toast --------------------------------------------------------- */
  let toastEl;
  let toastTimer;
  function toast(message) {
    if (!toastEl) {
      toastEl = doc.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2400);
  }

  function copy(text, label) {
    const done = () => toast((label || "Text") + " copied");
    const byHand = () => {
      const ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      doc.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = doc.execCommand("copy");
      } catch (e) {
        ok = false;
      }
      ta.remove();
      if (ok) done();
      else toast("Could not copy. Select the text and copy it by hand.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, byHand);
    } else {
      byHand();
    }
  }
  App.toast = toast;
  App.copy = copy;

  function initCopy() {
    doc.addEventListener("click", (e) => {
      const button = e.target.closest("[data-copy]");
      if (button) copy(button.getAttribute("data-copy"), button.getAttribute("data-copy-label"));
      else if (e.target.closest("[data-print]")) window.print();
    });
  }

  /* Save text as a file. On an ordinary web page the browser downloads it.
     Inside a Claude artifact (data-host="artifact" on <html>) the page may not
     start downloads, so it asks the platform, which confirms with the viewer;
     where that is unavailable, App.canDownload() is false and pages hide the
     button. */
  const inArtifact = doc.documentElement.getAttribute("data-host") === "artifact";
  let saver = null;
  App.inArtifact = inArtifact;
  App.canDownload = () => !inArtifact || Boolean(saver);
  if (inArtifact && window.claude && typeof window.claude.use === "function") {
    window.claude.use("downloads").then(
      (ns) => {
        saver = ns || null;
        if (saver) App.emit("downloads");
      },
      () => {},
    );
  }
  App.download = function (filename, text, type) {
    if (inArtifact) {
      if (!saver) {
        toast("Saving files is not available here.");
        return Promise.resolve(false);
      }
      return saver.save({ filename, data: text }).then(
        () => true,
        (err) => {
          if (!err || err.code !== "declined") toast("The file could not be saved here.");
          return false;
        },
      );
    }
    const blob = new Blob([text], { type: (type || "text/plain") + ";charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = doc.createElement("a");
    a.href = url;
    a.download = filename;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return Promise.resolve(true);
  };

  /* 4 Tabs, filters, sorting ------------------------------------------------- */
  function initTabs(root) {
    $$('[role="tablist"]', root).forEach((list) => {
      const tabs = $$('[role="tab"]', list);
      if (!tabs.length) return;
      const select = (tab, focus) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = doc.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
        list.dispatchEvent(new CustomEvent("tabchange", { detail: { tab }, bubbles: true }));
      };
      tabs.forEach((t) => t.addEventListener("click", () => select(t)));
      list.addEventListener("keydown", (e) => {
        const i = tabs.indexOf(doc.activeElement);
        if (i < 0) return;
        let next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          select(tabs[next], true);
        }
      });
    });
  }

  /* Filter bars.
       <div data-filter-bar="alumni"> <button data-filter="all"> <button data-filter="phd"> …
       <li data-filter-item="alumni" data-tags="phd"> …
       <p data-filter-status="alumni">
     Add data-filter-toggle to the bar when pressing the active button should clear the filter. */
  function initFilters(root) {
    const hasTag = (item, tag) => (" " + (item.getAttribute("data-tags") || "") + " ").includes(" " + tag + " ");
    $$("[data-filter-bar]", root).forEach((bar) => {
      const name = bar.getAttribute("data-filter-bar");
      const buttons = $$("button[data-filter]", bar);
      const items = $$('[data-filter-item="' + name + '"]');
      const status = $('[data-filter-status="' + name + '"]');
      const noun = bar.getAttribute("data-filter-noun") || "items";
      const toggles = bar.hasAttribute("data-filter-toggle");

      buttons.forEach((b) => {
        const value = b.getAttribute("data-filter");
        const n = value === "all" ? items.length : items.filter((it) => hasTag(it, value)).length;
        const slot = $(".count, .el__n", b);
        if (slot) slot.textContent = n;
      });

      const apply = (value) => {
        let shown = 0;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === value)));
        items.forEach((it) => {
          const ok = value === "all" || hasTag(it, value);
          it.hidden = !ok;
          if (ok) shown += 1;
        });
        if (status) status.textContent = "Showing " + shown + " of " + items.length + " " + noun;
      };
      buttons.forEach((b) =>
        b.addEventListener("click", () => {
          const value = b.getAttribute("data-filter");
          const active = b.getAttribute("aria-pressed") === "true";
          apply(toggles && active ? "all" : value);
        }),
      );
      if (status) status.textContent = "Showing " + items.length + " of " + items.length + " " + noun;
    });
  }

  /* Sortable tables: <table data-sortable>, header buttons with class "sort",
     and a data-v number on each cell of a sortable column. */
  function initSort(root) {
    const value = (cell) => {
      const raw = cell ? cell.getAttribute("data-v") : null;
      if (raw === null || raw === "") return null;
      const n = parseFloat(raw);
      return Number.isNaN(n) ? null : n;
    };
    $$("table[data-sortable]", root).forEach((table) => {
      const body = table.tBodies[0];
      $$("th .sort", table).forEach((button) => {
        button.addEventListener("click", () => {
          const th = button.closest("th");
          const col = Array.from(th.parentNode.children).indexOf(th);
          const dir = th.getAttribute("aria-sort") === "descending" ? "ascending" : "descending";
          $$("th", table).forEach((h) => h.removeAttribute("aria-sort"));
          th.setAttribute("aria-sort", dir);
          $$("tr", body)
            .sort((a, b) => {
              const va = value(a.children[col]);
              const vb = value(b.children[col]);
              if (va === null && vb === null) return 0;
              if (va === null) return 1;
              if (vb === null) return -1;
              return dir === "ascending" ? va - vb : vb - va;
            })
            .forEach((row) => body.appendChild(row));
        });
      });
    });
  }

  /* 5 Publication formatting ------------------------------------------------- */
  const PI = (LAB.pi && LAB.pi.cite) || "";
  const pubs = LAB.publications || [];
  const PEER = ["article", "review", "conference"];

  /* "D. P. S. Thanaweera Achchige" -> { given: "D. P. S.", family: "Thanaweera Achchige" } */
  function splitName(name) {
    const parts = name.trim().split(/\s+/);
    const given = [];
    while (parts.length > 1 && /^\p{Lu}\.(-?\p{Lu}\.)*$/u.test(parts[0])) given.push(parts.shift());
    return { given: given.join(" "), family: parts.join(" ") };
  }
  const inverted = (name) => {
    const n = splitName(name);
    return n.given ? n.family + ", " + n.given : n.family;
  };

  const Pub = {
    all: pubs,
    isPeerReviewed: (p) => PEER.includes(p.kind),
    byId: (id) => pubs.find((p) => p.id === id),
    href: (p) => (p.doi ? "https://doi.org/" + p.doi : p.url || ""),
    container: (p) => p.journal || p.book || p.publisher || p.school || "",

    /* Authors with the PI in bold. Long lists are shortened around the PI. */
    authorsHtml(p, full) {
      const mark = (a) => (a === PI ? "<b>" + esc(a) + "</b>" : esc(a));
      const a = p.authors;
      const join = (list) => (list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]);
      if (full || a.length <= 8) return join(a.map(mark));
      const keep = new Set([0, 1, 2, a.length - 2, a.length - 1, a.indexOf(PI)]);
      const out = [];
      let gap = false;
      a.forEach((name, i) => {
        if (keep.has(i)) {
          out.push(mark(name));
          gap = false;
        } else if (!gap) {
          out.push("…");
          gap = true;
        }
      });
      return (
        out.join(", ").replace(/, …,/g, " …") +
        ' <button class="linkbtn xsmall" type="button" data-all-authors="' +
        esc(p.id) +
        '">all ' +
        a.length +
        " authors</button>"
      );
    },

    /* Where it appeared, as HTML. */
    venueHtml(p) {
      const j = (s) => '<span class="journal">' + esc(s) + "</span>";
      switch (p.kind) {
        case "chapter":
          return (
            "In " +
            j(p.book) +
            (p.series ? " (" + esc(p.series) + ")" : "") +
            (p.editors ? ", edited by " + esc(p.editors) : "") +
            ". " +
            esc(p.publisher) +
            ", pp. " +
            esc(p.pages) +
            " (" +
            p.year +
            ")"
          );
        case "conference":
          return (
            "In " + j(p.book) + ". " + esc(p.publisher) + ", " + esc(p.place) + ", pp. " + esc(p.pages) + " (" + p.year + ")"
          );
        case "patent":
          return esc(p.note) + " " + esc(p.number) + ", " + esc(p.status) + " (" + p.year + ")";
        case "dataset":
          return esc(p.publisher) + ". " + esc(p.note) + " (" + p.year + ")";
        case "thesis":
          return "Doctoral thesis, " + esc(p.school) + ". " + esc(p.series) + ". ISBN " + esc(p.isbn) + " (" + p.year + ")";
        default:
          return (
            j(p.journal) +
            (p.vol ? " <b>" + esc(p.vol) + "</b>" + (p.issue ? "(" + esc(p.issue) + ")" : "") : "") +
            ", " +
            esc(p.pages) +
            " (" +
            p.year +
            ")"
          );
      }
    },

    /* One line for compact lists and search results. */
    shortLine(p) {
      const n = p.authors.length;
      const who = n === 1 ? p.authors[0] : n === 2 ? p.authors.join(" and ") : p.authors[0] + " and " + (n - 1) + " others";
      const where = {
        patent: "patent application " + (p.number || ""),
        dataset: "open dataset, " + (p.publisher || ""),
        thesis: "doctoral thesis, " + (p.school || ""),
        chapter: "book chapter, " + (p.publisher || ""),
      }[p.kind];
      return { who, where: where || Pub.container(p), isJournal: !where };
    },

    /* --- citation exports --- */
    apa(p) {
      const names = p.authors.map(inverted);
      const who = names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + ", & " + names[names.length - 1];
      const title = strip(p.title);
      const link = Pub.href(p);
      let rest;
      switch (p.kind) {
        case "chapter":
          rest =
            title +
            ". In " +
            p.editors.replace(" and ", " & ") +
            " (Eds.), " +
            p.book +
            " (pp. " +
            p.pages +
            "). " +
            p.publisher +
            ".";
          break;
        case "conference":
          rest = title + ". In " + p.book + " (pp. " + p.pages + "). " + p.publisher + ".";
          break;
        case "patent":
          rest = title + " (" + p.note + " " + p.number + ", " + p.status + ").";
          break;
        case "dataset":
          rest = title + " [Data set]. " + p.publisher + ".";
          break;
        case "thesis":
          rest = title + " [Doctoral thesis, " + p.school + "].";
          break;
        default:
          rest =
            title + ". " + p.journal + (p.vol ? ", " + p.vol + (p.issue ? "(" + p.issue + ")" : "") : "") + ", " + p.pages + ".";
      }
      return who + " (" + p.year + "). " + rest + (link ? " " + link : "");
    },

    bibtex(p) {
      const type =
        { chapter: "incollection", conference: "inproceedings", thesis: "phdthesis", patent: "misc", dataset: "misc" }[p.kind] ||
        "article";
      const f = [
        ["author", p.authors.map(inverted).join(" and ")],
        ["title", strip(p.title)],
      ];
      if (p.journal) f.push(["journal", p.journal]);
      if (p.book) f.push(["booktitle", p.book]);
      if (p.series && p.kind !== "thesis") f.push(["series", p.series]);
      if (p.editors) f.push(["editor", p.editors]);
      if (p.school) f.push(["school", p.school]);
      if (p.kind === "patent") f.push(["howpublished", p.note + " " + p.number + ", " + p.status]);
      if (p.kind === "dataset") f.push(["howpublished", p.publisher + ". " + p.note]);
      if (p.publisher && p.kind !== "dataset") f.push(["publisher", p.publisher]);
      if (p.place) f.push(["address", p.place]);
      if (p.vol) f.push(["volume", p.vol]);
      if (p.issue) f.push(["number", p.issue]);
      if (p.pages) f.push(["pages", p.pages.replace("–", "--")]);
      f.push(["year", String(p.year)]);
      if (p.isbn) f.push(["isbn", p.isbn]);
      if (p.doi) f.push(["doi", p.doi]);
      else if (p.url) f.push(["url", p.url]);
      return "@" + type + "{" + p.id + ",\n" + f.map(([k, v]) => "  " + k + " = {" + v + "}").join(",\n") + "\n}";
    },

    ris(p) {
      const type = { chapter: "CHAP", conference: "CONF", thesis: "THES", patent: "PAT", dataset: "DATA" }[p.kind] || "JOUR";
      const lines = [["TY", type]];
      p.authors.forEach((a) => lines.push(["AU", inverted(a)]));
      lines.push(["TI", strip(p.title)]);
      if (p.journal) lines.push(["JO", p.journal]);
      if (p.book) lines.push(["T2", p.book]);
      if (p.publisher) lines.push(["PB", p.publisher]);
      if (p.school) lines.push(["PB", p.school]);
      if (p.vol) lines.push(["VL", p.vol]);
      if (p.issue) lines.push(["IS", p.issue]);
      if (p.pages) {
        const [sp, ep] = p.pages.split("–");
        lines.push(["SP", sp]);
        if (ep) lines.push(["EP", ep]);
      }
      if (p.number) lines.push(["M1", p.number]);
      lines.push(["PY", String(p.year)]);
      if (p.isbn) lines.push(["SN", p.isbn]);
      if (p.doi) lines.push(["DO", p.doi]);
      const link = Pub.href(p);
      if (link) lines.push(["UR", link]);
      lines.push(["ER", ""]);
      return lines.map(([k, v]) => k + "  - " + v).join("\n");
    },

    ionTags(p) {
      return (p.ions || [])
        .map((s) => '<span class="ion ion--' + s.toLowerCase() + '" title="' + esc(LAB.ions[s].name) + '">' + s + "</span>")
        .join("");
    },
  };
  App.Pub = Pub;

  /* 6 Reference lists -------------------------------------------------------- */
  function refItem(p) {
    const s = Pub.shortLine(p);
    const where = s.isJournal ? '<span class="journal">' + esc(s.where) + "</span>" : esc(s.where);
    return (
      '<li><span class="yr">' +
      p.year +
      "</span><div>" +
      '<p class="t"><a href="publications.html#pub-' +
      esc(p.id) +
      '">' +
      p.title +
      "</a></p>" +
      '<p class="m">' +
      esc(s.who) +
      ", " +
      where +
      "</p></div></li>"
    );
  }

  function renderRefs() {
    $$("[data-pubs-latest]").forEach((list) => {
      const n = parseInt(list.getAttribute("data-pubs-latest"), 10) || 4;
      list.innerHTML = pubs.slice(0, n).map(refItem).join("");
    });
    $$("[data-pubs-featured]").forEach((list) => {
      list.innerHTML = pubs
        .filter((p) => p.featured)
        .map(refItem)
        .join("");
    });
    $$("[data-pubs-line]").forEach((list) => {
      const line = list.getAttribute("data-pubs-line");
      const items = pubs.filter((p) => (p.lines || []).includes(line));
      list.innerHTML = items.map(refItem).join("");
      const count = $('[data-pubs-line-count="' + line + '"]');
      if (count) count.textContent = items.length;
    });
  }

  /* 7 Charts with table views ------------------------------------------------ */
  function niceMax(max, steps) {
    const raw = max / steps;
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw);
    return { step, max: Math.ceil(max / step) * step };
  }

  function initMetricsCharts() {
    const m = LAB.metrics;
    if (!m) return;
    const citations = m.citationsByYear.map(([year, value]) => ({ year, value }));
    const years = pubs.map((p) => p.year);
    const articles = [];
    for (let y = Math.min.apply(null, years); y <= Math.max.apply(null, years); y += 1) {
      articles.push({ year: y, value: pubs.filter((p) => p.year === y && Pub.isPeerReviewed(p)).length });
    }
    const nArticles = pubs.filter(Pub.isPeerReviewed).length;
    const sets = {
      citations: {
        data: citations,
        title: "Citations per year",
        unit: ["citation", "citations"],
        steps: 5,
        rest:
          "<b>" +
          fmt(m.citations) +
          "</b> citations in total, <b>" +
          fmt(m.citationsSince2021) +
          "</b> of them since 2021. " +
          esc(m.source) +
          ", " +
          esc(m.snapshot) +
          ".",
      },
      articles: {
        data: articles,
        title: "Peer-reviewed articles per year",
        unit: ["article", "articles"],
        steps: 3,
        rest: "<b>" + nArticles + "</b> peer-reviewed articles since " + articles[0].year + ".",
      },
    };

    $$("[data-metrics-chart]").forEach((fig) => {
      const mount = $("[data-chart]", fig);
      const readout = $("[data-readout]", fig);
      const tableMount = $("[data-chart-table]", fig);
      const title = $("[data-chart-title]", fig);
      const buttons = $$("[data-measure]", fig);

      const draw = (key) => {
        const set = sets[key];
        const scale = niceMax(
          Math.max.apply(
            null,
            set.data.map((d) => d.value),
          ),
          set.steps,
        );
        const peak = set.data.reduce((a, b) => (b.value >= a.value ? b : a));
        const last = set.data[set.data.length - 1];
        let total = 0;

        const ticks = [];
        for (let t = 0; t <= scale.max + 1e-9; t += scale.step) ticks.push(t);

        const cols = set.data
          .map((d) => {
            total += d.value;
            const label = d === peak || d === last ? '<span class="colchart__val">' + fmt(d.value) + "</span>" : "";
            return (
              '<button class="colchart__col" type="button" data-year="' +
              d.year +
              '" data-value="' +
              d.value +
              '" data-total="' +
              total +
              '" aria-label="' +
              d.year +
              ": " +
              plural(d.value, set.unit[0], set.unit[1]) +
              '">' +
              label +
              '<span class="colchart__bar" style="height:' +
              ((d.value / scale.max) * 100).toFixed(2) +
              '%"></span></button>'
            );
          })
          .join("");

        mount.innerHTML =
          '<div class="colchart">' +
          '<div class="colchart__y" aria-hidden="true">' +
          ticks.map((t) => '<span style="bottom:' + (t / scale.max) * 100 + '%">' + fmt(t) + "</span>").join("") +
          "</div>" +
          '<div class="colchart__plot">' +
          ticks
            .slice(1)
            .map(
              (t) =>
                '<span class="colchart__grid" style="bottom:' +
                (t / scale.max) * 100 +
                '%"><i aria-hidden="true">' +
                fmt(t) +
                "</i></span>",
            )
            .join("") +
          cols +
          "</div>" +
          '<div class="colchart__x" aria-hidden="true">' +
          set.data.map((d) => "<span>’" + String(d.year).slice(2) + "</span>").join("") +
          "</div></div>";

        if (title) title.textContent = set.title;
        if (readout) readout.innerHTML = set.rest;
        if (tableMount) {
          tableMount.innerHTML =
            '<table class="table"><thead><tr><th>Year</th><th class="num">' +
            esc(set.title) +
            "</th></tr></thead><tbody>" +
            set.data.map((d) => "<tr><td>" + d.year + '</td><td class="num">' + fmt(d.value) + "</td></tr>").join("") +
            "</tbody></table>";
        }
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-measure") === key)));

        const first = set.data[0].year;
        $$(".colchart__col", mount).forEach((col) => {
          const show = () => {
            const v = Number(col.getAttribute("data-value"));
            readout.innerHTML =
              "<b>" +
              col.getAttribute("data-year") +
              ":</b> " +
              plural(v, set.unit[0], set.unit[1]) +
              ". " +
              fmt(col.getAttribute("data-total")) +
              " from " +
              first +
              " to " +
              col.getAttribute("data-year") +
              ".";
          };
          const rest = () => {
            readout.innerHTML = set.rest;
          };
          col.addEventListener("pointerenter", show);
          col.addEventListener("focus", show);
          col.addEventListener("pointerleave", rest);
          col.addEventListener("blur", rest);
        });
      };

      buttons.forEach((b) => b.addEventListener("click", () => draw(b.getAttribute("data-measure"))));
      draw("citations");
    });
  }

  /* 8 Funded projects -------------------------------------------------------- */
  const ym = (s) => {
    const [y, mth] = s.split("-").map(Number);
    return y + (mth - 1) / 12;
  };

  function renderProjects() {
    const projects = LAB.projects || [];
    if (!projects.length) return;
    const now = new Date();
    const today = now.getFullYear() + now.getMonth() / 12 + now.getDate() / 365;
    const isPast = (p) => p.end && ym(p.end) + 1 / 12 < today;

    $$("[data-projects-timeline]").forEach((mount) => {
      const dated = projects.filter((p) => p.start).sort((a, b) => ym(a.start) - ym(b.start));
      const y0 = Math.floor(
        Math.min.apply(
          null,
          dated.map((p) => ym(p.start)),
        ),
      );
      const y1 = Math.ceil(
        Math.max.apply(
          null,
          dated.map((p) => (p.end ? ym(p.end) + 1 / 12 : today + 1)),
        ),
      );
      const n = y1 - y0;
      const pos = (v) => (((v - y0) / n) * 100).toFixed(2);
      const yearCells = [];
      for (let y = y0; y < y1; y += 1) yearCells.push("<span>" + (n > 8 ? "’" + String(y).slice(2) : y) + "</span>");
      const t = pos(Math.min(today, y1));

      mount.innerHTML =
        '<div class="gantt" style="--n:' +
        n +
        ";--t:" +
        t +
        '">' +
        '<div class="gantt__axis"><span></span><div class="gantt__years" aria-hidden="true">' +
        yearCells.join("") +
        "</div></div>" +
        dated
          .map((p) => {
            const a = pos(ym(p.start));
            const b = pos(p.end ? ym(p.end) + 1 / 12 : y1);
            const cls = "gantt__bar" + (isPast(p) ? " gantt__bar--past" : "") + (p.end ? "" : " gantt__bar--open");
            return (
              '<div class="gantt__row"><div class="gantt__name"><a href="#project-' +
              esc(p.id) +
              '">' +
              esc(p.name) +
              "</a><small>" +
              esc(p.period) +
              "</small></div>" +
              '<div class="gantt__track"><span class="' +
              cls +
              '" style="--a:' +
              a +
              ";--b:" +
              b +
              '" role="img" aria-label="' +
              esc(p.name + ": " + p.period) +
              '"></span><span class="gantt__today"></span></div></div>'
            );
          })
          .join("") +
        '<div class="gantt__axis" aria-hidden="true"><span></span><div class="gantt__today-label"><span>Today</span></div></div>' +
        "</div>";
    });

    $$("[data-projects-list]").forEach((mount) => {
      mount.innerHTML = projects
        .map((p) => {
          const rows = [
            ["Role", p.role],
            ["Funder", p.funder + (p.ref ? " (" + p.ref + ")" : "")],
            ["Period", p.period],
            ["Funding", p.amount],
            ["Partners", p.partners],
          ]
            .filter((r) => r[1])
            .map((r) => "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>")
            .join("");
          return (
            '<details class="more" id="project-' +
            esc(p.id) +
            '"><summary><span><b>' +
            esc(p.name) +
            ".</b> " +
            esc(p.title) +
            ' <span class="muted xsmall nowrap">' +
            (isPast(p) ? "Concluded" : p.start ? "Active" : "") +
            "</span></span></summary><div>" +
            "<p>" +
            esc(p.about) +
            "</p>" +
            '<dl class="kv">' +
            rows +
            "</dl>" +
            (p.url
              ? '<p style="margin-top:.8rem"><a href="' + esc(p.url) + '" target="_blank" rel="noopener">Project page</a></p>'
              : "") +
            "</div></details>"
          );
        })
        .join("");
    });

    $$("[data-projects-table]").forEach((mount) => {
      mount.innerHTML =
        '<table class="table table--wide table--stack"><thead><tr><th scope="col">Project</th><th scope="col">Role</th><th scope="col">Funder</th><th scope="col">Period</th><th scope="col">Funding</th></tr></thead><tbody>' +
        projects
          .map(
            (p) =>
              '<tr><th scope="row"><a href="research.html#project-' +
              esc(p.id) +
              '">' +
              esc(p.name) +
              "</a><small>" +
              esc(p.title) +
              "</small></th><td>" +
              esc(p.role) +
              "</td><td>" +
              esc(p.funder) +
              (p.ref ? "<small>" + esc(p.ref) + "</small>" : "") +
              "</td><td>" +
              esc(p.period) +
              "</td><td>" +
              esc(p.amount || "Not stated") +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table>";
    });
  }

  /* On narrow screens .table--stack shows each row as a block. Explicit roles
     keep the table readable to screen readers, and each cell gets its
     column name as a label. */
  function initStackTables(root) {
    $$("table.table--stack", root).forEach((table) => {
      if (table.hasAttribute("data-stacked")) return;
      table.setAttribute("data-stacked", "");
      table.setAttribute("role", "table");
      const heads = $$("thead th", table).map((th) => th.textContent.trim());
      $$("thead, tbody", table).forEach((g) => g.setAttribute("role", "rowgroup"));
      $$("tr", table).forEach((tr) => {
        tr.setAttribute("role", "row");
        Array.from(tr.children).forEach((cell, i) => {
          if (tr.parentNode.tagName === "THEAD") cell.setAttribute("role", "columnheader");
          else if (cell.tagName === "TH") cell.setAttribute("role", "rowheader");
          else {
            cell.setAttribute("role", "cell");
            if (heads[i]) cell.setAttribute("data-label", heads[i]);
          }
        });
      });
    });
  }

  /* 9 Hero ring -------------------------------------------------------------- */
  function initRing() {
    const ring = $("[data-ring]");
    if (!ring) return;
    const mark = (pos) => $$("[data-i]", ring).forEach((n) => n.classList.toggle("is-on", n.getAttribute("data-i") === pos));
    ring.addEventListener("tabchange", (e) => mark(e.detail.tab.getAttribute("data-pos")));
    mark("0");
    /* With a mouse, resting on a position is enough to select it. */
    let timer;
    $$(".ring__tab", ring).forEach((tab) => {
      tab.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (tab.getAttribute("aria-selected") !== "true") tab.click();
        }, 110);
      });
      tab.addEventListener("pointerleave", () => clearTimeout(timer));
    });
  }

  /* 10 Site search ----------------------------------------------------------- */
  function initSearch() {
    let dialog;
    let input;
    let list;
    let index;
    let options = [];
    let active = 0;
    const order = ["Pages", "People", "Projects", "Publications"];

    const build = () => {
      index = [];
      (LAB.pages || []).forEach((p) => index.push({ g: "Pages", t: p.t, s: "", u: p.u, h: (p.t + " " + p.k).toLowerCase() }));
      (LAB.people || []).forEach((p) =>
        index.push({ g: "People", t: p.name, s: p.role, u: p.url, h: (p.name + " " + p.role).toLowerCase() }),
      );
      (LAB.projects || []).forEach((p) =>
        index.push({
          g: "Projects",
          t: p.name + ": " + p.title,
          s: p.funder,
          u: "research.html#project-" + p.id,
          h: (p.name + " " + p.title + " " + p.funder).toLowerCase(),
        }),
      );
      pubs.forEach((p) => {
        const s = Pub.shortLine(p);
        index.push({
          g: "Publications",
          t: strip(p.title),
          s: s.who + ", " + s.where + ", " + p.year,
          u: "publications.html#pub-" + p.id,
          h: (
            strip(p.title) +
            " " +
            p.authors.join(" ") +
            " " +
            Pub.container(p) +
            " " +
            p.year +
            " " +
            (p.ions || []).join(" ")
          ).toLowerCase(),
        });
      });

      dialog = doc.createElement("dialog");
      dialog.className = "search";
      dialog.setAttribute("aria-label", "Search the site");
      dialog.innerHTML =
        '<div class="search__top"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-search"/></svg>' +
        '<input class="search__input" type="search" placeholder="Search pages, people, projects and publications" autocomplete="off" spellcheck="false" ' +
        'role="combobox" aria-expanded="true" aria-controls="search-list" aria-autocomplete="list">' +
        '<button class="tool" type="button" data-search-close aria-label="Close search"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-close"/></svg></button></div>' +
        '<ul class="search__list" id="search-list" role="listbox" aria-label="Results"></ul>' +
        '<p class="search__foot">Arrow keys to move, Enter to open, Esc to close.</p>';
      doc.body.appendChild(dialog);
      input = $(".search__input", dialog);
      list = $(".search__list", dialog);

      input.addEventListener("input", () => render(input.value));
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          setActive(active + (e.key === "ArrowDown" ? 1 : -1));
        } else if (e.key === "Enter" && options[active]) {
          e.preventDefault();
          go(options[active]);
        }
      });
      list.addEventListener("click", (e) => {
        const a = e.target.closest(".search__item");
        if (a) {
          e.preventDefault();
          go(a);
        }
      });
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog || e.target.closest("[data-search-close]")) dialog.close();
      });
    };

    const setActive = (i) => {
      if (!options.length) return;
      active = (i + options.length) % options.length;
      options.forEach((o, n) => o.setAttribute("aria-selected", String(n === active)));
      options[active].scrollIntoView({ block: "nearest" });
      input.setAttribute("aria-activedescendant", options[active].id);
    };

    const render = (query) => {
      const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
      let hits;
      if (!tokens.length) {
        hits = index.filter((x) => x.g === "Pages" && !x.u.includes("#"));
      } else {
        /* A word in the title counts more than one elsewhere. Groups stay
           together, and the group with the best match comes first. */
        const scored = index
          .filter((x) => tokens.every((t) => x.h.includes(t)))
          .map((x) => ({ x, score: tokens.reduce((s, t) => s + (x.t.toLowerCase().includes(t) ? 3 : 1), 0) }));
        const best = {};
        scored.forEach((r) => (best[r.x.g] = Math.max(best[r.x.g] || 0, r.score)));
        hits = scored
          .sort((a, b) => best[b.x.g] - best[a.x.g] || order.indexOf(a.x.g) - order.indexOf(b.x.g) || b.score - a.score)
          .slice(0, 16)
          .map((r) => r.x);
      }
      if (!hits.length) {
        list.innerHTML =
          '<li class="search__group">Nothing matches “' + esc(query) + "”. Try a material, a method, a name or a year.</li>";
        options = [];
        input.removeAttribute("aria-activedescendant");
        return;
      }
      let group = "";
      let n = 0;
      list.innerHTML = hits
        .map((h) => {
          const head = h.g !== group ? '<li class="search__group" role="presentation">' + h.g + "</li>" : "";
          group = h.g;
          n += 1;
          return (
            head +
            '<li role="presentation"><a class="search__item" id="search-opt-' +
            n +
            '" role="option" aria-selected="false" href="' +
            esc(siteUrl(h.u)) +
            '"><b>' +
            esc(h.t) +
            "</b>" +
            (h.s ? "<small>" + esc(h.s) + "</small>" : "") +
            "</a></li>"
          );
        })
        .join("");
      options = $$(".search__item", list);
      setActive(0);
    };

    const go = (option) => {
      dialog.close();
      App.navigate(option.getAttribute("href"));
    };

    const open = () => {
      if (!dialog) build();
      if (dialog.open) return;
      input.value = "";
      render("");
      if (dialog.showModal) dialog.showModal();
      else dialog.setAttribute("open", "");
      input.focus();
    };

    doc.addEventListener("click", (e) => {
      if (e.target.closest("[data-search-open]")) open();
    });
    doc.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        e.preventDefault();
        open();
      }
    });
  }

  /* Figures written into the text: <span data-fill="peer">32</span>. The numbers
     in the HTML are what shows without JavaScript; data.js has the last word. */
  function fillFigures() {
    const m = LAB.metrics || {};
    const peer = pubs.filter(Pub.isPeerReviewed);
    const years = peer.map((p) => p.year).filter(Boolean);
    const values = {
      works: pubs.length,
      peer: peer.length,
      featured: pubs.filter((p) => p.featured).length,
      peerSpan: years.length ? Math.min(...years) + " to " + Math.max(...years) : null,
      snapshot: m.snapshot,
      citations: m.citations,
      citationsSince2021: m.citationsSince2021,
      hIndex: m.hIndex,
      hIndexSince2021: m.hIndexSince2021,
      i10: m.i10,
      i10Since2021: m.i10Since2021,
    };
    $$("[data-fill]").forEach((el) => {
      const v = values[el.getAttribute("data-fill")];
      if (v !== null && v !== undefined && v !== "") el.textContent = typeof v === "number" ? fmt(v) : v;
    });
  }

  /* Start -------------------------------------------------------------------- */
  function init() {
    initTheme();
    initNav();
    initCopy();
    initTabs(doc);
    initFilters(doc);
    initSort(doc);
    renderRefs();
    initMetricsCharts();
    renderProjects();
    fillFigures();
    initStackTables(doc);
    initRing();
    initSearch();
    openHashTarget();
    window.addEventListener("hashchange", openHashTarget);
    isReady = true;
    App.emit("ready");
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init);
  else init();
})();
