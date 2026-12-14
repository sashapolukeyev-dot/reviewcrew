# Review Crew website

Live at https://reviewcrew.pages.dev (Cloudflare Pages, deploys automatically from this repo's `main` branch).

- Plain HTML pages: `index.html`, `privacy.html`, `terms.html`, `404.html`
- `styles.css` is built with Tailwind v3: `npx tailwindcss@3 -i input.css -o styles.css --minify`
- Form goes to Formspree (form ID mrpkqgrl); page script is `main.js`
- `_headers` has a Content-Security-Policy. A new inline script or outside service must be added there
- `_headers` sets security headers on Cloudflare Pages
