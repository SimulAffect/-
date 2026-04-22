/* ============================================
   Ethereal Drift — 以太漫游
   生成艺术展示区 · 多层粒子星云系统
   使用 p5.js Instance Mode
   ============================================ */

window.AURA = window.AURA || {};

AURA.artSketch = (p) => {
  let seed = 42;
  let particles = [];
  let bgParticles = [];
  const layers = 3;
  let artEl;
  let isActive = false;

  /* 颜色调色板 */
  const palette = [
    [0, 90, 90],    /* Mondrian Red */
    [220, 90, 90],  /* Mondrian Blue */
    [50, 100, 95],  /* Mondrian Yellow */
    [0, 0, 0],      /* Black */
  ];

  /* 粒子类 */
  class DriftParticle {
    constructor(layer) {
      this.layer = layer;
      this.reset();
    }

    reset() {
      this.pos = p.createVector(p.random(p.width), p.random(p.height));
      this.vel = p.createVector(0, 0);
      this.acc = p.createVector(0, 0);

      /* 不同层级的粒子特性 */
      const layerFactor = (this.layer + 1) / layers;
      this.maxSpeed = p.random(0.3, 1.2) * layerFactor;
      this.noiseScale = p.map(this.layer, 0, layers - 1, 0.003, 0.008);
      this.noiseStrength = p.random(0.1, 0.4);
      this.size = p.random(1, 3) * (1.5 - layerFactor * 0.5);
      this.life = 0;
      this.maxLife = p.random(300, 800);

      /* 从调色板选取颜色 */
      const c = palette[p.floor(p.random(palette.length))];
      this.hue = c[0] + p.random(-15, 15);
      this.sat = c[1] + p.random(-10, 10);
      this.bri = c[2] + p.random(-10, 10);
      this.baseAlpha = p.random(10, 35) * ((this.layer + 1) / layers);
    }

    update() {
      /* 多尺度 Perlin Noise 驱动 */
      const n1 = p.noise(
        this.pos.x * this.noiseScale,
        this.pos.y * this.noiseScale,
        p.frameCount * 0.003
      );
      const n2 = p.noise(
        this.pos.x * this.noiseScale * 2.5 + 1000,
        this.pos.y * this.noiseScale * 2.5 + 1000,
        p.frameCount * 0.005
      );
      const angle = n1 * p.TWO_PI * 3 + n2 * p.PI;

      const force = p5.Vector.fromAngle(angle);
      force.mult(this.noiseStrength);
      this.acc.add(force);

      /* 鼠标交互 — 涟漪效应 */
      if (p.mouseX > 0 && p.mouseX < p.width && p.mouseY > 0 && p.mouseY < p.height) {
        const mouse = p.createVector(p.mouseX, p.mouseY);
        const d = p5.Vector.dist(this.pos, mouse);
        const radius = 200;
        if (d < radius) {
          const repel = p5.Vector.sub(this.pos, mouse);
          repel.setMag(0.8 * (1 - d / radius));
          this.acc.add(repel);
        }
      }

      this.vel.add(this.acc);
      this.vel.limit(this.maxSpeed);
      this.pos.add(this.vel);
      this.acc.mult(0);

      this.life++;

      /* 边界环绕 */
      if (this.pos.x > p.width + 10) this.pos.x = -10;
      if (this.pos.x < -10) this.pos.x = p.width + 10;
      if (this.pos.y > p.height + 10) this.pos.y = -10;
      if (this.pos.y < -10) this.pos.y = p.height + 10;

      if (this.life > this.maxLife) this.reset();
    }

    draw() {
      /* 生命周期淡入淡出 */
      const lifeFrac = this.life / this.maxLife;
      let alpha = this.baseAlpha;
      if (lifeFrac < 0.1) alpha *= lifeFrac / 0.1;
      if (lifeFrac > 0.85) alpha *= (1 - lifeFrac) / 0.15;

      p.noStroke();
      p.fill(this.hue, this.sat, this.bri, alpha);
      p.rectMode(p.CENTER);
      p.rect(this.pos.x, this.pos.y, this.size * 2, this.size * 2);
    }
  }

  /* 背景大粒子 — 营造深度感 */
  class BackgroundOrb {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * (p.width || 800);
      this.y = Math.random() * (p.height || 600);
      this.size = 60 + Math.random() * 160;
      this.alpha = 1.5 + Math.random() * 3;
      const c = palette[Math.floor(Math.random() * palette.length)];
      this.hue = c[0];
      this.sat = c[1] * 0.4;
      this.bri = c[2] * 0.4;
      this.speedX = (Math.random() - 0.5) * 0.2;
      this.speedY = (Math.random() - 0.5) * 0.15;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x > p.width + this.size) this.x = -this.size;
      if (this.x < -this.size) this.x = p.width + this.size;
      if (this.y > p.height + this.size) this.y = -this.size;
      if (this.y < -this.size) this.y = p.height + this.size;
    }

    draw() {
      /* 径向渐变光晕 — 更细腻的渐变 */
      const steps = 12;
      for (let i = steps; i > 0; i--) {
        const r = this.size * (i / steps);
        const a = this.alpha * Math.pow(1 - i / steps, 0.8);
        p.fill(this.hue, this.sat, this.bri, a);
        p.noStroke();
        p.rectMode(p.CENTER);
        p.rect(this.x, this.y, r * 2, r * 2);
      }
    }
  }

  function initSystem() {
    particles = [];
    bgParticles = [];
    p.noiseSeed(seed);

    /* 背景光晕 — 网格分布确保覆盖全画布 */
    const orbCols = 4;
    const orbRows = 3;
    for (let row = 0; row < orbRows; row++) {
      for (let col = 0; col < orbCols; col++) {
        const orb = new BackgroundOrb();
        /* 网格位置 + 随机偏移 */
        orb.x = (col + 0.5) * (p.width / orbCols) + (Math.random() - 0.5) * (p.width / orbCols * 0.6);
        orb.y = (row + 0.5) * (p.height / orbRows) + (Math.random() - 0.5) * (p.height / orbRows * 0.6);
        bgParticles.push(orb);
      }
    }

    /* 多层粒子 — 使用 Math.random 确保均匀分布 */
    const baseCount = p.min(p.floor((p.width * p.height) / 4000), 400);
    for (let layer = 0; layer < layers; layer++) {
      const count = p.floor(baseCount * ((layer + 1) / layers));
      for (let i = 0; i < count; i++) {
        const pt = new DriftParticle(layer);
        pt.pos.x = Math.random() * p.width;
        pt.pos.y = Math.random() * p.height;
        particles.push(pt);
      }
    }
  }

  p.setup = () => {
    artEl = document.getElementById('art-canvas');
    const canvas = p.createCanvas(artEl.offsetWidth, artEl.offsetHeight);
    canvas.parent('art-canvas');
    canvas.style('display', 'block');
    p.colorMode(p.HSB, 360, 100, 100, 100);
    initSystem();
  };

  p.draw = () => {
    if (!isActive) return;

    /* 暖白色背景 — 产生长拖尾 */
    p.background(0, 0, 98, 10);

    /* 绘制背景光晕 */
    for (const orb of bgParticles) {
      orb.update();
      orb.draw();
    }

    /* 绘制粒子 */
    for (const pt of particles) {
      pt.update();
      pt.draw();
    }
  };

  p.windowResized = () => {
    if (!artEl) return;
    p.resizeCanvas(artEl.offsetWidth, artEl.offsetHeight);
  };

  /* 暴露控制方法 */
  AURA.artControls = {
    regenerate() {
      seed = Math.floor(Math.random() * 99999);
      initSystem();
      AURA.artControls.updateSeedDisplay();
    },
    setSeed(s) {
      seed = s;
      initSystem();
      AURA.artControls.updateSeedDisplay();
    },
    getSeed() {
      return seed;
    },
    setActive(val) {
      isActive = val;
    },
    updateSeedDisplay() {
      const el = document.getElementById('art-seed-display');
      if (el) el.textContent = `seed: ${seed}`;
    }
  };
};
