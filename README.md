# lil.lore

The built site for [lil-lore.com](https://lil-lore.com), Jalil Perry's digital design studio.

This folder is exactly what Netlify publishes: plain HTML, CSS and JavaScript, no build step.

- `index.html` and each folder's `index.html` are the pages
- `assets/` holds styles, scripts, fonts, images, video and the PDF case study
- `_headers` sets security headers (including the Content Security Policy) and caching
- `_redirects` holds permanent redirects, such as `/work/lush-club/` to `/work/lush/`

Files in `assets/` carry a content hash in their names (for example `main.4f24b580.js`) so browsers can cache them forever. When a file changes, it gets a new name and every page that uses it is updated.
