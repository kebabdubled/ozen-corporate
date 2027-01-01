/* Ne ratez aucun appel : des téléphones sonnent partout pendant 30 secondes, il faut décrocher à temps. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'appels', nom: 'Ne ratez aucun appel', consigne: 'Les téléphones sonnent de plus en plus vite. Touchez ceux qui s\'allument avant que le client raccroche. 30 secondes.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, F = M.forme('telephone'), E = M.etincelles(900); let P = [], jeu = null, forme = [];
    const J = M.creer(zone, { titre: 'Des téléphones en particules à décrocher',
      taille(J) {
        const col = J.L > 700 ? 5 : 3, lig = 3, w = J.L / col, h = (J.H - 44) / lig, t = Math.min(w, h) * .8; forme = [];
        for (let i = 0; i < 260; i++) { const s = i % 10 < 8 ? F.bord : F.plein, q = s[(Math.random() * s.length) | 0]; forme.push([q[0] / 150 * t, q[1] / 150 * t]); }
        P = []; for (let b = 0; b < lig; b++) for (let a = 0; a < col; a++) P.push({ x: (a + .5) * w, y: 44 + (b + .5) * h, r: t * .62, e: 0, reste: 0, duree: 1, ph: Math.random() * 6 });
      },
      bas(J) {
        if (!jeu) return; let m = null, md = 1e9; for (const p of P) { const d = Math.hypot(J.doigt.x - p.x, J.doigt.y - p.y); if (p.e === 1 && d < p.r + 16 && d < md) { md = d; m = p; } }
        if (m) { m.e = 2; m.reste = .45; jeu.pris++; E.gerbe(m.x, m.y, 60, 5 * J.u, .7, [C.vert, C.blanc]); }
      },
      image(J, dt) {
        const s = dt / 60;
        if (jeu) {
          jeu.reste -= s; jeu.suivant -= s; const av = 1 - jeu.reste / 30;
          if (jeu.suivant <= 0 && jeu.reste > 1) { const l = P.filter((p) => !p.e); if (l.length) { const p = l[(Math.random() * l.length) | 0]; p.e = 1; p.duree = p.reste = 1.9 - av * .95; jeu.total++; } jeu.suivant = 1.05 - av * .68; }
          J.scoreSi(['Décrochés', jeu.pris], ['Ratés', jeu.rates], ['Temps', Math.max(0, Math.ceil(jeu.reste)) + ' s']);
          if (jeu.reste <= 0) { for (const p of P) { if (p.e === 1) jeu.rates++; p.e = 0; } const { pris, rates } = jeu, r = M.record('appels', pris); jeu = null; b.textContent = 'Rejouer'; J.scene.classList.remove('en-jeu'); J.score(); J.message(rates ? `${pris} décroché${pris > 1 ? 's' : ''}, ${rates} raté${rates > 1 ? 's' : ''}. Notre agent IA, lui, répond à chaque appel.` : `${pris} appels, aucun raté. ${pris > r ? 'Record battu ! ' : ''}Notre agent IA fait pareil, toute la journée.`, 'Réserver un appel'); }
        }
        for (const p of P) {
          let c = C.repos, a = 0, e = 1;
          if (p.e === 1) { p.reste -= s; c = p.reste < .45 ? C.blanc : C.vert; a = Math.sin(J.t * 42 + p.ph) * .16; e = 1.08; if (p.reste <= 0) { p.e = 3; p.reste = .4; if (jeu) jeu.rates++; } }
          else if (p.e) { p.reste -= s; c = p.e === 2 ? C.blanc : C.gris; e = p.e === 2 ? 1 + p.reste * .5 : 1 - p.reste * .3; if (p.reste <= 0) p.e = 0; } else a = M.reduce ? 0 : Math.sin(J.t * .9 + p.ph) * .05;
          const ca = Math.cos(a) * e, sa = Math.sin(a) * e, n = p.e === 1 ? 260 : 220;
          for (let i = 0; i < n; i++) { const q = forme[i]; J.pt(p.x + q[0] * ca - q[1] * sa, p.y + q[0] * sa + q[1] * ca, p.e === 1 ? 1.9 : 1.4, c); }
        }
        E.image(J, dt, .04); J.poser();
        const g = J.g; for (const p of P) if (p.e === 1) { g.strokeStyle = '#c7f25b'; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, p.r, -Math.PI / 2, -Math.PI / 2 + Math.max(0, p.reste / p.duree) * 6.283); g.stroke(); }
      },
      pause: (J) => { if (jeu) { jeu = null; for (const p of P) p.e = 0; b.textContent = 'Commencer'; J.score(); J.scene.classList.remove('en-jeu'); } } });
    const b = J.bouton('Commencer', () => { if (jeu) { J.arreter(); return; } for (const p of P) p.e = 0; jeu = { reste: 30, suivant: .3, pris: 0, rates: 0, total: 0 }; J.message(''); b.textContent = 'Arrêter'; J.scene.classList.add('en-jeu'); }, true);
    return J;
  } });
