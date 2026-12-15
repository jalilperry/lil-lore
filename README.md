# lil.lore

The live site for [lil-lore.com](https://lil-lore.com), the design studio and portfolio of Jalil Perry, a digital experience designer.

Every page is designed and built by one person, from Figma layouts to hand-written HTML, CSS and JavaScript. There is no framework and no template underneath it. The [colophon](https://lil-lore.com/colophon/) explains why.

## What's here

- **Case studies** at [lil-lore.com/work](https://lil-lore.com/work/), including the Lush Club rewards sign-up fix
- **Data Stories**, interactive data visualizations rebuilt from my published reporting
- **Chromey**, a browser game in the site footer with a live global leaderboard stored in Supabase
- **Accessibility** throughout: visible keyboard focus, screen-reader labels on interactive charts, reduced-motion support and alt text the build checks for
- **Site search** that runs with no server or search service

## Built with

HTML, CSS and plain JavaScript · Supabase · Netlify (deploys from this repo) · Figma · Claude as a prototyping partner, with every output reviewed before it ships

## How this repo is organized

This folder is exactly what Netlify publishes: plain HTML, CSS and JavaScript, no build step.

- `index.html` and each folder's `index.html` are the pages
- `assets/` holds styles, scripts, fonts, images, video and the PDF case study
- `_headers` sets security headers (including the Content Security Policy) and caching
- `_redirects` holds permanent redirects, such as `/work/lush-club/` to `/work/lush/`

Files in `assets/` carry a content hash in their names (for example `main.4f24b580.js`) so browsers can cache them forever. When a file changes, it gets a new name and every page that uses it is updated.

## Contact

[jalil@lil-lore.com](mailto:jalil@lil-lore.com) · [linkedin.com/in/jalilperry](https://www.linkedin.com/in/jalilperry)

## License

© 2024–2026 Jalil Perry. All rights reserved.

This code is public so you can see how the site is built. You're welcome to read it and learn from it, but please don't copy, reuse or redistribute the design, code, writing, characters or images without written permission. Fonts are used under their own licenses, included in `assets/fonts/`.
