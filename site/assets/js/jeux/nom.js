/* Votre nom : le visiteur écrit le nom de son entreprise, il se forme en particules. Rien n'est envoyé ni enregistré. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'nom', nom: 'Votre nom', consigne: 'Écrivez le nom de votre entreprise et regardez-le se former. Puis passez le doigt dessus. Rien n\'est enregistré.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, N = M.nuee(innerWidth < 700 ? 3000 : 7000); let texte = 'Votre nom', neuf = true;
    const ecrire = (J) => {
      const k = 2, c = document.createElement('canvas'); c.width = J.L * k; c.height = J.H * k;
      const g = c.getContext('2d', { willReadFrequently: true }), mots = texte.split(/\s+/); let lignes = [texte];
      if (texte.length > 9 && mots.length > 1) { let m = 1, best = 99; for (let i = 1; i < mots.length; i++) { const d = Math.max(mots.slice(0, i).join(' ').length, mots.slice(i).join(' ').length); if (d < best) { best = d; m = i; } } lignes = [mots.slice(0, m).join(' '), mots.slice(m).join(' ')]; }
      const style = (t) => `800 ${t}px Archivo, "Helvetica Neue", Arial, sans-serif`; g.font = style(100);
      const fin = lignes.length - 1, large = Math.max(...lignes.map((l, i) => g.measureText(l + (i === fin ? '.' : '')).width));
      const t = Math.min(100 * c.width * .86 / large, c.height * .7 / lignes.length / 1.05, c.height * .42); g.font = style(t); g.textBaseline = 'middle';
      lignes.forEach((l, i) => { const w = g.measureText(l + (i === fin ? '.' : '')).width, x = (c.width - w) / 2, y = c.height / 2 + (i - fin / 2) * t * 1.05; g.fillStyle = '#f00'; g.fillText(l, x, y); if (i === fin) { g.fillStyle = '#0f0'; g.fillText('.', x + w - g.measureText('.').width, y); } });
      const p = g.getImageData(0, 0, c.width, c.height).data, W = c.width, bord = [], plein = [], o = (x, y) => p[(y * W + x) * 4 + 3] > 128;
      for (let y = 2; y < c.height - 2; y += 1) for (let x = 2; x < W - 2; x += 1) if (o(x, y)) { const v = p[(y * W + x) * 4 + 1] > 128; if (!o(x - 2, y) || !o(x + 2, y) || !o(x, y - 2) || !o(x, y + 2)) bord.push([x / k, y / k, v]); else if ((x + y) % 3 === 0) plein.push([x / k, y / k, v]); }
      if (!bord.length) return;
      for (let i = 0; i < N.n; i++) { const e = i % 10 < 6 || !plein.length, s = e ? bord : plein, q = s[(Math.random() * s.length) | 0]; N.hx[i] = q[0]; N.hy[i] = q[1]; N.c[i] = q[2] ? M.C.vert : e ? M.C.blanc : M.C.sombre; if (neuf) { N.x[i] = Math.random() * J.L; N.y[i] = Math.random() * J.H; } }
      neuf = false; J.toile.setAttribute('aria-label', `« ${texte} » écrit en particules`);
    };
    const J = M.creer(zone, { titre: 'Un nom écrit en particules', taille: (J) => { ecrire(J); if (document.fonts) document.fonts.load('800 100px Archivo').then(() => ecrire(J)).catch(() => {}); }, image: (J, dt) => { N.image(J, dt); J.poser(); } });
    const f = M.el('form', 'jeu__f'), champ = M.el('input'), b = M.el('button', 'btn', 'Former'); champ.type = 'text'; champ.maxLength = 28; champ.placeholder = 'Nom de votre entreprise'; champ.autocomplete = 'off'; champ.setAttribute('aria-label', 'Nom de votre entreprise'); b.type = 'submit'; f.append(champ, b); J.barre.append(f);
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = champ.value.trim().replace(/[.\s]+$/, '').replace(/\s+/g, ' '); if (!v) { champ.focus(); return; } texte = v; champ.blur(); N.boum(J.L / 2, J.H / 2, 1.5); setTimeout(() => ecrire(J), 260); J.message('Votre site pourrait s\'ouvrir comme ça.', 'En parler'); J.lancer(); });
    J.bouton('Exploser', () => N.boum(J.L * M.hasard(.3, .7), J.H / 2, 1.9));
    return J;
  } });
