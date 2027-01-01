/* Une journée avec l'agent : on avance l'heure de 8 h à 22 h, l'agent répond et les rendez-vous à confirmer s'ajoutent. Scénario fictif. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'journee', nom: 'Une journée avec l\'agent', consigne: 'Un artisan plombier, de 8 h à 22 h. Faites avancer l\'heure : l\'agent répond pendant que le patron travaille. Scénario d\'exemple.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, el = M.el, F = M.forme('telephone'), E = M.etincelles(900), D = 480, FIN = 1320, h = (a, b = 0) => a * 60 + b;
    // [heure, demande, réponse, rendez-vous éventuel]
    const A = [[h(8, 20), 'Je voudrais un devis pour une salle de bain.', 'Visite notée', 'Jeu. 14 h', 'Devis salle de bain'], [h(9, 35), 'Mon chauffe-eau fuit, c\'est urgent !', 'Urgence signalée au patron'], [h(10, 50), 'Vous venez jusque dans ma commune ?', 'Réponse donnée'], [h(11, 40), 'Il me faudrait un entretien de chaudière.', 'Rendez-vous noté', 'Ven. 9 h', 'Entretien chaudière'], [h(12, 45), 'Mon robinet de cuisine est à changer.', 'Rendez-vous noté', 'Ven. 11 h', 'Robinet cuisine'], [h(14, 30), 'Où en est mon devis ?', 'Message transmis'], [h(16, 10), 'Un radiateur ne chauffe plus.', 'Rendez-vous noté', 'Lun. 8 h 30', 'Radiateur froid'], [h(18, 50), 'Vous êtes encore ouverts ?', 'Rendez-vous noté', 'Lun. 10 h', 'Fuite sous évier'], [h(20, 15), 'C\'est pour remplacer une douche.', 'Visite notée', 'Mar. 14 h', 'Devis douche'], [h(21, 30), 'On peut me rappeler demain ?', 'Rappel noté pour 8 h']];
    const E0 = [[h(8), 'Le patron est sur la route'], [h(9), 'Le patron est en chantier'], [h(12), 'Pause déjeuner'], [h(13, 30), 'Le patron est en chantier'], [h(18, 30), 'L\'entreprise est fermée']];
    const petit = matchMedia('(max-width: 860px)'); let t = h(8), joue = false, demarre = false, vus = -1, silh = [], px = 0, py = 0, choc = 0, montree = '';
    const bloc = el('div', 'jr'), tete = el('div', 'jr__t'), heure = el('b', 'jr__h'), etat = el('span', 'jr__e'), cpt = el('p', 'jr__n'), col1 = el('div', 'jr__c'), col2 = el('div', 'jr__c'), fil = el('ol', 'jr__l'), ag = el('ol', 'jr__l jr__l--ag'); tete.append(heure, etat, cpt); col1.append(el('p', 'jr__k', 'L\'agent répond'), fil); col2.append(el('p', 'jr__k', 'Rendez-vous à confirmer'), ag); bloc.append(tete, col1, col2);
    const lig = (a, b, c) => { const l = el('li'); l.append(el('span', 'jr__q', a), el('span', 'jr__d', b)); if (c) l.append(el('span', 'jr__r', c)); return l; }, txt = (v) => `${Math.floor(v / 60)} h ${String(v % 60).padStart(2, '0')}`;
    const J = M.creer(zone, { titre: 'Un téléphone en particules qui sonne au fil de la journée',
      taille(J) { const tel = petit.matches, s = tel ? 84 : Math.min(J.L * .2, J.H * .42); px = tel ? J.L - 62 : J.L * .155; py = tel ? 66 : J.H * .7; silh = []; for (let i = 0; i < (tel ? 300 : 620); i++) { const q = i % 10 < 7 ? F.bord : F.plein, p = q[(Math.random() * q.length) | 0]; silh.push([p[0] / 150 * s, p[1] / 150 * s, i % 10 < 7]); } vus = -1; ecrire(J); },
      image(J, dt) {
        if (!demarre) { demarre = true; if (!M.reduce) jouer(true); }
        if (joue) { t = Math.min(FIN, t + dt / 60 * 32); if (t >= FIN) jouer(false); ecrire(J); }
        choc *= Math.pow(.965, dt); const a = M.reduce ? 0 : Math.sin(J.t * 38) * .17 * Math.min(1, choc), ca = Math.cos(a), sa = Math.sin(a);
        for (const q of silh) J.pt(px + q[0] * ca - q[1] * sa, py + q[0] * sa + q[1] * ca, q[2] ? 2 : 1.5, choc > .25 ? C.vert : q[2] ? C.gris : C.sombre);
        E.image(J, dt, .02); J.poser();
      }, pause() { jouer(false); } });
    const ecrire = (J) => {
      const v = Math.floor(t / 5) * 5, s = txt(v); if (s !== montree) { montree = s; heure.textContent = s; r.input.value = (v - D) / 5; r.maj(); etat.textContent = E0.filter((q) => q[0] <= v).pop()[1]; }
      const n = A.filter((q) => q[0] <= t).length; if (n === vus) return; const plus = n > vus && vus >= 0; vus = n;
      const faits = A.slice(0, n), rdv = faits.filter((q) => q[3]), tel = petit.matches, tard = faits.filter((q) => q[0] >= h(18, 30)).length;
      fil.replaceChildren(...faits.slice(tel ? -2 : -4).reverse().map((q) => lig(txt(q[0]), `« ${q[1]} »`, q[2]))); if (!n) fil.append(el('li', 'jr__vide', 'En attente du premier appel'));
      ag.replaceChildren(...rdv.slice(tel ? -3 : -6).reverse().map((q) => lig(q[3], q[4]))); if (!rdv.length) ag.append(el('li', 'jr__vide', 'Rien pour le moment'));
      cpt.textContent = `${n} appel${n > 1 ? 's' : ''}, ${n} réponse${n > 1 ? 's' : ''}${tard ? `, dont ${tard} après la fermeture` : ''}`;
      if (plus) { choc = 1.6; if (fil.firstChild) fil.firstChild.classList.add('neuf'); if (faits[n - 1][3] && ag.firstChild) ag.firstChild.classList.add('neuf'); for (let i = 0; i < 90; i++) { const an = M.hasard(-.9, .9) + (tel ? 2.2 : -.4), v = M.hasard(1, 5) * J.u; E.jet(px, py, Math.cos(an) * v, Math.sin(an) * v, M.hasard(.5, 1.2), i % 3 ? C.vert : C.blanc, 1.9); } }
    };
    const jouer = (v) => { joue = v; b.textContent = v ? 'Pause' : t >= FIN ? 'Revoir la journée' : 'Lancer la journée'; };
    const b = J.bouton('Lancer la journée', () => { demarre = true; if (!joue && t >= FIN) { t = D; vus = -1; ecrire(J); } jouer(!joue); }, true);
    const r = J.reglette('Heure', Array.from({ length: (FIN - D) / 5 + 1 }, (_, i) => D + i * 5), D, txt, (v) => { demarre = true; jouer(false); t = v; ecrire(J); });
    const rs = el('div', 'regls regls--1'); rs.append(r.el); J.scene.after(rs); J.scene.append(bloc); J.scene.classList.add('jr__scene'); J.lien('Avoir le mien', 'telephone'); ecrire(J); J.test = () => ({ t, vus });
    return J;
  } });
