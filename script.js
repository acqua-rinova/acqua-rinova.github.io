// Acqua Rinova Group: site behaviour. The pages work without JavaScript.
//
// ---------------------------------------------------------------------------
// SETTINGS: everything you need to change lives in this block.
// ---------------------------------------------------------------------------
var ARG_SETTINGS = {
  // Google Analytics 4 Measurement ID. Analytics only loads after a visitor
  // clicks Accept in the cookie banner, and never while this is a placeholder.
  GA4_MEASUREMENT_ID: "[TO BE SUPPLIED: G-XXXXXXXXXX]",

  // Where the enquiry form is sent: HubSpot (free forms and CRM).
  // Replace PORTAL_ID and FORM_GUID with the two numbers from your HubSpot form
  // (see HUBSPOT-SETUP.md). Nothing else needs changing.
  FORM_PROVIDER: "hubspot",
  FORM_ENDPOINT: "https://api.hsforms.com/submissions/v3/integration/submit/[TO BE SUPPLIED: PORTAL_ID]/[TO BE SUPPLIED: FORM_GUID]",

  // Website field -> HubSpot contact property (internal name). Change the right-hand
  // side only if HubSpot gave a property a different internal name.
  HUBSPOT_FIELDS: {
    firstname: "firstname", lastname: "lastname",   // made from the Name field
    email: "email", phone: "phone", company: "company",
    industry: "industry_sector",
    interest: "areas_of_interest",
    challenge: "water_challenge",
    source: "how_did_you_hear",
    utm_source: "utm_source", utm_medium: "utm_medium", utm_campaign: "utm_campaign",
    page: "enquiry_page"
  },
  // Sends the visitor's consent to HubSpot. Needs "data privacy" switched on in
  // HubSpot. If HubSpot rejects test submissions, set this to false.
  HUBSPOT_SEND_CONSENT: true,

  // Shown in the confirmation message after a successful enquiry.
  RESPONSE_TIME: "72 hours"
};
// ---------------------------------------------------------------------------

