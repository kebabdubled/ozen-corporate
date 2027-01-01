/* Bouton « Écouter l'agent » : lit l'échange et affiche le texte de chaque réplique. Sans fichier audio, le bouton reste caché. */
(function () {
  'use strict';
  const X = window.OZEN_EXTRAIT, $ = (s) => document.querySelector(s);
  const b = $('[data-ecoute]'), boite = $('[data-ext]');
  if (!X || !X.src || !b || !boite) return;
  const txt = $('[data-ecoute-txt]'), qui = $('[data-ext-qui]'), texte = $('[data-ext-texte]'), barre = $('[data-ext-barre]');
  const son = new Audio(); son.preload = 'none'; son.src = X.src;
  b.hidden = false; $('[data-sans-extrait]').hidden = true;
  const etat = () => { const joue = !son.paused; b.classList.toggle('joue', joue); txt.textContent = joue ? 'Pause' : son.currentTime > 0 && !son.ended ? 'Reprendre' : innerWidth < 385 ? 'Écouter' : "Écouter l'agent"; };
  const suivre = () => {
    let l = X.lignes[0]; for (const x of X.lignes) if (son.currentTime >= x.t) l = x;
    if (texte.textContent !== l.texte) { texte.textContent = l.texte; qui.textContent = l.qui; boite.dataset.qui = l.qui; }
    barre.style.transform = `scaleX(${son.duration ? son.currentTime / son.duration : 0})`;
  };
  b.addEventListener('click', () => {
    if (!son.paused) { son.pause(); return; }
    boite.hidden = false; suivre();
    son.play().catch(() => { qui.textContent = ''; texte.textContent = "Le son n'a pas pu démarrer. Touchez à nouveau le bouton."; });
  });
  etat();
  ['play', 'pause', 'ended'].forEach((e) => son.addEventListener(e, etat));
  son.addEventListener('timeupdate', suivre);
  $('[data-ext-fermer]').addEventListener('click', () => { son.pause(); son.currentTime = 0; boite.hidden = true; etat(); b.focus({ preventScroll: true }); });
})();
