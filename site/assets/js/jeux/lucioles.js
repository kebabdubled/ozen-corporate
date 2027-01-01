/* Lucioles : dans la nuit, on guide un essaim pour éclairer un symbole caché. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'lucioles', nom: 'Lucioles', consigne: 'Un symbole est caché dans la nuit. Guidez les lucioles avec le doigt pour l\'éclairer en entier.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, n = innerWidth < 700 ? 170 : 300, f = () => new Float32Array(n), x = f(), y = f(), vx = f(), vy = f(), ph = f(), R = 9, E = M.etincelles(900);
    const noms = [['telephone', 'le téléphone'], ['reseaux', 'le cœur'], ['etoile', 'l\'étoile'], ['logo', 'le logo OZEN']]; let tour = 0, pts = [], lum = new Float32Array(0), col = 1, cellules = new Float32Array(0), trouve = 0, neuf = true;
    const cacher = (J) => {
      const [nom] = noms[tour % 4], F = M.forme(nom), e = nom === 'logo' ? J.L * .84 / F.l : Math.min(J.L, J.H) * (tour ? .62 : .72) / 150, w = F.l * e / 2, h = F.h * e / 2, cx = M.hasard(w + 12, J.L - w - 12), cy = M.hasard(Math.min(J.H / 2, h + 44), Math.max(J.H / 2, J.H - h - 14)), N = J.L > 700 ? 2600 : 1500;
      pts = []; for (let i = 0; i < N; i++) { const b = i % 10 < 7, s = b ? F.bord : F.plein, q = s[(Math.random() * s.length) | 0]; pts.push([cx + q[0] * e, cy + q[1] * e, b, nom === 'logo' && q[0] > F.l * .42]); }
      lum = new Float32Array(N); col = Math.ceil(J.L / R) + 1; cellules = new Float32Array(col * (Math.ceil(J.H / R) + 1)); trouve = 0; J.message('');
    };
    const J = M.creer(zone, { titre: 'Des lucioles à guider dans la nuit', prise: true,
      taille(J) { if (neuf) { for (let i = 0; i < n; i++) { x[i] = Math.random() * J.L; y[i] = Math.random() * J.H; ph[i] = Math.random() * 6.283; } neuf = false; } cacher(J); },
      image(J, dt) {
        const d = J.doigt, bx = d.la ? d.x : J.L / 2 + Math.cos(J.t * .5) * J.L * .3, by = d.la ? d.y : J.H / 2 + Math.sin(J.t * .8) * J.H * .28;
        for (let i = 0; i < n; i++) {
          const a = bx - x[i], b = by - y[i], e = Math.hypot(a, b) + 1, w = (8 + (i % 17) * 2.6) * J.u, k = d.la ? .2 : .035;
          vx[i] += ((a / e) * k * Math.min(1.6, (e - w) / 50) + Math.cos(J.t * 2 + ph[i] * 9) * .11) * dt; vy[i] += ((b / e) * k * Math.min(1.6, (e - w) / 50) + Math.sin(J.t * 2.3 + ph[i] * 7) * .11) * dt;
          const am = Math.pow(.955, dt); vx[i] *= am; vy[i] *= am; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
          const c = Math.floor(x[i] / R), l = Math.floor(y[i] / R); if (d.la || trouve) for (let q = -2; q < 3; q++) for (let r = -2; r < 3; r++) { const u = c + r, v = l + q; if (u >= 0 && u < col && v >= 0 && v * col + u < cellules.length && q * q + r * r < 7) cellules[v * col + u] = 1; }
          const br = .5 + .5 * Math.sin(J.t * 3 + ph[i]); if (br > .25) { J.pt(x[i], y[i], 1.4 + br * 1.6, br > .75 ? C.blanc : C.vert); if (br > .55) { const z = 3; J.pt(x[i] - z, y[i], 1, C.fond); J.pt(x[i] + z, y[i], 1, C.fond); J.pt(x[i], y[i] - z, 1, C.fond); J.pt(x[i], y[i] + z, 1, C.fond); } }
        }
        let vus = 0; pts.forEach((p, i) => { if (trouve || cellules[Math.floor(p[1] / R) * col + Math.floor(p[0] / R)]) lum[i] = Math.min(1, lum[i] + .05 * dt); if (lum[i] > 0) { vus++; J.pt(p[0], p[1], .8 + lum[i] * 1.1, p[3] ? C.vert : lum[i] < .5 ? C.fond : p[2] ? C.blanc : C.sombre); } });
        const pc = Math.round(vus / pts.length * 100); J.scoreSi(['Éclairé', pc + ' %'], ['Symbole', (tour % 4 + 1) + ' / 4']);
        if (pc >= 97 && !trouve) { trouve = 1; J.message(`Trouvé : c'est ${noms[tour % 4][1]} !`); for (let q = 0; q < 6; q++) { const p = pts[(Math.random() * pts.length) | 0]; E.gerbe(p[0], p[1], 60, 4 * J.u, 1.2, [C.vert, C.blanc]); } }
        E.image(J, dt); J.poser();
      } });
    J.bouton('Symbole suivant', () => { tour++; cacher(J); }, true);
    return J;
  } });
