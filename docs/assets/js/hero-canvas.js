export function initHeroTechCanvas() {
      const canvas = document.getElementById('hero-tech-canvas');
      const header = document.getElementById('hero-header');
      if (!canvas || !header) return;

      const ctx = canvas.getContext('2d');
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      // 景深漂浮微光粒子
      const sparks = Array.from({ length: 34 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.9 + Math.random() * 2.2,
        vy: 0.00018 + Math.random() * 0.00035,
        vx: (Math.random() - 0.5) * 0.00012,
        phase: Math.random() * Math.PI * 2
      }));

      function resize() {
        const rect = header.getBoundingClientRect();
        width = Math.max(rect.width, 320);
        height = Math.max(rect.height, 200);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resize();
      window.addEventListener('resize', resize);

      let t = 0;
      function draw() {
        t += 0.012;
        ctx.clearRect(0, 0, width, height);

        // 1. 柔和体积流光背景光团（右侧主光源）
        const glowX = width * 0.78 + Math.sin(t * 0.6) * 28;
        const glowY = height * 0.36 + Math.cos(t * 0.5) * 14;
        const radial = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, width * 0.42);
        radial.addColorStop(0, 'rgba(56, 189, 248, 0.26)');
        radial.addColorStop(0.38, 'rgba(29, 91, 255, 0.14)');
        radial.addColorStop(1, 'rgba(2, 8, 23, 0)');
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, width, height);

        // 2. 流光丝绸光带（C4D 质感半透明发光波浪面）
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const ribbons = [
          { amp: 28, freq: 0.0038, speed: 1.0, yBase: height * 0.66, colorTop: 'rgba(56, 189, 248, 0.16)', colorLine: 'rgba(125, 211, 252, 0.42)' },
          { amp: 22, freq: 0.0052, speed: -0.75, yBase: height * 0.74, colorTop: 'rgba(29, 91, 255, 0.14)', colorLine: 'rgba(96, 165, 250, 0.32)' },
          { amp: 16, freq: 0.0068, speed: 0.55, yBase: height * 0.58, colorTop: 'rgba(14, 165, 233, 0.09)', colorLine: 'rgba(186, 230, 253, 0.24)' }
        ];

        ribbons.forEach((rb, idx) => {
          ctx.beginPath();
          for (let x = 0; x <= width; x += 16) {
            const normX = x / width;
            // 右侧振幅更饱满，左侧柔和收敛
            const envelope = 0.25 + 0.75 * Math.pow(normX, 1.15);
            const y = rb.yBase
              + Math.sin(x * rb.freq + t * rb.speed + idx * 1.4) * rb.amp * envelope
              + Math.cos(x * rb.freq * 0.55 - t * 0.6) * (rb.amp * 0.45) * envelope;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          // 描绘流光边缘脊线
          ctx.strokeStyle = rb.colorLine;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          // 向下填充柔光幕布
          ctx.lineTo(width, height + 20);
          ctx.lineTo(0, height + 20);
          ctx.closePath();
          const fillGrad = ctx.createLinearGradient(0, rb.yBase - rb.amp, 0, height);
          fillGrad.addColorStop(0, rb.colorTop);
          fillGrad.addColorStop(1, 'rgba(2, 8, 23, 0)');
          ctx.fillStyle = fillGrad;
          ctx.fill();
        });

        // 3. 3D 透视粒子波浪矩阵（模拟高端科技大屏 3D 点云波浪）
        const cols = Math.min(54, Math.max(30, Math.floor(width / 26)));
        const rows = 15;
        const fov = 340;
        const centerX = width * 0.56;
        const centerY = height * 0.62;

        for (let r = 0; r < rows; r++) {
          const z = 120 + r * 32;
          const scale = fov / (fov + z);
          const depthAlpha = Math.max(0.08, 1 - r / rows);
          let prevPx = null;
          let prevPy = null;

          for (let c = 0; c < cols; c++) {
            const u = (c / (cols - 1) - 0.5) * (width * 1.45);
            const waveY =
              Math.sin(c * 0.26 + t * 1.35 + r * 0.32) * 26 +
              Math.cos(c * 0.14 - t * 0.9 + r * 0.45) * 18;
            const y3d = 68 + r * 9 + waveY;

            const px = centerX + u * scale;
            const py = centerY + y3d * scale - 42;

            // 沿波浪横向绘制极细微光丝线（仅前排清晰，营造景深）
            if (prevPx !== null && r < 9) {
              ctx.beginPath();
              ctx.moveTo(prevPx, prevPy);
              ctx.lineTo(px, py);
              ctx.strokeStyle = `rgba(56, 189, 248, ${depthAlpha * 0.14})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
            prevPx = px;
            prevPy = py;

            // 波峰粒子更亮更白，波谷粒子偏深钴蓝
            const crest = Math.max(0, Math.min(1, (-waveY + 36) / 72));
            const radius = Math.max(0.75, (1.1 + crest * 1.55) * scale * 1.35);
            const alpha = depthAlpha * (0.28 + crest * 0.68);

            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fillStyle = crest > 0.65
              ? `rgba(224, 242, 254, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`;
            ctx.fill();
          }
        }

        // 4. 漂浮景深光斑（Bokeh）
        sparks.forEach(sp => {
          sp.y -= sp.vy;
          sp.x += sp.vx;
          if (sp.y < -0.05) {
            sp.y = 1.05;
            sp.x = Math.random();
          }
          const sx = sp.x * width;
          const sy = sp.y * height;
          const pulse = 0.45 + 0.55 * Math.sin(t * 2 + sp.phase);
          const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sp.r * 4.5);
          g.addColorStop(0, `rgba(186, 230, 253, ${0.55 * pulse})`);
          g.addColorStop(0.4, `rgba(56, 189, 248, ${0.18 * pulse})`);
          g.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, sp.r * 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
        requestAnimationFrame(draw);
      }

      draw();
    }
