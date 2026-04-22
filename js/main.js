/* ============================================
   Main — 初始化 · 导航 · 滚动动画
   ============================================ */
window.AURA = window.AURA || {};

(() => {
  /* ---------- Intersection Observer 滚动入场动画 ---------- */
  AURA.observeReveals = () => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(el => {
      if (!el.classList.contains('visible')) {
        observer.observe(el);
      }
    });
  };

  /* ---------- 导航滚动效果 ---------- */
  function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          nav.classList.toggle('scrolled', window.scrollY > 60);
          ticking = false;
        });
        ticking = true;
      }
    });

    /* 移动端菜单 */
    const hamburger = document.querySelector('.nav-hamburger');
    const navRight = document.querySelector('.nav-right');
    if (hamburger && navRight) {
      hamburger.addEventListener('click', () => {
        navRight.classList.toggle('open');
      });
      /* 点击链接后关闭 */
      navRight.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => navRight.classList.remove('open'));
      });
    }
  }

  /* ---------- Hero 引导页进入效果 ---------- */
  function initHeroOverlay() {
    const hero = document.getElementById('hero');
    const indicator = document.querySelector('.scroll-indicator');
    if (!hero) return;

    // Lock body scroll initially
    document.body.style.overflow = 'hidden';

    const enterGallery = () => {
      hero.classList.add('hidden');
      document.body.style.overflow = ''; // Unlock scroll
      window.scrollTo(0, 0); // Ensure at top
      
      // Prevent p5.js from rendering hero indefinitely
      if (AURA.heroSketch && AURA.heroSketch.noLoop) {
        setTimeout(() => AURA.heroSketch.noLoop(), 1000);
      }
    };

    if (indicator) {
      indicator.addEventListener('click', enterGallery);
    }
    
    // Optional: allow scrolling down to trigger enter
    window.addEventListener('wheel', (e) => {
      if (e.deltaY > 0 && !hero.classList.contains('hidden')) {
        enterGallery();
      }
    }, { once: true });
    
    // Optional: allow touch swipe up to trigger enter
    let touchStartY = 0;
    window.addEventListener('touchstart', e => touchStartY = e.touches[0].clientY);
    window.addEventListener('touchend', e => {
      if (touchStartY - e.changedTouches[0].clientY > 50 && !hero.classList.contains('hidden')) {
        enterGallery();
      }
    }, { once: true });
  }

  /* ---------- 生成艺术区域可见性检测 ---------- */
  function initArtVisibility() {
    const artSection = document.getElementById('generative-art');
    if (!artSection || !AURA.artControls) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        AURA.artControls.setActive(entry.isIntersecting);
      });
    }, { threshold: 0.05 });

    observer.observe(artSection);
  }

  /* ---------- 生成艺术控制按钮 ---------- */
  function initArtControls() {
    const regenBtn = document.getElementById('art-regenerate');
    if (regenBtn && AURA.artControls) {
      regenBtn.addEventListener('click', () => {
        AURA.artControls.regenerate();
      });
    }
  }

  /* ---------- 滚动指示器 (已移至 initHeroOverlay) ---------- */
  function initScrollIndicator() {
    // Logic moved to initHeroOverlay
  }

  /* ---------- 平滑锚点滚动 ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ---------- 启动 ---------- */
  async function init() {
    /* 初始化双语系统 */
    await AURA.i18n.init();

    /* 渲染项目卡片 */
    AURA.projects.render();

    /* 初始化 p5.js 实例 */
    if (AURA.heroSketch) new p5(AURA.heroSketch);
    if (AURA.artSketch) {
      new p5(AURA.artSketch);
      /* 延迟初始化 seed 显示 */
      setTimeout(() => {
        if (AURA.artControls) AURA.artControls.updateSeedDisplay();
      }, 100);
    }

    /* 初始化交互 */
    initNav();
    initHeroOverlay();
    // initScrollIndicator(); // replaced by hero overlay
    initSmoothScroll();
    AURA.observeReveals();

    /* 延迟初始化生成艺术可见性检测 */
    setTimeout(() => {
      initArtVisibility();
      initArtControls();
    }, 200);

    /* 语言切换按钮 */
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => AURA.i18n.toggle());
    }
  }

  /* DOM Ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
