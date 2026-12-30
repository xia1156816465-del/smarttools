/* ============================================================
   SmartTools — Photo & Signature Resizer (SignResizer form)
   On-device Canvas compression, presets, formats, advanced options
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };

  // Exam presets (from signresizer.com form)
  var PRESETS = {
    ssc_photo:     { icon: "📷", name: "SSC Photo",     spec: "20–50 KB",   minKB: 20, maxKB: 50, w: 0,   h: 0,   fmt: "JPG", white: true,  trim: false },
    ssc_signature: { icon: "✍️", name: "SSC Signature", spec: "10–20 KB",   minKB: 10, maxKB: 20, w: 0,   h: 0,   fmt: "JPG", white: true,  trim: true  },
    passport:      { icon: "🪪", name: "Passport Size", spec: "413×531px",  minKB: 0,  maxKB: 0,  w: 413, h: 531, fmt: "JPG", white: true,  trim: false },
    upsc_photo:    { icon: "🏛️", name: "UPSC Photo",    spec: "200×230px",  minKB: 0,  maxKB: 0,  w: 200, h: 230, fmt: "JPG", white: true,  trim: false },
    railway_photo: { icon: "🚂", name: "Railway Photo", spec: "20–50 KB",   minKB: 20, maxKB: 50, w: 0,   h: 0,   fmt: "JPG", white: true,  trim: false },
    banking_exam:  { icon: "🏦", name: "Banking Exam",  spec: "20–50 KB",   minKB: 20, maxKB: 50, w: 0,   h: 0,   fmt: "JPG", white: true,  trim: false },
    custom:        { icon: "⚙️", name: "Custom Size",   spec: "Set your KB",minKB: 0,  maxKB: 0,  w: 0,   h: 0,   fmt: "JPG", white: false, trim: false }
  };

  var state = {
    image: null,          // HTMLImageElement (source)
    origName: "sample-photo.jpg",
    origSize: 0,
    origW: 0,
    origH: 0,
    preset: "ssc_photo",
    format: "JPG",
    white: true,
    trim: false,
    dpi300: false,
    customW: 200,
    customH: 230,
    customKB: 30,
    resultBlob: null,
    resultURL: null,
    resultW: 0,
    resultH: 0,
    resultBytes: 0
  };

  function fmtKB(bytes) {
    return (bytes / 1024).toFixed(1) + " KB";
  }
  function mimeOf(fmt) {
    return { JPG: "image/jpeg", PNG: "image/png", WEBP: "image/webp", PDF: "application/pdf" }[fmt] || "image/jpeg";
  }
  function extOf(fmt) {
    return { JPG: "jpg", PNG: "png", WEBP: "webp", PDF: "pdf" }[fmt] || "jpg";
  }

  // Generate a built-in sample photo so the first screen is never empty
  function makeSampleImage(cb) {
    var c = document.createElement("canvas");
    c.width = 360; c.height = 460;
    var g = c.getContext("2d");
    g.fillStyle = "#eef2f7"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#dbe6f2"; g.fillRect(0, 0, c.width, 300);
    // head
    g.fillStyle = "#c9b39b";
    g.beginPath(); g.arc(180, 165, 62, 0, Math.PI * 2); g.fill();
    // hair
    g.fillStyle = "#4b3a2f";
    g.beginPath(); g.arc(180, 145, 64, Math.PI, 0); g.fill();
    // shoulders
    g.fillStyle = "#2f4a6d";
    g.beginPath(); g.ellipse(180, 400, 120, 105, 0, Math.PI, 0); g.fill();
    // collar
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(150, 300); g.lineTo(180, 340); g.lineTo(210, 300); g.closePath(); g.fill();
    // label
    g.fillStyle = "#334155"; g.font = "bold 18px sans-serif"; g.textAlign = "center";
    g.fillText("SAMPLE ID PHOTO", 180, 445);
    var img = new Image();
    img.onload = function () { cb(img, Math.round(c.toDataURL("image/jpeg", 0.9).length * 0.75), "sample-photo.jpg"); };
    img.src = c.toDataURL("image/jpeg", 0.9);
  }

  // Trim near-white / transparent border
  function trimWhitespace(srcCanvas) {
    var ctx = srcCanvas.getContext("2d");
    var w = srcCanvas.width, h = srcCanvas.height;
    var d = ctx.getImageData(0, 0, w, h).data;
    var minX = w, minY = h, maxX = -1, maxY = -1;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = (y * w + x) * 4;
        var a = d[i + 3], r = d[i], gg = d[i + 1], b = d[i + 2];
        var isBlank = a < 20 || (r > 240 && gg > 240 && b > 240);
        if (!isBlank) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) return srcCanvas;
    var pad = 4;
    minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
    maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
    var tw = maxX - minX + 1, th = maxY - minY + 1;
    var out = document.createElement("canvas");
    out.width = tw; out.height = th;
    out.getContext("2d").drawImage(srcCanvas, minX, minY, tw, th, 0, 0, tw, th);
    return out;
  }

  // Draw source onto a target canvas of given size, cover/contain + white background
  function drawTo(src, tw, th, whiteBg) {
    var out = document.createElement("canvas");
    out.width = tw; out.height = th;
    var ctx = out.getContext("2d");
    if (whiteBg) { ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, tw, th); }
    var scale = Math.min(tw / src.width, th / src.height);
    var dw = src.width * scale, dh = src.height * scale;
    var dx = (tw - dw) / 2, dy = (th - dh) / 2;
    ctx.drawImage(src, dx, dy, dw, dh);
    return out;
  }

  function canvasToBlob(canvas, fmt, quality) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (b) { resolve(b); }, mimeOf(fmt), quality);
    });
  }

  // Iteratively reduce quality (and size if needed) to fit target KB range
  async function compressToTarget(src, tw, th, fmt, minKB, maxKB, whiteBg) {
    var maxBytes = maxKB * 1024, minBytes = minKB * 1024;
    var canvas = drawTo(src, tw, th, whiteBg);
    if (!maxBytes || fmt === "PNG") {
      // PNG / no target: single pass, shrink if over target
      var scale = 1;
      for (var s = 0; s < 8; s++) {
        var c = drawTo(src, Math.round(tw * scale), Math.round(th * scale), whiteBg);
        var b = await canvasToBlob(c, fmt, 1);
        if (!maxBytes || b.size <= maxBytes || scale < 0.25) return { blob: b, canvas: c };
        scale *= 0.85;
      }
      return { blob: await canvasToBlob(canvas, fmt, 1), canvas: canvas };
    }
    // JPG / WEBP: search quality down, then shrink dimensions
    var q = 0.94, best = null, curScale = 1;
    for (var pass = 0; pass < 3; pass++) {
      for (var i = 0; i < 16; i++) {
        var c2 = drawTo(src, Math.max(1, Math.round(tw * curScale)), Math.max(1, Math.round(th * curScale)), whiteBg);
        var blob = await canvasToBlob(c2, fmt, q);
        if (blob.size <= maxBytes) {
          best = { blob: blob, canvas: c2 };
          // Try to raise quality toward range upper bound
          if (minBytes && blob.size < minBytes) { q = Math.min(0.98, q + 0.03); continue; }
          return best;
        }
        q -= 0.06;
        if (q < 0.1) break;
      }
      curScale *= 0.85;
      q = 0.9;
    }
    var c3 = drawTo(src, Math.max(1, Math.round(tw * curScale)), Math.max(1, Math.round(th * curScale)), whiteBg);
    best = { blob: await canvasToBlob(c3, fmt, 0.7), canvas: c3 };
    return best;
  }

  // Inject 300 DPI into PNG (pHYs chunk) or JPEG (JFIF APP0 density)
  function applyDPI(blob, fmt, dpi) {
    if (!dpi) return Promise.resolve(blob);
    return blob.arrayBuffer().then(function (buf) {
      var u8 = new Uint8Array(buf);
      if (fmt === "PNG") {
        var ppm = Math.round(dpi / 0.0254); // pixels per meter
        var phys = new Uint8Array(21);
        phys[0]=0;phys[1]=0;phys[2]=0;phys[3]=9; // length 9
        phys[4]=112;phys[5]=72;phys[6]=89;phys[7]=115; // "pHYs"
        phys[8]=ppm>>>24;phys[9]=ppm>>>16;phys[10]=ppm>>>8;phys[11]=ppm;
        phys[12]=ppm>>>24;phys[13]=ppm>>>16;phys[14]=ppm>>>8;phys[15]=ppm;
        phys[16]=1; // unit = meter
        // CRC32 over type+data
        phys[17]=0; // placeholder, computed below
        var crc = crc32(phys.subarray(4, 17));
        phys[17]=crc>>>24;phys[18]=crc>>>16;phys[19]=crc>>>8;phys[20]=crc;
        var out = new Uint8Array(u8.length + 21);
        out.set(u8.subarray(0, 33), 0);
        out.set(phys, 33);
        out.set(u8.subarray(33), 54);
        return new Blob([out], { type: "image/png" });
      }
      if (fmt === "JPG" && u8[0] === 0xFF && u8[1] === 0xD8) {
        // APP0 JFIF with density = dpi, units = 1 (dots per inch)
        var app0 = new Uint8Array([0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01,0x01,0x00,
          (dpi>>8)&0xFF, dpi&0xFF, (dpi>>8)&0xFF, dpi&0xFF, 0x00, 0x00]);
        var out2 = new Uint8Array(u8.length + 18);
        out2.set(u8.subarray(0, 2), 0);
        out2.set(app0, 2);
        out2.set(u8.subarray(2), 20);
        return new Blob([out2], { type: "image/jpeg" });
      }
      return blob;
    });
  }
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      c ^= bytes[i];
      for (var k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  // Minimal PDF wrapping a JPEG image
  function jpegToPdf(jpegBlob, w, h, dpi) {
    return jpegBlob.arrayBuffer().then(function (buf) {
      var u8 = new Uint8Array(buf);
      var d = dpi || 96;
      var pw = (w / d * 72).toFixed(2), ph = (h / d * 72).toFixed(2);
      var parts = [];
      var out = "", offsets = [0];
      function push(str) { offsets.push(out.length); out += str; }
      push("%PDF-1.4\n");
      push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
      push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
      push("3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph +
        "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n");
      push("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + w + " /Height " + h +
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + u8.length + " >>\nstream\n");
      // binary image bytes appended separately
      var header = out;
      var tail = "\nendstream\nendobj\n" +
        "5 0 obj\n<< /Length 44 >>\nstream\nq\n" + pw + " 0 0 " + ph + " 0 0 cm\n/Im0 Do\nQ\nendstream\nendobj\n";
      var xrefPos = header.length + u8.length + tail.length;
      var xref = "xref\n0 6\n0000000000 65535 f \n";
      for (var i = 1; i <= 5; i++) xref += ("0000000000" + offsets[i]).slice(-10) + " 00000 n \n";
      var trailer = "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF";
      var enc = new TextEncoder();
      var hb = enc.encode(header), tb = enc.encode(tail), xb = enc.encode(xref + trailer);
      var total = hb.length + u8.length + tb.length + xb.length;
      var result = new Uint8Array(total), p = 0;
      result.set(hb, p); p += hb.length;
      result.set(u8, p); p += u8.length;
      result.set(tb, p); p += tb.length;
      result.set(xb, p);
      return new Blob([result], { type: "application/pdf" });
    });
  }

  function targetSize() {
    var p = PRESETS[state.preset];
    if (state.preset === "custom") return {
      w: Math.max(1, +state.customW || 200),
      h: Math.max(1, +state.customH || 230),
      minKB: 0, maxKB: Math.max(1, +state.customKB || 30) * 1024 / 1024
    };
    var src = state.image;
    var tw = p.w, th = p.h;
    if (!tw || !th) {
      // Keep aspect ratio, cap longest side at 600px for KB-target presets
      var scale = Math.min(1, 600 / Math.max(src.width, src.height));
      tw = Math.round(src.width * scale);
      th = Math.round(src.height * scale);
    }
    return { w: tw, h: th, minKB: p.minKB, maxKB: p.maxKB };
  }

  async function render() {
    if (!state.image) return;
    var t = targetSize();
    var src = state.image;
    // Source canvas (apply trim first)
    var srcCanvas = document.createElement("canvas");
    srcCanvas.width = src.width; srcCanvas.height = src.height;
    srcCanvas.getContext("2d").drawImage(src, 0, 0);
    if (state.trim) srcCanvas = trimWhitespace(srcCanvas);

    var exportFmt = state.format === "PDF" ? "JPG" : state.format;
    var res = await compressToTarget(srcCanvas, t.w, t.h, exportFmt, t.minKB, t.maxKB, state.white);
    var blob = res.blob;
    blob = await applyDPI(blob, exportFmt, state.dpi300 ? 300 : 0);
    var finalBlob = blob;
    if (state.format === "PDF") finalBlob = await jpegToPdf(blob, res.canvas.width, res.canvas.height, state.dpi300 ? 300 : 96);

    if (state.resultURL) URL.revokeObjectURL(state.resultURL);
    state.resultBlob = finalBlob;
    state.resultBytes = finalBlob.size;
    state.resultW = res.canvas.width;
    state.resultH = res.canvas.height;
    state.resultURL = URL.createObjectURL(finalBlob);

    // Preview
    var box = $("rz-preview");
    if (state.format === "PDF") {
      box.innerHTML = '<div class="preview-empty">📄 PDF ready · ' + fmtKB(finalBlob.size) + '</div>';
    } else {
      box.innerHTML = '<img src="' + state.resultURL + '" alt="Resized preview">';
    }
    // Metrics
    $("m-orig").textContent = state.origW + " × " + state.origH + " px · " + fmtKB(state.origSize);
    $("m-out").textContent = state.resultW + " × " + state.resultH + " px · " + fmtKB(state.resultBytes);
    $("m-fmt").textContent = state.format + (state.dpi300 ? " · 300 DPI" : "");
    var save = state.origSize > 0 ? Math.round((1 - state.resultBytes / state.origSize) * 100) : 0;
    $("m-save").textContent = (save > 0 ? "−" + save + "%" : (save < 0 ? "+" + Math.abs(save) + "%" : "same"));
    $("rz-download").textContent = "Download " + state.format + " · " + fmtKB(state.resultBytes);
  }

  function setPreset(key) {
    state.preset = key;
    var p = PRESETS[key];
    state.white = p.white;
    state.trim = p.trim;
    state.format = p.fmt;
    document.querySelectorAll(".photo-preset").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-preset") === key);
    });
    document.querySelectorAll(".format-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-format") === state.format);
    });
    $("opt-white").checked = state.white;
    $("opt-trim").checked = state.trim;
    $("custom-size-row").classList.toggle("show", key === "custom");
    render();
  }

  function loadFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { window.STToast("File too large (max 5MB)"); return; }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        state.image = img;
        state.origW = img.width; state.origH = img.height;
        state.origSize = file.size; state.origName = file.name || "photo.jpg";
        $("uploaded-bar").classList.add("show");
        $("ub-name").textContent = state.origName;
        $("ub-size").textContent = fmtKB(state.origSize);
        render();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function init() {
    // Bind presets
    document.querySelectorAll(".photo-preset").forEach(function (b) {
      b.addEventListener("click", function () { setPreset(b.getAttribute("data-preset")); });
    });
    // Formats
    document.querySelectorAll(".format-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        state.format = b.getAttribute("data-format");
        document.querySelectorAll(".format-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
        render();
      });
    });
    // Advanced
    $("opt-white").addEventListener("change", function (e) { state.white = e.target.checked; render(); });
    $("opt-trim").addEventListener("change", function (e) { state.trim = e.target.checked; render(); });
    $("opt-dpi").addEventListener("change", function (e) { state.dpi300 = e.target.checked; render(); });
    ["cw", "ch", "ckb"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        state.customW = +$("cw").value || 200;
        state.customH = +$("ch").value || 230;
        state.customKB = +$("ckb").value || 30;
        render();
      });
    });
    // Upload
    var input = $("rz-file");
    var dz = $("dropzone");
    dz.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () { loadFile(input.files[0]); });
    ["dragenter", "dragover"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("dragover"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("dragover"); });
    });
    dz.addEventListener("drop", function (e) { loadFile(e.dataTransfer.files[0]); });
    $("ub-clear").addEventListener("click", function () { makeSampleImage(function (img, size, name) {
      state.image = img; state.origSize = size; state.origName = name;
      state.origW = img.width; state.origH = img.height;
      $("uploaded-bar").classList.remove("show");
      render();
    }); });
    // Download
    $("rz-download").addEventListener("click", function () {
      if (!state.resultBlob) return;
      var a = document.createElement("a");
      a.href = state.resultURL;
      a.download = state.origName.replace(/\.[^.]+$/, "") + "-resized." + extOf(state.format);
      document.body.appendChild(a); a.click(); a.remove();
      window.STToast("Downloaded " + extOf(state.format).toUpperCase());
    });
    // Scenario quick-reference buttons
    document.querySelectorAll(".scenario-use").forEach(function (b) {
      b.addEventListener("click", function () {
        setPreset(b.getAttribute("data-scenario"));
        $("tool").scrollIntoView({ behavior: "smooth", block: "start" });
        window.STToast("Preset applied: " + b.getAttribute("data-label"));
      });
    });

    // Start with built-in sample (no empty state)
    makeSampleImage(function (img, size, name) {
      state.image = img; state.origSize = size; state.origName = name;
      state.origW = img.width; state.origH = img.height;
      setPreset("ssc_photo");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
