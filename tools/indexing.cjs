// Run after generating the case studies and service pages, from the site root.
module.exports = function buildIndex({ fs, projects, categories, images, servicePaths, site }) {
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
  const portfolio = fs.readFileSync("portfolio.html", "utf8");
  const start = "<!-- projects:start -->";
  const end = "<!-- projects:end -->";
  const left = portfolio.indexOf(start);
  const right = portfolio.indexOf(end);
  if (left < 0 || right < left + start.length ||
      portfolio.lastIndexOf(start) !== left || portfolio.lastIndexOf(end) !== right) {
    throw new Error("Expected one pair of project markers in portfolio.html");
  }

  // Match the cards created by script.js so the links work without JavaScript.
  const sizes = "(max-width: 640px) 91vw, (max-width: 980px) 44vw, (max-width: 1600px) 29vw, 465px";
  const cards = projects.map(project => {
    const category = categories.find(c => c.slug === project.category);
    const img = images[project.cover];
    if (!category || !img) throw new Error("Missing category or cover for " + project.slug);
    const responsive = img.small === img.large ? "" :
      ` sizes="${sizes}" srcset="${escape(img.small)} ${img.smallWidth}w, ${escape(img.large)} ${img.width}w"`;
    return `        <a class="project-tile" href="work/${escape(project.slug)}.html" data-category="${escape(project.category)}">
          <div class="tile-picture">
            <img loading="lazy" decoding="async" alt="" width="${img.width}" height="${img.height}"${responsive} src="${escape(img.small)}">
          </div>
          <div class="tile-title"><h3>${escape(project.title)}</h3><span aria-hidden="true">↗</span></div>
          <p>${escape(category.short)} · ${escape(project.venue)}</p>
        </a>`;
  });
  const updated = portfolio.slice(0, left + start.length) + "\n" +
    cards.join("\n") + "\n        " + portfolio.slice(right);

  const paths = ["", "portfolio.html", ...projects.map(p => "work/" + p.slug + ".html"), ...servicePaths];
  if (new Set(paths).size !== paths.length) throw new Error("Duplicate sitemap path");
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(path => `  <url><loc>${escape(site + path)}</loc></url>`),
    "</urlset>",
    ""
  ].join("\n");

  fs.writeFileSync("portfolio.html", updated, "utf8");
  fs.writeFileSync("sitemap.xml", sitemap, "utf8");
};
