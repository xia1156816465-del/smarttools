/* ============================================================
   SmartTools — static page generator (SignResizer form)
   Reads assets/js/tool-defs.js and emits one static HTML page
   per tool + the categorized index.html.
   Run: node build.js
   ============================================================ */
const fs = require("fs");
const path = require("path");

require("./assets/js/tool-defs.js");
const DEFS = globalThis.TOOL_DEFS;
const ROOT = __dirname;
const SITE = "https://smarttools.run";

const CATS = {
  "tax-pricing":    { label: "Tax & Pricing",   id: "tax-pricing",   icon: "🏷️" },
  "loans-housing":  { label: "Loans & Housing", id: "loans-housing", icon: "🏠" },
  "investing":      { label: "Investing",       id: "investing",     icon: "📈" },
  "everyday-math":  { label: "Everyday Math",   id: "everyday-math", icon: "📐" }
};

const FEATURED = [
  "final-price-calculator", "split-bill-calculator", "salary-calculator",
  "compound-interest-calculator", "fire-calculator", "tax-exclusive-calculator",
  "average-calculator", "loan-payment-calculator"
];

const WAVE = `<svg class="hero-wave" viewBox="0 0 1440 46" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46L360 12C720 -22 1080 34 1440 8V46H0Z" fill="#FFFDF2"/></svg>`;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function shortName(t) {
  return t.replace(/ Calculator.*/, "").replace(/ \(.*\)/, "");
}

function header() {
  return `  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="index.html"><span class="brand-mark">🧮</span><span>Smart<span style="color:var(--cta-hover)">Tools</span></span></a>
      <nav class="main-nav" aria-label="Main navigation">
        <a href="index.html">All Tools</a>
        <a href="index.html#tax-pricing">Tax &amp; Pricing</a>
        <a href="index.html#loans-housing">Loans</a>
        <a href="index.html#investing">Investing</a>
        <a href="#scenarios">Scenarios</a>
        <a href="#how-it-works">How It Works</a>
        <a href="#faq">FAQ</a>
        <a class="nav-cta" href="#tool">Calculate Now →</a>
      </nav>
      <div class="lang-switch">
        <button type="button" class="lang-btn" id="lang-btn" aria-haspopup="true"></button>
        <div class="lang-menu" id="lang-menu"></div>
      </div>
      <button type="button" class="mobile-menu-btn" aria-label="Open menu">☰</button>
    </div>
  </header>`;
}

function hero(o) {
  const badges = (o.badges || []).map(b => `<span class="hero-badge">${esc(b)}</span>`).join("\n        ");
  return `  <section class="hero">
    <div class="hero-inner">
      <h1>${esc(o.h1)}</h1>
      <p class="hero-sub">${esc(o.sub)}</p>
      <div class="hero-badges-row">
        ${badges}
      </div>
      <div class="hero-cta-wrap">
        <a class="btn btn-primary btn-lg" href="${o.ctaHref || "#tool"}">${esc(o.ctaText || "Jump to Tool →")}</a>
      </div>
      <div class="hero-checks"><span>100% Free</span><span>100% On-Device</span><span>Instant Result</span><span>No Sign-Up</span></div>
    </div>
    <div class="hero-ad">Advertisement</div>
    ${WAVE}
  </section>`;
}

function footer() {
  return `  <footer class="site-footer">
    <div class="footer-inner">
      <span>© 2026 SmartTools.run · Simple, fast, free calculators.</span>
      <div class="footer-links">
        <a href="index.html">All Tools</a>
        <a href="#tool">Tool</a>
        <a href="final-price-calculator.html">Final Price</a>
        <a href="#faq">FAQ</a>
        <a href="#" data-ad-pop>Support us</a>
      </div>
    </div>
  </footer>`;
}

function related(currentSlug) {
  const cur = DEFS[currentSlug];
  const pool = Object.keys(DEFS)
    .filter(k => k !== currentSlug)
    .sort((a, b) => (DEFS[b].category === cur.category) - (DEFS[a].category === cur.category));
  const picks = pool.slice(0, 3);
  if (!picks.includes("final-price-calculator")) picks.push("final-price-calculator");
  return picks.slice(0, 4).map(k => {
    const d = DEFS[k] || { icon: "🧮", title: "Final Price After Discount & Tax", category: "tax-pricing" };
    return `        <a class="tool-mini" href="${k}.html"><span class="mini-ico">${d.icon}</span><span class="mini-name">${esc(shortName(d.title))}</span><span class="mini-desc">${esc(CATS[d.category].label)}</span></a>`;
  }).join("\n");
}

function faqHtml(faqs) {
  return faqs.map((q, i) => `        <div class="faq-item${i === 0 ? " open" : ""}">
          <button type="button" class="faq-q">${esc(q[0])} <span class="faq-arrow">+</span></button>
          <div class="faq-a">${esc(q[1])}</div>
        </div>`).join("\n");
}

