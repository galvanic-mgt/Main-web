# Galvanic Website

Static website for Galvanic, a Hong Kong agency producing interactive games, retail installations and live events. GitHub Pages serves the repository root at [www.galvanic.biz](https://www.galvanic.biz/).

## Local preview

Use a local HTTP server from the repository root, for example `python -m http.server 4173 --bind 127.0.0.1`. Open [the preview](http://127.0.0.1:4173/). No build is required to serve the checked-in website.

## Editing the portfolio

1. Update `gallery-data.js`. Each project’s cover is the first image. Put the matching alternative text in `captions` in the same order. The optional `story` array adds case study sections.
2. When adding photography, place JPEGs under `assets/portfolio/<slug>/` and run `node tools/optimize-images.cjs` with Node 22+ and sharp 0.35 available. This creates the responsive WebP files and size map.
3. Run `node tools/build-projects.cjs` to regenerate the shareable pages in `work/`. Existing `project.html?project=...` links still resolve to the corresponding page.
4. Run `node tools/check-site.cjs` to verify local links, photos and captions. Include generated pages, image variants and the size map with the source changes.

The featured projects and expandable selection are in `script.js`. The eight brand marks, event footage and How2Work exhibition figures come from Galvanic’s 2026 portfolio. The custom domain is set by `CNAME`.

## Enquiries and gameplay

The project form prepares a draft for the visitor’s own mail app or WhatsApp. Visitors can also copy it. Contact addresses are the links in `index.html`. There is no form database. Game scores stay in the visitor’s browser.

The bundled DM Sans font is licensed under the SIL Open Font License in `assets/fonts/LICENSE`.

## Website analytics

The homepage, portfolio and generated work pages load `analytics.js`. On galvanic.biz, the Google Analytics 4 tag only loads after the visitor allows analytics cookies. The visitor can change that choice in Cookie settings at the bottom of any of these pages. The redirect and standalone client previews have no tag.

The Google-only tag sends the standard page view. Keep optional enhanced measurement off in the Galvanic Website stream to avoid collecting form and outbound link activity. Keep URL queries and fragments out of analytics. Use the Galvanic website property in Google Analytics for reporting.

## Organic search

Edit the English and Traditional Chinese service copy in `tools/services.json`. Run `node tools/build-projects.cjs` to update the case studies, paired service pages, static portfolio links and XML sitemap together. Keep the project markers in `portfolio.html`. Run `node tools/check-site.cjs` before publishing and include the generated files. The sitemap excludes URL filters, the old redirect and standalone previews.

Keep the Search Console verification meta tag on the homepage. The preferred URL is https://www.galvanic.biz/ and the sitemap is https://www.galvanic.biz/sitemap.xml.
