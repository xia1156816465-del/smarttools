/* ============================================================
   SmartTools — shared UI helpers
   ============================================================ */
(function () {
  "use strict";

  var toastEl = null;
  function STToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }
  window.STToast = STToast;

  // Money / number formatting (en-US default; swap locale when i18n ships)
  function fmt(n, opt) {
    opt = opt || {};
    if (!isFinite(n)) return "--";
    return new Intl.NumberFormat(opt.locale || "en-US", {
      minimumFractionDigits: opt.min != null ? opt.min : 2,
      maximumFractionDigits: opt.max != null ? opt.max : 2
    }).format(n);
  }
  function money(n, cur) {
    return (cur || "$") + fmt(n, { min: 2, max: 2 });
  }
  window.STFmt = { fmt: fmt, money: money };

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); resolve(); }
      catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  window.STCopy = copyText;

  // Read numeric query params (for Share Link restore)
  function queryParams() {
    var out = {};
    new URLSearchParams(location.search).forEach(function (v, k) { out[k] = v; });
    return out;
  }
  window.STQuery = queryParams;

  // Build Share Link from an object of params, copy to clipboard
  function shareLink(params) {
    var url = new URL(location.href);
    url.search = "";
    Object.keys(params).forEach(function (k) {
      if (params[k] !== "" && params[k] != null) url.searchParams.set(k, params[k]);
    });
    url.hash = "tool";
    copyText(url.toString()).then(function () {
      STToast("Share link copied to clipboard");
    }).catch(function () {
      STToast("Could not copy link");
    });
  }
  window.STShare = shareLink;

  // Mobile menu toggle
  function initMobileMenu() {
    var btn = document.querySelector(".mobile-menu-btn");
    var nav = document.querySelector(".main-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", function () { nav.classList.toggle("mobile-open"); });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("mobile-open"); });
  }

  // Advanced options disclosure
  function initAdvanced() {
    var t = document.querySelector(".advanced-toggle");
    var b = document.querySelector(".advanced-body");
    if (!t || !b) return;
    t.addEventListener("click", function () {
      var open = b.classList.toggle("open");
      t.textContent = (open ? "▾ Hide" : "▸ Show") + " advanced options";
    });
  }

  // FAQ accordion
  function initFaq() {
    document.querySelectorAll(".faq-q").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.closest(".faq-item").classList.toggle("open");
      });
    });
  }

  // Smooth scroll for in-page #tool anchors (reinforce native scroll-behavior)
  function initAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href").slice(1);
        var target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", "#" + id);
      });
    });
  }

  // Adsterra placeholder: replace .ad-box innerHTML with your Adsterra script/iframe.
  // Keep min-height on .ad-slot to prevent CLS (section 4).
  function initAdSlots() {
    document.querySelectorAll(".ad-slot").forEach(function (slot) {
      var box = slot.querySelector(".ad-box");
      if (!box) return;
      if (!box.textContent.trim()) {
        box.innerHTML = '<span>Adsterra ' + (slot.getAttribute("data-ad") || "banner") + " slot</span>";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFaq();
    initAnchors();
    initAdSlots();
    initMobileMenu();
    initAdvanced();
  });
})();
