/* Jeu 1 : le logo OZEN. en particules. Le doigt ou la souris les écarte, un appui long les aspire, relâcher les fait exploser.
   Défi : attraper le point vert le plus de fois possible en 20 secondes. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({
  id: 'particules', nom: 'Particules',
  consigne: 'Passez le doigt ou la souris sur le logo. Gardez appuyé pour tout aspirer, relâchez pour tout faire exploser.',
  creer(zone) {
    'use strict';
    const F = window.OZEN_FORMES, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const toile = el('canvas', 'jeu__toile'); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', 'Le logo OZEN. dessiné par des milliers de particules');
    const hud = el('div', 'jeu__hud'), sc = el('b'), tp = el('b'); hud.hidden = true;
    const s1 = el('span', '', 'Points '), s2 = el('span', '', 'Temps '); s1.append(sc); s2.append(tp); hud.append(s1, s2);
    const fin = el('p', 'jeu__fin'); fin.setAttribute('role', 'status');
    const scene = el('div', 'jeu__scene'); scene.append(toile, hud, fin);
    const barre = el('div', 'jeu__b'), bouton = (x, c) => { const b = el('button', c, x); b.type = 'button'; barre.append(b); return b; };
    const bDefi = bouton('Défi : attrapez le point', 'btn'), bBoum = bouton('Tout exploser', 'chip'), bForme = bouton('Changer de forme', 'chip');
    zone.append(scene, barre);

    const g = toile.getContext('2d'), NB = innerWidth < 700 ? 3000 : 9000;
    let L = 0, H = 0, dpr = 1, gros = 1, bloc = null, pix = null, nb = NB, lent = 0;
    const x = new Float32Array(NB), y = new Float32Array(NB), vx = new Float32Array(NB), vy = new Float32Array(NB);
    const hx = new Float32Array(NB), hy = new Float32Array(NB), hz = new Float32Array(NB), genre = new Uint8Array(NB), taille = new Float32Array(NB), souple = new Float32Array(NB), orbite = new Float32Array(NB);
    for (let i = 0; i < NB; i++) { taille[i] = .8 + Math.random() * 1.1; souple[i] = .7 + Math.random() * .6; orbite[i] = .08 + Math.pow(Math.random(), .8) * .75; }
    const noms = ['logo', 'telephone', 'reseaux', 'etoile']; let forme = 0;

    // silhouette -> points : le contour (devant et derrière, comme le logo en verre) et un peu de matière dedans
    const lire = (nom) => {
      const m = F[nom], o = atob(m.b), oct = (k) => (o.charCodeAt(k >> 3) >> (7 - (k & 7))) & 1;
      const on = (a, b) => a >= 0 && b >= 0 && a < m.l && b < m.h && oct(b * m.l + a), bord = [], plein = [];
      for (let b = 0; b < m.h; b++) for (let a = 0; a < m.l; a++) if (on(a, b)) (on(a - 1, b) && on(a + 1, b) && on(a, b - 1) && on(a, b + 1) ? plein : bord).push([a, b]);
      return { m, bord, plein };
    };
    const formes = {};
    const poser = () => {
      const nom = noms[forme], f = formes[nom] = formes[nom] || lire(nom), { m, bord, plein } = f;
      const e = Math.min(L * .84 / m.l, H * .66 / m.h), prof = Math.min(L * .84, H) * .075;
      for (let i = 0; i < NB; i++) {
        const c = i % 10 < 7, s = c ? bord : plein, p = s[(Math.random() * s.length) | 0];
        hx[i] = (p[0] + Math.random() - m.l / 2) * e; hy[i] = (p[1] + Math.random() - m.h / 2) * e;
        hz[i] = c ? (Math.random() < .6 ? -prof : Math.random() < .7 ? prof : (Math.random() * 2 - 1) * prof) : (Math.random() * 2 - 1) * prof;
        genre[i] = nom === 'logo' && p[0] > m.l * 0.9310 ? 0 : c ? (hz[i] < 0 ? 1 : 2) : 3;
      }
    };
    const dimension = () => {
      const r = scene.getBoundingClientRect(); if (!r.width || (r.width === L && r.height === H)) return;
      const neuf = !L; L = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); gros = L > 700 ? 1.35 : 1.1;
      toile.width = Math.round(L * dpr); toile.height = Math.round(H * dpr); poser();
      bloc = L < 700 ? g.createImageData(toile.width, toile.height) : null; pix = bloc && new Uint32Array(bloc.data.buffer);
      if (neuf) for (let i = 0; i < NB; i++) { x[i] = reduce ? hx[i] + L / 2 : Math.random() * L; y[i] = reduce ? hy[i] + H / 2 : Math.random() * H; }
      demarrer();
    };

    // doigt ou souris
    let px = -999, py = -999, pvx = 0, dedans = false, appui = 0, force = 0;
    const place = (e) => { const r = toile.getBoundingClientRect(), nx = e.clientX - r.left; pvx = nx - px; px = nx; py = e.clientY - r.top; dedans = true; };
    toile.addEventListener('pointermove', (e) => { place(e); demarrer(); });
    toile.addEventListener('pointerdown', (e) => { place(e); pvx = 0; appui = performance.now(); demarrer(); });
    const lacher = (e) => { if (appui && performance.now() - appui > 260) boum(px, py, 1 + force); appui = 0; force = 0; if (e.pointerType !== 'mouse') dedans = false; };
    toile.addEventListener('pointerup', lacher);
    toile.addEventListener('pointercancel', () => { appui = 0; force = 0; dedans = false; });
    toile.addEventListener('pointerleave', () => { dedans = false; if (!defi) appui = 0; });
    scene.addEventListener('contextmenu', (e) => e.preventDefault());
    // téléphone : dès qu'on reste appuyé, ou qu'on glisse sur le côté, le doigt appartient au jeu et la page ne bouge plus.
    // Un coup de doigt vertical rapide fait toujours défiler la page.
    let t0 = 0, tx = 0, ty = 0, tenue = null;
    toile.addEventListener('touchstart', (e) => { const d = e.touches[0]; t0 = performance.now(); tx = d.clientX; ty = d.clientY; tenue = e.touches.length > 1 ? false : null; }, { passive: true });
    toile.addEventListener('touchmove', (e) => {
      if (tenue === null) { const d = e.touches[0]; tenue = !!defi || performance.now() - t0 > 140 || Math.abs(d.clientX - tx) >= Math.abs(d.clientY - ty); }
      if (tenue && e.cancelable) e.preventDefault();
    }, { passive: false });
    const boum = (cx, cy, k) => {
      for (let i = 0; i < NB; i++) { const dx = x[i] - cx, dy = y[i] - cy, d = Math.hypot(dx, dy) + 12, f = k * (9 + Math.random() * 15) * Math.min(1, 260 / d); vx[i] += dx / d * f; vy[i] += dy / d * f; }
      demarrer();
    };

    // défi
    let defi = null, record = 0;
    try { record = +localStorage.getItem('ozen-particules') || 0; } catch (e) { /* stockage refusé : record de la visite seulement */ }
    const deplacer = () => { const m = 46; let a, b, n = 0; do { a = m + Math.random() * (L - 2 * m); b = m + 26 + Math.random() * (H - 2 * m - 26); } while (++n < 12 && Math.hypot(a - defi.x, b - defi.y) < Math.min(L, H) * .4); defi.x = a; defi.y = b; defi.t = Math.random() * 6; };
    const lancer = () => { defi = { x: L / 2, y: H / 2, t: 0, s: 0, reste: 20 }; deplacer(); fin.textContent = ''; hud.hidden = false; scene.classList.add('en-jeu'); bDefi.textContent = 'Arrêter le défi'; sc.textContent = '0'; tp.textContent = '20 s'; demarrer(); };
    const arreter = (complet) => {
      const s = defi.s; defi = null; hud.hidden = true; scene.classList.remove('en-jeu'); bDefi.textContent = 'Rejouer le défi';
      if (!complet) return;
      const mieux = s > record; if (mieux) { record = s; try { localStorage.setItem('ozen-particules', s); } catch (e) { /* idem */ } }
      fin.textContent = `${s} ${s > 1 ? 'points attrapés' : 'point attrapé'}. ${mieux ? 'Nouveau record !' : `Record : ${record}.`}`;
      boum(L / 2, H / 2, 1.4);
    };
    bDefi.addEventListener('click', () => { if (defi) arreter(false); else { lancer(); scene.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
    bBoum.addEventListener('click', () => { boum(L / 2 + (Math.random() - .5) * L * .4, H / 2, 1.8); });
    bForme.addEventListener('click', () => { forme = (forme + 1) % noms.length; poser(); demarrer(); });

    // une image
    const COUL = ['#c7f25b', '#f4f7f8', '#9aa4ab', '#5d666d'], C32 = COUL.map((c) => (255 << 24 | parseInt(c.slice(5), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0);
    let vu = false, cadre = 0, avant = 0, angle = 0, inc = 0, calme = 0;
    const image = (t) => {
      cadre = 0;
      const dt = Math.max(.25, Math.min(2.2, (t - avant) / 16.67 || 1)); avant = t;
      const debut = performance.now();
      if (!vu) return;
      const cx = L / 2, cy = H / 2, tenu = appui && performance.now() - appui > 260;
      if (tenu) force = Math.min(1.4, force + .02 * dt);
      const va = reduce ? 0 : Math.sin(t / 2600) * .34 + (dedans ? (px / L - .5) * .5 : 0), vi = reduce ? 0 : Math.sin(t / 3700) * .1 + (dedans ? (py / H - .5) * .3 : 0);
      angle += (va - angle) * .05 * dt; inc += (vi - inc) * .05 * dt;
      const ca = Math.cos(angle), sa = Math.sin(angle), ci = Math.cos(inc), si = Math.sin(inc), R = Math.min(120, L * .19), foc = 900, am = Math.pow(.86, dt);
      let bouge = 0;
      if (defi) {
        defi.reste -= dt / 60; defi.t += dt * (.03 + defi.s * .002);
        const qx = defi.x + Math.cos(defi.t) * 26, qy = defi.y + Math.sin(defi.t * 1.3) * 18; defi.qx = qx; defi.qy = qy;
        if (dedans && Math.hypot(px - qx, py - qy) < 30) { defi.s++; sc.textContent = defi.s; boum(qx, qy, 1.5); deplacer(); }
        tp.textContent = Math.max(0, Math.ceil(defi.reste)) + ' s';
        if (defi.reste <= 0) arreter(true);
      }
      const lp = toile.width, hp = toile.height;
      if (bloc) pix.fill(0); else { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, L, H); }
      for (let c = 3; c >= 0; c--) {
        g.fillStyle = COUL[c]; g.globalAlpha = c === 3 ? .75 : 1;
        for (let i = 0; i < nb; i++) {
          if (genre[i] !== c) continue;
          let X = hx[i] * ca + hz[i] * sa, Z = -hx[i] * sa + hz[i] * ca; const Y = hy[i] * ci - Z * si; Z = hy[i] * si + Z * ci;
          const k = foc / (foc + Z); let tx = cx + X * k, ty = cy + Y * k;
          if (defi && c === 0) { const a = i * 2.399, r = 13 * Math.sqrt((i % 97) / 97); tx = defi.qx + Math.cos(a) * r; ty = defi.qy + Math.sin(a) * r; }
          let ax = (tx - x[i]) * .045 * souple[i], ay = (ty - y[i]) * .045 * souple[i];
          if (dedans && !(defi && c === 0)) {
            const dx = x[i] - px, dy = y[i] - py, d2 = dx * dx + dy * dy;
            if (tenu && !defi) { const d = Math.sqrt(d2) + 1, o = orbite[i] * R, f = Math.max(-2.4, Math.min(2.4, (d - o) * .07)) + .9, q = 1.5 + .5 * souple[i]; ax = -dx / d * f - dy / d * q; ay = -dy / d * f + dx / d * q; }
            else if (d2 < R * R) { const d = Math.sqrt(d2) + .01, f = (1 - d / R) * 3.6; ax += dx / d * f - dy / d * f * .45 + pvx * .015; ay += dy / d * f + dx / d * f * .45; }
          }
          vx[i] = (vx[i] + ax * dt) * am; vy[i] = (vy[i] + ay * dt) * am; x[i] += vx[i] * dt; y[i] += vy[i] * dt;
          bouge += Math.abs(vx[i]) + Math.abs(vy[i]);
          const s = taille[i] * k * (c === 0 ? 1.35 : 1.15) * gros; 
          if (!bloc) { g.fillRect(x[i], y[i], s, s); continue; }
          const n = Math.max(1, Math.round(s * dpr)), a0 = Math.round(x[i] * dpr), b0 = Math.round(y[i] * dpr);
          if (a0 < 0 || b0 < 0 || a0 + n > lp || b0 + n > hp) continue;
          for (let b = 0, o = b0 * lp + a0; b < n; b++, o += lp) for (let a = 0; a < n; a++) pix[o + a] = C32[c];
        }
      }
      if (bloc) g.putImageData(bloc, 0, 0);
      // téléphone qui peine (temps de calcul, pas cadence : le mode économie d'énergie limite à 30 images par seconde) : on allège un peu
      if (bloc) { lent = performance.now() - debut > 9 ? lent + 1 : Math.max(0, lent - .2); if (lent > 12 && nb > 1800) { nb = Math.round(nb * .85); lent = 0; } }
      g.globalAlpha = 1; pvx *= .8;
      calme = reduce && bouge / NB < .02 && !defi && !appui ? calme + 1 : 0;      // sans animation : la boucle s'arrête dès que tout est posé
      if (calme < 5) cadre = requestAnimationFrame(image);
    };
    function demarrer() { calme = 0; if (vu && !cadre && L) { avant = performance.now(); cadre = requestAnimationFrame(image); } }
    new IntersectionObserver((e) => { vu = e[e.length - 1].isIntersecting; if (vu) { dimension(); demarrer(); } else if (defi) arreter(false); }, { rootMargin: '60px' }).observe(scene);
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (vu) dimension(); }).observe(scene);
    return { arreter() { if (defi) arreter(false); } };
  }
});
