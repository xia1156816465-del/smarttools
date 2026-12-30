/* ============================================================
   Final Price After Discount & Tax — SignResizer form
   Preset card matrix, scenario quick-reference, URL restore
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fmt = window.STFmt.fmt;
  var money = window.STFmt.money;

  var PRESETS = {
    blackfriday: { price: 199.99, discount: 30, tax: 8.25, base: "discounted" },
    clearance:   { price: 89.00,  discount: 50, tax: 7.00, base: "discounted" },
    retail:      { price: 49.99,  discount: 10, tax: 6.50, base: "discounted" },
    taxfree:     { price: 120.00, discount: 15, tax: 0.00, base: "discounted" }
  };
  var SAMPLE = PRESETS.blackfriday;

  // Scenario quick-reference matrix (SignResizer "Photo Size Requirements by Exam")
  var SCENARIOS = {
    blackfriday: { price: 199.99, discount: 30, tax: 8.25, base: "discounted" },
    clearance:   { price: 89.00,  discount: 50, tax: 7.00, base: "discounted" },
    ukvat:       { price: 120.00, discount: 15, tax: 20,   base: "discounted" },
    euvat:       { price: 59.00,  discount: 10, tax: 19,   base: "discounted" },
    canada:      { price: 80.00,  discount: 20, tax: 5,    base: "discounted" },
    taxfree:     { price: 120.00, discount: 15, tax: 0,    base: "discounted" }
  };

  function fill(p, key) {
    $("f-price").value = p.price;
    $("f-discount").value = p.discount;
    $("f-tax").value = p.tax;
    $("f-base").value = p.base;
    setActive(key);
  }

  function setActive(key) {
    document.querySelectorAll(".preset-card").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-preset") === key);
    });
  }

  function num(id) {
    var v = parseFloat($(id).value);
    return isFinite(v) ? v : 0;
  }

  function calc() {
    var price = Math.max(0, num("f-price"));
    var discount = Math.min(100, Math.max(0, num("f-discount")));
    var tax = Math.max(0, num("f-tax"));
    var base = $("f-base").value;

    var discountAmt = price * discount / 100;
    var subtotal = price - discountAmt;
    var taxBase = base === "original" ? price : subtotal;
    var taxAmt = taxBase * tax / 100;
    var final = subtotal + taxAmt;

    $("res-final").textContent = money(final);
    $("res-sub").textContent = "You save " + money(discountAmt) +
      " (" + fmt(discount, { min: 0, max: 1 }) + "% off) · " +
      fmt(tax, { min: 0, max: 2 }) + "% sales tax";

    var rows = [
      ["Original price", money(price), ""],
      ["Discount (" + fmt(discount, { min: 0, max: 1 }) + "%)", "-" + money(discountAmt), "neg"],
      ["Discounted subtotal", money(subtotal), ""],
      ["Sales tax (" + fmt(tax, { min: 0, max: 2 }) + "%) on " + (base === "original" ? "original" : "discounted"), "+" + money(taxAmt), "pos"],
      ["Total you save", money(discountAmt), "pos"]
    ];
    var html = "";
    rows.forEach(function (r) {
      html += '<tr><td>' + r[0] + '</td><td class="' + r[2] + '">' + r[1] + "</td></tr>";
    });
    html += '<tr class="highlight"><td>Final price</td><td>' + money(final) + "</td></tr>";
    $("res-table").innerHTML = html;

    return { price: price, discount: discount, tax: tax, base: base,
      discountAmt: discountAmt, subtotal: subtotal, taxAmt: taxAmt,
      final: final };
  }

  function summary(r) {
    return [
      "Final Price After Discount & Tax",
      "Original price: " + money(r.price),
      "Discount: " + fmt(r.discount, { min: 0, max: 1 }) + "% (-" + money(r.discountAmt) + ")",
      "Discounted subtotal: " + money(r.subtotal),
      "Sales tax: " + fmt(r.tax, { min: 0, max: 2 }) + "% (+" + money(r.taxAmt) + ")",
      "Final price: " + money(r.final),
      "Total saved: " + money(r.discountAmt)
    ].join("\n");
  }

  function params(r) { return { price: r.price, discount: r.discount, tax: r.tax, base: r.base }; }

  function init() {
    var q = window.STQuery();
    var start = SAMPLE, key = "blackfriday";
    if (q.price != null) {
      start = { price: parseFloat(q.price) || 0, discount: parseFloat(q.discount) || 0,
        tax: parseFloat(q.tax) || 0, base: q.base === "original" ? "original" : "discounted" };
      key = null;
    }
    Object.keys(PRESETS).forEach(function (k) { if (q.preset === k) { start = PRESETS[k]; key = k; } });
    fill(start, key);

    ["f-price", "f-discount", "f-tax", "f-base"].forEach(function (id) {
      $(id).addEventListener("input", function () { setActive(null); calc(); });
      $(id).addEventListener("change", function () { setActive(null); calc(); });
    });

    // Preset card matrix
    document.querySelectorAll(".preset-card").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-preset");
        fill(PRESETS[k], k);
        calc();
      });
    });

    // Scenario quick-reference "Use this preset →"
    document.querySelectorAll(".scenario-use").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-scenario");
        var p = SCENARIOS[k];
        if (!p) return;
        fill(p, PRESETS[k] ? k : null);
        calc();
        document.getElementById("tool").scrollIntoView({ behavior: "smooth", block: "start" });
        window.STToast("Preset applied: " + btn.getAttribute("data-label"));
      });
    });

    $("act-sample").addEventListener("click", function () {
      fill(SAMPLE, "blackfriday"); calc(); window.STToast("Sample loaded");
    });
    $("act-clear").addEventListener("click", function () {
      $("f-price").value = ""; $("f-discount").value = ""; $("f-tax").value = "";
      setActive(null); calc(); window.STToast("Cleared");
    });
    $("act-copy").addEventListener("click", function () {
      window.STCopy(summary(calc())).then(function () { window.STToast("Summary copied"); });
    });
    $("act-share").addEventListener("click", function () { window.STShare(params(calc())); });

    calc();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
