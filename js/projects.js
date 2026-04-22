/* ============================================
   Projects — 项目数据 & 卡片渲染
   ============================================ */
window.AURA = window.AURA || {};

AURA.projects = (() => {
  const data = [
    {
      id: 'twentyone-lab',
      title: { zh: '21 Lab', en: '21 Lab' },
      tags: [
        { label: { zh: 'AI Web App', en: 'AI Web App' }, type: 'primary' },
        { label: { zh: '全栈开发', en: 'Full-Stack' }, type: 'secondary' }
      ],
      description: {
        zh: '一个从支付到账号全功能闭环的心理测试网站。基于经典心理学框架，将严肃的心理学测量转化为沉浸式的视觉体验。',
        en: 'A fully-featured psychological testing platform with end-to-end payment and account systems. Transforming rigorous measurement into immersive visual experiences.'
      },
      links: [{ type: 'visit', url: '#' }, { type: 'github', url: '#' }],
      gradient: 'linear-gradient(135deg, #1a1040, #2d1b69, #1e3a5f)',
      pattern: 'radial-gradient(circle at 70% 30%, rgba(108,99,255,0.2), transparent 50%)'
    },
    {
      id: 'deep-sea',
      title: { zh: '深海人格 · 深海测试', en: 'Deep Sea Personality' },
      tags: [
        { label: { zh: 'AI Web App', en: 'AI Web App' }, type: 'primary' },
        { label: { zh: '交互设计', en: 'Interactive Design' }, type: 'secondary' }
      ],
      description: {
        zh: '基于大五人格模型的深海人格测试。在幽蓝的深海世界中，探索你的性格对应的深海生物——每一次选择，都是潜入内心深处的旅程。',
        en: 'A deep-sea personality test built on the Big Five model. Explore which deep-sea creature mirrors your personality in an immersive underwater world.'
      },
      links: [{ type: 'visit', url: '#' }],
      gradient: 'linear-gradient(135deg, #0a1628, #0d2847, #0a3d5c)',
      pattern: 'radial-gradient(circle at 30% 70%, rgba(78,205,196,0.15), transparent 50%)'
    },
    {
      id: 'brand-engine',
      title: { zh: '品牌叙事引擎', en: 'Brand Narrative Engine' },
      tags: [
        { label: { zh: 'AI 应用', en: 'AI App' }, type: 'primary' },
        { label: { zh: '品牌设计', en: 'Brand Design' }, type: 'secondary' }
      ],
      description: {
        zh: '利用 AI 将品牌原始资料转化为高影响力的视觉提案。从市场洞察到设计输出，一站式完成品牌故事的数字化表达。',
        en: 'Leveraging AI to transform raw brand materials into high-impact visual proposals. A complete pipeline for digital brand storytelling.'
      },
      links: [{ type: 'github', url: '#' }],
      gradient: 'linear-gradient(135deg, #2a1530, #3d1f4e, #4a2040)',
      pattern: 'radial-gradient(circle at 60% 40%, rgba(200,100,255,0.12), transparent 50%)'
    },
    {
      id: 'algo-verses',
      title: { zh: '算法之诗', en: 'Algorithmic Verses' },
      tags: [
        { label: { zh: '生成艺术', en: 'Generative Art' }, type: 'primary' },
        { label: { zh: 'p5.js', en: 'p5.js' }, type: 'secondary' }
      ],
      description: {
        zh: '一组基于算法哲学的生成式视觉实验。流场、粒子系统、分形几何——用代码书写的视觉诗篇。',
        en: 'Generative visual experiments rooted in algorithmic philosophy. Flow fields, particle systems, fractal geometry — visual poems written in code.'
      },
      links: [{ type: 'demo', url: '#generative-art' }, { type: 'github', url: '#' }],
      gradient: 'linear-gradient(135deg, #0a2020, #143030, #0a2828)',
      pattern: 'radial-gradient(circle at 50% 50%, rgba(78,205,196,0.15), transparent 50%)'
    },
    {
      id: 'portfolio-meta',
      title: { zh: '作品集 · 元项目', en: 'Portfolio · Meta' },
      tags: [
        { label: { zh: 'Web 开发', en: 'Web Dev' }, type: 'primary' },
        { label: { zh: '创意编码', en: 'Creative Coding' }, type: 'secondary' }
      ],
      description: {
        zh: '你正在浏览的这个网站。集成 p5.js 生成式背景与双语支持，是技术能力与审美品味的直接体现。',
        en: 'The very site you\'re browsing. Integrating p5.js generative backgrounds with bilingual support.'
      },
      links: [{ type: 'github', url: '#' }],
      gradient: 'linear-gradient(135deg, #151520, #1e1e30, #1a1a28)',
      pattern: 'radial-gradient(circle at 40% 60%, rgba(108,99,255,0.1), transparent 50%)'
    }
  ];

  const icons = {
    visit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A10.63 10.63 0 0112 6.844c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>',
    demo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>'
  };

  function renderCard(project, lang) {
    const title = project.title[lang];
    const desc = project.description[lang];
    const tagsHTML = project.tags.map(t => {
      const cls = t.type === 'secondary' ? 'card-tag secondary' : 'card-tag';
      return `<span class="${cls}">${t.label[lang]}</span>`;
    }).join('');

    const linksHTML = project.links.map(link => {
      const icon = icons[link.type] || icons.visit;
      const text = AURA.i18n.t('project.' + link.type);
      const target = link.url.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
      return `<a href="${link.url}" class="card-link"${target}>${icon}<span>${text}</span></a>`;
    }).join('');

    return `<article class="project-card reveal" id="project-${project.id}">
      <div class="card-visual">
        <div class="card-visual-bg" style="background:${project.gradient};position:relative;">
          <div style="position:absolute;inset:0;background:${project.pattern};"></div>
        </div>
        <div class="card-visual-overlay"></div>
      </div>
      <div class="card-body">
        <div class="card-tags">${tagsHTML}</div>
        <h3 class="card-title">${title}</h3>
        <p class="card-description">${desc}</p>
        <div class="card-links">${linksHTML}</div>
      </div>
    </article>`;
  }

  function render(lang) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    lang = lang || AURA.i18n.getLang();
    grid.innerHTML = data.map(p => renderCard(p, lang)).join('');
    if (AURA.observeReveals) AURA.observeReveals();
  }

  document.addEventListener('langChanged', e => render(e.detail));
  return { render, data };
})();
