// Shared site config. After AdSense approval, set ADSENSE_CLIENT (ca-pub-XXXX) and slot IDs.
const SITE = { ADSENSE_CLIENT: "", SLOT_BANNER: "", GA_ID: "" };

(function loadScripts() {
  if (SITE.ADSENSE_CLIENT) {
    const s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + SITE.ADSENSE_CLIENT;
    document.head.appendChild(s);
    document.querySelectorAll(".ad-slot").forEach(el => {
      el.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${SITE.ADSENSE_CLIENT}" data-ad-slot="${SITE.SLOT_BANNER}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    });
  }
  if (SITE.GA_ID) {
    const g = document.createElement("script"); g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + SITE.GA_ID;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", SITE.GA_ID);
  }
})();

// Analytics events every game calls: game_start, game_over(score), play_again.
function track(event, params) { if (window.gtag) gtag("event", event, params || {}); }

// Best score storage (safe if storage is blocked).
function best(key, val) {
  try {
    const k = "pp_best_" + key, cur = +localStorage.getItem(k) || 0;
    if (val !== undefined && val > cur) { localStorage.setItem(k, val); return val; }
    return cur;
  } catch (e) { return 0; }
}
