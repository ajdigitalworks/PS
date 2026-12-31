/* ==========================================================================
   Phone Scanner — Official Website Interactive Engine
   Requires: theme-engine.js (loaded in <head>) and assets/icons-sprite.js
   Zero external dependencies. Works identically on file:// and https://.
   ========================================================================== */
(function () {
  const T = window.PSTheme;
  if (!T) return;

  const PREVIEW_SAMPLE_TEXT = "Sample text: Quick brown fox jumps over the lazy dog.";

  const INFO_SHEETS = {
    appearance: {
      icon: "ic_cat_appearance",
      title: "Appearance",
      subtitle: "Theme mode, AMOLED black, colors, and contrast",
      items: [
        ["Theme Mode", "Keep Follow System on to match your device's Light or Dark mode automatically. Turn it off to set Phone Scanner to Light or Dark separately."],
        ["AMOLED Pure Black", "Replaces dark gray backgrounds with pure pitch-black (#000000) in Dark mode. Reduces eye strain at night and helps save battery on OLED/AMOLED screens."],
        ["Color Palette", "With Follow System on, Material You picks colors from your wallpaper (previewed here with a warm wallpaper tone). Turn it off to choose from 35 preset colors, including Monochrome."],
        ["Palette Style", "Controls how button and surface shades are generated from your chosen color: Tonal Spot, Vibrant, Expressive, Fidelity, or Monochrome. Disabled while Follow System colors are on."],
        ["Contrast Level", "Switch between Standard, Medium, and High contrast to make text, icons, and card borders crisper and easier to read in any theme."]
      ]
    },
    font: {
      icon: "ic_cat_font_typography",
      title: "Font Size & Font Style",
      subtitle: "Text scaling, Liberation Serif default, and custom fonts",
      items: [
        ["Font Size (Follow System & 7 Steps)", "Keep Follow System on to match system text size, or turn it off to pick from 7 presets: Smallest (75%), Small (85%), Compact (92%), Default (100%), Medium Large (110%), Large (120%), and Largest (130%)."],
        ["Font Style & Liberation Serif", "Phone Scanner starts with Liberation Serif for a clean, readable look. Toggle Follow System on anytime, or browse System Fonts, all 14 Built-in Fonts (bundled right on this site too!), and imported My Fonts in the app."],
        ["Custom Font Import (.ttf, .otf & .zip)", "Inside the Android app, open or share any .ttf/.otf file straight from your file manager to preview it live over that app with English/Hindi testing, duplicate detection, and one-tap Apply Now."],
        ["Live Preview Box", "The preview line updates instantly — and on this website, every change also applies live across Home, Tools, Features, Backups, Privacy Policy, and Terms."]
      ]
    }
  };

  /* -------------------- Shared Utilities: Icons, Snackbar, Modals -------------------- */
  function ico(id, size = 20, cls = "") {
    return `<svg class="ico ${cls}" width="${size}" height="${size}" aria-hidden="true"><use href="#${id}"/></svg>`;
  }

  let snackbarEl = null;
  let snackbarTimer = null;
  function showSnackbar(msg) {
    if (!snackbarEl) {
      snackbarEl = document.createElement("div");
      snackbarEl.className = "m3-snackbar";
      snackbarEl.setAttribute("role", "status");
      snackbarEl.setAttribute("aria-live", "polite");
      document.body.appendChild(snackbarEl);
    }
    snackbarEl.textContent = msg;
    snackbarEl.classList.add("show");
    clearTimeout(snackbarTimer);
    snackbarTimer = setTimeout(() => snackbarEl.classList.remove("show"), 2600);
  }

  let activeBackdrop = null;
  function closeModal() {
    if (!activeBackdrop) return;
    const el = activeBackdrop;
    activeBackdrop = null;
    el.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
  }

  function openModal({ title, subtitle = "", icon = "", bodyHtml = "", footerHtml = "", sheet = false, onMount = null }) {
    closeModal();
    const backdrop = document.createElement("div");
    backdrop.className = `m3-backdrop${sheet ? " sheet-mode" : ""}`;
    backdrop.innerHTML = `
      <div class="m3-dialog" role="dialog" aria-modal="true" aria-label="${title.replace(/"/g, "&quot;")}">
        ${sheet ? '<div class="sheet-handle" aria-hidden="true"></div>' : ""}
        <div class="m3-dialog-head">
          <div>
            <h3>${icon ? ico(icon, 22, "primary-text") : ""}<span>${title}</span></h3>
            ${subtitle ? `<p class="m3-dialog-sub">${subtitle}</p>` : ""}
          </div>
          <button type="button" class="m3-icon-btn" data-close-modal aria-label="Close">
            ${ico("ic_close_24", 20)}
          </button>
        </div>
        <div class="m3-dialog-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="m3-dialog-foot">${footerHtml}</div>` : ""}
      </div>
    `;
    document.body.appendChild(backdrop);
    activeBackdrop = backdrop;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => backdrop.classList.add("open"));

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });
    if (onMount) onMount(backdrop);
    return backdrop;
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeBackdrop) closeModal();
  });

  function openInfoSheet(key) {
    const info = INFO_SHEETS[key];
    if (!info) return;
    openModal({
      title: info.title,
      subtitle: info.subtitle,
      icon: info.icon,
      sheet: true,
      bodyHtml: info.items.map(([h, p]) => `<div class="m3-info-item"><strong>${h}</strong><p>${p}</p></div>`).join(""),
      footerHtml: `<button type="button" class="m3-btn m3-btn-filled m3-btn-sm" data-close-modal>Got it</button>`
    });
  }

  function openPaletteStyleDialog() {
    const snap = T.get();
    if (snap.prefs.colorFollowSystem) {
      showSnackbar("Turn off Follow System colors to customize Palette Style");
      return;
    }
    const isMono = snap.color.isMono;
    openModal({
      title: "Palette Style",
      subtitle: isMono ? "Monochrome swatch always uses grayscale" : "Choose how Material 3 generates tones from your color",
      icon: "ic_wand_stars_24px",
      bodyHtml: T.PALETTE_STYLES.map((s) => `
        <button type="button" class="m3-option-row" data-pick-style="${s.id}" aria-selected="${String(snap.style.id === s.id)}">
          <span class="m3-radio-circle" style="border-color:${snap.style.id === s.id ? "var(--md-sys-color-primary)" : "var(--md-sys-color-on-surface-variant)"}">
          </span>
          <span>
            <span class="opt-title">${s.label}</span>
            <span class="opt-sub">${s.description}</span>
          </span>
        </button>
      `).join(""),
      footerHtml: `<button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-close-modal>Cancel</button>`,
      onMount: (el) => {
        el.querySelectorAll("[data-pick-style]").forEach((btn) => {
          btn.addEventListener("click", () => {
            T.update({ paletteStyle: btn.getAttribute("data-pick-style") });
            closeModal();
            showSnackbar(`Palette Style: ${T.get().style.label}`);
          });
        });
      }
    });
  }

  function openContrastDialog() {
    const snap = T.get();
    openModal({
      title: "Contrast Level",
      subtitle: "Adjust text, icon & border clarity across all themes",
      icon: "ic_contrast_24",
      bodyHtml: T.CONTRAST_LEVELS.map((c) => `
        <button type="button" class="m3-option-row" data-pick-contrast="${c.id}" aria-selected="${String(snap.prefs.contrastLevel === c.id)}">
          <span class="m3-row-icon">${ico("ic_contrast_24", 20)}</span>
          <span>
            <span class="opt-title">${c.label}</span>
            <span class="opt-sub">${c.description}</span>
          </span>
        </button>
      `).join(""),
      footerHtml: `<button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-close-modal>Cancel</button>`,
      onMount: (el) => {
        el.querySelectorAll("[data-pick-contrast]").forEach((btn) => {
          btn.addEventListener("click", () => {
            T.update({ contrastLevel: btn.getAttribute("data-pick-contrast") });
            closeModal();
            showSnackbar(`Contrast: ${T.get().contrast.label}`);
          });
        });
      }
    });
  }

  function openFontPickerDialog() {
    const snap = T.get();
    const builtIns = T.FONTS.filter((f) => f.id !== "system");
    // Lazy-load all built-in fonts so each option renders in its authentic typeface
    builtIns.forEach((f) => T.loadFont(f));

    openModal({
      title: "Select Font Style",
      subtitle: "14 bundled built-in fonts — Liberation Serif is app default",
      icon: "ic_cat_font_typography",
      sheet: true,
      bodyHtml: `
        <input type="search" class="m3-font-search" id="psFontSearch" placeholder="Search built-in fonts (e.g. Poppins, Noto, Devanagari)..." aria-label="Search fonts" />
        <div id="psFontList" style="display:grid;gap:8px;margin-top:4px;"></div>
      `,
      footerHtml: `<button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-close-modal>Close</button>`,
      onMount: (el) => {
        const listEl = el.querySelector("#psFontList");
        const searchEl = el.querySelector("#psFontSearch");

        function renderList(query = "") {
          const q = query.trim().toLowerCase();
          const cur = T.get();
          const filtered = builtIns.filter((f) =>
            !q || f.name.toLowerCase().includes(q) || f.note.toLowerCase().includes(q)
          );
          if (!filtered.length) {
            listEl.innerHTML = `<p class="muted" style="padding:12px;text-align:center;">No matching font found.</p>`;
            return;
          }
          listEl.innerHTML = filtered.map((f) => {
            const selected = !cur.prefs.fontStyleFollowSystem && cur.prefs.fontId === f.id;
            const ff = f.file ? `"${f.family}", ${f.fallback}` : f.family;
            const sample = f.id === "noto-sans-devanagari"
              ? "नमस्ते • Quick brown fox jumps over the lazy dog."
              : "Quick brown fox jumps over the lazy dog.";
            return `
              <button type="button" class="m3-option-row" data-pick-font="${f.id}" aria-selected="${String(selected)}">
                <span style="flex:1;min-width:0;">
                  <span class="opt-title" style="font-family:${ff};font-size:1.02rem;">${f.name} ${f.id === "liberation-serif" ? '<span class="mini-chip mini-chip-primary" style="margin-left:6px;vertical-align:middle;">Default</span>' : ""}</span>
                  <span class="opt-sub" style="font-family:${ff};font-size:0.86rem;">${sample}</span>
                  <span class="opt-sub" style="font-size:0.74rem;opacity:0.72;">${f.note}</span>
                </span>
                ${selected ? ico("ic_check", 20) : ""}
              </button>
            `;
          }).join("");
          listEl.querySelectorAll("[data-pick-font]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const id = btn.getAttribute("data-pick-font");
              T.update({ fontStyleFollowSystem: false, fontId: id });
              closeModal();
              showSnackbar(`Font: ${T.get().font.name}`);
            });
          });
        }
        renderList("");
        searchEl.addEventListener("input", () => renderList(searchEl.value));
      }
    });
  }

  /* -------------------- Authentic App-Replica Appearance & Font Cards -------------------- */
  function buildAppearanceControls(container, { compact = false } = {}) {
    if (!container) return;
    const uid = `ps_${Math.random().toString(36).slice(2, 7)}`;

    const swatchesHtml = T.PRESET_COLORS.map((c) => `
      <button type="button" class="m3-swatch-item" data-swatch-id="${c.id}" aria-pressed="false" title="${c.name}">
        <span class="m3-swatch-ring">
          <span class="m3-swatch-dot" style="background:${c.hex};"></span>
        </span>
        <span class="m3-swatch-name">${c.name}</span>
      </button>
    `).join("");

    const ticksHtml = T.FONT_STEPS.map(() => `<span class="m3-slider-tick"></span>`).join("");
    const labelsHtml = T.FONT_STEPS.map((s) => `<span>${s.short}</span>`).join("");
    const moodsHtml = (T.THEME_MOODS || []).map((m) => `
      <button type="button" class="mood-chip" data-mood-id="${m.id}">
        <span class="mood-dot" style="background:${m.swatch};"></span>
        <span>${m.label}</span>
      </button>
    `).join("");

    container.innerHTML = `
      ${moodsHtml ? `<div class="mood-strip" role="group" aria-label="Quick Theme Moods"><span class="mood-lbl">Quick Moods:</span>${moodsHtml}</div>` : ""}
      <div class="${compact ? "" : "pers-grid"}">
        <div class="pers-col">
          <button type="button" class="m3-cat-header" data-info-key="appearance">
            ${ico("ic_cat_appearance", 20)}
            <span>Appearance</span>
            ${ico("ic_info_24", 17, "info-ico")}
          </button>

          <div class="m3-settings-card">
            <div class="m3-settings-block">
              <div style="display:flex;align-items:center;gap:16px;">
                <span class="m3-row-icon">${ico("ic_brightness_24", 24)}</span>
                <div class="m3-row-body">
                  <span class="m3-row-title">Theme Mode</span>
                  <span class="m3-row-sub" data-role="theme-sub">Follow System</span>
                </div>
                <label class="m3-switch" aria-label="Follow system theme">
                  <input type="checkbox" data-role="theme-follow-sys" />
                  <span class="m3-switch-track"><span class="m3-switch-thumb"></span></span>
                </label>
              </div>
              <div class="m3-radio-group" data-role="theme-radios" role="radiogroup" aria-label="Choose Light or Dark">
                <label class="m3-radio">
                  <input type="radio" name="${uid}_mode" value="light" data-role="radio-light" />
                  <span class="m3-radio-circle"></span>
                  <span>Light</span>
                </label>
                <label class="m3-radio">
                  <input type="radio" name="${uid}_mode" value="dark" data-role="radio-dark" />
                  <span class="m3-radio-circle"></span>
                  <span>Dark</span>
                </label>
              </div>
            </div>

            <div class="m3-settings-divider"></div>

            <div class="m3-settings-row clickable" data-role="row-amoled">
              <span class="m3-row-icon">${ico("ic_dark_mode_24", 24)}</span>
              <div class="m3-row-body">
                <span class="m3-row-title">AMOLED Pure Black</span>
                <span class="m3-row-sub" data-role="amoled-sub">True black surfaces in Dark mode</span>
              </div>
              <label class="m3-switch" aria-label="AMOLED Pure Black">
                <input type="checkbox" data-role="amoled-toggle" />
                <span class="m3-switch-track"><span class="m3-switch-thumb"></span></span>
              </label>
            </div>

            <div class="m3-settings-divider"></div>

            <div class="m3-settings-block">
              <div style="display:flex;align-items:center;gap:16px;">
                <span class="m3-row-icon">${ico("ic_palette_24", 24)}</span>
                <div class="m3-row-body">
                  <span class="m3-row-title">Color Palette</span>
                  <span class="m3-row-sub" data-role="color-sub">Follow System (Wallpaper colors)</span>
                </div>
                <label class="m3-switch" aria-label="Follow system wallpaper colors">
                  <input type="checkbox" data-role="color-follow-sys" />
                  <span class="m3-switch-track"><span class="m3-switch-thumb"></span></span>
                </label>
              </div>
              <div class="m3-swatch-strip" data-role="swatch-strip" role="group" aria-label="35 Preset Color Palettes plus System">
                ${swatchesHtml}
              </div>
            </div>

            <div class="m3-settings-divider"></div>

            <button type="button" class="m3-settings-row clickable" data-role="btn-palette-style">
              <span class="m3-row-icon">${ico("ic_wand_stars_24px", 24)}</span>
              <span class="m3-row-body">
                <span class="m3-row-title">Palette Style</span>
                <span class="m3-row-sub" data-role="style-sub">Tonal Spot</span>
              </span>
              ${ico("ic_chevron_right_24", 20, "m3-row-chevron")}
            </button>

            <div class="m3-settings-divider"></div>

            <button type="button" class="m3-settings-row clickable" data-role="btn-contrast-level">
              <span class="m3-row-icon">${ico("ic_contrast_24", 24)}</span>
              <span class="m3-row-body">
                <span class="m3-row-title">Contrast Level</span>
                <span class="m3-row-sub" data-role="contrast-sub">Standard</span>
              </span>
              ${ico("ic_chevron_right_24", 20, "m3-row-chevron")}
            </button>
          </div>
        </div>

        <div class="pers-col" style="${compact ? "margin-top:16px;" : ""}">
          <button type="button" class="m3-cat-header" data-info-key="font">
            ${ico("ic_cat_font_typography", 20)}
            <span>Font Size &amp; Font Style</span>
            ${ico("ic_info_24", 17, "info-ico")}
          </button>

          <div class="m3-settings-card">
            <div class="m3-settings-block">
              <div style="display:flex;align-items:center;gap:16px;">
                <span class="m3-row-icon">${ico("ic_text_size_24px", 24)}</span>
                <div class="m3-row-body">
                  <span class="m3-row-title">Font Size</span>
                  <span class="m3-row-sub" data-role="font-size-sub">Follow System</span>
                </div>
                <label class="m3-switch" aria-label="Follow system font size">
                  <input type="checkbox" data-role="size-follow-sys" />
                  <span class="m3-switch-track"><span class="m3-switch-thumb"></span></span>
                </label>
              </div>

              <div class="m3-slider-wrap" data-role="slider-wrap">
                <div class="m3-slider-head">
                  <span class="lbl">Scale</span>
                  <span class="val" data-role="size-val">Default (100%)</span>
                </div>
                <div class="m3-slider-track-box">
                  <div class="m3-slider-rail"><div class="m3-slider-fill" data-role="slider-fill"></div></div>
                  <div class="m3-slider-ticks" data-role="slider-ticks">${ticksHtml}</div>
                  <input type="range" class="m3-slider-input" min="0" max="6" step="1" value="3" data-role="size-slider" aria-label="Font size scale" />
                </div>
                <div class="m3-slider-labels">${labelsHtml}</div>
              </div>
            </div>

            <div class="m3-settings-divider"></div>

            <div class="m3-settings-block" style="padding-bottom:8px;">
              <div style="display:flex;align-items:center;gap:16px;">
                <span class="m3-row-icon">${ico("ic_text_fields_24px", 24)}</span>
                <div class="m3-row-body">
                  <span class="m3-row-title">Font Style</span>
                  <span class="m3-row-sub" data-role="font-style-sub">Custom font active</span>
                </div>
                <label class="m3-switch" aria-label="Follow system font style">
                  <input type="checkbox" data-role="font-follow-sys" />
                  <span class="m3-switch-track"><span class="m3-switch-thumb"></span></span>
                </label>
              </div>
            </div>

            <button type="button" class="m3-settings-row clickable m3-row-indent" style="padding-top:6px;" data-role="btn-select-font">
              <span class="m3-row-body">
                <span class="m3-row-title" style="font-size:0.94rem;">Selected Font</span>
                <span class="m3-row-sub" data-role="font-name-sub">Liberation Serif</span>
              </span>
              ${ico("ic_chevron_right_24", 20, "m3-row-chevron")}
            </button>

            <div class="m3-settings-divider"></div>

            <div class="m3-settings-block">
              <div class="m3-font-preview-head">
                <span>Preview</span>
              </div>
              <div class="m3-font-preview-box" data-role="preview-sample">${PREVIEW_SAMPLE_TEXT}</div>
            </div>
          </div>

          <div class="pers-summary-bar" style="${compact ? "margin-top:12px;" : "margin-top:6px;"}">
            <span data-role="live-summary" class="muted"><strong>Synced across all pages</strong></span>
            <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-role="reset-prefs">
              ${ico("ic_reset_24", 16)} Reset Defaults
            </button>
          </div>
        </div>
      </div>
    `;

    const q = (r) => container.querySelector(`[data-role="${r}"]`);
    const themeSys = q("theme-follow-sys");
    const radioLight = q("radio-light");
    const radioDark = q("radio-dark");
    const themeRadios = q("theme-radios");
    const themeSub = q("theme-sub");
    const rowAmoled = q("row-amoled");
    const amoledToggle = q("amoled-toggle");
    const amoledSub = q("amoled-sub");
    const colorSys = q("color-follow-sys");
    const colorSub = q("color-sub");
    const swatchStrip = q("swatch-strip");
    const styleBtn = q("btn-palette-style");
    const styleSub = q("style-sub");
    const contrastBtn = q("btn-contrast-level");
    const contrastSub = q("contrast-sub");
    const sizeSys = q("size-follow-sys");
    const sizeSub = q("font-size-sub");
    const sliderWrap = q("slider-wrap");
    const sizeSlider = q("size-slider");
    const sliderFill = q("slider-fill");
    const sliderTicks = q("slider-ticks").querySelectorAll(".m3-slider-tick");
    const sizeVal = q("size-val");
    const fontSys = q("font-follow-sys");
    const fontStyleSub = q("font-style-sub");
    const selectFontBtn = q("btn-select-font");
    const fontNameSub = q("font-name-sub");
    const previewSample = q("preview-sample");
    const liveSummary = q("live-summary");
    const resetBtn = q("reset-prefs");

    // Events
    container.querySelectorAll("[data-mood-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mood = (T.THEME_MOODS || []).find((m) => m.id === btn.getAttribute("data-mood-id"));
        if (mood) { T.update(mood.patch); showSnackbar(`Mood: ${mood.label}`); }
      });
    });
    container.querySelectorAll("[data-info-key]").forEach((btn) => {
      btn.addEventListener("click", () => openInfoSheet(btn.getAttribute("data-info-key")));
    });

    themeSys.addEventListener("change", () => T.update({ themeFollowSystem: themeSys.checked }));
    radioLight.addEventListener("change", () => { if (radioLight.checked) T.update({ themeFollowSystem: false, themeMode: "light" }); });
    radioDark.addEventListener("change", () => { if (radioDark.checked) T.update({ themeFollowSystem: false, themeMode: "dark" }); });

    amoledToggle.addEventListener("change", () => {
      const snap = T.get();
      if (!snap.isDark) {
        T.update({ themeFollowSystem: false, themeMode: "dark", amoled: amoledToggle.checked });
        showSnackbar("Switched to Dark mode for AMOLED Pure Black");
      } else {
        T.update({ amoled: amoledToggle.checked });
      }
    });
    rowAmoled.addEventListener("click", (e) => {
      if (e.target.closest(".m3-switch")) return;
      amoledToggle.checked = !amoledToggle.checked;
      amoledToggle.dispatchEvent(new Event("change"));
    });

    colorSys.addEventListener("change", () => T.update({ colorFollowSystem: colorSys.checked }));
    swatchStrip.querySelectorAll("[data-swatch-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (T.get().prefs.colorFollowSystem) {
          T.update({ colorFollowSystem: false, colorId: btn.getAttribute("data-swatch-id") });
          showSnackbar(`Switched to ${T.get().color.name}`);
          return;
        }
        T.update({ colorId: btn.getAttribute("data-swatch-id") });
      });
    });

    styleBtn.addEventListener("click", openPaletteStyleDialog);
    contrastBtn.addEventListener("click", openContrastDialog);

    sizeSys.addEventListener("change", () => T.update({ fontSizeFollowSystem: sizeSys.checked }));
    sizeSlider.addEventListener("input", () => {
      T.update({ fontSizeFollowSystem: false, fontSizeStep: Number(sizeSlider.value) });
    });

    fontSys.addEventListener("change", () => T.update({ fontStyleFollowSystem: fontSys.checked }));
    selectFontBtn.addEventListener("click", () => {
      if (T.get().prefs.fontStyleFollowSystem) return;
      openFontPickerDialog();
    });

    resetBtn.addEventListener("click", () => {
      T.reset();
      showSnackbar("Reset to Phone Scanner defaults");
    });

    function sync(snap) {
      const p = snap.prefs;
      themeSys.checked = p.themeFollowSystem;
      themeRadios.classList.toggle("is-disabled", p.themeFollowSystem);
      radioLight.checked = !snap.isDark;
      radioDark.checked = snap.isDark;
      themeSub.textContent = p.themeFollowSystem
        ? `Follow System (${snap.isDark ? "Dark" : "Light"} active)`
        : (snap.isDark ? "Dark mode" : "Light mode");

      amoledToggle.checked = p.amoled;
      amoledSub.textContent = snap.isDark
        ? (p.amoled ? "Pure pitch-black (#000000) active" : "True black surfaces in Dark mode")
        : "Available in Dark mode (toggle switches to Dark)";

      colorSys.checked = p.colorFollowSystem;
      colorSub.textContent = p.colorFollowSystem
        ? "Follow System (Wallpaper colors)"
        : `${snap.color.name} (${snap.color.hex})`;
      swatchStrip.classList.toggle("is-disabled", p.colorFollowSystem);
      swatchStrip.querySelectorAll("[data-swatch-id]").forEach((btn) => {
        const active = !p.colorFollowSystem && btn.getAttribute("data-swatch-id") === p.colorId;
        btn.setAttribute("aria-pressed", String(active));
      });

      const styleDisabled = p.colorFollowSystem;
      styleBtn.classList.toggle("is-disabled", styleDisabled);
      styleSub.textContent = styleDisabled
        ? "Follow System active (turn off to customize)"
        : (snap.color.isMono ? "Monochrome (locked for gray swatch)" : snap.style.label);

      contrastSub.textContent = `${snap.contrast.label} — ${snap.contrast.description}`;

      sizeSys.checked = p.fontSizeFollowSystem;
      sizeSub.textContent = p.fontSizeFollowSystem ? "Follow System" : "Custom text scale";
      sliderWrap.classList.toggle("is-disabled", p.fontSizeFollowSystem);
      const stepIdx = p.fontSizeFollowSystem ? 3 : p.fontSizeStep;
      sizeSlider.value = String(stepIdx);
      const pct = (stepIdx / 6) * 100;
      sliderFill.style.width = `${pct}%`;
      sliderTicks.forEach((tk, i) => tk.classList.toggle("passed", i <= stepIdx));
      sizeVal.textContent = p.fontSizeFollowSystem ? "System (100%)" : snap.scale.label;

      fontSys.checked = p.fontStyleFollowSystem;
      fontStyleSub.textContent = p.fontStyleFollowSystem ? "Follow System (Sans)" : "Custom font active";
      selectFontBtn.classList.toggle("is-disabled", p.fontStyleFollowSystem);
      fontNameSub.textContent = snap.font.name;

      liveSummary.innerHTML = `<strong>Live across all pages:</strong> ${T.getStatusLabel()}`;
    }

    sync(T.get());
    return T.onChange(sync);
  }

  function openGlobalAppearanceSheet() {
    openModal({
      title: "Theme & Typography",
      subtitle: "Matches Phone Scanner's Appearance Settings — applies across every page",
      icon: "ic_palette_24",
      sheet: true,
      bodyHtml: `<div id="sheetAppearanceMount"></div>`,
      footerHtml: `<button type="button" class="m3-btn m3-btn-filled m3-btn-sm" data-close-modal>Done</button>`,
      onMount: (el) => {
        const unsub = buildAppearanceControls(el.querySelector("#sheetAppearanceMount"), { compact: true });
        el.addEventListener("transitionend", () => {
          if (!el.classList.contains("open") && unsub) unsub();
        });
      }
    });
  }

  /* -------------------- Wire Header, Footer Status, Mobile Menu & Copy Email -------------------- */
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const onScroll = () => siteHeader.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll("[data-open-theme-sheet]").forEach((btn) => {
    btn.addEventListener("click", openGlobalAppearanceSheet);
  });
  document.querySelectorAll("[data-cycle-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      T.cycleTheme();
      const s = T.get();
      const mode = s.isDark ? (s.prefs.amoled ? "AMOLED Pure Black" : "Dark mode") : "Light mode";
      showSnackbar(`${mode} • Tap Theme for full palette & font controls`);
    });
  });

  function syncChrome(snap) {
    document.querySelectorAll("[data-theme-status-text]").forEach((el) => {
      el.textContent = T.getStatusLabel();
    });
    document.querySelectorAll("[data-theme-pill-text]").forEach((el) => {
      el.textContent = snap.prefs.colorFollowSystem ? "Theme" : snap.color.name;
    });
    document.querySelectorAll("[data-cycle-theme-icon]").forEach((el) => {
      const iconId = snap.isDark ? "ic_dark_mode_24" : "ic_brightness_24";
      const use = el.querySelector("use");
      if (use) use.setAttribute("href", `#${iconId}`);
    });
  }
  syncChrome(T.get());
  T.onChange(syncChrome);

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = "aj.digital.works.apps@gmail.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => showSnackbar("Email copied: " + email)).catch(() => showSnackbar(email));
      } else {
        showSnackbar(email);
      }
    });
  });

  document.querySelectorAll("[data-print-doc]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });

  /* -------------------- Mount In-Page Appearance Lab (index.html) -------------------- */
  const appearanceLab = document.getElementById("appearanceLab");
  if (appearanceLab) {
    buildAppearanceControls(appearanceLab, { compact: false });
  }

  /* -------------------- Auto-detect Screenshots (Screenshot01..26) -------------------- */
  function attachShotSlotListeners(slot) {
    const img = slot.querySelector("img");
    if (!img) return;
    const markLoaded = () => { if (img.naturalWidth > 0) slot.classList.add("has-img"); };
    const markMissing = () => slot.classList.remove("has-img");
    img.addEventListener("load", markLoaded);
    img.addEventListener("error", markMissing);
    if (img.complete) {
      if (img.naturalWidth > 0) markLoaded(); else markMissing();
    }
  }
  document.querySelectorAll(".shot-slot").forEach(attachShotSlotListeners);

  /* -------------------- Hero Phone Screen Switcher (index.html) -------------------- */
  const heroShot = document.getElementById("heroPhoneShot");
  const heroBtns = document.querySelectorAll("[data-hero-shot]");
  if (heroShot && heroBtns.length) {
    const heroImg = heroShot.querySelector("img");
    const heroTitle = heroShot.querySelector(".shot-placeholder h4");
    const heroFile = heroShot.querySelector(".shot-placeholder .m3-badge");
    heroBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        heroBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        const src = btn.getAttribute("data-hero-shot");
        const label = btn.getAttribute("data-hero-label") || "App Screen";
        if (heroImg) {
          heroShot.classList.remove("has-img");
          heroImg.alt = `Phone Scanner — ${label}`;
          heroImg.src = src;
        }
        if (heroTitle) heroTitle.textContent = label;
        if (heroFile) heroFile.textContent = src.split("/").pop();
      });
    });
  }

  /* -------------------- 13 Built-In PS Tools Shared Explorer (index.html & tools.html) -------------------- */
  const PS_TOOLS = [
    {
      id: 1, cat: "view", group: "View, Edit & Merge", icon: "ic_ps_pdf", mini: "ic_icon_pdf_open", miniLabel: "Read Only",
      shortName: "Open PDF", name: "Open PDF (Read Only)",
      subtitle: "Smooth reading, offline signature checks & Drive save",
      hints: [
        ["No Copy or Import", "Open any PDF from Phone Storage or Google Drive (PhoneScanner/PDFs) straight in PDF Reader."],
        ["Digital Signature Check (Green Tick)", "Signed PDFs prompt to verify offline — green tick (valid), amber (warning), or red (invalid). Tap any signature box for details or Add to Trust Center, and print verified PDFs with the green tick."],
        ["Save to Google Drive", "Tap ⋮ → Save to Google Drive to store the current PDF in PhoneScanner/PDFs (unchanged copies and duplicate names are handled safely)."],
        ["Drawer Tabs or New Window", "Switch open PDFs from the left drawer, or enable Open PDFs in New Window in Settings to compare files side by side."],
        ["Search, Copy & Quick Jump", "Long-press digital or OCR text to Copy or Share, search across all pages offline, and drag the right scroll bar or tap its badge to jump straight to a page."]
      ]
    },
    {
      id: 2, cat: "view", group: "View, Edit & Merge", icon: "ic_edit_pdf", mini: "ic_icon_edit_pdf", miniLabel: "2.0× / 3.5× / 6.0×",
      shortName: "Edit PDF", name: "Edit PDF",
      subtitle: "Import any PDF as a fully editable layered project",
      hints: [
        ["3 Import Quality Options", "Import PDF pages at Normal (2.0×), High (3.5×), or Ultra (6.0×) quality depending on detail needs."],
        ["Full Layered Editing", "Crop, rotate, dewarp, filter, draw with Brush, run Magic Clean, add curved text, or drag to reorder pages."],
        ["Signed PDF Safety Warning", "Importing a digitally signed PDF warns you first that the new editable copy will be unsigned — your original PDF stays untouched."]
      ]
    },
    {
      id: 3, cat: "view", group: "View, Edit & Merge", icon: "ic_images_to_pdf", mini: "ic_icon_images_to_pdf", miniLabel: "Gallery → PDF",
      shortName: "Images → PDF", name: "Create PDF from Images",
      subtitle: "Turn gallery photos into an editable document",
      hints: [
        ["Pick One or Many Photos", "Select one or more photos from your gallery to create a brand-new project inside the Viewer."],
        ["Ready for Enhancement", "Crop corners with the zoom magnifier, apply 6 filters (Apply All supported), reorder pages, or run offline OCR."],
        ["Hidden Original Copy", "Each imported photo stays saved as a hidden original so you can readjust edits anytime before exporting."]
      ]
    },
    {
      id: 4, cat: "view", group: "View, Edit & Merge", icon: "ic_split_merge", mini: "ic_icon_pdf_split", miniLabel: "Checkboxes + Parts",
      shortName: "Split & Merge", name: "Split & Merge PDF",
      subtitle: "Combine multiple PDFs or split via From–To part rows",
      hints: [
        ["Combine Multiple Sources", "Tap + to mix PDFs from device storage and your Phone Scanner library, including password-protected files."],
        ["Pick Pages or Split Parts", "Use checkboxes (or Select All / Deselect All) to pick pages, or split a PDF into parts with From–To rows (Add Split Part)."],
        ["Preview, Crop & Reorder", "Tap any page thumbnail to preview full screen, rotate 90°, crop margins cleanly, or long-press and drag to reorder."],
        ["Originals Stay Safe", "Source PDFs are never changed — the result saves as a brand-new PDF."]
      ]
    },
    {
      id: 5, cat: "optimize", group: "Optimize & Compress", icon: "ic_compress_pdf", mini: "ic_icon_compress_pdf", miniLabel: "Live Estimate",
      shortName: "Compress PDF", name: "Compress PDF",
      subtitle: "Shrink large PDFs offline with vector text intact",
      hints: [
        ["Page Analysis & Live Estimate", "Pick any PDF from your device to review page analysis and live estimated output size before saving."],
        ["Offline Compression", "Choose your compression level to shrink file size completely offline while keeping text readable."],
        ["Save or Share Directly", "Export the smaller copy right away without modifying your original PDF."]
      ]
    },
    {
      id: 6, cat: "optimize", group: "Optimize & Compress", icon: "ic_compress_image", mini: "ic_icon_compress_image", miniLabel: "KB/MB + EXIF Strip",
      shortName: "Compress Image", name: "Compress Image",
      subtitle: "Exact KB/MB targets for portals, plus EXIF & GPS strip",
      hints: [
        ["Target Size or Quality Mode", "Enter an exact KB/MB limit for online forms, or tune quality and pixel size manually."],
        ["Lock Aspect Ratio", "Resize cleanly without stretching. PNG stays lossless by adjusting dimensions only."],
        ["Remove Photo Details (EXIF) & GPS", "Strip camera details and GPS location tags before sharing images publicly."],
        ["Crop & Filter First", "Crop or apply a filter before compressing. Saved images go to Pictures/PhoneScanner."]
      ]
    },
    {
      id: 7, cat: "sign", group: "Sign, Stamp & Protect", icon: "ic_sign_pdf", mini: "ic_draw_signature_24", miniLabel: "Visual eSign",
      shortName: "Sign PDF", name: "Sign PDF (Visual eSign)",
      subtitle: "Draw or scan signatures on paper with crisp text intact",
      hints: [
        ["Draw or Scan From Paper", "Sign with your finger or stylus, or snap a photo of your signature on plain white paper (Auto-Capture glow + quick crop for a transparent cutout)."],
        ["Saved Signature Library", "Save signatures you use often to sign future forms in seconds."],
        ["Color, Resize & Nudge Wheel", "Pick ink color, resize or rotate freely, and use the nudge wheel for exact placement."],
        ["Apply to Multiple Pages", "Place your signature once and repeat it in the exact same spot on selected pages or the whole PDF."]
      ],
      note: "This places a visual eSign image while keeping original text and links intact — it is not a certificate-based DSC or Aadhaar eSign. To verify an already digitally signed PDF offline, open it in PDF Reader."
    },
    {
      id: 8, cat: "sign", group: "Sign, Stamp & Protect", icon: "ic_ps_watermark", mini: "ic_icon_pdf", miniLabel: "Dotted Halftone",
      shortName: "Add Watermark", name: "Add Watermark",
      subtitle: "Custom font text or logo with print-safe halftone dots",
      hints: [
        ["Text or Logo Source", "Use custom text with any built-in or imported .ttf/.otf font, or pick a transparent PNG logo."],
        ["Print-Safe Dotted Halftone", "Turn on halftone dots for subtle security watermarks that stay readable even when printed."],
        ["Live Placement & Style", "Adjust rotation, opacity, spacing, tiling, and color right on the live page preview."],
        ["Choose Exact Pages", "Open Pages to stamp all pages, only odd/even pages, or a custom page range."]
      ]
    },
    {
      id: 9, cat: "sign", group: "Sign, Stamp & Protect", icon: "ic_ps_header_footer", mini: "ic_icon_header_footer", miniLabel: "Page 1 of N",
      shortName: "Header & Footer", name: "Header & Footer",
      subtitle: "Tidy numbering, dates & titles with safe margins",
      hints: [
        ["Automatic Page Numbers", "Add patterns like Page 1 of N with your preferred starting number."],
        ["Left, Center & Right Slots", "Combine headers, footers, titles, and dates together in one quick pass."],
        ["Safe Margins & Custom Fonts", "Tune margins so text never crowds page content, and style with your imported fonts."],
        ["Flexible Page Targeting", "Skip cover pages, stamp only odd/even pages, or target a custom range."]
      ]
    },
    {
      id: 10, cat: "sign", group: "Sign, Stamp & Protect", icon: "ic_protect_pdf", mini: "ic_icon_protect_pdf", miniLabel: "128-bit AES",
      shortName: "Protect / Unlock", name: "Protect / Unlock PDF",
      subtitle: "Password encryption with print/copy limits & vault unlock",
      hints: [
        ["128-bit AES Password Lock", "Lock any PDF with a strong password and optional Print or Copy restrictions."],
        ["Unlock With Password Vault", "Remove protection using the PDF password or a saved on-device Password Vault entry."],
        ["Save Copy or Share", "Exports a clean new PDF or lets you share immediately while leaving the source unchanged."]
      ]
    },
    {
      id: 11, cat: "scan", group: "Scan, OCR & Smart Tools", icon: "ic_ps_ocr_txt", mini: "ic_icon_txt", miniLabel: ".txt & .docx", extraMini: "ic_icon_docx",
      shortName: "Extract OCR", name: "Extract Text (OCR)",
      subtitle: "Private on-device English & Hindi text recognition",
      hints: [
        ["Runs Offline on Phone", "Text recognition runs completely offline — no pages are uploaded for OCR."],
        ["English & Bilingual Hindi", "Choose English + Handwriting Boost or Hindi + English in Settings, or switch per document."],
        ["Preview & Select Pages", "Tap or long-press pages to check text, copy snippets, or export only chosen pages."],
        ["Clean .txt & .docx Files", "Exports are saved inside Documents/PhoneScanner/Extracted OCR Data."]
      ]
    },
    {
      id: 12, cat: "scan", group: "Scan, OCR & Smart Tools", icon: "ic_ps_id_card", mini: "ic_icon_id_card", miniLabel: "300 DPI A4",
      shortName: "Scan ID Card", name: "Scan ID Card",
      subtitle: "Single or Front & Back at true card size on A4",
      hints: [
        ["Single or Front & Back", "Scan just one side, or capture both sides sequentially with guide frames."],
        ["Auto-Capture & Separate Crop", "Hold steady for auto-capture, then adjust corners, rotation, and filter for each side independently."],
        ["Front & Back on One A4 Sheet", "Place both sides onto one 300 DPI A4 sheet at true card dimensions for easy printing."],
        ["Quick Mode Switch", "Use the top-left button anytime to hop over to Document or QR scanning."]
      ]
    },
    {
      id: 13, cat: "scan", group: "Scan, OCR & Smart Tools", icon: "ic_ps_qr_barcode", mini: "ic_scan", miniLabel: "Scan & Create",
      shortName: "QR & Barcode", name: "QR & Barcode",
      subtitle: "Smart actions, inverted codes, custom creator & history",
      hints: [
        ["Smart Action Suggestions", "Links, Wi-Fi, contacts, UPI, emails, phone numbers, events, and text open with relevant one-tap actions."],
        ["Gallery & Inverted Codes", "Scan from screenshots or gallery photos too, including light-on-dark inverted codes."],
        ["Custom Creator & PNG/PDF", "Create QR & 1D barcodes with custom colors, center icon, error correction, and margin — save as PNG or PDF."],
        ["Local History & Share-to-QR", "Every scanned and created code stays saved locally (optional in .psbackup). Share any text/link straight to Create QR Code."]
      ]
    }
  ];

  const TOOL_GROUPS = [
    { id: "view", label: "View, Edit & Merge", icon: "ic_icon_pdf" },
    { id: "optimize", label: "Optimize & Compress", icon: "ic_compress_24" },
    { id: "sign", label: "Sign, Stamp & Protect", icon: "ic_draw_signature_24" },
    { id: "scan", label: "Scan, OCR & Smart Tools", icon: "ic_scan" }
  ];

  document.querySelectorAll("[data-tools-explorer]").forEach((rootEl) => {
    const compactMode = rootEl.getAttribute("data-tools-explorer") === "compact";
    const listEl = rootEl.querySelector("[data-tools-list]");
    const filterBtns = rootEl.querySelectorAll("[data-tool-filter]");
    const badgeEl = rootEl.querySelector("[data-tool-badge]");
    const groupEl = rootEl.querySelector("[data-tool-group]");
    const iconEl = rootEl.querySelector("[data-tool-icon]");
    const titleEl = rootEl.querySelector("[data-tool-title]");
    const subEl = rootEl.querySelector("[data-tool-subtitle]");
    const metaEl = rootEl.querySelector("[data-tool-meta]");
    const hintsEl = rootEl.querySelector("[data-tool-hints]");
    const noteEl = rootEl.querySelector("[data-tool-note]");
    const prevBtn = rootEl.querySelector("[data-tool-prev]");
    const nextBtn = rootEl.querySelector("[data-tool-next]");

    let activeFilter = "all";
    let activeId = 1;
    let toolModal = null;

    const isPopupMode = () => window.matchMedia("(max-width: 1080px)").matches;
    const getVisible = () => activeFilter === "all" ? PS_TOOLS : PS_TOOLS.filter((t) => t.cat === activeFilter);

    // Subtle portrait-only cue below filter chips
    if (!rootEl.querySelector(".tools-tap-hint")) {
      const hint = document.createElement("p");
      hint.className = "tools-tap-hint";
      hint.textContent = "Tap any tool to view full details";
      const gridEl = rootEl.querySelector(".tools-explorer");
      if (gridEl && gridEl.parentNode) gridEl.parentNode.insertBefore(hint, gridEl);
    }

    function closeToolPopup() {
      if (!toolModal) return;
      toolModal.remove();
      toolModal = null;
      document.body.classList.remove("modal-open");
    }

    function renderToolPopup() {
      const visible = getVisible();
      if (!visible.some((t) => t.id === activeId)) activeId = visible[0].id;
      const curIdx = visible.findIndex((t) => t.id === activeId);
      const cur = visible[curIdx];
      const useSheet = window.matchMedia("(max-width: 680px)").matches;
      const badgeText = activeFilter === "all" ? `Tool ${cur.id} of ${PS_TOOLS.length}` : `${curIdx + 1} of ${visible.length} in Group`;
      const extraIco = cur.extraMini ? ico(cur.extraMini, 14) : "";
      const shownHints = compactMode ? cur.hints.slice(0, 3) : cur.hints;

      if (!toolModal) {
        toolModal = document.createElement("div");
        toolModal.addEventListener("click", (e) => { if (e.target === toolModal) closeToolPopup(); });
        document.body.appendChild(toolModal);
      }
      toolModal.className = `m3-backdrop open${useSheet ? " sheet-mode" : ""}`;
      toolModal.innerHTML = `
        <div class="m3-dialog" role="dialog" aria-modal="true" aria-label="${cur.name}" style="max-width:520px;">
          ${useSheet ? `<div class="sheet-handle"></div>` : ""}
          <div class="m3-dialog-head">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0;">
              <span class="m3-badge m3-badge-primary">${badgeText}</span>
              <span class="muted" style="font-size:0.78rem;font-weight:700;">${cur.group}</span>
            </div>
            <button type="button" class="m3-icon-btn" data-tp-close aria-label="Close">${ico("ic_close_24", 20)}</button>
          </div>
          <div class="m3-dialog-body" style="gap:12px;">
            <div class="tool-detail-head">
              <span class="tool-icon-box" aria-hidden="true">${ico(cur.icon, 30)}</span>
              <div style="min-width:0;">
                <h3 style="font-size:1.18rem;line-height:1.25;">${cur.name}</h3>
                <p class="muted" style="font-size:0.86rem;margin-top:3px;">${cur.subtitle}</p>
              </div>
            </div>
            <div class="tool-meta-row" style="margin:0;">
              <span class="mini-chip mini-chip-primary">${ico(cur.mini, 14)}${extraIco}<span>${cur.miniLabel}</span></span>
              <span class="mini-chip">#${String(cur.id).padStart(2, "0")}</span>
              <span class="mini-chip">${ico("ic_shield_24", 13)} Offline</span>
            </div>
            <ul class="bullet-list" style="margin:0;">${shownHints.map(([h, p]) => `<li><strong>${h}:</strong> ${p}</li>`).join("")}</ul>
            ${cur.note ? `<div class="tool-honest-note" style="display:block;margin:0;">${cur.note}</div>` : ""}
          </div>
          <div class="m3-dialog-foot" style="justify-content:space-between;">
            <div style="display:flex;gap:8px;">
              <button type="button" class="m3-btn m3-btn-outlined m3-btn-sm" data-tp-prev>&larr; Prev</button>
              <button type="button" class="m3-btn m3-btn-tonal m3-btn-sm" data-tp-next>Next &rarr;</button>
            </div>
            ${compactMode ? `<a class="m3-btn m3-btn-text m3-btn-sm" href="tools.html">All Details &rarr;</a>` : `<button type="button" class="m3-btn m3-btn-text m3-btn-sm" data-tp-close>Close</button>`}
          </div>
        </div>
      `;
      document.body.classList.add("modal-open");
      toolModal.querySelectorAll("[data-tp-close]").forEach((b) => b.addEventListener("click", closeToolPopup));
      toolModal.querySelector("[data-tp-prev]").addEventListener("click", () => {
        const vis = getVisible();
        activeId = vis[(vis.findIndex((t) => t.id === activeId) - 1 + vis.length) % vis.length].id;
        render(); renderToolPopup();
      });
      toolModal.querySelector("[data-tp-next]").addEventListener("click", () => {
        const vis = getVisible();
        activeId = vis[(vis.findIndex((t) => t.id === activeId) + 1) % vis.length].id;
        render(); renderToolPopup();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toolModal) closeToolPopup();
    });
    window.addEventListener("resize", () => {
      if (toolModal && !isPopupMode()) closeToolPopup();
    });

    function render() {
      const visible = getVisible();
      if (!visible.some((t) => t.id === activeId)) activeId = visible[0].id;
      const curIdx = visible.findIndex((t) => t.id === activeId);
      const cur = visible[curIdx];

      const groupsToRender = activeFilter === "all" ? TOOL_GROUPS : TOOL_GROUPS.filter((g) => g.id === activeFilter);
      listEl.innerHTML = groupsToRender.map((g) => {
        const items = visible.filter((t) => t.cat === g.id);
        return `
          <div>
            <div class="tool-group-label">${ico(g.icon, 16)}<span>${g.label} (${items.length})</span></div>
            <div class="tool-chips-wrap">
              ${items.map((t) => `
                <button type="button" class="tool-chip-card" role="tab" data-tool-id="${t.id}" aria-selected="${String(t.id === activeId)}">
                  <span class="tool-chip-ico">${ico(t.icon, 22)}</span>
                  <span class="tool-chip-text">
                    <strong>${t.shortName}</strong>
                    <span>${t.miniLabel}</span>
                  </span>
                </button>
              `).join("")}
            </div>
          </div>
        `;
      }).join("");

      listEl.querySelectorAll("[data-tool-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeId = Number(btn.getAttribute("data-tool-id"));
          render();
          if (isPopupMode()) renderToolPopup();
        });
      });

      badgeEl.textContent = activeFilter === "all" ? `Tool ${cur.id} of ${PS_TOOLS.length}` : `${curIdx + 1} of ${visible.length} in Group`;
      groupEl.textContent = cur.group;
      iconEl.innerHTML = ico(cur.icon, 32);
      titleEl.textContent = cur.name;
      subEl.textContent = cur.subtitle;
      const extraIco = cur.extraMini ? ico(cur.extraMini, 14) : "";
      metaEl.innerHTML = `
        <span class="mini-chip mini-chip-primary">${ico(cur.mini, 14)}${extraIco}<span>${cur.miniLabel}</span></span>
        <span class="mini-chip">#${String(cur.id).padStart(2, "0")}</span>
        <span class="mini-chip">${ico("ic_shield_24", 13)} Offline</span>
      `;
      const shownHints = compactMode ? cur.hints.slice(0, 3) : cur.hints;
      hintsEl.innerHTML = shownHints.map(([h, p]) => `<li><strong>${h}:</strong> ${p}</li>`).join("");
      if (noteEl) {
        if (cur.note) { noteEl.style.display = "block"; noteEl.textContent = cur.note; }
        else { noteEl.style.display = "none"; noteEl.textContent = ""; }
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        activeFilter = btn.getAttribute("data-tool-filter");
        render();
      });
    });
    if (prevBtn) prevBtn.addEventListener("click", () => {
      const vis = getVisible();
      activeId = vis[(vis.findIndex((t) => t.id === activeId) - 1 + vis.length) % vis.length].id;
      render();
    });
    if (nextBtn) nextBtn.addEventListener("click", () => {
      const vis = getVisible();
      activeId = vis[(vis.findIndex((t) => t.id === activeId) + 1) % vis.length].id;
      render();
    });

    render();
  });

  /* -------------------- All 5 Settings Tabs Showcase (index.html) -------------------- */
  const settingsShowcase = document.getElementById("settingsShowcase");
  if (settingsShowcase) {
    const TABS = [
      {
        id: "display", label: "Display", icon: "ic_nav_display",
        header: "Appearance, Fonts & Rotation",
        shot: "screenshots/Screenshot14_Settings_Display_Appearance.png", shotLabel: "Settings → Display",
        altShot: "screenshots/Screenshot15_Settings_Display_Fonts_Rotation.png", altLabel: "Fonts & Rotation",
        groups: [
          {
            title: "Appearance", icon: "ic_cat_appearance",
            rows: [
              ["ic_brightness_24", "Theme Mode", "Follow System, Light, or Dark mode independently"],
              ["ic_dark_mode_24", "AMOLED Pure Black", "True #000000 surfaces in Dark mode to save OLED battery"],
              ["ic_palette_24", "Color Palette & Style", "Wallpaper colors or 35 presets + 5 Palette Styles + 3 Contrast Levels"]
            ]
          },
          {
            title: "Font Size, Style & Rotation", icon: "ic_cat_font_typography",
            rows: [
              ["ic_text_size_24px", "7 Font Sizes + 14 Built-in Fonts", "75%–130% slider, Liberation Serif default & .ttf/.otf/.zip live import"],
              ["ic_mobile_lock_landscape_24px", "Smart Rotation", "Phone-friendly Portrait default with independent Landscape in PDF Reader"]
            ]
          }
        ]
      },
      {
        id: "docs", label: "Docs", icon: "ic_nav_docs",
        header: "Document Settings & OCR",
        shot: "screenshots/Screenshot13_OCR_Result_EN_HI.png", shotLabel: "OCR Result (EN + HI)",
        altShot: "screenshots/Screenshot25_OCR_Extract_Page_List.png", altLabel: "OCR Page List",
        groups: [
          {
            title: "Document Settings", icon: "ic_cat_document_settings",
            rows: [
              ["ic_icon_pdf_open", "Import / Export / Saving Quality", "Set Normal (2.0×), High (3.5×), Ultra (6.0×), or Ask every time independently"],
              ["ic_resize_24px", "Default Page Size & Shared PDF", "AutoFit (fast reuse), A4, A3, Legal, Letter, plus reader vs editor default"],
              ["ic_layers_24", "Open PDFs in New Window", "Compare PDFs side by side in Recent Apps, or use Drawer Tabs in one window"]
            ]
          },
          {
            title: "OCR & Search", icon: "ic_cat_ocr_search",
            rows: [
              ["ic_ocr_bilingual_24", "OCR Language Engine", "English + Handwriting Boost or Hindi + English (100% offline)"],
              ["ic_search_24", "Auto-OCR New PDFs", "Default background OCR for new scans, imports & merges (existing files untouched)"]
            ]
          }
        ]
      },
      {
        id: "notices", label: "Notices", icon: "ic_nav_notices",
        header: "Welcome Guide, Hints & Warnings",
        shot: null, shotLabel: "Settings → Notices",
        groups: [
          {
            title: "Welcome & Feature Hints", icon: "ic_info_24",
            rows: [
              ["ic_help_24", "Replay 4-Slide Welcome Guide", "Re-open the quick starter guide on next app launch anytime"],
              ["ic_history_24", "21 Dismissible Feature Hints", "Grouped Core & PS Tools tips — manage individually or reset dismissed hints"]
            ]
          },
          {
            title: "Independent Safety Notices", icon: "ic_notifications_24",
            rows: [
              ["ic_draw_signature_24", "Visual Signature Notice", "Explains visual eSign vs cryptographic DSC/Aadhaar eSign in Sign PDF"],
              ["ic_crop_24", "Crop Reset Warning", "Warns before resetting Brush strokes or Resize layout — never disabled by hints toggle"]
            ]
          }
        ]
      },
      {
        id: "security", label: "Security", icon: "ic_nav_security",
        header: "Security, Vault & Trust Center",
        shot: "screenshots/Screenshot16_Settings_Security.png", shotLabel: "Settings → Security",
        groups: [
          {
            title: "Security & Passwords", icon: "ic_nav_security",
            rows: [
              ["ic_cat_passwords_vault", "PDF Password Vault", "Encrypted on-device storage protected by Fingerprint / Device Lock — never synced"],
              ["ic_sig_verified_24", "Trusted Certificates", "Personal offline Trust Center (.cer/.crt/.pem/.der up to 1 MB) alongside 4 CCA India CAs"],
              ["ic_lock_24", "App Lock & Forgot Recovery", "PIN, Pattern, Password, or Biometrics with 2s grace delay & recovery via Screen Lock"]
            ]
          }
        ]
      },
      {
        id: "backup", label: "Backup", icon: "ic_nav_backup",
        header: "Backup, Restore & Optional Drive",
        shot: "screenshots/Screenshot17_Settings_Backup_Drive.png", shotLabel: "Settings → Backup",
        groups: [
          {
            title: "Backup & Restore", icon: "ic_cat_backup_restore",
            rows: [
              ["ic_cloud_24", "Google Drive Backup & Sync", "100% opt-in hidden backup space, 4 quality presets, Wi-Fi only & cloud-only search"],
              ["ic_save", "Full Backup (.psbackup)", "Offline archive of docs, folders, PDFs, custom fonts & optional QR/Settings"],
              ["ic_icon_ps_doc", "Restore & Import .pszip", "Merge or Replace All safely, plus single-document editable .pszip import"]
            ]
          }
        ]
      }
    ];

    const bodyEl = settingsShowcase.querySelector("[data-settings-body]");
    const barTitle = settingsShowcase.querySelector("[data-settings-title]");
    const navEl = settingsShowcase.querySelector("[data-settings-nav]");
    const phoneSlot = settingsShowcase.querySelector("[data-settings-phone]");
    const phoneImg = phoneSlot.querySelector("img");
    const phoneCap = settingsShowcase.querySelector("[data-settings-caption]");
    const altBtn = settingsShowcase.querySelector("[data-settings-alt]");
    let activeTab = "display";
    let showingAlt = false;

    function renderTab() {
      const tab = TABS.find((t) => t.id === activeTab) || TABS[0];
      barTitle.textContent = tab.header;

      bodyEl.innerHTML = tab.groups.map((g) => `
        <div>
          <div class="tool-group-label" style="margin-bottom:6px;">${ico(g.icon, 16)}<span>${g.title}</span></div>
          <div class="m3-settings-card">
            ${g.rows.map(([ic, title, sub], i) => `
              ${i > 0 ? '<div class="m3-settings-divider"></div>' : ""}
              <div class="m3-settings-row">
                <span class="m3-row-icon">${ico(ic, 21)}</span>
                <div class="m3-row-body">
                  <span class="m3-row-title" style="font-size:0.93rem;">${title}</span>
                  <span class="m3-row-sub">${sub}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `).join("");

      navEl.innerHTML = TABS.map((t) => `
        <button type="button" class="snav-btn" role="tab" data-stab="${t.id}" aria-selected="${String(t.id === activeTab)}">
          <span class="snav-pill">${ico(t.icon, 20)}</span>
          <span>${t.label}</span>
        </button>
      `).join("");
      navEl.querySelectorAll("[data-stab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = btn.getAttribute("data-stab");
          showingAlt = false;
          renderTab();
        });
      });

      const useSrc = showingAlt && tab.altShot ? tab.altShot : tab.shot;
      const useCap = showingAlt && tab.altLabel ? tab.altLabel : tab.shotLabel;
      phoneSlot.classList.remove("has-img");
      if (useSrc) {
        phoneImg.alt = `Phone Scanner — ${useCap}`;
        phoneImg.src = useSrc;
        phoneCap.textContent = `${useCap} (${useSrc.split("/").pop()})`;
      } else {
        phoneImg.removeAttribute("src");
        phoneImg.alt = "";
        phoneCap.textContent = `${useCap} (capture pending)`;
      }
      if (altBtn) {
        if (tab.altShot) {
          altBtn.style.display = "inline-flex";
          altBtn.textContent = showingAlt ? `View ${tab.shotLabel}` : `View ${tab.altLabel}`;
        } else {
          altBtn.style.display = "none";
        }
      }
    }

    if (altBtn) {
      altBtn.addEventListener("click", () => { showingAlt = !showingAlt; renderTab(); });
    }
    renderTab();
  }

  /* -------------------- Interactive 8-Stage Safe Editing Flow (index.html & features.html) -------------------- */
  const flowList = document.getElementById("flowStepsList");
  if (flowList) {
    const stages = [
      {
        num: 1, short: "Hidden Original Photo", tag: "Never Overwritten",
        title: "1. Hidden Original Photo",
        desc: "Every camera shot, gallery photo, or imported PDF page is stored as a hidden original copy. Cropping, filters, Brush ink, and Resize never overwrite it.",
        extra: "Benefit: Return to the untouched Original anytime without rescanning."
      },
      {
        num: 2, short: "Crop, 90° Rotate & Dewarp", tag: "Rebuilds Fresh",
        title: "2. Crop, 90° Rotation & Dewarp Layer",
        desc: "Corner positions, 90° rotation, and curved-page Dewarp settings are saved separately. Whenever you adjust corners or toggle Dewarp, the page rebuilds fresh and sharp from the original copy.",
        extra: "Tip: Drag corners with the zoom magnifier for crisp edge alignment."
      },
      {
        num: 3, short: "Filter Layer (6 Presets)", tag: "Zero Quality Loss",
        title: "3. Filter Layer — 6 Native C++17 Presets",
        desc: "Choose Original, AI Color, Soft Color, OCR Crisp, AI B&W, or Grayscale. Filters apply fresh to the clean cropped and dewarped photo, so switching repeatedly never reduces sharpness.",
        extra: "Tip: Use Apply All to update every page in the background while you keep working."
      },
      {
        num: 4, short: "Brush, Eraser & Magic Clean", tag: "Separate Ink Layer",
        title: "4. Brush, Stroke Eraser & Magic Clean Layer",
        desc: "Brush strokes sit on a separate transparent layer above the page, keeping Undo, Redo, and the Stroke Eraser completely clean. Paint over spots or shadows with Magic Clean and tap Apply Magic.",
        extra: "Safety: Erasing ink never damages your scanned page underneath."
      },
      {
        num: 5, short: "Canvas & Layout (Resize)", tag: "Print-Ready Framing",
        title: "5. Canvas & Layout Layer — Resize",
        desc: "Place your scan onto a virtual paper sheet — A4, Legal, Letter, ID Card, Passport, or Custom — with your chosen paper color and exact position saved separately.",
        extra: "Shortcut: Long-press the page to Move/Resize, double-tap to reset zoom."
      },
      {
        num: 6, short: "Floating Text & Custom Fonts", tag: "8 Style Tabs",
        title: "6. Floating Text & Custom Font Layer",
        desc: "Every text box, label, or curved title stays editable on top of all visual layers with imported .ttf/.otf/.zip fonts and 8 style tabs: Format, Stroke, Shadow, Spacing, Curve (-360° to +360°), Background, Border, and Blend.",
        extra: "Benefit: Double-tap any text box later to adjust wording anytime."
      },
      {
        num: 7, short: "On-Device OCR Layer", tag: "Reads Unfiltered Page",
        title: "7. On-Device OCR Layer",
        desc: "OCR reads the clean cropped and dewarped page before filters or brush ink are added. Changing filters or drawing notes never lowers text recognition accuracy or triggers extra re-OCR.",
        extra: "Privacy: Runs offline on your phone — no pages are uploaded for text recognition."
      },
      {
        num: 8, short: "Final Export & Fast Reuse", tag: "Searchable PDF",
        title: "8. Final Export & Fast Reuse",
        desc: "At export time, all layers and searchable OCR text combine into your final PDF. At High quality with AutoFit, already-ready pages are reused quickly with zero quality loss.",
        extra: "Offline by default — Google Drive backup is 100% optional."
      }
    ];

    let activeStage = 0;
    const badge = document.getElementById("flowStepBadge");
    const tag = document.getElementById("flowStepTag");
    const title = document.getElementById("flowStepTitle");
    const desc = document.getElementById("flowStepDesc");
    const extra = document.getElementById("flowStepExtra");

    function renderFlow() {
      flowList.innerHTML = stages.map((s, idx) => `
        <button type="button" class="flow-btn" role="tab" data-stage-idx="${idx}" aria-selected="${String(idx === activeStage)}">
          <span class="flow-num">${s.num}</span>
          <span>${s.short}</span>
        </button>
      `).join("");
      flowList.querySelectorAll("[data-stage-idx]").forEach((btn) => {
        btn.addEventListener("click", () => { activeStage = Number(btn.getAttribute("data-stage-idx")); renderFlow(); });
      });
      const cur = stages[activeStage];
      badge.textContent = `Stage ${cur.num} of 8`;
      tag.textContent = cur.tag;
      title.textContent = cur.title;
      desc.textContent = cur.desc;
      extra.textContent = cur.extra;
    }
    const prev = document.getElementById("flowPrevBtn");
    const next = document.getElementById("flowNextBtn");
    if (prev) prev.addEventListener("click", () => { activeStage = (activeStage - 1 + stages.length) % stages.length; renderFlow(); });
    if (next) next.addEventListener("click", () => { activeStage = (activeStage + 1) % stages.length; renderFlow(); });
    renderFlow();
  }

  /* -------------------- FAQ Accordion (backups-faq.html) -------------------- */
  const faqList = document.getElementById("faqList");
  if (faqList) {
    const faqs = [
      {
        q: "Are my documents and personal files uploaded anywhere?",
        a: "No. Phone Scanner is offline by default — scanning, editing, OCR, compression, visual signing, digital signature verification, and local backups all run on your phone. Google Drive backup and PDF uploads are 100% optional, and nothing leaves your device unless you sign in and turn them on."
      },
      {
        q: "Can Phone Scanner check online if a digital signature certificate was later cancelled?",
        a: "No. Digital signature verification runs completely offline on your phone, so it cannot check online whether a certificate was later cancelled."
      },
      {
        q: "Is Sign PDF the same as a DSC or Aadhaar eSign?",
        a: "No. Sign PDF adds a crisp, transparent visual eSign image (drawn or scanned from paper) while keeping original PDF text and links intact. It is not a certificate-based digital signature like DSC or Aadhaar eSign. To verify an already digitally signed PDF offline, open it in PDF Reader."
      },
      {
        q: "What happens to my App Lock and saved PDF passwords if I uninstall or clear app data?",
        a: "Your App Lock details and saved PDF passwords stay encrypted strictly on your device and are never uploaded or included in backups. Uninstalling the app or clearing app data permanently deletes them."
      },
      {
        q: "What if I forget my App Lock PIN, Pattern, or Password?",
        a: "Tap \"Forgot?\" on the lock screen (or in Settings) to verify with your Fingerprint or Device Screen Lock, then set a new lock or turn App Lock off. If biometrics are removed in Android Settings, your custom PIN, Pattern, or Password still unlocks the app."
      },
      {
        q: "How are digitally signed PDFs larger than 100 MB displayed?",
        a: "For signed PDFs up to 100 MB, Phone Scanner clears away the yellow \"?\" / \"Not Verified\" stamp so the verified green tick or red mark shows crisply. Larger files over 100 MB show a compact badge in the corner instead."
      },
      {
        q: "Does Split & Merge support typing comma-separated ranges like 1-3, 5, 8-10?",
        a: "In Split & Merge PDF, you pick pages using checkboxes (with Select All / Deselect All) or split a PDF into parts using From–To rows (Add Split Part). Comma-separated ranges are supported inside Add Watermark and Header & Footer."
      },
      {
        q: "Can I use my own custom fonts for the app interface and text overlays?",
        a: "Yes! Phone Scanner ships with Liberation Serif as default plus 13 more built-in fonts (14 total). You can also open or share any .ttf, .otf, or .zip font pack from your file manager to preview it live and import it into My Fonts."
      },
      {
        q: "How do permissions and ads work in Phone Scanner?",
        a: "Full disclosures on app permissions, optional Google Drive OAuth scopes (including the Google API Services User Data Policy Limited Use statement), and Google AdMob advertising are listed clearly inside our Privacy Policy and inside the app's About screen."
      },
      {
        q: "Which devices are supported?",
        a: "Phone Scanner is built natively for Android 10+ (API 29+, arm64-v8a) phones, tablets, and book-style foldables. It is an Android-only app."
      }
    ];
    faqList.innerHTML = faqs.map((item, idx) => `
      <div class="faq-item m3-card" data-open="${idx === 0 ? "true" : "false"}">
        <button type="button" class="faq-q" aria-expanded="${idx === 0 ? "true" : "false"}">
          <span>${item.q}</span>
          <svg class="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="faq-content"><div class="faq-inner"><p>${item.a}</p></div></div>
      </div>
    `).join("");
    faqList.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const wrap = btn.closest(".faq-item");
        const open = wrap.getAttribute("data-open") === "true";
        wrap.setAttribute("data-open", String(!open));
        btn.setAttribute("aria-expanded", String(!open));
      });
    });
  }

  /* -------------------- Legal Pages Sticky TOC Scroll-Spy (privacy-policy.html & terms.html) -------------------- */
  const tocRail = document.getElementById("legalTocRail");
  if (tocRail) {
    const links = Array.from(tocRail.querySelectorAll("a[href^='#']"));
    const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if (sections.length && "IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${entry.target.id}`));
          }
        });
      }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
      sections.forEach((sec) => obs.observe(sec));
    }
  }
})();
