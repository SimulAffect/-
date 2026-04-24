/* ============================================
   Hero Background - Goldfish flow prototype
   Uses p5.js Instance Mode.
   ============================================ */

window.AURA = window.AURA || {};

AURA.heroSketch = (p) => {
  const FISH_COUNT = 1;
  const SHOW_RIG_NODES = false;
  const FISH_ASSET_BASE = 'assets/fish_proto/right_upper/';

  const FLOW_SCALE = 24;
  const MIN_FORWARD_SPEED = 0.46;
  const MAX_FORWARD_SPEED = 1.08;
  const MAX_TURN_RATE = 0.038;
  const TURN_FORCE = 0.0065;
  const TURN_DAMPING = 0.86;

  const MOUSE_INFLUENCE_RADIUS = 170;
  const MOUSE_AVOID_STRENGTH = 0.18;
  const MOUSE_MAX_DEFLECT = 0.46;
  const MOUSE_AVOID_SMOOTH = 0.12;
  const HEAD_OVERLAP_HOLD_FRAMES = 48;
  const HEAD_SENSOR_ALPHA_THRESHOLD = 28;

  const DART_DURATION = 16;
  const DART_COOLDOWN = 70;
  const DART_SPEED_BOOST = 1.05;
  const DART_TAIL_BOOST = 0.5;

  const fish = [];
  const fishImages = {};
  const fishParts = ['tail_lower', 'tail_mid', 'tail_upper', 'fin_ventral', 'body'];
  let headSensorImage = null;
  let fishRig = null;
  let cols;
  let rows;
  let zOff = 0;
  let heroEl;
  let mouseSeen = false;
  let lastMouse = null;
  let mouseSpeed = 0;

  function angleDelta(from, to) {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }

  function lerpAngle(from, to, amount) {
    return from + angleDelta(from, to) * amount;
  }

  function mouseInsideCanvas() {
    return mouseSeen && p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height;
  }

  function updateMouseState() {
    if (!mouseInsideCanvas()) {
      mouseSpeed *= 0.82;
      return;
    }

    const current = p.createVector(p.mouseX, p.mouseY);
    if (lastMouse) {
      const instantSpeed = p5.Vector.dist(current, lastMouse);
      mouseSpeed = p.lerp(mouseSpeed, instantSpeed, 0.42);
    }
    lastMouse = current;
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

  function sampleSensorAlpha(localX, localY) {
    const sensor = fishRig && fishRig.headSensor;
    if (!sensor || !headSensorImage || !headSensorImage.pixels || !headSensorImage.pixels.length) {
      return 0;
    }

    const sx = Math.floor(localX - sensor.x);
    const sy = Math.floor(localY - sensor.y);
    if (sx < 0 || sy < 0 || sx >= headSensorImage.width || sy >= headSensorImage.height) {
      return 0;
    }

    const idx = 4 * (sy * headSensorImage.width + sx);
    return headSensorImage.pixels[idx + 3] || 0;
  }

  class FishAgent {
    constructor(index) {
      this.reset();
      if (index === 0) {
        this.pos = p.createVector(p.width * 0.32, p.height * 0.55);
        this.forwardHeading = -0.08;
        this.forwardSpeed = 0.76;
        this.cruiseSpeed = 0.76;
        this.displayWidth = 360;
      }
      this.phase = p.random(p.TWO_PI);
      this.swimRate = p.random(0.86, 1.08);
    }

    reset() {
      this.pos = p.createVector(p.random(p.width), p.random(p.height));
      this.forwardHeading = p.random(p.TWO_PI);
      this.cruiseSpeed = p.random(0.62, 0.88);
      this.forwardSpeed = this.cruiseSpeed;
      this.turnVelocity = 0;
      this.swimEnergy = 0.46;
      this.bodySway = p.random(0.014, 0.026);
      this.displayWidth = p.random(300, 380);
      this.dartTimer = 0;
      this.dartCooldown = 0;
      this.avoidHeading = this.forwardHeading;
      this.headOverlapFrames = 0;
    }

    sampleFlowHeading(flowField) {
      const x = p.floor(this.pos.x / FLOW_SCALE);
      const y = p.floor(this.pos.y / FLOW_SCALE);
      const idx = x + y * cols;
      return flowField[idx] ? flowField[idx].heading() : this.forwardHeading;
    }

    getDartPhase() {
      return this.dartTimer > 0 ? this.dartTimer / DART_DURATION : 0;
    }

    getSwimPhase() {
      const energy = p.constrain(this.swimEnergy, 0, 1);
      const dartTailRate = 1 + DART_TAIL_BOOST * this.getDartPhase();
      return p.frameCount * 0.092 * this.swimRate * (0.82 + energy * 0.42) * dartTailRate + this.phase;
    }

    getBodyAngle() {
      const energy = p.constrain(this.swimEnergy, 0, 1);
      const swim = this.getSwimPhase();
      return Math.sin(swim * 0.62) * this.bodySway * (0.75 + energy * 0.35);
    }

    worldToLocal(point) {
      if (!fishRig || !fishRig.full || !fishRig.anchor) return null;
      const rigWidth = fishRig.full.width || 1;
      const drawScale = this.displayWidth / rigWidth;
      const renderAngle = this.forwardHeading + p.PI + this.getBodyAngle();

      const dx = point.x - this.pos.x;
      const dy = point.y - this.pos.y;
      const cosA = Math.cos(-renderAngle);
      const sinA = Math.sin(-renderAngle);
      const rx = dx * cosA - dy * sinA;
      const ry = dx * sinA + dy * cosA;

      return p.createVector(
        rx / drawScale + fishRig.anchor.x,
        ry / drawScale + fishRig.anchor.y
      );
    }

    isMouseOverHead(mouse) {
      const local = this.worldToLocal(mouse);
      if (!local) return false;
      return sampleSensorAlpha(local.x, local.y) >= HEAD_SENSOR_ALPHA_THRESHOLD;
    }

    getHeadPosition() {
      const sensor = fishRig && fishRig.headSensor;
      if (!sensor) {
        const headDir = p5.Vector.fromAngle(this.forwardHeading);
        return p5.Vector.add(this.pos, headDir.mult(this.displayWidth * 0.19));
      }

      const centerX = sensor.x + sensor.width * 0.48;
      const centerY = sensor.y + sensor.height * 0.52;
      const rigWidth = fishRig.full.width || 1;
      const drawScale = this.displayWidth / rigWidth;
      const renderAngle = this.forwardHeading + p.PI + this.getBodyAngle();
      const localX = (centerX - fishRig.anchor.x) * drawScale;
      const localY = (centerY - fishRig.anchor.y) * drawScale;

      return p.createVector(
        this.pos.x + localX * Math.cos(renderAngle) - localY * Math.sin(renderAngle),
        this.pos.y + localX * Math.sin(renderAngle) + localY * Math.cos(renderAngle)
      );
    }

    triggerDart() {
      this.dartTimer = DART_DURATION;
      this.dartCooldown = DART_COOLDOWN;
      this.turnVelocity *= 0.35;
      this.avoidHeading = this.forwardHeading;
      this.headOverlapFrames = 0;
    }

    applyMouseToHeading(targetHeading) {
      if (this.dartTimer > 0) {
        this.avoidHeading = this.forwardHeading;
        return this.forwardHeading;
      }

      this.avoidHeading = lerpAngle(this.avoidHeading, targetHeading, 0.06);
      if (!mouseInsideCanvas()) return targetHeading;

      const mouse = p.createVector(p.mouseX, p.mouseY);
      const headPos = this.getHeadPosition();
      const toMouse = p5.Vector.sub(mouse, headPos);
      const distance = toMouse.mag();
      if (distance > MOUSE_INFLUENCE_RADIUS) return targetHeading;

      const closeness = 1 - distance / MOUSE_INFLUENCE_RADIUS;
      const awayHeading = p5.Vector.sub(headPos, mouse).heading();
      const limitedAway = this.forwardHeading + p.constrain(
        angleDelta(this.forwardHeading, awayHeading),
        -MOUSE_MAX_DEFLECT,
        MOUSE_MAX_DEFLECT
      );
      this.avoidHeading = lerpAngle(
        this.avoidHeading,
        limitedAway,
        MOUSE_AVOID_SMOOTH * (0.7 + closeness * 0.8)
      );
      const influence = MOUSE_AVOID_STRENGTH * closeness * closeness;
      const steeredHeading = lerpAngle(targetHeading, this.avoidHeading, influence);

      return steeredHeading;
    }

    update(flowField) {
      if (this.dartCooldown > 0) {
        this.dartCooldown--;
      }

      let targetHeading = this.sampleFlowHeading(flowField);
      targetHeading = this.applyMouseToHeading(targetHeading);

      if (mouseInsideCanvas() && this.dartCooldown <= 0 && this.dartTimer <= 0) {
        const mouse = p.createVector(p.mouseX, p.mouseY);
        if (this.isMouseOverHead(mouse)) {
          this.headOverlapFrames++;
          if (this.headOverlapFrames >= HEAD_OVERLAP_HOLD_FRAMES) {
            this.triggerDart();
            targetHeading = this.forwardHeading;
          }
        } else if (this.headOverlapFrames > 0) {
          this.headOverlapFrames = Math.max(0, this.headOverlapFrames - 2);
        }
      } else if (this.headOverlapFrames > 0) {
        this.headOverlapFrames = Math.max(0, this.headOverlapFrames - 3);
      }

      const dartPhase = this.dartTimer > 0 ? this.dartTimer / DART_DURATION : 0;
      if (this.dartTimer > 0) {
        this.dartTimer--;
        targetHeading = this.forwardHeading;
      }

      const turnDelta = angleDelta(this.forwardHeading, targetHeading);
      const turnAccel = p.constrain(turnDelta * TURN_FORCE, -0.0045, 0.0045);
      this.turnVelocity = p.constrain(
        (this.turnVelocity + turnAccel) * TURN_DAMPING,
        -MAX_TURN_RATE,
        MAX_TURN_RATE
      );
      this.forwardHeading += this.turnVelocity;

      const dartBoost = dartPhase > 0 ? DART_SPEED_BOOST * (0.35 + 0.65 * dartPhase) : 0;
      const targetSpeed = p.constrain(this.cruiseSpeed + dartBoost, MIN_FORWARD_SPEED, MAX_FORWARD_SPEED + DART_SPEED_BOOST);
      this.forwardSpeed = p.lerp(this.forwardSpeed, targetSpeed, dartPhase > 0 ? 0.26 : 0.045);
      this.forwardSpeed = p.constrain(this.forwardSpeed, MIN_FORWARD_SPEED, MAX_FORWARD_SPEED + DART_SPEED_BOOST);

      const headDir = p5.Vector.fromAngle(this.forwardHeading);
      headDir.setMag(this.forwardSpeed);
      this.pos.add(headDir);

      const speedEnergy = p.constrain((this.forwardSpeed - MIN_FORWARD_SPEED) / (MAX_FORWARD_SPEED - MIN_FORWARD_SPEED), 0, 1);
      const targetEnergy = p.constrain(0.34 + speedEnergy * 0.32 + dartPhase * 0.2, 0.28, 0.78);
      this.swimEnergy = p.lerp(this.swimEnergy, targetEnergy, dartPhase > 0 ? 0.12 : 0.055);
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
      const energy = p.constrain(this.swimEnergy, 0, 1);
      const swim = this.getSwimPhase();
      const bodyAngle = Math.sin(swim * 0.62) * this.bodySway * (0.75 + energy * 0.35);
      const tailBase = Math.sin(swim) * p.radians(4 + energy * 5);
      const tailMid = Math.sin(swim + 0.58) * p.radians(7 + energy * 7);
      const tailTip = Math.sin(swim + 1.12) * p.radians(10 + energy * 9);
      const fin = Math.sin(swim + 1.75) * p.radians(6 + energy * 4);

      p.push();
      p.translate(this.pos.x, this.pos.y);
      p.rotate(this.forwardHeading + p.PI + bodyAngle);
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
    if (fishRig && fishRig.headSensor && fishRig.headSensor.file) {
      headSensorImage = p.loadImage(`${FISH_ASSET_BASE}${fishRig.headSensor.file}`);
    }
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
    if (headSensorImage) {
      headSensorImage.loadPixels();
    }

    cols = p.floor(p.width / FLOW_SCALE) + 1;
    rows = p.floor(p.height / FLOW_SCALE) + 1;

    for (let i = 0; i < FISH_COUNT; i++) {
      fish.push(new FishAgent(i));
    }
  };

  p.draw = () => {
    updateMouseState();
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
      swimmer.update(flowField);
      swimmer.edges();
      swimmer.draw();
    }
  };

  p.mouseMoved = () => {
    mouseSeen = true;
  };

  p.windowResized = () => {
    if (!heroEl) return;
    p.resizeCanvas(heroEl.offsetWidth, heroEl.offsetHeight);
    cols = p.floor(p.width / FLOW_SCALE) + 1;
    rows = p.floor(p.height / FLOW_SCALE) + 1;
  };
};
