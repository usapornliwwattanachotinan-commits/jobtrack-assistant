/* ==========================================================
   JobTrack Assistant — My Profile page

   Text fields + resized photo → localStorage (via Auth.saveProfile)
   PDF resume → IndexedDB (files are too big for localStorage)
   Everything stays in this browser. No passwords or ID numbers.
   ========================================================== */
(function () {
  "use strict";

  const { $, esc, toast } = window.JT;
  const I18n = window.I18n;
  const Auth = window.Auth;
  const t = (k, v) => I18n.t(k, v);

  const MAX_FILE = 5 * 1024 * 1024;   // 5 MB for photo and PDF
  const PHOTO_SIZE = 320;             // stored photo is a 320×320 JPEG
  const INTRO_MAX = 600;

  /* ---------------- IndexedDB for resumes ---------------- */
  const FileStore = (function () {
    let dbPromise = null;
    function open() {
      if (!("indexedDB" in window)) return Promise.reject(new Error("no-idb"));
      if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
          const req = indexedDB.open("jobtrack", 1);
          req.onupgradeneeded = () => req.result.createObjectStore("files");
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
      }
      return dbPromise;
    }
    function run(mode, fn) {
      return open().then((db) => new Promise((resolve, reject) => {
        const tx = db.transaction("files", mode);
        const req = fn(tx.objectStore("files"));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }));
    }
    return {
      get: (key) => run("readonly", (s) => s.get(key)),
      put: (key, val) => run("readwrite", (s) => s.put(val, key)),
      del: (key) => run("readwrite", (s) => s.delete(key))
    };
  })();
  const resumeKey = (email) => "resume:" + email;

  /* ---------------- Elements ---------------- */
  const guest = $("#profileGuest");
  const app = $("#profileApp");
  const view = $("#profileView");
  const form = $("#profileForm");
  const editBtn = $("#editBtn");
  const expList = $("#expList");
  const expEmpty = $("#expEmpty");
  const introEl = $("#pfIntro");
  const dobEl = $("#pfDob");

  /* ---------------- State ---------------- */
  let user = null;
  let profile = {};
  let resume = null;          // stored record { name, size, type, uploadedAt, blob }
  let editing = false;
  let dirty = false;
  let draft = { photo: null, resumeFile: null, removeResume: false };
  let expCounter = 0;

  /* ---------------- Helpers ---------------- */
  function calcAge(dob) {
    if (!dob) return null;
    const d = new Date(dob + "T00:00:00");
    if (isNaN(d)) return null;
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  }

  const fileSize = (bytes) =>
    bytes >= 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";

  function monthLabel(ym) {
    if (!/^\d{4}-\d{2}$/.test(ym || "")) return "";
    const [y, m] = ym.split("-").map(Number);
    return I18n.formatDate(new Date(y, m - 1, 1), { month: "short", year: "numeric" });
  }

  const notSet = () => `<span class="muted">${esc(t("pf.notSet"))}</span>`;
  const show = (v) => (v != null && String(v).trim() !== "" ? esc(v) : notSet());

  function photoHTML(photo, name) {
    return photo
      ? `<img src="${esc(photo)}" alt="" />`
      : `<span class="pc-initials">${esc(Auth.initials(name, user && user.email))}</span>`;
  }

  function completeness() {
    const p = profile;
    const checks = [
      p.photo, p.fullName, p.dob, p.university, p.faculty, p.major, p.degree,
      p.gpa != null && p.gpa !== "", (p.experience || []).length, p.intro, resume
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }

  function setFieldError(input, key) {
    const field = input.closest(".field");
    field.classList.toggle("invalid", !!key);
    input.setAttribute("aria-invalid", String(!!key));
    const err = field.querySelector(".error");
    if (err) I18n.bind(err, key || null);
  }

  /* ---------------- Rendering ---------------- */
  function renderSummary() {
    const name = profile.fullName || user.name;
    const age = calcAge(profile.dob);
    $("#pfHello").textContent = t("pf.hello", { name: name.split(/\s+/)[0] });
    $("#pcPhoto").innerHTML = photoHTML(profile.photo, name);
    $("#pcName").textContent = name;
    $("#pcEmail").textContent = user.email;
    $("#pcBadges").innerHTML = Auth.isKmitl(user.email)
      ? `<span class="badge badge-kmitl">🎓 ${esc(t("pf.kmitl"))}</span>`
      : `<span class="badge">✓ ${esc(t("pf.uniEmail"))}</span>`;
    $("#pcAge").textContent = age != null ? t("pf.ageVal", { n: age }) : "—";
    $("#pcGpa").textContent = profile.gpa != null && profile.gpa !== "" ? Number(profile.gpa).toFixed(2) : "—";

    const pct = completeness();
    $("#pcCompleteText").textContent = pct + "%";
    const bar = $("#pcCompleteBar");
    bar.setAttribute("aria-valuenow", pct);
    bar.querySelector("span").style.width = pct + "%";
    $("#pcSince").textContent = t("pf.memberSince", {
      date: I18n.formatDate(user.createdAt, { month: "long", year: "numeric" })
    });
  }

  function experienceHTML(list) {
    if (!list || !list.length) return `<p class="muted">${esc(t("pf.expEmpty"))}</p>`;
    return `<ol class="timeline">${list
      .map((e) => {
        const start = monthLabel(e.start);
        const end = e.current ? t("pf.present") : monthLabel(e.end);
        const dates = [start, end].filter(Boolean).join(" – ");
        return `<li>
          <b>${esc(e.role)}</b> · <span>${esc(e.org)}</span>
          ${dates ? `<small>${esc(dates)}</small>` : ""}
          ${e.desc ? `<p>${esc(e.desc)}</p>` : ""}
        </li>`;
      })
      .join("")}</ol>`;
  }

  function resumeCardHTML(file, { pending, removable } = {}) {
    return `<div class="file-card">
      <span class="file-icon" aria-hidden="true">PDF</span>
      <div class="file-meta">
        <b>${esc(file.name)}</b>
        <small>${fileSize(file.size)}${file.uploadedAt ? " · " + esc(t("pf.uploaded", { date: I18n.formatDate(file.uploadedAt) })) : ""}</small>
        ${pending ? `<small class="pending">${esc(t("pf.resumePending"))}</small>` : ""}
      </div>
      <div class="file-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-resume="view">${esc(t("pf.view"))}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-resume="download">${esc(t("pf.download"))}</button>
        ${removable ? `<button type="button" class="btn btn-ghost btn-sm btn-danger" data-resume="remove">${esc(t("pf.remove"))}</button>` : ""}
      </div>
    </div>`;
  }

  function renderView() {
    const p = profile;
    const age = calcAge(p.dob);
    $("#pvIntro").innerHTML = p.intro ? esc(p.intro) : `<span class="muted">${esc(t("pf.introEmpty"))}</span>`;
    $("#pvName").innerHTML = show(p.fullName || user.name);
    $("#pvEmail").textContent = user.email;
    $("#pvDob").innerHTML = p.dob ? esc(I18n.formatDate(p.dob, { day: "numeric", month: "long", year: "numeric" })) : notSet();
    $("#pvAge").innerHTML = age != null ? esc(t("pf.ageVal", { n: age })) : notSet();
    $("#pvUniversity").innerHTML = show(p.university);
    $("#pvFaculty").innerHTML = show(p.faculty);
    $("#pvMajor").innerHTML = show(p.major);
    $("#pvDegree").innerHTML = p.degree ? esc(t("pf.deg." + p.degree)) : notSet();
    $("#pvGradYear").innerHTML = show(p.gradYear);
    $("#pvGpa").innerHTML = p.gpa != null && p.gpa !== "" ? esc(Number(p.gpa).toFixed(2) + " / 4.00") : notSet();
    $("#pvExperience").innerHTML = experienceHTML(p.experience);
    $("#pvResume").innerHTML = resume ? resumeCardHTML(resume) : `<p class="muted">${esc(t("pf.noResume"))}</p>`;
  }

  function render() {
    user = Auth.current();
    guest.hidden = !!user;
    app.hidden = !user;
    if (!user) {
      editing = false;
      dirty = false;
      return;
    }
    profile = Auth.getProfile(user.email);
    renderSummary();
    if (!editing) renderView();
  }

  function loadResume() {
    if (!user) return Promise.resolve();
    const email = user.email;
    return FileStore.get(resumeKey(email))
      .then((rec) => { if (user && user.email === email) resume = rec || null; })
      .catch(() => { resume = null; })
      .then(() => {
        if (!user) return;
        renderSummary();
        if (editing) renderResumeStatus(); else renderView();
      });
  }

  /* ---------------- Edit mode ---------------- */
  function expItemHTML(e, n) {
    const id = "exp" + ++expCounter;
    e = e || {};
    return `<div class="exp-item">
      <div class="exp-item-head">
        <b class="exp-title">${esc(t("pf.expEntry", { n }))}</b>
        <button type="button" class="link-btn link-danger" data-exp-remove>${esc(t("pf.expRemove"))}</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="${id}r">${esc(t("pf.expRole"))}</label>
          <input id="${id}r" data-k="role" type="text" maxlength="100" value="${esc(e.role || "")}" placeholder="${esc(t("pf.expRolePh"))}" />
          <small class="error" aria-live="polite"></small>
        </div>
        <div class="field">
          <label for="${id}o">${esc(t("pf.expOrg"))}</label>
          <input id="${id}o" data-k="org" type="text" maxlength="100" value="${esc(e.org || "")}" placeholder="${esc(t("pf.expOrgPh"))}" />
          <small class="error" aria-live="polite"></small>
        </div>
        <div class="field">
          <label for="${id}s">${esc(t("pf.expStart"))}</label>
          <input id="${id}s" data-k="start" type="month" value="${esc(e.start || "")}" />
        </div>
        <div class="field">
          <label for="${id}e">${esc(t("pf.expEnd"))}</label>
          <input id="${id}e" data-k="end" type="month" value="${esc(e.end || "")}" ${e.current ? "disabled" : ""} />
          <small class="error" aria-live="polite"></small>
        </div>
        <label class="check span-2"><input type="checkbox" data-k="current" ${e.current ? "checked" : ""} /> <span>${esc(t("pf.expCurrent"))}</span></label>
        <div class="field span-2">
          <label for="${id}d">${esc(t("pf.expDesc"))}</label>
          <textarea id="${id}d" data-k="desc" rows="2" maxlength="400" placeholder="${esc(t("pf.expDescPh"))}">${esc(e.desc || "")}</textarea>
        </div>
      </div>
    </div>`;
  }

  function collectExp() {
    return Array.from(expList.querySelectorAll(".exp-item")).map((item) => {
      const get = (k) => item.querySelector(`[data-k="${k}"]`);
      const current = get("current").checked;
      return {
        role: get("role").value.trim(),
        org: get("org").value.trim(),
        start: get("start").value,
        end: current ? "" : get("end").value,
        current,
        desc: get("desc").value.trim()
      };
    });
  }

  function renderExpList(list) {
    expList.innerHTML = list.map((e, i) => expItemHTML(e, i + 1)).join("");
    expEmpty.textContent = list.length ? "" : t("pf.expEmpty");
    expEmpty.hidden = !!list.length;
  }

  function updateAge() {
    const age = calcAge(dobEl.value);
    $("#pfAge").textContent = age != null && age >= 0 ? t("pf.ageVal", { n: age }) : "—";
  }

  function updateIntroCount() {
    $("#introCount").textContent = introEl.value.length + " / " + INTRO_MAX;
  }

  function renderPhotoPreview() {
    $("#pfPhotoPreview").innerHTML = photoHTML(draft.photo, form.elements.fullName.value || user.name);
    $("#pfPhotoRemove").hidden = !draft.photo;
  }

  function renderResumeStatus() {
    const box = $("#pfResumeStatus");
    if (draft.resumeFile) {
      box.innerHTML = resumeCardHTML(draft.resumeFile, { pending: true, removable: true });
    } else if (resume && !draft.removeResume) {
      box.innerHTML = resumeCardHTML(resume, { removable: true });
    } else {
      box.innerHTML = `<p class="muted">${esc(t(draft.removeResume ? "pf.resumeRemovePending" : "pf.noResume"))}</p>`;
    }
  }

  function enterEdit() {
    editing = true;
    dirty = false;
    const p = profile;
    const f = form.elements;
    f.fullName.value = p.fullName || user.name || "";
    $("#pfEmail").value = user.email;
    f.dob.value = p.dob || "";
    f.university.value = p.university || "";
    f.faculty.value = p.faculty || "";
    f.major.value = p.major || "";
    f.degree.value = p.degree || "";
    f.gradYear.value = p.gradYear || "";
    f.gpa.value = p.gpa != null && p.gpa !== "" ? Number(p.gpa).toFixed(2) : "";
    f.intro.value = p.intro || "";
    dobEl.max = new Date().toISOString().slice(0, 10);

    draft = { photo: p.photo || null, resumeFile: null, removeResume: false };
    form.querySelectorAll(".field.invalid").forEach((el) => el.classList.remove("invalid"));
    form.querySelectorAll(".error").forEach((el) => I18n.bind(el, null));

    renderExpList(p.experience || []);
    renderPhotoPreview();
    renderResumeStatus();
    updateAge();
    updateIntroCount();

    view.hidden = true;
    form.hidden = false;
    editBtn.hidden = true;
    form.elements.fullName.focus();
    window.scrollTo({ top: app.offsetTop - 80, behavior: window.JT.reduceMotion ? "auto" : "smooth" });
  }

  function exitEdit() {
    editing = false;
    dirty = false;
    draft = { photo: null, resumeFile: null, removeResume: false };
    form.hidden = true;
    view.hidden = false;
    editBtn.hidden = false;
    render();
    renderView();
  }

  editBtn.addEventListener("click", enterEdit);

  $("#cancelEdit").addEventListener("click", () => {
    if (dirty && !window.confirm(t("pf.unsaved"))) return;
    const wasDirty = dirty;
    exitEdit();
    if (wasDirty) toast(t("pf.cancelled"));
    editBtn.focus();
  });

  form.addEventListener("input", (e) => {
    dirty = true;
    if (e.target === dobEl) updateAge();
    if (e.target === introEl) updateIntroCount();
    if (e.target === form.elements.fullName && !draft.photo) renderPhotoPreview();
    const field = e.target.closest(".field.invalid");
    if (field) setFieldError(e.target, null);
  });

  form.addEventListener("change", (e) => {
    dirty = true;
    if (e.target.matches('[data-k="current"]')) {
      const end = e.target.closest(".exp-item").querySelector('[data-k="end"]');
      end.disabled = e.target.checked;
      if (e.target.checked) { end.value = ""; setFieldError(end, null); }
    }
  });

  $("#addExp").addEventListener("click", () => {
    const list = collectExp();
    list.push({});
    renderExpList(list);
    dirty = true;
    const items = expList.querySelectorAll(".exp-item");
    items[items.length - 1].querySelector("input").focus();
  });

  expList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-exp-remove]");
    if (!btn) return;
    const items = Array.from(expList.querySelectorAll(".exp-item"));
    const idx = items.indexOf(btn.closest(".exp-item"));
    const list = collectExp();
    list.splice(idx, 1);
    renderExpList(list);
    dirty = true;
    $("#addExp").focus();
  });

  /* ---------- Photo: validate, crop to a square, shrink to 320px ---------- */
  $("#pfPhoto").addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    const errEl = $("#pfPhotoError");
    I18n.bind(errEl, null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { I18n.bind(errEl, "pf.errPhotoType"); return; }
    if (file.size > MAX_FILE) { I18n.bind(errEl, "pf.errPhotoSize"); return; }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PHOTO_SIZE;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
      draft.photo = canvas.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(url);
      dirty = true;
      renderPhotoPreview();
    };
    img.onerror = () => { URL.revokeObjectURL(url); I18n.bind(errEl, "pf.errPhotoRead"); };
    img.src = url;
  });

  $("#pfPhotoRemove").addEventListener("click", () => {
    draft.photo = null;
    dirty = true;
    renderPhotoPreview();
  });

  /* ---------- Resume: PDF only, ≤ 5 MB, checked by file signature ---------- */
  $("#pfResume").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    const errEl = $("#pfResumeError");
    I18n.bind(errEl, null);
    if (!file) return;
    const looksPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (!looksPdf) { I18n.bind(errEl, "pf.errPdfType"); return; }
    if (file.size > MAX_FILE) { I18n.bind(errEl, "pf.errPdfSize"); return; }
    try {
      const head = await file.slice(0, 5).text();
      if (head !== "%PDF-") { I18n.bind(errEl, "pf.errPdfType"); return; }
    } catch (err) { /* older browsers: rely on type check */ }
    draft.resumeFile = file;
    draft.removeResume = false;
    dirty = true;
    renderResumeStatus();
  });

  // View / download / remove (works in both view and edit mode)
  function openBlob(blob, name, download) {
    const url = URL.createObjectURL(blob);
    if (download) {
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      window.open(url, "_blank", "noopener");
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-resume]");
    if (!btn) return;
    const action = btn.dataset.resume;
    const inForm = !!btn.closest("#profileForm");
    const file = inForm && draft.resumeFile
      ? { blob: draft.resumeFile, name: draft.resumeFile.name }
      : resume;
    if (action === "remove") {
      if (draft.resumeFile) draft.resumeFile = null;
      else draft.removeResume = true;
      dirty = true;
      renderResumeStatus();
      return;
    }
    if (file && file.blob) openBlob(file.blob, file.name, action === "download");
  });

  /* ---------- Validate & save ---------- */
  function validate() {
    const f = form.elements;
    const bad = [];
    const check = (input, key) => { setFieldError(input, key); if (key) bad.push(input); };

    const name = f.fullName.value.trim();
    check(f.fullName, name.length >= 2 && name.length <= 80 ? null : "pf.errName");

    if (f.dob.value) {
      const age = calcAge(f.dob.value);
      const future = new Date(f.dob.value + "T00:00:00") > new Date();
      check(f.dob, age != null && !future && age >= 15 && age <= 100 ? null : "pf.errDob");
    } else check(f.dob, null);

    if (f.gradYear.value !== "") {
      const y = Number(f.gradYear.value);
      check(f.gradYear, Number.isInteger(y) && y >= 1990 && y <= 2040 ? null : "pf.errYear");
    } else check(f.gradYear, null);

    if (f.gpa.value !== "") {
      const g = Number(f.gpa.value);
      check(f.gpa, !isNaN(g) && g >= 0 && g <= 4 ? null : "pf.errGpa");
    } else check(f.gpa, null);

    check(f.intro, f.intro.value.length <= INTRO_MAX ? null : "pf.errIntro");

    expList.querySelectorAll(".exp-item").forEach((item) => {
      const get = (k) => item.querySelector(`[data-k="${k}"]`);
      check(get("role"), get("role").value.trim() ? null : "pf.errExpReq");
      check(get("org"), get("org").value.trim() ? null : "pf.errExpReq");
      const s = get("start").value, en = get("end").value;
      check(get("end"), s && en && !get("current").checked && en < s ? "pf.errExpDates" : null);
    });
    return bad;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad.length) {
      toast(t("pf.errFix"), "error");
      bad[0].focus();
      return;
    }

    const f = form.elements;
    const email = user.email;
    const next = Object.assign({}, profile, {
      fullName: f.fullName.value.trim(),
      dob: f.dob.value || "",
      university: f.university.value.trim(),
      faculty: f.faculty.value.trim(),
      major: f.major.value.trim(),
      degree: f.degree.value,
      gradYear: f.gradYear.value ? String(Number(f.gradYear.value)) : "",
      gpa: f.gpa.value !== "" ? Number(Number(f.gpa.value).toFixed(2)) : "",
      intro: f.intro.value.trim(),
      experience: collectExp(),
      photo: draft.photo || null,
      updatedAt: new Date().toISOString()
    });

    // 1) Resume file (IndexedDB)
    let fileProblem = false;
    try {
      if (draft.resumeFile) {
        const rec = {
          name: draft.resumeFile.name,
          size: draft.resumeFile.size,
          type: "application/pdf",
          uploadedAt: new Date().toISOString(),
          blob: draft.resumeFile
        };
        await FileStore.put(resumeKey(email), rec);
        resume = rec;
      } else if (draft.removeResume) {
        await FileStore.del(resumeKey(email));
        resume = null;
      }
    } catch (err) {
      fileProblem = true;
    }

    // 2) Profile fields (localStorage)
    try {
      Auth.saveProfile(email, next);
    } catch (err) {
      toast(t("pf.errStorage"), "error");
      return;
    }

    exitEdit();
    toast(t(fileProblem ? "pf.errIdb" : "pf.saved"), fileProblem ? "error" : undefined);
    editBtn.focus();
  });

  window.addEventListener("beforeunload", (e) => {
    if (editing && dirty) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- Delete demo account ---------- */
  $("#deleteAccount").addEventListener("click", async () => {
    if (!user || !window.confirm(t("pf.deleteConfirm"))) return;
    const email = user.email;
    try { await FileStore.del(resumeKey(email)); } catch (err) { /* nothing stored */ }
    resume = null;
    editing = false;
    dirty = false;
    form.hidden = true;
    view.hidden = false;
    editBtn.hidden = false;
    Auth.deleteAccount(email);
    toast(t("pf.deleted"));
  });

  /* ---------- React to sign in/out and language changes ---------- */
  let lastEmail = null;
  document.addEventListener("jt:authchange", () => {
    const u = Auth.current();
    const email = u ? u.email : null;
    if (email !== lastEmail) {
      // A different user (or signed out): drop any unsaved edits
      if (editing) { editing = false; dirty = false; form.hidden = true; view.hidden = false; editBtn.hidden = false; }
      resume = null;
      lastEmail = email;
      render();
      loadResume();
    } else if (!editing) {
      render();
    } else {
      user = u;
      profile = Auth.getProfile(u.email);
      renderSummary();
    }
  });

  document.addEventListener("jt:langchange", () => {
    if (!user) return;
    renderSummary();
    if (editing) {
      renderExpList(collectExp());
      updateAge();
      renderResumeStatus();
    } else {
      renderView();
    }
  });

  render();
  lastEmail = user ? user.email : null;
  loadResume();
})();
