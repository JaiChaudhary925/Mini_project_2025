function money(n) {
  const v = Number(n);
  return isNaN(v) ? "" : "Rs " + v.toLocaleString("en-IN");
}

function parsePrice(str) {
  if (str === null || str === undefined) return null;
  if (typeof str === "number") return str;
  const m = String(str).replace(/[^\d.]/g, "");
  const v = parseFloat(m);
  return isNaN(v) ? null : v;
}

function getPriceLabel(pkg) {
  if (pkg.priceMin != null) {
    let label = money(pkg.priceMin);
    if (pkg.priceMax != null) label += " - " + money(pkg.priceMax);
    return label;
  }
  const actual = parsePrice(pkg.actualPrice || pkg.price);
  if (actual != null) return money(actual);
  return pkg.priceLabel || "Contact for price";
}

function packageImage(pkg) {
  return pkg.image || pkg.images || pkg.imageLink || "images/img-1.jpg";
}

function escapeHtml(str) {
  return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

const PKG_STORE = {};
let PKG_SEQ = 0;

function registerPkg(pkg) {
  const key = pkg.id || "pkg-" + (++PKG_SEQ);
  PKG_STORE[key] = pkg;
  return key;
}

function splitList(text) {
  if (!text) return [];
  let t = String(text).replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ");
  let parts;
  if (/[\n\u2022;|]/.test(t)) {
    parts = t.split(/[\n\u2022;|]+/);
  } else {
    parts = t.replace(/([a-z0-9)])([A-Z][a-z])/g, "$1\n$2").split("\n");
  }
  return parts.map((s) => s.trim()).filter(Boolean).slice(0, 14);
}

function renderPackageCard(pkg, opts) {
  opts = opts || {};
  const title = escapeHtml(pkg.title || pkg.name || "Travel Package");
  const price = escapeHtml(getPriceLabel(pkg));
  const desc = escapeHtml((pkg.overview || pkg.description || pkg.highlights || "").slice(0, 220));
  const meta = escapeHtml([pkg.duration, pkg.groupType, pkg.activityType].filter(Boolean).join(" \u00b7 "));
  const img = escapeHtml(packageImage(pkg));
  const key = registerPkg(pkg);

  return `
    <div class="box" data-pkg="${escapeHtml(key)}" tabindex="0" role="button" aria-label="View ${title}">
      <div class="image">
        ${opts.badge ? `<span class="pkg-badge">${escapeHtml(opts.badge)}</span>` : ""}
        <img src="${img}" alt="${title}" loading="lazy" onerror="this.onerror=null;this.src='images/img-1.jpg';">
      </div>
      <div class="content">
        <h3>${title}</h3>
        ${meta ? `<p class="pkg-meta">${meta}</p>` : ""}
        ${opts.reason ? `<p class="pkg-reason">${escapeHtml(opts.reason)}</p>` : ""}
        ${desc ? `<p>${desc}</p>` : ""}
        <div class="price">${price}</div>
        ${pkg.cancellation ? `<p class="pkg-cancel">${escapeHtml(pkg.cancellation)}</p>` : ""}
        <a class="pkg-explore" href="#">view details</a>
      </div>
    </div>`;
}

// ---------- Package detail modal ----------

