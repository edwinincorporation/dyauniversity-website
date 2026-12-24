/*
 * D.Y.A. International University — links to the University Portal (Edwin University Portal ERP).
 * Added on top of the static website; it never changes the page's own content except
 * replacing the "online application portal is currently unavailable" notice.
 * Change PORTAL / ORG below if the portal address or university web-name changes.
 */
(function () {
  "use strict";
  var PORTAL = "https://universityerp.delhicrest.in";
  var ORG = "dya";
  var L = {
    login: PORTAL + "/login?org=" + ORG,
    apply: PORTAL + "/apply?org=" + ORG,
    status: PORTAL + "/apply/status?org=" + ORG,
    results: PORTAL + "/results?org=" + ORG,
    verify: PORTAL + "/verify",
  };
  var NAVY = "#0c2142", BRASS = "#b8893a";
  var FONT = '"Public Sans","Public Sans Fallback",system-ui,sans-serif';

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function btn(href, text, primary) {
    return '<a href="' + href + '" target="_blank" rel="noopener" style="display:inline-block;margin:6px 8px 6px 0;padding:11px 18px;border-radius:6px;font-weight:600;font-size:15px;text-decoration:none;' +
      (primary ? "background:" + BRASS + ";color:#fff;border:1px solid " + BRASS : "background:#fff;color:" + NAVY + ";border:1px solid " + NAVY) + '">' + text + "</a>";
  }
  function card(id, title, text, buttons) {
    var c = el("section", { id: id, "data-dya-portal": "1", style:
      "box-sizing:border-box;max-width:1100px;margin:28px auto;padding:22px 24px;border:1px solid #e3d7bd;border-left:5px solid " + BRASS +
      ";border-radius:8px;background:#fffaf0;font-family:" + FONT + ";color:#1f2937" });
    c.innerHTML = '<div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:' + BRASS + ';font-weight:700">University Portal</div>' +
      '<h2 style="margin:6px 0 6px;font-family:\'Source Serif 4\',Georgia,serif;font-size:24px;color:' + NAVY + '">' + title + "</h2>" +
      '<p style="margin:0 0 10px;font-size:15px;line-height:1.6">' + text + "</p>" + buttons;
    return c;
  }

  // 1. "Portal Login" in the top bar, next to Notices / Results / Prospectus
  function topBar() {
    if (document.querySelector('[data-dya-portal="top"]')) return;
    var results = document.querySelector('header a[href="/result-declaration/"], a[href="/result-declaration/"]');
    if (!results || !results.parentElement || results.parentElement.tagName !== "LI") return;
    var li = results.parentElement.cloneNode(true);
    li.setAttribute("data-dya-portal", "top");
    var a = li.querySelector("a");
    a.href = L.login; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "Portal Login";
    a.style.fontWeight = "700"; a.style.color = "#e8c88a";
    results.parentElement.parentElement.insertBefore(li, results.parentElement.parentElement.firstChild);
  }

  // 2. Floating "Student / Staff Login" button on every page
  function floating() {
    if (document.getElementById("dya-portal-float")) return;
    var a = el("a", { id: "dya-portal-float", "data-dya-portal": "1", href: L.login, target: "_blank", rel: "noopener", "aria-label": "Student and staff login to the University Portal",
      style: "position:fixed;left:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;background:" + NAVY +
        ";color:#fff;font:600 14px " + FONT + ";text-decoration:none;box-shadow:0 6px 20px rgba(12,33,66,.35);border:1px solid " + BRASS },
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>Student / Staff Login');
    document.body.appendChild(a);
  }

  // 3. Page-specific portal sections
  var PAGES = {
    "/apply-online/": function () {
      return card("dya-portal-apply", "Apply online for admission",
        "Fill the admission form, upload your photo, signature and marksheets, and get your application number instantly. You can check your application status any time with your application number and date of birth.",
        btn(L.apply, "Apply Online Now", true) + btn(L.status, "Check Application Status"));
    },
    "/admissions/": function () {
      return card("dya-portal-admissions", "Admissions are online",
        "Apply through the University Portal and track your application from verification to seat allotment and enrolment.",
        btn(L.apply, "Apply Online", true) + btn(L.status, "Check Application Status") + btn(L.login, "Student Login"));
    },
    "/result-declaration/": function () {
      return card("dya-portal-results", "Check your result online",
        "Enter your roll number and date of birth on the University Portal to see your published result. Employers and institutions can verify a marksheet or degree online.",
        btn(L.results, "Check Result", true) + btn(L.verify, "Verify Marksheet / Degree") + btn(L.login, "Student Login"));
    },
    "/examinations/": function () {
      return card("dya-portal-exams", "Examination services online",
        "Students sign in to the University Portal to fill exam forms, pay exam fees, download admit cards and see results and marksheets.",
        btn(L.login, "Student Login", true) + btn(L.results, "Check Result") + btn(L.verify, "Verify Marksheet / Degree"));
    },
    "/examination-time-table/": function () {
      return card("dya-portal-admit", "Admit card", "Download your admit card from the University Portal after your exam form is approved.",
        btn(L.login, "Student Login", true));
    },
    "/fee-structure/": function () {
      return card("dya-portal-fees", "Pay fees online", "Enrolled students can pay fees online (UPI, card, net banking) and download receipts from the University Portal.",
        btn(L.login, "Student Login", true));
    },
  };

  function hideUnavailableNotice(root) {
    var nodes = root.querySelectorAll("p, div, span, h2, h3, h4");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.closest && n.closest("[data-dya-portal]")) continue;
      var t = (n.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (t.length < 160 && t.indexOf("online application portal is currently unavailable") > -1 && n.children.length <= 2) {
        var box = n.parentElement && n.parentElement.textContent.length < 260 ? n.parentElement : n;
        box.style.display = "none";
        box.setAttribute("data-dya-hidden", "1");
        return;
      }
    }
  }

  function pageSection() {
    var path = location.pathname.replace(/\/?$/, "/");
    var make = PAGES[path];
    // remove sections that belong to another page (client-side navigation)
    var old = document.querySelectorAll('section[data-dya-portal="1"]');
    for (var i = 0; i < old.length; i++) if (old[i].getAttribute("data-path") !== path) old[i].remove();
    if (!make) return;
    var main = document.querySelector("main");
    if (!main || main.querySelector('section[data-dya-portal="1"]')) return;
    var s = make();
    s.setAttribute("data-path", path);
    var first = main.firstElementChild;
    if (first && first.nextSibling) main.insertBefore(s, first.nextSibling); else main.appendChild(s);
    if (path === "/apply-online/") hideUnavailableNotice(main);
  }

  function apply() {
    try { topBar(); } catch (e) {}
    try { floating(); } catch (e) {}
    try { pageSection(); } catch (e) {}
  }

  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(apply, 120); }

  function start() {
    apply();
    // Re-apply after React hydration / client-side page changes
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    ["pushState", "replaceState"].forEach(function (m) {
      var orig = history[m];
      history[m] = function () { var r = orig.apply(this, arguments); schedule(); return r; };
    });
    window.addEventListener("popstate", schedule);
  }

  if (document.readyState === "complete") setTimeout(start, 300);
  else window.addEventListener("load", function () { setTimeout(start, 300); });
})();
