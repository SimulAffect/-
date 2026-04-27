(() => {
  const cases = {
    "21-lab": {
      index: "01 / AI WEB APP",
      title: "21 Lab",
      summary: "面向心理测评体验的完整产品闭环，从进入测试到结果解释、账户与付费流程形成统一叙事。",
      position: "心理测评平台",
      role: "产品结构、交互路径、前端实现",
      method: "Web 应用、账户流程、结果页系统",
      output: "可浏览的完整体验原型",
      media: "media-21lab"
    },
    "deep-sea": {
      index: "02 / INTERACTIVE TEST",
      title: "Deep Sea Personality",
      summary: "以深海作为人格隐喻，将测评问题、选择反馈与结果呈现整理成沉浸式浏览体验。",
      position: "人格互动体验",
      role: "叙事结构、视觉系统、交互动效",
      method: "人格模型、状态反馈、层级化结果",
      output: "完整测试路径与结果页",
      media: "media-deepsea"
    },
    "brand-engine": {
      index: "03 / AI TOOL",
      title: "Brand Narrative Engine",
      summary: "把品牌原始材料转译为策略线索、叙事结构与视觉提案，形成更稳定的创意生产流程。",
      position: "品牌叙事工具",
      role: "AI 工作流、信息架构、提案结构",
      method: "材料整理、策略生成、视觉输出",
      output: "AI 辅助品牌方案系统",
      media: "media-brand"
    },
    "algo-verses": {
      index: "04 / GENERATIVE ART",
      title: "Algorithmic Verses",
      summary: "以流场、粒子与参数化构图生成可交互视觉，探索算法语言中的节奏与秩序。",
      position: "生成艺术实验",
      role: "创意编程、视觉调参、交互实现",
      method: "p5.js、噪声场、粒子系统",
      output: "可交互生成视觉",
      media: "media-algo"
    },
    "portfolio-meta": {
      index: "05 / PORTFOLIO SYSTEM",
      title: "Portfolio Meta",
      summary: "作品集本身作为一次前端系统与审美表达实验，整合动态背景、多语言与作品叙事。",
      position: "作品集系统",
      role: "页面设计、前端实现、视觉方向",
      method: "HTML/CSS、p5.js、模块化脚本",
      output: "个人作品集站点",
      media: "media-portfolio"
    }
  };

  const mediaTemplates = {
    "media-21lab": `
      <div class="media-art media-21lab" aria-hidden="true">
        <span class="orb orb-a"></span><span class="orb orb-b"></span>
        <span class="route route-a"></span><span class="route route-b"></span>
        <span class="metric metric-a"></span><span class="metric metric-b"></span>
      </div>`,
    "media-deepsea": `
      <div class="media-art media-deepsea" aria-hidden="true">
        <span class="orb orb-a"></span><span class="orb orb-b"></span>
        <span class="route route-a"></span><span class="route route-b"></span>
        <span class="metric metric-a"></span><span class="metric metric-b"></span>
      </div>`,
    "media-brand": `
      <div class="media-art media-brand" aria-hidden="true">
        <span class="orb orb-a"></span><span class="orb orb-b"></span>
        <span class="route route-a"></span><span class="route route-b"></span>
        <span class="metric metric-a"></span><span class="metric metric-b"></span>
      </div>`,
    "media-algo": `
      <div class="media-art media-algo" aria-hidden="true">
        <span class="orb orb-a"></span><span class="orb orb-b"></span>
        <span class="route route-a"></span><span class="route route-b"></span>
        <span class="metric metric-a"></span><span class="metric metric-b"></span>
      </div>`,
    "media-portfolio": `
      <div class="media-art media-portfolio" aria-hidden="true">
        <span class="orb orb-a"></span><span class="orb orb-b"></span>
        <span class="route route-a"></span><span class="route route-b"></span>
        <span class="metric metric-a"></span><span class="metric metric-b"></span>
      </div>`
  };

  const fields = {
    index: document.getElementById("active-index"),
    title: document.getElementById("active-title"),
    summary: document.getElementById("active-summary"),
    position: document.getElementById("active-position"),
    role: document.getElementById("active-role"),
    method: document.getElementById("active-method"),
    output: document.getElementById("active-output"),
    media: document.getElementById("case-media")
  };

  function setActiveCase(id) {
    const item = cases[id];
    if (!item) return;

    fields.index.textContent = item.index;
    fields.title.textContent = item.title;
    fields.summary.textContent = item.summary;
    fields.position.textContent = item.position;
    fields.role.textContent = item.role;
    fields.method.textContent = item.method;
    fields.output.textContent = item.output;
    fields.media.innerHTML = mediaTemplates[item.media];

    document.querySelectorAll(".case-row").forEach((row) => {
      const active = row.dataset.case === id;
      row.classList.toggle("active", active);
      row.setAttribute("aria-pressed", String(active));
    });
  }

  document.querySelectorAll(".case-row").forEach((row) => {
    row.setAttribute("aria-pressed", String(row.classList.contains("active")));
    row.addEventListener("click", () => setActiveCase(row.dataset.case));
    row.addEventListener("mouseenter", () => {
      if (window.matchMedia("(pointer: fine)").matches) {
        setActiveCase(row.dataset.case);
      }
    });
  });

  function initBambooSketch() {
    const container = document.getElementById("bamboo-canvas");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!container || typeof p5 === "undefined") return;

    new p5((p) => {
      let culms = [];
      let leaves = [];
      let width = 0;
      let height = 0;

      function buildScene() {
        width = container.offsetWidth || window.innerWidth;
        height = container.offsetHeight || window.innerHeight;
        culms = [];
        leaves = [];
        p.randomSeed(2404);
        p.noiseSeed(2404);

        const culmCount = Math.max(8, Math.floor(width / 150));
        for (let i = 0; i < culmCount; i += 1) {
          const x = p.map(i, 0, Math.max(1, culmCount - 1), -80, width + 80) + p.random(-34, 34);
          const baseWeight = p.random(1.4, 3.4);
          const lean = p.random(-0.08, 0.08);
          const phase = p.random(p.TWO_PI);
          const culm = {
            x,
            lean,
            phase,
            weight: baseWeight,
            alpha: p.random(22, 48),
            segment: p.random(78, 118),
            nodeJitter: p.random(-0.6, 0.6)
          };
          culms.push(culm);

          const clusters = Math.floor(p.random(4, 7));
          for (let c = 0; c < clusters; c += 1) {
            const y = p.random(height * 0.12, height * 0.92);
            const side = p.random() > 0.5 ? 1 : -1;
            const count = Math.floor(p.random(4, 8));
            for (let k = 0; k < count; k += 1) {
              leaves.push({
                culm,
                y,
                side,
                offset: p.random(16, 84),
                length: p.random(28, 64),
                width: p.random(4, 9),
                angle: side * p.random(0.35, 1.08) + p.random(-0.12, 0.12),
                phase: p.random(p.TWO_PI),
                speed: p.random(0.018, 0.034),
                alpha: p.random(34, 74)
              });
            }
          }
        }
      }

      function culmX(culm, y, time) {
        const vertical = y / Math.max(1, height);
        const heavySway = Math.sin(time * 0.34 + culm.phase) * 7 * vertical * vertical;
        return culm.x + culm.lean * y + heavySway;
      }

      function drawCulm(culm, time) {
        p.noFill();
        p.stroke(47, 80, 61, culm.alpha);
        p.strokeWeight(culm.weight);
        p.beginShape();
        for (let y = -40; y <= height + 40; y += 28) {
          p.curveVertex(culmX(culm, y, time), y);
        }
        p.endShape();

        p.strokeWeight(Math.max(0.8, culm.weight * 0.44));
        p.stroke(47, 80, 61, culm.alpha * 0.56);
        for (let y = culm.segment * 0.4; y < height; y += culm.segment) {
          const x = culmX(culm, y, time);
          p.line(x - 9, y, x + 9, y + culm.nodeJitter);
        }
      }

      function drawLeaf(leaf, time) {
        const anchorX = culmX(leaf.culm, leaf.y, time);
        const leafSway = Math.sin(time * (1.65 + leaf.speed * 12) + leaf.phase) * 0.28;
        const angle = leaf.angle + leafSway;
        const rootX = anchorX + leaf.side * leaf.offset * 0.24;
        const rootY = leaf.y;
        const tipX = rootX + Math.cos(angle) * leaf.length * leaf.side;
        const tipY = rootY + Math.sin(angle) * leaf.length;
        const normalX = Math.cos(angle + Math.PI / 2) * leaf.width;
        const normalY = Math.sin(angle + Math.PI / 2) * leaf.width;

        p.noStroke();
        p.fill(47, 80, 61, leaf.alpha);
        p.beginShape();
        p.vertex(rootX, rootY);
        p.quadraticVertex(
          (rootX + tipX) / 2 + normalX,
          (rootY + tipY) / 2 + normalY,
          tipX,
          tipY
        );
        p.quadraticVertex(
          (rootX + tipX) / 2 - normalX * 0.72,
          (rootY + tipY) / 2 - normalY * 0.72,
          rootX,
          rootY
        );
        p.endShape(p.CLOSE);
      }

      p.setup = () => {
        const canvas = p.createCanvas(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight);
        canvas.parent(container);
        canvas.style("display", "block");
        p.colorMode(p.RGB, 255, 255, 255, 100);
        buildScene();
        if (reduceMotion) {
          p.noLoop();
        }
      };

      p.draw = () => {
        const time = reduceMotion ? 0 : p.frameCount * 0.016;
        p.clear();
        p.background(240, 238, 228, 0);

        for (const culm of culms) {
          drawCulm(culm, time);
        }
        for (const leaf of leaves) {
          drawLeaf(leaf, time);
        }
      };

      p.windowResized = () => {
        p.resizeCanvas(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight);
        buildScene();
        if (reduceMotion) {
          p.redraw();
        }
      };
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBambooSketch);
  } else {
    initBambooSketch();
  }
})();
