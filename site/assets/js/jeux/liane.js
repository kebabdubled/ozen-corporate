/* Liane : garder appuyé pour s'accrocher à la liane la plus proche, relâcher pour s'élancer. La rivière est en dessous. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'liane', nom: 'Liane', consigne: 'Gardez appuyé pour vous accrocher à une liane, relâchez pour vous élancer vers la suivante. Ne tombez pas à l\'eau. Au clavier : barre d\'espace.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, E = M.etincelles(900); let A = [], p = null, etat = 'attente', cam = 0, corde = null, U = 1, sol = 0, points = 0, touche = false;
    const feuilles = Array.from({ length: 40 }, () => [Math.random(), M.hasard(-7, 7), M.hasard(1, 2.4), Math.random()]);
    const ancre = () => { const d = A[A.length - 1], i = A.length; A.push({ x: d ? d.x + M.hasard(125, 150 + Math.min(45, i * 2)) * U : 90 * U, y: M.hasard(8, 58) * U, long: M.hasard(100, 140) * U, vu: false, ph: Math.random() * 6 }); };
    const raz = (J) => { U = J.H / 340; sol = J.H - 34 * U; A = []; for (let i = 0; i < 14; i++) ancre(); const a = A[0]; a.y = 20 * U; a.vu = true; p = { x: a.x - 78 * U, y: a.y + 92 * U, vx: 0, vy: 0 }; corde = { a, r: Math.hypot(p.x - a.x, p.y - a.y) }; cam = 0; points = 0; etat = 'attente'; };
    const attraper = () => { let m = null, md = 1e9; for (const a of A) { const dx = a.x - p.x, d = Math.hypot(dx, a.y - p.y); if (dx < -30 * U || a.y > p.y - 12 * U || d > 235 * U) continue; const q = Math.abs(dx - 70 * U); if (q < md) { md = q; m = a; } } if (!m) return; corde = { a: m, r: Math.min(Math.hypot(p.x - m.x, p.y - m.y), 165 * U) }; if (!m.vu) { m.vu = true; points++; } E.gerbe(p.x - cam, p.y, 14, 2.4 * U, .5, C.vert); };
    const appuie = (J) => { touche = true; if (etat === 'perdu') { if (performance.now() - J.tombe < 500) return; raz(J); } if (etat === 'attente') { etat = 'jeu'; J.message(''); return; } if (!corde) attraper(); };
    const lache = () => { if (!touche) return; touche = false; if (etat === 'jeu' && corde) { corde = null; p.vx *= 1.08; p.vy = p.vy * 1.05 - 1.1 * U; } };
    const perdu = (J) => { etat = 'perdu'; J.tombe = performance.now(); const r = M.record('liane', points); for (let i = 0; i < 130; i++) E.jet(p.x - cam + M.hasard(-8, 8), sol, M.hasard(-3, 3) * U, M.hasard(-7, -1) * U, M.hasard(.6, 1.4), i % 3 ? C.eau : C.blanc, 2); J.message(`Plouf ! ${points} liane${points > 1 ? 's' : ''}. ${points > r ? 'Nouveau record !' : `Record : ${r}.`} Touchez pour rejouer.`); };
    const J = M.creer(zone, { titre: 'Un jeu de lianes au-dessus d\'une rivière', prise: true, taille: (J) => raz(J), bas: appuie, haut: lache, pause: (J) => { if (J.L) raz(J); J.message(''); },
      image(J, dt) {
        const G = .17 * U;
        if (etat === 'jeu') for (let pas = 0; pas < 2; pas++) {
          const h = dt / 2; p.vy += G * h; p.x += p.vx * h; p.y += p.vy * h;
          if (corde) { const a = corde.a, dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > corde.r) { const nx = dx / d, ny = dy / d; p.x = a.x + nx * corde.r; p.y = a.y + ny * corde.r; const v = p.vx * nx + p.vy * ny; if (v > 0) { p.vx -= v * nx; p.vy -= v * ny; } const tx = ny, ty = -nx, w = p.vx * tx + p.vy * ty; if (w > 0 && w < 6.6 * U) { p.vx += tx * .035 * U * h; p.vy += ty * .035 * U * h; } } if (p.y > sol - 10 * U) corde.r = Math.max(60 * U, corde.r - 1.2 * U * h); else if (corde.r > 135 * U) corde.r -= .7 * U * h; }
          if (p.y < 6 * U) { p.y = 6 * U; p.vy = Math.max(0, p.vy); }
          if (p.y > sol && !corde) { perdu(J); break; }
        }
        cam += (Math.max(0, p.x - J.L * .3) - cam) * .12 * dt; while (A[A.length - 1].x < cam + J.L + 300 * U) ancre(); while (A.length > 30 && A[0].x < cam - 400 * U) A.shift();
        const g = J.g, vus = A.filter((a) => a.x > cam - 60 && a.x < cam + J.L + 60), bouts = [];
        for (const a of vus) { const tenu = corde && corde.a === a && etat !== 'perdu', bx = tenu ? p.x : a.x + (M.reduce ? 0 : Math.sin(J.t * 1.1 + a.ph) * 9 * U), by = tenu ? p.y : a.y + a.long; bouts.push([a, bx, by, tenu]); for (const f of feuilles) { const t = f[0], px = a.x + (bx - a.x) * t - cam + f[1] * U * (tenu ? .6 : 1), py = a.y + (by - a.y) * t; J.pt(px, py, f[2], tenu ? C.vert : f[3] < .3 ? C.eau : C.fond); } for (let i = 0; i < 26; i++) { const r = (i % 13) / 13 * 26 * U, q = i * 2.4 + a.ph; J.pt(a.x - cam + Math.cos(q) * r, a.y + Math.sin(q) * r * .45 - 4 * U, 1.8, i % 4 ? C.fond : C.eau); } }
        const vag = M.reduce ? 0 : J.t; for (let i = 0; i < 520; i++) { const z = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, wx = ((Math.abs(Math.sin(i * 78.233) * 9631.17) % 1 * (J.L + 20) - cam * (.7 + z * .5) - vag * 30 * (.4 + z)) % (J.L + 20) + J.L + 20) % (J.L + 20) - 10, wy = sol + z * (J.H - sol) + Math.sin(wx * .03 + vag * 2 + z * 6) * 2.4 * U; J.pt(wx, wy, 1 + z, i % 7 === 0 ? C.blanc : i % 2 ? C.eau : C.fond); }
        if (etat !== 'perdu') { E.jet(p.x - cam, p.y, M.hasard(-.4, .4), M.hasard(-.3, .5), .55, Math.random() < .5 ? C.vert : C.eau, 2); for (let i = 0; i < 90; i++) { const r = 8.5 * U * Math.sqrt(i / 90), q = i * 2.399 + J.t * 3; J.pt(p.x - cam + Math.cos(q) * r, p.y + Math.sin(q) * r, 2, i < 14 ? C.blanc : C.vert); } }
        E.image(J, dt, .12 * U); J.poser(); g.lineWidth = 1.6; for (const [a, bx, by, tenu] of bouts) { g.strokeStyle = tenu ? '#c7f25b' : 'rgba(143,224,210,.42)'; g.beginPath(); g.moveTo(a.x - cam, a.y - 8 * U); g.quadraticCurveTo((a.x + bx) / 2 - cam, (a.y + by) / 2 + (tenu ? 0 : 6), bx - cam, by); g.stroke(); }
        J.scoreSi(['Lianes', points], ['Record', Math.max(points, rec())]);
      } });
    let lu = null; const rec = () => { if (lu === null || etat === 'perdu') lu = M.record('liane', 0); return lu; };
    J.toile.tabIndex = 0; J.toile.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) appuie(J); } }); J.toile.addEventListener('keyup', (e) => { if (e.code === 'Space') lache(); });
    J.bouton('Recommencer', () => { raz(J); J.message(''); });
    J.test = () => ({ p, corde: !!corde, etat, points, U, A, sol });
    return J;
  } });
