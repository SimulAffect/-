/* ============================================
   Hero Background - Goldfish flow prototype
   Uses p5.js Instance Mode.
   ============================================ */

window.AURA = window.AURA || {};

AURA.heroSketch = (p) => {
  const FISH_COUNT = 1;
  const SHOW_RIG_NODES = false;
  const FISH_ASSET_BASE = 'assets/fish_proto/right_upper/';

  const fish = [];
  const fishImages = {};
  const fishParts = ['tail_lower', 'tail_mid', 'tail_upper', 'fin_ventral', 'body'];
  let fishRig = null;
  let cols;
  let rows;
  const scale = 24;
  let zOff = 0;
  let heroEl;

  function lerpAngle(from, to, amount) {
    const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return from + delta * amount;
  }

  function drawPart(name, angle = 0) {
    const img = fishImages[name];
    const part = fishRig && fishRig.parts && fishRig.parts[name];
    if (!img || !part) return;

    p.push();
    p.translate(part.x + part.pivot.x, part.y + part.pivot.y);
    p.rotate(angle);
    p.image(img, -part.pivot.x, -part.pivot.y, part.width, part.height);

    if (SHOW_RIG_NODES) {
      p.noFill();
      p.stroke(0, 90, 255, 80);
      p.strokeWeight(1);
      p.rect(-part.pivot.x, -part.pivot.y, part.width, part.height);
      p.noStroke();
      p.fill(0, 90, 255, 90);
      p.circle(0, 0, 7);
    }

    p.pop();
  }

  class FishAgent {
    constructor(index) {
      this.reset();
      if (index === 0) {
        this.pos = p.createVector(p.width * 0.32, p.height * 0.55);
        this.vel = p.createVector(0.9, -0.08);
        this.displayWidth = 360;
      }
      this.heading = this.vel.magSq() > 0.0001 ? this.vel.heading() + p.PI : p.random(p.TWO_PI);
      this.phase = p.random(p.TWO_PI);
      this.swimRate = p.random(0.8, 1.15);
    }

    reset() {
      this.pos = p.createVector(p.random(p.width), p.random(p.height));
      this.vel = p.createVector(0, 0);
      this.acc = p.createVector(0, 0);
      this.maxSpeed = p.random(0.65, 1.15);
      this.bodySway = p.random(0.015, 0.028);
      this.displayWidth = p.random(300, 380);
    }

    follow(flowField) {
      const x = p.floor(this.pos.x / scale);
      const y = p.floor(this.pos.y / scale);
      const idx = x + y * cols;
      if (flowField[idx]) {
        this.acc.add(flowField[idx]);
      }
    }

    applyMouse() {
      const mouse = p.createVector(p.mouseX, p.mouseY);
      const d = p5.Vector.dist(this.pos, mouse);
      if (d < 170) {
        const force = p5.Vector.sub(this.pos, mouse);
        force.setMag(0.45 * (1 - d / 170));
        this.acc.add(force);
      }
    }

    update() {
      this.vel.add(this.acc);
      this.vel.limit(this.maxSpeed);
      this.pos.add(this.vel);
      this.acc.mult(0);

      if (this.vel.magSq() > 0.0001) {
        this.heading = lerpAngle(this.heading, this.vel.heading() + p.PI, 0.06);
      }
    }

    edges() {
      const pad = Math.max(this.displayWidth, 260);
      if (this.pos.x > p.width + pad) this.pos.x = -pad;
      if (this.pos.x < -pad) this.pos.x = p.width + pad;
      if (this.pos.y > p.height + pad) this.pos.y = -pad;
      if (this.pos.y < -pad) this.pos.y = p.height + pad;
    }

    draw() {
      if (!fishRig || !fishRig.full || !fishRig.anchor) return;

      const rigWidth = fishRig.full.width || 1;
      const drawScale = this.displayWidth / rigWidth;
      const speed = p.constrain(this.vel.mag() / this.maxSpeed, 0, 1);
      const swim = p.frameCount * 0.105 * this.swimRate + this.phase;
      const bodyAngle = Math.sin(swim * 0.65) * this.bodySway;
      const tailBase = Math.sin(swim) * p.radians(5 + speed * 5);
      const tailMid = Math.sin(swim + 0.58) * p.radians(8 + speed * 7);
      const tailTip = Math.sin(swim + 1.12) * p.radians(12 + speed * 10);
      const fin = Math.sin(swim + 1.75) * p.radians(7 + speed * 4);

      p.push();
      p.translate(this.pos.x, this.pos.y);
      p.rotate(this.heading + bodyAngle);
      p.scale(drawScale);
      p.translate(-fishRig.anchor.x, -fishRig.anchor.y);

      drawPart('tail_lower', tailTip);
      drawPart('tail_mid', tailMid);
      drawPart('tail_upper', tailBase);
      drawPart('fin_ventral', fin);
      drawPart('body');

      if (SHOW_RIG_NODES) {
        p.noStroke();
        p.fill(0, 0, 0, 120);
        p.circle(fishRig.anchor.x, fishRig.anchor.y, 9);
      }

      p.pop();
    }
  }

  p.preload = () => {
    fishRig = p.loadJSON(`${FISH_ASSET_BASE}rig.json`);
    for (const part of fishParts) {
      fishImages[part] = p.loadImage(`${FISH_ASSET_BASE}${part}.png`);
    }
  };

  p.setup = () => {
    heroEl = document.getElementById('hero-canvas');
    const canvas = p.createCanvas(heroEl.offsetWidth, heroEl.offsetHeight);
    canvas.parent('hero-canvas');
    canvas.style('display', 'block');
    p.colorMode(p.HSB, 360, 100, 100, 100);
    p.imageMode(p.CORNER);

    cols = p.floor(p.width / scale) + 1;
    rows = p.floor(p.height / scale) + 1;

    for (let i = 0; i < FISH_COUNT; i++) {
      fish.push(new FishAgent(i));
    }
  };

  p.draw = () => {
    p.background(40, 5, 98, 18);

    const flowField = [];
    let yOff = 0;
    for (let y = 0; y < rows; y++) {
      let xOff = 0;
      for (let x = 0; x < cols; x++) {
        const angle = p.noise(xOff, yOff, zOff) * p.TWO_PI * 2;
        const v = p5.Vector.fromAngle(angle);
        v.setMag(0.15);
        flowField[x + y * cols] = v;
        xOff += 0.06;
      }
      yOff += 0.08;
    }
    zOff += 0.002;

    for (const swimmer of fish) {
      swimmer.follow(flowField);
      swimmer.applyMouse();
      swimmer.update();
      swimmer.edges();
      swimmer.draw();
    }
  };

  p.windowResized = () => {
    if (!heroEl) return;
    p.resizeCanvas(heroEl.offsetWidth, heroEl.offsetHeight);
    cols = p.floor(p.width / scale) + 1;
    rows = p.floor(p.height / scale) + 1;
  };
};
