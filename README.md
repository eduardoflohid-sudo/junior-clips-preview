# Junior Clips — Version 3 (full redesign)

> Local preview only. Nothing here has been published, and juniorclips.com is untouched.
> Deployment needs the owner's explicit approval.

**Backups:** v1 is in `../junior-clips-v1-checkpoint/` and v2 ("Snip") is in `../junior-clips-v2/`. Both are unchanged.

**Run:** `python3 build.py` (after editing `_src/`), then `python3 -m http.server 4175` from this folder.

## v3.1 changes (owner feedback)
- **Logo:** the real Junior Clips logo files are used everywhere. The header shows the scissors mark next to the hand-drawn wordmark, cut from the original `logo.png` and not redrawn. The footer shows the full logo. The animated scissors in the hero and the booking ticket are the real `mark.png`.
- **Look and feel:** back to the original juniorclips.com vibe: white and pastel backgrounds, bright teal (#2bc4b6) and pink (#f15182), dark-teal text (#0a303a), and rounded Fredoka type with Gochi Hand accents.
- **Menu:** service names are bigger. On hover, a small photo slides in beside the name instead of floating over the text. On phones the photos always show.
- The pre-feedback creative version is saved in `../junior-clips-v3-creative-backup/`.

## Live Google reviews (section under the hero)
`assets/js/reviews.js` loads the salon's reviews straight from Google whenever a visitor scrolls near the section, so new reviews show up on their own. Only 4★ and 5★ reviews with text are shown. Set `MIN_RATING = 5` for 5★ only. Until it's set up, the section shows a "Read our Google reviews" button instead. No review is ever written into the site by hand.

**One-time setup (about 15 minutes, in the salon's Google account):**
1. Go to console.cloud.google.com and create a project. Turn on billing: Google requires a card, but there's a free monthly allowance.
2. Under **APIs & Services → Library**, enable **Maps JavaScript API** and **Places API (New)**.
3. Under **APIs & Services → Credentials**, create an **API key**, then restrict it:
   - **Application restriction:** Websites. Add `https://juniorclips.com/*` and `https://www.juniorclips.com/*`. Add `http://localhost:4175/*` only while testing.
   - **API restriction:** Maps JavaScript API and Places API (New) only.
4. Optional but recommended: under **Quotas**, cap Places API requests per day so the bill can never surprise you.
5. Paste the key into `GOOGLE_KEY` at the top of `assets/js/reviews.js`. Open the site and the reviews appear. `PLACE_ID` is already filled in (`ChIJVf9LPuNR2YARUnyeTIIOHMI`, checked 2026-11-28 against the Google Maps listing).

**What to know:**
- Google returns at most **5 reviews** per request. It picks the ones it rates "most relevant", not always the newest. The rating and review count are always current.
- Each visitor who reaches the section counts as one Google request. Check Google's current Places pricing and set the daily cap from step 4.
- Google's rules require the reviewer's name and photo and a link to Google, which the cards already show. The reviews can't be saved or copied into the site.
- When live, the section says how the cards were picked (Google's "most relevant" order, 4★ and up, text only), shows the overall rating separately from the cards, shows "Google Maps" attribution, and links each review to Google Maps, as Google's policy asks.

## What's new in v3
- **Hero:** editorial Fraunces headline with real photos set inline, an arch photo that follows the cursor, and the living scissors mascot inside a rotating "snip · smile · repeat" ring. A ticket strip shows only real facts (850+ Google reviews, walk-ins, free parking, 15–25 min).
- **Booking ticket:** every "Book" button opens a small ticket. You pick a service, see its real price, and continue to that service on Booker. Styling options go to a phone call, as the salon already asks. Ctrl/Cmd-click still opens Booker directly.
- **Story:** "Hair day in five happy steps", a pinned horizontal scroll story with custom SVG illustrations. Each scene has a short parents' note taken from the FAQ. On phones and with reduced motion it becomes a swipe carousel.
- **Menu board:** real prices with hover photos.
- **Smiles:** a polaroid collage with the existing Yelp quote.
- **Crew:** flip cards for the stylists.
- **Visit:** a live "open / closed" door sign based on Pacific time, the map loaded only on click, and a postcard contact form (posts to the form service; see "Before launch").
- No frameworks or new dependencies: vanilla JS plus Google Fonts (Fraunces and Figtree). Every animation respects `prefers-reduced-motion`.

## Before going live
- Prices and hours are copied from the current site. Re-check them before launch.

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

## Before launch (launch-readiness branch)
- **Hosting:** built for **Netlify** (forms, 301 redirects and headers in one place, no server code). GitHub Pages, used for the preview, cannot receive forms or send 301s.
- **Forms:** both forms POST to `/thanks.html` with `data-netlify="true"`, a honeypot (`bot-field`) and Akismet spam filtering. In Netlify: enable form detection, deploy, then add an email notification for the `contact` and `careers` forms to the inbox the owner chooses. No address or key lives in the code. Another provider = change each form's `action`.
- **Redirects:** `_redirects` (Netlify/Cloudflare Pages format). Keep Netlify's "Pretty URLs" off. Five live URLs still need an owner decision (listed in the file).
- **Caching:** `_headers` makes HTML revalidate on every visit. CSS/JS carry a content hash (`?v=`). Images are not versioned: give a changed photo a new file name.
- **Terms:** `terms.html` carries the live Terms text unchanged (Last Updated 21 October 2026).
- **Booker:** each ticket option opens its own Booker service page (`BOOKER_IDS` in `assets/js/v3.js`). If a service is re-created in Booker, update its number.
- **Search engines:** remove the `noindex, nofollow` line from `_src/partials/head.html` and rebuild. `thanks.html` keeps its own `noindex`.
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
