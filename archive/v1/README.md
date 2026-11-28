# Junior Clips: website redesign (preview build)

A static, dependency-free redesign of juniorclips.com. It is not deployed anywhere.

## Run locally
    python3 -m http.server 4173 --directory .
Open http://localhost:4173

## Edit
- Page content: `_src/pages/*.html`. Shared head, header and footer: `_src/partials/`
- Styles: `assets/css/styles.css`. Scripts: `assets/js/main.js`
- After editing anything in `_src/`, rebuild with `python3 build.py`. This regenerates the root `*.html` files, `sitemap.xml` and `robots.txt`.

## Before launch
- **Forms:** the contact and careers forms validate input, then open a pre-filled email to wecare@juniorclips.com. Connect them to a real form endpoint (for example Formspree, Netlify Forms or the existing WordPress form) by replacing the hand-off in `main.js`.
- **URLs:** the new pages use `.html` paths (`/faq.html`, `/policies.html`, …). Add 301 redirects from the old WordPress URLs:
  - `/faq/` → `/faq.html`
  - `/junior-clips-policies/` → `/policies.html`
  - `/join-our-team/` → `/careers.html`
  - `/the-ultimate-first-haircut-adventure/` → `/first-haircut.html`
  - `/location/` → `/#visit`
  - `/book-online/` → `/#services`
- **Verify:** prices, hours and the stylist roster against current salon information.
- **Not ported:** the AI web chat widget and the CookieYes/Google Site Kit scripts from the live site. Re-add them if they are still wanted.
