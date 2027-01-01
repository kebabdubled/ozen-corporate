/* Avant / après : on fait glisser la barre, le vieux site devient le nouveau. Entreprises et sites fictifs. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'avant', nom: 'Avant / après', consigne: 'Faites glisser la barre : le vieux site devient le nouveau. Choisissez un métier proche du vôtre. Entreprises fictives.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, E = M.etincelles(700); let x = .5, tire = false, touche = false, debut = -1;
    const S = [
      { m: 'Restaurant', img: 'restaurant', nom: 'La Table du Port', titre: 'Votre table, réservée en deux gestes.', p: 'Cuisine de saison, face aux bateaux.', b: 'Réserver une table', i: ['Ouvert ce soir', 'Carte du jour', 'Venir'], menu: ['La carte', 'Le lieu', 'Horaires'], v: 'Pour reserver, merci de nous telephoner aux heures d\'ouverture' },
      { m: 'Garage', img: 'garage', nom: 'Garage des Tilleuls', titre: 'Un prix clair avant chaque réparation.', p: 'Révision, freins, pneus, toutes marques.', b: 'Demander un devis', i: ['Devis en ligne', 'Véhicule de prêt', 'Venir'], menu: ['Services', 'Tarifs', 'L\'atelier'], v: 'Devis sur place uniquement, du lundi au vendredi' },
      { m: 'Hôtel', img: 'hotel', nom: 'Hôtel du Lac', titre: 'Une nuit au calme, sans intermédiaire.', p: 'Douze chambres, à deux pas de l\'eau.', b: 'Voir les chambres', i: ['Réservation directe', 'Petit déjeuner', 'Venir'], menu: ['Chambres', 'Le lieu', 'Accès'], v: 'Pour reserver, envoyez nous un fax ou un courrier' },
      { m: 'Artisan', img: 'artisan', nom: 'Plomberie Martel', titre: 'Une fuite ? On vous répond tout de suite.', p: 'Dépannage, salle de bain, chauffage.', b: 'Décrire mon problème', i: ['Urgences', 'Devis en ligne', 'Zone couverte'], menu: ['Dépannage', 'Réalisations', 'Avis'], v: 'Site en construction, revenez bientot' }];
    const el = M.el, avant = el('div', 'av av--vieux'), apres = el('div', 'av av--neuf'), poignee = el('div', 'av__barre'); poignee.append(el('i')); const g1 = el('span', 'av__e av__e--g', 'Après'), g2 = el('span', 'av__e av__e--d', 'Avant');
    const placer = () => { apres.style.clipPath = `inset(0 ${(100 - x * 100).toFixed(2)}% 0 0)`; poignee.style.transform = `translate3d(${(x * J.L).toFixed(1)}px,0,0)`; const v = Math.round(x * 100); J.toile.setAttribute('aria-valuenow', v); J.toile.setAttribute('aria-valuetext', `${v} % du nouveau site visible`); g1.style.opacity = x > .16 ? 1 : 0; g2.style.opacity = x < .84 ? 1 : 0; };
    const gerbe = (J, dx) => { for (let i = 0; i < Math.min(16, 3 + Math.abs(dx) * .7); i++) E.jet(x * J.L, Math.random() * J.H, dx * M.hasard(.02, .16) + M.hasard(-.6, .6), M.hasard(-.9, .5), M.hasard(.4, .9), Math.random() < .7 ? C.vert : C.blanc, 2.2); };
    const aller = (J) => { const v = Math.max(0, Math.min(1, J.doigt.x / J.L)), dx = (v - x) * J.L; x = v; placer(); gerbe(J, dx); };
    const J = M.creer(zone, { titre: 'Comparer un vieux site et le nouveau', taille: () => placer(), bas(J) { touche = tire = true; aller(J); }, bouge(J) { if (tire) aller(J); }, haut() { tire = false; },
      image(J, dt) {
        if (!touche) { if (debut < 0) debut = J.t; const a = J.t - debut; if (M.reduce) x = .5; else if (a < 3.4) { const q = Math.min(1, a / 3), s = q * q * (3 - 2 * q), av = x; x = .06 + s * .5; gerbe(J, (x - av) * J.L); } placer(); }
        if (!M.reduce && Math.random() < .3) E.jet(x * J.L, Math.random() * J.H, M.hasard(-.5, .5), M.hasard(-.8, -.1), .8, C.vert, 1.8);
        E.image(J, dt, .01); J.poser();
      } });
    const J0 = J.toile; J0.setAttribute('role', 'slider'); J0.tabIndex = 0; J0.setAttribute('aria-valuemin', 0); J0.setAttribute('aria-valuemax', 100); J0.style.cursor = 'ew-resize';
    J0.addEventListener('keydown', (e) => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, Home: -1, End: 1 }[e.key]; if (!d) return; e.preventDefault(); touche = true; x = Math.max(0, Math.min(1, x + d)); placer(); J.lancer(); });
    J.scene.prepend(avant, apres); J.scene.append(poignee, g1, g2); J.scene.classList.add('av__scene');
    const puces = [], montrer = (s) => {
      const src = `assets/img/metiers/${s.img}.jpg`;
      avant.innerHTML = `<div class="vx"><p class="vx__t">~ ${s.nom} ~</p><p class="vx__m"><u>Accueil</u> | <u>Qui sommes nous</u> | <u>Photos</u> | <u>Liens</u> | <u>Livre d'or</u></p><div class="vx__c"><img src="${src}" alt=""><div><p class="vx__b">Bienvenue sur notre site internet !!!</p><p>Nous sommes heureux de vous acceuillir sur notre nouveau site. N'hesitez pas a visiter nos differentes rubriques.</p><p class="vx__r">${s.v}</p><p><u>Cliquez ici</u> pour nous contacter</p></div></div><p class="vx__f">Vous etes le visiteur n° <b>004172</b> - Derniere mise a jour : mars 2009</p></div>`;
      apres.innerHTML = `<img class="nf__i" src="${src}" alt=""><div class="nf"><div class="nf__h"><b>${s.nom}</b><span>${s.menu.map((q) => `<i>${q}</i>`).join('')}</span></div><div class="nf__c"><p class="nf__t">${s.titre}</p><p class="nf__p">${s.p}</p><span class="nf__b">${s.b}</span></div><div class="nf__f">${s.i.map((q) => `<i>${q}</i>`).join('')}</div></div>`;
      avant.setAttribute('aria-hidden', 'true'); apres.setAttribute('aria-hidden', 'true'); puces.forEach((b, i) => b.setAttribute('aria-pressed', String(S[i] === s))); J0.setAttribute('aria-label', `${s.nom} : faire glisser du vieux site vers le nouveau`); placer(); if (J.H) E.gerbe(x * J.L, J.H / 2, 90, 6 * J.u, .9, [C.vert, C.blanc]);
    };
    const gr = el('div', 'jeu__puces'); gr.setAttribute('role', 'group'); gr.setAttribute('aria-label', 'Choisir un métier');
    S.forEach((s) => { const b = el('button', 'chip', s.m); b.type = 'button'; b.addEventListener('click', () => { montrer(s); J.lancer(); }); puces.push(b); gr.append(b); });
    J.barre.append(gr); J.lien('Refaire mon site', 'site'); montrer(S[0]); J.test = () => ({ x });
    return J;
  } });
