/* Verre brisé : on casse le logo en verre, les éclats tombent puis tout se recolle. */
(window.OZEN_JEUX = window.OZEN_JEUX || []).push({ id: 'verre', nom: 'Verre brisé', consigne: 'Touchez le logo pour le briser. Attendez deux secondes, il se recolle tout seul.',
  creer(zone) {
    'use strict';
    const M = window.OZEN_MOTEUR, C = M.C, F = M.forme('logo'), E = M.etincelles(1400); let eclats = [], plaque = null, calme = 9, casse = 0, ox = 0, oy = 0, ex = 1, lg = 0, ht = 0;
    // plaque de verre : intérieur translucide, arêtes claires, point vert (tracé net depuis le fichier du logo)
    const logo = new Image(); let pret = false; logo.onload = () => { pret = true; if (J.L) peindre(J); J.lancer(); }; logo.src = 'assets/img/ozen-logo.svg';
    const peindre = (J) => {
      const k = J.dpr, m = 8, c = document.createElement('canvas'); c.width = Math.ceil((lg + 2 * m) * k); c.height = Math.ceil((ht + 2 * m) * k); const g = c.getContext('2d'); g.scale(k, k);
      const couche = (dessin) => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const h = q.getContext('2d'); h.scale(k, k); dessin(h); return q; };
      const forme = (h, a = 0, b = 0) => { if (pret) h.drawImage(logo, m + a, m + b, lg, ht); };
      const teinte = (h, a) => { h.globalCompositeOperation = 'source-in'; const q = h.createLinearGradient(0, 0, lg * .4, ht); a.forEach((v, i) => q.addColorStop(i / (a.length - 1), v)); h.fillStyle = q; h.fillRect(0, 0, lg + 2 * m, ht + 2 * m); h.globalCompositeOperation = 'source-atop'; h.fillStyle = a[0].startsWith('#') ? '#e2ff8f' : 'rgba(199,242,91,.75)'; h.fillRect(m + lg * .922, 0, lg, ht + 2 * m); };
      const corps = couche((h) => { forme(h); teinte(h, ['rgba(190,235,224,.42)', 'rgba(70,130,115,.30)', 'rgba(205,240,230,.38)', 'rgba(50,105,92,.34)']); });
      const arete = couche((h) => { for (let i = 0; i < 12; i++) forme(h, Math.cos(i * .5236) * 1.5, Math.sin(i * .5236) * 1.5); h.globalCompositeOperation = 'destination-out'; forme(h); teinte(h, ['#ffffff', '#b9cfc8', '#ffffff']); });
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4; g.drawImage(arete, 5 * k, 4 * k); g.globalAlpha = 1; g.drawImage(corps, 0, 0); g.drawImage(arete, 0, 0); plaque = { c, m }; planchette(J);
    };
    // chaque éclat est découpé une seule fois et rangé sur une planche : à l'écran, il n'y a plus qu'à le poser
    let planche = null;
    const planchette = (J) => {
      const k = J.dpr, { c, m } = plaque, W = Math.max(1024, Math.ceil(lg * k)); let x = 0, y = 0, h = 0;
      for (const e of eclats) { const X = e.t.map((p) => p[0]), Y = e.t.map((p) => p[1]), a = Math.min(...X) - 1, b = Math.min(...Y) - 1, w = Math.ceil((Math.max(...X) + 1 - a) * k), l = Math.ceil((Math.max(...Y) + 1 - b) * k); if (x + w + 2 > W) { x = 0; y += h + 2; h = 0; } e.im = [x, y, w, l, a - e.cx, b - e.cy]; x += w + 2; h = Math.max(h, l); }
      planche = document.createElement('canvas'); planche.width = W; planche.height = y + h + 2; const g = planche.getContext('2d');
      for (const e of eclats) { const q = e.im; g.setTransform(k, 0, 0, k, q[0] - (e.cx + q[4]) * k, q[1] - (e.cy + q[5]) * k); g.save(); g.beginPath(); e.t.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.save(); g.clip(); g.drawImage(c, -m, -m, lg + 2 * m, ht + 2 * m); g.restore(); g.strokeStyle = 'rgba(233,246,241,.22)'; g.lineWidth = .8; g.stroke(); g.restore(); }
    };
    const decouper = () => {
      eclats = []; const nx = lg > 500 ? 22 : 15, ny = 5, P = []; for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) P.push([(a / nx) * (lg + 14) - 7 + (a % nx ? M.hasard(-.36, .36) * lg / nx : 0), (b / ny) * (ht + 14) - 7 + (b % ny ? M.hasard(-.36, .36) * ht / ny : 0)]);
      const plein = (t) => { for (let i = 0; i < 40; i++) { let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const X = t[0][0] + (t[1][0] - t[0][0]) * u + (t[2][0] - t[0][0]) * v, Y = t[0][1] + (t[1][1] - t[0][1]) * u + (t[2][1] - t[0][1]) * v; if (F.on(Math.round(X / ex), Math.round(Y / ex))) return true; } return false; };
      for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { const i = b * (nx + 1) + a, q = [P[i], P[i + 1], P[i + nx + 2], P[i + nx + 1]]; for (const t of (a + b) % 2 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) if (plein(t)) { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; eclats.push({ t, cx, cy, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, libre: false }); } }
    };
    const frapper = (J, X, Y, r, force) => {
      let touches = 0; for (const e of eclats) { const a = ox + e.cx + e.x - X, b = oy + e.cy + e.y - Y, d = Math.hypot(a, b); if (d > r) continue; const q = force * (1 - d / r * .7) * J.u, w = d || 1; e.libre = true; e.vx += a / w * q + M.hasard(-1.4, 1.4); e.vy += b / w * q - 1.8 * J.u; e.va += M.hasard(-.12, .12) * (1 + q * .15); touches++; }
      if (touches) { calme = 0; casse += touches; E.gerbe(X, Y, 90, 7 * J.u, 1, [C.blanc, C.eau, C.gris]); }
    };
    const J = M.creer(zone, { titre: 'Le logo OZEN en verre, à briser',
      taille(J) { lg = J.L * (J.L > 700 ? .74 : .88); ex = lg / F.l; ht = F.h * ex; ox = (J.L - lg) / 2; oy = J.H * .42 - ht / 2; decouper(); peindre(J); },
      bas: (J) => frapper(J, J.doigt.x, J.doigt.y, Math.max(58, lg * .13), 7), bouge: (J) => { if (J.doigt.bas && Math.hypot(J.doigt.x - J.doigt.ax, J.doigt.y - J.doigt.ay) > 5) frapper(J, J.doigt.x, J.doigt.y, Math.max(34, lg * .07), 2.6); },
      image(J, dt) {
        calme += dt / 60; const colle = calme > 2;
        let entier = true; for (const e of eclats) {
          if (!e.libre) continue;
          if (colle) { const am = Math.pow(.84, dt); e.vx = (e.vx - e.x * .03 * dt) * am; e.vy = (e.vy - e.y * .03 * dt) * am; e.a = Math.atan2(Math.sin(e.a), Math.cos(e.a)); e.va = (e.va - e.a * .03 * dt) * am; if (Math.abs(e.x) + Math.abs(e.y) < .6 && Math.abs(e.a) < .02) { e.x = e.y = e.a = e.vx = e.vy = e.va = 0; e.libre = false; } }
          else { e.vy += .2 * J.u * dt; const bas = J.H - 6 - oy - e.cy; if (e.y > bas) { e.y = bas; if (e.vy > 0) { if (e.vy > 3) E.gerbe(ox + e.cx + e.x, J.H - 6, 3, 2.4, .5, C.eau); e.vy *= -.32; } e.vx *= .8; e.va *= .7; } const gx = ox + e.cx + e.x; if ((gx < 6 && e.vx < 0) || (gx > J.L - 6 && e.vx > 0)) e.vx *= -.5; }
          e.x += e.vx * dt; e.y += e.vy * dt; e.a += e.va * dt; if (e.libre) entier = false;
        }
        J.scoreSi(['Éclats', casse]); E.image(J, dt, .09); J.poser(); if (!plaque) return; const g = J.g, { c, m } = plaque, W = lg + 2 * m, H = ht + 2 * m;
        if (entier) { g.drawImage(c, ox - m, oy - m, W, H); return; }
        const D = J.dpr; for (const e of eclats) { const q = e.im; if (!q) continue; const a = Math.cos(e.a) * D, b = Math.sin(e.a) * D; g.setTransform(a, b, -b, a, (ox + e.cx + e.x) * D, (oy + e.cy + e.y) * D); g.drawImage(planche, q[0], q[1], q[2], q[3], q[4], q[5], q[2] / D, q[3] / D); }
        g.setTransform(D, 0, 0, D, 0, 0);
      } });
    J.bouton('Tout briser', () => frapper(J, ox + lg / 2, oy + ht * .7, lg, 13), true);
    return J;
  } });
