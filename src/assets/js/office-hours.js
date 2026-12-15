/* ==========================================================================
   AsfawLab — office hours

   1  Time in Uppsala        4  Meeting request form
   2  Clock and status       5  Email, calendar file
   3  Weekly windows         6  Start

   The windows come from LAB.officeHours in data.js.

   Sending: when the build gives the form a form-service address and access key
   (data-endpoint, data-key; see contact_form in src/site.json), the request is
   sent to Dr. Asfaw's inbox. Without them, inside a Claude artifact, or when
   sending fails, the form prepares an email for the visitor's own mail app.
   ========================================================================== */
(function () {
  "use strict";

  const App = window.AsfawLab;
  const LAB = window.LAB || {};
  const OH = LAB.officeHours;
  const doc = document;
  const form = doc.getElementById("oh-form");
  if (!App || !OH || !form) return;

  const { $, $$, esc } = App;
  const el = (id) => doc.getElementById(id);
  const TZ = OH.timeZone;
  const EMAIL = (LAB.pi && LAB.pi.email) || "";
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const tracks = OH.tracks || [];
  const weekly = tracks.filter((t) => t.weekday != null);
  const trackById = (id) => tracks.find((t) => t.id === id) || null;

  const pad = (n) => String(n).padStart(2, "0");
  const toMin = (hm) => {
    const [h, m] = hm.split(":").map(Number);
    return h * 60 + m;
  };
  const toHM = (min) => pad(Math.floor(min / 60)) + ":" + pad(min % 60);
  const iso = (y, m, d) => y + "-" + pad(m) + "-" + pad(d);
  const count = (n, one) => n + " " + one + (n === 1 ? "" : "s");

  /* 1 Time in Uppsala -------------------------------------------------------- */
  const formatters = {};
  /* The calendar date and clock time of an instant in a time zone.
     Leave timeZone out for the visitor's own zone. */
  function partsIn(date, timeZone) {
    const key = timeZone || "local";
    if (!formatters[key]) {
      formatters[key] = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    }
    const p = {};
    formatters[key].formatToParts(date).forEach((part) => {
      if (part.type !== "literal") p[part.type] = parseInt(part.value, 10);
    });
    p.weekday = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
    return p;
  }

  /* Minutes that a zone is ahead of UTC at an instant. */
  function offsetMinutes(date, timeZone) {
    const p = partsIn(date, timeZone);
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - date.getTime()) / 60000);
  }

  /* The instant at which clocks in a zone show the given date and time. */
  function zoned(y, m, d, hh, mm, timeZone) {
    const guess = Date.UTC(y, m - 1, d, hh, mm);
    let t = guess - offsetMinutes(new Date(guess), timeZone) * 60000;
    t = guess - offsetMinutes(new Date(t), timeZone) * 60000;
    return new Date(t);
  }

  const localZone = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (e) {
      return "";
    }
  })();
  /* Minutes that the visitor's clock is ahead of Uppsala (negative: behind). */
  const zoneGap = (date) => offsetMinutes(date) - offsetMinutes(date, TZ);

  const inBreak = (isoDate) => (OH.breaks || []).find((b) => isoDate >= b.from && isoDate <= b.to) || null;
  const dateText = (o, withYear) => DAYS[o.weekday] + " " + o.d + " " + MONTHS[o.m - 1] + (withYear ? " " + o.y : "");

  /* The next n Uppsala dates on which a weekly window runs. Today counts
     until the window has ended. */
  function occurrences(track, n, now) {
    const p = partsIn(now, TZ);
    const nowMin = p.hour * 60 + p.minute;
    const out = [];
    for (let i = 0; i < 180 && out.length < n; i += 1) {
      const day = new Date(Date.UTC(p.year, p.month - 1, p.day + i));
      if (day.getUTCDay() !== track.weekday) continue;
      if (i === 0 && nowMin >= toMin(track.end)) continue;
      const o = { y: day.getUTCFullYear(), m: day.getUTCMonth() + 1, d: day.getUTCDate(), weekday: track.weekday };
      o.iso = iso(o.y, o.m, o.d);
      if (!inBreak(o.iso)) out.push(o);
    }
    return out;
  }
  const startOf = (track, o) => zoned(o.y, o.m, o.d, ...track.start.split(":").map(Number), TZ);
  const endOf = (track, o) => zoned(o.y, o.m, o.d, ...track.end.split(":").map(Number), TZ);

  function inWords(ms) {
    const mins = Math.max(1, Math.round(ms / 60000));
    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;
    if (d > 0) return "in " + count(d, "day") + (h ? " " + count(h, "hour") : "");
    if (h > 0) return "in " + count(h, "hour") + (m ? " " + count(m, "minute") : "");
    return "in " + count(m, "minute");
  }

  /* 2 Clock and status ------------------------------------------------------- */
  const clock = { time: el("oh-time"), date: el("oh-date"), status: el("oh-status"), next: el("oh-next"), zone: el("oh-zone") };
  let zoneName;
  let lastMinute = -1;

  function renderClock(now) {
    const p = partsIn(now, TZ);
    if (!zoneName) {
      zoneName = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, timeZoneName: "short" });
    }
    const abbr = (zoneName.formatToParts(now).find((x) => x.type === "timeZoneName") || {}).value || "";
    const off = offsetMinutes(now, TZ);
    const utc = "UTC" + (off >= 0 ? "+" : "−") + Math.floor(Math.abs(off) / 60) + (off % 60 ? ":" + pad(Math.abs(off) % 60) : "");
    clock.time.textContent = pad(p.hour) + ":" + pad(p.minute);
    clock.date.textContent =
      dateText({ weekday: p.weekday, d: p.day, m: p.month, y: p.year }, true) +
      " in Uppsala. " +
      (/^[A-Z]{3,5}$/.test(abbr) ? abbr + ", " + utc : utc) +
      ".";
  }

  function renderStatus(now) {
    const p = partsIn(now, TZ);
    const nowMin = p.hour * 60 + p.minute;
    const pause = inBreak(iso(p.year, p.month, p.day));
    const open = pause ? null : weekly.find((t) => t.weekday === p.weekday && nowMin >= toMin(t.start) && nowMin < toMin(t.end));
    const working = p.weekday >= 1 && p.weekday <= 5 && nowMin >= toMin(OH.workday.start) && nowMin < toMin(OH.workday.end);

    clock.status.hidden = false;
    clock.status.classList.toggle("is-open", Boolean(open));
    if (open) clock.status.textContent = open.label + " is scheduled now, until " + open.end;
    else if (pause) clock.status.textContent = "The weekly windows are paused: " + pause.label;
    else
      clock.status.textContent = working ? "Within working hours at the Ångström Laboratory" : "Outside working hours in Uppsala";

    let best = null;
    weekly.forEach((t) => {
      const o = occurrences(t, 2, now).find((x) => startOf(t, x) > now);
      if (o && (!best || startOf(t, o) < startOf(best.t, best.o))) best = { t, o };
    });
    if (best) {
      clock.next.hidden = false;
      clock.next.innerHTML =
        "<b>Next window:</b> " +
        esc(dateText(best.o)) +
        ", " +
        best.t.start +
        "–" +
        best.t.end +
        ", " +
        inWords(startOf(best.t, best.o) - now) +
        ". " +
        esc(best.t.label) +
        ".";
    } else {
      clock.next.hidden = true;
    }

    const gap = zoneGap(now);
    if (gap !== 0 && localZone) {
      const size =
        Math.abs(gap) % 60
          ? Math.floor(Math.abs(gap) / 60) + " h " + (Math.abs(gap) % 60) + " min"
          : count(Math.abs(gap) / 60, "hour");
      clock.zone.hidden = false;
      clock.zone.textContent =
        "Your clock (" + localZone.replace(/_/g, " ") + ") is " + size + (gap > 0 ? " ahead of" : " behind") + " Uppsala.";
    }
  }

  /* 3 Weekly windows --------------------------------------------------------- */
  const WEEK_START = 8 * 60;
  const WEEK_END = 17 * 60;
  const weekEl = el("oh-week");
  const pct = (min) => (((min - WEEK_START) / (WEEK_END - WEEK_START)) * 100).toFixed(2);

  function renderWeek() {
    if (!weekEl) return;
    let html = '<div class="week" role="group" aria-label="Weekly windows in Uppsala time"><div class="week__head"></div>';
    for (let wd = 1; wd <= 5; wd += 1) {
      html +=
        '<div class="week__head" data-wd="' +
        wd +
        '"><span aria-hidden="true">' +
        DAYS[wd].slice(0, 3) +
        '</span><span class="sr-only">' +
        DAYS[wd] +
        "</span></div>";
    }
    html += '<div class="week__hours" aria-hidden="true">';
    for (let h = 9; h <= 16; h += 1) html += '<span style="top:' + pct(h * 60) + '%">' + pad(h) + ":00</span>";
    html += "</div>";
    for (let wd = 1; wd <= 5; wd += 1) {
      html += '<div class="week__day" data-wd="' + wd + '">';
      weekly
        .filter((t) => t.weekday === wd)
        .forEach((t) => {
          html +=
            '<button class="week__slot" type="button" data-track-pick="' +
            esc(t.id) +
            '" style="--a:' +
            pct(toMin(t.start)) +
            ";--b:" +
            pct(toMin(t.end)) +
            '">' +
            esc(t.short) +
            "<small>" +
            t.start +
            "–" +
            t.end +
            '</small><span class="sr-only">, ' +
            DAYS[wd] +
            "s. Request " +
            esc(t.label.charAt(0).toLowerCase() + t.label.slice(1)) +
            "</span></button>";
        });
      html += "</div>";
    }
    weekEl.innerHTML = html + "</div>";
  }

  function markNow(now) {
    if (!weekEl) return;
    const p = partsIn(now, TZ);
    const nowMin = p.hour * 60 + p.minute;
    $$("[data-wd]", weekEl).forEach((node) =>
      node.classList.toggle("is-today", Number(node.getAttribute("data-wd")) === p.weekday),
    );
    $$(".week__now", weekEl).forEach((node) => node.remove());
    const today = $('.week__day[data-wd="' + p.weekday + '"]', weekEl);
    if (today && nowMin >= WEEK_START && nowMin <= WEEK_END) {
      const line = doc.createElement("span");
      line.className = "week__now";
      line.style.setProperty("--t", pct(nowMin));
      today.appendChild(line);
    }
  }

  /* Track times in the visitor's own zone, worked out for the next date. */
  const whenOriginal = new Map();
  function renderTrackTimes(mode) {
    $$("[data-track-when]").forEach((node) => {
      if (!whenOriginal.has(node)) {
        const small = $("small", node);
        whenOriginal.set(node, { html: node.innerHTML, note: (small ? small.textContent : "").replace(/^Uppsala time/, "") });
      }
      const original = whenOriginal.get(node);
      const t = trackById(node.getAttribute("data-track-when"));
      const o = t && t.weekday != null ? occurrences(t, 1, new Date())[0] : null;
      if (mode !== "local" || !o) {
        node.innerHTML = original.html;
        return;
      }
      const a = partsIn(startOf(t, o));
      const b = partsIn(endOf(t, o));
      const note = original.note;
      node.innerHTML =
        DAYS[a.weekday] +
        "s, " +
        pad(a.hour) +
        ":" +
        pad(a.minute) +
        "–" +
        pad(b.hour) +
        ":" +
        pad(b.minute) +
        "<small>your time zone (" +
        esc(localZone.replace(/_/g, " ")) +
        ")" +
        esc(note) +
        "</small>";
    });
  }

  function initZoneSwitch() {
    const box = el("oh-zone-switch");
    if (!box || !localZone || zoneGap(new Date()) === 0) return;
    box.hidden = false;
    const buttons = $$("button[data-zone]", box);
    buttons.forEach((button) =>
      button.addEventListener("click", () => {
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        renderTrackTimes(button.getAttribute("data-zone"));
      }),
    );
  }

  /* 4 Meeting request form --------------------------------------------------- */
  const f = {
    name: el("oh-name"),
    email: el("oh-email"),
    role: el("oh-role"),
    topic: el("oh-topic"),
    org: el("oh-org"),
    message: el("oh-message"),
  };
  const when = {
    dateField: el("oh-date-field"),
    dateSelect: el("oh-date-select"),
    dateFree: el("oh-date-free"),
    dateHint: el("oh-date-hint"),
    dateErr: el("oh-date-err"),
    timeField: el("oh-time-field"),
    timeChoices: el("oh-time-choices"),
    timeFree: el("oh-time-free"),
    timeHint: el("oh-time-hint"),
    timeErr: el("oh-time-err"),
  };
  const out = {
    tip: el("oh-tip"),
    count: el("oh-count"),
    note: el("oh-draft"),
    submit: el("oh-submit"),
    result: el("oh-result"),
    head: el("oh-result-h"),
    lead: el("oh-result-p"),
    preview: el("oh-preview"),
    mailto: el("oh-mailto"),
    copy: el("oh-copy"),
    ics: el("oh-ics"),
    again: el("oh-again"),
  };
  /* A Claude artifact may not contact other sites, so it always prepares an email. */
  const SEND = { endpoint: form.getAttribute("data-endpoint") || "", key: form.getAttribute("data-key") || "" };
  const canSend = Boolean(SEND.endpoint && SEND.key) && !App.inArtifact && typeof fetch === "function";
  const checked = (name) => $('input[name="' + name + '"]:checked', form);
  const trackValue = () => (checked("track") ? checked("track").value : "");
  const DRAFT_KEY = "asfawlab-office-draft";
  let trackChosen = false;
  let submitted = false;
  let prepared = null;

  /* Keeps a half-written request while the visitor looks at another page.
     Session storage: it is gone when the tab closes. */
  const draft = {
    read() {
      try {
        return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      } catch (e) {
        return null;
      }
    },
    write(value) {
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    },
    clear() {
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch (e) {
        /* storage can be unavailable; the form works without it */
      }
    },
  };

  const values = () => ({
    name: f.name.value.trim(),
    email: f.email.value.trim(),
    role: f.role.value,
    topic: f.topic.value.trim(),
    org: f.org.value.trim(),
    message: f.message.value.trim(),
    track: trackValue(),
    mode: checked("mode") ? checked("mode").value : "",
  });

  const roleOptions = Array.from(f.role.options)
    .map((o) => o.value)
    .filter(Boolean);
  const courseTrack = trackById("course");
  const TIPS = [
    "Say which lecture, calculation or laboratory report your question is about." +
      (courseTrack
        ? " Drop-in advising is on " + DAYS[courseTrack.weekday] + "s, " + courseTrack.start + "–" + courseTrack.end + "."
        : ""),
    "Give your degree programme, the scope you want (15, 30 or 45 hp) and the semester you want to start. Attach your CV and transcript in your mail app.",
    "Name the call and its deadline, and attach a short CV with your publication list. Fellowship co-applications are welcome all year.",
    "Outline the material, method or measurement you have in mind, and propose two or three times that suit you.",
    "Give your home university, the dates of your stay and how the visit is funded.",
    "A sentence on who you are and what you need is enough.",
  ];
  const ROLE_TRACK = ["course", "thesis", "research", "research", "research", ""];

  function renderTip() {
    const i = roleOptions.indexOf(f.role.value);
    out.tip.textContent =
      i >= 0 && TIPS[i] ? TIPS[i] : "Choose what describes you, and this note will say what to include for a faster reply.";
  }

  /* What the visitor asked for: track, optional date, optional time. */
  function getWhen() {
    const t = trackById(trackValue());
    if (!t) return { track: null };
    const isWeekly = t.weekday != null;
    const date = isWeekly ? when.dateSelect.value : when.dateFree.value;
    const time = isWeekly ? (checked("slot") ? checked("slot").value : "") : when.timeFree.value;
    const w = { track: t, weekly: isWeekly, date, time, day: null, start: null, end: null };
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [y, m, d] = date.split("-").map(Number);
      w.day = { y, m, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
      if (/^\d{2}:\d{2}$/.test(time)) {
        const [hh, mm] = time.split(":").map(Number);
        w.start = zoned(y, m, d, hh, mm, TZ);
        w.end = new Date(w.start.getTime() + (t.slotMinutes || 30) * 60000);
      }
    }
    return w;
  }

  function whenLine(w) {
    if (!w.track) return "";
    const t = w.track;
    const at = w.time ? " at " + w.time + " Uppsala time" : "";
    if (w.day) {
      if (w.time || !w.weekly) return t.label + " on " + dateText(w.day, true) + at;
      return t.label + " on " + dateText(w.day, true) + ", any time between " + t.start + " and " + t.end + " Uppsala time";
    }
    if (w.weekly)
      return w.time
        ? t.label + ", a " + DAYS[t.weekday] + at
        : t.label + ", " + DAYS[t.weekday] + "s " + t.start + "–" + t.end + " Uppsala time";
    return w.time ? t.label + ", a weekday" + at : t.label + ", any weekday";
  }

  function renderTimeHint() {
    const w = getWhen();
    if (!w.track) return;
    let text = w.weekly
      ? count(w.track.slotMinutes, "minute") + " each, Uppsala time."
      : "Between " + OH.workday.start + " and 16:30, Uppsala time.";
    if (w.start && zoneGap(w.start) !== 0) {
      const local = partsIn(w.start);
      text = w.time + " in Uppsala is " + pad(local.hour) + ":" + pad(local.minute) + " on " + DAYS[local.weekday] + " for you.";
    }
    when.timeHint.textContent = text;
  }

  /* Date and time controls follow the chosen window. */
  function renderWhen() {
    const t = trackById(trackValue());
    when.dateErr.textContent = "";
    when.timeErr.textContent = "";
    when.dateField.hidden = !t;
    when.timeField.hidden = !t;
    if (!t) return;
    const isWeekly = t.weekday != null;
    when.dateSelect.hidden = !isWeekly;
    when.timeChoices.hidden = !isWeekly;
    when.dateFree.hidden = isWeekly;
    when.timeFree.hidden = isWeekly;
    const now = new Date();

    if (isWeekly) {
      const keepDate = when.dateSelect.value;
      const dates = occurrences(t, 6, now);
      when.dateSelect.innerHTML =
        '<option value="">Any ' +
        DAYS[t.weekday] +
        "</option>" +
        dates.map((o) => '<option value="' + o.iso + '">' + dateText(o, true) + "</option>").join("");
      if (dates.some((o) => o.iso === keepDate)) when.dateSelect.value = keepDate;

      const keepSlot = checked("slot") ? checked("slot").value : "";
      const slots = [];
      for (let m = toMin(t.start); m + t.slotMinutes <= toMin(t.end); m += t.slotMinutes) slots.push(toHM(m));
      const current = slots.includes(keepSlot) ? keepSlot : "";
      when.timeChoices.innerHTML =
        slots
          .map(
            (s) =>
              '<label class="choice"><input type="radio" name="slot" value="' +
              s +
              '"' +
              (s === current ? " checked" : "") +
              "><span>" +
              s +
              "</span></label>",
          )
          .join("") +
        '<label class="choice"><input type="radio" name="slot" value=""' +
        (current ? "" : " checked") +
        "><span>Any time</span></label>";
      when.dateHint.textContent = "Uppsala dates. A request is not a booking until it is confirmed.";
    } else {
      const p = partsIn(now, TZ);
      when.dateFree.min = iso(p.year, p.month, p.day);
      when.dateHint.textContent = "Monday to Friday, Uppsala date.";
    }
    renderTimeHint();
  }

  function setTrack(id, fill) {
    const input = $$('input[name="track"]', form).find((r) => r.value === id);
    const t = trackById(id);
    if (!input || !t) return;
    input.checked = true;
    trackChosen = true;
    if (fill) {
      if (!f.role.value && roleOptions.includes(t.role)) f.role.value = t.role;
      if (!f.topic.value.trim() && t.topic) f.topic.value = t.topic;
    }
    sync();
  }

  /* Validation: say what is missing, next to the field it belongs to. */
  const RULES = [
    [f.name, (v) => (v.trim() ? "" : "Enter your name.")],
    [
      f.email,
      (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter an email address, for example name@student.uu.se."),
    ],
    [f.role, (v) => (v ? "" : "Choose what describes you.")],
    [f.topic, (v) => (v.trim() ? "" : "Give your request a subject.")],
    [f.message, (v) => (v.trim().length >= 10 ? "" : "Write a sentence or two about what you need.")],
  ];

  function validate() {
    let first = null;
    RULES.forEach(([input, rule]) => {
      const message = rule(input.value);
      const slot = el(input.id + "-err");
      slot.textContent = message;
      if (message) {
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", slot.id);
        first = first || input;
      } else {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
      }
    });

    const w = getWhen();
    when.dateErr.textContent = "";
    when.timeErr.textContent = "";
    if (w.track && !w.weekly) {
      const p = partsIn(new Date(), TZ);
      if (w.day && w.date < iso(p.year, p.month, p.day)) when.dateErr.textContent = "Choose a date that has not passed.";
      else if (w.day && (w.day.weekday === 0 || w.day.weekday === 6))
        when.dateErr.textContent = "Choose a weekday. Meetings run Monday to Friday.";
      if (w.time && (toMin(w.time) < toMin(OH.workday.start) || toMin(w.time) > toMin(OH.workday.end) - 30)) {
        when.timeErr.textContent = "Choose a time between " + OH.workday.start + " and 16:30, Uppsala time.";
      }
      if (when.dateErr.textContent) first = first || when.dateFree;
      else if (when.timeErr.textContent) first = first || when.timeFree;
    }
    return first;
  }

  /* 5 Email, calendar file ---------------------------------------------------- */
  function compose() {
    const v = values();
    const w = getWhen();
    const lines = ["Dear Dr. Asfaw,", "", v.message, ""];
    const asked = whenLine(w);
    if (asked) lines.push("Requested window: " + asked);
    if (v.mode) lines.push("How to meet: " + v.mode);
    lines.push("About me: " + v.role);
    if (v.org) lines.push("Course, programme or organisation: " + v.org);
    lines.push("", "Best regards,", v.name, v.email);
    return { values: v, when: w, subject: "Meeting request: " + v.topic, body: lines.join("\n") };
  }

  const encoder = typeof TextEncoder === "function" ? new TextEncoder() : null;
  /* Calendar files wrap lines at 75 bytes; continuation lines start with a space. */
  function fold(line) {
    const rows = [];
    let row = "";
    let bytes = 0;
    for (const ch of line) {
      const n = encoder ? encoder.encode(ch).length : 1;
      if (bytes + n > 73) {
        rows.push(row);
        row = " ";
        bytes = 1;
      }
      row += ch;
      bytes += n;
    }
    rows.push(row);
    return rows.join("\r\n");
  }

  function calendarFile(mail) {
    const stamp = (d) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "");
    const text = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const place = /zoom/i.test(mail.values.mode)
      ? "Zoom. The link comes with the confirmation."
      : "Ångström Laboratory, Regementsvägen 10, 752 37 Uppsala, Sweden";
    const uid = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + "@asfawlab";
    return (
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//AsfawLab//Office hours//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:" + uid,
        "DTSTAMP:" + stamp(new Date()),
        "DTSTART:" + stamp(mail.when.start),
        "DTEND:" + stamp(mail.when.end),
        "SUMMARY:" + text("Requested, not yet confirmed: meeting with Dr. Asfaw"),
        "LOCATION:" + text(place),
        "DESCRIPTION:" +
          text(
            "Requested through the AsfawLab office hours page. This is not a booking until Dr. Asfaw confirms it by email.\n\nSubject: " +
              mail.values.topic,
          ),
        "STATUS:TENTATIVE",
        "TRANSP:TRANSPARENT",
        "END:VEVENT",
        "END:VCALENDAR",
      ]
        .map(fold)
        .join("\r\n") + "\r\n"
    );
  }

  /* The result panel: "prepared" (for the mail app), "sent" or "failed". */
  let resultState = "";
  function showResult(state, mail, reason) {
    prepared = mail;
    resultState = state;
    const sent = state === "sent";
    if (state === "prepared") {
      out.head.textContent = "Your email is ready";
      out.lead.textContent = "Open it in your mail app and press send there, or copy the text into webmail.";
    } else if (sent) {
      out.head.textContent = "Message sent";
      out.lead.textContent =
        "Dr. Asfaw usually replies within two to three working days, to " + mail.values.email + ". This is what was sent:";
    } else {
      out.head.textContent = "The message was not sent";
      out.lead.textContent =
        reason + ". Your text is still in the form: try again in a moment, or send it from your own mail app.";
    }
    out.preview.textContent = (sent ? "" : "To: " + EMAIL + "\n") + "Subject: " + mail.subject + "\n\n" + mail.body;
    out.mailto.hidden = sent;
    out.copy.hidden = sent;
    out.again.hidden = !sent;
    form.hidden = sent;
    out.mailto.href =
      "mailto:" +
      EMAIL +
      "?subject=" +
      encodeURIComponent(mail.subject) +
      "&body=" +
      encodeURIComponent(mail.body.replace(/\n/g, "\r\n"));
    out.ics.hidden = !(mail.when.start && !/email/i.test(mail.values.mode) && App.canDownload() && state !== "failed");
    out.result.hidden = false;
    out.note.textContent = "";
    out.result.focus({ preventScroll: true });
    out.result.scrollIntoView({ block: "nearest", behavior: "auto" });
  }

  function prepare() {
    showResult("prepared", compose());
  }

  /* Sends the request through the form service. The fields arrive in the
     email under these labels; the visitor's address becomes the reply-to. */
  let sending = false;
  function setBusy(busy) {
    sending = busy;
    out.submit.disabled = busy;
    out.submit.textContent = busy ? "Sending…" : "Send message";
    form.setAttribute("aria-busy", String(busy));
    out.note.textContent = busy ? "Sending your message…" : "";
  }

  async function send() {
    if (sending) return;
    const mail = compose();
    const v = mail.values;
    const trap = $('input[name="botcheck"]', form);
    if (trap && trap.checked) {
      showResult("sent", mail); /* a robot filled the hidden box: say nothing, send nothing */
      return;
    }
    const payload = {
      access_key: SEND.key,
      subject: mail.subject,
      from_name: "AsfawLab website",
      name: v.name,
      email: v.email,
      "I am": v.role,
      "Requested window": whenLine(mail.when) || "No preference",
      "How to meet": v.mode,
    };
    if (v.org) payload["Course, programme or organisation"] = v.org;
    payload.message = v.message;

    setBusy(true);
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : null;
    let reason = "";
    try {
      const res = await fetch(SEND.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined,
      });
      let data = null;
      try {
        data = await res.json();
      } catch (e) {
        data = null;
      }
      if (res.status === 429) reason = "Too many messages were sent from here just now";
      else if (!res.ok || !data || data.success === false) {
        const said = data && typeof data.message === "string" ? data.message.trim().replace(/[.!]+$/, "") : "";
        reason = said ? "The form service said: " + said : "The form service answered with an error (" + res.status + ")";
      }
    } catch (err) {
      reason =
        err && err.name === "AbortError" ? "The form service did not answer in time" : "The form service could not be reached";
    } finally {
      if (timer) clearTimeout(timer);
      setBusy(false);
    }
    if (reason) {
      showResult("failed", mail, reason);
    } else {
      draft.clear();
      showResult("sent", mail);
    }
  }

  /* 6 Start ------------------------------------------------------------------ */
  let saveTimer;
  function sync() {
    renderTip();
    renderWhen();
    out.count.textContent = f.message.value.length + " of " + f.message.maxLength;
  }

  function onChange(e) {
    const target = e.target;
    if (target.name === "track") {
      trackChosen = true;
      renderWhen();
    } else if (target === f.role) {
      renderTip();
      const guess = ROLE_TRACK[roleOptions.indexOf(f.role.value)];
      if (!trackChosen && guess) {
        const input = $$('input[name="track"]', form).find((r) => r.value === guess);
        if (input) input.checked = true;
        renderWhen();
      }
    } else if (target === f.message) {
      out.count.textContent = f.message.value.length + " of " + f.message.maxLength;
    } else if (target.name === "slot" || target === when.dateSelect || target === when.dateFree || target === when.timeFree) {
      renderTimeHint();
    }
    if (submitted) validate();
    if (!out.result.hidden && !sending) {
      out.result.hidden = true;
      prepared = null;
      out.note.textContent = canSend ? "" : "The form changed. Prepare the email again.";
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const v = values();
      if (v.name || v.email || v.topic || v.message || v.org) draft.write(v);
    }, 400);
  }

  function restore() {
    const v = draft.read();
    if (!v || typeof v !== "object") return;
    ["name", "email", "topic", "org", "message"].forEach((key) => {
      if (typeof v[key] === "string") f[key].value = v[key].slice(0, 1200);
    });
    if (roleOptions.includes(v.role)) f.role.value = v.role;
    $$('input[name="track"]', form).forEach((r) => {
      if (r.value === v.track) r.checked = true;
    });
    if (v.track) trackChosen = true;
    $$('input[name="mode"]', form).forEach((r) => {
      if (r.value === v.mode) r.checked = true;
    });
    out.note.textContent = "Draft restored from this tab.";
  }

  /* office-hours.html?track=thesis&topic=… comes from links on other pages. */
  function applyParams(params) {
    if (!params) return;
    const id = params.get("track");
    const topic = (params.get("topic") || "").slice(0, 140);
    if (topic) f.topic.value = topic;
    if (id && trackById(id)) setTrack(id, true);
    else if (topic) sync();
  }

  function start() {
    form.addEventListener("input", onChange);
    form.addEventListener("change", onChange);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
      const firstInvalid = validate();
      if (firstInvalid) {
        out.result.hidden = true;
        firstInvalid.focus();
        return;
      }
      if (canSend) send();
      else prepare();
    });

    if (canSend) {
      out.submit.textContent = "Send message";
      el("oh-request-intro").textContent =
        "Your message goes straight to Dr. Asfaw by email. Replies usually take two to three working days.";
      el("oh-attach-hint").textContent = "Files can't be attached here. Send your CV or transcript when Dr. Asfaw replies.";
      el("oh-privacy").hidden = false;
    }

    const clearForm = () => {
      form.reset();
      draft.clear();
      submitted = false;
      trackChosen = false;
      prepared = null;
      out.result.hidden = true;
      RULES.forEach(([input]) => {
        input.removeAttribute("aria-invalid");
        input.removeAttribute("aria-describedby");
        el(input.id + "-err").textContent = "";
      });
      form.hidden = false;
      sync();
    };
    el("oh-clear").addEventListener("click", () => {
      clearForm();
      out.note.textContent = "Form cleared.";
      f.name.focus();
    });
    out.again.addEventListener("click", () => {
      clearForm();
      f.name.focus();
    });

    out.copy.addEventListener("click", () => App.copy(out.preview.textContent, "Email text"));
    App.on("downloads", () => {
      if (prepared && !out.result.hidden && resultState !== "failed")
        out.ics.hidden = !(prepared.when.start && !/email/i.test(prepared.values.mode));
    });
    out.ics.addEventListener("click", () => {
      if (prepared && prepared.when.start) App.download("AsfawLab-meeting-request.ics", calendarFile(prepared), "text/calendar");
    });

    doc.addEventListener("click", (e) => {
      const button = e.target.closest("[data-track-pick]");
      if (!button) return;
      setTrack(button.getAttribute("data-track-pick"), true);
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el("request").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      (f.name.value.trim() ? f.message : f.name).focus({ preventScroll: true });
    });

    restore();
    sync();
    applyParams(App.params());
    App.on("page", (to) => {
      if (to && to.page === "office") applyParams(to.params);
    });

    /* Clock, status and week grid need Intl time zones; without them the
       page keeps its written schedule. */
    try {
      const tick = () => {
        const now = new Date();
        const minute = Math.floor(now.getTime() / 60000);
        if (minute === lastMinute) return;
        lastMinute = minute;
        renderClock(now);
        renderStatus(now);
        markNow(now);
      };
      renderWeek();
      tick();
      initZoneSwitch();
      window.setInterval(tick, 1000);
    } catch (err) {
      if (weekEl) weekEl.hidden = true;
    }
  }

  App.ready(start);
})();