function ensureDetailModal() {
  let modal = document.getElementById("pkg-detail-modal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.className = "modal-overlay pkg-detail-overlay";
  modal.id = "pkg-detail-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML = `
    <div class="modal-panel pkg-detail">
      <button class="modal-close" id="pkg-detail-close" aria-label="Close">&times;</button>
      <div class="pkg-detail-body" id="pkg-detail-body"></div>
    </div>`;
  document.body.appendChild(modal);

  function close() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  modal.querySelector("#pkg-detail-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) close();
  });

  return modal;
}

function openPackageDetail(pkg) {
  if (!pkg) return;
  const modal = ensureDetailModal();
  const body = modal.querySelector("#pkg-detail-body");

  const title = escapeHtml(pkg.title || pkg.name || "Travel Package");
  const img = escapeHtml(packageImage(pkg));
  const price = escapeHtml(getPriceLabel(pkg));
  const overview = pkg.overview || pkg.description || "";
  const chips = [
    pkg.duration,
    pkg.groupType,
    pkg.activityType,
    pkg.destination ? capitalize(String(pkg.destination).replace(/-/g, " ")) : ""
  ].filter(Boolean);
  const langs = splitList(pkg.languages);
  const highlights = splitList(pkg.highlights);
  const included = splitList(pkg.included);
  const excluded = splitList(pkg.excluded);

  function listBlock(cls, heading, items) {
    if (!items.length) return "";
    return `<div class="pkg-detail-section ${cls}">
      <h4>${heading}</h4>
      <ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
    </div>`;
  }

  body.innerHTML = `
    <div class="pkg-detail-hero">
      <img src="${img}" alt="${title}" onerror="this.onerror=null;this.src='images/img-1.jpg';">
      <div class="pkg-detail-hero-overlay">
        <h2>${title}</h2>
        ${chips.length ? `<div class="pkg-detail-chips">${chips.map((c) => `<span>${escapeHtml(c)}</span>`).join("")}</div>` : ""}
      </div>
    </div>
    <div class="pkg-detail-main">
      ${overview ? `<div class="pkg-detail-section"><h4>Overview</h4><p>${escapeHtml(overview)}</p></div>` : ""}
      ${listBlock("", "Trip Highlights", highlights)}
      ${listBlock("included", "What's Included", included)}
      ${listBlock("excluded", "Not Included", excluded)}
      ${langs.length ? `<div class="pkg-detail-section"><h4>Live Tour Guide Languages</h4>
        <div class="pkg-detail-tags">${langs.map((l) => `<span>${escapeHtml(l)}</span>`).join("")}</div></div>` : ""}
      ${pkg.cancellation ? `<p class="pkg-cancel">${escapeHtml(pkg.cancellation)}</p>` : ""}
    </div>
    <div class="pkg-detail-footer">
      <div class="pkg-detail-price">${price}<small>per person</small></div>
      <div class="pkg-detail-actions">
        <button class="btn" id="pkg-detail-customize">customize this trip</button>
        <a class="btn" id="pkg-detail-enquire" href="#contact">enquire now</a>
      </div>
    </div>`;

  const customizeBtn = body.querySelector("#pkg-detail-customize");
  customizeBtn.addEventListener("click", () => {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    const opener = document.getElementById("open-customize");
    if (opener) {
      opener.click();
    } else {
      window.location.href = "customize.html";
    }
  });

  const enquire = body.querySelector("#pkg-detail-enquire");
  enquire.addEventListener("click", (e) => {
    const target = document.getElementById("contact");
    if (target) {
      e.preventDefault();
      modal.classList.remove("open");
      document.body.style.overflow = "";
      target.scrollIntoView({ behavior: "smooth" });
    }
  });

  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

document.addEventListener("click", (e) => {
  const card = e.target.closest(".box[data-pkg]");
  if (!card) return;
  const link = e.target.closest("a[href]");
  if (link && !link.classList.contains("pkg-explore")) return;
  e.preventDefault();
  openPackageDetail(PKG_STORE[card.getAttribute("data-pkg")]);
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const card = document.activeElement;
  if (card && card.classList && card.classList.contains("box") && card.getAttribute("data-pkg")) {
    e.preventDefault();
    openPackageDetail(PKG_STORE[card.getAttribute("data-pkg")]);
  }
});

function currentSeason(date) {
  const m = (date || new Date()).getMonth() + 1;
  if (m === 12 || m <= 2) return "winter";
  if (m <= 5) return "summer";
  if (m <= 8) return "monsoon";
  return "autumn";
}

function inferPackageType(pkg) {
  const text = [
    pkg.destination,
    pkg.title || pkg.name,
    pkg.overview || pkg.description || pkg.highlights
  ].join(" ").toLowerCase();
  if (/(waterfall|monsoon|rainforest|rainy|\brain\b)/.test(text)) return "waterfall";
  if (/(backwater|houseboat|kerala|alleppey)/.test(text)) return "backwater";
  if (/(beach|island|goa|\bsea\b|coast|scuba)/.test(text)) return "beach";
  if (/(\bfort\b|palace|heritage|jaipur|rajasthan|temple|monument)/.test(text)) return "heritage";
  if (/(hill|mountain|manali|darjeeling|shimla|snow|valley|trek)/.test(text)) return "hill";
  return "city";
}

const PREFERRED_SEASONS = {
  hill: ["summer", "autumn", "monsoon"],
  beach: ["winter", "autumn"],
  backwater: ["winter", "autumn", "monsoon"],
  heritage: ["winter", "autumn"],
  city: ["winter", "autumn"],
  waterfall: ["monsoon"]
};

const SEASON_REASON = {
  "summer-hill": "Cool mountain escape from the heat",
  "summer-beach": "Off-season beach deals and quiet shores",
  "summer-backwater": "Lush green backwater season",
  "summer-heritage": "Family holiday favourite",
  "summer-city": "Great for summer breaks",
  "summer-waterfall": "Waterfalls starting to swell",
  "winter-beach": "Warm days and calm seas",
  "winter-heritage": "Ideal sightseeing weather",
  "winter-city": "Comfortable sightseeing weather",
  "winter-backwater": "Best time for backwaters",
  "winter-hill": "Crisp air and clear views",
  "winter-waterfall": "Cool, clear waterfall trails",
  "monsoon-waterfall": "Waterfalls at peak flow",
  "monsoon-hill": "Monsoon greenery, fewer crowds",
  "monsoon-backwater": "Backwaters in full bloom",
  "monsoon-city": "Rainy-season value deals",
  "autumn-hill": "Clear skies and crisp air",
  "autumn-heritage": "Festive season in Rajasthan",
  "autumn-city": "Comfortable sightseeing weather",
  "autumn-beach": "Warm days and calm seas",
  "autumn-backwater": "Calm and scenic backwaters",
  "autumn-waterfall": "Post-monsoon waterfall flow"
};

function packagePopularity(pkg) {
  if (pkg.popularity != null) return Number(pkg.popularity) || 0;
  if (pkg.rating != null) return Number(pkg.rating) * 20;
  if (pkg.bookings != null) return Math.min(Number(pkg.bookings) || 0, 200) * 0.5;
  return 50;
}

function packageSeasonScore(pkg, season) {
  const type = inferPackageType(pkg);
  const inSeason = (PREFERRED_SEASONS[type] || []).includes(season);
  const featured = pkg.featured ? 60 : 0;
  return (inSeason ? 100 : 0) + featured + packagePopularity(pkg);
}

function packageSeasonReason(pkg, season) {
  return SEASON_REASON[season + "-" + inferPackageType(pkg)] || "In season right now";
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

async function loadPackages(limitCount) {
  const db = getFirestore();
  let query = db.collection("packages");
  if (limitCount) query = query.limit(limitCount);
  const snap = await query.get();
  const pkgs = [];
  snap.forEach((doc) => pkgs.push(Object.assign({ id: doc.id }, doc.data())));
  pkgs.sort((a, b) => {
    const ta = (a.title || a.name || "").toLowerCase();
    const tb = (b.title || b.name || "").toLowerCase();
    return ta.localeCompare(tb);
  });
  return pkgs;
}

function renderPackagesInto(container, packages, emptyMessage) {
  if (!packages.length) {
    container.innerHTML = emptyMessage
      ? `<p class="empty-state">${emptyMessage}</p>`
      : `<p class="empty-state">
      No packages found in Firestore yet.
      Please <a href="seed.html">open the seed page</a> to upload package data.
    </p>`;
    return;
  }
  container.innerHTML = packages.map((p) => renderPackageCard(p)).join("");
}

function pkgDurationDays(pkg) {
  const m = String(pkg.duration || "").match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}

function matchesPriceBucket(pkg, bucket) {
  if (!bucket) return true;
  const p = pkg.priceMin != null ? Number(pkg.priceMin) : parsePrice(pkg.actualPrice || pkg.price);
  if (p == null || isNaN(p)) return false;
  if (bucket === "under5k") return p < 5000;
  if (bucket === "5k-10k") return p >= 5000 && p < 10000;
  if (bucket === "10k-20k") return p >= 10000 && p < 20000;
  if (bucket === "over20k") return p >= 20000;
  return true;
}

function matchesDurationBucket(pkg, bucket) {
  if (!bucket) return true;
  const d = pkgDurationDays(pkg);
  if (d == null) return false;
  if (bucket === "short") return d <= 3;
  if (bucket === "medium") return d >= 4 && d <= 6;
  if (bucket === "long") return d >= 7;
  return true;
}

async function mountPopularPackages(container, count) {
  if (!isFirebaseConfigured() || !container) return;

  const season = currentSeason();
  const seasonLabel = capitalize(season);
  const heading = document.getElementById("season-label");
  const note = document.getElementById("top-picks-note");
  if (heading) heading.textContent = seasonLabel;
  if (note) {
    note.textContent = "Handpicked for " + seasonLabel.toLowerCase() +
      " travel, popularity and the best time to book \u2014 updated automatically.";
  }

  try {
    const pkgs = await loadPackages();
    if (!pkgs.length) return;

    const ranked = pkgs
      .map((pkg) => ({
        pkg: pkg,
        score: packageSeasonScore(pkg, season),
        inSeason: (PREFERRED_SEASONS[inferPackageType(pkg)] || []).includes(season)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, count || 3);

    container.innerHTML = ranked
      .map((r) =>
        renderPackageCard(r.pkg, {
          badge: r.inSeason ? "Best in " + seasonLabel : "Popular pick",
          reason: packageSeasonReason(r.pkg, season)
        })
      )
      .join("");
  } catch (err) {
    console.warn("Popular packages could not be loaded from Firestore:", err);
  }
}

function buildPackageToolbar(container, packages) {
  const destinations = Array.from(
    new Set(packages.map((p) => (p.destination || "").trim()).filter(Boolean))
  ).sort();

  const toolbar = document.createElement("div");
  toolbar.className = "pkg-toolbar";
  toolbar.innerHTML = `
    <div class="pkg-toolbar-search">
      <i class="fas fa-search"></i>
      <input type="search" data-pkg-search placeholder="Search packages..." aria-label="Search packages">
    </div>
    <select data-pkg-dest aria-label="Destination">
      <option value="">All destinations</option>
      ${destinations.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(capitalize(d.replace(/-/g, " ")))}</option>`).join("")}
    </select>
    <select data-pkg-price aria-label="Price range">
      <option value="">Any price</option>
      <option value="under5k">Under Rs 5,000</option>
      <option value="5k-10k">Rs 5,000 - 10,000</option>
      <option value="10k-20k">Rs 10,000 - 20,000</option>
      <option value="over20k">Rs 20,000+</option>
    </select>
    <select data-pkg-duration aria-label="Duration">
      <option value="">Any duration</option>
      <option value="short">1 - 3 days</option>
      <option value="medium">4 - 6 days</option>
      <option value="long">7+ days</option>
    </select>
    <select data-pkg-sort aria-label="Sort by">
      <option value="recommended">Recommended</option>
      <option value="popular">Most popular</option>
      <option value="price-asc">Price: low to high</option>
      <option value="price-desc">Price: high to low</option>
      <option value="duration-asc">Duration: short to long</option>
      <option value="name">Name: A - Z</option>
    </select>
    <button type="button" class="pkg-reset" data-pkg-reset>Reset</button>
    <span class="pkg-count" data-pkg-count></span>`;

  container.parentNode.insertBefore(toolbar, container);

  const search = toolbar.querySelector("[data-pkg-search]");
  const dest = toolbar.querySelector("[data-pkg-dest]");
  const price = toolbar.querySelector("[data-pkg-price]");
  const duration = toolbar.querySelector("[data-pkg-duration]");
  const sort = toolbar.querySelector("[data-pkg-sort]");
  const count = toolbar.querySelector("[data-pkg-count]");
  const reset = toolbar.querySelector("[data-pkg-reset]");
  const season = currentSeason();

  function priceOf(pkg) {
    return pkg.priceMin != null ? Number(pkg.priceMin) : parsePrice(pkg.actualPrice || pkg.price);
  }

  function apply() {
    const q = search.value.trim().toLowerCase();
    let list = packages.filter((pkg) => {
      if (q) {
        const hay = [pkg.title, pkg.name, pkg.destination, pkg.overview, pkg.description]
          .filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (dest.value && (pkg.destination || "").trim() !== dest.value) return false;
      if (!matchesPriceBucket(pkg, price.value)) return false;
      if (!matchesDurationBucket(pkg, duration.value)) return false;
      return true;
    });

    const byPrice = (pkg) => {
      const v = priceOf(pkg);
      return v == null || isNaN(v) ? Infinity : v;
    };

    list.sort((a, b) => {
      switch (sort.value) {
        case "popular": return packagePopularity(b) - packagePopularity(a);
        case "price-asc": return byPrice(a) - byPrice(b);
        case "price-desc": return byPrice(b) - byPrice(a);
        case "duration-asc": return (pkgDurationDays(a) || 99) - (pkgDurationDays(b) || 99);
        case "name": return String(a.title || "").localeCompare(String(b.title || ""));
        default: return packageSeasonScore(b, season) - packageSeasonScore(a, season);
      }
    });

    count.textContent = list.length + (list.length === 1 ? " package" : " packages");
    renderPackagesInto(container, list, "No packages match your filters. Try widening your search.");
  }

  search.addEventListener("input", apply);
  [dest, price, duration, sort].forEach((el) => el.addEventListener("change", apply));
  reset.addEventListener("click", () => {
    search.value = "";
    dest.value = "";
    price.value = "";
    duration.value = "";
    sort.value = "recommended";
    apply();
  });

  apply();
}

async function mountAllPackages(container) {
  const loading = document.createElement("p");
  loading.className = "empty-state";
  loading.textContent = "Loading packages...";
  container.innerHTML = "";
  container.appendChild(loading);

  if (!isFirebaseConfigured()) {
    container.innerHTML = `<p class="empty-state">
      Firebase is not configured yet. Add your config to
      <code>js/firebase-config.js</code>, then use the
      <a href="seed.html">seed page</a> to upload packages.
    </p>`;
    return;
  }

  try {
    const pkgs = await loadPackages();
    buildPackageToolbar(container, pkgs);
  } catch (err) {
    console.error("Failed to load packages:", err);
    container.innerHTML = `<p class="empty-state">
      Could not load packages from Firestore. Check your security rules and internet connection.
    </p>`;
  }
}

// ---------- Traveller reviews carousel ----------

function mountReviews(container) {
  if (!container) return;
  const reviews = typeof TRAVELLER_REVIEWS !== "undefined" ? TRAVELLER_REVIEWS : [];
  if (!reviews.length) {
    const section = container.closest("section");
    if (section) section.style.display = "none";
    return;
  }

  const stars = (n) => {
    let out = "";
    for (let i = 1; i <= 5; i++) {
      out += `<i class="fas fa-star${i <= Math.round(n) ? "" : " star-off"}"></i>`;
    }
    return out;
  };

  container.innerHTML = `
    <div class="reviews-track" data-reviews-track>
      ${reviews.map((r) => `
        <article class="review-card">
          <div class="review-stars">${stars(r.rating || 5)}</div>
          <p class="review-text">${escapeHtml(r.text)}</p>
          <div class="review-person">
            <span class="review-avatar">${escapeHtml((r.name || "T").charAt(0))}</span>
            <span class="review-meta">
              <strong>${escapeHtml(r.name)}</strong>
              <small>${escapeHtml([r.city, r.package].filter(Boolean).join(" \u00b7 "))}</small>
            </span>
          </div>
        </article>`).join("")}
    </div>
    <button type="button" class="reviews-nav prev" data-reviews-prev aria-label="Previous reviews">
      <i class="fas fa-chevron-left"></i>
    </button>
    <button type="button" class="reviews-nav next" data-reviews-next aria-label="Next reviews">
      <i class="fas fa-chevron-right"></i>
    </button>`;

  const track = container.querySelector("[data-reviews-track]");
  const step = () => {
    const card = track.querySelector(".review-card");
    return card ? card.getBoundingClientRect().width + 20 : 340;
  };

  container.querySelector("[data-reviews-prev]").addEventListener("click", () => {
    track.scrollBy({ left: -step(), behavior: "smooth" });
  });
  container.querySelector("[data-reviews-next]").addEventListener("click", () => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 5) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step(), behavior: "smooth" });
    }
  });

  let paused = false;
  container.addEventListener("mouseenter", () => { paused = true; });
  container.addEventListener("mouseleave", () => { paused = false; });
  container.addEventListener("focusin", () => { paused = true; });
  container.addEventListener("focusout", () => { paused = false; });

  let timer = setInterval(() => {
    if (paused) return;
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 5) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step(), behavior: "smooth" });
    }
  }, 5500);
  window.addEventListener("beforeunload", () => clearInterval(timer));
}