function specOf(values) {
  const keys = Object.keys(values);
  const parts = [];
  for (let i = 1; i < keys.length; i++) {
    let val = values[keys[i]];
    if (typeof val === "string" && isNaN(Number(val))) val = val.replace(/^(add|remove|compound|discounted|original)$/i, "");
    if (val === "" || val == null) continue;
    const suffix = /rate|tax|pct|discount|markup|swr|ret|tip/i.test(keys[i]) ? "%" : "";
    parts.push(String(val) + suffix);
  }
  return parts.slice(0, 3).join(" · ") || "Pre-filled example";
}

// SignResizer-style "Scenario Quick Reference" matrix built from presets
function scenarioMatrix(d) {
  const icons = ["📌", "⚡", "🎯", "📊", "💡", "🔧"];
  const presets = d.presets || [];
  const cards = presets.map((p, idx) => {
    const ico = idx === 0 ? (d.icon || "📌") : icons[idx % icons.length];
    const firstKey = Object.keys(p.values)[0];
    const specs = Object.keys(p.values).slice(0, 4).map(k => {
      const suffix = /rate|tax|pct|discount|markup|swr|ret|tip/i.test(k) ? "%" : "";
      return `            <li><span class="spec-k">${esc(k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()))}</span> ${esc(String(p.values[k]) + suffix)}</li>`;
    }).join("\n");
    return `        <div class="scenario-card">
          <div class="sc-head"><span class="sc-ico">${ico}</span><div><div class="sc-name">${esc(p.name)}</div><div class="sc-sub">${esc(firstKey)} · ${esc(specOf(p.values))}</div></div></div>
          <ul class="scenario-specs">
${specs}
          </ul>
          <button type="button" class="scenario-use" data-scenario="${idx}" data-label="${esc(p.name)}">Use this preset <span>→</span></button>
        </div>`;
  }).join("\n");
  return `    <section class="section" id="scenarios">
      <h2 class="section-title">Common Scenarios &amp; Quick Reference</h2>
      <p class="section-sub">Ready-to-use examples for this calculator. Tap any card to load it straight into the tool above.</p>
      <div class="scenario-grid">
${cards}
      </div>
    </section>`;
}

function toolPage(slug) {
  const d = DEFS[slug];
  const canon = `${SITE}/${slug}.html`;
  const cat = CATS[d.category];
  const badgeList = (d.presets || []).slice(0, 6).map(p => p.name.split("·")[0].trim());
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(d.title)} | SmartTools</title>
  <meta name="description" content="${esc(d.desc)}">
  <link rel="canonical" href="${canon}">
  <link rel="alternate" hreflang="x-default" href="${canon}">
  <link rel="alternate" hreflang="en" href="${canon}">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body data-tool="${slug}">

${header()}

${hero({
  h1: d.h1,
  sub: d.desc,
  badges: badgeList.length ? badgeList : [cat.label, "Free", "On-Device"],
  ctaText: "Open Calculator →"
})}

  <main class="wrap">
    <section class="tool-section" id="tool">
      <div class="tool-card">
        <div class="tool-card-head">
          <h2 class="tool-card-title"><span class="dot"></span>${esc(d.title)}</h2>
        </div>

        <div class="step-block">
          <div class="step-head">
            <span class="step-num">1</span>
            <div class="step-titles">
              <h3>Select a Preset</h3>
              <p>Choose a ready-made scenario, then fine-tune the values below.</p>
            </div>
          </div>
          <div class="preset-grid" id="tool-presets"></div>
        </div>

        <div class="step-divider"></div>

        <div class="step-block">
          <div class="step-head">
            <span class="step-num">2</span>
            <div class="step-titles">
              <h3>Enter Your Numbers</h3>
              <p>Results update instantly as you type. All calculations stay on your device.</p>
            </div>
          </div>
          <div class="tool-grid">
            <div>
              <h4 class="panel-title">Your Inputs</h4>
              <div id="tool-fields"></div>
            </div>
            <div>
              <h4 class="panel-title">Result</h4>
              <div class="result-panel">
                <div class="hero-result">
                  <div class="label">Result</div>
                  <div class="value" id="res-value">--</div>
                  <div class="sub" id="res-sub">--</div>
                </div>
                <table class="result-table"><tbody id="res-table"></tbody></table>
              </div>
            </div>
          </div>

          <div class="action-bar">
            <button type="button" class="btn btn-sm" id="act-sample">Load Sample</button>
            <button type="button" class="btn btn-sm" id="act-copy">Copy Summary</button>
            <button type="button" class="btn btn-sm" id="act-share">Share Link</button>
            <button type="button" class="btn btn-sm" id="act-clear">Clear</button>
          </div>
        </div>
      </div>
    </section>

    <div class="ad-slot" data-ad="728x90">
      <div class="ad-label">Advertisement</div>
      <div class="ad-box"><script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/5dbef5c2dcb5e44f3daa48cd0acdc19d"></script>
      <div id="container-5dbef5c2dcb5e44f3daa48cd0acdc19d"></div></div>
    </div>

