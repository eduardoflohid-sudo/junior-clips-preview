/* Junior Clips — live Google reviews
   ---------------------------------------------------------------------------
   Pulls the salon's reviews straight from Google every time the section is
   about to scroll into view, so new reviews appear automatically. Only
   reviews at or above MIN_RATING are shown. Nothing is stored or copied:
   the text, names and photos always come live from Google.

   SETUP (see README "Live Google reviews"):
     1. Paste a Google Maps Platform browser key into GOOGLE_KEY.
        Restrict it to your website address and to the
        "Maps JavaScript API" + "Places API (New)".
     2. Optional: paste the salon's Place ID into PLACE_ID. If it is empty,
        the script finds the salon by its address and prints the ID in the
        browser console so you can paste it here.
   Until a key is added, the section shows a "Read our Google reviews" link.
   --------------------------------------------------------------------------- */
(() => {
  const GOOGLE_KEY = '';
  const PLACE_ID = '';
  const MIN_RATING = 4;          // 4 = show 4★ and 5★ reviews, 5 = 5★ only
  const SEARCH = 'Junior Clips, 3030 Plaza Bonita Rd, National City, CA 91950';

  const root = document.querySelector('[data-reviews]');
  if (!root) return;

  const $ = (s) => root.querySelector(s);
  const track = $('[data-gr-track]');
  const esc = (s = '') => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stars = (n) => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

  const card = (r, i) => {
    const a = r.authorAttribution || {};
    const text = (typeof r.text === 'string' ? r.text : r.text?.text) || '';
    const when = r.relativePublishTimeDescription || '';
    const photo = a.photoURI ? `<img src="${esc(a.photoURI)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer">` : `<span class="gr-initial">${esc((a.displayName || '?')[0])}</span>`;
    const name = a.uri ? `<a href="${esc(a.uri)}" target="_blank" rel="noopener">${esc(a.displayName || 'Google user')}</a>` : esc(a.displayName || 'Google user');
    return `<article class="gr-card" role="listitem" style="--i:${i}">
      <div class="gr-stars-row" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</div>
      <p class="gr-text">${esc(text)}</p>
      <footer class="gr-author">${photo}<span><b>${name}</b><small>${esc(when)} · on Google</small></span></footer>
    </article>`;
  };

  const render = (place) => {
    const good = (place.reviews || []).filter((r) => (r.rating || 0) >= MIN_RATING && ((typeof r.text === 'string' ? r.text : r.text?.text) || '').trim());
    if (place.googleMapsURI) root.querySelectorAll('[data-gr-link]').forEach((l) => { l.href = place.googleMapsURI; });
    if (place.rating) {
      $('[data-gr-rating]').textContent = place.rating.toFixed(1);
      $('[data-gr-count]').textContent = place.userRatingCount ? `${place.userRatingCount.toLocaleString()} Google reviews` : 'on Google';
    }
    if (!good.length) return; // keep the link card
    track.innerHTML = good.map(card).join('');
    root.classList.add('is-live');
  };

  const load = async () => {
    try {
      const { Place } = await google.maps.importLibrary('places');
      let id = PLACE_ID;
      if (!id) {
        const { places } = await Place.searchByText({ textQuery: SEARCH, fields: ['id'], maxResultCount: 1 });
        id = places?.[0]?.id;
        if (!id) return;
        console.info('[Junior Clips reviews] Place ID — paste into PLACE_ID in reviews.js:', id);
      }
      const place = new Place({ id });
      await place.fetchFields({ fields: ['rating', 'userRatingCount', 'reviews', 'googleMapsURI'] });
      render(place);
    } catch (err) {
      console.warn('[Junior Clips reviews] Could not load Google reviews; showing the link instead.', err);
    }
  };

  // Local preview only: lets the layout be tested without a key.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__jcRenderReviews = render;
  if (!GOOGLE_KEY) return;

  // Load Google's script only when the section is near the screen (saves data and API calls).
  const start = () => {
    window.__jcReviews = load;
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_KEY)}&v=weekly&loading=async&callback=__jcReviews`;
    s.async = true;
    s.onerror = () => console.warn('[Junior Clips reviews] Google script failed to load.');
    document.head.append(s);
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
  }, { rootMargin: '600px 0px' });
  io.observe(root);

})();
