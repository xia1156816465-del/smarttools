/* ============================================================
   SmartTools — Adsterra popunder (direct link) safe handler
   Requirement §4: at most once per session, never before user
   interaction, triggered only by an explicit user click.
   ============================================================ */
(function () {
  "use strict";
  var KEY = "st_popunder_shown";
  var LINK = "https://araplhn.org/4/69b390cf1cfec72a4575ee22aed484d1";

  function shown() {
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function mark() {
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-ad-pop]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (shown()) {
          if (window.STToast) window.STToast("Thanks for supporting SmartTools");
          return;
        }
        mark();
        var w = window.open(LINK, "_blank", "noopener,noreferrer");
        if (!w && window.STToast) window.STToast("Please allow pop-ups to support us");
      });
    });
  });
})();
