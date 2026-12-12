/* ==========================================================
   JobTrack Assistant — shared page chrome
   Navbar, language switch, toast, back-to-top, footer year.
   Used by index.html and profile.html.
   ========================================================== */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const t = (k, v) => window.I18n.t(k, v);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );

  /* ---------- Navbar ---------- */
  const navbar = $("#navbar");
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");

  function setMenu(open) {
    if (!navMenu) return;
    navMenu.classList.toggle("open", open);
    navbar.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", t(open ? "nav.closeMenu" : "nav.openMenu"));
  }
  const closeMenu = () => setMenu(false);

  if (navToggle) {
    navToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
    // Close when a menu link is used (covers links to other pages too)
    navMenu.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) { closeMenu(); navToggle.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (navMenu.classList.contains("open") && !e.target.closest("#navMenu, #navToggle")) closeMenu();
    });
  }

  const backToTop = $("#backToTop");
  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 10);
    if (backToTop) backToTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backToTop) {
    backToTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );
  }

  /* ---------- Language switch ---------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lang]");
    if (!btn || btn.tagName !== "BUTTON") return;
    window.I18n.setLang(btn.dataset.lang);
  });
  document.addEventListener("jt:langchange", () => {
    if (navToggle) navToggle.setAttribute("aria-label", t(navMenu.classList.contains("open") ? "nav.closeMenu" : "nav.openMenu"));
  });

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg, type) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.toggle("toast-error", type === "error");
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3800);
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll(".js-year").forEach((el) => { el.textContent = new Date().getFullYear(); });

  window.JT = { $, esc, toast, closeMenu, reduceMotion };
})();
