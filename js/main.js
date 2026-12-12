/* ==========================================================
   JobTrack Assistant — home page interactions
   (shared navbar/toast/language live in site.js; accounts in auth.js)
   ========================================================== */
(function () {
  "use strict";

  const DATA = window.JOBTRACK_DATA;
  const I18n = window.I18n;
  const t = (k, v) => I18n.t(k, v);
  const { $, esc, toast, closeMenu, reduceMotion } = window.JT;
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const money = (n) =>
    "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const pct = (n) => Math.round(n * 100) + "%";
  const statusLabel = (s) => t("status." + s);
  const platformLabel = (p) => t("platform." + p);

  /* ---------------- Smooth scrolling & scroll-spy ---------------- */
  const navLinks = $$(".nav-link");

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", id);
  });

  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  function updateActiveLink() {
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = sections[0];
    sections.forEach((s) => { if (s.offsetTop <= probe) current = s; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1];
    navLinks.forEach((a) => {
      const on = a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateActiveLink, { passive: true });
  window.addEventListener("resize", updateActiveLink);
  updateActiveLink();

  /* ---------------- Reveal on scroll + counters ---------------- */
  function animateCount(el) {
    const end = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const fmt = (v) => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const start = performance.now();
    const dur = 1600;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  function animateBars(scope) {
    $$(".hbar-fill", scope).forEach((f) => { f.style.width = f.dataset.w + "%"; });
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        $$("[data-count]", entry.target).forEach(animateCount);
        if (entry.target.querySelector(".hbar-chart")) {
          entry.target.dataset.barsShown = "1";
          animateBars(entry.target);
        }
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => { el.classList.add("in-view"); el.dataset.barsShown = "1"; });
    $$("[data-count]").forEach(animateCount);
  }

  /* ---------------- Detail tabs ---------------- */
  const tabs = $$("#detailTabs .tab");
  function selectTab(tab) {
    tabs.forEach((tb) => {
      const on = tb === tab;
      tb.classList.toggle("active", on);
      tb.setAttribute("aria-selected", String(on));
      tb.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tb.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("active", on);
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); selectTab(next); next.focus(); }
    });
  });

  /* ---------------- Dashboard numbers ---------------- */
  const apps = DATA.applications;
  const totalApps = apps.length;
  const interviews = apps.filter((a) => a.interviewed).length;
  const offers = apps.filter((a) => a.status === "Offer").length;
  const spend = apps.reduce((s, a) => s + a.cost, 0);
  const responded = apps.filter((a) => a.status !== "Applied" && a.status !== "Ghosted").length;

  function renderKpis() {
    const kpis = [
      { label: t("kpi.apps"), value: totalApps, note: t("kpi.appsNote") },
      { label: t("kpi.response"), value: pct(responded / totalApps), note: t("kpi.responseNote", { n: responded }) },
      { label: t("kpi.interviews"), value: interviews, note: t("kpi.interviewsNote", { p: pct(interviews / totalApps) }) },
      { label: t("kpi.offers"), value: offers, note: "Greenhill Retail" },
      { label: t("kpi.spend"), value: money(spend), note: t("kpi.spendNote") },
      { label: t("kpi.cpi"), value: money(spend / interviews), note: t("kpi.cpiNote") }
    ];
    $("#kpiGrid").innerHTML = kpis
      .map((k) => `<div class="kpi"><small>${k.label}</small><b>${k.value}</b><span>${k.note}</span></div>`)
      .join("");
  }

  /* ---------------- Bar charts ---------------- */
  const tooltip = $("#chartTooltip");
  function showTip(html, x, y) {
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
  }
  function hideTip() { tooltip.hidden = true; }
  window.addEventListener("scroll", hideTip, { passive: true });

  function renderBars(container, rows, opts = {}) {
    const max = opts.max || Math.max(...rows.map((r) => r.value), 1);
    const shown = container.closest(".reveal") && container.closest(".reveal").dataset.barsShown;
    container.innerHTML = rows
      .map(
        (r, i) => `
        <div class="hbar-row" tabindex="0" data-i="${i}" aria-label="${esc(r.label)}: ${esc(r.display)}">
          <span class="hbar-label">${esc(r.label)}</span>
          <span class="hbar-track"><span class="hbar-fill" data-w="${(r.value / max) * 100}"${shown ? ` style="width:${(r.value / max) * 100}%"` : ""}></span></span>
          <span class="hbar-value">${r.display}</span>
        </div>`
      )
      .join("");

    $$(".hbar-row", container).forEach((row) => {
      const r = rows[row.dataset.i];
      const tip = () => {
        const box = row.querySelector(".hbar-track").getBoundingClientRect();
        showTip(r.tip, box.left + box.width / 2, box.top);
      };
      row.addEventListener("mouseenter", tip);
      row.addEventListener("focus", tip);
      row.addEventListener("mouseleave", hideTip);
      row.addEventListener("blur", hideTip);
    });
  }

  const platformChart = $("#platformChart");
  platformChart.classList.add("blue");

  function renderCharts() {
    const statusRows = DATA.statuses.map((s) => {
      const list = apps.filter((a) => a.status === s);
      return {
        label: statusLabel(s),
        value: list.length,
        display: String(list.length),
        tip: `<b>${esc(statusLabel(s))}: ${list.length}</b> (${pct(list.length / totalApps)})<br>${esc(list.map((a) => a.company).join(", ") || "—")}`
      };
    });
    renderBars($("#statusChart"), statusRows);

    const platforms = [...new Set(apps.map((a) => a.platform))];
    const platformRows = platforms
      .map((p) => {
        const sub = apps.filter((a) => a.platform === p);
        const iv = sub.filter((a) => a.interviewed).length;
        const cost = sub.reduce((s, a) => s + a.cost, 0);
        const rate = iv / sub.length;
        return {
          label: platformLabel(p),
          value: rate,
          display: pct(rate),
          tip: `<b>${esc(platformLabel(p))}</b><br>` + t("chart.tipPlatform", { iv, s: iv === 1 ? "" : "s", n: sub.length, cost: money(cost) })
        };
      })
      .sort((a, b) => b.value - a.value);
    renderBars(platformChart, platformRows, { max: 1 });
  }

  /* ---------------- Application table ---------------- */
  const tbody = $("#appTableBody");
  const emptyState = $("#emptyState");
  const tableFoot = $("#tableFoot");
  const searchInput = $("#tableSearch");
  const filterGroup = $("#statusFilters");
  const state = { status: "All", query: "", sortKey: "date", sortDir: "desc" };
  const pillClass = {
    Applied: "pill-applied", Screening: "pill-screen", Interview: "pill-interview",
    Offer: "pill-offer", Rejected: "pill-rejected", Ghosted: "pill-ghosted"
  };

  function renderChips() {
    filterGroup.innerHTML = ["All", ...DATA.statuses]
      .map((s) => {
        const count = s === "All" ? totalApps : apps.filter((a) => a.status === s).length;
        return `<button type="button" class="chip" data-status="${s}" aria-pressed="${s === state.status}">${esc(statusLabel(s))}<span class="count">${count}</span></button>`;
      })
      .join("");
  }

  filterGroup.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.status = chip.dataset.status;
    $$(".chip", filterGroup).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    renderTable();
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim().toLowerCase();
    renderTable();
  });

  $$(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      state.sortDir = state.sortKey === key && state.sortDir === "asc" ? "desc" : "asc";
      state.sortKey = key;
      renderTable();
    });
  });

  function renderTable() {
    const statusOrder = (s) => DATA.statuses.indexOf(s);
    const rows = apps.filter((a) => {
      const okStatus = state.status === "All" || a.status === state.status;
      // Search matches both the English and the translated labels
      const haystack = [a.company, a.role, a.platform, platformLabel(a.platform), a.status, statusLabel(a.status)].join(" ").toLowerCase();
      return okStatus && (!state.query || haystack.includes(state.query));
    });

    rows.sort((a, b) => {
      let va = a[state.sortKey], vb = b[state.sortKey];
      if (state.sortKey === "status") { va = statusOrder(va); vb = statusOrder(vb); }
      if (state.sortKey === "platform") { va = platformLabel(va); vb = platformLabel(vb); }
      const cmp = typeof va === "number" ? va - vb : String(va).localeCompare(String(vb), I18n.locale());
      return state.sortDir === "asc" ? cmp : -cmp;
    });

    tbody.innerHTML = rows
      .map(
        (a) => `<tr>
          <td>${esc(a.company)}</td>
          <td>${esc(a.role)}</td>
          <td class="num">${I18n.formatDate(a.date)}</td>
          <td>${esc(platformLabel(a.platform))}</td>
          <td class="num">${a.cost ? money(a.cost) : "—"}</td>
          <td><span class="pill ${pillClass[a.status]}">${esc(statusLabel(a.status))}</span></td>
        </tr>`
      )
      .join("");

    emptyState.hidden = rows.length > 0;
    tableFoot.textContent = t("table.foot", { n: rows.length, total: totalApps, sum: money(rows.reduce((s, a) => s + a.cost, 0)) });

    $$(".sort-btn").forEach((b) => {
      if (b.dataset.sort === state.sortKey) b.dataset.dir = state.sortDir;
      else delete b.dataset.dir;
      b.closest("th").setAttribute(
        "aria-sort",
        b.dataset.sort === state.sortKey ? (state.sortDir === "asc" ? "ascending" : "descending") : "none"
      );
    });
  }

  /* ---------------- Cost-effectiveness calculator ---------------- */
  const calcDefaults = {
    cApps: totalApps, cInterviews: interviews, cOffers: offers,
    cSpend: spend, cHours: DATA.hoursSpent, cRate: DATA.hourlyValue
  };
  const inputs = Object.keys(calcDefaults).map((id) => document.getElementById(id));
  const outputs = {
    cApps: (v) => v, cInterviews: (v) => v, cOffers: (v) => v,
    cSpend: (v) => money(v), cHours: (v) => t("calc.hoursUnit", { v }), cRate: (v) => money(v)
  };

  function paintRange(input) {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", p + "%");
  }

  function setVal(id, val) {
    const el = document.getElementById(id);
    el.value = val;
    document.getElementById("o" + id.slice(1)).textContent = outputs[id](val);
    paintRange(el);
  }

  function calculate() {
    const v = {};
    inputs.forEach((inp) => {
      v[inp.id] = parseFloat(inp.value);
      document.getElementById("o" + inp.id.slice(1)).textContent = outputs[inp.id](v[inp.id]);
      paintRange(inp);
    });

    // Interviews can't exceed applications; offers can't exceed interviews
    if (v.cInterviews > v.cApps) { v.cInterviews = v.cApps; setVal("cInterviews", v.cApps); }
    if (v.cOffers > v.cInterviews) { v.cOffers = v.cInterviews; setVal("cOffers", v.cInterviews); }

    const total = v.cSpend + v.cHours * v.cRate;
    const per = (n) => (n > 0 ? money(total / n) : "—");
    const rate = v.cApps ? v.cInterviews / v.cApps : 0;

    $("#rTotal").textContent = money(total);
    $("#rPerApp").textContent = per(v.cApps);
    $("#rPerInterview").textContent = per(v.cInterviews);
    $("#rPerOffer").textContent = per(v.cOffers);
    $("#rRate").textContent = pct(rate);

    // Efficiency score (0–100): rewards conversion, penalises high cost per interview
    const costPerInterview = v.cInterviews ? total / v.cInterviews : Infinity;
    const convScore = Math.min(rate / 0.3, 1) * 55;
    const offerScore = v.cInterviews ? Math.min(v.cOffers / v.cInterviews / 0.25, 1) * 20 : 0;
    const costScore = isFinite(costPerInterview) ? Math.max(0, 1 - costPerInterview / 300) * 25 : 0;
    const score = Math.round(convScore + offerScore + costScore);

    const noteKey = score >= 75 ? "calc.note1" : score >= 55 ? "calc.note2" : score >= 35 ? "calc.note3" : "calc.note4";
    $("#rScore").textContent = score + " / 100";
    $("#rNote").textContent = t(noteKey);
  }

  function resetCalc() {
    Object.entries(calcDefaults).forEach(([id, val]) => { document.getElementById(id).value = val; });
    calculate();
  }

  inputs.forEach((inp) => inp.addEventListener("input", calculate));
  $("#calcReset").addEventListener("click", () => { resetCalc(); toast(t("calc.toastReset")); });

  /* ---------------- Reviews carousel ---------------- */
  const track = $("#carouselTrack");
  const dotsWrap = $("#carouselDots");
  let slide = 0;
  let autoTimer = null;

  function renderReviews() {
    const th = I18n.lang === "th";
    track.innerHTML = DATA.reviews
      .map(
        (r, i) => `
        <figure class="card review-card" role="group" aria-roledescription="slide" aria-label="${esc(t("reviews.slide", { i: i + 1, n: DATA.reviews.length }))}">
          <span class="stars" role="img" aria-label="${esc(t("reviews.stars", { r: r.rating }))}">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
          <blockquote>“${esc(th && r.text_th ? r.text_th : r.text)}”</blockquote>
          <figcaption class="review-person">
            <span class="avatar" aria-hidden="true">${esc(window.Auth ? window.Auth.initials(r.name) : r.name[0])}</span>
            <span><b>${esc(r.name)}</b><small>${esc(th && r.meta_th ? r.meta_th : r.meta)}</small></span>
          </figcaption>
        </figure>`
      )
      .join("");
  }

  const perView = () => (window.innerWidth <= 640 ? 1 : window.innerWidth <= 980 ? 2 : 3);
  const pageCount = () => Math.max(1, DATA.reviews.length - perView() + 1);

  function buildDots() {
    dotsWrap.innerHTML = "";
    for (let i = 0; i < pageCount(); i++) {
      const d = document.createElement("button");
      d.type = "button";
      d.setAttribute("role", "tab");
      d.setAttribute("aria-label", t("reviews.goto", { i: i + 1 }));
      d.addEventListener("click", () => { goTo(i); restartAuto(); });
      dotsWrap.appendChild(d);
    }
  }

  function goTo(i) {
    const pages = pageCount();
    slide = (i + pages) % pages;
    const card = track.children[0];
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : 0;
    track.style.transform = `translateX(${-slide * step}px)`;
    $$("button", dotsWrap).forEach((d, idx) => d.setAttribute("aria-selected", String(idx === slide)));
  }

  function restartAuto() {
    clearInterval(autoTimer);
    if (!reduceMotion) autoTimer = setInterval(() => goTo(slide + 1), 6000);
  }

  $("#prevReview").addEventListener("click", () => { goTo(slide - 1); restartAuto(); });
  $("#nextReview").addEventListener("click", () => { goTo(slide + 1); restartAuto(); });
  const carousel = $("#reviewCarousel");
  carousel.addEventListener("mouseenter", () => clearInterval(autoTimer));
  carousel.addEventListener("mouseleave", restartAuto);
  carousel.addEventListener("focusin", () => clearInterval(autoTimer));

  let touchX = null;
  track.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { goTo(slide + (dx < 0 ? 1 : -1)); restartAuto(); }
    touchX = null;
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { buildDots(); goTo(Math.min(slide, pageCount() - 1)); }, 150);
  });

  /* ---------------- FAQ: one open at a time ---------------- */
  $$(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) $$(".faq-item").forEach((o) => { if (o !== item) o.open = false; });
    });
  });

  /* ---------------- Contact form ---------------- */
  const form = $("#contactForm");
  const rules = {
    name: (v) => (v.trim().length >= 2 ? null : "form.errName"),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : "form.errEmail"),
    message: (v) => (v.trim().length >= 10 ? null : "form.errMsg")
  };

  function validateField(input) {
    const key = rules[input.name] ? rules[input.name](input.value) : null;
    const field = input.closest(".field");
    field.classList.toggle("invalid", !!key);
    I18n.bind(field.querySelector(".error"), key);
    input.setAttribute("aria-invalid", String(!!key));
    return !key;
  }

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => { if (input.closest(".field").classList.contains("invalid")) validateField(input); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const results = fields.map(validateField);
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }
    const first = form.elements.name.value.trim().split(" ")[0];
    form.reset();
    prefillContact();
    toast(t("form.thanks", { name: first }));
  });

  // Signed-in users get their name and email filled in
  function prefillContact() {
    const user = window.Auth && window.Auth.current();
    if (!user) return;
    const p = window.Auth.getProfile(user.email);
    if (!form.elements.name.value) form.elements.name.value = p.fullName || user.name;
    if (!form.elements.email.value) form.elements.email.value = user.email;
  }
  document.addEventListener("jt:authchange", prefillContact);

  /* ---------------- Render + re-render on language change ---------------- */
  function renderAll() {
    renderKpis();
    renderCharts();
    renderChips();
    renderTable();
    calculate();
    renderReviews();
    buildDots();
    goTo(Math.min(slide, pageCount() - 1));
  }

  document.addEventListener("jt:langchange", () => {
    hideTip();
    renderAll();
  });

  resetCalc();
  renderAll();
  restartAuto();
  prefillContact();
})();
