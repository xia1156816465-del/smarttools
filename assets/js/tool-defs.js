/* ============================================================
   SmartTools — tool definitions (single source of truth)
   Used by tool-engine.js in browser and build.js at generation time
   ============================================================ */
(function (root) {
  "use strict";

  var F = function (n, d) { return Number(n).toFixed(d == null ? 2 : d); };
  function fmt(n, dec) {
    if (!isFinite(n)) return "--";
    return Number(n).toLocaleString("en-US", {
      minimumFractionDigits: dec == null ? 2 : dec,
      maximumFractionDigits: dec == null ? 2 : dec
    });
  }
  function money(n) { return "$" + fmt(n, 2); }

  var DEFS = {
    "tax-exclusive-calculator": {
      title: "Tax Exclusive Price Calculator",
      h1: "Tax Exclusive Price Calculator",
      desc: "Reverse a tax-inclusive price to find the amount before sales tax and the exact tax portion. Instant, private, pre-filled.",
      icon: "🧾", category: "tax-pricing",
      fields: [
        { id: "total", label: "Price including tax", type: "number", def: 108.25, min: 0, step: 0.01, prefix: "$" },
        { id: "rate", label: "Sales tax rate", type: "number", def: 8.25, min: 0, step: 0.01, suffix: "%" }
      ],
      presets: [
        { name: "US 8.25%", values: { total: 108.25, rate: 8.25 } },
        { name: "UK VAT 20%", values: { total: 120.00, rate: 20 } },
        { name: "EU 19%", values: { total: 119.00, rate: 19 } }
      ],
      compute: function (v) {
        var total = Math.max(0, +v.total || 0), r = Math.max(0, +v.rate || 0);
        var base = total / (1 + r / 100), tax = total - base;
        return {
          value: money(base),
          sub: "Tax portion: " + money(tax) + " · " + fmt(r, 2) + "% rate",
          rows: [
            ["Gross price (tax included)", money(total), ""],
            ["Tax rate", fmt(r, 2) + "%", ""],
            ["Tax amount", money(tax), "pos"],
            ["Net price (before tax)", money(base), ""]
          ],
          highlight: ["Price before tax", money(base)],
          summary: ["Tax Exclusive Price", "Gross: " + money(total), "Tax rate: " + fmt(r, 2) + "%", "Tax amount: " + money(tax), "Price before tax: " + money(base)]
        };
      },
      formula: "Price before tax = Tax-inclusive price ÷ (1 + Tax rate %)\nTax amount = Tax-inclusive price − Price before tax",
      faqs: [
        ["How do I find the price before tax?", "Divide the total you paid by (1 + tax rate as a decimal). For example, $108.25 at 8.25% tax gives $108.25 ÷ 1.0825 = $100.00 before tax."],
        ["Does this work with VAT and GST?", "Yes. VAT, GST and sales tax all use the same reverse calculation as long as the rate is a single percentage."]
      ]
    },

    "additional-tax-calculator": {
      title: "Additional Tax Calculator",
      h1: "Additional Tax Calculator",
      desc: "Stack a second tax on top of the first — ideal for combined state + local sales tax or layered fees. Pre-filled example included.",
      icon: "➕", category: "tax-pricing",
      fields: [
        { id: "price", label: "Base price", type: "number", def: 100, min: 0, step: 0.01, prefix: "$" },
        { id: "t1", label: "First tax rate", type: "number", def: 7, min: 0, step: 0.01, suffix: "%" },
        { id: "t2", label: "Additional tax rate", type: "number", def: 2.5, min: 0, step: 0.01, suffix: "%" },
        { id: "mode", label: "Apply second tax to", type: "select", def: "compound", options: [["compound", "Amount after first tax (compound)"], ["additive", "Original base (additive)"]] }
      ],
      presets: [
        { name: "State + Local", values: { price: 100, t1: 7, t2: 2.5, mode: "additive" } },
        { name: "Compound 10% + 5%", values: { price: 100, t1: 10, t2: 5, mode: "compound" } }
      ],
      compute: function (v) {
        var p = Math.max(0, +v.price || 0), a = Math.max(0, +v.t1 || 0), b = Math.max(0, +v.t2 || 0);
        var tax1 = p * a / 100;
        var base2 = v.mode === "additive" ? p : p + tax1;
        var tax2 = base2 * b / 100;
        var total = p + tax1 + tax2;
        return {
          value: money(total),
          sub: "Combined taxes: " + money(tax1 + tax2),
          rows: [
            ["Base price", money(p), ""],
            ["First tax (" + fmt(a, 2) + "%)", "+" + money(tax1), "pos"],
            ["Additional tax (" + fmt(b, 2) + "%)", "+" + money(tax2), "pos"],
            ["Total tax", money(tax1 + tax2), ""]
          ],
          highlight: ["Total with both taxes", money(total)],
          summary: ["Additional Tax Calculator", "Base: " + money(p), "First tax: " + money(tax1), "Additional tax: " + money(tax2), "Total: " + money(total)]
        };
      },
      formula: "Compound: Total = Price × (1 + t1%) × (1 + t2%)\nAdditive: Total = Price × (1 + t1% + t2%)",
      faqs: [
        ["What is the difference between compound and additive tax?", "Compound tax charges the second rate on the already-taxed amount; additive tax charges both rates on the original price. Most US state + local sales taxes are additive."],
        ["Can I add a third tax?", "Combine two rates into one first, then run the tool again, or use the additive mode and sum all rates into the second field."]
      ]
    },

    "discount-calculator": {
      title: "Discount Calculator",
      h1: "Discount Calculator",
      desc: "Find the sale price, amount saved and effective discount in one click. Includes ready-to-use presets and a shareable link.",
      icon: "🏷️", category: "tax-pricing",
      fields: [
        { id: "price", label: "Original price", type: "number", def: 149.99, min: 0, step: 0.01, prefix: "$" },
        { id: "pct", label: "Discount", type: "number", def: 25, min: 0, max: 100, step: 0.1, suffix: "%" }
      ],
      presets: [
        { name: "25% off", values: { price: 149.99, pct: 25 } },
        { name: "50% off", values: { price: 89.00, pct: 50 } },
        { name: "BOGO (50%)", values: { price: 40.00, pct: 50 } }
      ],
      compute: function (v) {
        var p = Math.max(0, +v.price || 0), d = Math.min(100, Math.max(0, +v.pct || 0));
        var saved = p * d / 100, sale = p - saved;
        return {
          value: money(sale),
          sub: "You save " + money(saved) + " (" + fmt(d, 1) + "% off)",
          rows: [["Original price", money(p), ""], ["Discount (" + fmt(d, 1) + "%)", "-" + money(saved), "neg"], ["You save", money(saved), "pos"]],
          highlight: ["Sale price", money(sale)],
          summary: ["Discount Calculator", "Original: " + money(p), "Discount: " + fmt(d, 1) + "%", "Saved: " + money(saved), "Sale price: " + money(sale)]
        };
      },
      formula: "Sale price = Original price × (1 − Discount %)\nAmount saved = Original price × Discount %",
      faqs: [
        ["How is the sale price calculated?", "We multiply the original price by (1 − discount percentage). A 25% discount on $149.99 gives $112.49."],
        ["Can I enter a fixed-dollar discount?", "Convert it to a percentage first: (discount ÷ original price) × 100, then enter that percentage."]
      ]
    },

    "vat-calculator": {
      title: "VAT Calculator",
      h1: "VAT Calculator (Add or Remove)",
      desc: "Add VAT to a net price or extract VAT from a gross price. Supports standard, reduced and zero rates with one-click presets.",
      icon: "🇪🇺", category: "tax-pricing",
      fields: [
        { id: "amount", label: "Amount", type: "number", def: 200, min: 0, step: 0.01, prefix: "$" },
        { id: "rate", label: "VAT rate", type: "number", def: 20, min: 0, step: 0.01, suffix: "%" },
        { id: "mode", label: "Calculation", type: "select", def: "add", options: [["add", "Add VAT to net price"], ["remove", "Remove VAT from gross price"]] }
      ],
      presets: [
        { name: "UK 20% add", values: { amount: 200, rate: 20, mode: "add" } },
        { name: "UK 20% remove", values: { amount: 240, rate: 20, mode: "remove" } },
        { name: "Reduced 5%", values: { amount: 100, rate: 5, mode: "add" } }
      ],
      compute: function (v) {
        var a = Math.max(0, +v.amount || 0), r = Math.max(0, +v.rate || 0);
        var net, vat, gross;
        if (v.mode === "remove") { gross = a; net = a / (1 + r / 100); vat = gross - net; }
        else { net = a; vat = a * r / 100; gross = a + vat; }
        return {
          value: money(gross),
          sub: "Net " + money(net) + " · VAT " + money(vat),
          rows: [["Net amount", money(net), ""], ["VAT (" + fmt(r, 2) + "%)", money(vat), "pos"]],
          highlight: ["Gross amount", money(gross)],
          summary: ["VAT Calculator", "Net: " + money(net), "VAT (" + fmt(r, 2) + "%): " + money(vat), "Gross: " + money(gross)]
        };
      },
      formula: "Add VAT: Gross = Net × (1 + rate%)\nRemove VAT: Net = Gross ÷ (1 + rate%)",
      faqs: [
        ["How do I remove VAT from a total?", "Choose 'Remove VAT from gross price' and enter the total including VAT. We divide by (1 + rate%) to get the net amount."],
        ["What VAT rates are common?", "UK standard is 20% (5% reduced), Germany 19% (7% reduced), France 20%, and many EU countries 20–25%. Enter any custom rate."]
      ]
    },

    "tip-calculator": {
      title: "Tip Calculator",
      h1: "Tip Calculator & Bill Splitter",
      desc: "Calculate tip, tax and the exact amount per person in seconds. Perfect for restaurants and group dining.",
      icon: "🍽️", category: "tax-pricing",
      fields: [
        { id: "bill", label: "Subtotal", type: "number", def: 86.50, min: 0, step: 0.01, prefix: "$" },
        { id: "tip", label: "Tip", type: "number", def: 18, min: 0, step: 0.5, suffix: "%" },
        { id: "tax", label: "Sales tax", type: "number", def: 8, min: 0, step: 0.01, suffix: "%" },
        { id: "people", label: "People", type: "number", def: 4, min: 1, step: 1 }
      ],
      presets: [
        { name: "Standard 18% · 4 people", values: { bill: 86.50, tip: 18, tax: 8, people: 4 } },
        { name: "Great service 22%", values: { bill: 120.00, tip: 22, tax: 8.5, people: 2 } },
        { name: "Quick 15%", values: { bill: 42.00, tip: 15, tax: 0, people: 1 } }
      ],
      compute: function (v) {
        var bill = Math.max(0, +v.bill || 0), tip = Math.max(0, +v.tip || 0), tax = Math.max(0, +v.tax || 0);
        var n = Math.max(1, Math.floor(+v.people || 1));
        var tipAmt = bill * tip / 100, taxAmt = bill * tax / 100, total = bill + tipAmt + taxAmt;
        return {
          value: money(total / n),
          sub: "Per person · " + n + (n === 1 ? " person" : " people") + " · total " + money(total),
          rows: [["Bill subtotal", money(bill), ""], ["Tip (" + fmt(tip, 1) + "%)", "+" + money(tipAmt), "pos"], ["Tax (" + fmt(tax, 2) + "%)", "+" + money(taxAmt), "pos"], ["Tip amount", money(tipAmt), ""]],
          highlight: ["Total per person", money(total / n)],
          summary: ["Tip Calculator", "Bill: " + money(bill), "Tip: " + money(tipAmt), "Tax: " + money(taxAmt), "Total: " + money(total), "Per person (" + n + "): " + money(total / n)]
        };
      },
      formula: "Tip = Subtotal × Tip %\nTotal = Subtotal + Tip + Tax\nPer person = Total ÷ Number of people",
      faqs: [
        ["Is the tip calculated before or after tax?", "This tool calculates the tip on the pre-tax subtotal, which is the standard convention. You can set tax to 0 if tax is already included."],
        ["How much should I tip?", "In the US, 15–20% is standard for table service, 20%+ for exceptional service, and 10–15% for takeout or counter service."]
      ]
    },

    "profit-margin-calculator": {
      title: "Profit Margin Calculator",
      h1: "Profit Margin Calculator",
      desc: "Work out gross profit, margin percentage and markup from cost and selling price. Essential for pricing decisions.",
      icon: "📈", category: "tax-pricing",
      fields: [
        { id: "cost", label: "Cost", type: "number", def: 60, min: 0, step: 0.01, prefix: "$" },
        { id: "price", label: "Selling price", type: "number", def: 100, min: 0, step: 0.01, prefix: "$" }
      ],
      presets: [
        { name: "40% margin", values: { cost: 60, price: 100 } },
        { name: "50% margin", values: { cost: 50, price: 100 } },
        { name: "Thin 20%", values: { cost: 80, price: 100 } }
      ],
      compute: function (v) {
        var c = Math.max(0, +v.cost || 0), p = Math.max(0, +v.price || 0);
        var profit = p - c, margin = p > 0 ? profit / p * 100 : 0, markup = c > 0 ? profit / c * 100 : 0;
        return {
          value: fmt(margin, 2) + "%",
          sub: "Gross profit " + money(profit) + " · markup " + fmt(markup, 2) + "%",
          rows: [["Cost", money(c), ""], ["Selling price", money(p), ""], ["Gross profit", money(profit), profit >= 0 ? "pos" : "neg"], ["Markup on cost", fmt(markup, 2) + "%", ""]],
          highlight: ["Profit margin", fmt(margin, 2) + "%"],
          summary: ["Profit Margin Calculator", "Cost: " + money(c), "Price: " + money(p), "Profit: " + money(profit), "Margin: " + fmt(margin, 2) + "%", "Markup: " + fmt(markup, 2) + "%"]
        };
      },
      formula: "Gross profit = Selling price − Cost\nProfit margin = Gross profit ÷ Selling price × 100%\nMarkup = Gross profit ÷ Cost × 100%",
      faqs: [
        ["What is the difference between margin and markup?", "Margin is profit as a share of the selling price; markup is profit as a share of the cost. A 50% markup equals only a 33.3% margin."],
        ["What is a healthy profit margin?", "It varies by industry — retail often targets 30–50% gross margin, while software and digital products can exceed 70%."]
      ]
    },

    "markup-calculator": {
      title: "Markup Calculator",
      h1: "Markup Calculator (Cost to Price)",
      desc: "Turn a cost and a target markup into the right selling price, with profit and resulting margin shown live.",
      icon: "💰", category: "tax-pricing",
      fields: [
        { id: "cost", label: "Unit cost", type: "number", def: 40, min: 0, step: 0.01, prefix: "$" },
        { id: "markup", label: "Markup", type: "number", def: 50, min: 0, step: 0.5, suffix: "%" }
      ],
      presets: [
        { name: "50% markup", values: { cost: 40, markup: 50 } },
        { name: "100% (keystone)", values: { cost: 40, markup: 100 } },
        { name: "30% markup", values: { cost: 40, markup: 30 } }
      ],
      compute: function (v) {
        var c = Math.max(0, +v.cost || 0), m = Math.max(0, +v.markup || 0);
        var profit = c * m / 100, price = c + profit, margin = price > 0 ? profit / price * 100 : 0;
        return {
          value: money(price),
          sub: "Profit " + money(profit) + " · resulting margin " + fmt(margin, 2) + "%",
          rows: [["Cost", money(c), ""], ["Markup (" + fmt(m, 1) + "%)", "+" + money(profit), "pos"], ["Profit per unit", money(profit), ""]],
          highlight: ["Selling price", money(price)],
          summary: ["Markup Calculator", "Cost: " + money(c), "Markup: " + fmt(m, 1) + "%", "Profit: " + money(profit), "Selling price: " + money(price), "Margin: " + fmt(margin, 2) + "%"]
        };
      },
      formula: "Selling price = Cost × (1 + Markup %)\nResulting margin = Markup ÷ (1 + Markup) × 100%",
      faqs: [
        ["What is keystone pricing?", "A 100% markup — doubling the cost to set the retail price. It produces a 50% gross margin."],
        ["How do I hit a specific margin instead?", "Use our Profit Margin Calculator to solve for the selling price from a target margin."]
      ]
    },

    "loan-payment-calculator": {
      title: "Loan Payment Calculator",
      h1: "Loan Payment Calculator (Monthly)",
      desc: "Estimate monthly payments, total interest and payoff cost for any personal, auto or student loan. Pre-filled example.",
      icon: "🏦", category: "loans-housing",
      fields: [
        { id: "principal", label: "Loan amount", type: "number", def: 20000, min: 0, step: 100, prefix: "$" },
        { id: "rate", label: "Annual interest rate (APR)", type: "number", def: 6.5, min: 0, step: 0.05, suffix: "%" },
        { id: "years", label: "Term", type: "number", def: 5, min: 0.1, step: 1, suffix: "years" }
      ],
      presets: [
        { name: "Auto · $20k / 6.5% / 5y", values: { principal: 20000, rate: 6.5, years: 5 } },
        { name: "Personal · $10k / 11% / 3y", values: { principal: 10000, rate: 11, years: 3 } },
        { name: "0% promo", values: { principal: 12000, rate: 0, years: 2 } }
      ],
      compute: function (v) {
        var P = Math.max(0, +v.principal || 0), r = Math.max(0, +v.rate || 0), y = Math.max(0.1, +v.years || 1);
        var i = r / 1200, n = Math.round(y * 12);
        var pmt = i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
        var total = pmt * n, interest = total - P;
        return {
          value: money(pmt),
          sub: "per month · " + n + " payments · total interest " + money(interest),
          rows: [["Loan amount", money(P), ""], ["Monthly payment", money(pmt), ""], ["Number of payments", String(n), ""], ["Total interest", money(interest), "pos"], ["Total paid", money(total), ""]],
          highlight: ["Monthly payment", money(pmt)],
          summary: ["Loan Payment Calculator", "Loan: " + money(P), "APR: " + fmt(r, 2) + "%", "Term: " + fmt(y, 1) + " years", "Monthly payment: " + money(pmt), "Total interest: " + money(interest)]
        };
      },
      formula: "Monthly rate i = APR ÷ 12 ÷ 100\nMonthly payment = P × i ÷ (1 − (1 + i)^(−n))\nwhere n = term in months",
      faqs: [
        ["Does this include taxes and insurance?", "No — this calculates principal and interest only. For a home loan including property tax and insurance, use the Mortgage Calculator."],
        ["How does a higher APR affect my payment?", "Even a 1% APR increase can add hundreds over the life of a loan, especially on long terms. Compare offers before committing."]
      ]
    },

    "mortgage-calculator": {
      title: "Mortgage Calculator",
      h1: "Mortgage Calculator (PITI Estimate)",
      desc: "Estimate monthly principal & interest plus property tax and insurance, and see total interest over the loan term.",
      icon: "🏠", category: "loans-housing",
      fields: [
        { id: "home", label: "Home price", type: "number", def: 350000, min: 0, step: 1000, prefix: "$" },
        { id: "down", label: "Down payment", type: "number", def: 20, min: 0, max: 100, step: 0.5, suffix: "%" },
        { id: "rate", label: "Interest rate", type: "number", def: 6.25, min: 0, step: 0.05, suffix: "%" },
        { id: "years", label: "Term", type: "select", def: "30", options: [["30", "30 years"], ["20", "20 years"], ["15", "15 years"], ["10", "10 years"]] },
        { id: "tax", label: "Property tax / year", type: "number", def: 4200, min: 0, step: 100, prefix: "$" },
        { id: "ins", label: "Home insurance / year", type: "number", def: 1200, min: 0, step: 100, prefix: "$" }
      ],
      presets: [
        { name: "30y fixed · 20% down", values: { home: 350000, down: 20, rate: 6.25, years: "30", tax: 4200, ins: 1200 } },
        { name: "15y fixed · 20% down", values: { home: 350000, down: 20, rate: 5.75, years: "15", tax: 4200, ins: 1200 } },
        { name: "Low down 5%", values: { home: 300000, down: 5, rate: 6.5, years: "30", tax: 3600, ins: 1200 } }
      ],
      compute: function (v) {
        var home = Math.max(0, +v.home || 0), downPct = Math.min(100, Math.max(0, +v.down || 0));
        var r = Math.max(0, +v.rate || 0), y = +v.years || 30, tax = Math.max(0, +v.tax || 0), ins = Math.max(0, +v.ins || 0);
        var down = home * downPct / 100, P = Math.max(0, home - down);
        var i = r / 1200, n = Math.round(y * 12);
        var pi = i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
        var piti = pi + tax / 12 + ins / 12, interest = pi * n - P;
        return {
          value: money(piti),
          sub: "PITI / month · P&I " + money(pi) + " · loan " + money(P),
          rows: [["Home price", money(home), ""], ["Down payment (" + fmt(downPct, 1) + "%)", money(down), ""], ["Loan amount", money(P), ""], ["Principal & interest", money(pi), ""], ["Property tax + insurance / mo", money(tax / 12 + ins / 12), ""], ["Total interest over term", money(interest), "pos"]],
          highlight: ["Estimated monthly payment (PITI)", money(piti)],
          summary: ["Mortgage Calculator", "Home price: " + money(home), "Down: " + money(down), "Loan: " + money(P), "Rate: " + fmt(r, 2) + "% / " + y + "y", "P&I: " + money(pi), "PITI: " + money(piti), "Total interest: " + money(interest)]
        };
      },
      formula: "Loan amount = Home price × (1 − Down %)\nP&I = Loan × i ÷ (1 − (1 + i)^(−n))\nPITI = P&I + (Property tax + Insurance) ÷ 12",
      faqs: [
        ["What does PITI stand for?", "Principal, Interest, Taxes and Insurance — the typical full monthly housing payment."],
        ["Is PMI included?", "Not by default. If your down payment is under 20%, lenders usually require private mortgage insurance, which you should add to the insurance field."]
      ]
    },

    "apr-calculator": {
      title: "APR Calculator",
      h1: "APR Calculator (From Payment)",
      desc: "Reverse a monthly payment back into the true annual percentage rate (APR). Useful for verifying lender quotes.",
      icon: "🔍", category: "loans-housing",
      fields: [
        { id: "principal", label: "Amount financed", type: "number", def: 10000, min: 0, step: 100, prefix: "$" },
        { id: "pmt", label: "Monthly payment", type: "number", def: 304, min: 0, step: 0.01, prefix: "$" },
        { id: "months", label: "Number of months", type: "number", def: 36, min: 1, step: 1 }
      ],
      presets: [
        { name: "$10k / $304 / 36mo", values: { principal: 10000, pmt: 304, months: 36 } },
        { name: "$5k / $150 / 36mo", values: { principal: 5000, pmt: 150, months: 36 } }
      ],
      compute: function (v) {
        var P = Math.max(0, +v.principal || 0), M = Math.max(0, +v.pmt || 0), n = Math.max(1, Math.round(+v.months || 1));
        var lo = 0, hi = 1, found = -1;
        if (M * n > P && P > 0) {
          for (var k = 0; k < 100; k++) {
            var mid = (lo + hi) / 2;
            var pv = mid === 0 ? M * n : M * (1 - Math.pow(1 + mid, -n)) / mid;
            if (pv > P) lo = mid; else hi = mid;
          }
          found = (lo + hi) / 2 * 1200;
        }
        var total = M * n, interest = total - P;
        return {
          value: found >= 0 ? fmt(found, 2) + "%" : "--",
          sub: "Total interest " + money(Math.max(0, interest)) + " over " + n + " months",
          rows: [["Amount financed", money(P), ""], ["Monthly payment", money(M), ""], ["Total paid", money(total), ""], ["Total interest", money(Math.max(0, interest)), "pos"]],
          highlight: ["Implied APR", found >= 0 ? fmt(found, 2) + "%" : "n/a"],
          summary: ["APR Calculator", "Financed: " + money(P), "Monthly: " + money(M), "Months: " + n, "Total interest: " + money(Math.max(0, interest)), "Implied APR: " + (found >= 0 ? fmt(found, 2) + "%" : "n/a")]
        };
      },
      formula: "Solve for monthly rate i in: P = M × (1 − (1 + i)^(−n)) ÷ i\nAPR = i × 12 × 100%",
      faqs: [
        ["Why might the APR differ from the interest rate?", "APR can include certain lender fees, so it is usually equal to or higher than the stated interest rate."],
        ["What if the payment is too low?", "If total payments do not exceed the amount financed, no positive interest rate can produce that payment, so the result shows n/a."]
      ]
    },

    "debt-to-income-calculator": {
      title: "Debt-to-Income Ratio Calculator",
      h1: "Debt-to-Income (DTI) Calculator",
      desc: "See what share of your gross monthly income goes to debt, and how much room you have for a new loan. Lenders commonly look for ≤ 43%.",
      icon: "⚖️", category: "loans-housing",
      fields: [
        { id: "income", label: "Gross monthly income", type: "number", def: 6000, min: 0, step: 100, prefix: "$" },
        { id: "debt", label: "Monthly debt payments", type: "number", def: 1800, min: 0, step: 50, prefix: "$" },
        { id: "target", label: "Target DTI", type: "number", def: 43, min: 0, max: 100, step: 1, suffix: "%" }
      ],
      presets: [
        { name: "Healthy 30%", values: { income: 6000, debt: 1800, target: 43 } },
        { name: "Stretched 45%", values: { income: 5000, debt: 2250, target: 43 } }
      ],
      compute: function (v) {
        var inc = Math.max(0, +v.income || 0), debt = Math.max(0, +v.debt || 0), t = Math.min(100, Math.max(0, +v.target || 43));
        var dti = inc > 0 ? debt / inc * 100 : 0;
        var room = Math.max(0, inc * t / 100 - debt);
        var status = dti <= 36 ? "Excellent" : dti <= 43 ? "Acceptable" : "High";
        return {
          value: fmt(dti, 1) + "%",
          sub: status + " · room under " + fmt(t, 0) + "% target: " + money(room) + "/mo",
          rows: [["Gross monthly income", money(inc), ""], ["Monthly debt", money(debt), ""], ["Target DTI", fmt(t, 0) + "%", ""], ["Remaining room", money(room), "pos"]],
          highlight: ["Your DTI ratio", fmt(dti, 1) + "%"],
          summary: ["Debt-to-Income Calculator", "Income: " + money(inc), "Debt: " + money(debt), "DTI: " + fmt(dti, 1) + "%", "Status: " + status, "Room: " + money(room) + "/mo"]
        };
      },
      formula: "DTI = Monthly debt payments ÷ Gross monthly income × 100%\nRoom = (Target DTI × Income) − Current debt",
      faqs: [
        ["What counts as monthly debt?", "Credit card minimums, auto loans, student loans, personal loans and any existing mortgage payment. Utilities and groceries are not counted."],
        ["What DTI do lenders accept?", "Many mortgage lenders prefer 43% or lower for qualifying, though some programs allow higher with compensating factors."]
      ]
    },

    "refinance-calculator": {
      title: "Refinance Calculator",
      h1: "Loan Refinance Calculator",
      desc: "Compare your current loan against a new rate and term, including closing costs and break-even time.",
      icon: "🔄", category: "loans-housing",
      fields: [
        { id: "balance", label: "Current balance", type: "number", def: 250000, min: 0, step: 1000, prefix: "$" },
        { id: "r1", label: "Current rate", type: "number", def: 7.25, min: 0, step: 0.05, suffix: "%" },
        { id: "y1", label: "Years remaining", type: "number", def: 27, min: 0.5, step: 1 },
        { id: "r2", label: "New rate", type: "number", def: 5.75, min: 0, step: 0.05, suffix: "%" },
        { id: "y2", label: "New term", type: "number", def: 30, min: 1, step: 1 },
        { id: "fee", label: "Closing costs", type: "number", def: 5000, min: 0, step: 100, prefix: "$" }
      ],
      presets: [
        { name: "Rate drop 7.25%→5.75%", values: { balance: 250000, r1: 7.25, y1: 27, r2: 5.75, y2: 30, fee: 5000 } },
        { name: "Shorten to 15y", values: { balance: 250000, r1: 7.25, y1: 27, r2: 5.75, y2: 15, fee: 4500 } }
      ],
      compute: function (v) {
        var P = Math.max(0, +v.balance || 0), r1 = Math.max(0, +v.r1 || 0), y1 = Math.max(0.5, +v.y1 || 1);
        var r2 = Math.max(0, +v.r2 || 0), y2 = Math.max(1, +v.y2 || 30), fee = Math.max(0, +v.fee || 0);
        function pmt(principal, rate, years) {
          var i = rate / 1200, n = Math.round(years * 12);
          return i === 0 ? principal / n : principal * i / (1 - Math.pow(1 + i, -n));
        }
        var oldPmt = pmt(P, r1, y1), newPmt = pmt(P, r2, y2), save = oldPmt - newPmt;
        var breakEven = save > 0 ? fee / save : Infinity;
        return {
          value: (save >= 0 ? "+" : "-") + money(Math.abs(save)),
          sub: "Monthly " + (save >= 0 ? "savings" : "increase") + " · break-even " + (isFinite(breakEven) ? fmt(breakEven, 1) + " months" : "never"),
          rows: [["Current payment", money(oldPmt), ""], ["New payment", money(newPmt), ""], ["Monthly difference", (save >= 0 ? "+" : "-") + money(Math.abs(save)), save >= 0 ? "pos" : "neg"], ["Closing costs", money(fee), ""], ["Break-even", isFinite(breakEven) ? fmt(breakEven, 1) + " mo" : "never", ""]],
          highlight: ["Monthly savings", (save >= 0 ? "+" : "-") + money(Math.abs(save))],
          summary: ["Refinance Calculator", "Balance: " + money(P), "Old payment: " + money(oldPmt), "New payment: " + money(newPmt), "Monthly savings: " + money(save), "Closing costs: " + money(fee), "Break-even: " + (isFinite(breakEven) ? fmt(breakEven, 1) + " months" : "never")]
        };
      },
      formula: "New payment = refinance formula with new rate & term\nBreak-even months = Closing costs ÷ Monthly savings",
      faqs: [
        ["What is break-even?", "How many months of lower payments it takes to recover your closing costs. If you plan to sell or refinance again before break-even, refinancing may not pay off."],
        ["Should I refinance to a shorter term?", "A 15-year term usually has a lower rate and saves substantial interest, but raises the monthly payment. Compare both scenarios."]
      ]
    },

    "compound-interest-calculator": {
      title: "Compound Interest Calculator",
      h1: "Compound Interest Calculator",
      desc: "See how your money grows with monthly compounding and recurring contributions. Includes a ready-to-run FIRE-style example.",
      icon: "🌱", category: "investing",
      fields: [
        { id: "principal", label: "Initial deposit", type: "number", def: 10000, min: 0, step: 100, prefix: "$" },
        { id: "contrib", label: "Monthly contribution", type: "number", def: 500, min: 0, step: 50, prefix: "$" },
        { id: "rate", label: "Annual return", type: "number", def: 7, min: 0, step: 0.1, suffix: "%" },
        { id: "years", label: "Years", type: "number", def: 20, min: 1, step: 1 }
      ],
      presets: [
        { name: "20y · $500/mo @ 7%", values: { principal: 10000, contrib: 500, rate: 7, years: 20 } },
        { name: "30y · $300/mo @ 8%", values: { principal: 5000, contrib: 300, rate: 8, years: 30 } },
        { name: "10y · $0/mo @ 5%", values: { principal: 20000, contrib: 0, rate: 5, years: 10 } }
      ],
      compute: function (v) {
        var P = Math.max(0, +v.principal || 0), C = Math.max(0, +v.contrib || 0), r = Math.max(0, +v.rate || 0), y = Math.max(1, +v.years || 1);
        var i = r / 1200, n = Math.round(y * 12);
        var fv = i === 0 ? P + C * n : P * Math.pow(1 + i, n) + C * (Math.pow(1 + i, n) - 1) / i;
        var invested = P + C * n, gain = fv - invested;
        return {
          value: money(fv),
          sub: "After " + y + " years · growth " + money(gain) + " (" + (invested > 0 ? fmt(gain / invested * 100, 1) : "0") + "% on invested)",
          rows: [["Initial deposit", money(P), ""], ["Total contributions", money(C * n), ""], ["Total invested", money(invested), ""], ["Interest earned", money(gain), "pos"]],
          highlight: ["Future value", money(fv)],
          summary: ["Compound Interest Calculator", "Initial: " + money(P), "Monthly: " + money(C), "Return: " + fmt(r, 2) + "%", "Years: " + y, "Total invested: " + money(invested), "Interest earned: " + money(gain), "Future value: " + money(fv)]
        };
      },
      formula: "Monthly rate i = Annual return ÷ 12\nFuture value = P×(1+i)^n + C×((1+i)^n − 1) ÷ i\nwhere n = years × 12",
      faqs: [
        ["How often does this compound?", "Monthly — contributions are added at the end of each month and interest compounds monthly, which is typical for savings and brokerage accounts."],
        ["What annual return should I assume?", "Historical stock market averages are around 7–10% nominal before inflation, but returns are never guaranteed. Try several rates to see the range."]
      ]
    },

    "fire-calculator": {
      title: "FIRE Number Calculator",
      h1: "FIRE Number Calculator (Financial Independence)",
      desc: "Find how much you need to invest to cover your annual expenses using the 4% rule, and estimate your years to freedom.",
      icon: "🔥", category: "investing",
      fields: [
        { id: "expense", label: "Annual expenses", type: "number", def: 40000, min: 0, step: 500, prefix: "$" },
        { id: "swr", label: "Safe withdrawal rate", type: "number", def: 4, min: 0.1, max: 20, step: 0.1, suffix: "%" },
        { id: "saving", label: "Monthly investing", type: "number", def: 1500, min: 0, step: 100, prefix: "$" },
        { id: "ret", label: "Expected annual return", type: "number", def: 7, min: 0, step: 0.1, suffix: "%" },
        { id: "current", label: "Current portfolio", type: "number", def: 25000, min: 0, step: 1000, prefix: "$" }
      ],
      presets: [
        { name: "Classic 4% rule", values: { expense: 40000, swr: 4, saving: 1500, ret: 7, current: 25000 } },
        { name: "Lean FIRE · $25k/yr", values: { expense: 25000, swr: 4, saving: 1000, ret: 7, current: 10000 } },
        { name: "Fat FIRE · $100k/yr", values: { expense: 100000, swr: 3.5, saving: 4000, ret: 7, current: 100000 } }
      ],
      compute: function (v) {
        var e = Math.max(0, +v.expense || 0), swr = Math.max(0.1, +v.swr || 4), C = Math.max(0, +v.saving || 0);
        var g = Math.max(0, +v.ret || 0) / 100, P = Math.max(0, +v.current || 0);
        var target = e / (swr / 100);
        var years = null, bal = P;
        if (C > 0 || P >= target) {
          for (var m = 1; m <= 1200; m++) {
            bal = bal * (1 + g / 12) + C;
            if (bal >= target) { years = m / 12; break; }
          }
        }
        return {
          value: money(target),
          sub: "Your FIRE number · " + (years != null ? "reached in ~" + fmt(years, 1) + " years" : "increase monthly investing to reach it"),
          rows: [["Annual expenses", money(e), ""], ["Safe withdrawal rate", fmt(swr, 2) + "%", ""], ["Current portfolio", money(P), ""], ["Estimated years to FIRE", years != null ? fmt(years, 1) + " yrs" : "n/a", ""]],
          highlight: ["FIRE number", money(target)],
          summary: ["FIRE Calculator", "Annual expenses: " + money(e), "Withdrawal rate: " + fmt(swr, 2) + "%", "FIRE number: " + money(target), "Current: " + money(P), "Monthly investing: " + money(C), "Years to FIRE: " + (years != null ? fmt(years, 1) : "n/a")]
        };
      },
      formula: "FIRE number = Annual expenses ÷ Safe withdrawal rate\nThen project portfolio growth month by month until target is reached.",
      faqs: [
        ["What is the 4% rule?", "A guideline suggesting you can withdraw 4% of your portfolio in the first year of retirement and adjust for inflation thereafter, with a high chance of the money lasting 30 years."],
        ["What is Lean / Fat FIRE?", "Lean FIRE aims for a frugal lifestyle with lower annual expenses; Fat FIRE targets a higher spending level and therefore a larger portfolio."]
      ]
    },

    "roi-calculator": {
      title: "ROI Calculator",
      h1: "Return on Investment (ROI) Calculator",
      desc: "Measure the profitability of an investment including extra contributions and income. Clear percentage and dollar gain.",
      icon: "📊", category: "investing",
      fields: [
        { id: "cost", label: "Initial investment", type: "number", def: 10000, min: 0, step: 100, prefix: "$" },
        { id: "extra", label: "Additional investment", type: "number", def: 0, min: 0, step: 100, prefix: "$" },
        { id: "income", label: "Income / dividends received", type: "number", def: 500, min: 0, step: 50, prefix: "$" },
        { id: "value", label: "Current value", type: "number", def: 13500, min: 0, step: 100, prefix: "$" }
      ],
      presets: [
        { name: "Stocks + dividend", values: { cost: 10000, extra: 0, income: 500, value: 13500 } },
        { name: "Rental property", values: { cost: 80000, extra: 12000, income: 18000, value: 115000 } }
      ],
      compute: function (v) {
        var cost = Math.max(0, +v.cost || 0), extra = Math.max(0, +v.extra || 0), inc = Math.max(0, +v.income || 0), val = Math.max(0, +v.value || 0);
        var totalCost = cost + extra, gain = val + inc - totalCost, roi = totalCost > 0 ? gain / totalCost * 100 : 0;
        return {
          value: fmt(roi, 2) + "%",
          sub: "Net gain " + money(gain) + " on " + money(totalCost) + " invested",
          rows: [["Total invested", money(totalCost), ""], ["Current value", money(val), ""], ["Income received", money(inc), "pos"], ["Net gain", money(gain), gain >= 0 ? "pos" : "neg"]],
          highlight: ["Return on investment", fmt(roi, 2) + "%"],
          summary: ["ROI Calculator", "Invested: " + money(totalCost), "Current value: " + money(val), "Income: " + money(inc), "Net gain: " + money(gain), "ROI: " + fmt(roi, 2) + "%"]
        };
      },
      formula: "Total cost = Initial + Additional investment\nNet gain = Current value + Income − Total cost\nROI = Net gain ÷ Total cost × 100%",
      faqs: [
        ["Does ROI account for time?", "Simple ROI does not. For investments held over multiple years, consider annualizing it with CAGR for a fair comparison."],
        ["Should I include dividends or rental income?", "Yes — adding income received gives a more complete picture of total return."]
      ]
    },

    "future-value-calculator": {
      title: "Future Value Calculator",
      h1: "Future Value Calculator",
      desc: "Project what a lump sum plus annual contributions will be worth at a given rate over time.",
      icon: "📅", category: "investing",
      fields: [
        { id: "pv", label: "Present value", type: "number", def: 5000, min: 0, step: 100, prefix: "$" },
        { id: "pmt", label: "Yearly contribution", type: "number", def: 1000, min: 0, step: 100, prefix: "$" },
        { id: "rate", label: "Annual rate", type: "number", def: 6, min: 0, step: 0.1, suffix: "%" },
        { id: "years", label: "Years", type: "number", def: 15, min: 1, step: 1 }
      ],
      presets: [
        { name: "15y @ 6%", values: { pv: 5000, pmt: 1000, rate: 6, years: 15 } },
        { name: "25y @ 8%", values: { pv: 10000, pmt: 2000, rate: 8, years: 25 } }
      ],
      compute: function (v) {
        var pv = Math.max(0, +v.pv || 0), pmt = Math.max(0, +v.pmt || 0), r = Math.max(0, +v.rate || 0), y = Math.max(1, +v.years || 1);
        var g = r / 100;
        var fv = g === 0 ? pv + pmt * y : pv * Math.pow(1 + g, y) + pmt * (Math.pow(1 + g, y) - 1) / g;
        var invested = pv + pmt * y;
        return {
          value: money(fv),
          sub: "Invested " + money(invested) + " · earned " + money(fv - invested),
          rows: [["Present value", money(pv), ""], ["Total contributions", money(pmt * y), ""], ["Interest earned", money(fv - invested), "pos"]],
          highlight: ["Future value", money(fv)],
          summary: ["Future Value Calculator", "Present value: " + money(pv), "Yearly contribution: " + money(pmt), "Rate: " + fmt(r, 2) + "%", "Years: " + y, "Future value: " + money(fv)]
        };
      },
      formula: "FV = PV×(1+r)^n + PMT×((1+r)^n − 1) ÷ r\nContributions are added at the end of each year.",
      faqs: [
        ["When are contributions added?", "At the end of each year (ordinary annuity). Add one year of growth to the contribution term if you invest at the start of each year."],
        ["Does this adjust for inflation?", "No — the result is in future nominal dollars. Subtract inflation from the rate for today's purchasing power."]
      ]
    },

    "dividend-yield-calculator": {
      title: "Dividend Yield Calculator",
      h1: "Dividend Yield Calculator",
      desc: "Calculate dividend yield from share price and annual dividend per share, plus your annual income from shares owned.",
      icon: "💵", category: "investing",
      fields: [
        { id: "price", label: "Share price", type: "number", def: 50, min: 0, step: 0.01, prefix: "$" },
        { id: "div", label: "Annual dividend / share", type: "number", def: 2.00, min: 0, step: 0.01, prefix: "$" },
        { id: "shares", label: "Shares owned", type: "number", def: 100, min: 0, step: 1 }
      ],
      presets: [
        { name: "4% yield · 100 shares", values: { price: 50, div: 2, shares: 100 } },
        { name: "High yield 7%", values: { price: 30, div: 2.1, shares: 200 } }
      ],
      compute: function (v) {
        var p = Math.max(0, +v.price || 0), d = Math.max(0, +v.div || 0), s = Math.max(0, +v.shares || 0);
        var yld = p > 0 ? d / p * 100 : 0, income = d * s, value = p * s;
        return {
          value: fmt(yld, 2) + "%",
          sub: "Annual income " + money(income) + " on " + money(value) + " of shares",
          rows: [["Share price", money(p), ""], ["Dividend / share / year", money(d), ""], ["Shares owned", String(s), ""], ["Annual dividend income", money(income), "pos"]],
          highlight: ["Dividend yield", fmt(yld, 2) + "%"],
          summary: ["Dividend Yield Calculator", "Price: " + money(p), "Annual dividend/share: " + money(d), "Shares: " + s, "Dividend yield: " + fmt(yld, 2) + "%", "Annual income: " + money(income)]
        };
      },
      formula: "Dividend yield = Annual dividend per share ÷ Share price × 100%\nAnnual income = Dividend per share × Shares owned",
      faqs: [
        ["Is a high dividend yield always good?", "Not necessarily — a very high yield can signal a falling share price or an unsustainable payout. Check payout ratio and dividend history."],
        ["Are dividends taxed?", "Depending on your country and account type, dividends may be taxed as ordinary income or at a qualified dividend rate."]
      ]
    },

    "salary-calculator": {
      title: "Salary Take-Home Calculator",
      h1: "Salary Take-Home Pay Calculator",
      desc: "Convert an annual salary into monthly gross, estimated tax and net take-home pay. Ideal for offers and job comparisons.",
      icon: "💼", category: "everyday-math",
      fields: [
        { id: "gross", label: "Annual gross salary", type: "number", def: 72000, min: 0, step: 500, prefix: "$" },
        { id: "tax", label: "Effective tax rate", type: "number", def: 22, min: 0, max: 100, step: 0.5, suffix: "%" },
        { id: "other", label: "Other deductions / month", type: "number", def: 250, min: 0, step: 10, prefix: "$" }
      ],
      presets: [
        { name: "$72k · 22% tax", values: { gross: 72000, tax: 22, other: 250 } },
        { name: "$120k · 28% tax", values: { gross: 120000, tax: 28, other: 400 } },
        { name: "$45k · 15% tax", values: { gross: 45000, tax: 15, other: 150 } }
      ],
      compute: function (v) {
        var g = Math.max(0, +v.gross || 0), t = Math.min(100, Math.max(0, +v.tax || 0)), o = Math.max(0, +v.other || 0);
        var monthly = g / 12, taxMo = monthly * t / 100, netMo = Math.max(0, monthly - taxMo - o);
        return {
          value: money(netMo),
          sub: "Take-home / month · " + money(netMo * 12) + " per year",
          rows: [["Annual gross", money(g), ""], ["Monthly gross", money(monthly), ""], ["Estimated tax / mo", "-" + money(taxMo), "neg"], ["Other deductions / mo", "-" + money(o), "neg"], ["Annual take-home", money(netMo * 12), ""]],
          highlight: ["Monthly take-home", money(netMo)],
          summary: ["Salary Take-Home Calculator", "Annual gross: " + money(g), "Tax rate: " + fmt(t, 1) + "%", "Tax/mo: " + money(taxMo), "Other/mo: " + money(o), "Monthly take-home: " + money(netMo), "Annual take-home: " + money(netMo * 12)]
        };
      },
      formula: "Monthly gross = Annual salary ÷ 12\nMonthly tax = Monthly gross × Effective tax rate\nTake-home = Monthly gross − Tax − Other deductions",
      faqs: [
        ["What is an effective tax rate?", "Your total tax divided by gross income, combining federal, state and payroll taxes. It is lower than your top marginal bracket."],
        ["Is this exact?", "It's an estimate. Actual take-home depends on filing status, deductions, benefits and local taxes. Adjust the rate to match your situation."]
      ]
    },

    "average-calculator": {
      title: "Average Calculator",
      h1: "Average Calculator (Mean, Median, Sum)",
      desc: "Paste any list of numbers to get the mean, median, sum, min and max instantly. Pre-loaded with sample data.",
      icon: "📐", category: "everyday-math",
      fields: [
        { id: "nums", label: "Numbers (comma or space separated)", type: "text", def: "72, 85, 90, 68, 95, 80", wide: true }
      ],
      presets: [
        { name: "Test scores", values: { nums: "72, 85, 90, 68, 95, 80" } },
        { name: "Monthly sales", values: { nums: "1200, 1500, 1350, 1800, 1600" } },
        { name: "Simple 1–10", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10" } }
      ],
      compute: function (v) {
        var arr = String(v.nums || "").split(/[\s,;]+/).map(Number).filter(function (x) { return isFinite(x); });
        var n = arr.length;
        if (!n) return { value: "--", sub: "Enter at least one number", rows: [], highlight: ["Average", "--"], summary: ["Average Calculator", "No numbers entered"] };
        var sum = arr.reduce(function (a, b) { return a + b; }, 0);
        var mean = sum / n, sorted = arr.slice().sort(function (a, b) { return a - b; });
        var median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        return {
          value: fmt(mean, 4),
          sub: "Mean of " + n + " numbers · sum " + fmt(sum, 4),
          rows: [["Count", String(n), ""], ["Sum", fmt(sum, 4), ""], ["Median", fmt(median, 4), ""], ["Minimum", fmt(sorted[0], 4), ""], ["Maximum", fmt(sorted[n - 1], 4), ""]],
          highlight: ["Average (mean)", fmt(mean, 4)],
          summary: ["Average Calculator", "Count: " + n, "Sum: " + fmt(sum, 4), "Average (mean): " + fmt(mean, 4), "Median: " + fmt(median, 4), "Min: " + fmt(sorted[0], 4), "Max: " + fmt(sorted[n - 1], 4)]
        };
      },
      formula: "Mean = Sum of all values ÷ Number of values\nMedian = Middle value when sorted (average of the two middle values if even count)",
      faqs: [
        ["What separators can I use?", "Commas, spaces, semicolons or new lines all work. Invalid entries are ignored automatically."],
        ["What's the difference between mean and median?", "The mean is the arithmetic average; the median is the middle value. With extreme outliers, the median often represents the typical value better."]
      ]
    },

    "split-bill-calculator": {
      title: "Split Bill Calculator",
      h1: "Split Bill Calculator (with Tip & Tax)",
      desc: "Split any bill evenly across people, including tip and tax, with exact per-person amounts and rounding.",
      icon: "🧾", category: "everyday-math",
      fields: [
        { id: "bill", label: "Bill subtotal", type: "number", def: 124.80, min: 0, step: 0.01, prefix: "$" },
        { id: "tip", label: "Tip", type: "number", def: 18, min: 0, step: 0.5, suffix: "%" },
        { id: "tax", label: "Tax", type: "number", def: 8, min: 0, step: 0.01, suffix: "%" },
        { id: "people", label: "Split between", type: "number", def: 3, min: 1, step: 1 }
      ],
      presets: [
        { name: "Dinner · 3 people", values: { bill: 124.80, tip: 18, tax: 8, people: 3 } },
        { name: "Couple · 20% tip", values: { bill: 86.00, tip: 20, tax: 8.5, people: 2 } },
        { name: "No tip", values: { bill: 60.00, tip: 0, tax: 7, people: 4 } }
      ],
      compute: function (v) {
        var bill = Math.max(0, +v.bill || 0), tip = Math.max(0, +v.tip || 0), tax = Math.max(0, +v.tax || 0), n = Math.max(1, Math.floor(+v.people || 1));
        var tipAmt = bill * tip / 100, taxAmt = bill * tax / 100, total = bill + tipAmt + taxAmt, each = total / n;
        return {
          value: money(each),
          sub: "Each pays · grand total " + money(total) + " across " + n,
          rows: [["Bill subtotal", money(bill), ""], ["Tip (" + fmt(tip, 1) + "%)", "+" + money(tipAmt), "pos"], ["Tax (" + fmt(tax, 2) + "%)", "+" + money(taxAmt), "pos"], ["Grand total", money(total), ""]],
          highlight: ["Per person", money(each)],
          summary: ["Split Bill Calculator", "Bill: " + money(bill), "Tip: " + money(tipAmt), "Tax: " + money(taxAmt), "Grand total: " + money(total), "People: " + n, "Per person: " + money(each)]
        };
      },
      formula: "Total = Subtotal × (1 + Tip% + Tax%)\nPer person = Total ÷ Number of people",
      faqs: [
        ["Is tip calculated on the pre-tax subtotal?", "Yes, this is the common default. Adjust the tip percentage if you prefer to tip on the post-tax amount."],
        ["What if the split isn't even?", "Split evenly here for the base amount, then have specific people add or subtract for individual items."]
      ]
    },

    "percentage-calculator": {
      title: "Percentage Calculator",
      h1: "Percentage Calculator",
      desc: "Quickly find X% of a number, or what percent one number is of another. Two everyday modes in one clean tool.",
      icon: "％", category: "everyday-math",
      fields: [
        { id: "a", label: "Base value", type: "number", def: 250, min: 0, step: 0.01 },
        { id: "p", label: "Percentage", type: "number", def: 15, min: 0, step: 0.1, suffix: "%" },
        { id: "b", label: "Comparison value (for mode 2)", type: "number", def: 75, min: 0, step: 0.01 }
      ],
      presets: [
        { name: "15% of 250", values: { a: 250, p: 15, b: 75 } },
        { name: "75 is what % of 250?", values: { a: 250, p: 15, b: 75 } }
      ],
      compute: function (v) {
        var a = +v.a || 0, p = +v.p || 0, b = +v.b || 0;
        var pctOf = a * p / 100, whatPct = a !== 0 ? b / a * 100 : 0, change = a !== 0 ? (b - a) / a * 100 : 0;
        return {
          value: fmt(pctOf, 4),
          sub: fmt(p, 2) + "% of " + fmt(a, 2) + " · " + fmt(b, 2) + " is " + fmt(whatPct, 2) + "% of " + fmt(a, 2),
          rows: [["X% of base", fmt(pctOf, 4), ""], ["Base + X%", fmt(a + pctOf, 4), ""], ["Base − X%", fmt(a - pctOf, 4), ""], ["What % is b of a", fmt(whatPct, 2) + "%", ""], ["Change a → b", (change >= 0 ? "+" : "") + fmt(change, 2) + "%", change >= 0 ? "pos" : "neg"]],
          highlight: [fmt(p, 2) + "% of " + fmt(a, 2), fmt(pctOf, 4)],
          summary: ["Percentage Calculator", fmt(p, 2) + "% of " + fmt(a, 2) + " = " + fmt(pctOf, 4), fmt(b, 2) + " is " + fmt(whatPct, 2) + "% of " + fmt(a, 2), "Change: " + fmt(change, 2) + "%"]
        };
      },
      formula: "X% of A = A × X ÷ 100\nB as % of A = B ÷ A × 100%\nPercent change = (B − A) ÷ A × 100%",
      faqs: [
        ["How do I calculate a percentage increase?", "Use (New − Old) ÷ Old × 100%. Our result table shows this automatically for base → comparison value."],
        ["Can I enter decimals?", "Yes. Decimals and negative numbers are supported for base values."]
      ]
    },

    "unit-price-calculator": {
      title: "Unit Price Comparison Calculator",
      h1: "Unit Price Comparison Calculator",
      desc: "Find the better deal by comparing price per unit (per ounce, per kg, per item) between two options.",
      icon: "🛒", category: "everyday-math",
      fields: [
        { id: "p1", label: "Option A price", type: "number", def: 12.99, min: 0, step: 0.01, prefix: "$" },
        { id: "q1", label: "Option A quantity", type: "number", def: 16, min: 0.0001, step: 0.1, suffix: "oz" },
        { id: "p2", label: "Option B price", type: "number", def: 19.49, min: 0, step: 0.01, prefix: "$" },
        { id: "q2", label: "Option B quantity", type: "number", def: 24, min: 0.0001, step: 0.1, suffix: "oz" }
      ],
      presets: [
        { name: "16oz vs 24oz", values: { p1: 12.99, q1: 16, p2: 19.49, q2: 24 } },
        { name: "Bulk 5kg vs 1kg", values: { p1: 22.00, q1: 5, p2: 5.49, q2: 1 } }
      ],
      compute: function (v) {
        var p1 = Math.max(0, +v.p1 || 0), q1 = +v.q1 || 1, p2 = Math.max(0, +v.p2 || 0), q2 = +v.q2 || 1;
        var u1 = p1 / Math.abs(q1), u2 = p2 / Math.abs(q2);
        var winner = Math.abs(u1 - u2) < 1e-9 ? "Tie" : (u1 < u2 ? "Option A" : "Option B");
        var diff = Math.abs(u1 - u2), pct = Math.max(u1, u2) > 0 ? diff / Math.max(u1, u2) * 100 : 0;
        return {
          value: winner,
          sub: "Cheaper by " + fmt(pct, 1) + "% per unit · " + money(Math.min(u1, u2)) + "/unit",
          rows: [["Option A unit price", money(u1) + " / unit", ""], ["Option B unit price", money(u2) + " / unit", ""], ["Difference per unit", money(diff), ""], ["Savings % per unit", fmt(pct, 1) + "%", "pos"]],
          highlight: ["Better deal", winner],
          summary: ["Unit Price Comparison", "Option A: " + money(u1) + "/unit", "Option B: " + money(u2) + "/unit", "Better deal: " + winner, "Savings: " + fmt(pct, 1) + "% per unit"]
        };
      },
      formula: "Unit price = Total price ÷ Quantity\nThe lower unit price is the better deal.",
      faqs: [
        ["Can I compare different units?", "Use the same unit basis for both options (e.g. both in oz, both in kg, or both per item) so the comparison is valid."],
        ["Does a lower unit price always mean better value?", "Usually yes, assuming equal quality — but also factor in shelf life, shipping and minimum purchase requirements."]
      ]
    }
  };

  root.TOOL_DEFS = DEFS;
})(typeof window !== "undefined" ? window : globalThis);
