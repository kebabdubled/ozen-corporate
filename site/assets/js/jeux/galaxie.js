/* Galaxie : une spirale de particules ; on pose et on déplace des planètes qui les attirent. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'galaxie', nom: 'Galaxie', consigne: 'Touchez pour poser une planète, faites-la glisser pour tordre la galaxie. Six planètes au maximum.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, n = innerWidth < 700 ? 2300 : 5200, f = () => new Float32Array(n), x = f(), y = f(), vx = f(), vy = f(), s = f(); let P = [], tenu = null, GM = 1, E = 1;
    const naitre = (J, i, tout) => { const R = Math.min(J.L * .48, J.H * .9), q = tout ? Math.pow(Math.random(), .7) : M.hasard(.55, 1), r = R * (.07 + .93 * q), a = q * 5.2 + (i % 2) * Math.PI + M.hasard(-.5, .5) * (1.2 - q * .5), v = Math.sqrt(GM * r * r / Math.pow(r * r + E, 1.5)); x[i] = J.L / 2 + Math.cos(a) * r; y[i] = J.H / 2 + Math.sin(a) * r * .62; vx[i] = -Math.sin(a) * v; vy[i] = Math.cos(a) * v * .62; s[i] = M.hasard(.8, 2); };
    const J = M.creer(zone, { titre: 'Une galaxie en particules', prise: true,
      taille(J) { GM = Math.min(J.L, J.H * 1.6) * 1.9; E = 260; for (let i = 0; i < n; i++) naitre(J, i, true); P = P.filter((p) => p.x < J.L && p.y < J.H); },
      bas(J) { const d = J.doigt; tenu = P.find((p) => Math.hypot(p.x - d.x, p.y - d.y) < p.r + 18) || null; if (!tenu) { if (P.length > 5) P.shift(); tenu = { x: d.x, y: d.y, r: 5, but: M.hasard(8, 14) * J.u, ne: 0, c: P.length % 2 }; P.push(tenu); } },
      bouge(J) { if (tenu && J.doigt.bas) { tenu.x = J.doigt.x; tenu.y = J.doigt.y; } }, haut() { tenu = null; },
      image(J, dt) {
        const cx = J.L / 2, cy = J.H / 2, K = P.map((p) => { p.r += (p.but - p.r) * .08 * dt; return [p.x, p.y, GM * p.r / 26, p.r * p.r]; }); K.push([cx, cy, GM, E]);
        for (let i = 0; i < n; i++) {
          let ax = 0, ay = 0, mort = false;
          for (let k = 0; k < K.length; k++) { const q = K[k], a = q[0] - x[i], b = q[1] - y[i], d2 = a * a + b * b, e = d2 + (k === K.length - 1 ? E : q[3] * 1.5 + 60), w = q[2] / (e * Math.sqrt(e)); ax += a * w; ay += b * w; if (k < K.length - 1 && d2 < q[3] * .5) mort = true; }
          vx[i] += ax * dt; vy[i] += ay * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
          if (mort || x[i] < -60 || y[i] < -60 || x[i] > J.L + 60 || y[i] > J.H + 60) { naitre(J, i, false); continue; }
          const v = vx[i] * vx[i] + vy[i] * vy[i]; J.pt(x[i], y[i], s[i], v > 7 ? C.vert : v > 3 ? C.blanc : v > 1.6 ? C.eau : i % 3 ? C.fond : C.gris);
        }
        J.poser(); const g = J.g;
        const halo = (a, b, r, c) => { const h = g.createRadialGradient(a, b, 0, a, b, r); h.addColorStop(0, c); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(a - r, b - r, 2 * r, 2 * r); }; halo(cx, cy, 34 * J.u, 'rgba(244,247,248,.9)');
        for (const p of P) { halo(p.x, p.y, p.r * 2.6, p.c ? 'rgba(143,224,210,.45)' : 'rgba(199,242,91,.45)'); g.fillStyle = p.c ? '#8fe0d2' : '#c7f25b'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); }
      } });
    J.bouton('Big bang', () => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = M.hasard(1, 7) * J.u; x[i] = J.L / 2; y[i] = J.H / 2; vx[i] = Math.cos(a) * v; vy[i] = Math.sin(a) * v; } }, true);
    J.bouton('Enlever les planètes', () => { P = []; for (let i = 0; i < n; i++) if (i % 2) naitre(J, i, true); });
    return J;
  } });
