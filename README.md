# Phone Scanner — Official Website v3 (Clean Site + 5-Activity Live Dummy App)

Built cleanly in `copy_review/website_v3/` leaving both `copy_review/website/` and `copy_review/website_v2/` completely untouched.

## What Makes v3 the Sweet Spot
- **100% Authentic Real App Screenshots Everywhere**: Hero, Tools, Features, and Gallery display all 26 content-named real app PNGs (`Screenshot01`–`Screenshot18` core flow + `Screenshot19`–`Screenshot26` bonus captures) with a crisp **Full-Screen Gallery Lightbox** (`←` / `→` / `Esc`).
- **Faithful 5-Activity Interactive Dummy App (`#live-app` — `dummy-app.js` + `dummy-app.css`)**:
  - Real Android Material You 3 phone bezel with **Enter Full Screen** mode (desktop: centered bezel + quick-jump controls rail; mobile: true `100vw × 100dvh` native-app experience).
  - True `1×` live **Font Size** scaling (`75%–130%` via `--font-scale` + `em` inside the frame) with smooth drag slider, plus live sync across the entire website.
  - Working back stack, **Left Navigation Drawer**, and **Android Bottom Navigation Bars** across all 5 core activities:
    - **`MainActivity`** (`Recent` matching `item_scanned_doc.xml` with `PS_*` names, `Pages • Size • Date, Time`, inline `ic_cloud_done_24` / `ic_cloud_upload_24`, trailing `ic_more`; `All Files` matching `fragment_all_files.xml` & `item_folder_row.xml` with navigable folders; `PS Tools` with 13 real vector icons; expandable live **Search**; and Camera FAB)
    - **`RecycleBinActivity`** (`Empty Bin` toolbar + exact `card_info_banner` storage card + `item_recycle_bin.xml` cards with status pill, bold size, relative time + days left, and `Restore` / `Archive` / `Delete Forever` icons + 2-tab bottom nav: `PS Docs` | `PS Zip`)
    - **`SettingsActivity`** (5-tab bottom nav: `Display` runs **independently inside the phone preview only** with Theme/AMOLED/35 colors/5 styles/3 contrast levels/7 font sizes/14 fonts + clean M3 bottom sheets; `Docs`, `Notices`, `Security`, and `Backup` show real app entries)
    - **`HelpActivity`** (`Search`, `Font Size`, `EN | हिं` switcher visual + 2-tab bottom nav: `Overview` | `Guide` with real collapsed entries from `help_guide_en.json`)
    - **`AboutActivity`** (2-tab bottom nav: `About` faithfully matching `layout_about_info.xml` | `Libraries` showing 20 open-source libraries + 8 bundled font families collapsed from `AboutLibrariesData.kt`)
  - Tapping any dummy doc, PS Tool, Camera FAB, Recycle Bin action, non-Display Settings row, `Display & Rotation` row, Help & Guide action/entry, or About/Libraries collapsed entry shows a sleek floating **Play Store popup** with a clickable Google Play link.
  - **Portrait ↔ Landscape Rotate Toggle**: Switches smoothly between phone portrait bezels and 1:1 Android `layout-land/` layouts (top brand header + right pill tabs, Gmail-style permanent collapsible left drawer rail, 2-column grids on `PS Tools` & `Recycle Bin`, and full-width single-column lists on `Help & Guide` & `About → Libraries` matching `MainLayoutConfig.kt`).
  - **126 Real Vector Icons** in `assets/icons-sprite.js` (converted directly from `app/src/main/res/drawable/`).
- **6 One-Click Theme Moods** above the Appearance Lab (`App Default`, `Pixel Blue Light`, `Emerald Dark`, `AMOLED Mono`, `Royal Vibrant`, `Crimson High Contrast`).
- **GitHub Pages Launch Kit**: Open Graph & Twitter meta tags, `manifest.webmanifest`, Material You 3 `404.html`, `sitemap.xml`, and `robots.txt` (update placeholder URL in `sitemap.xml` / `robots.txt` before deploying).