${scenarioMatrix(d)}

    <section class="section" id="how-it-works">
      <h2 class="section-title">How It Works</h2>
      <div class="steps">
        <div class="step"><span class="step-num-sm">1</span><h4>Pick a preset</h4><p>Start from a real example or tap a scenario card below the tool.</p></div>
        <div class="step"><span class="step-num-sm">2</span><h4>Adjust your numbers</h4><p>Enter your own values — the result recalculates instantly as you type.</p></div>
        <div class="step"><span class="step-num-sm">3</span><h4>Copy or share</h4><p>Grab a plain-text summary or a shareable link with your inputs baked in.</p></div>
      </div>
      <div class="info-box">
        <h4>Formula &amp; notes</h4>
        <div class="formula">${esc(d.formula)}</div>
        <ul><li>All calculations run locally in your browser. Nothing you type is uploaded or stored.</li></ul>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">Related Tools</h2>
      <p class="section-sub">More ${esc(cat.label.toLowerCase())} calculators — explore without leaving SmartTools.</p>
      <div class="related-grid">
${related(slug)}
      </div>
    </section>

    <section class="section" id="faq">
      <h2 class="section-title">Frequently Asked Questions</h2>
      <div class="faq-list">
${faqHtml(d.faqs)}
      </div>
    </section>

    <div class="ad-slot" data-ad="300x250">
      <div class="ad-label">Advertisement</div>
      <div class="ad-box"><script>
  atOptions = {
    'key' : '85e52c201d8156ecc9d894ae62779705',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
      <script data-cfasync="false" src="https://bauval.org/22/85e52c201d8156ecc9d894ae62779705"></script></div>
    </div>
  </main>

${footer()}

  <script src="assets/js/common.js"></script>
  <script src="assets/js/i18n.js"></script>
  <script src="assets/js/tool-defs.js"></script>
  <script src="assets/js/tool-engine.js"></script>
  <script src="assets/js/ads.js"></script>
</body>
</html>
`;
}

function cardHtml(slug, featured) {
  const isCore = slug === "final-price-calculator";
  const d = isCore
    ? { title: "Final Price After Discount & Tax", desc: "Exact checkout price with discount + sales tax breakdown.", icon: "🧮", category: "tax-pricing" }
    : DEFS[slug];
  return `        <a class="tool-card-link${featured ? " featured" : ""}" href="${slug}.html" data-slug="${slug}" data-cat="${d.category}" data-name="${esc(d.title.toLowerCase())}" data-desc="${esc(d.desc.toLowerCase())}">
          ${featured ? '<span class="card-flag">Popular</span>' : ""}
          <span class="card-ico">${d.icon}</span>
          <span class="card-name">${esc(shortName(d.title))}</span>
          <span class="card-desc">${esc(d.desc.split(".")[0])}.</span>
        </a>`;
}

function homePage() {
  const allSlugs = ["final-price-calculator", ...Object.keys(DEFS)];
  const featured = FEATURED.filter(s => allSlugs.includes(s));
  const featuredCards = featured.map(s => cardHtml(s, true)).join("\n");

  let catSections = "";
  Object.keys(CATS).forEach(ck => {
    const inCat = allSlugs.filter(s => (s === "final-price-calculator" ? "tax-pricing" : DEFS[s].category) === ck);
    catSections += `
    <div id="${CATS[ck].id}" data-category="${ck}">
      <div class="group-heading">${CATS[ck].icon} ${CATS[ck].label} <span class="pill">${inCat.length}</span></div>
      <div class="tool-grid-cards">
${inCat.map(s => cardHtml(s, featured.includes(s))).join("\n")}
      </div>
    </div>`;
  });

  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SmartTools — Free Instant Calculators for Tax, Loans, Investing &amp; Math</title>
  <meta name="description" content="Fast, free, privacy-first calculators for discount & tax, loans, mortgages, compound interest, FIRE, salary, averages and everyday math. Pre-filled examples, no sign-up.">
  <link rel="canonical" href="${SITE}/">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">
  <link rel="alternate" hreflang="en" href="${SITE}/">
  <link rel="stylesheet" href="assets/css/style.css">
</head>
<body data-page="home">

${header()}

${hero({
  pill: "Free Tools — No Registration Required",
  h1: "Free Calculators That Give You the Answer Instantly",
  sub: "Pick a tool, see a real example right away, and get a clear breakdown. Everything runs in your browser — no sign-up, no data collected.",
  badges: ["Final Price", "Split Bill", "Salary", "Compound Interest", "FIRE", "Loans", "Mortgage", "Average"],
  ctaText: "Try Final Price Calculator →",
  ctaHref: "final-price-calculator.html#tool"
})}

  <main class="wrap">
    <div class="filter-bar">
      <div class="cat-tabs" id="cat-tabs">
        <button type="button" class="cat-tab active" data-cat="all">All</button>
        <button type="button" class="cat-tab" data-cat="tax-pricing">Tax &amp; Pricing</button>
        <button type="button" class="cat-tab" data-cat="loans-housing">Loans &amp; Housing</button>
        <button type="button" class="cat-tab" data-cat="investing">Investing</button>
        <button type="button" class="cat-tab" data-cat="everyday-math">Everyday Math</button>
      </div>
      <div class="search-box">
        <span class="search-ico">🔍</span>
        <input type="search" id="tool-search" placeholder="Search tools..." aria-label="Search tools">
      </div>
    </div>

    <div id="popular" data-category="popular">
      <div class="group-heading">⭐ Most Popular <span class="pill">${featured.length}</span></div>
      <div class="tool-grid-cards">
${featuredCards}
      </div>
    </div>
${catSections}
    <div class="empty-state" id="empty-state">No tools match your search.</div>

    <div class="ad-slot" data-ad="728x90">
      <div class="ad-label">Advertisement</div>
      <div class="ad-box"><script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/5dbef5c2dcb5e44f3daa48cd0acdc19d"></script>
      <div id="container-5dbef5c2dcb5e44f3daa48cd0acdc19d"></div></div>
    </div>
  </main>

${footer()}

  <script>
    (function () {
      var tabs = document.querySelectorAll("#cat-tabs .cat-tab");
      var search = document.getElementById("tool-search");
      var groups = document.querySelectorAll("[data-category]");
      var empty = document.getElementById("empty-state");
      var activeCat = "all";

      function apply() {
        var q = (search.value || "").trim().toLowerCase();
        var anyVisible = false;
        groups.forEach(function (g) {
          var cat = g.getAttribute("data-category");
          var visibleCards = 0;
          g.querySelectorAll(".tool-card-link").forEach(function (c) {
            var matchCat = activeCat === "all" || c.getAttribute("data-cat") === activeCat;
            var matchQ = !q || (c.getAttribute("data-name") + " " + c.getAttribute("data-desc")).indexOf(q) !== -1;
            var show = matchCat && matchQ;
            c.style.display = show ? "" : "none";
            if (show) visibleCards++;
          });
          var showGroup = visibleCards > 0 && !(cat === "popular" && activeCat !== "all");
          g.style.display = showGroup ? "" : "none";
          if (showGroup) anyVisible = true;
        });
        empty.classList.toggle("show", !anyVisible);
      }

      tabs.forEach(function (t) {
        t.addEventListener("click", function () {
          tabs.forEach(function (x) { x.classList.remove("active"); });
          t.classList.add("active");
          activeCat = t.getAttribute("data-cat");
          apply();
        });
      });
      search.addEventListener("input", apply);
    })();
  </script>
  <script src="assets/js/common.js"></script>
  <script src="assets/js/i18n.js"></script>
  <script src="assets/js/ads.js"></script>
</body>
</html>
`;
}

