<p align="center">
  <img src="assets/logo-mark.png" width="72" alt="Synco">
</p>

<h1 align="center">synco.website</h1>

<p align="center">
  The launch website for <b>Synco</b>: turn your phone into a trackpad, keyboard and remote for your Mac or Windows PC.<br>
  Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.
</p>

<p align="center">
  <a href="https://synco.website">Live site</a> ·
  <a href="https://github.com/AKmahim/synco-desktop">Desktop on GitHub</a> ·
  <a href="https://github.com/AKmahim/synco-android">Android on GitHub</a> ·
  <a href="https://github.com/AKmahim/synco-desktop/releases/latest">Latest release</a>
</p>

---

## Contents

- [What's on the page](#whats-on-the-page)
- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
  - [Interactive trackpad demo](#interactive-trackpad-demo)
  - [Feature tabs](#feature-tabs)
  - [Film player](#film-player)
  - [Downloads and device detection](#downloads-and-device-detection)
  - [GitHub stars](#github-stars)
  - [Scroll animations](#scroll-animations)
- [Customising](#customising)
- [Deploying](#deploying)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Browser support](#browser-support)
- [Testing checklist](#testing-checklist)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## What's on the page

The page is one scrolling document. Each section has an `id`, so it can be linked directly (for example `https://synco.website/#download`).

| Section | `id` | What it does |
|---|---|---|
| Navigation | `nav` | Fixed bar that turns frosted as you scroll. Page links move into a mobile menu at 860 px. The GitHub menu links to Desktop and Android and shows each repository's star count. |
| Hero | `top` | Headline, a download button for the visitor's own device, "Watch the film", and the **interactive trackpad demo**. |
| Platforms strip | — | Android, iPhone & iPad, macOS, Windows, Wi-Fi, Bluetooth LE. |
| Features | `features` | Seven tabs (Trackpad, Media, Apps, Web browser, Keyboard, Power, Clipboard). Each shows a real app screenshot in a phone frame, and the tabs cycle on their own. Four extra feature cards follow. |
| How it works | `how` | Three steps (install, pair, control) with screenshots, plus the three connection types. |
| Film | `film` | The 70-second product film: a silent preview that loops, with **Play with sound** for the full version. |
| Desktop app | `desktop` | The Preferences window and what the menu bar / tray app does. |
| Download | `download` | Cards for Android, iPhone & iPad, macOS and Windows, with live file links and sizes and first-launch help. The visitor's device is highlighted. |
| Open source | `open-source` | The four Synco repositories with live star counts, how to contribute, and links to issues and the protocol. |
| FAQ | `faq` | Seven questions in expandable panels. |
| Final call to action | — | Logo, tagline, download and GitHub buttons for Desktop and Android. |
| Footer | — | Links and copyright. |

## Quick start

You only need a web browser. Serve the folder over HTTP rather than opening `index.html` as a file, because the GitHub API calls and video playback behave differently on `file://`.

```bash
# any static server works; Python is usually already installed
python3 -m http.server 8000
# open http://localhost:8000
```

Other options: `npx serve .`, or the "Live Server" extension in VS Code.

Edit a file, refresh the browser, and you're done. There's nothing to compile.

## Project structure

```
.
├── index.html                 All page content and markup
├── styles.css                 All styles: design tokens, components, responsive rules
├── main.js                    All behaviour (see "How it works")
├── README.md
├── assets/
│   ├── logo-white.png         Synco wordmark for dark backgrounds (nav, footer, final section)
│   ├── logo-mark.png          App-icon mark (used in the demo's menu bar)
│   ├── favicon.png            Browser tab icon (64 px)
│   ├── apple-touch-icon.png   iOS home-screen icon (180 px)
│   ├── og.jpg                 Social preview image, 1200 × 630
│   └── screens/               App screenshots in WebP
│       ├── home.webp            Trackpad (main remote screen)
│       ├── p_media.webp         Media panel
│       ├── p_apps.webp          Apps panel
│       ├── p_web.webp           Web-browser panel
│       ├── p_fn.webp            Function keys / numpad panel
│       ├── p_power.webp         Power panel
│       ├── p_clipboard.webp     Clipboard panel
│       ├── mods.webp            Sticky modifier keys       (not used yet)
│       ├── settings.webp        Phone settings sheet       (not used yet)
│       ├── connect_6.webp       Connect screen with code   (not used yet)
│       ├── prefs_connected.webp Desktop Preferences, two devices connected
│       └── prefs_qr.webp        Desktop Preferences showing the pairing QR code
└── media/
    ├── film-preview.mp4       Silent 720p loop (no voiceover), ~2 MB
    ├── synco-film.mp4         Full 1080p film with voiceover, ~7 MB
    └── film-poster.jpg        Poster frame shown before the video loads
```

Phone screenshots are 780 × 1688 (2× a 390 × 844 phone). Preferences screenshots are 1120 × 1760 (2× the 560 × 880 window).

## How it works

All behaviour is in `main.js`, which is split into self-contained blocks. Two constants at the top name the GitHub repository:

```js
const OWNER = 'AKmahim';
const REPO = 'synco-desktop';
```

### Interactive trackpad demo

In the hero, a phone (`.demo-phone`) sits in front of a computer screen (`.desk`). The computer screen is built in HTML and CSS: a menu bar, a video player window, a "Projects" folder window and a Dock.

**Mapping onto the screenshot.** The phone shows the real trackpad screenshot (`home.webp`). Invisible elements sit exactly over its regions, sized in percentages of the 390 × 844 screen:

| Element | Region in the screenshot |
|---|---|
| `#pad` | Trackpad area: x 0–334, y 64–712 |
| `#mb-left` | Left mouse button: x 8–161 |
| `#mb-right` | Right mouse button: x 229–382 |

If you replace `home.webp` with a screenshot of a different layout, update these percentages in `styles.css` (`.pad`, `.mb`, `.mb-left`, `.mb-right`).

**Input.**
- **Drag on the pad:** moves the cursor. Pointer events with `setPointerCapture` make this work for mouse, touch and pen. Movement is multiplied by `SPEED` (2.1) and kept inside the screen.
- **Tap on the pad:** under 6 px of movement and 300 ms counts as a click.
- **Left / right buttons:** click / open the context menu.
- **Mouse wheel or two-finger scroll over the pad:** nudges the cursor.

**What a click does.** The script uses `document.elementFromPoint()` to find the element under the cursor, then looks for the nearest `[data-hit]` attribute:

| `data-hit` | Effect |
|---|---|
| `play` | Plays or pauses the demo video. Coloured blobs drift and the progress bar moves. |
| `folder` | Selects that folder. |
| `dock` | Bounces that Dock icon. |
| *(right button)* | Opens the context menu at the cursor. |

To make something new clickable, add `data-hit="name"` in `index.html` and handle `name` in `click()` in `main.js`.

**Idle autoplay.** Until the visitor touches the demo, a "ghost finger" plays a loop: play → folder → Dock → pause. It starts when the demo is 40% visible. It stops for good on the first real interaction, which also hides the "Try it" hint (the `.touched` class).

**Sizing.** The demo is a [container](https://developer.mozilla.org/docs/Web/CSS/CSS_containment/Container_queries), and everything inside the computer screen is sized in `cqw` units. So the screen keeps its proportions at any width, from phones to wide monitors.

### Feature tabs

`#feature-list` is a `role="tablist"`, and each `.feature` button has a `data-screen` that names an image in `#feature-screen`.

- **Autoplay:** while the list is on screen, the tabs advance every 5 seconds, and a lime bar fills along the active tab (CSS animation `fbar`).
- **Manual selection:** clicking a tab, or using the ↑ / ↓ arrow keys, selects it and stops autoplay.
- **Transition:** images cross-fade (`opacity` and `transform` on `img.on`). Every screenshot except the first loads lazily.

To add a feature, add a `<button class="feature">` with a new `data-screen="name"`, and an `<img data-name="name">` in `#feature-screen`.

### Film player

The film section uses one `<video>` element in two modes:

1. **Preview:** `media/film-preview.mp4`, muted and looping. It plays only while at least 30% of it is on screen.
2. **With sound:** "Play with sound" (or "Watch the film" in the hero) switches the source to `media/synco-film.mp4`, unmutes it, turns on the native controls and plays it. The hero button scrolls to the film first.

Browsers only allow sound after a click, which is why the film starts muted.

### Downloads and device detection

The download block runs once on page load.

**1. Find the latest release.** It calls `GET https://api.github.com/repos/AKmahim/synco-desktop/releases/latest` and matches each file to a button by name:

| Key | Pattern | Button |
|---|---|---|
| `android` | `*.apk` | Android "Download APK" |
| `mac` | `*.dmg` | macOS "Download DMG" |
| `winx64` | `*x64*.exe`, `*x86_64*.exe`, `*amd64*.exe` | Windows "Download EXE" |
| `winarm` | `*arm64*.exe` | Windows "ARM64 version" link |

Every element with `data-asset="<key>"` gets the file's URL, and every `data-meta="<key>"` gets its type and size. Elements with `data-version` or `data-release-line` show the release tag.

**Publishing a new release needs no change to the website,** as long as the file names still match these patterns.

**2. Fall back if GitHub is unreachable.** If the request fails (offline, rate-limited, blocked), the hard-coded v1.0.0 links in `FALLBACK` are used. Update `FALLBACK` occasionally so the offline links stay recent.

**3. Detect the visitor's device** from the user agent:

| Device | Hero button | Card highlighted |
|---|---|---|
| Android | "Download for Android" → APK | Android |
| iPhone / iPad (including iPadOS in desktop mode) | "Get Synco for iPhone" → opens the setup steps | iPhone & iPad |
| Mac | "Download for Mac" → DMG | macOS |
| Windows (x64) | "Download for Windows" → x64 EXE | Windows |
| Windows on ARM (Chromium browsers) | "Download for Windows (ARM)" → ARM64 EXE | Windows |
| Linux / ChromeOS | Note: "Linux isn't supported yet" with a link to GitHub | none |
| Anything else | "Download Synco" → scrolls to the download section | none |

The highlighted card shows a "Recommended for this device" badge (`.dl.recommended`). The button in the final section is updated the same way.

### GitHub stars

The script fetches the star count of `synco-desktop`, `synco-android`, `synco-mac` and `synco-windows`, and writes it into elements with a matching `data-stars` attribute. Counts of 0 are hidden, and counts of 1,000 or more show as `1.2k`.

**Caching.** GitHub allows 60 unauthenticated API requests per hour per visitor IP address, and one page load makes 5. So responses (the release and each repository) are cached in `sessionStorage` for 10 minutes under the keys `synco-release` and `synco-repo-<name>`. Reloading the page doesn't call GitHub again.

### Scroll animations

Elements with the `reveal` class fade, rise and un-blur into view once, when they enter the viewport (`IntersectionObserver`). Neighbouring elements are slightly staggered.

## Customising

### Text

All copy is in `index.html`. Check product details against the [Desktop feature overview](https://github.com/AKmahim/synco-desktop#features) and the [Android remote guide](https://github.com/AKmahim/synco-android#using-the-remote).

### Colours and fonts

Design tokens are at the top of `styles.css`:

```css
:root {
  --bg: #0E0F11;        /* page background */
  --surface: #191A1D;   /* cards */
  --border: #2C2E32;
  --text: #EDEEF0;
  --muted: #9A9DA3;
  --lime: #BFF766;      /* brand accent */
  ...
}
```

The fonts load from Google Fonts in `index.html` and match the product film:

| Role | Font | Variable |
|---|---|---|
| Headlines | Manrope 800 | `--f-display` |
| Brand / product name | Space Grotesk 700 | `--f-brand` |
| Body text | Inter 400 / 500 / 600 | `--f-body` |
| Labels, version numbers, code | JetBrains Mono 500 | `--f-mono` |

Wrap words in `<span class="lime">…</span>` to make them lime.

### Screenshots

The screenshots come from the Synco apps. To update one:

1. Capture it at 2× (phone screens at 780 × 1688, Preferences at 1120 × 1760).
2. Convert it to WebP, for example: `magick input.png -resize 780x -quality 82 assets/screens/home.webp`.
3. Keep the same file name, or update the `src` in `index.html`.

### Video

The films are made in the `product-video/` folder of the main project and re-encoded for the web:

```bash
# silent preview loop: 720p, no audio
ffmpeg -i product-video-without-voiceover.mp4 -an -vf scale=1280:-2 \
  -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart media/film-preview.mp4

# full film with voiceover: 1080p
ffmpeg -i Synco_Product_Video.mp4 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart media/synco-film.mp4

# poster frame
ffmpeg -ss 6.2 -i Synco_Product_Video.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 4 media/film-poster.jpg
```

Use H.264 (not HEVC) so the film plays in every browser, and `+faststart` so it can start before it has fully downloaded.

### Social preview

`assets/og.jpg` (1200 × 630) is the image shown when the link is shared. The Open Graph and Twitter tags in `<head>` use absolute `https://synco.website/` URLs. Update them if the domain changes.

## Deploying

The site is static, so any static host can serve it. The site files are at the repository root, and there's no build step.

### Cloudflare Pages, Netlify or Vercel

1. Create a new project from this repository.
2. **Build command:** none. **Output / publish directory:** `/` (the repository root).
3. Add the custom domain `synco.website` and follow the host's DNS instructions.

Each of these deploys automatically on every push and gives you HTTPS.

### GitHub Pages

1. Push this repository to GitHub.
2. Open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. For the custom domain, add a file named `CNAME` containing `synco.website`, then configure DNS:
   - **Apex `synco.website`:** `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - **`www`:** a `CNAME` record to `<user>.github.io`.
4. Turn on **Enforce HTTPS** once the certificate is issued.

GitHub Pages builds run on GitHub Actions, so they need Actions to be enabled on the account.

### Caching headers (optional)

The media files never change under the same name, so they can be cached for a long time. On Netlify, a `_headers` file at the root does this:

```
/media/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=604800
```

If you replace a video, give it a new file name (for example `synco-film-v2.mp4`) so visitors don't keep the old one.

## Performance

| | Size |
|---|---|
| HTML + CSS + JS | ~80 KB uncompressed (much less gzipped) |
| Images (logos + screenshots) | ~430 KB, most loaded lazily |
| Silent film preview | ~2 MB, loaded only when the film section is near |
| Full film | ~7 MB, loaded only when "Play with sound" is clicked |

What keeps it fast:
- **No frameworks or libraries:** one CSS file and one deferred script.
- **WebP screenshots** with `width` / `height` attributes, so nothing shifts while images load.
- **Videos load on demand:** they use `preload="metadata"` and play only while on screen; the full film loads only on request.
- **Fonts** load from Google Fonts with `display=swap`, so text is readable right away.
- **The demo animates only `left` / `top` of two small elements,** plus CSS keyframes.

## Accessibility

- **Semantics:** landmark elements (`header`, `main`, `nav`, `footer`), one `h1`, and section headings in order.
- **Keyboard:** the feature tabs use `role="tablist"` / `role="tab"` with `aria-selected`, and the arrow keys move between them. The mobile menu button reports `aria-expanded`.
- **Focus:** a visible lime outline (`:focus-visible`).
- **Built-in widgets:** the FAQ and help panels are native `<details>` / `<summary>`, which work with the keyboard and screen readers.
- **Decorative elements** (glows, grain, the demo cursor) are hidden from assistive technology with `aria-hidden`.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, scroll animations, demo autoplay, tab autoplay and the silent film preview are all switched off.
- **Contrast:** body text is `#EDEEF0` on `#0E0F11`, and secondary text is `#9A9DA3`.

## Browser support

Current versions of **Chrome, Edge, Safari (16.4+) and Firefox (121+)**, on desktop and mobile.

The page uses these modern CSS features:
- container queries (`cqw` units) for the demo
- `aspect-ratio`
- `color-mix()` for the Dock icons
- `:has()`
- `overflow-x: clip`

In older browsers the page still works, but the demo may be sized less precisely.

## Testing checklist

Before publishing a change, check:

- [ ] The page loads with **no console errors** (DevTools → Console).
- [ ] At **390 px wide** (a phone) nothing scrolls sideways, and the menu button opens and closes the menu.
- [ ] In the demo: **dragging** on the phone's trackpad moves the pointer, a **tap** on the video plays it, and the **right button** opens the menu.
- [ ] The **feature tabs** switch screenshots when clicked, and with the arrow keys.
- [ ] **Play with sound** plays the full film with audio and controls.
- [ ] The **download buttons** point to the latest release, and the sizes and version are filled in.
- [ ] The **hero button** matches your device. To test other devices, use DevTools device emulation or a user-agent override.
- [ ] With **reduced motion** turned on (macOS: System Settings → Accessibility → Display), nothing animates on its own.
- [ ] A **link preview** looks right (paste the URL into a messaging app, or use a social-card validator).

## Troubleshooting

| Problem | Cause and fix |
|---|---|
| Download links point to v1.0.0 even though there's a newer release | The GitHub API request failed or is cached. Wait 10 minutes or open a new tab (the cache is per tab). Then check that the new files match the name patterns in `PATTERNS`. |
| Star counts don't appear | Either the counts are 0 (hidden on purpose), or GitHub's 60-requests-per-hour limit was reached on this network. |
| The film doesn't play with sound | Browsers block autoplay with sound; it needs a click. Check that `media/synco-film.mp4` exists and is H.264. |
| Videos don't play at all | The page was opened as `file://`. Serve it over HTTP (see [Quick start](#quick-start)). |
| The page scrolls sideways on phones | An element is wider than the screen. In DevTools, run `[...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth)` to find it. |
| The demo cursor doesn't line up with the phone's trackpad | The screenshot was replaced with one of a different layout. Update the `.pad` / `.mb-*` percentages in `styles.css`. |

## Contributing

Improvements are welcome: copy fixes, translations, accessibility, performance, new demo interactions.

1. Fork the repository and create a branch.
2. Run the site locally (see [Quick start](#quick-start)) and make your change.
3. Go through the [testing checklist](#testing-checklist).
4. Open a pull request with a short description and, for visual changes, a screenshot.

Report app problems in [Desktop issues](https://github.com/AKmahim/synco-desktop/issues) or [Android issues](https://github.com/AKmahim/synco-android/issues).
