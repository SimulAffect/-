(() => {
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function initBambooSketch() {
    const container = document.getElementById("site-bamboo-stage");
    if (!container || typeof p5 === "undefined") return;

    new p5((p) => {
      let width = 0;
      let height = 0;
      let layers = [];
      let gust = 0;
      let startedAt = 0;

      const layerSettings = [
        {
          density: 1.18,
          scale: 0.72,
          parallax: 0.018,
          delay: 0.05,
          thickness: [1.4, 2.7],
          culmAlpha: 38,
          branchAlpha: 32,
          leafAlpha: 34,
          color: [58, 87, 63]
        },
        {
          density: 0.92,
          scale: 0.94,
          parallax: 0.035,
          delay: 0.2,
          thickness: [2.2, 4.4],
          culmAlpha: 56,
          branchAlpha: 47,
          leafAlpha: 54,
          color: [43, 78, 57]
        },
        {
          density: 0.58,
          scale: 1.13,
          parallax: 0.055,
          delay: 0.38,
          thickness: [3.4, 6.2],
          culmAlpha: 68,
          branchAlpha: 58,
          leafAlpha: 68,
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

      window.addEventListener("site-bamboo:gust", (event) => {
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
    initBambooSketch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
