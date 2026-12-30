module.exports = function buildServices({fs, projects, images, site, services}) {
  const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const find = slug => projects.find(p => p.slug === slug);
  const servicePaths = [];
  function photo(project, i, alt, hero) {
    const item = images[project.images[i]];
    const sizes = hero ? "(max-width: 860px) 92vw, 46vw" : "(max-width: 760px) 92vw, 30vw";
    const responsive = item.small === item.large ? "" :
      ` srcset="../${item.small} ${item.smallWidth}w, ../${item.large} ${item.width}w" sizes="${sizes}"`;
    return `<img src="../${item.large}"${responsive} alt="${escape(alt)}" width="${item.width}" height="${item.height}" ${hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
  }
  fs.mkdirSync("services", {recursive: true});
  for (const service of Object.values(services)) {
    for (const lang of ["en", "zh"]) {
      const c = service[lang];
      const zh = lang === "zh";
      const tr = (en, cn) => zh ? cn : en;
      const locale = tr("en-HK", "zh-Hant-HK");
      const file = service.slug + tr("", "-zh") + ".html";
      const alt = service.slug + tr("-zh", "") + ".html";
      const url = site + "services/" + file;
      const english = site + "services/" + service.slug + ".html";
      const chinese = site + "services/" + service.slug + "-zh.html";
      const [name, index, caption] = service.hero;
      const hero = find(name);
      const image = site + hero.images[index];
      const title = escape(c.title);
      const description = escape(c.description);
      const schema = {
        "@context": "https://schema.org", "@type": "Service", url,
        name: c.heading, description: c.description, image,
        areaServed: { "@type": "City", name: "Hong Kong" },
        provider: { "@type": "Organization", "@id": site + "#organization", name: "Galvanic", url: site }
      };
      const controls = `<div class="actions">
            <a class="button" href="#enquiry">${tr("Discuss a project","查詢報價")} <span aria-hidden="true">↓</span></a>
            ${service === services.games ? `<a class="button secondary" href="../index.html#play">${tr("Play the demo","立即試玩")} <span aria-hidden="true">↗</span></a>` : `<a class="button secondary" href="#examples">${tr("See our work","查看案例")} <span aria-hidden="true">↓</span></a>`}
          </div>`;
      const cases = c.cases.map(([slug, text, heading]) => {
        const p = find(slug);
        const img = p.slug === name && index === 0 ? 1 : 0;
        return `<a class="project-tile" href="../work/${p.slug}.html"${zh ? ' hreflang="en"' : ""}>
            <div class="tile-picture">${photo(p, img, "", false)}</div>
            <div class="tile-title"><h3>${escape(heading || p.title)}</h3><span aria-hidden="true">↗</span></div>
            <p>${escape(text)}</p>
          </a>`;
      }).join("\n          ");
      const related = Object.values(services).filter(s => s !== service).map(s =>
        `<a href="${s.slug}${tr("", "-zh")}.html">${escape(s[lang].label)} <span aria-hidden="true">↗</span></a>`).join("\n        ");
      const html = `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f5f6f4">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="en-HK" href="${english}">
    <link rel="alternate" hreflang="zh-Hant-HK" href="${chinese}">
    <link rel="alternate" hreflang="x-default" href="${english}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="${tr("en_HK", "zh_HK")}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:url" content="${url}">
    <link rel="icon" href="../assets/galvanic-original.png">
    <link rel="preload" href="../assets/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="../styles.css?v=20261230">
    <link rel="stylesheet" href="../services.css?v=1">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
    <script defer src="../analytics.js?v=20261230-2"></script>
  </head>
  <body class="service-page">
    <header class="site-header section-pad">
      <a class="brand" href="../index.html" aria-label="${tr("Galvanic home","Galvanic 主頁")}"><img src="../assets/galvanic-original.png" width="407" height="341" alt="Galvanic"></a>
      <nav class="site-nav" aria-label="${tr("Main","主選單")}">
        <a href="../portfolio.html">${tr("Work","作品")}</a>
        <a href="${alt}" lang="${tr("zh-Hant-HK","en-HK")}" hreflang="${tr("zh-Hant-HK","en-HK")}">${tr("繁體中文","English")}</a>
        <a class="contact-link" href="#enquiry">${tr("Contact","聯絡我們")} <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
    <main>
      <section class="service-lead section-pad">
        <div>
          <p class="eyebrow">Galvanic &nbsp; / &nbsp; ${tr("Hong Kong","香港")}</p>
          <h1>${escape(c.heading)}</h1>
          <p class="service-copy">${escape(c.intro)}</p>
          ${controls}
        </div>
        <a class="lead-image" href="../work/${name}.html">
          ${photo(hero, index, zh ? caption : hero.captions[index], true)}
          <span>${escape(c.cases[0][2] || hero.title)} &nbsp; ↗</span>
        </a>
      </section>
      <section class="service-work section-pad" id="examples">
        <p class="eyebrow">${tr("Selected work","精選作品")}</p>
        <h2>${tr("Projects in Hong Kong","香港項目案例")}</h2>
        <div class="project-grid">
          ${cases}
        </div>
      </section>
      <section class="service-plan section-pad">
        <p class="eyebrow">${tr("Planning guide","籌備指南")}</p>
        <h2>${tr("Before you brief us","項目策劃要點")}</h2>
        <div class="plan-grid">
          ${c.stages.map(([h,p])=>`<article><h3>${escape(h)}</h3><p>${escape(p)}</p></article>`).join("\n          ")}
        </div>
        ${c.faq.map(([q,a])=>`<details><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join("\n        ")}
      </section>
      <section class="service-enquiry section-pad" id="enquiry">
        <div>
          <h2>${tr("Tell us about your project","與我們商討項目")}</h2>
          <p>${tr("Share your dates, venue and budget range with Galvanic.","請告訴我們活動日期、場地及預算範圍。")}</p>
        </div>
        <div class="actions">
          <a class="button" href="https://wa.me/85269070387" target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
          <a class="button secondary" href="mailto:ryue@galvanic.biz">${tr("Email us","電郵查詢")}</a>
        </div>
      </section>
      <nav class="service-related section-pad" aria-label="${tr("Other services","其他服務")}">
        ${related}
      </nav>
    </main>
    <footer class="site-footer section-pad">
      <a href="../index.html">${tr("Galvanic Hong Kong","Galvanic 香港")}</a>
      <a href="tel:+85269070387">+852 6907 0387</a>
    </footer>
  </body>
</html>
`;
      fs.writeFileSync("services/" + file, html);
      servicePaths.push("services/" + file);
    }
  }
  return servicePaths;
};
