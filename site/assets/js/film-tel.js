/* Film sur téléphone : images fournies par des scripts (assets/film-tel), décodées à l'avance, peintes sur une toile.
   Gardées en mémoire : une image sur 8 pour les plans proches (défilement rapide), et toutes celles autour de la position
   (défilement lent). Le reste est libéré, pour ne pas saturer la mémoire du téléphone. */
(function () {
  'use strict';
  const AVANT = 14, ARRIERE = 6, PAS = 8, EN_COURS = 4;
  let ouvrier = null, rep = new Map(), num = 0;
  try {
    ouvrier = new Worker('assets/js/decodeur.js');
    ouvrier.onmessage = (e) => { const f = rep.get(e.data.id); if (f) { rep.delete(e.data.id); f(e.data); } else if (e.data.bmp) e.data.bmp.close(); };
    ouvrier.onerror = () => { ouvrier = null; const r = [...rep.values()]; rep.clear(); r.forEach((f) => f({ erreur: true })); };
  } catch (e) { ouvrier = null; }
  // secours si l'ouvrier est refusé ou échoue : décodage par une image classique
  const parImage = (b64) => new Promise((ok) => { const im = new Image(); im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => ok(im)); im.onerror = () => ok(null); im.src = 'data:image/webp;base64,' + b64; });
  const decoder = (b64) => {
    if (!ouvrier) return parImage(b64);
    return new Promise((ok) => { const id = ++num; rep.set(id, (d) => (d.bmp ? ok(d.bmp) : parImage(b64).then(ok))); ouvrier.postMessage({ id, b64 }); });
  };

  const plans = {};
  window.FILM_LOT = (n, lot) => { const p = plans[n]; if (!p) return; for (const j in lot) p.b64[j] = lot[j]; };

  // téléchargement : un lot à la fois, le plan demandé en premier, d'abord les lots qui font bouger tous les plans
  let file = [], occupe = false;
  const suivant = () => {
    if (occupe || !file.length) return;
    file.sort((a, b) => a.rang - b.rang);
    const f = file.shift(), s = document.createElement('script');
    occupe = true; s.async = true; s.src = f.src;
    const fin = () => { occupe = false; s.remove(); f.p.maj(); suivant(); };
    s.onload = fin; s.onerror = () => { if (!f.essai) { f.essai = 1; f.rang += 50; file.push(f); } fin(); };
    document.head.append(s);
  };

  window.creerFilmTel = ({ dossier, numero, nombre, lots, large, haut, mouvement }, layer, pret) => {
    const toile = document.createElement('canvas'); toile.width = large; toile.height = haut;
    toile.className = 'film__toile'; toile.setAttribute('aria-hidden', 'true');
    const g = toile.getContext('2d');
    // fondu du haut et du bas peint dans la toile : le masque CSS obligeait le téléphone à tout recomposer à chaque image
    const bord = g.createLinearGradient(0, 0, 0, haut);
    [[0, 0], [.14, 1], [.86, 1], [1, 0]].forEach(([p, a]) => bord.addColorStop(p, `rgba(0,0,0,${a})`));
    const p = { b64: [], bmp: new Map(), attente: new Set(), pos: 0, sens: 1, proche: false, vue: -1, derniere: -1, pose: false, mort: false };
    const libere = (b) => { if (b.close) b.close(); };
    const cherche = (v) => { let c = -1, d = 1e9; for (const j of p.bmp.keys()) { const e = Math.abs(j - v); if (e < d) { d = e; c = j; } } return c; };
    const garde = (j) => (p.proche && (j % PAS === 0 || j === nombre - 1)) || (p.actif && (p.sens > 0 ? j >= p.pos - ARRIERE && j <= p.pos + AVANT : j >= p.pos - AVANT && j <= p.pos + ARRIERE));
    p.maj = () => {
      if (p.mort) return;
      for (const [j, b] of p.bmp) if (!garde(j) && p.bmp.size > 2 && j !== p.derniere) { p.bmp.delete(j); libere(b); }
      while (p.attente.size < EN_COURS) {
        let c = -1, d = 1e9;
        for (let j = 0; j < nombre; j++) {
          if (!p.b64[j] || p.bmp.has(j) || p.attente.has(j) || !garde(j)) continue;
          const e = Math.abs(j - p.pos) + (p.bmp.size < 4 && j % PAS ? 500 : 0);
          if (e < d) { d = e; c = j; }
        }
        if (c < 0) break;
        p.attente.add(c);
        decoder(p.b64[c]).then((b) => {
          p.attente.delete(c);
          if (!b) { p.b64[c] = null; } else if (p.mort || !garde(c)) libere(b);
          else { p.bmp.set(c, b); if (!p.pose) { p.pose = true; pret(); } }
          p.maj();
        });
      }
    };
    // x = place dans le plan (0 à 1) ; actif = plan à l'écran ; proche = à moins de deux écrans
    p.regler = (x, actif, proche) => {
      const pos = Math.round(x * (nombre - 1));
      if (pos === p.pos && actif === p.actif && proche === p.proche) return;
      if (pos !== p.pos) p.sens = pos > p.pos ? 1 : -1;
      p.pos = pos; p.actif = actif; p.proche = proche; p.maj();
    };
    // mouvement cumulé de l'image j jusqu'à la position v (entre deux images) : l'image la plus proche est déplacée d'autant
    const compose = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    const inverse = (m) => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
    const part = (k, f) => { const a = mouvement[k]; return [1 + a[0] * f, a[1] * f, a[2] * f, 1 + a[3] * f, a[4] * f, a[5] * f]; };
    const trajet = (j, v) => {
      let m = [1, 0, 0, 1, 0, 0];
      if (!mouvement || Math.abs(v - j) > PAS) return m;
      if (v >= j) for (let k = j; k < v && k < nombre - 1; k++) m = compose(part(k, Math.min(1, v - k)), m);
      else for (let k = j - 1; k >= 0 && k + 1 > v; k--) { const f = Math.max(0, v - k); m = compose(compose(part(k, f), inverse(part(k, 1))), m); }
      return m;
    };
    p.peindre = (x, dessus, flu, chute, plan) => { // chute : eau des cascades calculée sur l'image affichée (cascades.js)
      // dessus : toile des nuages, peinte sous le fondu des bords ; flu : images intermédiaires calculées (fluide.js)
      const v = x * (nombre - 1), j = cherche(v);
      if (j < 0 || (!dessus && !chute && !p.avecDessus && j === p.derniere && Math.abs(v - p.vue) < .02)) return;
      p.avecDessus = !!(dessus || chute);
      let fait = false;
      if (flu && !flu.mort && flu.pret) {
        const i = Math.min(nombre - 2, Math.floor(v)); let neuve = false;
        for (const c of [i, i + 1, i + 2, i - 1]) if (!neuve && p.bmp.has(c) && !flu.a(c)) { flu.poser(c, p.bmp.get(c), v); neuve = c !== i; } // l'image suivante est envoyée d'avance, une par affichage
        fait = flu.dessiner(v);
      }
      const b = fait ? flu.toile : p.bmp.get(j), m = fait ? null : trajet(j, v);
      g.globalCompositeOperation = 'copy'; g.drawImage(b, 0, 0, large, haut);
      if (!fait && v !== j) { g.globalCompositeOperation = 'source-over'; g.setTransform(...m); g.drawImage(b, 0, 0, large, haut); g.setTransform(1, 0, 0, 1, 0, 0); }
      if (chute && chute.dessiner(plan, j, p.bmp.get(j))) { g.globalCompositeOperation = 'source-over'; if (m) g.setTransform(...m); g.drawImage(chute.toile, 0, 0, large, haut); g.setTransform(1, 0, 0, 1, 0, 0); }
      if (dessus) { g.globalCompositeOperation = 'source-over'; g.drawImage(dessus, 0, 0, large, haut); }
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = bord; g.fillRect(0, 0, large, haut);
      p.vue = v; p.derniere = j;
      if (!toile.isConnected) { layer.append(toile); layer.classList.add('a-toile'); }
    };
    p.detruire = () => { p.mort = true; for (const b of p.bmp.values()) libere(b); p.bmp.clear(); file = file.filter((f) => f.p !== p); toile.remove(); layer.classList.remove('a-toile'); delete plans[numero]; };
    plans[numero] = p;
    for (let l = 1; l <= lots; l++) file.push({ p, src: `${dossier}${numero}-${l}.js`, rang: l === 1 ? numero : 10 + numero * 4 + l });
    suivant();
    return p;
  };
})();
