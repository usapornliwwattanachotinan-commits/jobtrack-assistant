/* ==========================================================
   JobTrack Assistant — demo authentication

   DEMO ONLY. There is no server. Accounts live in this browser:
   - localStorage "jt_users"            { email: { email, name, createdAt } }
   - local/sessionStorage "jt_session"  { email, at }
   - localStorage "jt_profile:<email>"  profile fields (see profile.js)
   Passwords are validated for format only and are NEVER stored,
   hashed, logged or sent anywhere. No national ID numbers are collected.
   ========================================================== */
(function () {
  "use strict";

  const { esc, toast } = window.JT;
  const I18n = window.I18n;
  const t = (k, v) => I18n.t(k, v);

  const USERS_KEY = "jt_users";
  const SESSION_KEY = "jt_session";
  const PROFILE_PREFIX = "jt_profile:";
  const FLASH_KEY = "jt_flash";

  /* ---------- Storage helpers ---------- */
  function read(key, area) {
    try { return JSON.parse((area || localStorage).getItem(key)); } catch (e) { return null; }
  }
  function write(key, value, area) {
    (area || localStorage).setItem(key, JSON.stringify(value));
  }
  function remove(key, area) {
    try { (area || localStorage).removeItem(key); } catch (e) { /* ignore */ }
  }

  /* ---------- Rules ---------- */
  const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
  const normEmail = (e) => String(e || "").trim().toLowerCase();
  const isKmitl = (e) => /@kmitl\.ac\.th$/.test(normEmail(e));
  function isUniversity(e) {
    const domain = normEmail(e).split("@")[1] || "";
    return /(^|\.)ac\.th$/.test(domain) ||        // Thai universities, incl. kmitl.ac.th
      /(^|\.)edu$/.test(domain) ||                // US-style .edu
      /\.edu\.[a-z]{2}$/.test(domain) ||          // .edu.au, .edu.sg …
      /\.ac\.[a-z]{2}$/.test(domain);             // .ac.uk, .ac.jp …
  }
  const passwordOk = (pw) => pw.length >= 8 && /[a-z]/i.test(pw) && /\d/.test(pw);

  /* ---------- Model ---------- */
  const users = () => read(USERS_KEY) || {};

  function current() {
    const s = read(SESSION_KEY, sessionStorage) || read(SESSION_KEY);
    if (!s || !s.email) return null;
    return users()[s.email] || null;
  }

  function startSession(email, remember) {
    remove(SESSION_KEY, sessionStorage);
    remove(SESSION_KEY);
    write(SESSION_KEY, { email, at: new Date().toISOString() }, remember ? localStorage : sessionStorage);
  }

  function emit() {
    renderAccount();
    document.dispatchEvent(new CustomEvent("jt:authchange", { detail: { user: current() } }));
  }

  function signUp({ name, email, remember }) {
    email = normEmail(email);
    const all = users();
    if (all[email]) throw new Error("auth.errExists");
    all[email] = { email, name: name.trim(), createdAt: new Date().toISOString() };
    write(USERS_KEY, all);
    write(PROFILE_PREFIX + email, {
      fullName: name.trim(),
      university: isKmitl(email) ? t("pf.kmitlName") : "",
      degree: "bachelor",
      experience: []
    });
    startSession(email, remember);
    emit();
    return all[email];
  }

  function signIn({ email, remember }) {
    email = normEmail(email);
    const user = users()[email];
    if (!user) throw new Error("auth.errNotFound");
    startSession(email, remember);
    emit();
    return user;
  }

  function signOut() {
    remove(SESSION_KEY, sessionStorage);
    remove(SESSION_KEY);
    emit();
  }

  const getProfile = (email) => read(PROFILE_PREFIX + normEmail(email)) || {};

  function saveProfile(email, profile) {
    email = normEmail(email);
    write(PROFILE_PREFIX + email, profile);            // may throw QuotaExceededError
    const all = users();
    if (all[email] && profile.fullName) {
      all[email].name = profile.fullName;
      write(USERS_KEY, all);
    }
    emit();
  }

  function deleteAccount(email) {
    email = normEmail(email);
    const all = users();
    delete all[email];
    write(USERS_KEY, all);
    remove(PROFILE_PREFIX + email);
    remove(SESSION_KEY, sessionStorage);
    remove(SESSION_KEY);
    emit();
  }

  function initials(name, email) {
    const words = String(name || "").trim().split(/\s+/).filter(Boolean);
    const s = words.length ? words.slice(0, 2).map((w) => Array.from(w)[0]).join("") : (email || "?")[0];
    return s.toUpperCase();
  }

  function avatarHTML(user, cls) {
    const p = user ? getProfile(user.email) : {};
    const name = p.fullName || (user && user.name) || "";
    const inner = p.photo
      ? `<img src="${esc(p.photo)}" alt="" />`
      : esc(initials(name, user && user.email));
    return `<span class="avatar ${cls || ""}" aria-hidden="true">${inner}</span>`;
  }

  function flash(msg) { try { sessionStorage.setItem(FLASH_KEY, msg); } catch (e) { /* ignore */ } }

  /* ==========================================================
     Account area in the navbar
     ========================================================== */
  const slot = document.getElementById("accountSlot");
  const profileHref = "profile.html";

  function renderAccount() {
    const user = current();
    document.querySelectorAll("[data-auth-hide]").forEach((el) => { el.hidden = !!user; });
    document.querySelectorAll("[data-auth-show]").forEach((el) => { el.hidden = !user; });
    if (!slot) return;

    if (!user) {
      slot.innerHTML = `<button type="button" class="btn btn-ghost btn-sm account-signin" data-auth-open="signin">${t("auth.signin")}</button>`;
      return;
    }
    const p = getProfile(user.email);
    const name = p.fullName || user.name;
    const first = name.split(/\s+/)[0];
    slot.innerHTML = `
      <div class="account">
        <button type="button" class="account-btn" id="accountBtn" aria-haspopup="true" aria-expanded="false"
                aria-controls="accountMenu" aria-label="${esc(t("auth.accountMenu"))}">
          ${avatarHTML(user, "avatar-sm")}
          <span class="account-name">${esc(first)}</span>
          <span class="chev-sm" aria-hidden="true"></span>
        </button>
        <div class="account-menu" id="accountMenu" hidden>
          <div class="account-head">
            ${avatarHTML(user, "avatar-md")}
            <div><b>${esc(name)}</b><small>${esc(user.email)}</small></div>
          </div>
          ${isKmitl(user.email) ? `<span class="badge badge-kmitl">${esc(t("pf.kmitl"))}</span>` : ""}
          <a href="${profileHref}" class="menu-item">👤 <span>${esc(t("auth.myProfile"))}</span></a>
          <button type="button" class="menu-item" data-signout>↩ <span>${esc(t("auth.signout"))}</span></button>
        </div>
      </div>`;
  }

  function setAccountMenu(open) {
    const btn = document.getElementById("accountBtn");
    const menu = document.getElementById("accountMenu");
    if (!btn || !menu) return;
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) { const first = menu.querySelector(".menu-item"); if (first) first.focus(); }
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("#accountBtn")) {
      const menu = document.getElementById("accountMenu");
      setAccountMenu(menu.hidden);
      return;
    }
    if (!e.target.closest("#accountMenu")) setAccountMenu(false);

    if (e.target.closest("[data-signout]")) {
      e.preventDefault();
      signOut();
      toast(t("auth.toastSignout"));
    }
  });
  document.addEventListener("keydown", (e) => {
    const menu = document.getElementById("accountMenu");
    if (e.key === "Escape" && menu && !menu.hidden) {
      setAccountMenu(false);
      document.getElementById("accountBtn").focus();
    }
  });

  /* ==========================================================
     Sign in / Sign up dialog
     ========================================================== */
  const pwField = (id, name, auto, hintKey, hintText) => `
    <div class="field">
      <label for="${id}" data-i18n="${name === "confirm" ? "auth.confirm" : "auth.password"}">${name === "confirm" ? "Confirm password" : "Password"}</label>
      <div class="pw-wrap">
        <input id="${id}" name="${name}" type="password" autocomplete="${auto}" required minlength="8" />
        <button type="button" class="pw-toggle" data-pw-toggle aria-label="Show password" data-i18n-attr="aria-label:auth.showPw"><span data-i18n="auth.show">Show</span></button>
      </div>
      ${hintKey ? `<small class="hint" data-i18n="${hintKey}">${hintText}</small>` : ""}
      <small class="error" aria-live="polite"></small>
    </div>`;

  const modalHTML = `
  <div class="modal" id="authModal" hidden>
    <div class="modal-backdrop" data-auth-close></div>
    <div class="modal-dialog card" role="dialog" aria-modal="true" aria-labelledby="signinTitle">
      <button type="button" class="modal-close" data-auth-close aria-label="Close" data-i18n-attr="aria-label:auth.close">×</button>

      <div class="auth-tabs" role="tablist" aria-label="Sign in or sign up" data-i18n-attr="aria-label:auth.dialog">
        <button type="button" role="tab" id="tabSignin" aria-controls="signinForm" data-auth-tab="signin" data-i18n="auth.signin">Sign in</button>
        <button type="button" role="tab" id="tabSignup" aria-controls="signupForm" data-auth-tab="signup" data-i18n="auth.signup">Sign up</button>
      </div>

      <form class="auth-form" id="signinForm" role="tabpanel" aria-labelledby="tabSignin" novalidate>
        <h2 id="signinTitle" data-i18n="auth.signinTitle">Welcome back</h2>
        <p class="auth-lead" data-i18n="auth.signinLead">Sign in with your university email.</p>
        <div class="field">
          <label for="siEmail" data-i18n="auth.email">University email</label>
          <input id="siEmail" name="email" type="email" inputmode="email" autocomplete="username" placeholder="65010001@kmitl.ac.th" required />
          <small class="error" aria-live="polite"></small>
        </div>
        ${pwField("siPassword", "password", "current-password")}
        <label class="check"><input type="checkbox" name="remember" checked /> <span data-i18n="auth.remember">Keep me signed in</span></label>
        <button class="btn btn-primary btn-block" type="submit" data-i18n="auth.submitSignin">Sign in</button>
        <p class="auth-switch"><span data-i18n="auth.noAccount">Don't have an account?</span>
          <button type="button" class="link-btn" data-auth-tab="signup" data-i18n="auth.toSignup">Sign up</button></p>
      </form>

      <form class="auth-form" id="signupForm" role="tabpanel" aria-labelledby="tabSignup" novalidate hidden>
        <h2 id="signupTitle" data-i18n="auth.signupTitle">Create your account</h2>
        <p class="auth-lead" data-i18n="auth.signupLead">Free for students. Use your university email (e.g. @kmitl.ac.th).</p>
        <div class="field">
          <label for="suName" data-i18n="auth.fullName">Full name</label>
          <input id="suName" name="name" type="text" autocomplete="name" placeholder="e.g. Somchai Jaidee" data-i18n-attr="placeholder:auth.fullNamePh" required maxlength="80" />
          <small class="error" aria-live="polite"></small>
        </div>
        <div class="field">
          <label for="suEmail" data-i18n="auth.email">University email</label>
          <input id="suEmail" name="email" type="email" inputmode="email" autocomplete="email" placeholder="65010001@kmitl.ac.th" required />
          <small class="hint hint-good" id="suEmailHint" aria-live="polite"></small>
          <small class="error" aria-live="polite"></small>
        </div>
        ${pwField("suPassword", "password", "new-password", "auth.pwHint", "At least 8 characters, with a letter and a number.")}
        ${pwField("suConfirm", "confirm", "new-password")}
        <div class="field">
          <label class="check"><input type="checkbox" name="agree" /> <span data-i18n="auth.agree">I understand this is a demo and my data stays in this browser.</span></label>
          <small class="error" aria-live="polite"></small>
        </div>
        <button class="btn btn-primary btn-block" type="submit" data-i18n="auth.submitSignup">Create account</button>
        <p class="auth-switch"><span data-i18n="auth.haveAccount">Already have an account?</span>
          <button type="button" class="link-btn" data-auth-tab="signin" data-i18n="auth.toSignin">Sign in</button></p>
      </form>

      <p class="demo-note">🔒 <span data-i18n="auth.demoNote">Demo mode: accounts are saved only in this browser. Passwords are checked for format but never stored or sent anywhere.</span></p>
    </div>
  </div>`;

  document.body.insertAdjacentHTML("beforeend", modalHTML);
  const modal = document.getElementById("authModal");
  const dialog = modal.querySelector(".modal-dialog");
  const signinForm = document.getElementById("signinForm");
  const signupForm = document.getElementById("signupForm");
  I18n.apply(modal);

  let lastFocus = null;

  function setError(input, key) {
    const field = input.closest(".field");
    const err = field.querySelector(".error");
    field.classList.toggle("invalid", !!key);
    input.setAttribute("aria-invalid", String(!!key));
    I18n.bind(err, key || null);
  }

  function clearErrors(form) {
    form.querySelectorAll(".field").forEach((f) => {
      f.classList.remove("invalid");
      const err = f.querySelector(".error");
      if (err) I18n.bind(err, null);
    });
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
  }

  function clearPasswords() {
    modal.querySelectorAll('input[type="password"], input[data-was-password]').forEach((i) => {
      i.value = "";
      i.type = "password";
    });
    modal.querySelectorAll("[data-pw-toggle]").forEach(resetPwToggle);
  }

  function showTab(tab) {
    const signin = tab !== "signup";
    signinForm.hidden = !signin;
    signupForm.hidden = signin;
    document.getElementById("tabSignin").setAttribute("aria-selected", String(signin));
    document.getElementById("tabSignup").setAttribute("aria-selected", String(!signin));
    dialog.setAttribute("aria-labelledby", signin ? "signinTitle" : "signupTitle");
    const first = (signin ? signinForm : signupForm).querySelector("input");
    if (!modal.hidden) setTimeout(() => first.focus(), 30);
  }

  function openModal(tab) {
    window.JT.closeMenu();
    lastFocus = document.activeElement;
    clearErrors(signinForm);
    clearErrors(signupForm);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.classList.add("open"));
    showTab(tab);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    clearPasswords();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-auth-open]");
    if (opener) { e.preventDefault(); openModal(opener.dataset.authOpen); return; }
    const tabBtn = e.target.closest("[data-auth-tab]");
    if (tabBtn && modal.contains(tabBtn)) { showTab(tabBtn.dataset.authTab); return; }
    if (e.target.closest("[data-auth-close]")) closeModal();
  });

  // Keyboard: Escape closes; Tab stays inside the dialog; arrows switch tabs
  modal.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal(); return; }
    if (e.target.matches('[role="tab"]') && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      const next = e.target.id === "tabSignin" ? "signup" : "signin";
      showTab(next);
      document.getElementById(next === "signin" ? "tabSignin" : "tabSignup").focus();
      return;
    }
    if (e.key !== "Tab") return;
    const focusables = Array.from(dialog.querySelectorAll("button, input, a[href]"))
      .filter((el) => !el.disabled && el.offsetParent !== null);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Show / hide password
  function resetPwToggle(btn) {
    btn.setAttribute("data-i18n-attr", "aria-label:auth.showPw");
    btn.setAttribute("aria-label", t("auth.showPw"));
    I18n.bind(btn.querySelector("span"), "auth.show");
  }
  modal.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pw-toggle]");
    if (!btn) return;
    const input = btn.parentElement.querySelector("input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    input.setAttribute("data-was-password", "");
    btn.setAttribute("data-i18n-attr", "aria-label:" + (show ? "auth.hidePw" : "auth.showPw"));
    btn.setAttribute("aria-label", t(show ? "auth.hidePw" : "auth.showPw"));
    I18n.bind(btn.querySelector("span"), show ? "auth.hide" : "auth.show");
  });

  // Live "university email" hint on sign up
  const suEmail = document.getElementById("suEmail");
  const suHint = document.getElementById("suEmailHint");
  function updateEmailHint() {
    const v = suEmail.value;
    if (EMAIL_RE.test(normEmail(v)) && isUniversity(v)) I18n.bind(suHint, isKmitl(v) ? "auth.kmitlHint" : "auth.uniHint");
    else I18n.bind(suHint, null);
  }
  suEmail.addEventListener("input", updateEmailHint);

  /* ---------- Validation ---------- */
  function checkEmail(input) {
    const v = normEmail(input.value);
    if (!EMAIL_RE.test(v)) return "auth.errEmailFormat";
    if (!isUniversity(v)) return "auth.errUniversity";
    return null;
  }

  function validateSignin() {
    const f = signinForm.elements;
    const checks = [
      [f.email, checkEmail(f.email)],
      [f.password, f.password.value.length >= 8 ? null : "auth.errPwRequired"]
    ];
    checks.forEach(([input, key]) => setError(input, key));
    return checks.find(([, key]) => key);
  }

  function validateSignup() {
    const f = signupForm.elements;
    const checks = [
      [f.name, f.name.value.trim().length >= 2 ? null : "auth.errName"],
      [f.email, checkEmail(f.email)],
      [f.password, passwordOk(f.password.value) ? null : "auth.errPassword"],
      [f.confirm, f.confirm.value && f.confirm.value === f.password.value ? null : "auth.errConfirm"],
      [f.agree, f.agree.checked ? null : "auth.errAgree"]
    ];
    checks.forEach(([input, key]) => setError(input, key));
    return checks.find(([, key]) => key);
  }

  // Re-validate a field as the user fixes it
  [signinForm, signupForm].forEach((form) => {
    form.addEventListener("input", (e) => {
      if (!e.target.closest(".field.invalid")) return;
      (form === signinForm ? validateSignin : validateSignup)();
    });
    form.addEventListener("change", (e) => {
      if (e.target.type === "checkbox" && e.target.closest(".field.invalid")) validateSignup();
    });
  });

  signinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = validateSignin();
    if (bad) { bad[0].focus(); return; }
    try {
      const user = signIn({ email: signinForm.elements.email.value, remember: signinForm.elements.remember.checked });
      signinForm.reset();
      closeModal();
      toast(t("auth.toastSignin", { name: user.name.split(/\s+/)[0] }));
    } catch (err) {
      const key = err.message === "auth.errNotFound" ? err.message : "auth.errStorage";
      setError(signinForm.elements.email, key);
      signinForm.elements.email.focus();
    }
  });

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = validateSignup();
    if (bad) { bad[0].focus(); return; }
    try {
      const f = signupForm.elements;
      const user = signUp({ name: f.name.value, email: f.email.value, remember: true });
      signupForm.reset();
      updateEmailHint();
      closeModal();
      const msg = t("auth.toastSignup", { name: user.name.split(/\s+/)[0] });
      if (!/profile\.html$/.test(location.pathname)) {
        flash(msg);
        location.href = profileHref;
      } else {
        toast(msg);
      }
    } catch (err) {
      const key = err.message === "auth.errExists" ? err.message : "auth.errStorage";
      setError(signupForm.elements.email, key);
      signupForm.elements.email.focus();
    }
  });

  /* ---------- Keep everything in sync ---------- */
  document.addEventListener("jt:langchange", renderAccount);

  // Another tab signed in/out or edited the profile
  window.addEventListener("storage", (e) => {
    if (e.key === USERS_KEY || e.key === SESSION_KEY || (e.key && e.key.startsWith(PROFILE_PREFIX))) emit();
  });

  // Open the dialog from a link such as index.html#signin
  if (location.hash === "#signin" || location.hash === "#signup") {
    if (!current()) openModal(location.hash.slice(1));
    history.replaceState(null, "", location.pathname + location.search);
  }

  // One-off message carried across a page change
  try {
    const msg = sessionStorage.getItem(FLASH_KEY);
    if (msg) { sessionStorage.removeItem(FLASH_KEY); setTimeout(() => toast(msg), 300); }
  } catch (e) { /* ignore */ }

  renderAccount();

  window.Auth = {
    current, signIn, signUp, signOut, getProfile, saveProfile, deleteAccount,
    isKmitl, isUniversity, avatarHTML, initials, open: openModal, close: closeModal
  };
})();
