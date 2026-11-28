#!/usr/bin/env python3
"""Tiny static-site builder for the Junior Clips redesign.

Each page in _src/pages/ starts with a meta block:
    <!--meta
    title: ...
    description: ...
    path: /faq.html
    nav: faq
    ogimage: hero-1.jpg
    preload: hero-1.jpg
    -->
and may contain a <!--schema ... schema--> block with JSON-LD.
The page body is wrapped with the shared head/header/footer partials and
written to the project root. Run:  python3 build.py
"""
import json
import pathlib
import re
import hashlib as _hl
# Cache-busting: changes whenever CSS/JS change, so browsers fetch the new files
ASSET_V = _hl.sha1(b"".join(open(f, "rb").read() for f in ["assets/css/styles.css", "assets/js/main.js", "assets/js/snip.js", "assets/js/v3.js", "assets/js/reviews.js"])).hexdigest()[:8]

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "_src"
NAV_KEYS = ["services", "stylists", "visit", "faq", "first", "policies", "careers"]

BUSINESS = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": "https://juniorclips.com/#salon",
    "name": "Junior Clips",
    "description": "Kids hair salon inside Plaza Bonita Mall offering fun, stress-free haircuts for babies, toddlers, children and pre-teens.",
    "url": "https://juniorclips.com/",
    "telephone": "+1-619-796-9968",
    "email": "wecare@juniorclips.com",
    "image": "https://juniorclips.com/assets/img/hero-1.jpg",
    "logo": "https://juniorclips.com/assets/img/logo.png",
    "priceRange": "$$",
    "address": {
        "@type": "PostalAddress",
        "streetAddress": "3030 Plaza Bonita Rd., Store #9102",
        "addressLocality": "National City",
        "addressRegion": "CA",
        "postalCode": "91950",
        "addressCountry": "US",
    },
    "areaServed": ["National City", "Chula Vista", "Bonita", "San Diego", "Eastlake", "Spring Valley", "Otay Ranch", "Imperial Beach"],
    "openingHoursSpecification": [
        {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "10:00", "closes": "20:00"},
        {"@type": "OpeningHoursSpecification", "dayOfWeek": "Sunday", "opens": "11:00", "closes": "19:00"},
    ],
    "sameAs": [
        "https://www.instagram.com/juniorclips_salon/",
        "https://www.facebook.com/JuniorClipsBonita/",
        "https://www.youtube.com/@juniorclips697",
        "https://www.pinterest.com/juniorclips/",
        "https://www.linkedin.com/company/junior-clips/",
        "https://x.com/ClipsJunior",
    ],
}


def parse(text):
    m = re.match(r"<!--meta\n(.*?)\n-->\n", text, re.S)
    meta = dict(line.split(": ", 1) for line in m.group(1).splitlines() if line.strip())
    body = text[m.end():]
    schema = ""
    sm = re.search(r"<!--schema\n(.*?)\nschema-->\n?", body, re.S)
    if sm:
        schema = sm.group(1)
        body = body[: sm.start()] + body[sm.end():]
    return meta, body, schema


TEAM = [("Ana", "ana", "Kids’ Hair Expert", "Store Manager"), ("Silvia", "silvia", "Kids’ Hair Expert", ""),
        ("Jessica", "jessica", "Kids’ Hair Expert", ""), ("Lolis", "lolis", "Kids’ Hair Expert", ""),
        ("Alexa", "alexa", "Kids’ Hair Expert", ""), ("Ale", "ale", "Kids’ Hair Expert", ""),
        ("Niki", "niki", "Kids’ Hair Expert", ""), ("Natalie", "natalie", "Kids’ Hair Expert", ""), ("Isabel", "isabel", "Kids’ Hair Expert", "")]


def cards():
    out = []
    for i, (name, slug, role, extra) in enumerate(TEAM, 1):
        tag = f'<span class="role">{extra}</span>' if extra else ""
        out.append(f'''<div class="hcard stylist"><button class="hcard-btn" type="button" aria-pressed="false" aria-label="{name}, {role}{', ' + extra if extra else ''}. Flip card">
  <span class="face face--front"><span class="photo"><img src="assets/img/team-{slug}.jpg" alt="{name}, {extra.lower() + ' and ' if extra else ''}kids’ hairstylist at Junior Clips" loading="lazy" width="520" height="520"></span>
  <span class="nameplate"><span><b>{name}</b><small>{role}</small></span><span class="flip-hint" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span></span></span>
  <span class="face face--back" aria-hidden="true"><span data-mascot-static></span><span>{tag}<b>Hi, I’m {name}!</b><p>Want me in your corner? Request {name} by name when you book online.</p></span><span style="font-size:.8rem;opacity:.6">No. {i:02d} of {len(TEAM):02d} · tap to flip back</span></span>
</button></div>''')
    return "\n".join(out)


def build():
    head = (SRC / "partials/head.html").read_text()
    header = (SRC / "partials/header.html").read_text()
    footer = (SRC / "partials/footer.html").read_text()
    pages = sorted((SRC / "pages").glob("*.html"))
    for page in pages:
        meta, body, schema = parse(page.read_text())
        scripts = [f'<script type="application/ld+json">{json.dumps(BUSINESS, separators=(",", ":"))}</script>']
        if meta.get("faq") == "yes":
            qa = re.findall(r'class="acc-btn"[^>]*>(.*?)<span.*?class="acc-panel"[^>]*><div>(.*?)</div></div>', body, re.S)
            strip = lambda t: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t)).strip()
            scripts.append('<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in qa]}, ensure_ascii=False, separators=(",", ":")) + "</script>")
        if schema:
            scripts.append(f'<script type="application/ld+json">{schema.strip()}</script>')
        pre = meta.get("preload")
        h = (head.replace("{{title}}", meta["title"])
                 .replace("{{description}}", meta["description"])
                 .replace("{{path}}", meta["path"])
                 .replace("{{ogimage}}", meta.get("ogimage", "hero-1.jpg"))
                 .replace("{{preload}}", f'<link rel="preload" as="image" href="assets/img/{pre}" fetchpriority="high">' if pre else "")
                 .replace("{{schema}}", "\n  ".join(scripts)))
        hd = header
        for k in NAV_KEYS:
            hd = hd.replace("{{nav:%s}}" % k, 'aria-current="page"' if meta.get("nav") == k else "")
        hd = re.sub(r" (>)", r"\1", hd.replace(' >', '>'))
        body = body.replace("<!--CARDS-->", cards())
        h = h.replace("{{bodyclass}}", meta.get("bodyclass", "inner"))
        h = h.replace("{{assetv}}", ASSET_V)
        # Pages kept out of search for good (e.g. the form thank-you page), even after launch
        h = h.replace("{{noindex}}", '<meta name="robots" content="noindex">\n  ' if meta.get("sitemap") == "no" else "")
        out = h + hd + body + footer
        (ROOT / page.name).write_text(out)
        print("built", page.name, f"{len(out)//1024} KB")

    urls = "".join(
        f"  <url><loc>https://juniorclips.com{parse(p.read_text())[0]['path']}</loc></url>\n"
        for p in pages if p.name != "404.html" and parse(p.read_text())[0].get("sitemap") != "no")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n")
    (ROOT / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: https://juniorclips.com/sitemap.xml\n")


if __name__ == "__main__":
    build()
