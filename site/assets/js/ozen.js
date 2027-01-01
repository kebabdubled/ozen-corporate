/* OZEN. : progression du film, geste du point (le point du logo devient le bouton), onglets des métiers,
   service choisi reporté dans le formulaire. Aucun blocage du défilement : tout se déduit de la position de la page. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const film = $('#film');

  /* — Progression : un segment par chapitre — */
  const bandes = $$('[data-scrub-band]', film), rail = $('.rail'), nom = $('[data-rail-nom]'), stops = $$('.rail button');
  const majRail = () => {
    let i = 0, f = 0;
    bandes.forEach((b, k) => { const r = b.getBoundingClientRect(); if (r.top <= 1) { i = k; f = clamp(-r.top / r.height); } });
    rail.style.setProperty('--rail', ((i + f) / bandes.length).toFixed(4));
    rail.classList.toggle('est-fini', scrollY > film.offsetTop + film.offsetHeight - 2 * innerHeight + 8); // la page commence à monter
    if (nom.textContent !== stops[i].dataset.nom) nom.textContent = stops[i].dataset.nom;
  };

  /* — Le geste — */
  const cible = $('[data-cible]'), calque = $$('.film__layer', film).pop(), P = window.OZEN && window.OZEN.point;
  const VERT = [199, 242, 91], ROUGE = [199, 242, 91], FIN = 14;         // diamètre à l'arrivée = rayon de départ du bouton × 2
  const DEBUT = -.3, POSE = .6, OUVERT = .84;                           // en écrans, 0 = la page commence à monter
  let point = null;
  if (!reduce && P && cible && calque) { point = document.createElement('i'); point.className = 'point'; point.setAttribute('aria-hidden', 'true'); document.body.append(point); }
  // point de départ : le point de verre bouge encore quand le geste commence, on lit sa place dans l'image du film affichée
  const plan = () => window.MOTEUR_FILM && window.MOTEUR_FILM.segs[4];
  const depart = () => {
    const s = plan(), S = window.OZEN.suivi;
    if (!S || !s || !s.ready || s.tf == null) return P;
    const f = clamp((s.tf - S.de) / (1 - S.de)) * (S.x.length - 1), i = Math.min(S.x.length - 2, Math.floor(f)), m = (a) => a[i] + (a[i + 1] - a[i]) * (f - i);
    return { x: m(S.x), y: m(S.y), d: m(S.d) };
  };
  // économie de données : aucune vidéo, chaque chapitre montre son image d'arrivée (le point y est à sa place finale)
  if (!reduce && film.dataset.postersOnly === 'true') $$('.film__layer img[data-end]', film).forEach((im) => { im.addEventListener('load', () => dispatchEvent(new Event('resize')), { once: true }); im.src = im.dataset.end; });
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const majGeste = () => {
    if (!point) return;
    const vh = innerHeight, k = 1 - (film.offsetTop + film.offsetHeight - vh - scrollY) / vh;
    if (k < DEBUT) { point.style.opacity = '0'; cible.style.clipPath = 'circle(0px)'; return; }
    if (k >= POSE) {
      point.style.opacity = '0';
      const o = clamp((k - POSE) / (OUVERT - POSE)), w = cible.offsetWidth;
      cible.style.clipPath = o >= 1 ? '' : `circle(${(FIN / 2 + (w * .56 - FIN / 2) * o * o * (3 - 2 * o)).toFixed(1)}px at 50% 50%)`;
      return;
    }
    cible.style.clipPath = 'circle(0px)';
    const t = (k - DEBUT) / (POSE - DEBUT), e = ease(t), p = depart(), s5 = plan();
    if (s5 && s5.ready && Math.abs(s5.current - s5.target) > .0008) demande(); // le film se pose encore : on le suit
    const r = calque.getBoundingClientRect(), s = Math.max(r.width / 1920, r.height / 1080);
    const x0 = r.left + r.width / 2 + (p.x - .5) * 1920 * s, y0 = r.top + r.height / 2 + (p.y - .5) * 1080 * s, d0 = p.d * 1920 * s;
    const b = cible.getBoundingClientRect(), x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const cx = x0 + (x1 - x0) * .5, cy = Math.min(y0, y1) - vh * .12;    // il s'élève, puis retombe sur le bouton
    const u = 1 - e, x = u * u * x0 + 2 * u * e * cx + e * e * x1, y = u * u * y0 + 2 * u * e * cy + e * e * y1;
    const c = clamp((e - .35) / .5), d = d0 + (FIN - d0) * e;
    point.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(d / 100).toFixed(4)})`;
    point.style.backgroundColor = `rgb(${VERT.map((v, i) => Math.round(v + (ROUGE[i] - v) * c)).join(',')})`;
    point.style.opacity = clamp(t / .1).toFixed(3);
  };

  let prevu = 0;
  const maj = () => { prevu = 0; majRail(); majGeste(); };
  const demande = () => { prevu = prevu || requestAnimationFrame(maj); };
  addEventListener('scroll', demande, { passive: true }); addEventListener('resize', demande); addEventListener('load', demande);
  maj();

  /* — Métiers : onglets (clic, flèches, début, fin) — */
  $$('[data-metiers]').forEach((g) => {
    const tabs = $$('[role=tab]', g);
    // photos des autres métiers chargées dès que la section approche : plus de cadre vide au changement d'onglet
    const photos = () => $$('img[loading=lazy]', g).forEach((im) => { im.loading = 'eager'; const p = new Image(); p.src = im.src; });
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); photos(); } }, { rootMargin: '1200px 0px' }); o.observe(g); } else photos();
    const montrer = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => montrer(t));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); montrer(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  });

  /* — Une ligne de service cliquée : le besoin est déjà choisi dans le formulaire — */
  $$('[data-service]').forEach((a) => a.addEventListener('click', () => { const c = $(`[data-chip="${a.dataset.service}"]`); if (c) c.click(); }));
})();
