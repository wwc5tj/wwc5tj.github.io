# 冬夜放映室 · WWC Film Notes

A tiny hand-built film programme: three five-second, 1920 × 1080 AI clips made from text prompts.

**Live site:** <https://wwc5tj.github.io/>

## The films

| # | Title | File | Poster |
|---|-------|------|--------|
| 01 | 雪夜归人 (Snow Lamp) | `assets/video/snow-lamp-5s.mp4` | `assets/img/poster-snow-lamp.jpg` |
| 02 | 空街的灯 (The Streetlamp) | `assets/video/snow-lamp-empty-5s.mp4` | `assets/img/poster-snow-lamp-empty.jpg` |
| 03 | 屋顶上的猫 (Rooftop Cat) | `assets/video/rooftop-cat-5s.mp4` | `assets/img/poster-rooftop-cat.jpg` |

## Stack

No build step, no framework, no external requests — just HTML, CSS and a little vanilla JavaScript.

- `index.html` — the programme and the `<dialog>` film player
- `assets/css/style.css` — layout, typography and responsive styles
- `assets/js/main.js` — player, snow canvas, current year
- `assets/img/og-cover.jpg` — 1200 × 630 social preview
- `404.html`, `robots.txt`, `sitemap.xml` — small site extras

## Preview locally

```powershell
python -m http.server 8000
# http://localhost:8000/
```

## Deploy

The site is served by GitHub Pages from the `main` branch, repository root. Pushes to `main` publish automatically.

```powershell
gh api -X POST repos/wwc5tj/wwc5tj.github.io/pages `
  --field 'source[branch]=main' --field 'source[path]=/'
```

## Notes

- The three clips are AI-generated video experiments made with Alibaba Cloud Bailian's asynchronous video synthesis API (5 s each; 1920 × 1080, 30 fps).
- The files in `assets/video/` are web-optimized 1080p H.264 copies (CRF 26, AAC audio, `+faststart`) of the original downloads — about 10 MB total instead of 32 MB. The untouched originals remain in the first commit.
- Posters were extracted from the clips themselves; the snow overlay is generated in the browser with `<canvas>` and respects `prefers-reduced-motion`.
- Source video names are preserved in `assets/video/`.

---

© 2026 WWC · All imagery is AI-generated.
