/* ==========================================================================
   Phone Scanner v3 — 1:1 Interactive 5-Activity Dummy App + Full-Screen Mode
   Activities: MainActivity, RecycleBinActivity, SettingsActivity,
               HelpActivity, AboutActivity.
   - Settings -> Display uses its own independent phone-only theme & font
     state scoped strictly inside .ps-phone-screen (does NOT modify the site).
   - Main (Recent & All Files) and Recycle Bin match the real Android XML
     layouts (item_scanned_doc.xml, item_folder_row.xml, item_recycle_bin.xml).
   - Deep actions / tools / Recycle Bin / non-Display Settings / Help / About
     entries show a floating Play Store popup with a clickable Play Store link.
   ========================================================================== */
(function () {
  const T = window.PSTheme;

  function ico(id, size = 18, cls = "") {
    return `<svg class="ico ${cls}" width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  function escAttr(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* -------------------- Immersive Full-Screen Gallery Viewer (tools.html & features.html) -------------------- */
  const galleryCards = Array.from(document.querySelectorAll(".gallery-grid .gallery-card"));
  if (galleryCards.length) {
    const MIN_ZOOM = 1;
    const MAX_ZOOM = 3;
    const ZOOM_STEP = 0.5;
    const SWIPE_THRESHOLD = 55;
    const PLUS_ICON = `<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>`;
    const MINUS_ICON = `<svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 13H5v-2h14v2z"/></svg>`;

    let lbIndex = 0;
    let lbEl = null;
    let lbStage = null;
    let lbImg = null;
    let lbEmpty = null;
    let lbZoomReadout = null;
    let lbZoomInBtn = null;
    let lbZoomOutBtn = null;
    let scale = 1;
    let panX = 0;
    let panY = 0;
    let controlsHidden = false;
    let tapTimer = null;
    let lastTapTime = 0;
    let pointerState = null;
    let pinchState = null;

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

    function clampPan() {
      if (!lbImg || scale <= 1) { panX = 0; panY = 0; return; }
      const baseW = lbImg.offsetWidth;
      const baseH = lbImg.offsetHeight;
      const maxX = baseW * scale > window.innerWidth ? (baseW * scale - window.innerWidth) / 2 + 24 : 0;
      const maxY = baseH * scale > window.innerHeight ? (baseH * scale - window.innerHeight) / 2 + 24 : 0;
      panX = clamp(panX, -maxX, maxX);
      panY = clamp(panY, -maxY, maxY);
    }

    function applyTransform(dragDx = 0, animate = false) {
      if (!lbImg) return;
      lbImg.classList.toggle("is-animating", animate);
      if (scale <= 1) {
        lbImg.style.transform = `translate3d(${dragDx}px, 0, 0) scale(1)`;
      } else {
        lbImg.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
      }
      lbEl?.classList.toggle("is-zoomed", scale > 1);
      if (lbZoomReadout) lbZoomReadout.textContent = `${Math.round(scale * 100)}%`;
      if (lbZoomOutBtn) lbZoomOutBtn.disabled = scale <= MIN_ZOOM + 0.01;
      if (lbZoomInBtn) lbZoomInBtn.disabled = scale >= MAX_ZOOM - 0.01;
    }

    function setZoom(nextScale, animate = true) {
      scale = clamp(Math.round(nextScale * 100) / 100, MIN_ZOOM, MAX_ZOOM);
      clampPan();
      applyTransform(0, animate);
    }

    function toggleControls() {
      if (!lbEl) return;
      controlsHidden = !controlsHidden;
      lbEl.classList.toggle("controls-hidden", controlsHidden);
    }

    function showSlide(idx, slideDir = 0) {
      lbIndex = (idx + galleryCards.length) % galleryCards.length;
      const card = galleryCards[lbIndex];
      const title = card.querySelector(".gallery-meta h4")?.textContent || "App Screen";
      const img = card.querySelector("img");
      const loaded = img && img.naturalWidth > 0;

      scale = 1; panX = 0; panY = 0;
      lbEl.setAttribute("aria-label", title);

      if (loaded) {
        lbImg.style.display = "block";
        lbEmpty.style.display = "none";
        lbImg.alt = title;
        lbImg.src = img.src;
        if (slideDir !== 0) {
          lbImg.classList.remove("is-animating");
          lbImg.style.transform = `translate3d(${slideDir * 44}px, 0, 0) scale(1)`;
          void lbImg.offsetWidth;
        }
        applyTransform(0, slideDir !== 0);
      } else {
        lbImg.style.display = "none";
        lbImg.removeAttribute("src");
        lbEmpty.style.display = "block";
        applyTransform(0, false);
      }
    }

    function closeLightbox() {
      if (!lbEl) return;
      if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; }
      lbEl.remove();
      lbEl = null; lbStage = null; lbImg = null; lbEmpty = null;
      lbZoomReadout = null; lbZoomInBtn = null; lbZoomOutBtn = null;
      pointerState = null; pinchState = null;
      document.body.classList.remove("modal-open");
    }

    function openLightbox(idx) {
      if (!lbEl) {
        controlsHidden = false;
        lbEl = document.createElement("div");
        lbEl.className = "ps-lb";
        lbEl.setAttribute("role", "dialog");
        lbEl.setAttribute("aria-modal", "true");
        const multi = galleryCards.length > 1;
        lbEl.innerHTML = `
          <div class="ps-lb-stage" data-lb-stage>
            <img class="ps-lb-img" data-lb-img alt="" draggable="false" />
            <p class="ps-lb-empty" data-lb-empty style="display:none;">Preview unavailable.</p>
          </div>
          <button type="button" class="ps-lb-btn ps-lb-close" data-lb-close aria-label="Close">${ico("ic_close_24", 22)}</button>
          ${multi ? `<button type="button" class="ps-lb-btn ps-lb-arrow ps-lb-prev" data-lb-prev aria-label="Previous screenshot">${ico("ic_chevron_left_24", 26)}</button>` : ""}
          ${multi ? `<button type="button" class="ps-lb-btn ps-lb-arrow ps-lb-next" data-lb-next aria-label="Next screenshot">${ico("ic_chevron_right_24", 26)}</button>` : ""}
          <div class="ps-lb-zoom-bar" data-lb-zoombar role="group" aria-label="Zoom controls">
            <button type="button" class="ps-lb-zoom-btn" data-lb-zoom-out aria-label="Zoom out">${MINUS_ICON}</button>
            <button type="button" class="ps-lb-zoom-readout" data-lb-zoom-reset aria-label="Reset zoom">100%</button>
            <button type="button" class="ps-lb-zoom-btn" data-lb-zoom-in aria-label="Zoom in">${PLUS_ICON}</button>
          </div>
        `;
        document.body.appendChild(lbEl);
        document.body.classList.add("modal-open");

        lbStage = lbEl.querySelector("[data-lb-stage]");
        lbImg = lbEl.querySelector("[data-lb-img]");
        lbEmpty = lbEl.querySelector("[data-lb-empty]");
        lbZoomReadout = lbEl.querySelector("[data-lb-zoom-reset]");
        lbZoomInBtn = lbEl.querySelector("[data-lb-zoom-in]");
        lbZoomOutBtn = lbEl.querySelector("[data-lb-zoom-out]");

        lbEl.querySelector("[data-lb-close]").addEventListener("click", (e) => { e.stopPropagation(); closeLightbox(); });
        lbEl.querySelector("[data-lb-prev]")?.addEventListener("click", (e) => { e.stopPropagation(); showSlide(lbIndex - 1, -1); });
        lbEl.querySelector("[data-lb-next]")?.addEventListener("click", (e) => { e.stopPropagation(); showSlide(lbIndex + 1, 1); });
        lbZoomOutBtn.addEventListener("click", (e) => { e.stopPropagation(); setZoom(scale - ZOOM_STEP, true); });
        lbZoomInBtn.addEventListener("click", (e) => { e.stopPropagation(); setZoom(scale + ZOOM_STEP, true); });
        lbZoomReadout.addEventListener("click", (e) => { e.stopPropagation(); setZoom(1, true); });

        /* Pointer drag (swipe at 1x, pan when zoomed) + single-tap toggle + double-tap zoom */
        lbStage.addEventListener("pointerdown", (e) => {
          if ((e.pointerType === "mouse" && e.button !== 0) || pinchState) return;
          pointerState = {
            id: e.pointerId, startX: e.clientX, startY: e.clientY,
            origPanX: panX, origPanY: panY, moved: false, swipeMode: false
          };
          lbStage.setPointerCapture?.(e.pointerId);
        });

        lbStage.addEventListener("pointermove", (e) => {
          if (!pointerState || pointerState.id !== e.pointerId || pinchState) return;
          const dx = e.clientX - pointerState.startX;
          const dy = e.clientY - pointerState.startY;
          if (!pointerState.moved && Math.hypot(dx, dy) > 8) {
            pointerState.moved = true;
            pointerState.swipeMode = scale <= 1 && Math.abs(dx) >= Math.abs(dy);
          }
          if (!pointerState.moved) return;
          if (scale > 1) {
            panX = pointerState.origPanX + dx;
            panY = pointerState.origPanY + dy;
            clampPan();
            applyTransform(0, false);
          } else if (pointerState.swipeMode && galleryCards.length > 1) {
            applyTransform(dx, false);
          }
        });

        function finishPointer(e, cancelled) {
          if (!pointerState || pointerState.id !== e.pointerId) return;
          const ps = pointerState;
          pointerState = null;
          const dx = e.clientX - ps.startX;
          const dy = e.clientY - ps.startY;
          if (!cancelled && ps.moved && scale <= 1 && ps.swipeMode && galleryCards.length > 1) {
            if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.1) {
              showSlide(dx < 0 ? lbIndex + 1 : lbIndex - 1, dx < 0 ? 1 : -1);
            } else {
              applyTransform(0, true);
            }
            return;
          }
          if (!cancelled && !ps.moved) {
            const now = Date.now();
            if (now - lastTapTime < 260) {
              if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; }
              lastTapTime = 0;
              setZoom(scale > 1 ? 1 : 2, true);
            } else {
              lastTapTime = now;
              if (tapTimer) clearTimeout(tapTimer);
              tapTimer = setTimeout(() => { tapTimer = null; toggleControls(); }, 230);
            }
          }
        }
        lbStage.addEventListener("pointerup", (e) => finishPointer(e, false));
        lbStage.addEventListener("pointercancel", (e) => finishPointer(e, true));

        /* Two-finger pinch-to-zoom */
        lbStage.addEventListener("touchstart", (e) => {
          if (e.touches.length === 2) {
            pointerState = null;
            const d = Math.hypot(
              e.touches[1].clientX - e.touches[0].clientX,
              e.touches[1].clientY - e.touches[0].clientY
            );
            pinchState = { startDist: Math.max(10, d), startScale: scale };
          }
        }, { passive: true });
        lbStage.addEventListener("touchmove", (e) => {
          if (e.touches.length === 2 && pinchState) {
            e.preventDefault();
            const d = Math.hypot(
              e.touches[1].clientX - e.touches[0].clientX,
              e.touches[1].clientY - e.touches[0].clientY
            );
            setZoom(pinchState.startScale * (d / pinchState.startDist), false);
          }
        }, { passive: false });
        lbStage.addEventListener("touchend", (e) => {
          if (e.touches.length < 2) pinchState = null;
        }, { passive: true });

        /* Mouse wheel zoom on desktop */
        lbStage.addEventListener("wheel", (e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.25 : -0.25;
          setZoom(scale + delta, false);
        }, { passive: false });
      }
      showSlide(idx, 0);
    }

    galleryCards.forEach((card, i) => {
      card.classList.add("clickable-shot");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.addEventListener("click", () => openLightbox(i));
      card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(i); } });
    });
    document.addEventListener("keydown", (e) => {
      if (!lbEl) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft" && galleryCards.length > 1) showSlide(lbIndex - 1, -1);
      else if (e.key === "ArrowRight" && galleryCards.length > 1) showSlide(lbIndex + 1, 1);
      else if (e.key === "+" || e.key === "=") setZoom(scale + ZOOM_STEP, true);
      else if (e.key === "-" || e.key === "_") setZoom(scale - ZOOM_STEP, true);
      else if (e.key === "0") setZoom(1, true);
    });
    window.addEventListener("resize", () => { if (lbEl) { clampPan(); applyTransform(0, false); } });
  }

  /* -------------------- Interactive 5-Activity Dummy App -------------------- */
  const stage = document.getElementById("psDummyAppStage");
  if (!stage || !T) return;

  const bezelEl = stage.querySelector(".ps-phone-bezel");
  const screenEl = stage.querySelector("[data-app-screen]");
  const PLAY_URL = "https://play.google.com/store/apps/details?id=com.phone.scanner";
  const PLAY_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.609 1.814L13.792 12 3.61 22.186a1.75 1.75 0 0 1-.61-1.33V3.144c0-.517.224-.998.609-1.33zm11.24 11.242l2.637 2.636-11.21 6.385 8.573-9.021zm3.748-2.136l2.444 1.392c.78.445.78 1.565 0 2.01l-2.444 1.392-2.69-2.69 2.69-2.104zM6.276 1.923l11.21 6.385-2.637 2.636-8.573-9.021z"/></svg>`;

  /* -------------------- Independent Phone-Only Theme State -------------------- */
  const mqlDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  let phonePrefs = Object.assign({}, T.get().prefs);

  function getPhoneSnap() {
    const p = phonePrefs;
    const isDark = p.themeFollowSystem ? Boolean(mqlDark && mqlDark.matches) : p.themeMode === "dark";
    const color = p.colorFollowSystem
      ? T.PRESET_COLORS[0]
      : (T.PRESET_COLORS.find((c) => c.id === p.colorId) || T.PRESET_COLORS[22]);
    const style = p.colorFollowSystem
      ? T.PALETTE_STYLES[0]
      : (color.isMono ? T.PALETTE_STYLES[4] : (T.PALETTE_STYLES.find((s) => s.id === p.paletteStyle) || T.PALETTE_STYLES[0]));
    const contrast = T.CONTRAST_LEVELS.find((c) => c.id === p.contrastLevel) || T.CONTRAST_LEVELS[0];
    const font = p.fontStyleFollowSystem
      ? T.FONTS[0]
      : (T.FONTS.find((f) => f.id === p.fontId) || T.FONTS[1]);
    const scale = p.fontSizeFollowSystem ? T.FONT_STEPS[3] : (T.FONT_STEPS[p.fontSizeStep] || T.FONT_STEPS[3]);
    return { prefs: p, isDark, color, style, contrast, font, scale };
  }

  function applyPhoneTheme() {
    const snap = getPhoneSnap();
    if (typeof T.buildSchemeTokens === "function") {
      const tokens = T.buildSchemeTokens(snap.color.hex, snap.isDark, snap.prefs.amoled, snap.style.id, snap.contrast.id);
      for (const [k, v] of Object.entries(tokens)) {
        screenEl.style.setProperty(k, v);
      }
    }
    const fontCss = snap.font.file ? `"${snap.font.family}", ${snap.font.fallback}` : snap.font.family;
    screenEl.style.setProperty("--font-main", fontCss);
    screenEl.style.setProperty("--font-scale", String(snap.scale.scale));
    screenEl.setAttribute("data-phone-dark", String(snap.isDark));
    if (bezelEl) bezelEl.setAttribute("data-bezel-dark", String(snap.isDark));
    if (snap.font.file) T.loadFont(snap.font);
    return snap;
  }

  function updatePhonePrefs(patch, skipRender = false) {
    phonePrefs = Object.assign({}, phonePrefs, patch);
    applyPhoneTheme();
    if (!skipRender) render();
  }

  /* -------------------- Real 1:1 Demo Data (Matches Screenshot01_Home_Recent.png & Adapters) -------------------- */
  const DOCS = [
    { id: "d1", name: "PS_Scan_20261228_174532", folder: null, pages: 2, size: "10.0 MB", bytes: 10.0, date: "28 Dec, 05:45 PM", drive: "done", sig: true, ocr: "Monthly utility bill summary and payment confirmation receipt." },
    { id: "d2", name: "PS_Scan_20261230_134312", folder: "Office", pages: 6, size: "30.3 MB", bytes: 30.3, date: "30 Dec, 01:43 PM", drive: "done", sig: false, ocr: "Quarterly project report with budget breakdown and milestones." },
    { id: "d3", name: "PS_Scan_20261230_133944", folder: "Office", pages: 3, size: "15.5 MB", bytes: 15.5, date: "30 Dec, 01:39 PM", drive: "upload", sig: false, ocr: "Handwritten English meeting notes indexed offline with Handwriting Boost." },
    { id: "d4", name: "PS_Scan_20261228_110627", folder: "Legal", pages: 3, size: "15.6 MB", bytes: 15.6, date: "28 Dec, 11:06 AM", drive: "done", sig: true, ocr: "Signed lease renewal draft with verification stamp." },
    { id: "d5", name: "PS_OCR_Scan_20261229_213418", folder: null, pages: 1, size: "157.0 KB", bytes: 0.157, date: "29 Dec, 09:34 PM", drive: "done", sig: false, ocr: "Extracted office circular text in English and Hindi OCR." },
    { id: "d6", name: "PS_Imported_IMG_20261228_130117", folder: "Personal", pages: 1, size: "559.5 KB", bytes: 0.559, date: "28 Dec, 01:01 PM", drive: "none", sig: false, ocr: "Imported gallery scan enhanced with AI Color filter." },
    { id: "d7", name: "PS_Scan_20261228_154218", folder: "Office", pages: 1, size: "5.1 MB", bytes: 5.1, date: "28 Dec, 03:42 PM", drive: "done", sig: false, ocr: "Travel reimbursement invoice for December client visit." },
    { id: "d8", name: "PS_Imported_20261228_152409", folder: "Personal", pages: 2, size: "459.3 KB", bytes: 0.459, date: "28 Dec, 03:24 PM", drive: "upload", sig: false, ocr: "Warranty card copy saved offline as an editable PS Doc." }
  ];

  const FOLDERS = ["Office", "Personal", "Legal"].map((name) => {
    const inside = DOCS.filter((d) => d.folder === name);
    const totalMb = inside.reduce((acc, d) => acc + d.bytes, 0);
    return {
      name,
      count: inside.length,
      sizeStr: totalMb >= 1 ? `${totalMb.toFixed(1)} MB` : `${Math.round(totalMb * 1024)} KB`
    };
  });

  const TRASH_DOCS = [
    { name: "PS_Scan_20261230_091520", size: "10.2 MB", pages: 2, rel: "4h ago", left: "29 days left" },
    { name: "PS_Imported_IMG_20261229_224011", size: "1.4 MB", pages: 1, rel: "14h ago", left: "29 days left" },
    { name: "PS_Scan_20261229_181205", size: "11.2 MB", pages: 3, rel: "21h ago", left: "29 days left" }
  ];

  const TRASH_ZIPS = [
    { name: "PS_Scan_20261223_164509", size: "2.6 MB", pages: 4, rel: "6d ago", left: "23 days left" },
    { name: "PS_OCR_Scan_20261218_103012", size: "1.7 MB", pages: 2, rel: "12d ago", left: "17 days left" }
  ];

  const TOOL_GROUPS = [
    {
      title: "View, Edit & Merge", icon: "ic_icon_pdf",
      items: [
        { id: "open_pdf", icon: "ic_icon_pdf_open", name: "Open PDF (Read Only)", sub: "View, search & verify signatures" },
        { id: "edit_pdf", icon: "ic_icon_edit_pdf", name: "Edit PDF", sub: "Import pages at 2.0× / 3.5× / 6.0×" },
        { id: "img_pdf", icon: "ic_icon_images_to_pdf", name: "Create PDF from Images", sub: "Gallery photos → clean PDF" },
        { id: "split_merge", icon: "ic_icon_split_merge", name: "Split & Merge PDF", sub: "Checkboxes & From–To part rows" }
      ]
    },
    {
      title: "Optimize & Compress", icon: "ic_compress_24",
      items: [
        { id: "comp_pdf", icon: "ic_icon_compress_pdf", name: "Compress PDF", sub: "Live size estimate offline" },
        { id: "comp_img", icon: "ic_icon_compress_image", name: "Compress Image", sub: "Exact KB/MB target & EXIF strip" }
      ]
    },
    {
      title: "Sign, Stamp & Protect", icon: "ic_draw_signature_24",
      items: [
        { id: "sign_pdf", icon: "ic_draw_signature_24", name: "Sign PDF", sub: "Visual eSign & date stamps" },
        { id: "watermark", icon: "ic_ps_watermark", name: "Add Watermark", sub: "Print-safe dotted halftone" },
        { id: "hf", icon: "ic_icon_header_footer", name: "Header & Footer", sub: "Page 1 of N & safe margins" },
        { id: "protect", icon: "ic_icon_protect_pdf", name: "Protect / Unlock PDF", sub: "128-bit AES password lock" }
      ]
    },
    {
      title: "Scan, OCR & Smart Tools", icon: "ic_scan",
      items: [
        { id: "ocr", icon: "ic_icon_ocr_txt", name: "Extract Text (OCR)", sub: "Offline .txt & .docx export" },
        { id: "id_card", icon: "ic_icon_id_card", name: "Scan ID Card", sub: "Front & Back on 300 DPI A4" },
        { id: "qr", icon: "ic_qr_scanner_24", name: "QR & Barcode", sub: "Smart scan & custom creator" }
      ]
    }
  ];

  const HELP_OVERVIEW_STEPS = [
    "Scan Document, ID Card, or QR right from the camera (or import photos, PDFs, .pszip, and fonts).",
    "Edit safely with Crop & Dewarp, 6 Filters, Brush, Magic Clean, Text, and Resize — original stays untouched.",
    "Organize in Folders, pin live Home Screen widgets, search text inside scans, and read (or verify signatures) in PDF Reader.",
    "Use 13 PS Tools, protect files with App Lock & Password Vault, and back up locally (.pszip / .psbackup) or optionally to Google Drive."
  ];

  const HELP_OVERVIEW_SECTIONS = [
    ["ic_home", "Home, Folders & Widgets", "Find files fast and manage them in batches"],
    ["ic_camera", "Camera Modes & Import", "Fast capture and sharing from other apps"],
    ["ic_layers_24", "Document Workspace (Viewer)", "Reorder pages, batch edit, and tune PDF output"],
    ["ic_brush_24px", "Full Page Editor (5 Tools)", "Safe edits with HD zoom — originals stay untouched"],
    ["ic_icon_pdf", "PDF Reader", "Tabs, multi-window, copy, and search"],
    ["ic_icon_split_merge", "13 Built-In PS Tools", "All PDF, image, OCR, ID, and QR utilities"],
    ["ic_shield_24", "OCR, Privacy & Security", "Offline work, App Lock, and Password Vault"],
    ["ic_settings_24", "Themes, Fonts, Hints & Backups", "Customize Phone Scanner and protect your library"]
  ];

  const HELP_GUIDE_TOPICS = [
    ["ic_layers_24", "How Phone Scanner Works (Safe Editing Flow)", "Follow a page from original photo through edits, OCR, and final PDF"],
    ["ic_home", "Home Screen, Tabs, Live Widgets, Search & Multi-Select", "Navigate faster, organize folders, and handle files in batches"],
    ["ic_camera", "Camera Modes, Auto-Capture & Dewarp", "Capture clean, flat scans quickly in any lighting"],
    ["ic_layers_24", "Document Workspace (Viewer Screen)", "Arrange pages, insert scans, batch edit, and tune PDF output"],
    ["ic_brush_24px", "Full Page Editor (All 5 Tools & Sub-Menus)", "Crop, Filters, Brush & Magic Clean, Add Text, and Resize"],
    ["ic_icon_pdf", "PDF Reader, Drawer Tabs & Multi-Window", "Read comfortably, switch open files fast, copy text, and search inside PDFs"],
    ["ic_icon_split_merge", "13 Built-In PS Tools (Complete PDF, Scan & QR Suite)", "Step-by-step guide to every utility inside the Tools tab"],
    ["ic_save", "Document Quality, Compression & Storage", "Balance sharpness and file size for imports, exports, and saved documents"],
    ["ic_text_fields_24px", "On-Device PS OCR & Inside-Document Search", "How offline text recognition and searchable PDFs work"],
    ["ic_lock_24", "App Lock & PDF Password Vault", "Keep Phone Scanner and encrypted PDFs protected locally"],
    ["ic_settings_24", "Appearance, Fonts, Hints, Privacy, Recycle Bin & Backups", "Customize your app, manage tips, and back up safely"],
    ["ic_filters_wand_stars_24px", "Pro Tips, Shortcuts & Troubleshooting", "Hidden time-savers, best practices, and quick fixes"]
  ];

  const ABOUT_LIBS = [
    ["OpenCV", "Apache License 2.0"],
    ["LiteRT (TensorFlow Lite)", "Apache License 2.0"],
    ["ONNX Runtime", "MIT License"],
    ["PaddleOCR", "Apache License 2.0"],
    ["DocAligner (FastViT Backbone)", "Apache 2.0 / Apple Sample Code"],
    ["DocCornerNet", "MIT License"],
    ["UVDoc", "MIT License"],
    ["GCDRNet", "MIT License"],
    ["AndroidX CameraX", "Apache License 2.0"],
    ["PdfBox-Android & Apache PDFBox", "Apache License 2.0"],
    ["The Legion of the Bouncy Castle", "Bouncy Castle License"],
    ["Subsampling Scale Image View", "Apache License 2.0"],
    ["PhotoView", "Apache License 2.0"],
    ["Glide", "BSD-2-Clause / MIT / Apache 2.0"],
    ["Gson", "Apache License 2.0"],
    ["Kotlin Standard Library & Coroutines", "Apache License 2.0"],
    ["Material Components for Android", "Apache License 2.0"],
    ["AndroidX Jetpack Components", "Apache License 2.0"],
    ["Shimmer for Android", "BSD-3-Clause License"],
    ["ZXing (Zebra Crossing)", "Apache License 2.0"]
  ];

  const ABOUT_FONTS = [
    ["Noto Fonts (Sans, Serif, Mono, Devanagari)", "SIL Open Font License 1.1"],
    ["Liberation Fonts (Sans, Serif, Mono, Narrow)", "SIL Open Font License 1.1"],
    ["Carlito", "SIL Open Font License 1.1"],
    ["Caladea", "SIL Open Font License 1.1"],
    ["Gelasio", "SIL Open Font License 1.1"],
    ["Fira Sans", "SIL Open Font License 1.1"],
    ["Poppins", "SIL Open Font License 1.1"],
    ["Ubuntu Font", "Ubuntu Font Licence 1.0"]
  ];

  // Strictly 5 core activities: home | recycle | settings | help | about
  const state = {
    stack: [{ route: "home" }],
    orientation: "portrait", // "portrait" | "landscape"
    landRailCollapsed: false,
    homeTab: "recent",       // "recent" | "files" | "tools"
    currentFolder: null,     // null (Root) | "Office" | "Personal" | "Legal"
    settingsTab: "display",  // "display" | "docs" | "notices" | "security" | "backup"
    recycleTab: "docs",      // "docs" | "zip"
    helpTab: "overview",     // "overview" | "guide"
    aboutTab: "info",        // "info" | "libraries"
    searchOpen: false,
    searchQuery: "",
    drawerOpen: false,
    sheet: null,
    popup: null,
    popupTimer: null,
    toast: null,
    toastTimer: null,
    isDraggingSlider: false,
    trueFs: false,
    preTrueFsOrient: null,
    preTrueFsRail: false,
    trueFsHistoryPushed: false,
    suppressNextPop: false,
    topExitTimer: null
  };

  function currentRoute() { return state.stack[state.stack.length - 1]; }
  function pushRoute(route) {
    state.drawerOpen = false; state.sheet = null; state.popup = null; state.searchOpen = false;
    state.stack.push({ route }); render();
  }
  function resetToRoute(route) {
    state.drawerOpen = false; state.sheet = null; state.popup = null; state.searchOpen = false;
    state.stack = [{ route }]; render();
  }
  function goBack() {
    if (state.sheet) { state.sheet = null; render(); return; }
    if (state.drawerOpen) { state.drawerOpen = false; render(); return; }
    if (state.popup) { dismissPopup(); return; }
    if (state.searchOpen) { state.searchOpen = false; state.searchQuery = ""; render(); return; }
    if (currentRoute().route === "home" && state.homeTab === "files" && state.currentFolder) {
      state.currentFolder = null; render(); return;
    }
    if (state.stack.length > 1) { state.stack.pop(); render(); return; }
    showToast("You're on Home — open the menu or tap any tab to explore");
  }

  function showToast(msg, durationMs = 2400) {
    state.popup = null; state.toast = msg; clearTimeout(state.toastTimer);
    renderOverlaysOnly();
    state.toastTimer = setTimeout(() => { state.toast = null; renderOverlaysOnly(); }, durationMs);
  }
  function showPlayPopup(title, msg) {
    state.toast = null;
    state.popup = {
      title: title || "Experience the Full App",
      msg: msg || "This feature works inside the real Android app. Get Phone Scanner on Google Play to try it offline."
    };
    clearTimeout(state.popupTimer); renderOverlaysOnly();
    state.popupTimer = setTimeout(dismissPopup, 5600);
  }
  function dismissPopup() { clearTimeout(state.popupTimer); state.popup = null; renderOverlaysOnly(); }

  function renderOverlaysOnly() {
    screenEl.querySelectorAll(".psa-toast, .psa-play-popup").forEach((el) => el.remove());
    if (state.popup) {
      const box = document.createElement("div");
      box.className = "psa-play-popup";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-live", "polite");
      box.innerHTML = `
        <div class="psa-play-pop-top">
          <span class="psa-play-badge">${PLAY_ICON}</span>
          <div class="psa-play-copy">
            <strong>${state.popup.title}</strong>
            <span>${state.popup.msg}</span>
          </div>
          <button type="button" class="psa-play-close" data-dismiss-popup aria-label="Dismiss">${ico("ic_close_24", 16)}</button>
        </div>
        <div class="psa-play-actions">
          <span class="psa-play-hint">Android 10+ &bull; Offline-First</span>
          <a class="psa-play-link" href="${PLAY_URL}" target="_blank" rel="noopener noreferrer">${PLAY_ICON} Get on Google Play</a>
        </div>
      `;
      box.addEventListener("mouseenter", () => clearTimeout(state.popupTimer));
      box.addEventListener("mouseleave", () => { clearTimeout(state.popupTimer); state.popupTimer = setTimeout(dismissPopup, 3200); });
      box.querySelector("[data-dismiss-popup]").addEventListener("click", dismissPopup);
      screenEl.appendChild(box);
    } else if (state.toast) {
      const el = document.createElement("div");
      el.className = "psa-toast";
      el.setAttribute("role", "status");
      el.textContent = state.toast;
      screenEl.appendChild(el);
    }
  }

  function openSheet(title, bodyHtml, footHtml = "", onMount = null) {
    state.popup = null; state.sheet = { title, bodyHtml, footHtml, onMount }; render();
  }
  function closeSheet() { state.sheet = null; render(); }

  function statusBarHtml(isSurface) {
    return `
      <div class="psa-status${isSurface ? " surface" : ""}">
        <span>10:24</span>
        <span class="psa-notch" aria-hidden="true"></span>
        <span class="psa-status-right">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 9l2 2a12.73 12.73 0 0 1 18 0l2-2A15.56 15.56 0 0 0 1 9zm8 8l3 3 3-3a4.24 4.24 0 0 0-6 0zm-4-4l2 2a7.07 7.07 0 0 1 10 0l2-2a9.9 9.9 0 0 0-14 0z"/></svg>
          <span>86%</span>
          ${stage.classList.contains("is-fullscreen") ? `<button type="button" class="dummy-mobile-exit-fs psa-icon-btn" style="width:22px;height:22px;margin-left:3px;" data-exit-fs aria-label="Exit full screen">${ico("ic_close_24", 14)}</button>` : ""}
        </span>
      </div>
    `;
  }

  function renderDrawerHtml() {
    if (!state.drawerOpen) return "";
    const cur = currentRoute().route;
    return `
      <div class="psa-drawer-backdrop" data-close-drawer>
        <aside class="psa-drawer" aria-label="App Navigation Drawer">
          <div class="psa-drawer-head">
            <img src="assets/app-icon-fg.png" alt="Phone Scanner" width="38" height="38" style="background:transparent;border:0;object-fit:contain;" />
            <div>
              <strong style="display:block;font-size:1em;">Phone Scanner</strong>
              <span class="muted" style="font-size:0.74em;">Offline-First Suite</span>
            </div>
          </div>
          <button type="button" class="psa-drawer-item${cur === "home" ? " active" : ""}" data-nav="home">${ico("ic_home", 18)} Home</button>
          <button type="button" class="psa-drawer-item${cur === "recycle" ? " active" : ""}" data-nav="recycle">${ico("ic_restore_24", 18)} Recycle Bin</button>
          <button type="button" class="psa-drawer-item${cur === "settings" ? " active" : ""}" data-nav="settings">${ico("ic_settings_24", 18)} Settings</button>
          <button type="button" class="psa-drawer-item${cur === "help" ? " active" : ""}" data-nav="help">${ico("ic_help_24", 18)} Help &amp; Guide</button>
          <button type="button" class="psa-drawer-item${cur === "about" ? " active" : ""}" data-nav="about">${ico("ic_info_24", 18)} About</button>
          <div style="height:1px;background:var(--md-sys-color-outline-variant);margin:8px 4px;"></div>
          <div style="margin-top:auto;padding-top:10px;display:grid;gap:4px;">
            <a class="psa-drawer-item" href="privacy-policy.html">${ico("ic_shield_24", 17)} Privacy Policy</a>
            <a class="psa-drawer-item" href="terms.html">${ico("ic_icon_pdf_open", 17)} Terms of Service</a>
          </div>
        </aside>
      </div>
    `;
  }

  /* -------------------- Activity 1: MainActivity (1:1 Recent & All Files) -------------------- */
  function driveIconHtml(drive) {
    if (drive === "done") return `<span class="psa-cloud-ico done" title="Uploaded to Google Drive">${ico("ic_cloud_done_24", 14)}</span>`;
    if (drive === "upload") return `<span class="psa-cloud-ico upload" title="Tap to upload to Google Drive">${ico("ic_cloud_upload_24", 14)}</span>`;
    return "";
  }

  function renderDocCardHtml(d, isOcrMatch = false) {
    const pagesText = `${d.pages} ${d.pages === 1 ? "Page" : "Pages"}`;
    const subText = isOcrMatch ? d.ocr : `${pagesText} • ${d.size} • ${d.date}`;
    return `
      <button type="button" class="psa-doc-card" data-play-title="${escAttr(d.name)}" data-play-msg="Open Document Workspace, Edit Pages, OCR &amp; export inside the full Android app.">
        <span class="psa-thumb">
          <i class="h"></i><i></i><i class="s"></i><i></i><i class="s"></i>${d.sig ? `<i class="sig"></i>` : ""}
        </span>
        <span class="psa-doc-meta">
          <strong>${d.name}</strong>
          <span class="psa-doc-sub">
            <span class="psa-sub-txt${isOcrMatch ? " match" : ""}">${subText}</span>
            ${driveIconHtml(d.drive)}
          </span>
        </span>
        <span class="psa-more-btn" aria-hidden="true">${ico("ic_more", 20)}</span>
      </button>
    `;
  }

  function renderHomeHtml() {
    const q = state.searchQuery.trim().toLowerCase();

    const appbar = state.searchOpen
      ? `
        <div class="psa-appbar surface bordered">
          <button type="button" class="psa-icon-btn" data-toggle-search aria-label="Close search">${ico("ic_arrow_back_24", 20)}</button>
          <input type="search" class="psa-search-input" data-home-search value="${state.searchQuery.replace(/"/g, "&quot;")}" placeholder="Search documents or OCR text..." aria-label="Search documents" />
        </div>
      `
      : `
        <div class="psa-appbar">
          <button type="button" class="psa-icon-btn" data-open-drawer aria-label="Open menu">${ico("ic_menu", 22)}</button>
          <img class="psa-appbar-ico" src="assets/app-icon-fg.png" alt="Phone Scanner" />
          <div class="psa-title-wrap"><div class="psa-title">Phone Scanner</div></div>
          <button type="button" class="psa-icon-btn" data-toggle-search aria-label="Search documents">${ico("ic_search_24", 21)}</button>
        </div>
      `;

    let body = "";
    if (state.homeTab === "recent") {
      const matches = DOCS.filter((d) => !q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q));
      body = matches.length
        ? matches.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")
        : `<div class="psa-card" style="padding:20px;text-align:center;font-size:0.86em;color:var(--md-sys-color-on-surface-variant);">No matching documents or OCR text.</div>`;
    } else if (state.homeTab === "files") {
      const folder = state.currentFolder;
      if (folder) {
        const inside = DOCS.filter((d) => d.folder === folder && (!q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q)));
        const docWord = inside.length === 1 ? "doc" : "docs";
        body = `
          <div class="psa-files-head">
            <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-folder-back aria-label="Back to All Files">${ico("ic_arrow_back_24", 19)}</button>
            <strong>${folder} (${inside.length} ${docWord})</strong>
            <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-play-title="Folder Options" data-play-msg="Sort, change layout (Detailed, Normal, Compact, Grid) or create folders in the full app." aria-label="Menu options">${ico("ic_more", 19)}</button>
          </div>
          ${inside.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")}
        `;
      } else {
        const rootDocs = DOCS.filter((d) => !d.folder && (!q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q)));
        const shownFolders = q ? FOLDERS.filter((f) => f.name.toLowerCase().includes(q)) : FOLDERS;
        const headerLbl = `All Documents (${FOLDERS.length} folders, ${DOCS.length} docs)`;
        body = `
          <div class="psa-files-head">
            <strong>${headerLbl}</strong>
            <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-play-title="All Files Menu" data-play-msg="Create Folder, Sort By, or switch between Detailed, Normal, Compact &amp; 2×2 Grid views in the full app." aria-label="Menu options">${ico("ic_more", 19)}</button>
          </div>
          ${shownFolders.map((f) => `
            <button type="button" class="psa-folder-card" data-open-folder="${f.name}">
              <span class="psa-folder-ico">${ico("ic_folder_24", 30)}</span>
              <span class="psa-folder-meta">
                <strong>${f.name}</strong>
                <span>${f.count} ${f.count === 1 ? "document" : "documents"} &bull; ${f.sizeStr}</span>
              </span>
              <span class="psa-more-btn" aria-hidden="true">${ico("ic_more", 20)}</span>
            </button>
          `).join("")}
          ${rootDocs.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")}
        `;
      }
    } else {
      body = `
        <div style="font-size:0.78em;color:var(--md-sys-color-on-surface-variant);padding:0 2px;">All <strong>13 built-in offline PDF, OCR, ID, and QR tools.</strong></div>
        ${TOOL_GROUPS.map((g) => `
          <div class="psa-cat static">${ico(g.icon, 16)} ${g.title}</div>
          <div class="psa-card">
            ${g.items.map((t) => `
              <button type="button" class="psa-row" data-play-title="${escAttr(t.name)}" data-play-msg="Experience this tool offline in the full Phone Scanner Android app.">
                <span class="psa-tool-ico">${ico(t.icon, 24)}</span>
                <span class="psa-row-txt"><strong>${t.name}</strong><span>${t.sub}</span></span>
                ${ico("ic_chevron_right_24", 16, "psa-row-ico")}
              </button>
            `).join("")}
          </div>
        `).join("")}
      `;
    }

    return `
      ${appbar}
      <div class="psa-body" style="gap:8px;padding-top:${state.homeTab === "files" ? "6px" : "10px"};">${body}</div>
      <button type="button" class="psa-fab" data-play-title="Camera Scanner" data-play-msg="3-mode Camera (Document, ID Card, QR), Auto-Capture &amp; Dewarp run natively on Android." aria-label="Open Camera Scanner">${ico("ic_camera", 26)}</button>
      <div class="psa-bnav">
        <button type="button" class="psa-bnav-btn${state.homeTab === "recent" ? " active" : ""}" data-htab="recent">
          <span class="psa-bnav-pill">${ico("ic_recent_filled", 19)}</span><span>Recent</span>
        </button>
        <button type="button" class="psa-bnav-btn${state.homeTab === "files" ? " active" : ""}" data-htab="files">
          <span class="psa-bnav-pill">${ico("ic_files", 19)}</span><span>All Files</span>
        </button>
        <button type="button" class="psa-bnav-btn${state.homeTab === "tools" ? " active" : ""}" data-htab="tools">
          <span class="psa-bnav-pill">${ico("ic_ps_tools", 19)}</span><span>PS Tools</span>
        </button>
      </div>
    `;
  }

  /* -------------------- Activity 2: RecycleBinActivity (1:1 Exact Match) -------------------- */
  function renderRecycleHtml() {
    const isDocs = state.recycleTab === "docs";
    const items = isDocs ? TRASH_DOCS : TRASH_ZIPS;
    const bannerDesc = isDocs
      ? "Uncompressed PS Docs stay here for 24 hours, then auto-archive as .pszip. Auto-deleted after 30 days."
      : "Compact .pszip archives with originals & edit layers (no processed images or PDFs). Auto-deleted after 30 days.";
    const storageLine = isDocs ? "PS Docs size: 22.8 MB" : ".pszip size: 4.3 MB";

    return `
      <div class="psa-appbar">
        <button type="button" class="psa-icon-btn" data-open-drawer aria-label="Open menu">${ico("ic_menu", 22)}</button>
        <div class="psa-title-wrap"><div class="psa-title">Recycle Bin</div></div>
        <button type="button" class="psa-icon-btn" data-play-title="Empty Bin" data-play-msg="Permanent delete &amp; batch Recycle Bin controls run inside the full Android app." aria-label="Empty Bin">${ico("ic_delete_all_24", 21)}</button>
      </div>
      <div class="psa-body no-fab" style="gap:8px;">
        <div class="psa-rb-banner">
          <p>${bannerDesc}</p>
          <div class="psa-rb-storage">${storageLine}</div>
        </div>
        ${items.map((it) => `
          <div class="psa-rb-card">
            <div class="psa-rb-thumb${isDocs ? "" : " zip"}">
              <i class="h"></i><i></i><i class="s"></i><i></i><i class="s"></i>
            </div>
            <div class="psa-rb-main">
              <div class="psa-rb-top">
                <button type="button" class="psa-rb-name" data-play-title="${escAttr(it.name)}" data-play-msg="Preview, inspect info, restore, or manage this item in the full Android app.">${it.name}</button>
                <button type="button" class="psa-icon-btn" style="width:28px;height:28px;" data-play-title="More Options" data-play-msg="Info, Share .pszip, Save .pszip, Archive, Restore &amp; Delete Forever are inside the full app." aria-label="More Options">${ico("ic_more", 18)}</button>
              </div>
              <div class="psa-rb-sub">
                <span class="psa-rb-badge${isDocs ? "" : " zip"}">${isDocs ? "PS Doc (&lt;24h)" : ".pszip Archived"}</span>
                <span class="psa-rb-size">${it.size}</span>
              </div>
              <div class="psa-rb-info">${it.pages} ${it.pages === 1 ? "page" : "pages"} &bull; ${it.rel} &bull; ${it.left}</div>
              <div class="psa-rb-actions">
                <button type="button" class="psa-rb-act-btn restore" data-play-title="Restore ${escAttr(it.name)}" data-play-msg="Restore deleted PS Docs or .pszip archives in the full Phone Scanner app." aria-label="Restore">${ico("ic_restore_24", 19)}</button>
                ${isDocs ? `<button type="button" class="psa-rb-act-btn archive" data-play-title="Archive to .pszip" data-play-msg="Compress PS Docs into compact .pszip archives inside the full Android app." aria-label="Create Zip">${ico("ic_archive_24", 19)}</button>` : ""}
                <button type="button" class="psa-rb-act-btn del" data-play-title="Delete Forever" data-play-msg="Permanent deletion runs safely with confirmation inside the full Android app." aria-label="Delete Forever">${ico("ic_delete_forever_24", 19)}</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="psa-bnav">
        <button type="button" class="psa-bnav-btn${isDocs ? " active" : ""}" data-rtab="docs">
          <span class="psa-bnav-pill">${ico("ic_icon_ps_doc", 19)}</span><span>PS Docs</span>
        </button>
        <button type="button" class="psa-bnav-btn${!isDocs ? " active" : ""}" data-rtab="zip">
          <span class="psa-bnav-pill">${ico("ic_pszip_24", 19)}</span><span>PS Zip</span>
        </button>
      </div>
    `;
  }

  /* -------------------- Activity 3: SettingsActivity (Display = Phone-Only Live!) -------------------- */
  function renderSettingsHtml() {
    const snap = getPhoneSnap();
    const p = snap.prefs;
    const ap = {
      importQuality: "Ask every time",
      exportQuality: "Ask every time",
      savingQuality: "Ask every time",
      pageSize: "A4 (21.0 cm × 29.7 cm)",
      sharedPdf: "Ask every time",
      ocrEngine: "English + Handwriting Boost"
    };
    const quickSwatches = [
      T.PRESET_COLORS[0], T.PRESET_COLORS[1], T.PRESET_COLORS[16], T.PRESET_COLORS[22],
      T.PRESET_COLORS[27], T.PRESET_COLORS[19], T.PRESET_COLORS[31], T.PRESET_COLORS[35]
    ];

    let body = "";
    if (state.settingsTab === "display") {
      body = `
        <button type="button" class="psa-cat" data-sinfo="appearance">${ico("ic_cat_appearance", 16)} Appearance ${ico("ic_info_24", 14)}</button>
        <div class="psa-card">
          <button type="button" class="psa-row" data-st="theme-sys">
            <span class="psa-row-ico">${ico("ic_brightness_24", 19)}</span>
            <span class="psa-row-txt"><strong>Theme Mode</strong><span>${p.themeFollowSystem ? "Follow System" : (snap.isDark ? "Dark mode" : "Light mode")}</span></span>
            <span class="psa-switch${p.themeFollowSystem ? " on" : ""}"></span>
          </button>
          <div style="display:flex;gap:10px;padding:2px 13px 10px 46px;">
            <button type="button" class="psa-mode-pill${!snap.isDark ? " active" : ""}" data-st="mode-light">Light</button>
            <button type="button" class="psa-mode-pill${snap.isDark ? " active" : ""}" data-st="mode-dark">Dark</button>
          </div>
          <button type="button" class="psa-row" data-st="amoled">
            <span class="psa-row-ico">${ico("ic_dark_mode_24", 19)}</span>
            <span class="psa-row-txt"><strong>AMOLED Pure Black</strong><span>${snap.isDark ? (p.amoled ? "Pure #000000 active" : "True black surfaces in Dark mode") : "Tap to switch to Dark + AMOLED"}</span></span>
            <span class="psa-switch${p.amoled ? " on" : ""}"></span>
          </button>
          <button type="button" class="psa-row" data-st="color-sys">
            <span class="psa-row-ico">${ico("ic_palette_24", 19)}</span>
            <span class="psa-row-txt"><strong>Color Palette</strong><span>${p.colorFollowSystem ? "Follow System (Wallpaper colors)" : snap.color.name}</span></span>
            <span class="psa-switch${p.colorFollowSystem ? " on" : ""}"></span>
          </button>
          <div class="psa-swatch-row">
            ${quickSwatches.map((c) => `
              <button type="button" class="psa-sw${(!p.colorFollowSystem && p.colorId === c.id) || (p.colorFollowSystem && c.id === "system") ? " sel" : ""}" data-st-color="${c.id}">
                <i style="background:${c.hex};"></i>
                <span>${c.name.split(" ")[0]}</span>
              </button>
            `).join("")}
            <button type="button" class="psa-sw" data-st="all-colors"><i style="background:conic-gradient(#b3261e,#e04f00,#1b5e20,#0061a4,#6750a4,#b3261e);"></i><span>All</span></button>
          </div>
          <button type="button" class="psa-row" data-st="style-pick">
            <span class="psa-row-ico">${ico("ic_wand_stars_24px", 19)}</span>
            <span class="psa-row-txt"><strong>Palette Style</strong><span>${p.colorFollowSystem ? "Follow System active" : snap.style.label}</span></span>
            ${ico("ic_chevron_right_24", 16, "psa-row-ico")}
          </button>
          <button type="button" class="psa-row" data-st="contrast-pick">
            <span class="psa-row-ico">${ico("ic_contrast_24", 19)}</span>
            <span class="psa-row-txt"><strong>Contrast Level</strong><span>${snap.contrast.label}</span></span>
            ${ico("ic_chevron_right_24", 16, "psa-row-ico")}
          </button>
        </div>

        <button type="button" class="psa-cat" data-sinfo="font">${ico("ic_cat_font_typography", 16)} Font Size &amp; Font Style ${ico("ic_info_24", 14)}</button>
        <div class="psa-card">
          <button type="button" class="psa-row" data-st="size-sys">
            <span class="psa-row-ico">${ico("ic_text_size_24px", 19)}</span>
            <span class="psa-row-txt"><strong>Font Size</strong><span data-font-size-lbl>${p.fontSizeFollowSystem ? "Follow System (100%)" : snap.scale.label}</span></span>
            <span class="psa-switch${p.fontSizeFollowSystem ? " on" : ""}" data-font-size-sw></span>
          </button>
          <div class="psa-slider-box">
            <div class="psa-scale-head">
              <span>Scale</span>
              <strong data-font-size-val>${snap.scale.label}</strong>
            </div>
            <input type="range" class="pg-range" min="0" max="6" step="1" value="${p.fontSizeFollowSystem ? 3 : p.fontSizeStep}" data-st-slider style="width:100%;accent-color:var(--md-sys-color-primary);margin:0;" aria-label="Font size" />
            <div class="psa-slider-ticks" aria-hidden="true">
              ${T.FONT_STEPS.map((_, idx) => `<i${idx === (p.fontSizeFollowSystem ? 3 : p.fontSizeStep) ? ' class="active"' : ""}></i>`).join("")}
            </div>
            <div class="psa-slider-steps" role="group" aria-label="Font size steps">
              ${T.FONT_STEPS.map((st, idx) => `<button type="button" class="psa-step-btn${idx === (p.fontSizeFollowSystem ? 3 : p.fontSizeStep) ? " active" : ""}" data-st-step="${idx}" style="left:calc(8px + (100% - 16px) * ${idx} / 6);">${st.short}</button>`).join("")}
            </div>
          </div>
          <button type="button" class="psa-row" data-st="font-sys">
            <span class="psa-row-ico">${ico("ic_text_fields_24px", 19)}</span>
            <span class="psa-row-txt"><strong>Font Style</strong><span>${p.fontStyleFollowSystem ? "Follow System (Sans)" : "Custom font active"}</span></span>
            <span class="psa-switch${p.fontStyleFollowSystem ? " on" : ""}"></span>
          </button>
          <button type="button" class="psa-row${p.fontStyleFollowSystem ? " disabled" : ""}" data-st="font-pick" style="padding-left:46px;">
            <span class="psa-row-txt"><strong>Selected Font</strong><span>${snap.font.name}</span></span>
            ${ico("ic_chevron_right_24", 16, "psa-row-ico")}
          </button>
          <div style="padding:9px 13px 12px;border-top:1px solid var(--md-sys-color-outline-variant);">
            <div style="font-size:0.74em;color:var(--md-sys-color-on-surface-variant);margin-bottom:5px;font-weight:700;">Preview</div>
            <div style="padding:10px 11px;border-radius:10px;border:1px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-lowest);font-size:0.96em;line-height:1.42;">Sample text: Quick brown fox jumps over the lazy dog.</div>
          </div>
        </div>

        <div class="psa-cat static">${ico("ic_cat_display_rotation", 16)} Display &amp; Rotation</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="App Sensor Rotation" data-play-msg="Device auto-rotate controls run inside the native Android app.">
            <span class="psa-row-ico">${ico("ic_rotate_auto_24px", 19)}</span>
            <span class="psa-row-txt"><strong>App Sensor Rotation</strong><span>Locked to Portrait (Phone default)</span></span>
            <span class="psa-switch"></span>
          </button>
          <button type="button" class="psa-row" data-play-title="Landscape in PDF Reader" data-play-msg="Independent PDF Reader landscape mode runs inside the full Android app.">
            <span class="psa-row-ico">${ico("ic_mobile_lock_landscape_24px", 19)}</span>
            <span class="psa-row-txt"><strong>Landscape in PDF Reader</strong><span>Allowed when device Auto-Rotate is on</span></span>
            <span class="psa-switch on"></span>
          </button>
        </div>
      `;
    } else if (state.settingsTab === "docs") {
      body = `
        <div class="psa-cat static">${ico("ic_cat_document_settings", 16)} Document Settings</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="Default Import Quality" data-play-msg="Configure import resolution presets in the full Android app."><span class="psa-row-ico">${ico("ic_icon_pdf_open", 18)}</span><span class="psa-row-txt"><strong>Default Import Quality</strong><span>${ap.importQuality}</span></span></button>
          <button type="button" class="psa-row" data-play-title="Default Export Quality for PDF" data-play-msg="Configure PDF export quality presets in the full Android app."><span class="psa-row-ico">${ico("ic_share", 18)}</span><span class="psa-row-txt"><strong>Default Export Quality for PDF</strong><span>${ap.exportQuality}</span></span></button>
          <button type="button" class="psa-row" data-play-title="Default Saving Quality for PDF" data-play-msg="Choose Balanced, High (Print), or Original quality in the full app."><span class="psa-row-ico">${ico("ic_save", 18)}</span><span class="psa-row-txt"><strong>Default Saving Quality for PDF</strong><span>${ap.savingQuality}</span></span></button>
          <button type="button" class="psa-row" data-play-title="Default PDF Page Size" data-play-msg="Pick A4, Letter, Legal, AutoFit &amp; more inside Phone Scanner."><span class="psa-row-ico">${ico("ic_resize_24px", 18)}</span><span class="psa-row-txt"><strong>Default PDF Page Size</strong><span>${ap.pageSize}</span></span></button>
          <button type="button" class="psa-row" data-play-title="When opening shared PDF" data-play-msg="Control whether external PDFs open Read-Only or import to edit."><span class="psa-row-ico">${ico("ic_icon_pdf_open", 18)}</span><span class="psa-row-txt"><strong>When opening shared PDF</strong><span>${ap.sharedPdf}</span></span></button>
          <button type="button" class="psa-row" data-play-title="Open PDFs in New Window" data-play-msg="Switch between Multi-Window and Drawer Tabs in the full app."><span class="psa-row-ico">${ico("ic_layers_24", 18)}</span><span class="psa-row-txt"><strong>Open PDFs in New Window</strong><span>Open each PDF Reader file in a separate window so multiple documents stay open together</span></span><span class="psa-switch on"></span></button>
        </div>
        <div class="psa-cat static">${ico("ic_cat_ocr_search", 16)} OCR &amp; Search</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="OCR Language Engine" data-play-msg="Choose English + Handwriting Boost or Hindi + English OCR offline in the full app."><span class="psa-row-ico">${ico("ic_ocr_bilingual_24", 18)}</span><span class="psa-row-txt"><strong>OCR Language Engine</strong><span>${ap.ocrEngine}</span></span></button>
          <button type="button" class="psa-row" data-play-title="Auto-OCR New PDFs" data-play-msg="Offline background text indexing runs inside the Android app."><span class="psa-row-ico">${ico("ic_search_24", 18)}</span><span class="psa-row-txt"><strong>Auto-OCR New PDFs</strong><span>Default OCR state for newly scanned, imported, merged &amp; created PDFs (existing PDFs keep their own settings)</span></span><span class="psa-switch on"></span></button>
        </div>
      `;
    } else if (state.settingsTab === "notices") {
      body = `
        <div class="psa-cat static">${ico("ic_info_24", 16)} Welcome &amp; Feature Hints</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="Show Welcome on Next Launch" data-play-msg="Replay the 4-slide Welcome Guide on next launch inside the full Android app."><span class="psa-row-ico">${ico("ic_help_24", 18)}</span><span class="psa-row-txt"><strong>Show Welcome on Next Launch</strong><span>Replay the 4-slide Welcome Guide once next time you open the app</span></span><span class="psa-switch"></span></button>
          <button type="button" class="psa-row" data-play-title="Show Feature Hints" data-play-msg="Manage dismissible contextual tips inside Phone Scanner on Google Play."><span class="psa-row-ico">${ico("ic_info_24", 18)}</span><span class="psa-row-txt"><strong>Show Feature Hints</strong><span>Show short dismissible tips on screens &amp; PS Tools (never affects safety warnings)</span></span><span class="psa-switch on"></span></button>
          <button type="button" class="psa-row" data-play-title="Manage Feature Hints" data-play-msg="View, toggle, or mark unread all 21 hints (6 Core &amp; 15 PS Tools) in the full app."><span class="psa-row-ico">${ico("ic_history_24", 18)}</span><span class="psa-row-txt"><strong>Manage Feature Hints</strong><span>View all hints, read details, or mark unread</span></span>${ico("ic_chevron_right_24", 16, "psa-row-ico")}</button>
          <button type="button" class="psa-row" data-play-title="Reset Dismissed Hints" data-play-msg="Restore all dismissed contextual hints in the full Android app."><span class="psa-row-ico">${ico("ic_restore_24", 18)}</span><span class="psa-row-txt"><strong>Reset Dismissed Hints</strong><span>Show all dismissed hints again</span></span></button>
        </div>
        <div class="psa-cat static">${ico("ic_notifications_24", 16)} Notices &amp; Warnings</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="Visual Signature Notice" data-play-msg="Controls the reminder distinguishing visual eSign from DSC / Aadhaar eSign."><span class="psa-row-ico">${ico("ic_draw_signature_24", 18)}</span><span class="psa-row-txt"><strong>Visual Signature Notice</strong><span>Explain visual eSign vs cryptographic signatures when opening Sign PDF</span></span><span class="psa-switch on"></span></button>
          <button type="button" class="psa-row" data-play-title="Crop Reset Warning" data-play-msg="Protects ink, text &amp; Resize layout before re-cropping pages."><span class="psa-row-ico">${ico("ic_crop_24", 18)}</span><span class="psa-row-txt"><strong>Crop Reset Warning</strong><span>Warn before resetting Brush strokes or Resize layout when changing crop edges</span></span><span class="psa-switch on"></span></button>
        </div>
        <div style="font-size:0.74em;color:var(--md-sys-color-on-surface-variant);line-height:1.45;padding:2px 4px;">
          Turning off Feature Hints never disables the Visual Signature Notice or Crop Reset Warning above.
        </div>
      `;
    } else if (state.settingsTab === "security") {
      body = `
        <div class="psa-cat static">${ico("ic_nav_security", 16)} Security &amp; Passwords</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="PDF Password Vault" data-play-msg="Encrypted strictly on-device — never uploaded to Drive or any server."><span class="psa-row-ico">${ico("ic_cat_passwords_vault", 19)}</span><span class="psa-row-txt"><strong>PDF Password Vault</strong><span>Protected with Fingerprint / Device Lock</span></span>${ico("ic_chevron_right_24", 16, "psa-row-ico")}</button>
          <button type="button" class="psa-row" data-play-title="Trusted Certificates" data-play-msg="Manage 4 built-in CCA India Root CAs &amp; your Trust Center in the full app."><span class="psa-row-ico">${ico("ic_sig_verified_24", 19)}</span><span class="psa-row-txt"><strong>Trusted Certificates</strong><span>Manage certificates for offline PDF verification</span></span>${ico("ic_chevron_right_24", 16, "psa-row-ico")}</button>
          <button type="button" class="psa-row" data-play-title="App Lock" data-play-msg="Protect Phone Scanner with PIN, Pattern, Password or Biometrics in the full app."><span class="psa-row-ico">${ico("ic_lock_24", 19)}</span><span class="psa-row-txt"><strong>App Lock</strong><span>Off • Lock app with PIN, Pattern, or Password</span></span><span class="psa-switch"></span></button>
        </div>
        <div class="dummy-note-box" style="font-size:0.78em;">
          <strong>Strict On-Device Security:</strong> App Lock secrets and saved PDF passwords stay encrypted strictly on your device and are never included in backups or cloud sync.
        </div>
      `;
    } else {
      body = `
        <div class="psa-cat static">${ico("ic_cat_backup_restore", 16)} Backup &amp; Restore</div>
        <div class="psa-card">
          <button type="button" class="psa-row" data-play-title="Google Drive Backup &amp; Sync" data-play-msg="100% optional opt-in Drive backup &amp; visible PhoneScanner/PDFs folder in the full app."><span class="psa-row-ico pri">${ico("ic_cloud_24", 19)}</span><span class="psa-row-txt"><strong>Google Drive Backup &amp; Sync</strong><span>Not connected • Tap to set up opt-in cloud backup</span></span>${ico("ic_chevron_right_24", 16, "psa-row-ico")}</button>
          <button type="button" class="psa-row" data-play-title="Create Backup" data-play-msg="Export an archive of documents, edits, settings, custom fonts &amp; QR history offline inside the app."><span class="psa-row-ico">${ico("ic_save", 19)}</span><span class="psa-row-txt"><strong>Create Backup</strong><span>Export documents, edits &amp; settings (.psbackup)</span></span></button>
          <button type="button" class="psa-row" data-play-title="Restore Backup" data-play-msg="Safely Merge or Replace All from local .psbackup files in the full app."><span class="psa-row-ico">${ico("ic_restore_24", 19)}</span><span class="psa-row-txt"><strong>Restore Backup</strong><span>Import documents &amp; settings from a .psbackup file</span></span></button>
          <button type="button" class="psa-row" data-play-title="Import .pszip Document" data-play-msg="Import single editable .pszip project packages inside Phone Scanner."><span class="psa-row-ico">${ico("ic_pszip_24", 19)}</span><span class="psa-row-txt"><strong>Import .pszip Document</strong><span>Import shared editable documents &amp; layers (.pszip)</span></span></button>
        </div>
      `;
    }

    return `
      <div class="psa-appbar">
        <button type="button" class="psa-icon-btn" data-open-drawer aria-label="Open menu">${ico("ic_menu", 22)}</button>
        <div class="psa-title-wrap"><div class="psa-title">Settings</div></div>
      </div>
      <div class="psa-body no-fab">${body}</div>
      <div class="psa-bnav compact">
        ${[["display", "ic_nav_display", "Display"], ["docs", "ic_nav_docs", "Docs"], ["notices", "ic_nav_notices", "Notices"], ["security", "ic_nav_security", "Security"], ["backup", "ic_nav_backup", "Backup"]].map(([id, ic, l]) => `
          <button type="button" class="psa-bnav-btn${state.settingsTab === id ? " active" : ""}" data-stab="${id}">
            <span class="psa-bnav-pill">${ico(ic, 17)}</span><span>${l}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  /* -------------------- Activity 4: HelpActivity (1:1 Exact Match) -------------------- */
  function renderHelpCardHtml(ic, title, sub, isGuide = false) {
    const msg = isGuide
      ? "Read this complete guide offline (EN &amp; HI) inside Phone Scanner on Google Play."
      : "Open full EN &amp; HI interactive Help &amp; Guide articles inside Phone Scanner on Google Play.";
    return `
      <button type="button" class="psa-help-card" data-play-title="${escAttr(title)}" data-play-msg="${msg}">
        <span class="psa-help-card-ico">${ico(ic, 24)}</span>
        <span class="psa-help-card-txt"><strong>${title}</strong><span>${sub}</span></span>
        ${ico("keyboard_arrow_down_24px", 20, "psa-arrow-down")}
      </button>
    `;
  }

  function renderHelpHtml() {
    const isOv = state.helpTab === "overview";
    const body = isOv
      ? `
        <div class="psa-help-hero">
          <div class="psa-about-icon-card"><img src="assets/app-icon-fg.png" alt="Phone Scanner" style="transform:scale(1.26);" /></div>
          <div class="psa-about-name">Phone Scanner</div>
          <div class="psa-about-ver">Version 1.0 (Build 1)</div>
          <div style="font-size:1.1em;font-weight:700;margin-top:10px;color:var(--md-sys-color-on-surface);">Help &amp; Guide</div>
          <div class="psa-help-hero-sub">Complete guide to scanning, editing, organizing &amp; exporting with Phone Scanner</div>
        </div>
        <div class="psa-section-card" style="gap:8px;">
          <div class="psa-section-card-head">
            <span class="psa-help-card-ico">${ico("ic_scan", 24)}</span>
            <h5 style="font-size:1.02em;">How Phone Scanner Works</h5>
          </div>
          <div class="psa-help-workflow-div"></div>
          ${HELP_OVERVIEW_STEPS.map((txt, i) => `
            <div class="psa-help-num-row"><b>${i + 1}.</b><span>${txt}</span></div>
          `).join("")}
        </div>
        ${HELP_OVERVIEW_SECTIONS.map(([ic, title, sub]) => renderHelpCardHtml(ic, title, sub, false)).join("")}
      `
      : `
        <div class="psa-help-guide-hdr">
          <div>
            <h5>Complete User Manual</h5>
            <p>Tap any section for step-by-step instructions, menus, and gestures</p>
          </div>
          <button type="button" class="psa-text-btn" data-play-title="Expand All Help Topics" data-play-msg="Read all 12 step-by-step guides in English or Hindi inside the full Android app.">Expand All</button>
        </div>
        ${HELP_GUIDE_TOPICS.map(([ic, title, sub]) => renderHelpCardHtml(ic, title, sub, true)).join("")}
      `;

    return `
      <div class="psa-appbar">
        <button type="button" class="psa-icon-btn" data-open-drawer aria-label="Open menu">${ico("ic_menu", 22)}</button>
        <div class="psa-title-wrap"><div class="psa-title">Help &amp; Guide</div></div>
        <button type="button" class="psa-icon-btn" style="width:32px;height:32px;" data-play-title="Search Help Topics" data-play-msg="Instant offline search across Help &amp; Guide works in the full Android app." aria-label="Search Help">${ico("ic_search_24", 18)}</button>
        <button type="button" class="psa-icon-btn" style="width:32px;height:32px;" data-play-title="Help Font Size" data-play-msg="Dedicated reading font-size slider works inside the full Android app." aria-label="Font Size">${ico("ic_text_size_24px", 18)}</button>
        <div class="psa-lang-pill" role="group" aria-label="Help language">
          <button type="button" class="psa-lang-seg active" data-play-title="In-App Language Switcher" data-play-msg="Switch Help &amp; Guide between English and हिन्दी inside the full Android app.">EN</button>
          <button type="button" class="psa-lang-seg" data-play-title="हिन्दी Help &amp; Guide" data-play-msg="Switch Help &amp; Guide between English and हिन्दी inside the full Android app.">हिं</button>
        </div>
      </div>
      <div class="psa-body no-fab" style="gap:9px;">${body}</div>
      <div class="psa-bnav">
        <button type="button" class="psa-bnav-btn${isOv ? " active" : ""}" data-helptab="overview">
          <span class="psa-bnav-pill">${ico("ic_help_24", 19)}</span><span>Overview</span>
        </button>
        <button type="button" class="psa-bnav-btn${!isOv ? " active" : ""}" data-helptab="guide">
          <span class="psa-bnav-pill">${ico("ic_menu_book_24", 19)}</span><span>Guide</span>
        </button>
      </div>
    `;
  }

  /* -------------------- Activity 5: AboutActivity -------------------- */
  function renderAboutHtml() {
    const isInfo = state.aboutTab === "info";
    const body = isInfo
      ? `
        <div class="psa-about-hero">
          <div class="psa-about-icon-card"><img src="assets/app-icon-fg.png" alt="Phone Scanner" style="transform:scale(1.26);" /></div>
          <div class="psa-about-name">Phone Scanner</div>
          <div class="psa-about-ver">Version 1.0 (Build 1)</div>
          <div class="psa-about-tag">Fast, Private &amp; Offline-First Document Scanner</div>
        </div>

        <div class="psa-section-card">
          <div class="psa-section-card-head">
            <span class="psa-row-ico pri">${ico("ic_shield_24", 22)}</span>
            <h5>Offline Processing &amp; Privacy</h5>
          </div>
          <p class="desc">Every core document feature in Phone Scanner runs completely offline on your phone: scanning, editing, OCR, compression, signing, watermarks, locking, and local backups. Google Drive backup and PDF upload are 100% opt-in—nothing leaves your device unless you sign in and turn them on. Internet access is otherwise used only for Google AdMob ads.</p>
        </div>

        <div class="psa-section-card">
          <div class="psa-section-card-head">
            <h5>Permissions &amp; Their Purpose</h5>
          </div>
          <p class="desc" style="margin-top:-6px;">We believe in complete transparency. Here is why Phone Scanner uses each permission:</p>
          <div class="psa-perm-item"><span class="psa-row-ico">${ico("ic_camera", 20)}</span><div><strong>Camera</strong><span>Used only when you scan physical documents, receipts, ID cards, book pages, or QR codes.</span></div></div>
          <div class="psa-perm-item"><span class="psa-row-ico">${ico("ic_image_24", 20)}</span><div><strong>Photos &amp; Files (No Permission Needed)</strong><span>Uses Android&rsquo;s built-in photo and file picker, so Phone Scanner only accesses the specific images or PDFs you choose instead of asking for full storage access.</span></div></div>
          <div class="psa-perm-item"><span class="psa-row-ico">${ico("ic_notifications_24", 20)}</span><div><strong>Notifications (Android 13+)</strong><span>Shows progress and completion alerts when batch processing or large PDF exports run in the background.</span></div></div>
          <div class="psa-perm-item"><span class="psa-row-ico">${ico("ic_vibration_24", 20)}</span><div><strong>Haptic Feedback</strong><span>Gives subtle vibration feedback when capturing a scan or completing scanner actions.</span></div></div>
          <div class="psa-perm-item"><span class="psa-row-ico">${ico("ic_public_24", 20)}</span><div><strong>Internet &amp; Network Access</strong><span>Used for optional Google Drive backup/sync (only when you sign in) and Google AdMob ads. All scanning and editing remain offline on your device.</span></div></div>
        </div>

        <div class="psa-section-card">
          <div>
            <h5 style="margin:0;font-size:0.96em;">Developed by Ayush Joshi</h5>
            <div style="font-size:0.78em;color:var(--md-sys-color-primary);font-weight:700;margin-top:2px;">Published by AJ Digital Works</div>
          </div>
          <p class="desc" style="margin-top:-2px;">Have suggestions, feature requests, or found a bug? Feel free to reach out directly at <strong>aj.digital.works.apps@gmail.com</strong>.</p>
          <button type="button" class="psa-filled-btn" style="align-self:flex-start;" data-play-title="Send Feedback" data-play-msg="Send feedback directly from Phone Scanner or visit Google Play for app support.">${ico("ic_email_24", 16)} Send Feedback</button>
        </div>

        <div class="psa-section-card">
          <div class="psa-section-card-head"><h5>Legal Notices &amp; Disclaimers</h5></div>
          <p class="desc" style="margin-top:-6px;">Important notes on offline processing, ads, passwords, and output accuracy</p>
          <div class="psa-legal-item"><strong>Internet Usage &amp; Ads</strong><span>All core document workflows stay offline on your device. Optional Google Drive backup uploads directly to your own Google Drive over HTTPS only when you enable it. Google AdMob uses internet access solely to serve ads and never reads or shares your documents.</span></div>
          <div class="psa-legal-item"><strong>Software Provided &ldquo;As-Is&rdquo;</strong><span>Phone Scanner is provided &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; without warranties of any kind. Please review exported PDFs, backups, and edited scans before discarding physical originals.</span></div>
          <div class="psa-legal-item"><strong>PDF Passwords &amp; App Lock Recovery</strong><span>For your security, saved PDF passwords and App Lock secrets are never uploaded to Google Drive or any server. Forgotten PDF passwords cannot be recovered. App Lock can be reset using your Fingerprint or Device Screen Lock, if enabled in Android Settings.</span></div>
          <div class="psa-legal-item"><strong>Text Recognition (OCR) Accuracy</strong><span>On-device OCR accuracy depends on lighting, print clarity, handwriting, and language. Always double-check extracted numbers, names, and important records against the original page.</span></div>
          <div class="psa-legal-item"><strong>Third-Party Marks &amp; Notices</strong><span>All third-party names and marks belong to their respective owners. Full open-source library and font attributions are available in the Libraries tab.</span></div>
        </div>

        <div class="psa-about-footer">Made with care for your documents</div>
      `
      : `
        <div class="psa-section-card">
          <div class="psa-section-card-head">
            <span class="psa-row-ico pri">${ico("ic_code_24", 22)}</span>
            <h5>Open-Source &amp; Font Licenses</h5>
            <button type="button" class="psa-text-btn" data-play-title="Expand All Licenses" data-play-msg="View full copyright statements and license text inside Phone Scanner on Google Play.">Expand All</button>
          </div>
          <p class="desc">Phone Scanner uses open-source libraries, on-device engines, and bundled fonts so your documents are processed right on your phone.</p>
        </div>

        <div class="psa-cat static">${ico("ic_code_24", 15)} Open-Source Libraries &amp; Components</div>
        ${ABOUT_LIBS.map(([name, lic]) => `
          <button type="button" class="psa-collapse-card" data-play-title="${escAttr(name)}" data-play-msg="Full copyright &amp; ${escAttr(lic)} text is available inside the Phone Scanner Android app.">
            <span class="psa-collapse-ico soft">${ico("ic_code_24", 17)}</span>
            <span class="psa-collapse-txt"><strong>${name}</strong><span>${lic}</span></span>
            ${ico("ic_chevron_right_24", 17, "psa-chev-down")}
          </button>
        `).join("")}

        <div class="psa-cat static" style="margin-top:8px;">${ico("ic_text_fields_24px", 15)} Bundled Fonts</div>
        ${ABOUT_FONTS.map(([name, lic]) => `
          <button type="button" class="psa-collapse-card" data-play-title="${escAttr(name)}" data-play-msg="Full ${escAttr(lic)} notice is available inside the Phone Scanner Android app.">
            <span class="psa-collapse-ico soft">${ico("ic_text_fields_24px", 17)}</span>
            <span class="psa-collapse-txt"><strong>${name}</strong><span>${lic}</span></span>
            ${ico("ic_chevron_right_24", 17, "psa-chev-down")}
          </button>
        `).join("")}

        <div class="psa-section-card" style="margin-top:6px;">
          <div class="psa-section-card-head">
            <span class="psa-row-ico pri">${ico("ic_info_24", 20)}</span>
            <h5>Open-Source &amp; License Compliance</h5>
          </div>
          <p class="desc">All third-party libraries, models, and fonts are distributed under their respective licenses (Apache 2.0, MIT, BSD-2/3-Clause, Bouncy Castle, Apple Sample Code, SIL OFL 1.1, and Ubuntu Font Licence 1.0).</p>
        </div>
      `;

    return `
      <div class="psa-appbar">
        <button type="button" class="psa-icon-btn" data-open-drawer aria-label="Open menu">${ico("ic_menu", 22)}</button>
        <div class="psa-title-wrap"><div class="psa-title">About</div></div>
      </div>
      <div class="psa-body no-fab">${body}</div>
      <div class="psa-bnav">
        <button type="button" class="psa-bnav-btn${isInfo ? " active" : ""}" data-abouttab="info">
          <span class="psa-bnav-pill">${ico("ic_info_24", 19)}</span><span>About</span>
        </button>
        <button type="button" class="psa-bnav-btn${!isInfo ? " active" : ""}" data-abouttab="libraries">
          <span class="psa-bnav-pill">${ico("ic_code_24", 19)}</span><span>Libraries</span>
        </button>
      </div>
    `;
  }

  /* -------------------- Landscape 1:1 Shell (app/src/main/res/layout-land/*.xml) -------------------- */
  function renderRecycleCardHtml(it, isDocs) {
    return `
      <div class="psa-rb-card">
        <div class="psa-rb-thumb${isDocs ? "" : " zip"}">
          <i class="h"></i><i></i><i class="s"></i><i></i><i class="s"></i>
        </div>
        <div class="psa-rb-main">
          <div class="psa-rb-top">
            <button type="button" class="psa-rb-name" data-play-title="${escAttr(it.name)}" data-play-msg="Preview, inspect info, restore, or manage this item in the full Android app.">${it.name}</button>
            <button type="button" class="psa-icon-btn" style="width:28px;height:28px;" data-play-title="More Options" data-play-msg="Info, Share .pszip, Save .pszip, Archive, Restore &amp; Delete Forever are inside the full app." aria-label="More Options">${ico("ic_more", 18)}</button>
          </div>
          <div class="psa-rb-sub">
            <span class="psa-rb-badge${isDocs ? "" : " zip"}">${isDocs ? "PS Doc (&lt;24h)" : ".pszip Archived"}</span>
            <span class="psa-rb-size">${it.size}</span>
          </div>
          <div class="psa-rb-info">${it.pages} ${it.pages === 1 ? "page" : "pages"} &bull; ${it.rel} &bull; ${it.left}</div>
          <div class="psa-rb-actions">
            <button type="button" class="psa-rb-act-btn restore" data-play-title="Restore ${escAttr(it.name)}" data-play-msg="Restore deleted PS Docs or .pszip archives in the full Phone Scanner app." aria-label="Restore">${ico("ic_restore_24", 19)}</button>
            ${isDocs ? `<button type="button" class="psa-rb-act-btn archive" data-play-title="Archive to .pszip" data-play-msg="Compress PS Docs into compact .pszip archives inside the full Android app." aria-label="Create Zip">${ico("ic_archive_24", 19)}</button>` : ""}
            <button type="button" class="psa-rb-act-btn del" data-play-title="Delete Forever" data-play-msg="Permanent deletion runs safely with confirmation inside the full Android app." aria-label="Delete Forever">${ico("ic_delete_forever_24", 19)}</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderLandHtml() {
    const r = currentRoute().route;
    const collapsed = state.landRailCollapsed;
    let rightHdr = "";
    let rightBody = "";
    let showFab = false;

    const pillBtn = (attr, val, active, iconId, label) =>
      `<button type="button" class="psa-land-pill${active ? " active" : ""}" ${attr}="${val}">${ico(iconId, 16)}<span>${label}</span></button>`;

    if (r === "home") {
      showFab = true;
      const q = state.searchQuery.trim().toLowerCase();
      rightHdr = state.searchOpen
        ? `
          <button type="button" class="psa-icon-btn" style="width:32px;height:32px;" data-toggle-search aria-label="Close search">${ico("ic_arrow_back_24", 19)}</button>
          <input type="search" class="psa-search-input" data-home-search value="${state.searchQuery.replace(/"/g, "&quot;")}" placeholder="Search documents or OCR text..." aria-label="Search documents" style="max-width:340px;" />
        `
        : `
          <button type="button" class="psa-icon-btn" style="width:34px;height:34px;" data-toggle-search aria-label="Search documents">${ico("ic_search_24", 20)}</button>
        `;
      rightHdr += `
        <div class="psa-land-pills">
          ${pillBtn("data-htab", "recent", state.homeTab === "recent", "ic_recent_filled", "Recent")}
          ${pillBtn("data-htab", "files", state.homeTab === "files", "ic_files", "All Files")}
          ${pillBtn("data-htab", "tools", state.homeTab === "tools", "ic_ps_tools", "PS Tools")}
        </div>
      `;

      if (state.homeTab === "recent") {
        const matches = DOCS.filter((d) => !q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q));
        rightBody = matches.length
          ? `<div class="psa-land-grid-2">${matches.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")}</div>`
          : `<div class="psa-card" style="padding:20px;text-align:center;font-size:0.86em;color:var(--md-sys-color-on-surface-variant);">No matching documents or OCR text.</div>`;
      } else if (state.homeTab === "files") {
        const folder = state.currentFolder;
        if (folder) {
          const inside = DOCS.filter((d) => d.folder === folder && (!q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q)));
          rightBody = `
            <div class="psa-files-head">
              <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-folder-back aria-label="Back to All Files">${ico("ic_arrow_back_24", 18)}</button>
              <strong>${folder} (${inside.length} ${inside.length === 1 ? "doc" : "docs"})</strong>
              <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-play-title="Folder Options" data-play-msg="Sort, change layout or create folders in the full app." aria-label="Menu options">${ico("ic_more", 18)}</button>
            </div>
            <div class="psa-land-grid-2">${inside.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")}</div>
          `;
        } else {
          const rootDocs = DOCS.filter((d) => !d.folder && (!q || d.name.toLowerCase().includes(q) || d.ocr.toLowerCase().includes(q)));
          const shownFolders = q ? FOLDERS.filter((f) => f.name.toLowerCase().includes(q)) : FOLDERS;
          rightBody = `
            <div class="psa-files-head">
              <strong>All Documents (${FOLDERS.length} folders, ${DOCS.length} docs)</strong>
              <button type="button" class="psa-icon-btn" style="width:30px;height:30px;" data-play-title="All Files Menu" data-play-msg="Create Folder, Sort By, or switch between Detailed, Normal, Compact &amp; 2×2 Grid views in the full app." aria-label="Menu options">${ico("ic_more", 18)}</button>
            </div>
            <div class="psa-land-grid-2">
              ${shownFolders.map((f) => `
                <button type="button" class="psa-folder-card" data-open-folder="${f.name}">
                  <span class="psa-folder-ico">${ico("ic_folder_24", 30)}</span>
                  <span class="psa-folder-meta"><strong>${f.name}</strong><span>${f.count} ${f.count === 1 ? "document" : "documents"} &bull; ${f.sizeStr}</span></span>
                  <span class="psa-more-btn" aria-hidden="true">${ico("ic_more", 19)}</span>
                </button>
              `).join("")}
              ${rootDocs.map((d) => renderDocCardHtml(d, Boolean(q && !d.name.toLowerCase().includes(q) && d.ocr.toLowerCase().includes(q)))).join("")}
            </div>
          `;
        }
      } else {
        rightBody = `
          <div>
            <strong style="font-size:1em;display:block;">PS Tools</strong>
            <span style="font-size:0.74em;color:var(--md-sys-color-on-surface-variant);">Quick utilities for PDFs, OCR text extraction, ID cards, and QR &amp; Barcodes</span>
          </div>
          ${TOOL_GROUPS.map((g) => {
            const count = g.items.length;
            return `
              <div class="psa-cat static" style="margin-top:2px;">${ico(g.icon, 16)} ${g.title}</div>
              <div class="psa-land-tools-grid">
                ${g.items.map((t, idx) => {
                  const isOddLast = count % 2 === 1 && idx === count - 1;
                  const isLastRow = isOddLast || idx >= count - (count % 2 === 0 ? 2 : 1);
                  return `
                    <button type="button" class="psa-land-tool-cell${isLastRow ? " last-row" : ""}${isOddLast ? " span-2" : ""}" data-play-title="${escAttr(t.name)}" data-play-msg="Experience this tool offline in the full Phone Scanner Android app.">
                      <span class="psa-row-ico pri" style="width:28px;">${ico(t.icon, 26)}</span>
                      <span class="psa-row-txt"><strong>${t.name}</strong><span>${t.sub}</span></span>
                      ${ico("ic_chevron_right_24", 16, "psa-row-ico")}
                    </button>
                  `;
                }).join("")}
              </div>
            `;
          }).join("")}
        `;
      }
    } else if (r === "recycle") {
      const isDocs = state.recycleTab === "docs";
      rightHdr = `
        <span class="psa-land-title">Recycle Bin</span>
        <button type="button" class="psa-land-del-all" data-play-title="Empty Bin" data-play-msg="Permanent delete &amp; batch Recycle Bin controls run inside the full Android app.">${ico("ic_delete_all_24", 17)}<span>Empty Bin</span></button>
        <div class="psa-land-pills">
          ${pillBtn("data-rtab", "docs", isDocs, "ic_icon_ps_doc", "PS Docs")}
          ${pillBtn("data-rtab", "zip", !isDocs, "ic_pszip_24", "PS Zip")}
        </div>
      `;
      const bannerDesc = isDocs
        ? "Uncompressed PS Docs stay here for 24 hours, then auto-archive as .pszip. Auto-deleted after 30 days."
        : "Compact .pszip archives with originals & edit layers (no processed images or PDFs). Auto-deleted after 30 days.";
      const storageLine = isDocs ? "PS Docs size: 22.8 MB" : ".pszip size: 4.3 MB";
      const items = isDocs ? TRASH_DOCS : TRASH_ZIPS;
      rightBody = `
        <div class="psa-rb-banner land"><p>${bannerDesc}</p><div class="psa-rb-storage">${storageLine}</div></div>
        <div class="psa-land-grid-2">${items.map((it) => renderRecycleCardHtml(it, isDocs)).join("")}</div>
      `;
    } else if (r === "settings") {
      rightHdr = `
        <span class="psa-land-title">Settings</span>
        <div class="psa-land-pills">
          ${pillBtn("data-stab", "display", state.settingsTab === "display", "ic_nav_display", "Display")}
          ${pillBtn("data-stab", "docs", state.settingsTab === "docs", "ic_nav_docs", "Docs")}
          ${pillBtn("data-stab", "notices", state.settingsTab === "notices", "ic_nav_notices", "Notices")}
          ${pillBtn("data-stab", "security", state.settingsTab === "security", "ic_nav_security", "Security")}
          ${pillBtn("data-stab", "backup", state.settingsTab === "backup", "ic_nav_backup", "Backup")}
        </div>
      `;
      const tmp = renderSettingsHtml();
      const bodyMatch = tmp.match(/<div class="psa-body no-fab">([\s\S]*)<\/div>\s*<div class="psa-bnav compact">/);
      rightBody = `<div class="psa-land-centered">${bodyMatch ? bodyMatch[1] : ""}</div>`;
    } else if (r === "help") {
      const isOv = state.helpTab === "overview";
      rightHdr = `
        <button type="button" class="psa-icon-btn" style="width:32px;height:32px;" data-play-title="Search Help Topics" data-play-msg="Instant offline search across Help &amp; Guide works in the full Android app." aria-label="Search Help">${ico("ic_search_24", 18)}</button>
        <button type="button" class="psa-icon-btn" style="width:32px;height:32px;" data-play-title="Help Font Size" data-play-msg="Dedicated reading font-size slider works inside the full Android app." aria-label="Font Size">${ico("ic_text_size_24px", 18)}</button>
        <div class="psa-lang-pill" role="group" aria-label="Help language">
          <button type="button" class="psa-lang-seg active" data-play-title="In-App Language Switcher" data-play-msg="Switch Help &amp; Guide between English and हिन्दी inside the full Android app.">EN</button>
          <button type="button" class="psa-lang-seg" data-play-title="हिन्दी Help &amp; Guide" data-play-msg="Switch Help &amp; Guide between English and हिन्दी inside the full Android app.">हिं</button>
        </div>
        <div class="psa-land-pills">
          ${pillBtn("data-helptab", "overview", isOv, "ic_help_24", "Overview")}
          ${pillBtn("data-helptab", "guide", !isOv, "ic_menu_book_24", "Guide")}
        </div>
      `;
      if (isOv) {
        rightBody = `
          <div class="psa-help-hero" style="padding-top:8px;">
            <div class="psa-about-icon-card" style="width:62px;height:62px;border-radius:18px;margin-bottom:4px;"><img src="assets/app-icon-fg.png" alt="Phone Scanner" style="transform:scale(1.26);" /></div>
            <div class="psa-about-name" style="font-size:1.22em;">Phone Scanner</div>
            <div class="psa-about-ver">Version 1.0 (Build 1)</div>
            <div style="font-size:0.98em;font-weight:700;margin-top:6px;">Help &amp; Guide</div>
            <div class="psa-help-hero-sub">Complete guide to scanning, editing, organizing &amp; exporting with Phone Scanner</div>
          </div>
          <div class="psa-section-card" style="gap:8px;">
            <div class="psa-section-card-head">
              <span class="psa-help-card-ico">${ico("ic_scan", 23)}</span>
              <h5>How Phone Scanner Works</h5>
            </div>
            <div class="psa-help-workflow-div"></div>
            ${HELP_OVERVIEW_STEPS.map((txt, i) => `<div class="psa-help-num-row"><b>${i + 1}.</b><span>${txt}</span></div>`).join("")}
          </div>
          ${HELP_OVERVIEW_SECTIONS.map(([ic, title, sub]) => renderHelpCardHtml(ic, title, sub, false)).join("")}
        `;
      } else {
        rightBody = `
          <div class="psa-help-guide-hdr">
            <div>
              <h5>Complete User Manual</h5>
              <p>Tap any section for step-by-step instructions, menus, and gestures</p>
            </div>
            <button type="button" class="psa-text-btn" data-play-title="Expand All Help Topics" data-play-msg="Read all 12 step-by-step guides in English or Hindi inside the full Android app.">Expand All</button>
          </div>
          ${HELP_GUIDE_TOPICS.map(([ic, title, sub]) => renderHelpCardHtml(ic, title, sub, true)).join("")}
        `;
      }
    } else {
      const isInfo = state.aboutTab === "info";
      rightHdr = `
        <span class="psa-land-title">About</span>
        <div class="psa-land-pills">
          ${pillBtn("data-abouttab", "info", isInfo, "ic_info_24", "About")}
          ${pillBtn("data-abouttab", "libraries", !isInfo, "ic_code_24", "Libraries")}
        </div>
      `;
      if (isInfo) {
        const tmp = renderAboutHtml();
        const bodyMatch = tmp.match(/<div class="psa-body no-fab">([\s\S]*)<\/div>\s*<div class="psa-bnav">/);
        rightBody = `<div class="psa-land-centered">${bodyMatch ? bodyMatch[1] : ""}</div>`;
      } else {
        rightBody = `
          <div class="psa-section-card">
            <div class="psa-section-card-head">
              <span class="psa-row-ico pri">${ico("ic_code_24", 20)}</span>
              <h5>Open-Source &amp; Font Licenses</h5>
              <button type="button" class="psa-text-btn" data-play-title="Expand All Licenses" data-play-msg="View full copyright statements and license text inside Phone Scanner on Google Play.">Expand All</button>
            </div>
            <p class="desc">Phone Scanner uses open-source libraries, on-device engines, and bundled fonts so your documents are processed right on your phone.</p>
          </div>
          <div class="psa-cat static">${ico("ic_code_24", 15)} Open-Source Libraries &amp; Components</div>
          ${ABOUT_LIBS.map(([name, lic]) => `
            <button type="button" class="psa-collapse-card" data-play-title="${escAttr(name)}" data-play-msg="Full copyright &amp; ${escAttr(lic)} text is available inside the Phone Scanner Android app.">
              <span class="psa-collapse-ico soft">${ico("ic_code_24", 16)}</span>
              <span class="psa-collapse-txt"><strong>${name}</strong><span>${lic}</span></span>
              ${ico("ic_chevron_right_24", 16, "psa-chev-down")}
            </button>
          `).join("")}
          <div class="psa-cat static" style="margin-top:4px;">${ico("ic_text_fields_24px", 15)} Bundled Fonts</div>
          ${ABOUT_FONTS.map(([name, lic]) => `
            <button type="button" class="psa-collapse-card" data-play-title="${escAttr(name)}" data-play-msg="Full ${escAttr(lic)} notice is available inside the Phone Scanner Android app.">
              <span class="psa-collapse-ico soft">${ico("ic_text_fields_24px", 16)}</span>
              <span class="psa-collapse-txt"><strong>${name}</strong><span>${lic}</span></span>
              ${ico("ic_chevron_right_24", 16, "psa-chev-down")}
            </button>
          `).join("")}
          <div class="psa-section-card" style="margin-top:4px;">
            <div class="psa-section-card-head">
              <span class="psa-row-ico pri">${ico("ic_info_24", 20)}</span>
              <h5>Open-Source &amp; License Compliance</h5>
            </div>
            <p class="desc">All third-party libraries, models, and fonts are distributed under their respective licenses (Apache 2.0, MIT, BSD-2/3-Clause, Bouncy Castle, Apple Sample Code, SIL OFL 1.1, and Ubuntu Font Licence 1.0).</p>
          </div>
        `;
      }
    }

    const railNav = [
      ["home", "ic_home", "Home"],
      ["recycle", "ic_delete_24", "Recycle Bin"],
      ["settings", "ic_settings_24", "Settings"],
      ["help", "ic_help_24", "Help & Guide"],
      ["about", "ic_info_24", "About"]
    ];

    return `
      <div class="psa-land-topbar">
        <div class="psa-land-brand">
          <div class="psa-land-brand-ico"><img src="assets/app-icon-fg.png" alt="Phone Scanner" /></div>
          <div class="psa-land-brand-txt"><strong>Phone Scanner</strong><span>Document &amp; PDF Scanner</span></div>
        </div>
        <div class="psa-land-vdiv"></div>
        <div class="psa-land-hdr-right">${rightHdr}</div>
      </div>
      <div class="psa-land-split">
        <aside class="psa-land-rail${collapsed ? " collapsed" : ""}" aria-label="Permanent navigation rail">
          <button type="button" class="psa-land-rail-toggle" data-toggle-rail aria-label="${collapsed ? "Expand navigation drawer" : "Collapse navigation drawer"}" title="${collapsed ? "Expand" : "Collapse"}">
            ${ico(collapsed ? "ic_left_panel_open_24" : "ic_left_panel_close_24", 19)}
          </button>
          <div class="psa-land-rail-list">
            ${railNav.map(([id, ic, lbl]) => `
              <button type="button" class="psa-land-nav-item${r === id ? " active" : ""}" data-nav="${id}" title="${lbl}"${r === id ? ' aria-current="page"' : ""}>
                ${ico(ic, 19)}<span>${lbl}</span>
              </button>
            `).join("")}
          </div>
          <div class="psa-land-ver">Version 1.0</div>
        </aside>
        <div class="psa-land-content${showFab ? " with-fab" : ""}">
          ${rightBody}
        </div>
      </div>
      ${showFab ? `<button type="button" class="psa-fab" data-play-title="Camera Scanner" data-play-msg="3-mode Camera (Document, ID Card, QR), Auto-Capture &amp; Dewarp run natively on Android." aria-label="Open Camera Scanner">${ico("ic_camera", 24)}</button>` : ""}
    `;
  }

  /* -------------------- Master Render -------------------- */
  function render() {
    applyPhoneTheme();
    const isLand = state.orientation === "landscape";
    stage.classList.toggle("is-landscape", isLand);
    const parentGrid = stage.closest(".dummy-section-grid");
    if (parentGrid) parentGrid.classList.toggle("has-landscape", isLand);
    document.querySelectorAll("[data-orient-lbl]").forEach((el) => {
      el.textContent = isLand ? "Portrait" : "Landscape";
    });

    const r = currentRoute();
    let content = "";
    if (isLand) {
      content = renderLandHtml();
    } else {
      if (r.route === "home") content = renderHomeHtml();
      else if (r.route === "recycle") content = renderRecycleHtml();
      else if (r.route === "settings") content = renderSettingsHtml();
      else if (r.route === "help") content = renderHelpHtml();
      else if (r.route === "about") content = renderAboutHtml();
    }

    const sheetHtml = state.sheet ? `
      <div class="psa-sheet-backdrop" data-s-backdrop>
        <div class="psa-sheet" role="dialog" aria-modal="true">
          <div class="psa-sheet-handle"></div>
          <div class="psa-sheet-head"><h4>${state.sheet.title}</h4><button type="button" class="psa-icon-btn" data-s-close aria-label="Close">${ico("ic_close_24", 18)}</button></div>
          <div class="psa-sheet-body">${state.sheet.bodyHtml}</div>
          ${state.sheet.footHtml ? `<div class="psa-sheet-foot">${state.sheet.footHtml}</div>` : ""}
        </div>
      </div>
    ` : "";

    screenEl.innerHTML = `
      ${state.trueFs ? "" : statusBarHtml(false)}
      ${content}
      ${state.trueFs ? "" : `<button type="button" class="psa-gesture-bar" data-back aria-label="Navigate Back"><span></span></button>`}
      ${isLand ? "" : renderDrawerHtml()}
      ${sheetHtml}
    `;

    bindEvents();
    renderOverlaysOnly();
    if (state.sheet && state.sheet.onMount) state.sheet.onMount(screenEl.querySelector(".psa-sheet"));
  }

  function bindEvents() {
    const on = (sel, fn) => screenEl.querySelectorAll(sel).forEach((el) => el.addEventListener("click", fn));

    on("[data-exit-fs]", () => toggleFullscreen(false));
    on("[data-back]", goBack);
    on("[data-toggle-rail]", () => { state.landRailCollapsed = !state.landRailCollapsed; render(); });
    on("[data-open-drawer]", () => { state.popup = null; state.drawerOpen = true; render(); });
    on("[data-close-drawer]", (e) => { if (e.target.hasAttribute("data-close-drawer")) { state.drawerOpen = false; render(); } });
    on("[data-s-close]", closeSheet);
    on("[data-s-backdrop]", (e) => { if (e.target.hasAttribute("data-s-backdrop")) closeSheet(); });

    on("[data-nav]", (e) => {
      const target = e.currentTarget.getAttribute("data-nav");
      if (target === "home") resetToRoute("home");
      else pushRoute(target);
    });
    on("[data-htab]", (e) => {
      state.homeTab = e.currentTarget.getAttribute("data-htab");
      state.currentFolder = null;
      state.popup = null;
      render();
    });
    on("[data-open-folder]", (e) => { state.currentFolder = e.currentTarget.getAttribute("data-open-folder"); render(); });
    on("[data-folder-back]", () => { state.currentFolder = null; render(); });
    on("[data-stab]", (e) => { state.settingsTab = e.currentTarget.getAttribute("data-stab"); state.popup = null; render(); });
    on("[data-rtab]", (e) => { state.recycleTab = e.currentTarget.getAttribute("data-rtab"); state.popup = null; render(); });
    on("[data-helptab]", (e) => { state.helpTab = e.currentTarget.getAttribute("data-helptab"); state.popup = null; render(); });
    on("[data-abouttab]", (e) => { state.aboutTab = e.currentTarget.getAttribute("data-abouttab"); state.popup = null; render(); });

    // Universal Play Store Popup triggers
    on("[data-play-title]", (e) => {
      showPlayPopup(e.currentTarget.getAttribute("data-play-title"), e.currentTarget.getAttribute("data-play-msg"));
    });

    // Home Live Search
    on("[data-toggle-search]", () => {
      state.searchOpen = !state.searchOpen;
      if (!state.searchOpen) state.searchQuery = "";
      render();
      const inp = screenEl.querySelector("[data-home-search]");
      if (inp) inp.focus();
    });
    const searchInp = screenEl.querySelector("[data-home-search]");
    if (searchInp) {
      searchInp.addEventListener("input", () => {
        state.searchQuery = searchInp.value;
        const pos = searchInp.selectionStart;
        render();
        const ni = screenEl.querySelector("[data-home-search]");
        if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
      });
    }

    // Settings -> Display PHONE-ONLY controls
    on("[data-st]", (e) => {
      const k = e.currentTarget.getAttribute("data-st");
      const snap = getPhoneSnap();
      if (k === "theme-sys") updatePhonePrefs({ themeFollowSystem: !snap.prefs.themeFollowSystem });
      else if (k === "mode-light") updatePhonePrefs({ themeFollowSystem: false, themeMode: "light" });
      else if (k === "mode-dark") updatePhonePrefs({ themeFollowSystem: false, themeMode: "dark" });
      else if (k === "amoled") {
        if (!snap.isDark) updatePhonePrefs({ themeFollowSystem: false, themeMode: "dark", amoled: true });
        else updatePhonePrefs({ amoled: !snap.prefs.amoled });
      } else if (k === "color-sys") updatePhonePrefs({ colorFollowSystem: !snap.prefs.colorFollowSystem });
      else if (k === "all-colors") {
        openSheet(
          "System & 35 Color Presets",
          `<div class="psa-color-grid">
            ${T.PRESET_COLORS.map((c) => `
              <button type="button" class="psa-sw${(!snap.prefs.colorFollowSystem && snap.prefs.colorId === c.id) || (snap.prefs.colorFollowSystem && c.id === "system") ? " sel" : ""}" data-pick-35="${c.id}">
                <i style="background:${c.hex};"></i>
                <span>${c.name}</span>
              </button>
            `).join("")}
          </div>`,
          `<button type="button" class="psa-filled-btn" data-s-close>Done</button>`,
          (el) => el.querySelectorAll("[data-pick-35]").forEach((b) => b.addEventListener("click", () => {
            const id = b.getAttribute("data-pick-35");
            updatePhonePrefs({ colorFollowSystem: id === "system", colorId: id === "system" ? snap.prefs.colorId : id }, true);
            closeSheet();
          }))
        );
      } else if (k === "style-pick") {
        if (snap.prefs.colorFollowSystem) { showToast("Turn off Color Palette Follow System first"); return; }
        openSheet(
          "Palette Style",
          T.PALETTE_STYLES.map((s) => `
            <button type="button" class="psa-sheet-opt${snap.style.id === s.id ? " selected" : ""}" data-pstyle="${s.id}">
              <span class="psa-sheet-opt-txt"><strong>${s.label}</strong><span>${s.description}</span></span>
              <span class="psa-sheet-check">${snap.style.id === s.id ? ico("ic_check", 13) : ""}</span>
            </button>
          `).join(""),
          `<button type="button" class="psa-text-btn" data-s-close>Cancel</button>`,
          (el) => el.querySelectorAll("[data-pstyle]").forEach((b) => b.addEventListener("click", () => {
            updatePhonePrefs({ paletteStyle: b.getAttribute("data-pstyle") }, true);
            closeSheet();
          }))
        );
      } else if (k === "contrast-pick") {
        openSheet(
          "Contrast Level",
          T.CONTRAST_LEVELS.map((c) => `
            <button type="button" class="psa-sheet-opt${snap.prefs.contrastLevel === c.id ? " selected" : ""}" data-pcon="${c.id}">
              <span class="psa-sheet-opt-txt"><strong>${c.label}</strong><span>${c.description}</span></span>
              <span class="psa-sheet-check">${snap.prefs.contrastLevel === c.id ? ico("ic_check", 13) : ""}</span>
            </button>
          `).join(""),
          `<button type="button" class="psa-text-btn" data-s-close>Cancel</button>`,
          (el) => el.querySelectorAll("[data-pcon]").forEach((b) => b.addEventListener("click", () => {
            updatePhonePrefs({ contrastLevel: b.getAttribute("data-pcon") }, true);
            closeSheet();
          }))
        );
      } else if (k === "size-sys") updatePhonePrefs({ fontSizeFollowSystem: !snap.prefs.fontSizeFollowSystem });
      else if (k === "font-sys") updatePhonePrefs({ fontStyleFollowSystem: !snap.prefs.fontStyleFollowSystem });
      else if (k === "font-pick") {
        if (snap.prefs.fontStyleFollowSystem) { showToast("Turn off Font Style Follow System to pick a custom font"); return; }
        const builtIns = T.FONTS.filter((f) => f.id !== "system");
        builtIns.forEach((f) => T.loadFont(f));
        openSheet(
          "14 Built-In Fonts",
          builtIns.map((f) => `
            <button type="button" class="psa-sheet-opt${snap.prefs.fontId === f.id ? " selected" : ""}" data-pfont="${f.id}">
              <span class="psa-sheet-opt-txt" style="font-family:'${f.family}',${f.fallback};"><strong>${f.name}</strong><span>Quick brown fox jumps over the lazy dog.</span></span>
              <span class="psa-sheet-check">${snap.prefs.fontId === f.id ? ico("ic_check", 13) : ""}</span>
            </button>
          `).join(""),
          `<button type="button" class="psa-filled-btn" data-s-close>Done</button>`,
          (el) => el.querySelectorAll("[data-pfont]").forEach((b) => b.addEventListener("click", () => {
            updatePhonePrefs({ fontStyleFollowSystem: false, fontId: b.getAttribute("data-pfont") }, true);
            closeSheet();
          }))
        );
      }
    });

    on("[data-st-color]", (e) => {
      const id = e.currentTarget.getAttribute("data-st-color");
      updatePhonePrefs({ colorFollowSystem: id === "system", colorId: id === "system" ? phonePrefs.colorId : id });
    });

    on("[data-st-step]", (e) => {
      const idx = Number(e.currentTarget.getAttribute("data-st-step"));
      updatePhonePrefs({ fontSizeFollowSystem: false, fontSizeStep: idx });
    });

    const sl = screenEl.querySelector("[data-st-slider]");
    if (sl) {
      const syncSliderLabels = () => {
        const snap = getPhoneSnap();
        const activeIdx = snap.prefs.fontSizeFollowSystem ? 3 : snap.prefs.fontSizeStep;
        const lbl = screenEl.querySelector("[data-font-size-lbl]");
        const val = screenEl.querySelector("[data-font-size-val]");
        const sw = screenEl.querySelector("[data-font-size-sw]");
        if (lbl) lbl.textContent = snap.prefs.fontSizeFollowSystem ? "Follow System (100%)" : snap.scale.label;
        if (val) val.textContent = snap.scale.label;
        if (sw) sw.classList.toggle("on", snap.prefs.fontSizeFollowSystem);
        screenEl.querySelectorAll("[data-st-step]").forEach((btn) => {
          btn.classList.toggle("active", Number(btn.getAttribute("data-st-step")) === activeIdx);
        });
        screenEl.querySelectorAll(".psa-slider-ticks i").forEach((dot, i) => {
          dot.classList.toggle("active", i === activeIdx);
        });
      };
      sl.addEventListener("pointerdown", () => { state.isDraggingSlider = true; });
      sl.addEventListener("input", () => {
        state.isDraggingSlider = true;
        updatePhonePrefs({ fontSizeFollowSystem: false, fontSizeStep: Number(sl.value) }, true);
        syncSliderLabels();
      });
      const doneDrag = () => { state.isDraggingSlider = false; };
      sl.addEventListener("change", doneDrag);
      sl.addEventListener("pointerup", doneDrag);
      sl.addEventListener("pointercancel", doneDrag);
      sl.addEventListener("blur", doneDrag);
    }

    on("[data-sinfo]", (e) => {
      const key = e.currentTarget.getAttribute("data-sinfo");
      openSheet(
        key === "appearance" ? "Appearance Info" : "Font Size & Style Info",
        key === "appearance"
          ? `<p style="font-size:0.88em;line-height:1.5;color:var(--md-sys-color-on-surface-variant);margin:0;">Changes here apply <strong>only inside this phone preview</strong> — test Light, Dark, AMOLED Pure Black (<code>#000000</code>), System wallpaper + 35 preset colors, 5 Palette Styles &amp; 3 Contrast Levels without changing the website theme.</p>`
          : `<p style="font-size:0.88em;line-height:1.5;color:var(--md-sys-color-on-surface-variant);margin:0;">Choose from 7 text scales (75%–130%) and 14 built-in fonts — starts on Liberation Serif or Follow System anytime. Scaling applies <strong>only inside this phone preview</strong> so the outer website stays steady. Custom <code>.ttf/.otf/.zip</code> imports work in the Android app.</p>`,
        `<button type="button" class="psa-filled-btn" data-s-close>Got it</button>`
      );
    });
  }

  /* -------------------- Full-Screen (Controls) & True Full Screen -------------------- */
  const trueFsExitBtn = stage.querySelector("[data-exit-true-fs]");

  function setTrueFsExitVisible(show) {
    if (!trueFsExitBtn) return;
    trueFsExitBtn.classList.toggle("visible", Boolean(show && state.trueFs));
  }

  function syncTrueFsOrientation() {
    if (!state.trueFs) return;
    const isWide = window.innerWidth > window.innerHeight;
    const nextOrient = isWide ? "landscape" : "portrait";
    const nextCollapsed = isWide && window.innerWidth <= 680;
    if (state.orientation !== nextOrient || state.landRailCollapsed !== nextCollapsed) {
      state.orientation = nextOrient;
      state.landRailCollapsed = nextCollapsed;
      render();
    }
  }

  function toggleFullscreen(force) {
    if (state.trueFs) exitTrueFullscreen(false, false);
    const on = typeof force === "boolean" ? force : !stage.classList.contains("is-fullscreen");
    stage.classList.toggle("is-fullscreen", on);
    document.body.classList.toggle("modal-open", on);
    render();
  }

  function enterTrueFullscreen() {
    if (state.trueFs) return;
    state.preTrueFsOrient = state.orientation;
    state.preTrueFsRail = state.landRailCollapsed;
    state.drawerOpen = false;
    state.sheet = null;
    state.popup = null;
    state.trueFs = true;

    stage.classList.remove("is-fullscreen");
    stage.classList.add("is-true-fs");
    document.body.classList.add("modal-open");

    const isWide = window.innerWidth > window.innerHeight;
    state.orientation = isWide ? "landscape" : "portrait";
    state.landRailCollapsed = isWide && window.innerWidth <= 680;

    try {
      history.pushState({ psTrueFs: true }, "");
      state.trueFsHistoryPushed = true;
    } catch (_) {}

    const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
    if (req) {
      try {
        const res = req.call(stage);
        if (res && typeof res.catch === "function") res.catch(() => {});
      } catch (_) {}
    }

    render();
    const isTouchOnly = window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    showToast(
      isTouchOnly
        ? "Press Back to exit full screen"
        : (isWide ? "Press Esc or move cursor to top edge to exit" : "Press Back or Esc to exit full screen"),
      2900
    );
  }

  function exitTrueFullscreen(fromPopstate = false, fromFsChange = false) {
    if (!state.trueFs) return;
    state.trueFs = false;
    clearTimeout(state.topExitTimer);
    setTrueFsExitVisible(false);

    stage.classList.remove("is-true-fs");
    document.body.classList.remove("modal-open");

    if (state.preTrueFsOrient) state.orientation = state.preTrueFsOrient;
    state.landRailCollapsed = state.preTrueFsRail;
    state.preTrueFsOrient = null;

    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fromFsChange && fsEl === stage) {
      const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) {
        try {
          const res = exitFn.call(document);
          if (res && typeof res.catch === "function") res.catch(() => {});
        } catch (_) {}
      }
    }

    if (fromPopstate) {
      state.trueFsHistoryPushed = false;
    } else if (state.trueFsHistoryPushed) {
      state.trueFsHistoryPushed = false;
      state.suppressNextPop = true;
      try { history.back(); } catch (_) { state.suppressNextPop = false; }
    }

    render();
  }

  document.querySelectorAll("[data-toggle-fs]").forEach((b) => b.addEventListener("click", () => toggleFullscreen()));
  document.querySelectorAll("[data-exit-fs]").forEach((b) => b.addEventListener("click", () => toggleFullscreen(false)));
  document.querySelectorAll("[data-toggle-true-fs]").forEach((b) => b.addEventListener("click", enterTrueFullscreen));
  if (trueFsExitBtn) trueFsExitBtn.addEventListener("click", () => exitTrueFullscreen(false, false));

  document.querySelectorAll("[data-toggle-orient]").forEach((b) => b.addEventListener("click", () => {
    const nextLand = state.orientation !== "landscape";
    state.orientation = nextLand ? "landscape" : "portrait";
    if (nextLand && window.innerWidth <= 680) state.landRailCollapsed = true;
    state.drawerOpen = false;
    state.sheet = null;
    state.popup = null;
    render();
    if (!stage.classList.contains("is-fullscreen") && !state.trueFs) {
      stage.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }));

  document.addEventListener("fullscreenchange", () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (state.trueFs && !fsEl) exitTrueFullscreen(false, true);
    else if (state.trueFs && fsEl === stage) syncTrueFsOrientation();
  });
  document.addEventListener("webkitfullscreenchange", () => {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (state.trueFs && !fsEl) exitTrueFullscreen(false, true);
  });

  window.addEventListener("resize", syncTrueFsOrientation);
  window.addEventListener("orientationchange", () => setTimeout(syncTrueFsOrientation, 120));

  window.addEventListener("popstate", () => {
    if (state.suppressNextPop) { state.suppressNextPop = false; return; }
    if (!state.trueFs) return;
    if (state.sheet || state.drawerOpen || state.popup) {
      if (state.sheet) closeSheet();
      else if (state.drawerOpen) { state.drawerOpen = false; render(); }
      else if (state.popup) dismissPopup();
      try { history.pushState({ psTrueFs: true }, ""); state.trueFsHistoryPushed = true; } catch (_) {}
      return;
    }
    exitTrueFullscreen(true, false);
  });

  document.addEventListener("mousemove", (e) => {
    if (!state.trueFs) return;
    if (e.clientY <= 44 || (trueFsExitBtn && trueFsExitBtn.contains(e.target))) {
      clearTimeout(state.topExitTimer);
      setTrueFsExitVisible(true);
    } else if (e.clientY > 90) {
      clearTimeout(state.topExitTimer);
      state.topExitTimer = setTimeout(() => setTrueFsExitVisible(false), 320);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (state.trueFs) {
      if (state.sheet) closeSheet();
      else if (state.drawerOpen) { state.drawerOpen = false; render(); }
      else if (state.popup) dismissPopup();
      else exitTrueFullscreen(false, false);
    } else if (stage.classList.contains("is-fullscreen")) {
      if (state.sheet) closeSheet();
      else if (state.drawerOpen) { state.drawerOpen = false; render(); }
      else if (state.popup) dismissPopup();
      else toggleFullscreen(false);
    }
  });

  document.querySelectorAll("[data-app-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-app-jump");
      if (target === "restart" || target === "home") { state.homeTab = "recent"; state.currentFolder = null; state.searchOpen = false; state.searchQuery = ""; resetToRoute("home"); }
      else if (target === "tools") { state.homeTab = "tools"; resetToRoute("home"); }
      else if (target === "settings") { state.settingsTab = "display"; pushRoute("settings"); }
      else if (target === "recycle") { state.recycleTab = "docs"; pushRoute("recycle"); }
      else if (target === "help") { state.helpTab = "overview"; pushRoute("help"); }
      else if (target === "about") { state.aboutTab = "info"; pushRoute("about"); }
      stage.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  if (mqlDark && mqlDark.addEventListener) {
    mqlDark.addEventListener("change", () => { if (phonePrefs.themeFollowSystem) applyPhoneTheme(); });
  }

  render();
})();
