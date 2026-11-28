# Junior Clips — Version 3 (full redesign)

> Local preview only. Nothing here has been published, and juniorclips.com is untouched.
> Deployment needs the owner's explicit approval.

**Backups:** v1 is in `../junior-clips-v1-checkpoint/` and v2 ("Snip") is in `../junior-clips-v2/`. Both are unchanged.

**Run:** `python3 build.py` (after editing `_src/`), then `python3 -m http.server 4175` from this folder.

## What's new in v3
- **Hero:** editorial Fraunces headline with real photos set inline, an arch photo that follows the cursor, and the living scissors mascot inside a rotating "snip · smile · repeat" ring. A ticket strip shows only real facts (850+ Google reviews, walk-ins, free parking, 15–25 min).
- **Booking ticket:** every "Book" button opens a small ticket. You pick a service, see its real price, and continue to Booker's service menu. Styling options go to a phone call, as the salon already asks. Ctrl/Cmd-click still opens Booker directly.
- **Story:** "Hair day in five happy steps", a pinned horizontal scroll story with custom SVG illustrations. Each scene has a short parents' note taken from the FAQ. On phones and with reduced motion it becomes a swipe carousel.
- **Menu board:** real prices with hover photos.
- **Smiles:** a polaroid collage with the existing Yelp quote.
- **Crew:** flip cards for the stylists.
- **Visit:** a live "open / closed" door sign based on Pacific time, the map loaded only on click, and a postcard contact form (opens the email app, as before).
- No frameworks or new dependencies: vanilla JS plus Google Fonts (Fraunces and Figtree). Every animation respects `prefers-reduced-motion`.

## Before going live
- The forms still use `mailto:`. Connect them to a form service if you want a real inbox.
- Prices and hours are copied from the current site. Re-check them before launch.
- Add 301 redirects from the old URLs (for example `/faq/` to `/faq.html`) or switch to folder-style URLs.

---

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

## v2 "Snip" additions
The v1 site is saved unchanged in `../junior-clips-v1-checkpoint`. v2 adds the following on top of it:
- `assets/js/snip.js` (new): the living scissors mascot drawn from the logo, plus the scroll-linked scissors.
  - The mascots' eyes follow the cursor, they blink and wink, and they look down while you scroll.
  - They grin when someone hovers a Book button, and snip and talk when tapped.
  - Scissors cut along the header's dashed line as you scroll, and along the "How a visit works" path.
- The `v2 "SNIP"` block at the end of `assets/css/styles.css`: pinking-shear (zigzag) section edges, the headline underline "cut" by scissors, and scissors icons on Book buttons that snip on hover.
- All motion is disabled for visitors who prefer reduced motion.
