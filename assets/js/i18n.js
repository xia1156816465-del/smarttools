/* ============================================================
   SmartTools i18n — 37 languages, phased rollout (5.1 / 5.2)
   P0: en live | P1/P2/P3: pre-listed, "Soon" until translated
   ============================================================ */

(function () {
  "use strict";

  // Full 37-language registry from the requirements doc (5.2)
  var LANGS = [
    { code: "en", native: "English",        zh: "英语",       flag: "\uD83C\uDDFA\uD83C\uDDE6", dir: "ltr", batch: "P0" },
    { code: "es", native: "Español",        zh: "西班牙语",   flag: "\uD83C\uDDEA\uD83C\uDDF8", dir: "ltr", batch: "P1" },
    { code: "de", native: "Deutsch",        zh: "德语",       flag: "\uD83C\uDDE9\uD83C\uDDEA", dir: "ltr", batch: "P1" },
    { code: "ja", native: "日本語",          zh: "日语",       flag: "\uD83C\uDDEF\uD83C\uDDF5", dir: "ltr", batch: "P1" },
    { code: "fr", native: "Français",       zh: "法语",       flag: "\uD83C\uDDEB\uD83C\uDDF7", dir: "ltr", batch: "P1" },
    { code: "pt", native: "Português",      zh: "葡萄牙语",   flag: "\uD83C\uDDF5\uD83C\uDDF9", dir: "ltr", batch: "P1" },
    { code: "zh", native: "中文",           zh: "中文",       flag: "\uD83C\uDDF0\uD83C\uDDF7", dir: "ltr", batch: "P1" },
    { code: "ko", native: "한국어",          zh: "韩语",       flag: "\uD83C\uDDF0\uD83C\uDDF7", dir: "ltr", batch: "P1" },
    { code: "ru", native: "Русский",        zh: "俄语",       flag: "\uD83C\uDDF7\uD83C\uDDFA", dir: "ltr", batch: "P2" },
    { code: "it", native: "Italiano",       zh: "意大利语",   flag: "\uD83C\uDDEE\uD83C\uDDF9", dir: "ltr", batch: "P2" },
    { code: "nl", native: "Nederlands",     zh: "荷兰语",     flag: "\uD83C\uDDF3\uD83C\uDDF1", dir: "ltr", batch: "P2" },
    { code: "pl", native: "Polski",         zh: "波兰语",     flag: "\uD83C\uDDF5\uD83C\uDDF1", dir: "ltr", batch: "P2" },
    { code: "tr", native: "Türkçe",         zh: "土耳其语",   flag: "\uD83C\uDDF9\uD83C\uDDF7", dir: "ltr", batch: "P2" },
    { code: "vi", native: "Tiếng Việt",     zh: "越南语",     flag: "\uD83C\uDDFB\uD83C\uDDF3", dir: "ltr", batch: "P2" },
    { code: "id", native: "Bahasa Indonesia", zh: "印尼语",   flag: "\uD83C\uDDEE\uD83C\uDDE9", dir: "ltr", batch: "P2" },
    { code: "th", native: "ไทย",            zh: "泰语",       flag: "\uD83C\uDDF9\uD83C\uDDED", dir: "ltr", batch: "P2" },
    { code: "ar", native: "العربية",        zh: "阿拉伯语",   flag: "\uD83C\uDDF8\uD83C\uDDE6", dir: "rtl", batch: "P2" },
    { code: "fa", native: "فارسی",          zh: "波斯语",     flag: "\uD83C\uDDE7\uD83C\uDDEF", dir: "rtl", batch: "P3" },
    { code: "he", native: "עברית",          zh: "希伯来语",   flag: "\uD83C\uDDEE\uD83C\uDDF1", dir: "rtl", batch: "P3" },
    { code: "cs", native: "Čeština",        zh: "捷克语",     flag: "\uD83C\uDDE8\uD83C\uDDFA", dir: "ltr", batch: "P3" },
    { code: "uk", native: "Українська",     zh: "乌克兰语",   flag: "\uD83C\uDDFA\uD83C\uDDE6", dir: "ltr", batch: "P3" },
    { code: "hu", native: "Magyar",         zh: "匈牙利语",   flag: "\uD83C\uDDED\uD83C\uDDFA", dir: "ltr", batch: "P3" },
    { code: "sv", native: "Svenska",        zh: "瑞典语",     flag: "\uD83C\uDDF8\uD83C\uDDEA", dir: "ltr", batch: "P3" },
    { code: "ro", native: "Română",         zh: "罗马尼亚语", flag: "\uD83C\uDDF7\uD83C\uDDE8", dir: "ltr", batch: "P3" },
    { code: "el", native: "Ελληνικά",       zh: "希腊语",     flag: "\uD83C\uDDEC\uD83C\uDDF7", dir: "ltr", batch: "P3" },
    { code: "da", native: "Dansk",          zh: "丹麦语",     flag: "\uD83C\uDDE9\uD83C\uDDF0", dir: "ltr", batch: "P3" },
    { code: "fi", native: "Suomi",          zh: "芬兰语",     flag: "\uD83C\uDDEB\uD83C\uDDEE", dir: "ltr", batch: "P3" },
    { code: "sk", native: "Slovenčina",     zh: "斯洛伐克语", flag: "\uD83C\uDDF8\uD83C\uDDF0", dir: "ltr", batch: "P3" },
    { code: "bg", native: "Български",      zh: "保加利亚语", flag: "\uD83C\uDDE7\uD83C\uDDE9", dir: "ltr", batch: "P3" },
    { code: "hr", native: "Hrvatski",       zh: "克罗地亚语", flag: "\uD83C\uDDED\uD83C\uDDF7", dir: "ltr", batch: "P3" },
    { code: "nb", native: "Norsk bokmål",   zh: "书面挪威语", flag: "\uD83C\uDDF3\uD83C\uDDF4", dir: "ltr", batch: "P3" },
    { code: "sr", native: "Српски",         zh: "塞尔维亚语", flag: "\uD83C\uDDF7\uD83C\uDDF8", dir: "ltr", batch: "P3" },
    { code: "lt", native: "Lietuvių",       zh: "立陶宛语",   flag: "\uD83C\uDDF1\uD83C\uDDF9", dir: "ltr", batch: "P3" },
    { code: "sl", native: "Slovenščina",    zh: "斯洛文尼亚语", flag: "\uD83C\uDDF8\uD83C\uDDEE", dir: "ltr", batch: "P3" },
    { code: "ca", native: "Català",         zh: "加泰罗尼亚语", flag: "\uD83C\uDDEA\uD83C\uDDF6", dir: "ltr", batch: "P3" },
    { code: "et", native: "Eesti",          zh: "爱沙尼亚语", flag: "\uD83C\uDDEA\uD83C\uDDEE", dir: "ltr", batch: "P3" },
    { code: "lv", native: "Latviešu",       zh: "拉脱维亚语", flag: "\uD83C\uDDF1\uD83C\uDDFB", dir: "ltr", batch: "P3" }
  ];

  // Only P0 is live in this phase. Add codes here as translations ship.
  var LIVE = ["en"];

  // Translation dictionary skeleton — en is complete for P0.
  var DICT = {
    en: {
      "nav.tool": "Tool", "nav.tax": "Tax & Pricing", "nav.loans": "Loans",
      "nav.investing": "Investing", "nav.math": "Math", "nav.home": "All Tools",
      "hero.jump": "Jump to Tool", "presets.label": "Presets",
      "action.sample": "Load Sample", "action.copy": "Copy Summary",
      "action.share": "Share Link", "action.clear": "Clear",
      "ad.label": "Advertisement", "related.title": "Related Tools",
      "how.title": "How it works", "faq.title": "Frequently Asked Questions",
      "filter.all": "All", "filter.search": "Search tools...",
      "filter.empty": "No tools match your search."
    }
  };

  function currentLang() {
    // Subdirectory routing: /{lang}/... (5.1)
    var seg = (location.pathname.split("/").filter(Boolean)[0] || "").toLowerCase();
    var found = LANGS.find(function (l) { return l.code === seg; });
    if (found && LIVE.indexOf(found.code) !== -1) return found.code;
    return "en";
  }

  function applyLang(code) {
    var meta = LANGS.find(function (l) { return l.code === code; }) || LANGS[0];
    document.documentElement.setAttribute("lang", meta.code);
    document.documentElement.setAttribute("dir", meta.dir); // RTL for fa/ar/he
    // Translate any tagged nodes when a dictionary exists
    var d = DICT[meta.code] || DICT.en;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (d[key]) el.textContent = d[key];
    });
  }

  function langHref(code) {
    // Rewrite the leading language segment while keeping the rest of the path
    var parts = location.pathname.split("/");
    var first = parts[1] || "";
    if (LANGS.some(function (l) { return l.code === first.toLowerCase(); })) {
      parts.splice(1, 1);
    }
    var rest = parts.join("/").replace(/^\/+/, "");
    var prefix = code === "en" ? "" : code + "/";
    return "/" + prefix + rest + location.search + location.hash;
  }

  function buildSwitcher() {
    var btn = document.getElementById("lang-btn");
    var menu = document.getElementById("lang-menu");
    if (!btn || !menu) return;
    var cur = currentLang();
    var curMeta = LANGS.find(function (l) { return l.code === cur; }) || LANGS[0];
    btn.innerHTML =
      '<span class="lang-flag">' + curMeta.flag + '</span>' +
      '<span>' + curMeta.native + '</span>' +
      '<span class="lang-caret">▼</span>';
    btn.setAttribute("aria-label", "Change language");

    var html = "";
    var groups = [
      { key: "P0", title: "Live now" },
      { key: "P1", title: "Coming soon · Batch 1" },
      { key: "P2", title: "Planned · Batch 2" },
      { key: "P3", title: "Planned · Batch 3" }
    ];
    groups.forEach(function (g) {
      html += '<div class="lang-group-title">' + g.title + "</div>";
      LANGS.filter(function (l) { return l.batch === g.key; }).forEach(function (l) {
        var live = LIVE.indexOf(l.code) !== -1;
        var isCur = l.code === cur;
        html += '<button type="button" class="lang-item' +
          (isCur ? " current" : "") + (live ? "" : " soon") +
          '" data-code="' + l.code + '"' + (live ? "" : " disabled") + ">" +
          '<span class="lang-flag">' + l.flag + "</span>" +
          "<span>" + l.native + "</span>" +
          (isCur ? '<span class="check">✓</span>' :
            (live ? "" : '<span class="soon-tag">' + l.batch + "</span>")) +
          "</button>";
      });
    });
    menu.innerHTML = html;

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      menu.classList.toggle("open");
    });
    document.addEventListener("click", function () { menu.classList.remove("open"); });
    menu.addEventListener("click", function (e) {
      var item = e.target.closest(".lang-item");
      if (!item || item.disabled) return;
      var code = item.getAttribute("data-code");
      if (code === cur) { menu.classList.remove("open"); return; }
      // In P0, en is the only live target; notify for future batches.
      if (LIVE.indexOf(code) === -1) {
        if (window.STToast) window.STToast("This language is coming in " + item.getAttribute("data-code").toUpperCase() + ".");
        return;
      }
      location.href = langHref(code);
    });
  }

  function init() {
    applyLang(currentLang());
    buildSwitcher();
  }

  window.STI18n = { LANGS: LANGS, LIVE: LIVE, DICT: DICT, currentLang: currentLang, applyLang: applyLang, langHref: langHref, init: init };
  document.addEventListener("DOMContentLoaded", init);
})();