(function () {
  "use strict";

  var S = ARG_SETTINGS;
  var CONSENT_KEY = "arg-analytics-consent";   // "granted" or "denied"
  var UTM_KEY = "arg-utm";

  function isPlaceholder(v) { return !v || /TO BE SUPPLIED|XXXXXXXX/.test(v); }

  // Storage can be blocked (private modes, strict settings), so always guard it.
  function store(kind) {
    try { return window[kind]; } catch (e) { return null; }
  }
  function getItem(kind, key) {
    try { var s = store(kind); return s ? s.getItem(key) : null; } catch (e) { return null; }
  }
  function setItem(kind, key, value) {
    try { var s = store(kind); if (s) s.setItem(key, value); } catch (e) { /* ignore */ }
  }
  function removeItem(kind, key) {
    try { var s = store(kind); if (s) s.removeItem(key); } catch (e) { /* ignore */ }
  }

  // Keep the copyright year current.
  var year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = year; });

  // -------------------------------------------------------------------------
  // Old anchors that moved to other pages (set per page in data-moved-anchors)
  // -------------------------------------------------------------------------
  (function () {
    var map = document.body.getAttribute("data-moved-anchors");
    var hash = window.location.hash.slice(1);
    if (!map || !hash || document.getElementById(hash)) return;
    try {
      var target = JSON.parse(map)[hash];
      if (target) window.location.replace(target);
    } catch (e) { /* ignore */ }
  })();

  // -------------------------------------------------------------------------
  // Mobile menu: button, aria-expanded, focus kept inside while open, Escape closes
  // -------------------------------------------------------------------------
  (function () {
    var toggle = document.querySelector(".menu-toggle");
    var list = document.getElementById("primary-menu");
    if (!toggle || !list) return;
    var mq = window.matchMedia("(max-width: 959px)");

    function focusables() {
      return [toggle].concat(Array.prototype.slice.call(list.querySelectorAll("a[href]")));
    }
    function open() {
      list.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.querySelector(".menu-label").textContent = "Close";
      var first = list.querySelector("a[href]");
      if (first) first.focus();
      document.addEventListener("keydown", onKey);
      document.addEventListener("click", onOutside, true);
    }
    function close(returnFocus) {
      list.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.querySelector(".menu-label").textContent = "Menu";
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onOutside, true);
      if (returnFocus) toggle.focus();
    }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(true); return; }
      if (e.key !== "Tab") return;
      var items = focusables();
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (items.indexOf(document.activeElement) === -1) { e.preventDefault(); first.focus(); }
    }
    function onOutside(e) {
      if (!list.contains(e.target) && !toggle.contains(e.target)) close(false);
    }
    toggle.addEventListener("click", function () {
      if (toggle.getAttribute("aria-expanded") === "true") close(true); else open();
    });
    list.addEventListener("click", function (e) {
      if (e.target.closest("a") && mq.matches) close(false);
    });
    var onChange = function () { if (!mq.matches) close(false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
  })();

  // -------------------------------------------------------------------------
  // Analytics (GA4), loaded only after consent
  // -------------------------------------------------------------------------
  var gaReady = false;

  function track(name, params) {
    if (gaReady && typeof window.gtag === "function") window.gtag("event", name, params || {});
  }

  function loadAnalytics() {
    if (gaReady || isPlaceholder(S.GA4_MEASUREMENT_ID)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", S.GA4_MEASUREMENT_ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(S.GA4_MEASUREMENT_ID);
    document.head.appendChild(s);
    gaReady = true;
    var solution = document.body.getAttribute("data-solution");
    if (solution) track("solution_view", { solution_name: solution });
  }

  function clearAnalyticsCookies() {
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        var host = window.location.hostname;
        document.cookie = name + "=; Max-Age=0; path=/";
        document.cookie = name + "=; Max-Age=0; path=/; domain=" + host;
        document.cookie = name + "=; Max-Age=0; path=/; domain=." + host.replace(/^www\./, "");
      }
    });
  }

  // Cookie banner: Accept and Decline carry equal weight. The choice is kept
  // in localStorage. "Cookie settings" in the footer reopens the banner.
  var banner = null;
  function showBanner() {
    if (banner) { banner.hidden = false; banner.querySelector("button").focus(); return; }
    banner = document.createElement("section");
    banner.className = "consent";
    banner.setAttribute("aria-labelledby", "consent-title");
    banner.innerHTML =
      '<h2 id="consent-title">Cookies and analytics</h2>' +
      '<p>We would like to use Google Analytics cookies to understand how visitors use this site. ' +
      'They are only set if you accept. Read our <a href="/privacy/">privacy notice</a>.</p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="button" data-consent="granted">Accept</button>' +
      '<button type="button" class="button-outline" data-consent="denied">Decline</button>' +
      "</div>";
    banner.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-consent]");
      if (!btn) return;
      var choice = btn.getAttribute("data-consent");
      var previous = getItem("localStorage", CONSENT_KEY);
      setItem("localStorage", CONSENT_KEY, choice);
      banner.hidden = true;
      if (choice === "granted") loadAnalytics();
      else {
        clearAnalyticsCookies();
        if (previous === "granted" && gaReady) window.location.reload();
      }
    });
    document.body.appendChild(banner);
  }

  var consent = getItem("localStorage", CONSENT_KEY);
  if (consent === "granted") loadAnalytics();
  else if (consent !== "denied") showBanner();

  document.querySelectorAll("[data-cookie-settings]").forEach(function (btn) {
    btn.addEventListener("click", showBanner);
  });

  // Click tracking: briefing buttons, email links and downloads
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (a.hasAttribute("data-track-briefing")) {
      track("briefing_click", { link_text: a.textContent.trim(), link_url: href, page_path: location.pathname });
    }
    if (href.indexOf("mailto:") === 0) {
      // Mailbox name only (for example "ronell"), not the full address, in line with Google's analytics policy.
      var mailboxes = href.slice(7).split("?")[0].split(",").map(function (a) { return a.split("@")[0]; }).join(",");
      track("email_click", { email_mailbox: mailboxes, page_path: location.pathname });
    }
    if (a.hasAttribute("data-track-download")) {
      track("file_download", { file_name: href.split("/").pop(), link_url: href });
    }
  });

  // -------------------------------------------------------------------------
  // Campaign tags: keep the first utm_* values seen in this visit
  // -------------------------------------------------------------------------
  var utm = {};
  try { utm = JSON.parse(getItem("sessionStorage", UTM_KEY) || "{}"); } catch (e) { utm = {}; }
  (function () {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    var found = false;
    ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
      var v = params.get(k);
      if (v && !utm[k]) { utm[k] = v.slice(0, 100); found = true; }
    });
    if (found) setItem("sessionStorage", UTM_KEY, JSON.stringify(utm));
  })();

  // -------------------------------------------------------------------------
  // Enquiry form
  // -------------------------------------------------------------------------
  (function () {
    var form = document.querySelector(".enquiry-form");
    if (!form) return;

    ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
      var input = form.querySelector('[name="' + k + '"]');
      if (input) input.value = utm[k] || "";
    });
    // Pre-select from links such as /contact/?interest=blue-core or ?industry=mining
    try {
      var q = new URLSearchParams(window.location.search);
      var interest = q.get("interest");
      if (interest) {
        var box = form.querySelector('input[name="interest"][data-key="' + interest.replace(/[^a-z-]/g, "") + '"]');
        if (box) box.checked = true;
      }
      var industryMap = { mining: "Mining", agriculture: "Agriculture", "food-beverage": "Food and beverage" };
      var ind = industryMap[q.get("industry")];
      if (ind) form.querySelector('[name="industry"]').value = ind;
    } catch (e) { /* ignore */ }

    var pageInput = form.querySelector('[name="page"]');
    if (pageInput) pageInput.value = document.referrer && document.referrer.indexOf(location.origin) === 0
      ? new URL(document.referrer).pathname + " > " + location.pathname
      : location.pathname;

    var summary = form.querySelector(".form-summary");
    var status = form.querySelector(".form-status");
    var submit = form.querySelector('button[type="submit"]');

    // Live character count for the challenge field
    var challenge = form.querySelector('[name="challenge"]');
    var counter = form.querySelector(".char-count");
    var countTimer;
    if (challenge && counter) {
      challenge.addEventListener("input", function () {
        clearTimeout(countTimer);
        countTimer = setTimeout(function () {
          counter.textContent = challenge.value.length + " of 1,000 characters used";
        }, 400);
      });
    }

    var rules = [
      { name: "name", test: function (v) { return v.trim().length > 1; }, msg: "Enter your name." },
      { name: "company", test: function (v) { return v.trim().length > 1; }, msg: "Enter your company or organisation." },
      { name: "email", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, msg: "Enter a work email address, for example name@company.co.za." },
      { name: "phone", test: function (v) { return v.trim() === "" || /^[+()\d\s-]{7,20}$/.test(v.trim()); }, msg: "Enter a phone number using digits, spaces and a leading + only, or leave it blank." },
      { name: "industry", test: function (v) { return v !== ""; }, msg: "Choose the industry closest to yours." },
      { name: "challenge", test: function (v) { return v.trim().length >= 10 && v.length <= 1000; }, msg: "Describe your water challenge in a sentence or two (up to 1,000 characters)." },
      { name: "consent", test: function () { return form.querySelector('[name="consent"]').checked; }, msg: "Tick the box to confirm you have read the privacy notice." }
    ];

    function setError(field, msg) {
      var el = form.querySelector('[name="' + field + '"]');
      var err = document.getElementById(field + "-error");
      if (!el || !err) return;
      err.textContent = msg || "";
      if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
    }

    function validate() {
      var errors = [];
      rules.forEach(function (r) {
        var el = form.querySelector('[name="' + r.name + '"]');
        var ok = r.test(el ? el.value : "");
        setError(r.name, ok ? "" : r.msg);
        if (!ok) errors.push(r);
      });
      return errors;
    }

    // Re-check a field when the visitor leaves it, once they have tried to submit
    var tried = false;
    form.addEventListener("change", function (e) {
      if (!tried || !e.target.name) return;
      rules.forEach(function (r) {
        if (r.name === e.target.name) setError(r.name, r.test(e.target.value) ? "" : r.msg);
      });
    });

    function payload() {
      var fd = new FormData(form);
      if (S.FORM_PROVIDER !== "hubspot") return { body: fd, headers: { Accept: "application/json" } };
      var map = S.HUBSPOT_FIELDS, values = {};
      fd.forEach(function (value, key) {
        if (key === "_gotcha" || key === "consent") return;
        value = String(value).trim();
        if (!value) return;
        values[key] = values[key] ? values[key] + ";" + value : value;   // several ticked interests
      });
      var parts = (values.name || "").split(/\s+/);
      values.firstname = parts.shift() || "";
      values.lastname = parts.join(" ");
      delete values.name;
      var fields = [];
      Object.keys(values).forEach(function (k) {
        if (map[k] && values[k]) fields.push({ objectTypeId: "0-1", name: map[k], value: values[k] });
      });
      var consentText = form.querySelector('label[for="consent"]').textContent.replace(/\s*\*\s*$/, "").trim();
      var context = { pageUri: location.href, pageName: document.title };
      var hutk = (document.cookie.match(/(?:^|; )hubspotutk=([^;]+)/) || [])[1];
      if (hutk) context.hutk = hutk;
      return {
        body: JSON.stringify(S.HUBSPOT_SEND_CONSENT
          ? { fields: fields, context: context, legalConsentOptions: { consent: { consentToProcess: true, text: consentText } } }
          : { fields: fields, context: context }),
        headers: { "Content-Type": "application/json", Accept: "application/json" }
      };
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      tried = true;
      status.textContent = "";
      var errors = validate();
      if (errors.length) {
        var list = summary.querySelector("ul");
        list.innerHTML = "";
        errors.forEach(function (r) {
          var li = document.createElement("li");
          var link = document.createElement("a");
          link.href = "#" + (r.name === "consent" ? "consent" : "f-" + r.name);
          link.textContent = r.msg;
          li.appendChild(link);
          list.appendChild(li);
        });
        summary.hidden = false;
        summary.focus();
        return;
      }
      summary.hidden = true;

      // Spam trap: real visitors never fill this hidden field
      var trap = form.querySelector('[name="_gotcha"]');
      if (trap && trap.value) { showSuccess(); return; }

      if (isPlaceholder(S.FORM_ENDPOINT)) {
        status.textContent = "The form is not connected yet. Please email ronell@arinova.co.za or matthew@arinova.co.za.";
        return;
      }

      submit.disabled = true;
      status.textContent = "Sending your enquiry...";
      var p = payload();
      fetch(S.FORM_ENDPOINT, { method: "POST", body: p.body, headers: p.headers })
        .then(function (res) {
          if (!res.ok) throw new Error("Status " + res.status);
          track("generate_lead", {
            industry: form.querySelector('[name="industry"]').value,
            form_page: location.pathname
          });
          showSuccess();
        })
        .catch(function () {
          submit.disabled = false;
          status.textContent = "Something went wrong and your enquiry was not sent. Please try again, or email ronell@arinova.co.za or matthew@arinova.co.za.";
        });
    });

    function showSuccess() {
      var name = (form.querySelector('[name="name"]').value || "").trim().split(" ")[0];
      var box = document.createElement("div");
      box.className = "form-success";
      box.setAttribute("tabindex", "-1");
      box.setAttribute("role", "status");
      box.innerHTML =
        "<h2>Thank you" + (name ? ", " + name.replace(/[<>&"]/g, "") : "") + ". Your enquiry has been received.</h2>" +
        "<p><strong>What happens next:</strong> one of our founders will read your enquiry and reply by email within " +
        S.RESPONSE_TIME + " to arrange a discovery briefing.</p>" +
        "<p>If it is urgent, email <a href=\"mailto:ronell@arinova.co.za\">ronell@arinova.co.za</a> or " +
        "<a href=\"mailto:matthew@arinova.co.za\">matthew@arinova.co.za</a>.</p>";
      form.replaceWith(box);
      box.focus();
    }
  })();

  // -------------------------------------------------------------------------
  // Insights: category filter
  // -------------------------------------------------------------------------
  (function () {
    var filter = document.querySelector(".category-filter");
    if (!filter) return;
    var posts = Array.prototype.slice.call(document.querySelectorAll(".post-item"));
    var empty = document.querySelector(".filter-empty");
    filter.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-category]");
      if (!btn) return;
      var cat = btn.getAttribute("data-category");
      filter.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      var shown = 0;
      posts.forEach(function (p) {
        var match = cat === "all" || p.getAttribute("data-category") === cat;
        p.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = !(posts.length && shown === 0);
    });
  })();
})();
