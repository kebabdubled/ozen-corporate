/* Cascade : l'eau tombe en particules, on trace des lignes au doigt pour la guider et remplir chaque lettre du logo. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'cascade', nom: 'Cascade', consigne: 'L\'eau ne tombe qu\'à un endroit. Tracez des lignes au doigt pour la guider et remplir toutes les lettres du logo.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, F = M.forme('logo'), n = innerWidth < 700 ? 750 : 1300, f = () => new Float32Array(n), x = f(), y = f(), vx = f(), vy = f(), vie = f();
    const COUPES = [0, .2464, .4571, .669, .92, 1.01], PLEIN = 260; let lettres = [], traits = [], ex = 1, ox = 0, oy = 0, k = 0, gagne = 0, cours = null, E = M.etincelles(700);
    const raz = (J) => { traits = []; gagne = 0; vie.fill(0); lettres.forEach((l) => { l.eau = 0; }); J.message(''); };
    const J = M.creer(zone, { titre: 'De l\'eau en particules à guider vers les lettres du logo', prise: true,
      taille(J) {
        ex = J.L * (J.L > 700 ? .62 : .88) / F.l; ox = J.L / 2; oy = J.H - F.h * ex / 2 - 22 * J.u;
        lettres = COUPES.slice(0, 5).map((c, i) => { const dans = (q) => { const r = (q[0] + F.l / 2) / F.l; return r >= c && r < COUPES[i + 1]; }, pas = Math.max(1, Math.round(F.plein.length / 5200 * (J.L > 700 ? 1 : 2.2))); return { eau: 0, bord: F.bord.filter(dans).filter((_, j) => J.L > 700 || j % 2 === 0), plein: F.plein.filter(dans).filter((_, j) => j % pas === 0).sort((a, b) => b[1] - a[1] + (Math.random() - .5) * 5) }; });
        traits = []; vie.fill(0);
      },
      bas(J) { cours = [[J.doigt.x, J.doigt.y]]; traits.push(cours); if (traits.length > 7) traits.shift(); },
      bouge(J) { if (!cours || !J.doigt.bas) return; const d = J.doigt, l = cours[cours.length - 1]; if (Math.hypot(d.x - l[0], d.y - l[1]) > 11) { cours.push([d.x, d.y]); if (cours.length > 60) cours = null; } },
      haut() { if (cours && cours.length < 2) traits = traits.filter((t) => t !== cours); cours = null; },
      image(J, dt) {
        const src = J.L * .5 + (M.reduce ? 0 : Math.sin(J.t * .5) * J.L * .03), G = .16 * J.u;
        for (let q = 0; q < (J.L > 700 ? 6 : 4); q++) { k = (k + 1) % n; x[k] = src + M.hasard(-13, 13) * J.u; y[k] = -M.hasard(0, 8); vx[k] = M.hasard(-.2, .2); vy[k] = M.hasard(1.5, 2.6); vie[k] = 9; }
        const S = []; for (const t of traits) for (let i = 1; i < t.length; i++) S.push([t[i - 1][0], t[i - 1][1], t[i][0], t[i][1]]);
        for (let i = 0; i < n; i++) {
          if (vie[i] <= 0) continue; vie[i] -= dt / 60; vy[i] = Math.min(9 * J.u, vy[i] + G * dt); vx[i] *= .998;
          let X = x[i] + vx[i] * dt, Y = y[i] + vy[i] * dt;
          for (const s of S) {
            if ((X < s[0] - 9 && X < s[2] - 9) || (X > s[0] + 9 && X > s[2] + 9) || (Y < s[1] - 9 && Y < s[3] - 9) || (y[i] > s[1] + 9 && y[i] > s[3] + 9)) continue;
            const a = s[2] - s[0], b = s[3] - s[1], l = Math.hypot(a, b) || 1, nx = -b / l, ny = a / l, d0 = (x[i] - s[0]) * nx + (y[i] - s[1]) * ny, d1 = (X - s[0]) * nx + (Y - s[1]) * ny, u = ((X - s[0]) * a + (Y - s[1]) * b) / (l * l);
            if (u < -.05 || u > 1.05) continue; const c = d0 >= 0 ? 1 : -1;
            if (d0 * d1 <= 0 || Math.abs(d1) < 2.5) { const vn = vx[i] * nx + vy[i] * ny; if (vn * c < 0) { vx[i] -= vn * nx * 1.12; vy[i] -= vn * ny * 1.12; } X += (c * 2.6 - d1) * nx; Y += (c * 2.6 - d1) * ny; vx[i] += M.hasard(-.05, .05); }
          }
          x[i] = X; y[i] = Y; if (Y > J.H + 6 || X < -10 || X > J.L + 10) { vie[i] = 0; continue; }
          const mx = (X - ox) / ex + F.l / 2, my = (Y - oy) / ex + F.h / 2;
          if (my > -1 && my < F.h && F.on(Math.round(mx), Math.round(my))) { const r = mx / F.l; let q = 0; while (q < 4 && r >= COUPES[q + 1]) q++; const l = lettres[q]; if (l.eau < (q === 4 ? PLEIN * .35 : PLEIN)) { l.eau++; vie[i] = 0; continue; } }
          J.pt(X, Y, 2.1, i % 5 ? C.eau : C.blanc); if (i % 2) J.pt(X - vx[i] * .8, Y - vy[i] * .8, 1.3, C.fond);
        }
        let tot = 0; lettres.forEach((l, q) => { const m = q === 4 ? PLEIN * .35 : PLEIN, p = Math.min(1, l.eau / m), N = Math.floor(l.plein.length * p); tot += p; for (let i = 0; i < N; i++) J.pt(ox + l.plein[i][0] * ex, oy + l.plein[i][1] * ex + (N - i < 40 && !M.reduce ? Math.sin(J.t * 6 + l.plein[i][0] * .3) * 1.2 : 0), 1.7, q === 4 ? C.vert : i % 3 ? C.fond : C.eau); for (const b of l.bord) J.pt(ox + b[0] * ex, oy + b[1] * ex, 1.3, q === 4 ? C.vert : p >= 1 ? C.blanc : C.gris); });
        const pc = Math.floor(tot / 5 * 100); J.scoreSi(['Rempli', pc + ' %'], ['Lignes', traits.length + ' / 7']);
        if (tot >= 4.999 && !gagne) { gagne = 1; J.message('Logo rempli, bravo !'); for (let q = 0; q < 5; q++) E.gerbe(J.L * (.15 + q * .175), oy, 110, 7 * J.u, 1.3, [C.vert, C.eau, C.blanc]); }
        E.image(J, dt, .1); J.poser(); const g = J.g; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#e9f2ee'; for (const t of traits) { g.beginPath(); t.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
      } });
    J.scene.classList.add('jeu__scene--haut');
    J.bouton('Effacer les lignes', () => { traits = []; }); J.bouton('Recommencer', () => raz(J));
    J.test = () => ({ eau: lettres.map((l) => l.eau), traits: traits.length });
    return J;
  } });
