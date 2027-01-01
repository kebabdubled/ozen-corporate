/* Moteur commun des simulations : toile, doigt ou souris, boutons, score, boucle arrêtée hors écran.
   Les particules sont écrites dans une seule image (J.pt), puis les traits et le texte sont dessinés par-dessus (J.g). */
(function () {
  'use strict';
  const F = window.OZEN_FORMES;
  const c32 = (h) => (255 << 24 | parseInt(h.slice(5), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const cache = {};
  window.OZEN_MOTEUR = {
    C: { vert: c32('#c7f25b'), blanc: c32('#f4f7f8'), gris: c32('#9aa4ab'), sombre: c32('#4c5a57'), eau: c32('#8fe0d2'), fond: c32('#2f7f72'), repos: c32('#71827d') },
    reduce, el,
    // points d'une silhouette, en coordonnées centrées ; b = vrai sur le contour
    forme(nom) {
      if (cache[nom]) return cache[nom];
      const m = F[nom], o = atob(m.b), on = (a, b) => a >= 0 && b >= 0 && a < m.l && b < m.h && (o.charCodeAt((b * m.l + a) >> 3) >> (7 - ((b * m.l + a) & 7))) & 1, bord = [], plein = [];
      for (let b = 0; b < m.h; b++) for (let a = 0; a < m.l; a++) if (on(a, b)) (on(a - 1, b) && on(a + 1, b) && on(a, b - 1) && on(a, b + 1) ? plein : bord).push([a - m.l / 2, b - m.h / 2]);
      return (cache[nom] = { l: m.l, h: m.h, bord, plein, on });
    },
    hasard: (a, b) => a + Math.random() * (b - a),
    record(cle, v) { let r = 0; try { r = +localStorage.getItem('ozen-' + cle) || 0; if (v > r) localStorage.setItem('ozen-' + cle, v); } catch (e) { /* stockage refusé */ } return r; },
    // o : { titre, prise : vrai si le doigt appartient toujours au jeu, taille(J), image(J, dt), bas, bouge, haut, pause }
    creer(zone, o) {
      const toile = el('canvas', 'jeu__toile'), g = toile.getContext('2d'), scene = el('div', 'jeu__scene'), hud = el('div', 'jeu__hud'), fin = el('p', 'jeu__fin'), barre = el('div', 'jeu__b');
      toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', o.titre); fin.setAttribute('role', 'status'); hud.hidden = true;
      scene.append(toile, hud, fin); zone.append(scene, barre);
      if (o.prise) scene.classList.add('en-jeu');
      let img = null, pix = null, lp = 0, hp = 0, vu = false, cadre = 0, avant = 0;
      const J = { g, scene, toile, barre, L: 0, H: 0, dpr: 1, t: 0, vu: () => vu, doigt: { x: -999, y: -999, ax: 0, ay: 0, bas: false, la: false, depuis: 0 } }, d = J.doigt;
      J.pt = (x, y, s, c) => {
        const e = s * J.dpr * J.ech, n = e < 1.5 ? 1 : Math.round(e), a = Math.round(x * J.dpr), b = Math.round(y * J.dpr);
        if (a < 0 || b < 0 || a + n > lp || b + n > hp) return;
        for (let j = 0, k = b * lp + a; j < n; j++, k += lp) for (let i = 0; i < n; i++) pix[k + i] = c;
      };
      J.poser = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(img, 0, 0); g.setTransform(J.dpr, 0, 0, J.dpr, 0, 0); };
      J.bouton = (x, action, principal) => { const b = el('button', principal ? 'btn' : 'chip', x); b.type = 'button'; b.addEventListener('click', () => { action(b); lancer(); }); barre.append(b); return b; };
      J.score = (...v) => { hud.hidden = !v.length; hud.replaceChildren(...v.map(([n, x]) => { const s = el('span', '', n + ' '); s.append(el('b', '', String(x))); return s; })); };
      // lien vers le formulaire, avec le bon besoin déjà coché
      J.lien = (x, service) => { const a = el('a', 'btn btn--ghost', x); a.href = '#contact'; a.addEventListener('click', () => { const c = document.querySelector(`[data-chip="${service}"]`); if (c) c.click(); }); barre.append(a); return a; };
      // réglette : libellé, valeur affichée, valeurs possibles
      J.reglette = (nom, valeurs, depart, texte, change) => {
        const l = el('label', 'regl'), t = el('span', 'regl__t', nom), v = el('output', 'regl__v'), r = el('input'); r.type = 'range'; r.min = 0; r.max = valeurs.length - 1; r.step = 1; r.value = valeurs.indexOf(depart);
        const maj = () => { const k = valeurs[+r.value]; v.textContent = texte(k); r.setAttribute('aria-valuetext', texte(k)); r.style.setProperty('--p', r.value / r.max * 100 + '%'); return k; };
        r.addEventListener('input', () => { change(maj()); lancer(); }); maj(); l.append(t, v, r); return { el: l, input: r, maj };
      };
      let dernier = ''; J.scoreSi = (...v) => { const k = JSON.stringify(v); if (k !== dernier) { dernier = k; J.score(...v); } };
      J.message = (x, lien) => { fin.textContent = x || ''; fin.classList.toggle('a-texte', !!x); if (lien) { const a = el('a', '', lien); a.href = '#contact'; a.style.pointerEvents = 'none'; setTimeout(() => { a.style.pointerEvents = ''; }, 1100); /* pas de clic par erreur en fin de partie */ fin.append(' ', a); } };
      const place = (e) => { const r = toile.getBoundingClientRect(); d.ax = d.x; d.ay = d.y; d.x = e.clientX - r.left; d.y = e.clientY - r.top; if (!d.la) { d.ax = d.x; d.ay = d.y; } d.la = true; };
      toile.addEventListener('pointerdown', (e) => { d.la = false; place(e); d.bas = true; d.depuis = performance.now(); try { toile.setPointerCapture(e.pointerId); } catch (x) { /* sans capture */ } if (o.bas) o.bas(J); lancer(); });
      toile.addEventListener('pointermove', (e) => { place(e); if (o.bouge) o.bouge(J); });
      const leve = (e) => { const b = d.bas; d.bas = false; if (e.pointerType !== 'mouse') d.la = false; if (b && o.haut) o.haut(J, e.type === 'pointercancel'); };
      toile.addEventListener('pointerup', leve); toile.addEventListener('pointercancel', leve);
      toile.addEventListener('pointerleave', () => { if (!d.bas) d.la = false; });
      scene.addEventListener('contextmenu', (e) => e.preventDefault());
      let tx = 0, ty = 0, tenue = null;
      toile.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; tenue = null; }, { passive: true });
      toile.addEventListener('touchmove', (e) => { const q = e.touches[0]; if (tenue === null) tenue = scene.classList.contains('en-jeu') || performance.now() - d.depuis > 140 || Math.abs(q.clientX - tx) >= Math.abs(q.clientY - ty); if (tenue && e.cancelable) e.preventDefault(); }, { passive: false });
      const taille = () => {
        const r = scene.getBoundingClientRect(); if (!r.width || (r.width === J.L && r.height === J.H)) return;
        J.L = r.width; J.H = r.height; J.dpr = Math.min(r.width > 700 ? 1.5 : 2, devicePixelRatio || 1); J.ech = J.L > 700 ? 1.45 : 1.1; J.u = Math.min(1.5, Math.max(1, J.H / 340));
        lp = toile.width = Math.round(J.L * J.dpr); hp = toile.height = Math.round(J.H * J.dpr); img = g.createImageData(lp, hp); pix = new Uint32Array(img.data.buffer);
        if (o.taille) o.taille(J);
      };
      const image = (t) => { cadre = 0; if (!vu) return; const dt = Math.max(.25, Math.min(2.2, (t - avant) / 16.67 || 1)); avant = t; J.t += dt / 60; pix.fill(0); o.image(J, dt); lancer(); };
      const lancer = J.lancer = () => { if (vu && !cadre && J.L) { if (performance.now() - avant > 200) avant = performance.now(); cadre = requestAnimationFrame(image); } };
      new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (vu && !v && o.pause) o.pause(J); vu = v; if (vu) { taille(); lancer(); } }, { rootMargin: '40px' }).observe(scene);
      if ('ResizeObserver' in window) new ResizeObserver(() => { if (vu) { taille(); lancer(); } }).observe(scene);
      J.arreter = () => { if (o.pause) o.pause(J); };
      return J;
    },
    // nuée : des particules attachées à une place, que le doigt écarte
    nuee(n) {
      const f = () => new Float32Array(n), N = { n, x: f(), y: f(), vx: f(), vy: f(), hx: f(), hy: f(), c: new Uint32Array(n), s: f(), k: f() };
      for (let i = 0; i < n; i++) { N.s[i] = .9 + Math.random() * 1.2; N.k[i] = .7 + Math.random() * .6; }
      N.boum = (x, y, k) => { for (let i = 0; i < n; i++) { const a = N.x[i] - x, b = N.y[i] - y, d = Math.hypot(a, b) + 12, q = k * (8 + Math.random() * 14) * Math.min(1, 260 / d); N.vx[i] += a / d * q; N.vy[i] += b / d * q; } };
      N.image = (J, dt) => {
        const am = Math.pow(.86, dt), d = J.doigt, R = Math.min(110, J.L * .17);
        for (let i = 0; i < n; i++) {
          let ax = (N.hx[i] - N.x[i]) * .045 * N.k[i], ay = (N.hy[i] - N.y[i]) * .045 * N.k[i];
          if (d.la) { const a = N.x[i] - d.x, b = N.y[i] - d.y, q = a * a + b * b; if (q < R * R) { const e = Math.sqrt(q) + .01, f = (1 - e / R) * 3.6; ax += a / e * f - b / e * f * .45; ay += b / e * f + a / e * f * .45; } }
          N.vx[i] = (N.vx[i] + ax * dt) * am; N.vy[i] = (N.vy[i] + ay * dt) * am; N.x[i] += N.vx[i] * dt; N.y[i] += N.vy[i] * dt;
          J.pt(N.x[i], N.y[i], N.s[i], N.c[i]);
        }
      };
      return N;
    },
    // étincelles : petites particules qui meurent (explosions, éclaboussures)
    etincelles(n) {
      const f = () => new Float32Array(n), E = { x: f(), y: f(), vx: f(), vy: f(), v: f(), m: f(), s: f(), c: new Uint32Array(n) }; let k = 0;
      E.jet = (x, y, vx, vy, vie, c, s = 1.6) => { E.x[k] = x; E.y[k] = y; E.vx[k] = vx; E.vy[k] = vy; E.v[k] = E.m[k] = vie; E.c[k] = c; E.s[k] = s; k = (k + 1) % n; };
      E.gerbe = (x, y, q, force, vie, c) => { for (let i = 0; i < q; i++) { const a = Math.random() * 6.283, r = force * Math.sqrt(Math.random()); E.jet(x, y, Math.cos(a) * r, Math.sin(a) * r, vie * (.5 + Math.random() * .5), Array.isArray(c) ? c[(Math.random() * c.length) | 0] : c); } };
      E.image = (J, dt, poids = .05, air = .985) => {
        const am = Math.pow(air, dt);
        for (let i = 0; i < n; i++) { if (E.v[i] <= 0) continue; E.v[i] -= dt / 60; E.vy[i] = (E.vy[i] + poids * dt) * am; E.vx[i] *= am; E.x[i] += E.vx[i] * dt; E.y[i] += E.vy[i] * dt; const r = E.v[i] / E.m[i]; if (r > 0 && (r > .35 || Math.random() < r * 2.6)) J.pt(E.x[i], E.y[i], E.s[i] * (.45 + .55 * r), E.c[i]); }
      };
      return E;
    }
  };
})();
