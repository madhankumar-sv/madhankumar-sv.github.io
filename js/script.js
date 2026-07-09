/* ═══════════════════════════════════════════════════════════════
   MADHANKUMAR S V — Portfolio engine
   ☾ Cosmos: starfield · twinkle · shooting stars · meteor storm
   ☀ Crimson: code-glyph rain · glyph bursts · code storm
   ⚡ Power switch: all effects on/off, persisted across themes
   🤖 MK·Bot: offline chatbot that knows this portfolio
   ═══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const doc = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];

  /* ── Persisted state ─────────────────────────────────────────── */
  const THEME_KEY = 'mk-theme', FX_KEY = 'mk-fx';
  let theme = 'dark', fxOn = false;
  try {
    theme = localStorage.getItem(THEME_KEY) || 'dark';
    fxOn = localStorage.getItem(FX_KEY) === 'on';
  } catch (e) {}
  doc.dataset.theme = theme;
  doc.dataset.fx = fxOn ? 'on' : 'off';

  /* ═══════════════════ CANVAS FX ENGINE ═══════════════════ */
  const FX = (() => {
    const canvas = $('#fx-canvas');
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, rafId = null;
    let stars = [], meteors = [], netNodes = [], parts = [];
    let px = .5, py = .5, plx = 0, ply = 0;       // pointer + smoothed parallax
    let nextMeteor = 0;

    const STAR_COLORS = ['255,255,255', '255,255,255', '208,215,255', '167,199,255', '255,224,178'];
    const NODE_COLORS = ['217,4,41', '239,35,60', '255,77,109'];

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      const n = Math.min(240, Math.round((W * H) / 5200));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: rand(.35, 1.7), depth: rand(.15, 1),
        ph: rand(0, Math.PI * 2), sp: rand(.004, .02),
        c: pick(STAR_COLORS)
      }));
      netNodes = [];
      const nn = Math.min(70, Math.round((W * H) / 10000));
      for (let i = 0; i < nn; i++) netNodes.push(newNode(true));
    }

    function newNode(anywhere, fast) {
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: rand(-.3, .3) * (fast ? 3 : 1),
        vy: rand(-.3, .3) * (fast ? 3 : 1),
        r: rand(1.5, 3),
        c: pick(NODE_COLORS),
        temp: !!fast,
        life: 0
      };
    }

    function spawnMeteor(fast) {
      const isBat = (theme === 'dark' && power);
      const fromLeft = Math.random() < .5;
      
      let ang;
      if (isBat) {
         ang = fromLeft ? rand(-.8, -.55) : Math.PI + rand(.55, .8);
      } else {
         ang = fromLeft ? rand(.55, .8) : Math.PI - rand(.55, .8);
      }
      
      const sp = rand(11, 18) * (fast ? 1.25 : 1) * (isBat ? 1.5 : 1);
      
      let startX = rand(-.1, 1.1) * W;
      let startY = isBat ? H + rand(10, 100) : rand(-40, H * .35);

      const colors = isBat 
          ? ['230,184,0', '255,204,0', '180,150,0'] 
          : ['255,255,255', '180,200,255', '200,180,255'];

      meteors.push({
        x: startX, y: startY,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        len: rand(90, 190), size: rand(1, 2.2) * (isBat ? 1.5 : 1),
        life: 0, max: rand(38, 64),
        c: pick(colors)
      });
    }

    function sparkBurst(x, y, n = 12, boost = 1) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), sp = rand(1, 4.2) * boost;
        parts.push({
          kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - .6,
          life: 0, max: rand(26, 48), s: rand(.8, 2.4),
          c: pick(['255,255,255', '139,124,255', '76,201,240', '247,37,133'])
        });
      }
    }

    function glyphPop(x, y, n = 7) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), sp = rand(1.6, 3.8);
        parts.push({
          kind: 'nodeSpark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 0, max: rand(30, 50), s: rand(1.5, 3),
          c: pick(NODE_COLORS)
        });
      }
    }

    /* Public storms */
    function meteorStorm() {
      for (let i = 0; i < 26; i++) setTimeout(() => spawnMeteor(true), i * 65);
      for (let i = 0; i < 5; i++) setTimeout(() => sparkBurst(rand(.2, .8) * W, rand(.2, .6) * H, 14, 1.4), i * 160);
    }
    function codeStorm() {
      for (let i = 0; i < 40; i++) setTimeout(() => netNodes.push(newNode(false, true)), i * 20);
    }
    let vortex = null;

    function powerBurst(x, y) {
      if (theme === 'dark') {
         // 1. Kinetic Lightning Strike
         let path = [];
         let cy = 0;
         let cx = x + rand(-100, 100);
         path.push({x: cx, y: cy});
         while (cy < y) {
           cy += rand(15, 60);
           cx += rand(-40, 40);
           if (cy >= y) { cy = y; cx = x; }
           path.push({x: cx, y: cy});
         }
         parts.push({
           kind: 'lightning', path: path,
           life: 0, max: 15, c: '255,255,150'
         });
         
         // 2. Activate Gravity Vortex
         vortex = {x, y, life: 0, max: 20};
      } else {
         const ringColor = '217,4,41';
         const sparkColors = ['217,4,41', '255,77,109', '255,140,150'];
         
         parts.push({
           kind: 'portalRing', x, y,
           life: 0, max: 45, r: 0, vr: 4,
           rot: 0, vRot: 0.1, c: ringColor, dashed: true
         });
         parts.push({
           kind: 'portalRing', x, y,
           life: 0, max: 55, r: 0, vr: 3.2,
           rot: Math.PI / 4, vRot: -0.08, c: ringColor, dashed: false
         });
         
         const numSparks = rand(24, 36);
         for (let i = 0; i < numSparks; i++) {
           const a = rand(0, Math.PI * 2), sp = rand(3, 8);
           parts.push({
             kind: 'portalSpark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
             life: 0, max: rand(30, 60), s: rand(1.5, 3), c: pick(sparkColors)
           });
         }
      }
    }

    function burstAt(x, y) {
      if (reduced) return;
      if (!power) {
         if (theme === 'dark') sparkBurst(x, y, 10);
         else glyphPop(x, y, 6);
      } else {
         powerBurst(x, y);
      }
    }

    /* Drawing */
    function drawStar(s, t) {
      const tw = .55 + .45 * Math.sin(s.ph + t * s.sp);
      const ox = plx * s.depth * 26, oy = ply * s.depth * 16;
      ctx.globalAlpha = tw * .95;
      ctx.fillStyle = `rgb(${s.c})`;
      ctx.beginPath();
      ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.35) {
        ctx.globalAlpha = tw * .35;
        ctx.fillRect(s.x + ox - s.r * 3, s.y + oy - .3, s.r * 6, .6);
        ctx.fillRect(s.x + ox - .3, s.y + oy - s.r * 3, .6, s.r * 6);
      }
    }

    function drawMeteor(m) {
      const t = m.life / m.max;
      const fade = t < .15 ? t / .15 : t > .7 ? (1 - t) / .3 : 1;
      const nx = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.len;
      const ny = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.len;
      const g = ctx.createLinearGradient(m.x, m.y, nx, ny);
      g.addColorStop(0, `rgba(${m.c},${.95 * fade})`);
      g.addColorStop(1, `rgba(${m.c},0)`);
      ctx.strokeStyle = g;
      ctx.lineWidth = m.size;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.globalAlpha = fade;
      ctx.fillStyle = `rgba(${m.c},1)`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.size * 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    function drawPart(p) {
      const t = p.life / p.max, fade = 1 - t;
      if (p.kind === 'spark' || p.kind === 'nodeSpark') {
        ctx.globalAlpha = fade;
        ctx.fillStyle = `rgb(${p.c})`;
        ctx.shadowColor = `rgb(${p.c})`;
        ctx.shadowBlur = p.kind === 'spark' ? 8 : 4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * fade + .2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      } else if (p.kind === 'batSpark' || p.kind === 'portalSpark') {
        ctx.globalAlpha = fade;
        ctx.fillStyle = `rgb(${p.c})`;
        ctx.shadowColor = `rgb(${p.c})`;
        ctx.shadowBlur = p.kind === 'batSpark' ? 12 : 8;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.beginPath();
        const len = (Math.sqrt(p.vx*p.vx + p.vy*p.vy) || 1) * 2;
        ctx.ellipse(0, 0, len * fade + 1, p.s * fade + 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.shadowBlur = 0;
      } else if (p.kind === 'lightning') {
        ctx.globalAlpha = fade;
        ctx.strokeStyle = `rgb(${p.c})`;
        ctx.shadowColor = `rgb(${p.c})`;
        ctx.shadowBlur = 15;
        ctx.lineWidth = 3 * fade;
        ctx.beginPath();
        for(let i=0; i<p.path.length; i++) {
            if(i===0) ctx.moveTo(p.path[i].x, p.path[i].y);
            else ctx.lineTo(p.path[i].x, p.path[i].y);
        }
        ctx.stroke();
        
        ctx.lineWidth = 1 * fade;
        ctx.beginPath();
        for(let i=1; i<p.path.length-1; i++) {
           if(Math.random() < 0.3) {
              ctx.moveTo(p.path[i].x, p.path[i].y);
              ctx.lineTo(p.path[i].x + rand(-30, 30), p.path[i].y + rand(10, 30));
           }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (p.kind === 'echoRing') {
        ctx.globalAlpha = fade;
        ctx.strokeStyle = `rgb(${p.c})`;
        ctx.shadowColor = `rgb(${p.c})`;
        ctx.shadowBlur = 20;
        ctx.lineWidth = 4 + (1-fade)*8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (p.kind === 'batRing' || p.kind === 'portalRing') {
        ctx.globalAlpha = fade * 0.8;
        ctx.strokeStyle = `rgb(${p.c})`;
        ctx.shadowColor = `rgb(${p.c})`;
        ctx.shadowBlur = 15;
        ctx.lineWidth = (p.kind === 'batRing' ? 3 : 2) + (1-fade)*3;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.dashed) ctx.setLineDash([12, 8, 4, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.stroke();
        if (p.dashed) ctx.setLineDash([]);
        ctx.restore();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    }

    /* Main loop with on/off power management */
    let power = fxOn, last = 0;

    function loop(now) {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(3, Math.max(.5, (now - last) / 16.7)); last = now;
      const t = now * .06;
      ctx.clearRect(0, 0, W, H);

      plx += ((px - .5) * 2 - plx) * .04;
      ply += ((py - .5) * 2 - ply) * .04;

      if (theme === 'dark') {
        for (const s of stars) drawStar(s, t);
        ctx.globalAlpha = 1;
        if (now > nextMeteor) { spawnMeteor(false); nextMeteor = now + rand(1600, 4200); }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx * dt; m.y += m.vy * dt; m.life += dt;
          if (m.life >= m.max || m.y > H + 60 || m.x < -220 || m.x > W + 220) { meteors.splice(i, 1); continue; }
          drawMeteor(m);
        }
      } else {
        const mx = px * W, my = py * H;
        for (let i = netNodes.length - 1; i >= 0; i--) {
          const n = netNodes[i];
          n.x += n.vx * dt; n.y += n.vy * dt;
          if (n.temp) {
             n.life += dt;
             if (n.life > 180) { netNodes.splice(i, 1); continue; }
          } else {
             const mdx = n.x - mx, mdy = n.y - my;
             const mdSq = mdx * mdx + mdy * mdy;
             if (mdSq < 25000 && mdSq > 0) {
                const force = (25000 - mdSq) / 25000;
                n.x += (mdx / Math.sqrt(mdSq)) * force * 5 * dt;
                n.y += (mdy / Math.sqrt(mdSq)) * force * 5 * dt;
             }
             if (n.x < 0) n.x = W; else if (n.x > W) n.x = 0;
             if (n.y < 0) n.y = H; else if (n.y > H) n.y = 0;
          }
        }
        ctx.lineWidth = 1.2;
        for (let i = 0; i < netNodes.length; i++) {
          const a = netNodes[i];
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${a.c}, 0.95)`;
          ctx.fill();
          for (let j = i + 1; j < netNodes.length; j++) {
            const b = netNodes[j];
            const dx = a.x - b.x, dy = a.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              const alpha = 0.8 - Math.sqrt(distSq)/122;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = `rgba(${a.c}, ${alpha})`;
              ctx.stroke();

              for (let k = j + 1; k < netNodes.length; k++) {
                const c = netNodes[k];
                const dx2 = b.x - c.x, dy2 = b.y - c.y;
                const distSq2 = dx2 * dx2 + dy2 * dy2;
                if (distSq2 < 15000) {
                  const dx3 = a.x - c.x, dy3 = a.y - c.y;
                  const distSq3 = dx3 * dx3 + dy3 * dy3;
                  if (distSq3 < 15000) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.lineTo(c.x, c.y);
                    ctx.closePath();
                    const fillAlpha = (alpha + (0.8 - Math.sqrt(distSq2)/122) + (0.8 - Math.sqrt(distSq3)/122)) / 5;
                    ctx.fillStyle = `rgba(${a.c}, ${fillAlpha * 0.35})`;
                    ctx.fill();
                  }
                }
              }
            }
          }
        }
      }

      if (power && !reduced && Math.random() < 0.015) {
        const ax = rand(0.1, 0.9) * W, ay = rand(0.1, 0.9) * H;
        if (theme === 'dark') {
          // Ambient Batman explosion
          parts.push({
            kind: 'batRing', x: ax, y: ay,
            life: 0, max: 40, r: 0, vr: 3,
            rot: 0, vRot: 0, c: '230,184,0', dashed: false
          });
          for (let i = 0; i < 5; i++) {
            const a = rand(0, Math.PI * 2), sp = rand(1, 3);
            parts.push({
              kind: 'batSpark', x: ax, y: ay, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              life: 0, max: rand(20, 40), s: rand(2, 4), c: '230,184,0'
            });
          }
        } else {
          // Ambient Strange portal
          parts.push({
            kind: 'portalRing', x: ax, y: ay,
            life: 0, max: rand(40, 80), r: 0, vr: rand(1.5, 3),
            rot: rand(0, Math.PI), vRot: rand(-0.06, 0.06), c: '217,4,41', dashed: true
          });
          for (let i = 0; i < 6; i++) {
            const a = rand(0, Math.PI * 2), sp = rand(1, 4);
            parts.push({
              kind: 'portalSpark', x: ax, y: ay, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              life: 0, max: rand(20, 50), s: rand(1.5, 3), c: '255,77,109'
            });
          }
        }
      }

      if (vortex) {
        vortex.life++;
        const G = 25;
        for(let p of parts) {
            if (p.kind === 'batSpark' || p.kind === 'spark' || p.kind === 'portalSpark') {
                const dx = vortex.x - p.x, dy = vortex.y - p.y;
                const d = Math.sqrt(dx*dx + dy*dy) || 1;
                p.vx += (dx / d) * G * dt;
                p.vy += (dy / d) * G * dt;
            }
        }
        for(let m of meteors) {
            const dx = vortex.x - m.x, dy = vortex.y - m.y;
            const d = Math.sqrt(dx*dx + dy*dy) || 1;
            m.vx += (dx / d) * G * 2 * dt;
            m.vy += (dy / d) * G * 2 * dt;
        }

        if (vortex.life >= vortex.max) {
           parts.push({
             kind: 'echoRing', x: vortex.x, y: vortex.y,
             life: 0, max: 40, r: 0, vr: 25,
             rot: 0, vRot: 0, c: '255,204,0', dashed: false
           });
           const numSparks = rand(40, 50);
           for (let i = 0; i < numSparks; i++) {
             const a = rand(0, Math.PI * 2), sp = rand(8, 20);
             parts.push({
               kind: 'batSpark', x: vortex.x, y: vortex.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
               life: 0, max: rand(30, 60), s: rand(2, 6), c: pick(['230,184,0', '255,204,0', '255,255,255'])
             });
           }
           vortex = null;
        }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.vx !== undefined) {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.kind !== 'batRing' && p.kind !== 'portalRing' && p.kind !== 'lightning' && p.kind !== 'echoRing') p.vy += .04 * dt; // Gravity
        }
        if (p.vRot !== undefined) p.rot += p.vRot * dt;
        if (p.vr !== undefined) {
           if (p.kind === 'batRing' || p.kind === 'portalRing' || p.kind === 'echoRing') p.r += p.vr * dt;
           else p.rot += p.vr * dt;
        }
        p.life += dt;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        drawPart(p);
      }
    }

    function staticRender() {
      ctx.clearRect(0, 0, W, H);
      if (theme === 'dark') { for (const s of stars) drawStar(s, 0); ctx.globalAlpha = 1; }
    }

    function start() {
      if (rafId !== null || reduced) return;
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function setPower(v) {
      power = v;
      if (!stars.length || !netNodes.length) init();
      if (!rafId && !reduced) start();
    }

    let mx = 0, my = 0;
    addEventListener('resize', () => { resize(); if (reduced) staticRender(); }, { passive: true });
    addEventListener('pointermove', e => { 
      px = e.clientX / W; py = e.clientY / H;
      mx = e.clientX; my = e.clientY;
      if (power && !reduced && Math.random() < 0.4) {
         if (theme === 'dark') {
            parts.push({
              kind: 'batSpark', x: mx, y: my, vx: rand(-1, 1), vy: rand(-1, 1),
              life: 0, max: rand(15, 30), s: rand(2, 4), c: '230,184,0'
            });
         } else {
            parts.push({
              kind: 'portalSpark', x: mx, y: my, vx: rand(-1.5, 1.5), vy: rand(-1.5, 1.5),
              life: 0, max: rand(15, 30), s: rand(1.5, 3), c: '217,4,41'
            });
         }
      }
    }, { passive: true });
    resize();
    if (reduced) staticRender(); else start();

    return {
      setMode() { meteors = []; parts = []; if (reduced) staticRender(); },
      setPower,
      enabled: () => power,
      meteorStorm, codeStorm, burstAt
    };
  })();

  /* ═══════════════════ THEME SWITCHING ═══════════════════ */
  const toggle = $('#theme-toggle');
  const fxToggle = $('#fx-toggle');
  const powerLabel = $('#power-label');
  const powerHint = $('#power-hint');
  const toTop = $('#to-top');

  const THEME_TEXT = {
    dark: { power: '☄ Make a wish', hint: 'A falling sky, on demand. Press it.', top: '🚀', sig: 'Crafted between two universes ☾ ☀' },
    light: { power: '</> Execute', hint: 'A rain of code, on command. Run it.', top: '↑', sig: 'Crafted between two universes ☀ ☾' }
  };

  function updatePowerHint() {
    powerHint.textContent = FX.enabled()
      ? THEME_TEXT[theme].hint
      : 'Powers are off — flip the ⚡ in the top bar to recharge.';
  }

  function applyThemeUI() {
    const t = THEME_TEXT[theme];
    powerLabel.textContent = t.power;
    toTop.querySelector('span').textContent = t.top;
    $('#footer-sig').textContent = t.sig;
    updatePowerHint();
    retypeQuote();
  }

  function setTheme(next, cx, cy) {
    const apply = () => {
      theme = next;
      doc.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      FX.setMode();
      applyThemeUI();
    };
    if (document.startViewTransition && !reduced) {
      const vt = document.startViewTransition(apply);
      vt.ready.then(() => {
        const r = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
        doc.animate(
          { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${r + 40}px at ${cx}px ${cy}px)`] },
          { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } else apply();
  }

  toggle.addEventListener('click', () => {
    const r = toggle.getBoundingClientRect();
    setTheme(theme === 'dark' ? 'light' : 'dark', r.left + r.width / 2, r.top + r.height / 2);
  });

  /* ⚡ Power switch - persists across themes & visits ⚡ */
  fxToggle.addEventListener('click', () => {
    const on = !FX.enabled();
    FX.setPower(on);
    doc.dataset.fx = on ? 'on' : 'off';
    fxToggle.setAttribute('aria-pressed', String(on));
    try { localStorage.setItem(FX_KEY, on ? 'on' : 'off'); } catch (e) {}
    updatePowerHint();
    toast(on ? 'Multiverse Mode Activated 🔮' : 'Normal Mode Restored 🌌');
  });
  fxToggle.setAttribute('aria-pressed', String(fxOn));

  /* ═══════════════════ PRELOADER ═══════════════════ */
  const pre = $('#preloader');
  const hidePre = () => pre.classList.add('done');
  addEventListener('load', () => setTimeout(hidePre, 350));
  setTimeout(hidePre, 2600); // safety net

  /* ═══════════════════ TYPEWRITER ═══════════════════ */
  const ROLES = [
    'scalable backend systems.',
    'AI trading agents.',
    'automation pipelines.',
    'REST APIs on AWS.',
    'RL research that ships.'
  ];
  const typedEl = $('#typed');
  if (reduced) typedEl.textContent = ROLES[0];
  else {
    let ri = 0, ci = 0, del = false;
    (function tick() {
      const word = ROLES[ri];
      typedEl.textContent = word.slice(0, ci);
      let wait = del ? 26 : 58;
      if (!del && ci === word.length) { del = true; wait = 1700; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % ROLES.length; wait = 320; }
      else ci += del ? -1 : 1;
      setTimeout(tick, wait);
    })();
  }

  /* Footer quote — retyped per theme */
  const QUOTES = {
    dark: '"Shoot for the stars — I write the trajectory."',
    light: 'printf("bold ideas, in red & white");'
  };
  const quoteEl = $('#quote-typed');
  let quoteTimer = null;
  function retypeQuote() {
    const q = QUOTES[theme];
    clearTimeout(quoteTimer);
    if (reduced) { quoteEl.textContent = q; return; }
    let i = 0;
    quoteEl.textContent = '';
    (function step() {
      quoteEl.textContent = q.slice(0, ++i);
      if (i < q.length) quoteTimer = setTimeout(step, 34);
    })();
  }

  /* ═══════════════════ SCROLL: progress · nav · reveal ═══════════════════ */
  const progress = $('.scroll-progress i');
  const nav = $('#nav');
  addEventListener('scroll', () => {
    const max = doc.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', scrollY > 24);
    toTop.classList.toggle('show', scrollY > 700);
  }, { passive: true });

  /* Stagger + reveal */
  $$('.reveal').forEach(el => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [el];
    el.style.setProperty('--rd', Math.min(sibs.indexOf(el), 5) * .09 + 's');
  });
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('in'));

  /* Active nav link */
  const navLinks = $$('.nav-links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55%' });
  $$('main section[id]').forEach(s => secObs.observe(s));

  /* Counters */
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cntObs.unobserve(e.target);
    const el = e.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now(), dur = 1300;
    (function step(n) {
      const k = Math.min(1, (n - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }), { threshold: .6 });
  $$('.count').forEach(el => cntObs.observe(el));

  /* ═══════════════════ MOBILE MENU ═══════════════════ */
  const burger = $('#burger'), links = $('#nav-links');
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('menu-open', open);
  });
  links.addEventListener('click', e => {
    if (e.target.tagName !== 'A') return;
    links.classList.remove('open'); burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  });

  /* ═══════════════════ CUSTOM CURSOR ═══════════════════ */
  if (finePointer && !reduced) {
    document.body.classList.add('has-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    }, { passive: true });
    (function follow() {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(follow);
    })();
    document.addEventListener('mouseover', e => {
      document.body.classList.toggle('cursor-hot', !!e.target.closest('a, button'));
    });
  }

  /* ═══════════════════ MAGNETIC + TILT ═══════════════════ */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / r.width;
        const dy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = `translate(${dx * 10}px, ${dy * 10}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - .5;
        const dy = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(800px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg) translateY(-2px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ═══════════════════ CLICK BURSTS ═══════════════════ */
  addEventListener('pointerdown', e => {
    if (e.target.closest('#theme-toggle, #fx-toggle, #power-btn, #chatbot, #chat-launcher')) return;
    FX.burstAt(e.clientX, e.clientY);
  }, { passive: true });

  /* ═══════════════════ TOAST ═══════════════════ */
  const toastEl = $('#toast');
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  /* ═══════════════════ POWER BUTTON ═══════════════════ */
  const WISHES = ['Wish granted ✨', 'A star fell, just for you ☄', 'The cosmos heard you 🌌', 'Signal sent to deep space 📡'];
  const RUNS = ['Hello, World! 🌍', 'Compiled — 0 errors, 0 warnings ✓', 'Process exited with code 0', '// TODO: hire Madhan 😉'];

  const powerBtn = $('#power-btn');
  powerBtn.addEventListener('click', () => {
    if (!FX.enabled()) { toast('Powers are off — tap ⚡ up top to recharge'); return; }
    powerBtn.classList.add('charging');
    setTimeout(() => powerBtn.classList.remove('charging'), 600);
    if (reduced) { toast(theme === 'dark' ? pick(WISHES) : pick(RUNS)); return; }
    if (theme === 'dark') { FX.meteorStorm(); toast(pick(WISHES)); }
    else { FX.codeStorm(); toast(pick(RUNS)); }
  });

  /* ═══════════════════ TO TOP (rocket launch) ═══════════════════ */
  toTop.addEventListener('click', () => {
    if (!reduced && theme === 'dark') {
      toTop.classList.add('launch');
      setTimeout(() => toTop.classList.remove('launch'), 950);
    }
    scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ═══════════════════ 🤖 MK·BOT — offline portfolio chatbot ═══════════════════ */
  const CONTACT_LINE = 'Email <b>madhankumarsv000@gmail.com</b> · Taiwan +886 989 807 331 · India +91 70927 74606 · GitHub <b>github.com/000mk</b>';

  const SKILL_INFO = {
    python: 'He used <b>Python</b> in:\n• <b>Integrate System (Taiwan)</b> — PyQt dashboards, Flask REST APIs and telemetry pipelines\n• <b>All 3 research works</b> — DRL trading, Adaptive DeepFlow and Transformer-A3C, built on Python/PyTorch\n• He\'s also <b>certified in Python</b>. It\'s his core language.',
    flask: '<b>Flask</b> was used at <b>Integrate System (Taiwan)</b> — REST APIs connecting frontend tools to enterprise infrastructure, alongside Redfish server management. Django is in his toolkit too.',
    pyqt: '<b>PyQt</b> was used at <b>Integrate System (Taiwan)</b> — desktop applications for real-time system monitoring and control dashboards.',
    redfish: '<b>Redfish</b> was used at <b>Integrate System (Taiwan)</b> — server management covering inventory, power, thermal and hardware telemetry.',
    node: 'He used <b>Node.js / Express</b> at <b>Episode Technology</b> — building and maintaining the <b>Pingle</b> app backend: booking orchestration, payments and async-notification REST APIs.',
    php: 'He used <b>PHP / CodeIgniter</b> in:\n• <b>Indtechsoft Solutions</b> — ERP & CRM apps with modular MVC architecture\n• <b>Episode Technology</b> — parts of the Pingle backend\n• <b>Global Hearing Aid</b> project — full-stack billing & inventory module.',
    aws: '<b>AWS</b> was used at <b>Episode Technology</b> — deploying, scaling and monitoring the Pingle backend. Docker, Linux, Git and CI/CD round out his DevOps kit.',
    db: 'Databases show up in:\n• <b>Indtechsoft</b> — MySQL schema design, indexing strategies and query tuning\n• <b>Integrate System</b> — optimised SQL telemetry workflows\nHe also works with PostgreSQL, SQLite and Firebase.',
    pytorch: '<b>PyTorch</b> powers all three research works — regime-aware DRL trading (R·01), Adaptive DeepFlow generative models (R·02) and Transformer-A3C edge computing (R·03).',
    transformers: '<b>Transformers</b> appear in:\n• <b>R·01</b> — self-supervised Transformers for financial trading\n• <b>R·03</b> — blockchain-verified Transformer-A3C for edge computing.',
    rl: '<b>Reinforcement learning</b> is his research core:\n• <b>R·01</b> — risk-aware <b>PPO</b> trading system with regime awareness\n• <b>R·03</b> — <b>Transformer-A3C</b> task migration in edge computing\nToolkit: Gymnasium, FinRL, PyTorch.',
    blockchain: '<b>Blockchain</b> was used in research <b>R·03</b> — a blockchain-verified trust layer for Transformer-A3C task migration in edge computing.',
    genmodels: '<b>Generative models</b>: research <b>R·02 — Adaptive DeepFlow</b>, a dynamic layer-supervision framework for flow-based generative models improving convergence and generation quality.',
    whatsapp: 'The <b>WhatsApp bot</b> was built at <b>Episode Technology</b> — automated user communication and transactional alerts for the Pingle app.',
    frontendfw: 'His <b>JavaScript/TypeScript</b> work spans the Node.js Pingle backend and dynamic frontends for the ERP/CRM systems at Indtechsoft. <b>React, Angular and Flutter</b> are part of his frameworks toolkit.',
    unity: '<b>Unity</b> — Interactive video-game development coursework in his <b>MS at Yuan Ze University</b>, and it\'s in his tools list.',
    devops: 'Cloud & DevOps kit: <b>AWS, Docker, Git, Linux, REST APIs, CI/CD</b> — applied most heavily at <b>Episode Technology</b> (AWS deployment, scaling and monitoring).',
    mltools: 'His AI/ML & data-science toolkit — <b>PyTorch, TensorFlow, Transformers, LSTM, YOLO, scikit-learn, NumPy, Pandas, Matplotlib</b> — is exercised across his three research works and MS coursework (ML, Deep Learning, GenAI).',
    csharp: '<b>C#</b> comes from his B.Sc. coursework and pairs with his <b>Unity</b> game-development work in the MS programme. It\'s in his languages toolkit.',
    rlang: '<b>R / RStudio</b> — part of his toolkit, used around MS coursework like bio-statistics and data science.'
  };

  const SKILL_ALIASES = [
    ['python', 'python'], ['flask', 'flask'], ['django', 'flask'],
    ['pyqt', 'pyqt'], ['qt', 'pyqt'],
    ['redfish', 'redfish'],
    ['node', 'node'], ['nodejs', 'node'], ['node.js', 'node'], ['express', 'node'],
    ['php', 'php'], ['codeigniter', 'php'], ['mvc', 'php'],
    ['aws', 'aws'], ['amazon', 'aws'], ['cloud', 'aws'],
    ['sql', 'db'], ['mysql', 'db'], ['postgres', 'db'], ['postgresql', 'db'], ['sqlite', 'db'], ['firebase', 'db'], ['database', 'db'], ['databases', 'db'],
    ['pytorch', 'pytorch'], ['torch', 'pytorch'],
    ['transformer', 'transformers'], ['transformers', 'transformers'],
    ['reinforcement', 'rl'], ['rl', 'rl'], ['drl', 'rl'], ['ppo', 'rl'], ['a3c', 'rl'], ['gymnasium', 'rl'], ['finrl', 'rl'],
    ['blockchain', 'blockchain'],
    ['deepflow', 'genmodels'], ['generative', 'genmodels'], ['flows', 'genmodels'],
    ['whatsapp', 'whatsapp'],
    ['javascript', 'frontendfw'], ['typescript', 'frontendfw'], ['js', 'frontendfw'], ['react', 'frontendfw'], ['angular', 'frontendfw'], ['flutter', 'frontendfw'], ['frontend', 'frontendfw'],
    ['unity', 'unity'], ['game', 'unity'],
    ['docker', 'devops'], ['git', 'devops'], ['linux', 'devops'], ['devops', 'devops'], ['cicd', 'devops'], ['ci/cd', 'devops'],
    ['tensorflow', 'mltools'], ['yolo', 'mltools'], ['lstm', 'mltools'], ['scikit', 'mltools'], ['sklearn', 'mltools'], ['numpy', 'mltools'], ['pandas', 'mltools'], ['matplotlib', 'mltools'],
    ['c#', 'csharp'], ['csharp', 'csharp'],
    ['rstudio', 'rlang']
  ];

  const INTENTS = [
    { k: ['pingle'], a: '<b>Pingle — Hyperlocal Business Engine</b> 📍\nMadhan was <b>Lead Backend Developer</b> (Node.js / PHP CodeIgniter). A multi-tenant booking platform where users find and schedule salons, labs and clinics by real-time proximity — he designed the availability engine, automated confirmations and tuned it for fast, reliable operation.' },
    { k: ['hearing'], a: '<b>Global Hearing Aid</b> 🦻\nFull-stack billing & inventory module for a multi-location hearing-aid manufacturer — automated stock allocation, maintenance tracking and dynamic invoice generation (PHP CodeIgniter + front-end).' },
    { k: ['who are you', 'your name', 'bot'], a: 'I\'m <b>MK·Bot</b> 🤖 — a tiny offline bot baked into this site. No servers, no APIs, no data leaves your browser. I just know Madhan\'s portfolio inside-out.' },
    { k: ['project', 'projects', 'built', 'build'], a: 'Two flagship builds:\n• <b>Pingle</b> — hyperlocal multi-tenant booking engine (Lead Backend Dev, Node.js/CodeIgniter)\n• <b>Global Hearing Aid</b> — billing & inventory system (Full-stack, PHP)\nAsk me about either one, or scroll to the Projects section.' },
    { k: ['research', 'paper', 'papers', 'publication', 'publications', 'ai research'], a: 'Three research works 🔬\n• <b>R·01</b> — Regime-aware RL for financial trading (self-supervised Transformers + risk-aware PPO)\n• <b>R·02</b> — Adaptive DeepFlow: dynamic layer supervision for flow-based generative models\n• <b>R·03</b> — Blockchain-verified Transformer-A3C for task migration in edge computing.' },
    { k: ['experience', 'work', 'worked', 'job', 'jobs', 'career', 'company', 'companies', 'history'], a: 'His journey so far 💼\n• <b>Integrate System, Taiwan</b> (2025–26) — Python/PyQt/Flask, Redfish telemetry\n• <b>Episode Technology, India</b> (2023–24) — Node.js backend for Pingle, AWS\n• <b>Indtechsoft Solutions, India</b> (2023) — PHP ERP/CRM systems\n• <b>Nearstall India</b> (2019–21) — web development internship.' },
    { k: ['education', 'degree', 'study', 'studies', 'university', 'college', 'master', 'masters', 'bachelor', 'student'], a: '🎓 <b>MS, Computer Science & Engineering</b> — Yuan Ze University, Taiwan (2024–2026): Data Science, Deep Learning, Unity game dev, ML, GenAI.\n🎓 <b>B.Sc., Computer Science</b> — Periyar University, India (2019–2022).' },
    { k: ['certification', 'certifications', 'certificate', 'certified', 'ccna', 'hacking', 'course', 'courses'], a: 'Certified in 📜 <b>Python</b>, <b>Networking (CCNA)</b> and <b>Ethical Hacking</b>.' },
    { k: ['language', 'languages', 'speak', 'english', 'tamil', 'chinese'], a: 'Spoken 🌏: <b>English</b> (professional), <b>Tamil</b> (native), <b>Chinese</b> (learning).\nProgramming ⌨: Python, PHP, JavaScript, TypeScript, R, C#, SQL — ask me where any of them was used!' },
    { k: ['location', 'based', 'live', 'lives', 'taiwan', 'india', 'city', 'country'], a: 'He\'s currently in 📍 <b>Taoyuan, Taiwan</b> (MS at Yuan Ze University) with roots in <b>Coimbatore, India</b>. Experience across both countries.' },
    { k: ['contact', 'email', 'mail', 'phone', 'call', 'reach', 'hire', 'hiring', 'recruit', 'available', 'opportunity', 'opportunities'], a: 'He\'s open to opportunities 🚀\n' + CONTACT_LINE },
    { k: ['resume', 'cv', 'download', 'pdf'], a: 'Grab the PDF via the <b>“Download résumé”</b> button at the top of the page 📄' },
    { k: ['github', 'portfolio', 'repo', 'repos', 'code'], a: 'His GitHub is <b>github.com/000mk</b> — and this very site lives there too.' },
    { k: ['interest', 'interests', 'hobby', 'hobbies', 'passion', 'passionate'], a: 'He\'s into 💡 Deep RL, AI & ML engineering, robotics, automation, data science, and R&D.' },
    { k: ['power', 'powers', 'theme', 'themes', 'dark', 'light', 'mode', 'effects', 'stars', 'secret', 'easter'], a: 'This site has two universes — toggle ☾/☀ in the top bar. Dark rains <b>shooting stars</b>, light rains <b>code</b>. The footer button fires a storm, every click bursts, and the <b>⚡ switch</b> turns all powers on or off (it remembers your choice).' },
    { k: ['skill', 'skills', 'stack', 'technologies', 'tech', 'tools'], a: 'His arsenal ⚙: Python · PHP · JS/TS · C# · SQL · Flask · Django · Node · React · Angular · PyQt · Flutter · PyTorch · TensorFlow · Transformers · AWS · Docker and more.\nAsk <b>“Where did he use ___?”</b> and I\'ll point at the exact job, project or paper.' },
    { k: ['about', 'who is', 'madhan', 'madhankumar', 'summary', 'introduce', 'introduction', 'himself', 'tell me about'], a: '<b>Madhankumar S V</b> is a Software Engineer — Python, backend, automation — with research depth in <b>Reinforcement Learning and Transformer-based AI</b>. Currently an MS CSE student at Yuan Ze University (Taiwan), with 3+ years of engineering across Taiwan and India.' },
    { k: ['help', 'what can', 'options', 'menu'], a: 'I can tell you exactly <b>where each skill was used</b> — try “Where did he use Python?” or “AWS?” — plus: experience · projects · research · education · certifications · contact · the site\'s hidden powers ⚡' },
    { k: ['hello', 'hi', 'hey', 'yo', 'hai', 'greetings'], a: 'Hey! 👋 Ask me things like <b>“Where did he use Flask?”</b>, <b>“His research?”</b> or <b>“How do I contact him?”</b>' },
    { k: ['ai', 'artificial intelligence', 'machine learning', 'ml', 'neural networks', 'reinforcement learning', 'rl', 'deep learning'], a: 'AI is at the core of his work. 🧠 He specializes in <b>Deep Reinforcement Learning</b> and <b>Transformer-based models</b>. Ask about his "research" to see his latest papers!' },
    { k: ['award', 'award winning', 'design', 'vibe', 'cyber', 'matrix', 'aesthetic', 'theme'], a: 'This sleek <b>AI Cyber Vibe</b> design was recently crafted to perfectly reflect Madhan\'s focus on cutting-edge computer science and artificial intelligence.' },
    { k: ['python', 'backend', 'api', 'framework', 'automation', 'flask', 'django', 'node'], a: 'He is a full-stack powerhouse! He uses Python extensively (PyQt, Flask) for enterprise tools, Node.js for scalable backends, and PyTorch for AI research.' },
    { k: ['thanks', 'thank', 'thx', 'great', 'awesome', 'nice', 'cool', 'good'], a: 'Anytime! 🙌 Anything else - a skill, a project, a paper?' },
    { k: ['bye', 'goodbye', 'see you', 'cya', 'exit', 'quit'], a: 'See you around the universe ✨ Don\'t forget to try the footer button before you go.' }
  ];

  const FALLBACK = 'Hmm, that\'s beyond my orbit 🛰 Try a skill — <b>“Where did he use Python?”</b> — or ask about: experience · projects · research · education · contact.';

  function botReply(q) {
    const norm = ' ' + q.toLowerCase().replace(/[^\w#+./]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    // 1) skill lookup — word-boundary for plain words, substring for symbolic aliases
    const hits = [];
    for (const [alias, key] of SKILL_ALIASES) {
      const symbolic = /[^a-z0-9]/.test(alias);
      const found = symbolic ? norm.includes(alias) : norm.includes(' ' + alias + ' ');
      if (found && !hits.includes(key)) hits.push(key);
      if (hits.length === 3) break;
    }
    if (hits.length) return hits.map(k => SKILL_INFO[k]).join('\n\n');
    // 2) intent scoring
    let best = null, bestScore = 0;
    for (const it of INTENTS) {
      let score = 0;
      for (const k of it.k) {
        if (k.includes(' ') ? norm.includes(k) : norm.includes(' ' + k + ' ')) score += k.includes(' ') ? 2 : 1;
      }
      if (score > bestScore) { bestScore = score; best = it; }
    }
    return best ? best.a : FALLBACK;
  }

  /* Chat UI */
  const chatPanel = $('#chatbot'), chatLauncher = $('#chat-launcher'),
        chatMsgs = $('#chat-msgs'), chatForm = $('#chat-form'),
        chatInput = $('#chat-input'), chatChips = $('#chat-chips'),
        chatClose = $('#chat-close');

  const CHIP_PROMPTS = ['Where did he use Python?', 'His AI research', 'AWS & DevOps?', 'Experience', 'How to contact him?'];
  let chatBooted = false;

  function addMsg(html, who) {
    const el = document.createElement('div');
    el.className = 'msg ' + who;
    if (who === 'user') el.textContent = html;
    else el.innerHTML = html.replace(/\n/g, '<br>');
    chatMsgs.appendChild(el);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
    return el;
  }

  function botSay(text) {
    const t = document.createElement('div');
    t.className = 'msg bot typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    chatMsgs.appendChild(t);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
    const delay = reduced ? 60 : Math.min(1400, 380 + text.length * 3);
    setTimeout(() => { t.remove(); addMsg(text, 'bot'); }, delay);
  }

  function bootChat() {
    if (chatBooted) return;
    chatBooted = true;
    botSay('Hi! I\'m <b>MK·Bot</b> 🤖 — I know this portfolio inside-out.\nAsk me <b>where a skill was used</b>, or about experience, research, projects and contact.');
    CHIP_PROMPTS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = p;
      b.addEventListener('click', () => sendUser(p));
      chatChips.appendChild(b);
    });
  }

  function sendUser(text) {
    const q = text.trim();
    if (!q) return;
    addMsg(q, 'user');
    botSay(botReply(q));
  }

  function setChat(open) {
    chatPanel.classList.toggle('open', open);
    chatPanel.setAttribute('aria-hidden', String(!open));
    chatLauncher.setAttribute('aria-expanded', String(open));
    chatLauncher.querySelector('.chat-ico').textContent = open ? '✕' : '💬';
    if (open) {
      chatLauncher.classList.add('seen');
      bootChat();
      if (finePointer) setTimeout(() => chatInput.focus(), 350);
    }
  }

  chatLauncher.addEventListener('click', () => setChat(!chatPanel.classList.contains('open')));
  chatClose.addEventListener('click', () => setChat(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && chatPanel.classList.contains('open')) setChat(false); });
  chatForm.addEventListener('submit', e => {
    e.preventDefault();
    sendUser(chatInput.value);
    chatInput.value = '';
  });

  /* ═══════════════════ INIT ═══════════════════ */
  applyThemeUI();

  /* Console signature */
  console.log('%c MK ' + '%c Madhankumar S V — thanks for inspecting the universe ☾☀',
    'background:#d90429;color:#fff;font-weight:700;padding:4px 8px;border-radius:4px',
    'color:#8b7cff;font-weight:600;padding:4px');
})();
