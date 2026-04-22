/* ============================================
   i18n — 轻量级双语切换系统
   ============================================ */

window.AURA = window.AURA || {};

AURA.i18n = (() => {
  let currentLang = 'zh';
  let translations = {};

  /* 加载翻译字典 */
  async function load() {
    try {
      const res = await fetch('./data/translations.json');
      translations = await res.json();
    } catch (e) {
      console.warn('i18n: 翻译文件加载失败，使用内联默认值');
    }
  }

  /* 检测用户语言偏好 */
  function detectLang() {
    const saved = localStorage.getItem('aura-lang');
    if (saved) return saved;
    return navigator.language.startsWith('zh') ? 'zh' : 'en';
  }

  /* 应用翻译到所有标记元素 */
  function apply(lang) {
    currentLang = lang;
    localStorage.setItem('aura-lang', lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

    const dict = translations[lang] || {};
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    /* 更新切换按钮文本 */
    const btn = document.getElementById('lang-btn');
    if (btn) btn.textContent = lang === 'zh' ? 'EN' : '中';

    /* 通知其他模块语言已切换 */
    document.dispatchEvent(new CustomEvent('langChanged', { detail: lang }));
  }

  /* 切换语言 */
  function toggle() {
    apply(currentLang === 'zh' ? 'en' : 'zh');
  }

  /* 获取当前翻译文本 */
  function t(key) {
    const dict = translations[currentLang] || {};
    return dict[key] || key;
  }

  /* 初始化 */
  async function init() {
    await load();
    const lang = detectLang();
    apply(lang);
  }

  return { init, toggle, t, getLang: () => currentLang };
})();
