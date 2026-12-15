/* ==========================================================================
   AsfawLab — publication archive
   Search, filters, ordering, citation formats and export for the list in
   data.js. Filters are mirrored in the address bar so a view can be shared:
   publications.html?ion=Na&theme=biomass
   ========================================================================== */
(function () {
  "use strict";
  const App = window.AsfawLab;
  const LAB = window.LAB;
  if (!App || !LAB) return;

  App.ready(function () {
    const list = document.getElementById("pub-list");
    if (!list) return;
    const { $, $$, esc, strip, fmt, plural, Pub } = App;
    const pubs = Pub.all;
    const PI = LAB.pi.cite;

    const el = {
      form: $("#pub-tools"),
      q: $("#pub-q"),
      theme: $("#pub-theme"),
      kind: $("#pub-kind"),
      year: $("#pub-year"),
      sort: $("#pub-sort"),
      ions: $$("#pub-ions [data-ion]"),
      coauthors: $("#pub-coauthors"),
      compact: $("#pub-compact"),
      count: $("#pub-count"),
      reset: $("#pub-reset"),
    };

    const DEFAULTS = { q: "", theme: "all", kind: "all", year: "all", ion: "all", sort: "new" };
    const state = Object.assign({ compact: false }, DEFAULTS);

    const KINDS = {
      all: () => true,
      peer: (p) => Pub.isPeerReviewed(p),
      reviews: (p) => p.kind === "review" || p.kind === "chapter",
      other: (p) => ["patent", "dataset", "thesis"].includes(p.kind),
    };

    /* What the search box looks through, per work. */
    const haystack = new Map(
      pubs.map((p) => [
        p.id,
        [
          strip(p.title),
          p.authors.join(" "),
          Pub.container(p),
          p.year,
          p.doi || "",
          strip(p.finding || ""),
          LAB.kinds[p.kind],
          (p.themes || []).map((t) => LAB.themes[t]).join(" "),
          (p.ions || []).map((i) => i + " " + LAB.ions[i].name).join(" "),
          p.number || "",
        ]
          .join(" ")
          .toLowerCase(),
      ]),
    );

    /* ---- fill the controls from the data ---- */
    Object.keys(LAB.themes).forEach((key) => {
      const n = pubs.filter((p) => p.themes.includes(key)).length;
      el.theme.insertAdjacentHTML("beforeend", '<option value="' + key + '">' + esc(LAB.themes[key]) + " (" + n + ")</option>");
    });
    Array.from(new Set(pubs.map((p) => p.year)))
      .sort((a, b) => b - a)
      .forEach((y) => {
        const n = pubs.filter((p) => p.year === y).length;
        el.year.insertAdjacentHTML("beforeend", '<option value="' + y + '">' + y + " (" + n + ")</option>");
      });
    $$("option", el.kind).forEach((o) => {
      if (o.value !== "all") o.textContent += " (" + pubs.filter(KINDS[o.value]).length + ")";
    });
    el.ions.forEach((b) => {
      const n = pubs.filter((p) => (p.ions || []).includes(b.getAttribute("data-ion"))).length;
      const slot = $(".el__n", b);
      if (slot) slot.textContent = n;
    });

    const tally = {};
    pubs.forEach((p) =>
      new Set(p.authors).forEach((a) => {
        if (a !== PI) tally[a] = (tally[a] || 0) + 1;
      }),
    );
    el.coauthors.innerHTML = Object.keys(tally)
      .sort((a, b) => tally[b] - tally[a] || a.localeCompare(b))
      .slice(0, 6)
      .map(
        (a) =>
          '<button type="button" data-author="' +
          esc(a) +
          '" aria-pressed="false">' +
          esc(a) +
          ' <span class="count">' +
          tally[a] +
          "</span></button>",
      )
      .join("");

    /* ---- filtering and ordering ---- */
    function filtered() {
      const tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const out = pubs.filter((p) => {
        if (state.theme !== "all" && !p.themes.includes(state.theme)) return false;
        if (state.year !== "all" && String(p.year) !== state.year) return false;
        if (state.ion !== "all" && !(p.ions || []).includes(state.ion)) return false;
        if (!(KINDS[state.kind] || KINDS.all)(p)) return false;
        const hay = haystack.get(p.id);
        return tokens.every((t) => hay.includes(t));
      });
      if (state.sort === "old") out.reverse();
      if (state.sort === "cited") {
        out.sort((a, b) => {
          if (a.cites === null && b.cites === null) return b.year - a.year;
          if (a.cites === null) return 1;
          if (b.cites === null) return -1;
          return b.cites - a.cites;
        });
      }
      return out;
    }

    /* Wrap search terms in <mark>, leaving any tags in the string alone. */
    function highlight(html) {
      const tokens = state.q.split(/\s+/).filter((t) => t.length > 1);
      if (!tokens.length) return html;
      const re = new RegExp("(" + tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
      return html
        .split(/(<[^>]+>)/)
        .map((part) => (part.startsWith("<") ? part : part.replace(re, "<mark>$1</mark>")))
        .join("");
    }

    function item(p) {
      const link = Pub.href(p);
      const title = link
        ? '<a class="plain" href="' + esc(link) + '" target="_blank" rel="noopener">' + highlight(p.title) + "</a>"
        : highlight(p.title);
      const side = [];
      const ions = Pub.ionTags(p);
      if (ions) side.push('<span class="pub__marks">' + ions + "</span>");
      if (p.kind !== "article") side.push("<span>" + esc(LAB.kinds[p.kind]) + "</span>");
      if (p.cover) side.push("<span>Journal front cover</span>");
      if (p.oa) side.push("<span>Open access</span>");
      if (p.cites !== null && p.cites !== undefined)
        side.push('<span class="pub__cites"><b>' + fmt(p.cites) + "</b> citations</span>");
      if (link)
        side.push('<a href="' + esc(link) + '" target="_blank" rel="noopener">' + (p.doi ? "DOI" : "DiVA record") + "</a>");
      side.push(
        '<button class="linkbtn" type="button" data-cite="' +
          esc(p.id) +
          '" aria-expanded="false" aria-controls="cite-' +
          esc(p.id) +
          '">Cite</button>',
      );

      return (
        '<li class="pub" id="pub-' +
        esc(p.id) +
        '"><div>' +
        '<h3 class="pub__title">' +
        title +
        "</h3>" +
        '<p class="pub__authors" data-authors="' +
        esc(p.id) +
        '">' +
        highlight(Pub.authorsHtml(p)) +
        "</p>" +
        '<p class="pub__venue">' +
        Pub.venueHtml(p) +
        "</p>" +
        (p.finding ? '<p class="pub__finding">' + highlight(p.finding) + "</p>" : "") +
        '</div><div class="pub__side">' +
        side.join("") +
        "</div>" +
        '<div class="pub__cite" id="cite-' +
        esc(p.id) +
        '" hidden></div></li>'
      );
    }

    function render() {
      const items = filtered();
      const isDefault = Object.keys(DEFAULTS).every((k) => state[k] === DEFAULTS[k]);
      el.count.textContent = isDefault ? pubs.length + " works" : items.length + " of " + pubs.length + " works";
      el.reset.hidden = isDefault;

      if (!items.length) {
        list.innerHTML =
          '<p class="empty">Nothing matches these filters. Try a material, a method, a co-author or a year, or ' +
          '<button class="linkbtn" type="button" data-reset>clear the filters</button>.</p>';
        return;
      }

      let html = "";
      if (state.sort === "cited") {
        const known = items.filter((p) => p.cites !== null).length;
        html =
          '<p class="small muted" style="margin:0 0 .8rem">Google Scholar counts, ' +
          esc(LAB.metrics.snapshot) +
          ". " +
          (known < items.length ? "Works without a recorded count come last." : "") +
          "</p>" +
          '<ul class="pubs">' +
          items.map(item).join("") +
          "</ul>";
      } else {
        const groups = new Map();
        items.forEach((p) => {
          if (!groups.has(p.year)) groups.set(p.year, []);
          groups.get(p.year).push(p);
        });
        groups.forEach((group, year) => {
          html +=
            '<h3 class="pubs-year">' +
            year +
            " <small>" +
            plural(group.length, "work", "works") +
            "</small></h3>" +
            '<ul class="pubs">' +
            group.map(item).join("") +
            "</ul>";
        });
      }
      list.innerHTML = html;
      list.classList.toggle("pubs--compact", state.compact);
    }

    /* ---- controls <-> state <-> address bar ---- */
    function syncControls() {
      el.q.value = state.q;
      el.theme.value = state.theme;
      el.kind.value = state.kind;
      el.year.value = state.year;
      el.sort.value = state.sort;
      el.compact.checked = state.compact;
      el.ions.forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-ion") === state.ion)));
      $$("[data-author]", el.coauthors).forEach((b) =>
        b.setAttribute("aria-pressed", String(b.getAttribute("data-author") === state.q)),
      );
    }

    function syncUrl() {
      if (document.body.hasAttribute("data-bundle")) return;
      const params = new URLSearchParams();
      Object.keys(DEFAULTS).forEach((k) => {
        if (state[k] !== DEFAULTS[k]) params.set(k === "kind" ? "type" : k, state[k]);
      });
      const qs = params.toString();
      try {
        history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : "") + window.location.hash);
      } catch (e) {
        /* file: pages may refuse; filters still work */
      }
    }

    function readParams(params) {
      if (!params) return;
      const pick = (key, allowed) => {
        const v = params.get(key);
        return v !== null && (!allowed || allowed.includes(v)) ? v : null;
      };
      const next = {
        q: pick("q"),
        theme: pick("theme", Object.keys(LAB.themes)),
        kind: pick("type", Object.keys(KINDS)),
        year: pick("year"),
        ion: pick("ion", Object.keys(LAB.ions)),
        sort: pick("sort", ["new", "old", "cited"]),
      };
      Object.keys(next).forEach((k) => {
        if (next[k] !== null) state[k] = next[k];
      });
    }

    function update() {
      syncControls();
      syncUrl();
      render();
    }

    function reset() {
      Object.assign(state, DEFAULTS);
      update();
    }

    let typing;
    el.q.addEventListener("input", () => {
      clearTimeout(typing);
      typing = setTimeout(() => {
        state.q = el.q.value.trim();
        update();
      }, 120);
    });
    [
      ["theme", el.theme],
      ["kind", el.kind],
      ["year", el.year],
      ["sort", el.sort],
    ].forEach(([key, control]) =>
      control.addEventListener("change", () => {
        state[key] = control.value;
        update();
      }),
    );
    el.ions.forEach((b) =>
      b.addEventListener("click", () => {
        const ion = b.getAttribute("data-ion");
        state.ion = state.ion === ion ? "all" : ion;
        update();
      }),
    );
    el.coauthors.addEventListener("click", (e) => {
      const b = e.target.closest("[data-author]");
      if (!b) return;
      const name = b.getAttribute("data-author");
      state.q = state.q === name ? "" : name;
      update();
    });
    el.compact.addEventListener("change", () => {
      state.compact = el.compact.checked;
      list.classList.toggle("pubs--compact", state.compact);
    });
    el.reset.addEventListener("click", reset);
    el.form.addEventListener("submit", (e) => e.preventDefault());

    /* In a Claude artifact these two buttons copy instead of saving a file. */
    $("#pub-export-bib").addEventListener("click", () => {
      const items = filtered();
      const text = items.map(Pub.bibtex).join("\n\n") + "\n";
      if (App.inArtifact) return App.copy(text, plural(items.length, "BibTeX entry", "BibTeX entries"));
      App.download("asfawlab-publications.bib", text, "application/x-bibtex");
      App.toast(plural(items.length, "entry", "entries") + " exported as BibTeX");
    });
    $("#pub-export-ris").addEventListener("click", () => {
      const items = filtered();
      const text = items.map(Pub.ris).join("\n\n") + "\n";
      if (App.inArtifact) return App.copy(text, plural(items.length, "RIS record", "RIS records"));
      App.download("asfawlab-publications.ris", text, "application/x-research-info-systems");
      App.toast(plural(items.length, "entry", "entries") + " exported as RIS");
    });

    /* ---- per-work actions: cite panel, full author list ---- */
    const FORMATS = { apa: ["APA", Pub.apa], bibtex: ["BibTeX", Pub.bibtex], ris: ["RIS", Pub.ris] };

    function fillCite(panel, p, format) {
      const text = FORMATS[format][1](p);
      panel.innerHTML =
        '<div class="seg" role="group" aria-label="Citation format">' +
        Object.keys(FORMATS)
          .map(
            (k) =>
              '<button type="button" data-fmt="' + k + '" aria-pressed="' + (k === format) + '">' + FORMATS[k][0] + "</button>",
          )
          .join("") +
        '</div><pre tabindex="0"' +
        (format === "apa" ? ' class="is-prose"' : "") +
        ">" +
        esc(text) +
        "</pre>" +
        '<button class="btn btn--sm" type="button" data-copy-cite>Copy citation</button>';
      panel.setAttribute("data-format", format);
    }

    list.addEventListener("click", (e) => {
      const t = e.target;
      const citeBtn = t.closest("[data-cite]");
      if (citeBtn) {
        const p = Pub.byId(citeBtn.getAttribute("data-cite"));
        const panel = document.getElementById("cite-" + p.id);
        const open = panel.hidden;
        if (open && !panel.innerHTML) fillCite(panel, p, "apa");
        panel.hidden = !open;
        citeBtn.setAttribute("aria-expanded", String(open));
        return;
      }
      const fmtBtn = t.closest("[data-fmt]");
      if (fmtBtn) {
        const panel = fmtBtn.closest(".pub__cite");
        fillCite(panel, Pub.byId(panel.id.replace("cite-", "")), fmtBtn.getAttribute("data-fmt"));
        $('[data-fmt="' + fmtBtn.getAttribute("data-fmt") + '"]', panel).focus();
        return;
      }
      if (t.closest("[data-copy-cite]")) {
        const panel = t.closest(".pub__cite");
        App.copy($("pre", panel).textContent, "Citation");
        return;
      }
      const allBtn = t.closest("[data-all-authors]");
      if (allBtn) {
        const p = Pub.byId(allBtn.getAttribute("data-all-authors"));
        allBtn.closest(".pub__authors").innerHTML = Pub.authorsHtml(p, true);
        return;
      }
      if (t.closest("[data-reset]")) reset();
    });

    /* ---- arriving at one work: publications.html#pub-<id> ---- */
    function focusPub(id) {
      if (!Pub.byId(id)) return;
      if (!document.getElementById("pub-" + id)) reset();
      const node = document.getElementById("pub-" + id);
      if (!node) return;
      $$(".pub.is-target", list).forEach((n) => n.classList.remove("is-target"));
      node.classList.add("is-target");
      node.scrollIntoView({ block: "center" });
    }
    const fromHash = (hash) => {
      const m = /^#?pub-(.+)$/.exec(hash || "");
      if (m) focusPub(m[1]);
    };

    readParams(App.params());
    update();
    fromHash(window.location.hash);
    window.addEventListener("hashchange", () => fromHash(window.location.hash));
    App.on("page", (to) => {
      if (to.page !== "publications") return;
      if (Array.from(to.params.keys()).length) {
        Object.assign(state, DEFAULTS);
        readParams(to.params);
        update();
      }
      fromHash(to.hash);
    });
  });
})();
