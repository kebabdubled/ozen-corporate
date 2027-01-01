/* Appels manqués : le visiteur règle ses propres chiffres, les appels perdus tombent et le montant du mois s'affiche. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'cout', nom: 'Coût des appels manqués', consigne: 'Réglez vos chiffres : les appels sans réponse tombent, et vous voyez ce qu\'ils vous coûtent chaque mois.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, F = M.forme('telephone'), JOURS = 22, n = innerWidth < 700 ? 1000 : 2200, f = () => new Float32Array(n), x = f(), y = f(), vx = f(), vy = f(), k = f(), e = new Uint8Array(n);
    const V = { appels: 15, rates: 20, clients: 30, valeur: 120 }, eur = (v) => Math.round(v).toLocaleString('fr-FR') + ' €'; let agent = false, montre = 0, vise = 0, silh = [], cx = 0, cy = 0, t = 0, choc = 0;
    const naitre = (J, i, tout) => { e[i] = 0; k[i] = M.hasard(-1, 1); x[i] = tout ? M.hasard(-J.L * .5, cx) : M.hasard(-60, -4); vx[i] = M.hasard(1.7, 3) * J.u * (J.L > 700 ? 1.5 : 1); };
    const J = M.creer(zone, { titre: 'Des appels en particules : ceux qui restent sans réponse tombent',
      taille(J) { const tel = J.L < 700; cx = J.L / 2; cy = J.H * (tel ? .27 : .31); t = Math.min(J.L * .34, J.H * .4); silh = []; for (let i = 0; i < 620; i++) { const s = i % 10 < 7 ? F.bord : F.plein, q = s[(Math.random() * s.length) | 0]; silh.push([q[0] / 150 * t, q[1] / 150 * t, i % 10 < 7]); } for (let i = 0; i < n; i++) naitre(J, i, true); },
      image(J, dt) {
        const actifs = Math.round(n * (.12 + .88 * V.appels / 60)), part = agent ? 0 : V.rates / 100, bas = J.H * .66; choc *= Math.pow(.9, dt);
        for (let i = 0; i < n; i++) {
          if (e[i] === 0) {
            if (i >= actifs) { x[i] = -20; continue; }
            x[i] += vx[i] * dt; const r = Math.max(0, Math.min(1, x[i] / cx)), o = 1 - r; y[i] = cy + k[i] * (J.H * .2 * o * o + t * .2) + Math.sin(x[i] * .02 + J.t * 1.5 + k[i] * 4) * 7 * o;
            if (x[i] > cx - t * .12) { if (Math.random() < part) { e[i] = 2; vx[i] = M.hasard(-.75, .75) * J.u; vy[i] = M.hasard(.1, .6); } else { e[i] = 1; choc = Math.min(1, choc + .02); } }
            J.pt(x[i], y[i], 1.6, i % 3 ? C.gris : C.blanc);
          } else if (e[i] === 1) {
            x[i] += vx[i] * 1.15 * dt; const r = Math.min(1, (x[i] - cx) / (J.L - cx)); y[i] = cy + k[i] * (t * .2 + J.H * .17 * r * r); if (x[i] > J.L + 4) { naitre(J, i); continue; } J.pt(x[i], y[i], 1.8, C.vert);
          } else { vy[i] += .022 * J.u * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt; const r = (y[i] - cy) / (bas - cy); if (r > 1 || r > .75 && Math.random() < .05 * dt) { naitre(J, i); continue; } J.pt(x[i], y[i], 2.4, i % 4 ? C.blanc : C.gris); }
        }
        const a = M.reduce ? 0 : Math.sin(J.t * 40) * .05 * choc, ca = Math.cos(a), sa = Math.sin(a); for (const q of silh) J.pt(cx + q[0] * ca - q[1] * sa, cy + q[0] * sa + q[1] * ca, q[2] ? 2 : 1.5, q[2] ? C.blanc : C.repos);
        montre = M.reduce || Math.abs(vise - montre) < 1 ? vise : montre + (vise - montre) * (1 - Math.pow(.86, dt)); const s = eur(montre); if (s !== gros.textContent) gros.textContent = s; J.poser();
      } });
    const bloc = M.el('div', 'cout'), gros = M.el('b', 'cout__n'), l1 = M.el('span', 'cout__l'), l2 = M.el('span', 'cout__a'); bloc.append(gros, l1, l2); J.scene.append(bloc);
    const regl = M.el('div', 'regls'), note = M.el('p', 'jeu__note');
    const calc = () => {
      const ratesMois = V.appels * JOURS * V.rates / 100; vise = ratesMois * V.clients / 100 * V.valeur; const nb = Math.round(ratesMois);
      l1.textContent = agent ? 'à aller chercher chaque mois : plus aucun appel sans réponse' : `perdus chaque mois, avec ${nb} appel${nb > 1 ? 's' : ''} sans réponse`; l2.textContent = `Soit ${eur(vise * 12)} sur un an`; bloc.classList.toggle('cout--ok', agent);
    };
    const suite = (a, b, p) => Array.from({ length: Math.round((b - a) / p) + 1 }, (_, i) => a + i * p);
    const R = [['Appels reçus par jour', suite(1, 60, 1), 'appels', (v) => String(v)], ['Appels sans réponse', suite(0, 60, 5), 'rates', (v) => v + ' %'], ['Appels qui deviennent clients', suite(5, 100, 5), 'clients', (v) => v + ' %'], ['Valeur d\'un client', [10, 20, 30, 50, 80, 120, 200, 300, 500, 800, 1200, 2000, 3000, 5000], 'valeur', eur]];
    for (const [nom, vals, c, txt] of R) regl.append(J.reglette(nom, vals, V[c], txt, (v) => { V[c] = v; calc(); }).el);
    J.scene.after(regl); note.textContent = `Estimation faite avec vos chiffres, sur ${JOURS} jours ouvrés. Elle suppose qu'un appel sans réponse est un client perdu, alors que certains rappellent.`;
    const b = J.bouton('Voir avec l\'agent IA', () => { agent = !agent; b.textContent = agent ? 'Voir sans l\'agent' : 'Voir avec l\'agent IA'; calc(); }, true);
    J.lien('En parler', 'telephone'); zone.append(note); calc(); J.test = () => ({ vise, V });
    return J;
  } });
