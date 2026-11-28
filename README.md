# synco.website

The Synco launch site: plain HTML, CSS and JavaScript, no build step.

```
website/
├── index.html      page content
├── styles.css      styles (graphite + lime, matches the apps)
├── main.js         trackpad demo, feature tabs, film player, downloads
├── assets/         logo, favicon, social image, app screenshots (WebP)
└── media/          film (with voiceover), silent preview loop, poster
```

## Preview locally

```bash
cd website
python3 -m http.server 8000     # then open http://localhost:8000
```

## Downloads stay up to date by themselves

`main.js` reads the latest release of [AKmahim/synco-desktop](https://github.com/AKmahim/synco-desktop/releases/latest) from the GitHub API and points every download button at its files. It matches them by name:

| Button | Matches |
|---|---|
| Android | `*.apk` |
| macOS | `*.dmg` |
| Windows | `*x64*.exe` (or `x86_64` / `amd64`) |
| Windows ARM | `*arm64*.exe` |

It also shows the version and file sizes, and recommends the right download for the visitor's device. If GitHub can't be reached, the v1.0.0 links in `main.js` (`FALLBACK`) are used, so publishing a new release needs no change here.

## Deploy

Any static host works. Point it at the `website/` folder:

- **Cloudflare Pages / Netlify / Vercel:** new project from this repository, build command *none*, output directory `website`. Then add the custom domain `synco.website`.
- **GitHub Pages:** Pages only serves the repository root or `/docs`. Either copy `website/` to a `gh-pages` branch, or deploy it with an Actions workflow (`actions/upload-pages-artifact` with `path: website`). Add a `CNAME` file containing `synco.website`.

## Updating the film

The videos come from `product-video/export/` and are re-encoded for the web:

```bash
# silent preview loop (720p, no audio)
ffmpeg -i product-video-without-voiceover.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 27 -movflags +faststart media/film-preview.mp4
# full film with voiceover (1080p)
ffmpeg -i Synco_Product_Video.mp4 -c:v libx264 -crf 25 -c:a aac -b:a 128k -movflags +faststart media/synco-film.mp4
```