function buildCuratedPackages() {
  return [
    {
      id: "curated-manali",
      title: "Manali Package",
      destination: "manali",
      image: "images/img-1.jpg",
      duration: "5D / 4N",
      priceMin: 5999,
      priceMax: 8999,
      popularity: 88,
      description: "Kullu Manali Shimla has always been a very popular destination for old and young travelers as well as newly married couples who look for the cheapest Manali tour packages and honeymoon packages."
    },
    {
      id: "curated-goa",
      title: "Goa Package",
      destination: "goa",
      image: "images/img-2.jpg",
      duration: "4D / 3N",
      priceMin: 7999,
      priceMax: 12999,
      popularity: 92,
      description: "Baga is one of the most popular beaches of Goa, famous for its nightlife and a range of water sports you can try your hands at."
    },
    {
      id: "curated-delhi",
      title: "Delhi Package",
      destination: "delhi",
      image: "images/img-3.jpg",
      duration: "3D / 2N",
      priceMin: 2999,
      priceMax: 8999,
      popularity: 74,
      description: "Boasting cultural diversity and rich heritage, Delhi is home to several temples, tombs, gardens, forts, museums and more."
    },
    {
      id: "curated-jaipur",
      title: "Jaipur Package",
      destination: "jaipur",
      image: "images/img-4.jpg",
      duration: "4D / 3N",
      priceMin: 11999,
      priceMax: 15999,
      popularity: 70,
      description: "We organise Jaipur and Rajasthan tours that offer incredible attractions like forts and palaces, deserts, traditional villages, camel safaris and hill stations."
    },
    {
      id: "curated-kerala",
      title: "Kerala Package",
      destination: "kerala",
      image: "images/img-5.jpg",
      duration: "6D / 5N",
      priceMin: 4999,
      priceMax: 9999,
      popularity: 80,
      description: "A trip to Kerala is always an experience through greenery to the hills and its climate. Browse through our hand-picked Kerala tour packages."
    },
    {
      id: "curated-darjeeling",
      title: "Darjeeling Package",
      destination: "darjeeling",
      image: "images/img-6.jpg",
      duration: "5D / 4N",
      priceMin: 20000,
      priceMax: 25000,
      popularity: 64,
      description: "A trip to Darjeeling will include a ride on the famous Himalayan Railway, a visit to Tiger Hill, or a tour of the stunning landscaped gardens here."
    }
  ];
}

