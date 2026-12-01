const navbar = document.querySelector('.header .navbar');

const menuBtn = document.querySelector('#menu-btn');
if (menuBtn) {
  menuBtn.onclick = () => navbar.classList.add('active');
}
const navClose = document.querySelector('#nav-close');
if (navClose) {
  navClose.onclick = () => navbar.classList.remove('active');
}

const searchBtn = document.getElementById('search-btn');
const closeSearch = document.getElementById('close-search');
const searchForm = document.querySelector('.search-form');

if (searchBtn && closeSearch && searchForm) {
  searchBtn.addEventListener('click', () => {
    searchForm.classList.add('active');
  });
  closeSearch.addEventListener('click', () => {
    searchForm.classList.remove('active');
  });
}

window.onscroll = () => {
  if (navbar) navbar.classList.remove('active');
  const header = document.querySelector('.header');
  if (!header) return;
  if (window.scrollY > 0) {
    header.classList.add('active');
  } else {
    header.classList.remove('active');
  }
};
window.onload = () => {
  const header = document.querySelector('.header');
  if (!header) return;
  if (window.scrollY > 0) {
    header.classList.add('active');
  } else {
    header.classList.remove('active');
  }
};

const ctaTop = document.querySelector('#ctaTop');

function debounce(fn, delay) {
  let timer;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

window.addEventListener("scroll", debounce(() => {
  if (!ctaTop) return;
  if (window.scrollY > 300) {
    ctaTop.classList.add("show");
  } else {
    ctaTop.classList.remove("show");
  }
}, 100));

if (ctaTop) {
  ctaTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

function initHeaderSearch() {
  const overlay = document.querySelector(".search-form");
  const input = document.getElementById("search-box");
  if (!overlay || !input) return;

  const form = overlay.querySelector("form");
  const grids = () =>
    Array.from(document.querySelectorAll("#popular-packages, #all-packages, [data-package-grid]"));

  function apply(q) {
    q = (q || "").trim().toLowerCase();
    let found = 0;
    grids().forEach((grid) => {
      let visible = 0;
      grid.querySelectorAll(".box[data-pkg]").forEach((box) => {
        const match = !q || box.textContent.toLowerCase().includes(q);
        box.style.display = match ? "" : "none";
        if (match) visible++;
      });
      let note = grid.querySelector(".search-empty");
      if (q && visible === 0) {
        if (!note) {
          note = document.createElement("p");
          note.className = "empty-state search-empty";
          grid.appendChild(note);
        }
        note.textContent = 'No packages match "' + q + '". Try another destination.';
      } else if (note) {
        note.remove();
      }
      found += visible;
    });
    return found;
  }

  function runSearch() {
    const q = input.value;
    const toolbarInput = document.querySelector("[data-pkg-search]");
    if (toolbarInput) {
      toolbarInput.value = q;
      toolbarInput.dispatchEvent(new Event("input", { bubbles: true }));
    } else {
      apply(q);
    }
    overlay.classList.remove("active");
    const target =
      document.getElementById("popular-packages") ||
      document.getElementById("all-packages") ||
      document.querySelector("[data-package-grid]");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  input.addEventListener("input", () => apply(input.value));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runSearch();
    }
  });
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runSearch();
    });
  }
}

initHeaderSearch();