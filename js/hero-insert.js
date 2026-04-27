window.AURA = window.AURA || {};

(() => {
  function initNav() {
    const nav = document.querySelector(".main-hero-insert .nav");
    if (!nav) return;

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      window.requestAnimationFrame(() => {
        nav.classList.toggle("scrolled", window.scrollY > 60);
        ticking = false;
      });
      ticking = true;
    });

    const hamburger = document.querySelector(".main-hero-insert .nav-hamburger");
    const navRight = document.querySelector(".main-hero-insert .nav-right");
    if (hamburger && navRight) {
      hamburger.addEventListener("click", () => {
        navRight.classList.toggle("open");
      });

      navRight.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => navRight.classList.remove("open"));
      });
    }
  }

  function initHeroScroll() {
    const indicator = document.querySelector(".main-hero-insert .scroll-indicator");
    const target = document.querySelector(".work-nav, .v2-nav");
    if (!indicator || !target) return;

    indicator.addEventListener("click", () => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function init() {
    if (AURA.i18n) {
      await AURA.i18n.init();
    }

    if (AURA.heroSketch && typeof p5 !== "undefined" && document.getElementById("hero-canvas")) {
      new p5(AURA.heroSketch);
    }

    initNav();
    initHeroScroll();

    const langBtn = document.getElementById("lang-btn");
    if (langBtn && AURA.i18n) {
      langBtn.addEventListener("click", () => AURA.i18n.toggle());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