// Output to a clean build directory to avoid file locks from preview services
var OUT = process.env.ST_OUT ? path.resolve(ROOT, process.env.ST_OUT) : ROOT;
fs.mkdirSync(OUT, { recursive: true });

function safeWrite(name, content) {
  var target = path.join(OUT, name);
  for (var i = 0; i < 5; i++) {
    try { fs.writeFileSync(target, content, "utf8"); return true; }
    catch (e) { if (e.code !== "EPERM" && e.code !== "EACCES") throw e; }
  }
  console.log("  [LOCKED, skipped] " + name);
  return false;
}

var locked = [];
Object.keys(DEFS).forEach(slug => {
  if (!safeWrite(slug + ".html", toolPage(slug))) locked.push(slug + ".html");
});
if (!safeWrite("index.html", homePage())) locked.push("index.html");

// Copy assets into OUT if building to a subdirectory (self-contained)
if (OUT !== ROOT) {
  fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
  // Copy the handcrafted core landing page (already in SignResizer form)
  fs.copyFileSync(path.join(ROOT, "final-price-calculator.html"), path.join(OUT, "final-price-calculator.html"));
}
console.log("Generated " + Object.keys(DEFS).length + " tool pages + index.html -> " + OUT + " (SignResizer form)");
if (locked.length) console.log("LOCKED FILES: " + locked.join(", "));
