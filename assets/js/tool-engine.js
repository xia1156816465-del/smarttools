/* ============================================================
   SmartTools — generic tool engine (SignResizer form)
   Preset card matrix + scenario quick-reference, live recalc,
   copy/share/clear, URL restore
   ============================================================ */
(function () {
  "use strict";

  var defs = window.TOOL_DEFS || {};
  var slug = document.body.getAttribute("data-tool");
  var DEF = defs[slug];
  if (!DEF) return;

  var byId = function (id) { return document.getElementById(id); };
  var ICONS = ["📌", "⚡", "🎯", "📊", "💡", "🔧", "✅", "🌟"];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderFields() {
    var box = byId("tool-fields");
    box.innerHTML = "";
    DEF.fields.forEach(function (f) {
      var field = el("div", "field" + (f.wide ? " field-wide" : ""));
      var label = el("label", null, f.label);
      label.setAttribute("for", "in-" + f.id);
      field.appendChild(label);

      var wrap = el("div", "input-wrap");
      if (f.prefix) wrap.classList.add("has-prefix");
      if (f.suffix) wrap.classList.add("has-suffix");

      if (f.type === "select") {
        var sel = el("select");
        sel.id = "in-" + f.id;
        sel.setAttribute("data-field", f.id);
        sel.style.cssText = "width:100%;padding:9px 12px;background:var(--bg-page);border:1px solid var(--border-neutral);border-radius:var(--radius-sm);font-size:14px;outline:none;";
        f.options.forEach(function (o) {
          var opt = el("option", null, o[1]);
          opt.value = o[0];
          sel.appendChild(opt);
        });
        wrap.appendChild(sel);
      } else {
        if (f.prefix) wrap.appendChild(el("span", "input-prefix", f.prefix));
        var inp = el("input");
        inp.id = "in-" + f.id;
        inp.setAttribute("data-field", f.id);
        inp.type = f.type === "text" ? "text" : "number";
        if (f.type !== "text") {
          inp.setAttribute("inputmode", "decimal");
          if (f.min != null) inp.min = f.min;
          if (f.max != null) inp.max = f.max;
          if (f.step != null) inp.step = f.step;
        }
        inp.placeholder = f.def != null ? String(f.def) : "";
        wrap.appendChild(inp);
        if (f.suffix) wrap.appendChild(el("span", "input-suffix", f.suffix));
      }
      field.appendChild(wrap);
      box.appendChild(field);
    });
  }

  // Spec summary from preset values: e.g. "30% · 8.25%"
  function specOf(values) {
    var keys = Object.keys(values);
    var parts = [];
    for (var i = 1; i < keys.length; i++) {
      var val = values[keys[i]];
      if (typeof val === "string" && isNaN(Number(val))) val = val.replace(/^(add|remove|compound|discounted|original)$/i, "");
      if (val === "" || val == null) continue;
      var suffix = keys[i].match(/rate|tax|pct|discount|markup|swr|ret|tip/i) ? "%" : "";
      parts.push(String(val) + suffix);
    }
    return parts.slice(0, 3).join(" · ") || "Pre-filled example";
  }

  function renderPresets() {
    var box = byId("tool-presets");
    box.innerHTML = "";
    if (!DEF.presets || !DEF.presets.length) { box.style.display = "none"; return; }
    DEF.presets.forEach(function (p, idx) {
      var b = el("button", "preset-card");
      b.type = "button";
      b.setAttribute("data-preset", String(idx));
      var ico = el("span", "p-ico", idx === 0 ? (DEF.icon || "📌") : ICONS[idx % ICONS.length]);
      var txt = el("span", "p-text");
      txt.appendChild(el("span", "p-name", p.name));
      txt.appendChild(el("span", "p-spec", specOf(p.values)));
      b.appendChild(ico);
      b.appendChild(txt);
      box.appendChild(b);
    });
  }

  function setActive(idx) {
    document.querySelectorAll("#tool-presets .preset-card").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-preset") === String(idx));
    });
  }

  function readValues() {
    var v = {};
    DEF.fields.forEach(function (f) {
      var node = byId("in-" + f.id);
      v[f.id] = node ? node.value : "";
    });
    return v;
  }

  function fill(values, presetIdx) {
    DEF.fields.forEach(function (f) {
      var node = byId("in-" + f.id);
      if (!node) return;
      node.value = values[f.id] != null ? values[f.id] : (f.def != null ? f.def : "");
    });
    setActive(presetIdx);
  }

  function computeAndRender() {
    var r = DEF.compute(readValues());
    byId("res-value").textContent = r.value;
    byId("res-sub").textContent = r.sub;
    var html = "";
    (r.rows || []).forEach(function (row) {
      html += '<tr><td>' + row[0] + '</td><td class="' + (row[2] || "") + '">' + row[1] + "</td></tr>";
    });
    if (r.highlight) {
      html += '<tr class="highlight"><td>' + r.highlight[0] + "</td><td>" + r.highlight[1] + "</td></tr>";
    }
    byId("res-table").innerHTML = html;
    return r;
  }

  function init() {
    renderFields();
    renderPresets();

    var q = window.STQuery();
    var start = {}, hasQuery = false, presetIdx = null;
    DEF.fields.forEach(function (f) {
      if (q[f.id] != null) { start[f.id] = q[f.id]; hasQuery = true; }
    });
    if (!hasQuery && DEF.presets && DEF.presets.length) {
      start = DEF.presets[0].values;
      presetIdx = 0;
    }
    DEF.fields.forEach(function (f) {
      if (start[f.id] == null) start[f.id] = f.def != null ? f.def : "";
    });
    fill(start, presetIdx);

    // Live recalc
    ["input", "change"].forEach(function (ev) {
      byId("tool-fields").addEventListener(ev, function () {
        setActive(null);
        computeAndRender();
      });
    });

    // Preset card matrix
    document.querySelectorAll("#tool-presets .preset-card").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = +b.getAttribute("data-preset");
        fill(DEF.presets[idx].values, idx);
        computeAndRender();
      });
    });

    // Scenario quick-reference "Use this preset →"
    document.querySelectorAll(".scenario-use").forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = +b.getAttribute("data-scenario");
        if (!DEF.presets || !DEF.presets[idx]) return;
        fill(DEF.presets[idx].values, idx);
        computeAndRender();
        byId("tool").scrollIntoView({ behavior: "smooth", block: "start" });
        window.STToast("Preset applied: " + b.getAttribute("data-label"));
      });
    });

    // Action bar
    byId("act-sample").addEventListener("click", function () {
      var s = {};
      DEF.fields.forEach(function (f) { s[f.id] = f.def != null ? f.def : ""; });
      fill(s, DEF.presets && DEF.presets.length ? 0 : null);
      computeAndRender();
      window.STToast("Sample loaded");
    });
    byId("act-clear").addEventListener("click", function () {
      var s = {};
      DEF.fields.forEach(function (f) { s[f.id] = ""; });
      fill(s, null);
      computeAndRender();
      window.STToast("Cleared");
    });
    byId("act-copy").addEventListener("click", function () {
      var r = computeAndRender();
      window.STCopy((r.summary || []).join("\n")).then(function () { window.STToast("Summary copied"); });
    });
    byId("act-share").addEventListener("click", function () { window.STShare(readValues()); });

    computeAndRender();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
