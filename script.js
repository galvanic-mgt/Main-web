(() => {
  const projects = window.portfolioProjects;
  const categories = window.portfolioCategories;
  const query = new URLSearchParams(location.search);

  function card(project) {
    const category = categories.find(item => item.slug === project.category);
    const img = window.optimizedImages[project.cover];
    const link = document.createElement("a");
    link.className = "project-tile";
    link.href = "work/" + project.slug + ".html";
    link.innerHTML = `
      <div class="tile-picture">
        <img loading="lazy" decoding="async" alt="">
      </div>
      <div class="tile-title"><h3></h3><span aria-hidden="true">↗</span></div>
      <p></p>`;
    const image = link.querySelector("img");
    image.width = img.width;
    image.height = img.height;
    if (img.small !== img.large) {
      image.sizes = "(max-width: 640px) 91vw, (max-width: 980px) 44vw, (max-width: 1600px) 29vw, 465px";
      image.srcset = img.small + " " + img.smallWidth + "w, " + img.large + " " + img.width + "w";
    }
    image.src = img.small;
    link.querySelector("h3").textContent = project.title;
    link.querySelector("p").textContent = category.short + " · " + project.venue;
    return link;
  }

  function renderSelection(id, slugs) {
    const section = document.getElementById(id);
    const selection = slugs.map(slug => projects.find(p => p.slug === slug));
    section.replaceChildren(...selection.map(card));
  }

  if (document.getElementById("featuredProjects")) {
    renderSelection("featuredProjects", ["adidas-sports-base", "mira-lets-gala", "tumi-house"]);
    renderSelection("otherProjects", [
      "whack-a-mole", "surfing-simulator", "basehall-visualizer", "mira-le-creuset-jlou",
      "soho-west-christmas", "cullinan-sky-mall", "mira-marathon", "glycel-tokyo",
      "how2work-complexcon", "projection-mapping", "hugo-boss-hktdc", "chuangs-london-plaza",
      "inada-exhibition",
    ]);
  }

  const filters = document.getElementById("portfolioCategories");
  if (filters) {
    const index = document.getElementById("projectIndex");
    function filter(slug) {
      const category = categories.find(c => c.slug === slug) || categories[0];
      const selected = projects.filter(p => category.slug === "all" || p.category === category.slug);
      for (const button of filters.children) {
        button.setAttribute("aria-pressed", button.value === category.slug);
      }
      document.getElementById("categoryDescription").textContent = category.description;
      document.getElementById("projectCount").textContent = selected.length + (selected.length === 1 ? " project" : " projects");
      for (const tile of index.children) {
        tile.hidden = category.slug !== "all" && tile.dataset.category !== category.slug;
      }
    }
    for (const category of categories) {
      const button = document.createElement("button");
      button.type = "button";
      button.value = category.slug;
      button.textContent = category.short;
      button.addEventListener("click", () => {
        const url = new URL(location.href);
        if (button.value === "all") url.searchParams.delete("category");
        else url.searchParams.set("category", button.value);
        history.replaceState(null, "", url);
        filter(button.value);
      });
      filters.append(button);
    }
    filter(query.get("category"));
  }

  const form = document.getElementById("brief");
  if (!form) return;
  form.hidden = false;
  const fields = form.elements;
  const preview = form.querySelector("[readonly]");
  const feedback = form.querySelector("[role=status]");
  const email = document.getElementById("contactEmail");
  const whatsapp = document.getElementById("whatsapp");

  function buildBrief() {
    const values = new FormData(form);
    const lines = ["Hello Galvanic,", "", values.get("idea").trim(), ""];
    for (const [name, label] of [["date", "Event date"], ["venue", "Venue"], ["budget", "Budget"]]) {
      if (values.get(name).trim()) lines.push(label + " — " + values.get(name).trim());
    }
    lines.push("", values.get("client").trim());
    preview.value = lines.join("\n").trim();
    feedback.textContent = "";
  }

  let suggestion = "";
  function suggest(slug) {
    const project = projects.find(p => p.slug === slug);
    if (!project || (fields.idea.value.trim() && fields.idea.value !== suggestion)) return;
    suggestion = "I’d like to plan something similar to " + project.title + ". ";
    fields.idea.value = suggestion;
    buildBrief();
  }
  suggest(query.get("brief"));
  document.querySelectorAll("[data-brief]").forEach(link =>
    link.addEventListener("click", () => suggest(link.dataset.brief))
  );
  form.addEventListener("input", event => {
    event.target.setCustomValidity("");
    buildBrief();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    for (const input of form.querySelectorAll("[required]")) {
      if (!input.value.trim()) {
        input.setCustomValidity("Please fill in this field.");
        input.reportValidity();
        return;
      }
    }
    buildBrief();
    const body = encodeURIComponent(preview.value);
    if (event.submitter?.value === "whatsapp" && whatsapp) {
      window.open(whatsapp.href + "?text=" + body, "_blank", "noopener,noreferrer");
    } else {
      location.href = email.href + "?subject=Galvanic%20project%20enquiry&body=" + body;
    }
  });
  form.querySelector(".draft").addEventListener("toggle", buildBrief);
  document.getElementById("copyBrief").addEventListener("click", async () => {
    buildBrief();
    try {
      await navigator.clipboard.writeText(preview.value);
      feedback.textContent = "Brief copied.";
    } catch {
      preview.focus();
      preview.select();
      feedback.textContent = "Use your device’s copy command.";
    }
  });
  buildBrief();
})();
