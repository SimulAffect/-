(() => {
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const cases = {
    "21-lab": {
      id: "21-lab",
      title: "21 Lab",
      summary: "面向心理测评体验的完整产品闭环，从进入测试、结果解释到账户与付费流程，形成统一、可信且可持续扩展的产品叙事。",
      position: "心理测评平台",
      role: "产品结构、交互路径、视觉方向、前端实现",
      method: "Web 应用、账户流程、结果页系统、支付路径",
      output: "可浏览的完整体验原型与关键页面系统",
      mediaTheme: "21-lab",
      meta: "01 / AI WEB APP"
    },
    "deep-sea": {
      id: "deep-sea",
      title: "Deep Sea Personality",
      summary: "以深海作为人格隐喻，把测评问题、选择反馈与结果呈现整合成沉浸式浏览体验，强化情绪记忆与结果可读性。",
      position: "人格互动体验",
      role: "叙事结构、视觉系统、交互动效、结果页表达",
      method: "人格模型、状态反馈、分层结果、沉浸式动效",
      output: "完整测试路径、结果解释与视觉反馈系统",
      mediaTheme: "deep-sea",
      meta: "02 / INTERACTIVE TEST"
    },
    "brand-engine": {
      id: "brand-engine",
      title: "Brand Narrative Engine",
      summary: "将品牌原始材料转译为策略线索、叙事结构与视觉提案，让创意生产从分散判断进入可复用的生成流程。",
      position: "品牌叙事工具",
      role: "AI 工作流、信息架构、提案结构、界面组织",
      method: "材料整理、策略生成、视觉方向归纳、模块化输出",
      output: "AI 辅助品牌方案系统与提案框架",
      mediaTheme: "brand-engine",
      meta: "03 / AI TOOL"
    },
    "algo-verses": {
      id: "algo-verses",
      title: "Algorithmic Verses",
      summary: "以流场、粒子与参数化构图生成可交互视觉，探索算法语言中的节奏、秩序与不可完全预测的审美变化。",
      position: "生成艺术实验",
      role: "创意编程、视觉调参、交互实现、动效组织",
      method: "p5.js、噪声场、粒子系统、参数映射",
      output: "可交互的生成视觉作品与技术实验",
      mediaTheme: "algo-verses",
      meta: "04 / GENERATIVE ART"
    },
    "portfolio-meta": {
      id: "portfolio-meta",
      title: "Portfolio Meta",
      summary: "作品集本身作为一次前端系统与审美表达实验，整合动态背景、多语言结构与项目叙事，呈现个人方法论。",
      position: "作品集系统",
      role: "页面设计、前端实现、视觉方向、内容结构",
      method: "HTML/CSS、p5.js、模块化脚本、响应式布局",
      output: "个人作品集站点与可扩展展示系统",
      mediaTheme: "portfolio-meta",
      meta: "05 / PORTFOLIO SYSTEM"
    }
  };

  const fields = {
    meta: document.getElementById("case-meta"),
    title: document.getElementById("case-title"),
    summary: document.getElementById("case-summary"),
    position: document.getElementById("case-position"),
    role: document.getElementById("case-role"),
    method: document.getElementById("case-method"),
    output: document.getElementById("case-output"),
    media: document.getElementById("scoop-media"),
    panel: document.querySelector(".featured-case")
  };

  function renderMedia(item) {
    return `
      <div class="media-scene media-${item.mediaTheme}" data-theme="${item.mediaTheme}" aria-hidden="true">
        <span class="plane plane-a"></span>
        <span class="plane plane-b"></span>
        <span class="signal signal-a"></span>
        <span class="signal signal-b"></span>
        <span class="media-thread media-thread-a"></span>
        <span class="media-thread media-thread-b"></span>
        <span class="media-mark media-mark-a"></span>
        <span class="media-mark media-mark-b"></span>
        <span class="node node-a"></span>
        <span class="node node-b"></span>
      </div>`;
  }

  function updateButtons(activeId) {
    document.querySelectorAll(".case-card").forEach((button) => {
      const isActive = button.dataset.case === activeId;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function setActiveCase(id, options = {}) {
    const item = cases[id];
    if (!item || !fields.media || !fields.panel) return;

    const animate = options.animate !== false && !reduceMotionQuery.matches;

    if (animate) {
      fields.media.classList.remove("is-switching");
      fields.panel.classList.remove("is-switching");
      void fields.media.offsetWidth;
      fields.media.classList.add("is-switching");
      fields.panel.classList.add("is-switching");
      window.setTimeout(() => {
        fields.media.classList.remove("is-switching");
        fields.panel.classList.remove("is-switching");
      }, 560);
    }

    fields.meta.textContent = item.meta;
    fields.title.textContent = item.title;
    fields.summary.textContent = item.summary;
    fields.position.textContent = item.position;
    fields.role.textContent = item.role;
    fields.method.textContent = item.method;
    fields.output.textContent = item.output;
    fields.media.dataset.theme = item.mediaTheme;
    fields.media.innerHTML = renderMedia(item);
    updateButtons(id);

    window.dispatchEvent(new CustomEvent("works-v2:gust", {
      detail: { strength: animate ? 1 : 0.24 }
    }));
  }

  function initCaseSwitching() {
    const buttons = Array.from(document.querySelectorAll(".case-card"));
    const finePointer = window.matchMedia("(pointer: fine)");

    buttons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(button.classList.contains("active")));

      button.addEventListener("click", () => {
        setActiveCase(button.dataset.case);
      });

      button.addEventListener("mouseenter", () => {
        if (finePointer.matches) {
          setActiveCase(button.dataset.case);
        }
      });

      button.addEventListener("keydown", (event) => {
        if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        next.focus();
        setActiveCase(next.dataset.case);
      });
    });
  }

  function initScrollParallax() {
    let ticking = false;
    const root = document.documentElement;

    function update() {
      const shift = Math.min(120, window.scrollY * 0.14);
      root.style.setProperty("--scroll-shift", `${shift}px`);
      ticking = false;
    }

    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  function initBambooSketch() {
    const container = document.getElementById("bamboo-stage");
    if (!container || typeof p5 === "undefined") return;

    new p5((p) => {
      let width = 0;
      let height = 0;
      let layers = [];
      let gust = 0;
      let startedAt = 0;

      const layerSettings = [
        {
          name: "far",
          density: 1.2,
          scale: 0.72,
          parallax: 0.018,
          delay: 0.05,
          thickness: [1.4, 2.7],
          culmAlpha: 42,
          branchAlpha: 35,
          leafAlpha: 38,
          color: [58, 87, 63]
        },
        {
          name: "mid",
          density: 0.95,
          scale: 0.94,
          parallax: 0.035,
          delay: 0.22,
          thickness: [2.2, 4.4],
          culmAlpha: 62,
          branchAlpha: 52,
          leafAlpha: 60,
          color: [43, 78, 57]
        },
        {
          name: "front",
          density: 0.62,
          scale: 1.13,
          parallax: 0.055,
          delay: 0.42,
          thickness: [3.5, 6.6],
          culmAlpha: 78,
          branchAlpha: 68,
          leafAlpha: 78,
          color: [31, 66, 50]
        }
      ];

      class Leaf {
        constructor(branch, t, side, layer) {
          this.branch = branch;
          this.t = t;
          this.side = side;
          this.layer = layer;
          this.length = p.random(24, 54) * layer.scale;
          this.width = p.random(4.2, 8.5) * layer.scale;
          this.phase = p.random(p.TWO_PI);
          this.speed = p.random(1.3, 2.4);
          this.angleSpread = p.random(0.42, 0.76);
        }

        draw(time, gustAmount, alphaMul) {
          const root = this.branch.pointAt(this.t, time, gustAmount);
          const next = this.branch.pointAt(Math.min(1, this.t + 0.035), time, gustAmount);
          const baseAngle = Math.atan2(next.y - root.y, next.x - root.x);
          const liveSway = Math.sin(time * this.speed + this.phase) * 0.34;
          const gustSway = gustAmount * 0.5 * this.side;
          const angle = baseAngle + this.side * this.angleSpread + liveSway + gustSway;
          const tipX = root.x + Math.cos(angle) * this.length;
          const tipY = root.y + Math.sin(angle) * this.length;
          const normalX = Math.cos(angle + Math.PI / 2) * this.width;
          const normalY = Math.sin(angle + Math.PI / 2) * this.width;
          const [r, g, b] = this.layer.color;
          const alpha = this.layer.leafAlpha * alphaMul;

          p.noStroke();
          p.fill(r, g + 10, b, alpha);
          p.beginShape();
          p.vertex(root.x, root.y);
          p.quadraticVertex(
            (root.x + tipX) / 2 + normalX,
            (root.y + tipY) / 2 + normalY,
            tipX,
            tipY
          );
          p.quadraticVertex(
            (root.x + tipX) / 2 - normalX * 0.66,
            (root.y + tipY) / 2 - normalY * 0.66,
            root.x,
            root.y
          );
          p.endShape(p.CLOSE);

          p.stroke(r, g, b, alpha * 0.45);
          p.strokeWeight(Math.max(0.45, this.layer.scale * 0.6));
          p.line(root.x, root.y, tipX, tipY);
        }
      }

      class Branch {
        constructor(culm, nodeY, side, layer) {
          this.culm = culm;
          this.nodeY = nodeY + p.random(-7, 7);
          this.side = side;
          this.layer = layer;
          this.length = p.random(64, 154) * layer.scale;
          this.rise = p.random(-62, 28) * layer.scale;
          this.curve = p.random(-22, 34) * layer.scale;
          this.phase = p.random(p.TWO_PI);
          this.thickness = p.random(0.7, 1.45) * layer.scale;
          this.leaves = [];

          const leafCount = Math.floor(p.random(5, 10));
          for (let i = 0; i < leafCount; i += 1) {
            const t = p.random(0.38, 1);
            const leafSide = i % 2 === 0 ? 1 : -1;
            this.leaves.push(new Leaf(this, t, leafSide, layer));
          }
        }

        pointAt(t, time, gustAmount) {
          const rootX = this.culm.xAt(this.nodeY, time, gustAmount);
          const branchSway = Math.sin(time * 0.72 + this.phase) * 7 * this.layer.scale;
          const gustSway = gustAmount * 24 * this.layer.scale * t;
          const x = rootX + this.side * this.length * t + this.side * Math.sin(t * Math.PI) * this.curve;
          const y = this.nodeY + this.rise * t + Math.sin(t * Math.PI) * (branchSway + gustSway);
          return { x, y };
        }

        draw(time, gustAmount, alphaMul) {
          const [r, g, b] = this.layer.color;
          p.noFill();
          p.stroke(r, g, b, this.layer.branchAlpha * alphaMul);
          p.strokeWeight(this.thickness);
          p.beginShape();
          for (let i = 0; i <= 7; i += 1) {
            const point = this.pointAt(i / 7, time, gustAmount);
            p.curveVertex(point.x, point.y);
          }
          p.endShape();

          this.leaves.forEach((leaf) => leaf.draw(time, gustAmount, alphaMul));
        }
      }

      class Culm {
        constructor(layer, index, count) {
          this.layer = layer;
          this.baseX = p.map(index, 0, Math.max(1, count - 1), -width * 0.08, width * 1.08) + p.random(-42, 42);
          this.thickness = p.random(layer.thickness[0], layer.thickness[1]);
          this.lean = p.random(-0.035, 0.038);
          this.phase = p.random(p.TWO_PI);
          this.segment = p.random(72, 122) * layer.scale;
          this.nodeStart = p.random(18, 76);
          this.nodeTilt = p.random(-1.3, 1.3);
          this.branches = [];

          let branchSide = p.random() > 0.5 ? 1 : -1;
          for (let y = this.nodeStart; y < height * 0.92; y += this.segment) {
            if (y < height * 0.15 || p.random() < 0.28) continue;
            branchSide *= -1;
            this.branches.push(new Branch(this, y, branchSide, layer));
          }
        }

        xAt(y, time, gustAmount) {
          const topWeight = p.constrain(1 - y / Math.max(1, height), 0, 1);
          const slowSway = Math.sin(time * 0.28 + this.phase) * this.thickness * 1.5 * topWeight;
          const gustSway = Math.sin(time * 0.7 + this.phase * 0.7) * gustAmount * this.thickness * 2.2 * topWeight;
          const leanOffset = this.lean * (height - y);
          return this.baseX + leanOffset + slowSway + gustSway;
        }

        drawNodes(time, gustAmount, alphaMul) {
          const [r, g, b] = this.layer.color;
          p.stroke(r, g, b, this.layer.culmAlpha * 0.68 * alphaMul);
          p.strokeWeight(Math.max(0.8, this.thickness * 0.34));

          for (let y = this.nodeStart; y < height + 24; y += this.segment) {
            const x = this.xAt(y, time, gustAmount);
            const half = this.thickness * 2.35;
            p.line(x - half, y, x + half, y + this.nodeTilt);
            p.line(x - half * 0.78, y + 4, x + half * 0.78, y + 4 + this.nodeTilt * 0.4);
          }
        }

        draw(time, gustAmount, alphaMul) {
          const [r, g, b] = this.layer.color;
          p.noFill();
          p.stroke(r, g, b, this.layer.culmAlpha * alphaMul);
          p.strokeWeight(this.thickness);
          p.beginShape();
          for (let y = -90; y <= height + 110; y += 34) {
            p.curveVertex(this.xAt(y, time, gustAmount), y);
          }
          p.endShape();

          p.stroke(r + 20, g + 22, b + 14, this.layer.culmAlpha * 0.28 * alphaMul);
          p.strokeWeight(Math.max(0.7, this.thickness * 0.22));
          p.beginShape();
          for (let y = -80; y <= height + 90; y += 42) {
            p.curveVertex(this.xAt(y, time, gustAmount) - this.thickness * 0.34, y);
          }
          p.endShape();

          this.drawNodes(time, gustAmount, alphaMul);
          this.branches.forEach((branch) => branch.draw(time, gustAmount, alphaMul));
        }
      }

      function buildScene() {
        width = container.offsetWidth || window.innerWidth;
        height = container.offsetHeight || window.innerHeight;
        p.randomSeed(2626);
        p.noiseSeed(2626);
        layers = layerSettings.map((setting) => {
          const count = Math.max(4, Math.floor((width / 180) * setting.density));
          const culms = [];
          for (let i = 0; i < count; i += 1) {
            culms.push(new Culm(setting, i, count));
          }
          return { ...setting, culms };
        });
      }

      function layerReveal(time, delay) {
        if (reduceMotionQuery.matches) return 1;
        return p.constrain((time - delay) / 1.05, 0, 1);
      }

      p.setup = () => {
        const canvas = p.createCanvas(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight);
        canvas.parent(container);
        canvas.style("display", "block");
        p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
        p.frameRate(30);
        startedAt = p.millis();
        buildScene();
        if (reduceMotionQuery.matches) {
          p.noLoop();
        }
      };

      p.draw = () => {
        const elapsed = reduceMotionQuery.matches ? 1.7 : (p.millis() - startedAt) / 1000;
        const time = reduceMotionQuery.matches ? 0 : p.frameCount / 30;
        const scrollY = window.scrollY || 0;
        p.clear();

        if (!reduceMotionQuery.matches) {
          gust *= 0.9;
        }

        layers.forEach((layer) => {
          const alphaMul = layerReveal(elapsed, layer.delay);
          p.push();
          p.translate(0, -scrollY * layer.parallax);
          layer.culms.forEach((culm) => culm.draw(time, gust, alphaMul));
          p.pop();
        });
      };

      p.windowResized = () => {
        p.resizeCanvas(container.offsetWidth || window.innerWidth, container.offsetHeight || window.innerHeight);
        buildScene();
        if (reduceMotionQuery.matches) {
          p.redraw();
        }
      };

      window.addEventListener("works-v2:gust", (event) => {
        if (reduceMotionQuery.matches) return;
        const strength = event.detail?.strength || 0.75;
        gust = Math.min(1.6, gust + strength);
      });

      reduceMotionQuery.addEventListener("change", (event) => {
        if (event.matches) {
          gust = 0;
          p.noLoop();
          p.redraw();
        } else {
          startedAt = p.millis();
          p.loop();
        }
      });
    });
  }

  function init() {
    document.body.classList.add("is-ready");
    initCaseSwitching();
    initScrollParallax();
    setActiveCase("21-lab", { animate: false });
    initBambooSketch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
