/* Feux d'artifice : chaque toucher lance une fusée ; certaines dessinent un cœur, une étoile ou le logo. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'feux', nom: 'Feux d\'artifice', consigne: 'Touchez le ciel pour lancer une fusée. Certaines dessinent un cœur, une étoile ou le logo.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, tel = innerWidth < 700, E = M.etincelles(tel ? 3200 : 7000), T = M.etincelles(700); let fusees = [], tour = 0, repos = 1.2, file = [];
    const tirer = (J, x, y, type) => { const h = J.H + 6 - y, v = Math.sqrt(2 * .12 * J.u * h); fusees.push({ x: x + M.hasard(-30, 30), y: J.H + 6, vx: 0, vy: -v, bx: x, by: y, type: type === undefined ? tour++ % 6 : type }); const f = fusees[fusees.length - 1]; f.vx = (x - f.x) / (v / (.12 * J.u)); };
    const eclate = (J, f) => {
      const q = tel ? 230 : 380, u = J.u, k = [C.vert, C.blanc, C.eau][(Math.random() * 3) | 0];
      if (f.type === 1 || f.type === 3 || f.type === 5) {
        const F = M.forme(['', 'reseaux', '', 'etoile', '', 'logo'][f.type]), logo = f.type === 5, r = (logo ? Math.min(J.L * .75, 520) / F.l : 150 * u / 150) , N = logo ? q * 2 : q;
        for (let i = 0; i < N; i++) { const p = F.bord[(Math.random() * F.bord.length) | 0]; E.jet(f.x, f.y, p[0] * r * .0385, p[1] * r * .0385, M.hasard(1.5, 2.1), logo && p[0] > F.l * .42 ? C.vert : logo ? C.blanc : f.type === 1 ? C.vert : C.eau, 1.9); }
        return;
      }
      if (f.type === 4) { for (let i = 0; i < q; i++) { const a = i / q * 6.283, r = (i % 2 ? 4.4 : 2.7) * u; E.jet(f.x, f.y, Math.cos(a) * r, Math.sin(a) * r * .75, M.hasard(1.3, 1.9), i % 2 ? C.blanc : C.vert, 1.9); } return; }
      for (let i = 0; i < q; i++) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z) * M.hasard(4, 4.8) * u; E.jet(f.x, f.y, Math.cos(a) * r, Math.sin(a) * r, M.hasard(1.1, 2), Math.random() < .25 ? C.blanc : k, 1.9); }
    };
    const J = M.creer(zone, { titre: 'Un feu d\'artifice en particules',
      bas(J) { repos = 5; J.d0 = performance.now(); }, haut(J, coupe) { if (!coupe) { tirer(J, J.doigt.x, Math.max(40, Math.min(J.H * .8, J.doigt.y))); repos = 5; } },
      image(J, dt) {
        repos -= dt / 60; if (repos <= 0 && !M.reduce) { repos = M.hasard(1.6, 2.8); tirer(J, J.L * M.hasard(.2, .8), J.H * M.hasard(.22, .5)); }
        file = file.filter((f) => { f.dans -= dt / 60; if (f.dans <= 0) tirer(J, f.x, f.y, f.type); return f.dans > 0; });
        fusees = fusees.filter((f) => { f.vy += .12 * J.u * dt; f.x += f.vx * dt; f.y += f.vy * dt; J.pt(f.x, f.y, 3, C.blanc); T.jet(f.x, f.y, M.hasard(-.4, .4), M.hasard(.2, 1), .5, C.vert, 1.5); if (f.vy >= -.4) { eclate(J, f); return false; } return true; });
        T.image(J, dt, .02); E.image(J, dt, .028 * J.u, .962); J.poser();
      }, pause: () => { file = []; } });
    J.bouton('Bouquet final', () => { file = []; for (let i = 0; i < 13; i++) file.push({ dans: i * .22, x: J.L * M.hasard(.15, .85), y: J.H * M.hasard(.2, .55), type: i % 5 }); file.push({ dans: 3.3, x: J.L / 2, y: J.H * .4, type: 5 }); repos = 7; }, true);
    return J;
  } });
