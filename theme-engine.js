/* ==========================================================================
   Phone Scanner — Authentic Material You 3 Theme & Typography Engine
   Ports ThemeConfig.kt (35 preset colors + System wallpaper, 5 Palette Styles,
   3 Contrast Levels, Theme Mode + AMOLED Pure Black) and AppFontConfig.kt
   (Follow System + 7 Font Size steps + 14 Bundled Built-In Fonts).
   Runs synchronously in <head> for zero theme/font flash across all pages.
   ========================================================================== */
(function () {
  const STORAGE_KEY = "ps_site_m3_prefs_v2";
  const SYSTEM_SEED_HEX = "#7B5243"; // Curated warm Material You wallpaper sample (matches app preview)

  const THEME_MOODS = [
    { id: "default", label: "App Default", swatch: "#7B5243", patch: { themeFollowSystem: false, themeMode: "dark", amoled: false, colorFollowSystem: true, paletteStyle: "TONAL_SPOT", contrastLevel: "STANDARD", fontStyleFollowSystem: false, fontId: "liberation-serif", fontSizeFollowSystem: true } },
    { id: "pixel-light", label: "Pixel Blue Light", swatch: "#0061A4", patch: { themeFollowSystem: false, themeMode: "light", amoled: false, colorFollowSystem: false, colorId: "pixel-blue", paletteStyle: "TONAL_SPOT", contrastLevel: "STANDARD" } },
    { id: "emerald-dark", label: "Emerald Dark", swatch: "#006D42", patch: { themeFollowSystem: false, themeMode: "dark", amoled: false, colorFollowSystem: false, colorId: "emerald", paletteStyle: "TONAL_SPOT", contrastLevel: "STANDARD" } },
    { id: "amoled-mono", label: "AMOLED Mono", swatch: "#111111", patch: { themeFollowSystem: false, themeMode: "dark", amoled: true, colorFollowSystem: false, colorId: "monochrome", paletteStyle: "MONOCHROME", contrastLevel: "HIGH" } },
    { id: "royal-vibrant", label: "Royal Vibrant", swatch: "#6750A4", patch: { themeFollowSystem: false, themeMode: "dark", amoled: false, colorFollowSystem: false, colorId: "royal-purple", paletteStyle: "VIBRANT", contrastLevel: "STANDARD" } },
    { id: "crimson-crisp", label: "Crimson High Contrast", swatch: "#C00100", patch: { themeFollowSystem: false, themeMode: "light", amoled: false, colorFollowSystem: false, colorId: "crimson", paletteStyle: "FIDELITY", contrastLevel: "HIGH" } }
  ];

  const PRESET_COLORS = [
    { id: "system", name: "System", hex: SYSTEM_SEED_HEX, isSystemSnapshot: true },
    { id: "jasper-red", name: "Jasper Red", hex: "#B3261E" },
    { id: "crimson", name: "Crimson", hex: "#C00100" },
    { id: "brick", name: "Brick", hex: "#8C1D18" },
    { id: "wine", name: "Wine", hex: "#760B25" },
    { id: "pumpkin", name: "Pumpkin", hex: "#E04F00" },
    { id: "terracotta", name: "Terracotta", hex: "#9C4234" },
    { id: "chocolate", name: "Chocolate", hex: "#5D4037" },
    { id: "sepia", name: "Sepia", hex: "#795548" },
    { id: "antique-gold", name: "Antique Gold", hex: "#825500" },
    { id: "gold", name: "Gold", hex: "#AF861D" },
    { id: "citron", name: "Citron", hex: "#725C00" },
    { id: "avocado", name: "Avocado", hex: "#558B2F" },
    { id: "olive", name: "Olive", hex: "#5F6300" },
    { id: "moss-green", name: "Moss Green", hex: "#386A20" },
    { id: "forest", name: "Forest", hex: "#1B5E20" },
    { id: "emerald", name: "Emerald", hex: "#006D42" },
    { id: "sage", name: "Sage", hex: "#4F6652" },
    { id: "verdigris", name: "Verdigris", hex: "#006A60" },
    { id: "turquoise", name: "Turquoise", hex: "#00796B" },
    { id: "ocean", name: "Ocean", hex: "#006876" },
    { id: "cerulean", name: "Cerulean", hex: "#006590" },
    { id: "pixel-blue", name: "Pixel Blue", hex: "#0061A4" },
    { id: "denim", name: "Denim", hex: "#3F5F90" },
    { id: "navy", name: "Navy", hex: "#0D47A1" },
    { id: "indigo", name: "Indigo", hex: "#3949AB" },
    { id: "violet", name: "Violet", hex: "#512DA8" },
    { id: "royal-purple", name: "Royal Purple", hex: "#6750A4" },
    { id: "amethyst", name: "Amethyst", hex: "#7E57C2" },
    { id: "lavender", name: "Lavender", hex: "#9575CD" },
    { id: "mauve", name: "Mauve", hex: "#7D5260" },
    { id: "magenta", name: "Magenta", hex: "#C2185B" },
    { id: "fuchsia", name: "Fuchsia", hex: "#D81B60" },
    { id: "raspberry", name: "Raspberry", hex: "#984061" },
    { id: "slate", name: "Slate", hex: "#546E7A" },
    { id: "monochrome", name: "Monochrome", hex: "#767676", isMono: true }
  ];

  const PALETTE_STYLES = [
    { id: "TONAL_SPOT", label: "Tonal Spot", description: "Balanced Material You default palette" },
    { id: "VIBRANT", label: "Vibrant", description: "High-saturation primary & punchy accents" },
    { id: "EXPRESSIVE", label: "Expressive", description: "Playful, contrasting secondary & tertiary hues" },
    { id: "FIDELITY", label: "Fidelity", description: "Stays closely faithful to your chosen color" },
    { id: "MONOCHROME", label: "Monochrome", description: "Clean, distraction-free grayscale surfaces" }
  ];

  const CONTRAST_LEVELS = [
    { id: "STANDARD", label: "Standard", description: "Default Material 3 contrast", value: 0.0 },
    { id: "MEDIUM", label: "Medium", description: "Crisper text, icons & card outlines", value: 0.5 },
    { id: "HIGH", label: "High", description: "Maximum legibility and contrast", value: 1.0 }
  ];

  const FONT_STEPS = [
    { label: "Smallest (75%)", short: "75%", scale: 0.75 },
    { label: "Small (85%)", short: "85%", scale: 0.85 },
    { label: "Compact (92%)", short: "92%", scale: 0.92 },
    { label: "Default (100%)", short: "100%", scale: 1.0 },
    { label: "Medium Large (110%)", short: "110%", scale: 1.1 },
    { label: "Large (120%)", short: "120%", scale: 1.2 },
    { label: "Largest (130%)", short: "130%", scale: 1.3 }
  ];

  const FONTS = [
    { id: "system", name: "System Default (Sans)", family: 'system-ui, -apple-system, "Roboto", "Segoe UI", sans-serif', file: null, group: "System", note: "Matches your device system typeface" },
    { id: "liberation-serif", name: "Liberation Serif", family: "PS_LiberationSerif", file: "LiberationSerif-Regular.ttf", fallback: 'Georgia, serif', group: "Built-in (App Default)", note: "Phone Scanner's clean default font" },
    { id: "caladea", name: "Caladea", family: "PS_Caladea", file: "Caladea-Regular.ttf", fallback: 'Georgia, serif', group: "Built-in", note: "Warm editorial serif" },
    { id: "carlito", name: "Carlito", family: "PS_Carlito", file: "Carlito-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Clean office sans-serif" },
    { id: "fira-sans", name: "Fira Sans", family: "PS_FiraSans", file: "FiraSans-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Crisp humanist sans-serif" },
    { id: "gelasio", name: "Gelasio", family: "PS_Gelasio", file: "Gelasio[wght].ttf", fallback: 'Georgia, serif', group: "Built-in", note: "Balanced variable serif" },
    { id: "liberation-mono", name: "Liberation Mono", family: "PS_LiberationMono", file: "LiberationMono-Regular.ttf", fallback: 'ui-monospace, monospace', group: "Built-in", note: "Readable monospace" },
    { id: "liberation-sans", name: "Liberation Sans", family: "PS_LiberationSans", file: "LiberationSans-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Neutral document sans-serif" },
    { id: "liberation-sans-narrow", name: "Liberation Sans Narrow", family: "PS_LiberationSansNarrow", file: "LiberationSansNarrow-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Compact condensed sans" },
    { id: "noto-sans", name: "Noto Sans", family: "PS_NotoSans", file: "NotoSans-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Standard clean Google sans" },
    { id: "noto-sans-devanagari", name: "Noto Sans Devanagari", family: "PS_NotoSansDevanagari", file: "NotoSansDevanagari-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Built for crisp Hindi (हिन्दी) & English" },
    { id: "noto-sans-mono", name: "Noto Sans Mono", family: "PS_NotoSansMono", file: "NotoSansMono-Regular.ttf", fallback: 'ui-monospace, monospace', group: "Built-in", note: "Clean fixed-width font" },
    { id: "noto-serif", name: "Noto Serif", family: "PS_NotoSerif", file: "NotoSerif-Regular.ttf", fallback: 'Georgia, serif', group: "Built-in", note: "Classic high-clarity serif" },
    { id: "poppins", name: "Poppins", family: "PS_Poppins", file: "Poppins-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Modern geometric sans-serif" },
    { id: "ubuntu", name: "Ubuntu", family: "PS_Ubuntu", file: "Ubuntu-Regular.ttf", fallback: 'system-ui, sans-serif', group: "Built-in", note: "Friendly rounded humanist sans" }
  ];

  // Defaults match actual fresh install of Phone Scanner (Follow System theme/palette/size, Liberation Serif default font)
  const DEFAULTS = {
    themeFollowSystem: true,
    themeMode: "dark",          // used when themeFollowSystem === false ("light" | "dark")
    amoled: false,
    colorFollowSystem: true,    // Follow System wallpaper preview
    colorId: "pixel-blue",      // selected swatch when colorFollowSystem === false ("system" or any preset id)
    paletteStyle: "TONAL_SPOT",
    contrastLevel: "STANDARD",
    fontSizeFollowSystem: true,
    fontSizeStep: 3,            // 0..6 (3 = 100%)
    fontStyleFollowSystem: false,
    fontId: "liberation-serif"  // App ships with Liberation Serif active by default
  };

  /* -------------------- CIE Lab / LCH <-> sRGB (Tone == L*) -------------------- */
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function srgbToLin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function linToSrgb(c) {
    c = clamp(c, 0, 1);
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    return Math.round(clamp(v * 255, 0, 255));
  }
  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const toH = (x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0");
    return ("#" + toH(r) + toH(g) + toH(b)).toUpperCase();
  }
  function rgbToLab(r, g, b) {
    const lr = srgbToLin(r), lg = srgbToLin(g), lb = srgbToLin(b);
    const X = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047;
    const Y = (0.2126729 * lr + 0.7151522 * lg + 0.0721750 * lb) / 1.00000;
    const Z = (0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb) / 1.08883;
    const f = (t) => t > 0.008856 ? Math.cbrt(t) : (7.787 * t + 16 / 116);
    const fx = f(X), fy = f(Y), fz = f(Z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }
  function labToLinearRgb(L, a, b) {
    const fy = (L + 16) / 116;
    const fx = fy + a / 500;
    const fz = fy - b / 200;
    const inv = (t) => { const t3 = t * t * t; return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787; };
    const X = 0.95047 * inv(fx);
    const Y = 1.00000 * inv(fy);
    const Z = 1.08883 * inv(fz);
    return [
       3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z,
      -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z,
       0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z
    ];
  }
  function hexToLch(hex) {
    const [r, g, b] = hexToRgb(hex);
    const [L, a, bb] = rgbToLab(r, g, b);
    const C = Math.hypot(a, bb);
    let H = Math.atan2(bb, a) * (180 / Math.PI);
    if (H < 0) H += 360;
    return { l: L, c: C, h: H };
  }
  function toneHex(hue, chroma, tone) {
    const L = clamp(tone, 0, 100);
    if (L <= 0) return "#000000";
    if (L >= 100) return "#FFFFFF";
    const rad = hue * (Math.PI / 180);
    const cosH = Math.cos(rad), sinH = Math.sin(rad);
    const inGamut = (c) => {
      const rgb = labToLinearRgb(L, c * cosH, c * sinH);
      return rgb[0] >= -0.0005 && rgb[0] <= 1.0005 && rgb[1] >= -0.0005 && rgb[1] <= 1.0005 && rgb[2] >= -0.0005 && rgb[2] <= 1.0005;
    };
    let useC = Math.max(0, chroma);
    if (!inGamut(useC)) {
      let lo = 0, hi = useC;
      for (let i = 0; i < 16; i++) {
        const mid = (lo + hi) * 0.5;
        if (inGamut(mid)) lo = mid; else hi = mid;
      }
      useC = lo;
    }
    const rgb = labToLinearRgb(L, useC * cosH, useC * sinH);
    return rgbToHex(linToSrgb(rgb[0]), linToSrgb(rgb[1]), linToSrgb(rgb[2]));
  }
  function wrapHue(h) { return ((h % 360) + 360) % 360; }

  // Build Material 3 tonal palette config matching SchemeTonalSpot / Vibrant / Expressive / Fidelity / Monochrome
  function buildSchemeTokens(seedHex, isDark, isAmoled, styleId, contrastId) {
    const seed = hexToLch(seedHex);
    const isMonoSeed = seedHex.toUpperCase() === "#767676";
    const effStyle = isMonoSeed ? "MONOCHROME" : styleId;
    const contrast = contrastId === "HIGH" ? 1.0 : (contrastId === "MEDIUM" ? 0.5 : 0.0);

    let pH = seed.h, pC = 36;
    let sH = seed.h, sC = 16;
    let tH = wrapHue(seed.h + 60), tC = 24;
    let nH = seed.h, nC = 5;
    let nvH = seed.h, nvC = 8;

    if (effStyle === "TONAL_SPOT") {
      pC = Math.min(36, Math.max(28, seed.c));
      sC = 16; tC = 24; nC = 5; nvC = 8;
    } else if (effStyle === "VIBRANT") {
      pC = Math.max(68, seed.c);
      sH = wrapHue(seed.h + 18); sC = 24;
      tH = wrapHue(seed.h + 36); tC = 32;
      nC = 9; nvC = 12;
    } else if (effStyle === "EXPRESSIVE") {
      pH = wrapHue(seed.h + 240); pC = 40;
      sH = wrapHue(seed.h + 45); sC = 24;
      tH = wrapHue(seed.h + 120); tC = 32;
      nH = wrapHue(seed.h + 15); nC = 8;
      nvH = wrapHue(seed.h + 15); nvC = 12;
    } else if (effStyle === "FIDELITY") {
      pC = seed.c;
      sC = Math.max(seed.c - 32, seed.c * 0.5);
      tH = wrapHue(seed.h + 40); tC = Math.max(20, seed.c * 0.7);
      nC = clamp(seed.c / 8, 2, 10);
      nvC = clamp(seed.c / 4, 4, 14);
    } else if (effStyle === "MONOCHROME") {
      pC = 0; sC = 0; tC = 0; nC = 0; nvC = 0;
    }

    const pick = (std, med, high) => contrast >= 1.0 ? high : (contrast >= 0.5 ? med : std);
    const isMono = effStyle === "MONOCHROME";

    const tokens = isDark ? {
      "--md-sys-color-primary": isMono ? toneHex(pH, 0, pick(90, 96, 100)) : toneHex(pH, pC, pick(80, 90, 95)),
      "--md-sys-color-on-primary": isMono ? toneHex(pH, 0, pick(10, 0, 0)) : toneHex(pH, pC, pick(20, 10, 0)),
      "--md-sys-color-primary-container": isMono ? toneHex(pH, 0, pick(30, 42, 65)) : toneHex(pH, pC, pick(30, 45, 70)),
      "--md-sys-color-on-primary-container": isMono ? toneHex(pH, 0, pick(90, 98, 100)) : toneHex(pH, pC, pick(90, 10, 0)),
      "--md-sys-color-secondary": toneHex(sH, sC, pick(80, 90, 95)),
      "--md-sys-color-on-secondary": toneHex(sH, sC, pick(20, 10, 0)),
      "--md-sys-color-secondary-container": toneHex(sH, sC, pick(30, 42, 68)),
      "--md-sys-color-on-secondary-container": contrast >= 0.5 ? toneHex(sH, sC, 10) : toneHex(sH, sC, 90),
      "--md-sys-color-tertiary": toneHex(tH, tC, pick(80, 90, 95)),
      "--md-sys-color-on-tertiary": toneHex(tH, tC, pick(20, 10, 0)),
      "--md-sys-color-tertiary-container": toneHex(tH, tC, pick(30, 42, 68)),
      "--md-sys-color-on-tertiary-container": contrast >= 0.5 ? toneHex(tH, tC, 10) : toneHex(tH, tC, 90),
      "--md-sys-color-error": toneHex(25, 84, pick(80, 90, 95)),
      "--md-sys-color-on-error": toneHex(25, 84, pick(20, 10, 0)),
      "--md-sys-color-error-container": toneHex(25, 84, pick(30, 40, 62)),
      "--md-sys-color-on-error-container": contrast >= 0.5 ? toneHex(25, 84, 5) : toneHex(25, 84, 90),
      "--md-sys-color-background": toneHex(nH, nC, 6),
      "--md-sys-color-on-background": toneHex(nH, nC, pick(90, 95, 100)),
      "--md-sys-color-surface": toneHex(nH, nC, 6),
      "--md-sys-color-surface-dim": toneHex(nH, nC, 6),
      "--md-sys-color-surface-bright": toneHex(nH, nC, pick(24, 28, 32)),
      "--md-sys-color-surface-container-lowest": toneHex(nH, nC, 4),
      "--md-sys-color-surface-container-low": toneHex(nH, nC, 10),
      "--md-sys-color-surface-container": toneHex(nH, nC, 12),
      "--md-sys-color-surface-container-high": toneHex(nH, nC, 17),
      "--md-sys-color-surface-container-highest": toneHex(nH, nC, 22),
      "--md-sys-color-surface-variant": toneHex(nvH, nvC, 30),
      "--md-sys-color-on-surface": toneHex(nH, nC, pick(90, 95, 100)),
      "--md-sys-color-on-surface-variant": toneHex(nvH, nvC, pick(80, 88, 95)),
      "--md-sys-color-outline": toneHex(nvH, nvC, pick(60, 74, 88)),
      "--md-sys-color-outline-variant": toneHex(nvH, nvC, pick(30, 48, 68)),
      "--md-sys-color-inverse-surface": toneHex(nH, nC, 90),
      "--md-sys-color-inverse-on-surface": toneHex(nH, nC, 20),
      "--md-sys-color-scrim": "rgba(0, 0, 0, 0.58)"
    } : {
      "--md-sys-color-primary": isMono ? toneHex(pH, 0, pick(10, 5, 0)) : toneHex(pH, pC, pick(40, 30, 20)),
      "--md-sys-color-on-primary": "#FFFFFF",
      "--md-sys-color-primary-container": isMono ? toneHex(pH, 0, pick(90, 78, 52)) : toneHex(pH, pC, pick(90, 78, 55)),
      "--md-sys-color-on-primary-container": isMono ? toneHex(pH, 0, pick(10, 100, 100)) : (contrast >= 1.0 ? "#FFFFFF" : toneHex(pH, pC, 10)),
      "--md-sys-color-secondary": toneHex(sH, sC, pick(40, 30, 20)),
      "--md-sys-color-on-secondary": "#FFFFFF",
      "--md-sys-color-secondary-container": toneHex(sH, sC, pick(90, 78, 58)),
      "--md-sys-color-on-secondary-container": contrast >= 1.0 ? "#FFFFFF" : toneHex(sH, sC, 10),
      "--md-sys-color-tertiary": toneHex(tH, tC, pick(40, 30, 20)),
      "--md-sys-color-on-tertiary": "#FFFFFF",
      "--md-sys-color-tertiary-container": toneHex(tH, tC, pick(90, 78, 58)),
      "--md-sys-color-on-tertiary-container": contrast >= 1.0 ? "#FFFFFF" : toneHex(tH, tC, 10),
      "--md-sys-color-error": toneHex(25, 84, pick(40, 30, 20)),
      "--md-sys-color-on-error": "#FFFFFF",
      "--md-sys-color-error-container": toneHex(25, 84, pick(90, 78, 55)),
      "--md-sys-color-on-error-container": contrast >= 1.0 ? "#FFFFFF" : toneHex(25, 84, 10),
      "--md-sys-color-background": toneHex(nH, nC, 98),
      "--md-sys-color-on-background": toneHex(nH, nC, pick(10, 4, 0)),
      "--md-sys-color-surface": toneHex(nH, nC, 98),
      "--md-sys-color-surface-dim": toneHex(nH, nC, 87),
      "--md-sys-color-surface-bright": toneHex(nH, nC, 98),
      "--md-sys-color-surface-container-lowest": "#FFFFFF",
      "--md-sys-color-surface-container-low": toneHex(nH, nC, 96),
      "--md-sys-color-surface-container": toneHex(nH, nC, 94),
      "--md-sys-color-surface-container-high": toneHex(nH, nC, 92),
      "--md-sys-color-surface-container-highest": toneHex(nH, nC, 90),
      "--md-sys-color-surface-variant": toneHex(nvH, nvC, 90),
      "--md-sys-color-on-surface": toneHex(nH, nC, pick(10, 4, 0)),
      "--md-sys-color-on-surface-variant": toneHex(nvH, nvC, pick(30, 18, 8)),
      "--md-sys-color-outline": toneHex(nvH, nvC, pick(50, 34, 16)),
      "--md-sys-color-outline-variant": toneHex(nvH, nvC, pick(80, 62, 42)),
      "--md-sys-color-inverse-surface": toneHex(nH, nC, 20),
      "--md-sys-color-inverse-on-surface": toneHex(nH, nC, 95),
      "--md-sys-color-scrim": "rgba(0, 0, 0, 0.36)"
    };

    // Exact app values from ThemeOverlay.PhoneScanner.AmoledDark (themes.xml)
    if (isDark && isAmoled) {
      tokens["--md-sys-color-background"] = "#000000";
      tokens["--md-sys-color-surface"] = "#000000";
      tokens["--md-sys-color-surface-dim"] = "#000000";
      tokens["--md-sys-color-surface-bright"] = "#1E1E1E";
      tokens["--md-sys-color-surface-container-lowest"] = "#000000";
      tokens["--md-sys-color-surface-container-low"] = "#0A0A0A";
      tokens["--md-sys-color-surface-container"] = "#121212";
      tokens["--md-sys-color-surface-container-high"] = "#1B1B1B";
      tokens["--md-sys-color-surface-container-highest"] = "#242424";
      tokens["--md-sys-color-surface-variant"] = "#1A1A1A";
      tokens["--md-sys-color-outline-variant"] = contrast >= 1.0 ? "#666666" : (contrast >= 0.5 ? "#484848" : "#2C2C2C");
    }

    // Semantic verification status tokens (calibrated for Light / Dark / AMOLED)
    if (isDark) {
      tokens["--status-ok"] = "#78DC9B";
      tokens["--status-ok-bg"] = isAmoled ? "#0B1F13" : "rgba(46, 160, 91, 0.16)";
      tokens["--status-ok-border"] = "rgba(120, 220, 155, 0.36)";
      tokens["--status-warn"] = "#F6C868";
      tokens["--status-warn-bg"] = isAmoled ? "#211907" : "rgba(217, 146, 20, 0.16)";
      tokens["--status-warn-border"] = "rgba(246, 200, 104, 0.36)";
      tokens["--status-err"] = "#FFB4AB";
      tokens["--status-err-bg"] = isAmoled ? "#250D0D" : "rgba(220, 72, 72, 0.16)";
      tokens["--status-err-border"] = "rgba(255, 180, 171, 0.36)";
    } else {
      tokens["--status-ok"] = "#146C2E";
      tokens["--status-ok-bg"] = "#E6F4EA";
      tokens["--status-ok-border"] = "#A8DAB5";
      tokens["--status-warn"] = "#7A4F01";
      tokens["--status-warn-bg"] = "#FEF3D6";
      tokens["--status-warn-border"] = "#F0CE82";
      tokens["--status-err"] = "#B3261E";
      tokens["--status-err-bg"] = "#FCE8E6";
      tokens["--status-err-border"] = "#F2B8B5";
    }

    // For contrast-safe active focus and translucent header bar
    tokens["--ps-top-bar-bg"] = isDark
      ? (isAmoled ? "rgba(0, 0, 0, 0.88)" : `color-mix(in srgb, ${tokens["--md-sys-color-surface-container"]} 88%, transparent)`)
      : `color-mix(in srgb, ${tokens["--md-sys-color-surface-container-low"]} 88%, transparent)`;
    tokens["--ps-primary-hover"] = toneHex(pH, pC, isDark ? 88 : 32);

    return tokens;
  }

  /* -------------------- Font Lazy-Loading -------------------- */
  const loadedFonts = new Set();
  function ensureFontLoaded(fontObj) {
    if (!fontObj || !fontObj.file || loadedFonts.has(fontObj.id)) return Promise.resolve();
    loadedFonts.add(fontObj.id);
    if (typeof FontFace !== "undefined" && document.fonts) {
      try {
        const ff = new FontFace(fontObj.family, `url("assets/fonts/${fontObj.file}")`);
        return ff.load().then((loaded) => {
          document.fonts.add(loaded);
        }).catch(() => {
          loadedFonts.delete(fontObj.id);
        });
      } catch (e) {
        return Promise.resolve();
      }
    }
    return Promise.resolve();
  }

  /* -------------------- State Load / Save / Apply -------------------- */
  const listeners = new Set();
  const mqlDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return sanitizePrefs(Object.assign({}, DEFAULTS, parsed));
      }
      // Migrate from old v1 keys seamlessly if present
      const oldTheme = localStorage.getItem("ps_site_theme");
      const oldAccent = localStorage.getItem("ps_site_accent");
      if (oldTheme || oldAccent) {
        const migrated = Object.assign({}, DEFAULTS);
        if (oldTheme === "light") { migrated.themeFollowSystem = false; migrated.themeMode = "light"; }
        else if (oldTheme === "dark") { migrated.themeFollowSystem = false; migrated.themeMode = "dark"; }
        else if (oldTheme === "amoled") { migrated.themeFollowSystem = false; migrated.themeMode = "dark"; migrated.amoled = true; }
        const oldMap = { blue: "pixel-blue", crimson: "crimson", teal: "verdigris", forest: "forest", monochrome: "monochrome" };
        if (oldAccent && oldMap[oldAccent]) {
          migrated.colorFollowSystem = false;
          migrated.colorId = oldMap[oldAccent];
        }
        return migrated;
      }
    } catch (e) {}
    return Object.assign({}, DEFAULTS);
  }

  function sanitizePrefs(p) {
    p.themeFollowSystem = Boolean(p.themeFollowSystem);
    p.themeMode = p.themeMode === "light" ? "light" : "dark";
    p.amoled = Boolean(p.amoled);
    p.colorFollowSystem = Boolean(p.colorFollowSystem);
    if (!PRESET_COLORS.some((c) => c.id === p.colorId)) p.colorId = "pixel-blue";
    if (!PALETTE_STYLES.some((s) => s.id === p.paletteStyle)) p.paletteStyle = "TONAL_SPOT";
    if (!CONTRAST_LEVELS.some((c) => c.id === p.contrastLevel)) p.contrastLevel = "STANDARD";
    p.fontSizeFollowSystem = Boolean(p.fontSizeFollowSystem);
    p.fontSizeStep = clamp(Number.isFinite(Number(p.fontSizeStep)) ? Math.round(Number(p.fontSizeStep)) : 3, 0, 6);
    p.fontStyleFollowSystem = Boolean(p.fontStyleFollowSystem);
    if (!FONTS.some((f) => f.id === p.fontId && f.id !== "system")) p.fontId = "liberation-serif";
    return p;
  }

  function savePrefs(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  let prefs = loadPrefs();

  function getEffectiveIsDark(p) {
    if (p.themeFollowSystem) return Boolean(mqlDark && mqlDark.matches);
    return p.themeMode === "dark";
  }

  function getEffectiveColor(p) {
    if (p.colorFollowSystem) return PRESET_COLORS[0];
    return PRESET_COLORS.find((c) => c.id === p.colorId) || PRESET_COLORS[22]; // Pixel Blue
  }

  function getEffectiveStyle(p) {
    if (p.colorFollowSystem) return PALETTE_STYLES[0]; // Tonal Spot while Follow System
    const col = getEffectiveColor(p);
    if (col.isMono) return PALETTE_STYLES[4]; // Monochrome
    return PALETTE_STYLES.find((s) => s.id === p.paletteStyle) || PALETTE_STYLES[0];
  }

  function getEffectiveContrast(p) {
    return CONTRAST_LEVELS.find((c) => c.id === p.contrastLevel) || CONTRAST_LEVELS[0];
  }

  function getEffectiveFont(p) {
    if (p.fontStyleFollowSystem) return FONTS[0];
    return FONTS.find((f) => f.id === p.fontId) || FONTS[1];
  }

  function getEffectiveScale(p) {
    if (p.fontSizeFollowSystem) return FONT_STEPS[3]; // System (100%)
    return FONT_STEPS[p.fontSizeStep] || FONT_STEPS[3];
  }

  function applyPrefs() {
    const root = document.documentElement;
    const isDark = getEffectiveIsDark(prefs);
    const col = getEffectiveColor(prefs);
    const style = getEffectiveStyle(prefs);
    const contrast = getEffectiveContrast(prefs);
    const font = getEffectiveFont(prefs);
    const scaleObj = getEffectiveScale(prefs);

    const tokens = buildSchemeTokens(col.hex, isDark, prefs.amoled, style.id, contrast.id);
    for (const [k, v] of Object.entries(tokens)) {
      root.style.setProperty(k, v);
    }

    root.setAttribute("data-theme", isDark ? (prefs.amoled ? "amoled" : "dark") : "light");
    root.setAttribute("data-contrast", contrast.id.toLowerCase());
    root.setAttribute("data-palette-style", style.id.toLowerCase());
    root.setAttribute("data-color-id", col.id);
    root.style.colorScheme = isDark ? "dark" : "light";

    // Typography scale & family (applies across every page — including Privacy Policy & Terms!)
    const fontCss = font.file ? `"${font.family}", ${font.fallback}` : font.family;
    root.style.setProperty("--font-main", fontCss);
    root.style.setProperty("--font-scale", String(scaleObj.scale));
    root.style.fontSize = `${16 * scaleObj.scale}px`;

    if (font.file) ensureFontLoaded(font);

    // Update theme-color meta tag for Android Chrome status bar tint
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta && document.head) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    if (meta) meta.content = tokens["--md-sys-color-surface"];

    listeners.forEach((fn) => {
      try { fn(getSnapshot()); } catch (e) {}
    });
  }

  function getSnapshot() {
    const isDark = getEffectiveIsDark(prefs);
    const col = getEffectiveColor(prefs);
    const style = getEffectiveStyle(prefs);
    const contrast = getEffectiveContrast(prefs);
    const font = getEffectiveFont(prefs);
    const scaleObj = getEffectiveScale(prefs);
    return {
      prefs: Object.assign({}, prefs),
      isDark,
      color: col,
      style,
      contrast,
      font,
      scale: scaleObj
    };
  }

  function getStatusLabel() {
    const s = getSnapshot();
    const modeLabel = s.prefs.themeFollowSystem
      ? `System (${s.isDark ? (s.prefs.amoled ? "AMOLED" : "Dark") : "Light"})`
      : (s.isDark ? (s.prefs.amoled ? "AMOLED" : "Dark") : "Light");
    const colLabel = s.prefs.colorFollowSystem ? "Wallpaper" : s.color.name;
    const sizeLabel = s.prefs.fontSizeFollowSystem ? "100%" : s.scale.short;
    return `${modeLabel} · ${colLabel} · ${s.contrast.label} · ${s.font.name} ${sizeLabel}`;
  }

  function update(patch) {
    prefs = sanitizePrefs(Object.assign({}, prefs, patch));
    savePrefs(prefs);
    applyPrefs();
  }

  function cycleTheme() {
    // Quick header button cycle: Light -> Dark -> AMOLED -> Light
    if (!getEffectiveIsDark(prefs)) {
      update({ themeFollowSystem: false, themeMode: "dark", amoled: false });
    } else if (!prefs.amoled) {
      update({ themeFollowSystem: false, themeMode: "dark", amoled: true });
    } else {
      update({ themeFollowSystem: false, themeMode: "light", amoled: false });
    }
  }

  function reset() {
    prefs = Object.assign({}, DEFAULTS);
    savePrefs(prefs);
    applyPrefs();
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  // Apply immediately BEFORE first paint
  applyPrefs();

  // React to OS light/dark changes when Follow System is active
  if (mqlDark) {
    const handleMql = () => { if (prefs.themeFollowSystem) applyPrefs(); };
    if (mqlDark.addEventListener) mqlDark.addEventListener("change", handleMql);
    else if (mqlDark.addListener) mqlDark.addListener(handleMql);
  }

  // React to changes made in another tab (e.g., index.html <-> privacy-policy.html)
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      prefs = loadPrefs();
      applyPrefs();
    }
  });

  window.PSTheme = {
    PRESET_COLORS,
    THEME_MOODS,
    PALETTE_STYLES,
    CONTRAST_LEVELS,
    FONT_STEPS,
    FONTS,
    DEFAULTS,
    get: getSnapshot,
    getStatusLabel,
    update,
    cycleTheme,
    reset,
    onChange,
    loadFont: ensureFontLoaded,
    buildSchemeTokens
  };
})();
