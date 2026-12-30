// Run from any working directory with node tools/check-site.cjs.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

process.chdir(path.resolve(__dirname, ".."));
global.window = {};
require("../gallery-data.js");
require("../assets/optimized/images.js");
const {portfolioProjects: projects, portfolioCategories: categories, optimizedImages: images} = window;
const urls = new Set();
const slugs = new Set(projects.map(p => p.slug));
const read = file => fs.readFileSync(file,"utf8");
const files = ["index.html", "project.html", "portfolio.html"];

const services = Object.values(require("./services.json"));
for (const {slug} of services) {
  for (const suffix of ["", "-zh"]) {
    const file = "services/" + slug + suffix + ".html";
    files.push(file);
    const html = read(file);
    for (const target of [slug, slug + "-zh"]) {
      assert(html.includes('rel="alternate"') && html.includes('href="https://www.galvanic.biz/services/' + target + '.html"'), file);
    }
  }
}
assert.equal(slugs.size, projects.length, "Duplicate project slug");
for (const p of projects) {
  const file = "work/" + p.slug + ".html";
  files.push(file);
  assert(categories.some(c => c.slug === p.category), p.slug);
  assert.equal(p.cover, p.images[0]);
  assert.equal(p.images.length, p.photoCount);
  assert.equal(p.images.length, p.captions.length);
  assert.equal(new Set(p.images).size, p.images.length);
  const html = read(file);
  assert(html.includes("https://www.galvanic.biz/" + file), file);
  assert(html.includes("?brief=" + p.slug + "#contact"), file);
  assert.equal((html.match(/class="archive-photo"/g) || []).length, p.images.length);
  p.images.forEach((src, i) => {
    assert(p.captions[i].trim(), p.slug);
    assert(fs.existsSync(src), src);
    const image = images[src];
    assert(image && image.width >= image.smallWidth && image.height > 0, src);
    for (const variant of [image.large, image.small]) assert(html.includes(variant), variant);
  });
}
const site = "https://www.galvanic.biz/";
const indexed = files.filter(f => f !== "project.html");
const expected = indexed.map(f => site + (f === "index.html" ? "" : f));
const urlsInSitemap = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.deepEqual(urlsInSitemap.sort(), expected.sort(), "Sitemap mismatch");
assert(read("robots.txt").includes("Sitemap: " + site + "sitemap.xml"));
for (const slug of slugs) assert(read("portfolio.html").includes('href="work/' + slug + '.html"'), slug);
for (const file of files) {
  if (file !== "project.html") {
    assert(read(file).includes('rel="canonical" href="' + site + (file === "index.html" ? "" : file) + '"'), file);
  }
  const html = read(file);
  const analytics = html.match(/<script [^>]*src="(?:\.\.\/)?analytics\.js(?:\?[^"]*)?"/g) || [];
  assert.equal(analytics.length, file === "project.html" ? 0 : 1, file + " analytics tag");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, file);
  const links = [...html.matchAll(/(?:href|src|poster)="([^"]+)"/g)].map(match => match[1]);
  for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
    links.push(...match[1].split(",").map(part => part.trim().split(" ")[0]));
  }
  for (const href of links) {
    const url = new URL(href, "https://local.test/" + file);
    if (url.host !== "local.test") continue;
    const target = url.pathname.slice(1);
    assert(fs.existsSync(target), file + " → " + href);
    assert(fs.readdirSync(path.dirname(target)).includes(path.basename(target)), "Case mismatch for " + target);
    if (url.hash) assert(read(target).includes('id="' + url.hash.slice(1) + '"'), href);
    if (url.searchParams.has("brief")) assert(slugs.has(url.searchParams.get("brief")), href);
    if (url.searchParams.has("category")) assert(categories.some(c => c.slug === url.searchParams.get("category")), href);
    urls.add(target);
  }
}
console.log(files.length + " pages, " + projects.length + " projects, " +
  projects.reduce((n,p) => n + p.images.length, 0) + " captioned photos and " +
  urls.size + " unique internal destinations checked.");
