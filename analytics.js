// Only the public portfolio uses this tag. Previews and local copies stay offline.
(() => {
  if (!["https://www.galvanic.biz", "https://galvanic.biz"].includes(location.origin)) return;
  if (document.querySelector(".analytics-notice")) return;

  const id = "G-1YQMETVPM3";
  const key = "galvanic-analytics-choice-v1";
  const lifetime = 180 * 86400;
  let loaded = false;
  let preference;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.until > Date.now() && typeof saved.allowed === "boolean") return saved.allowed;
    } catch { /* Storage may be unavailable. Ask before loading anything. */ }
  }

  function setTracking(allowed) {
    window["ga-disable-" + id] = !allowed;
    if (!allowed) {
      // Clear this stream's cookies when someone withdraws their choice.
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        for (const domain of ["", "; Domain=galvanic.biz"]) {
          document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax" + domain;
        }
      }
      return;
    }
    if (loaded) return;
    loaded = true;

    // Use Google's Google-only tag. Its destination sends one automatic page view.
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
    });
    let referrer = "";
    try {
      const source = new URL(document.referrer);
      if (["http:", "https:"].includes(source.protocol)) referrer = source.origin + "/";
    } catch { /* Direct visit */ }
    const page = location.pathname.replace(/\/index\.html$/, "/");
    gtag("set", {
      page_location: location.origin + page,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: lifetime,
      cookie_update: false
    });
    gtag("js", new Date());
    const tag = document.createElement("script");
    tag.async = true;
    tag.referrerPolicy = "origin";
    tag.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
    document.head.append(tag);
  }

  function make(type, label) {
    const el = document.createElement(type);
    if (label) el.textContent = label;
    if (type === "button") el.type = "button";
    return el;
  }

  const zh = document.documentElement.lang?.startsWith("zh");
  const settings = make("button", zh ? "Cookie 設定" : "Cookie settings");
  settings.className = "analytics-settings";
  const footer = document.querySelector(".site-footer");
  (footer || document.querySelector("main")).append(settings);

  const panel = make("aside");
  panel.className = "analytics-notice";
  panel.id = "analytics-notice";
  panel.setAttribute("aria-label", zh ? "網站分析 Cookie" : "Analytics cookies");
  settings.setAttribute("aria-controls", panel.id);
  const copy = make("p", zh ? "經您同意後，Google Analytics 會使用 Cookie，統計到訪次數、流量來源、裝置類型及大概位置。" : "With your permission, Google Analytics uses cookies to report visits, traffic sources, device types and approximate locations. ");
  const link = make("a", zh ? "了解 Google 如何使用資料" : "How Google uses data");
  link.href = "https://policies.google.com/technologies/partner-sites";
  link.rel = "noopener noreferrer";
  link.target = "_blank";
  copy.append(link);
  const decline = make("button", zh ? "拒絕" : "Decline");
  const allow = make("button", zh ? "允許" : "Allow");
  const actions = make("div");
  actions.append(decline, allow);
  panel.append(copy, actions);
  document.body.append(panel);

  function show(visible) {
    panel.hidden = !visible;
    settings.setAttribute("aria-expanded", String(visible));
    allow.setAttribute("aria-pressed", String(preference === true));
    decline.setAttribute("aria-pressed", String(preference === false));
  }

  function choose(allowed) {
    preference = allowed;
    try {
      localStorage.setItem(key, JSON.stringify({ allowed, until: Date.now() + lifetime * 1000 }));
    } catch { /* Apply the choice to this page only. */ }
    setTracking(allowed);
    show(false);
  }

  settings.addEventListener("click", () => {
    show(true);
    (preference ? allow : decline).focus({ preventScroll: true });
  });
  decline.addEventListener("click", () => choose(false));
  allow.addEventListener("click", () => choose(true));
  window.addEventListener("storage", event => {
    if (event.key !== key && event.key !== null) return;
    preference = readChoice();
    setTracking(preference === true);
    show(preference === undefined);
  });
  preference = readChoice();
  show(preference === undefined);
  if (preference === true) setTracking(true);
})();