function buildDelhiPackages(csvText) {
  const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
  const rows = parsed.data || [];
  const pkgs = [];

  rows.forEach((row, i) => {
    const title = (row["Title"] || "").trim();
    if (!title) return;

    pkgs.push({
      id: "delhi-" + (row["ID's"] || i),
      title: title,
      destination: "delhi",
      image: (row["Image Links"] || "").trim() || undefined,
      duration: (row["Duration"] || "").trim(),
      groupType: (row["Group Type"] || "").trim(),
      activityType: (row["Activity Type"] || "").trim(),
      overview: (row["Trip Overview"] || "").trim().slice(0, 600),
      highlights: (row["Highlights"] || "").trim(),
      included: (row["Included"] || "").trim().slice(0, 400),
      excluded: (row["Excluded"] || "").trim().slice(0, 300),
      languages: (row["Live Tour Guide Languages"] || "").trim(),
      priceMin: parsePrice(row["Actual Price"]),
      priceMax: parsePrice(row["Old Price"]),
      cancellation: (row["Free Cancellation"] || "").trim()
    });
  });

  return pkgs;
}

async function seedPackages(docs, onProgress) {
  const db = getFirestore();
  const CHUNK = 450;
  let added = 0;

  for (let i = 0; i < docs.length; i += CHUNK) {
    const chunk = docs.slice(i, i + CHUNK);
    const batch = db.batch();
    chunk.forEach((doc) => {
      let ref;
      if (typeof doc.id === "string" && /^[A-Za-z0-9_-]+$/.test(doc.id)) {
        ref = db.collection("packages").doc(doc.id);
      } else {
        ref = db.collection("packages").doc();
      }
      const { id, ...data } = doc;
      batch.set(ref, Object.assign({ createdAt: firebase.firestore.FieldValue.serverTimestamp() }, data));
    });
    await batch.commit();
    added += chunk.length;
    if (onProgress) onProgress(added, docs.length);
  }

  return added;
}

async function addMessage(message) {
  const db = getFirestore();
  await db.collection("messages").add(Object.assign({ createdAt: firebase.firestore.FieldValue.serverTimestamp() }, message));
}

async function addCustomRequest(request) {
  const db = getFirestore();
  const payload = Object.assign({ createdAt: firebase.firestore.FieldValue.serverTimestamp() }, request);
  const user = firebase.auth().currentUser;
  if (user) payload.uid = user.uid;
  await db.collection("custom_requests").add(payload);
}