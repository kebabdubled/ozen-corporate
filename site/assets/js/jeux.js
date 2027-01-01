/* Espace jeux. Pour ajouter un jeu : un fichier qui fait (window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id, nom, consigne, creer(zone) }),
   chargé avant celui-ci. Les onglets apparaissent tout seuls à partir de deux jeux. */
(function () {
  'use strict';
  const L = window.OZEN_JEUX || [], place = document.querySelector('[data-jeux]');
  if (!place || !L.length) return;
  const consigne = document.querySelector('[data-jeux-consigne]'), choix = document.querySelector('[data-jeux-choix]'), crees = new Map(), b = [];
  let courant = null;
  const montrer = (j) => {
    if (courant && crees.get(courant.id).jeu && crees.get(courant.id).jeu.arreter) crees.get(courant.id).jeu.arreter();
    window.OZEN_JEU_COURANT = null;
    if (!crees.has(j.id)) { const zone = document.createElement('div'); zone.className = 'jeu'; place.append(zone); crees.set(j.id, { zone, jeu: j.creer(zone) }); }
    window.OZEN_JEU_COURANT = crees.get(j.id).jeu;
    crees.forEach((c, id) => { c.zone.hidden = id !== j.id; });
    consigne.textContent = j.consigne; courant = j;
    b.forEach((x, i) => { x.setAttribute('aria-pressed', String(L[i] === j)); if (L[i] === j && choix.scrollWidth > choix.clientWidth) choix.scrollTo({ left: x.offsetLeft - (choix.clientWidth - x.offsetWidth) / 2, behavior: 'smooth' }); });
  };
  if (L.length > 1) {
    L.forEach((j) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'chip'; x.textContent = j.nom; x.addEventListener('click', () => montrer(j)); choix.append(x); b.push(x); });
    choix.hidden = false;
  }
  montrer(L[0]);
})();
