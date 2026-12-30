// Regenerate the static, shareable project pages with node tools/build-projects.cjs.
const fs = require("node:fs");
const path = require("node:path");
process.chdir(path.resolve(__dirname, ".."));
global.window = {};
require("../gallery-data.js");
require("../assets/optimized/images.js");
const { portfolioProjects, portfolioCategories, optimizedImages } = window;
const services = require("./services.json");
const site = "https://www.galvanic.biz/";
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function photo(project, index) {
  const img = optimizedImages[project.images[index]];
  const caption = escape(project.captions[index]);
  const srcset = img.small === img.large ? "" :
    `srcset="../${img.small} ${img.smallWidth}w, ../${img.large} ${img.width}w" sizes="(max-width: 760px) 92vw, 50vw"`;
  return `<a class="archive-photo" href="../${img.large}" aria-label="Enlarge photo — ${caption}">
          <img src="../${img.large}" ${srcset} width="${img.width}" height="${img.height}" alt="${caption}" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>
        </a>`;
}

function page(p) {
  const category = portfolioCategories.find(c => c.slug === p.category);
  const service = (p.category === "interactive" || p.category === "exhibition") ?
    services.games : p.category === "decor" ? services.decor : services.events;
  const title = escape(p.title);
  const desc = escape(p.description);
  const slug = p.slug;
  const portrait = optimizedImages[p.cover].height > optimizedImages[p.cover].width;
  const brief = "../index.html?brief=" + slug + "#contact";
  const story = p.story ? `
      <section class="story" aria-label="Case study">
        ${p.story.map(s => `<article><h2>${escape(s.title)}</h2><p>${escape(s.text)}</p></article>`).join("\n        ")}
      </section>` : "";
  const video = p.video ? `
      <section class="film">
        <video width="540" height="960" preload="none" controls playsinline muted poster="../${p.poster}" src="../${p.video}" aria-label="A player tapping the arcade controls as targets appear on screen"></video>
        <div>
          <p class="eyebrow">On location</p>
          <h2>The arcade in action.</h2>
          <p>Watch a player race the clock at our mall booth, then try the browser version yourself.</p>
          <a class="button" href="../index.html#play">Play a round <span aria-hidden="true">↗</span></a>
        </div>
      </section>` : "";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#03070b">
    <link rel="icon" href="../assets/galvanic-logo.png">
    <link rel="preload" href="../assets/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="../styles.css?v=20261230">
    <script defer src="../analytics.js?v=20261230"></script>
    <title>${title} | Galvanic</title>
    <meta name="description" content="${desc}">
    <link rel="canonical" href="${site}work/${slug}.html">
    <meta property="og:title" content="${title} | Galvanic">
    <meta property="og:description" content="${desc}">
    <meta property="og:image" content="${site}${p.cover}">
    <meta property="og:url" content="${site}work/${slug}.html">
    <meta property="og:type" content="article">
    <meta name="twitter:card" content="summary_large_image">
  </head>
  <body class="project-page">
    <header class="site-header section-pad">
      <a class="brand" href="../index.html" aria-label="Galvanic home"><img src="../assets/galvanic-logo.png" width="922" height="773" alt="Galvanic"></a>
      <nav class="site-nav" aria-label="Main">
        <a href="../portfolio.html">Work</a>
        <a href="../index.html#play">Play</a>
        <a href="../index.html#services">Services</a>
        <a class="contact-link" href="${brief}">Contact <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
    <main class="section-pad project-detail">
      <a class="back-link" href="../portfolio.html?category=${category.slug}">← All ${escape(category.short.toLowerCase())} projects</a>
      <section class="project-hero${portrait ? " portrait" : ""}">
        <div>
          <p class="eyebrow">${escape(p.venue)}</p>
          <h1>${title}</h1>
          <p>${desc}</p>
          <a class="more-link" href="${brief}">Plan a similar project <span aria-hidden="true">↗</span></a>
        </div>
        ${photo(p, 0)}
      </section>${story}${video}
      <section class="gallery" aria-label="Project photographs">
        ${p.images.slice(1).map((_, i) => photo(p, i + 1)).join("\n        ")}
      </section>
      <section class="project-cta">
        <div>
          <h2>Have an idea?</h2>
          <a class="more-link" href="../services/${service.slug}.html">${escape(service.en.label)} <span aria-hidden="true">↗</span></a>
        </div>
        <div class="actions">
          <a class="button" href="${brief}">Start a project <span aria-hidden="true">↗</span></a>
          <a class="button secondary" href="../portfolio.html">All work</a>
        </div>
      </section>
    </main>
    <dialog class="lightbox" aria-label="Photo viewer">
      <button type="button" id="close" aria-label="Close photo" autofocus>×</button>
      <img alt="">
      <div class="photo-controls">
        <button type="button" id="prev" aria-label="Previous photo">←</button>
        <p aria-live="polite"></p>
        <button type="button" id="next" aria-label="Next photo">→</button>
      </div>
    </dialog>
    <script src="../gallery.js?v=20261218"></script>
  </body>
</html>
`;
}

fs.mkdirSync("work", {recursive: true});
for (const project of portfolioProjects) {
  if (project.images.length !== project.captions.length || project.cover !== project.images[0]) {
    throw new Error("Check the photos for " + project.slug);
  }
  fs.writeFileSync("work/" + project.slug + ".html", page(project));
}

const context = { fs, projects: portfolioProjects, categories: portfolioCategories, images: optimizedImages, site, services };
const servicePaths = require("./service-pages.cjs")(context);
require("./indexing.cjs")({ ...context, servicePaths });
