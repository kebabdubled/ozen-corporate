/* OZEN. : symboles de verre et sections qui répondent au défilement, au doigt et à la souris.
   Seuls transform et opacity bougent, et seulement pour ce qui est à l'écran. Sans animation (réglage du téléphone), tout reste affiché, fixe. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, large = matchMedia('(min-width: 1081px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* — Un tour sur lui-même : au toucher, ou quand une réponse change — */
  const tour = (el) => {
    const f = el && $('.sy__f', el);
    if (!f || reduce || !f.animate) return;
    f.getAnimations().forEach((a) => { if (a.id === 'tour') a.cancel(); });
    f.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(360deg)' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)', id: 'tour' });
  };
  $$('.sy:not(.sy--l)').forEach((s) => s.addEventListener('click', () => tour(s)));

  /* — Vitrine : une pile de symboles, un seul allumé — */
  const allumer = (pile, nom) => $$('[data-sy]', pile).forEach((i) => i.classList.toggle('on', i.dataset.sy === nom));

  /* — Services : la ligne au milieu de l'écran, ou celle qu'on survole, allume son symbole — */
  const lignes = $$('.svl li'), vitrine = $('[data-vitrine]');
  let actif = -1, survol = -1;
  const choisir = (i) => {
    if (i === actif || i < 0) return;
    actif = i;
    lignes.forEach((l, k) => l.classList.toggle('est-la', k === i));
    allumer(vitrine, lignes[i].dataset.nom);
  };
  lignes.forEach((l, i) => {
    l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { survol = i; choisir(i); } });
    l.addEventListener('pointerleave', () => { survol = -1; });
    l.addEventListener('focusin', () => choisir(i));
  });
  const majLignes = (vh) => {
    if (survol >= 0) return;
    let m = 1e9, n = -1;
    lignes.forEach((l, i) => { const r = l.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - vh * .5); if (d < m) { m = d; n = i; } });
    choisir(n);
  };

  /* — Contact : le symbole suit le besoin choisi — */
  const besoin = $('[data-besoin]');
  if (besoin) {
    const suivre = () => {
      const c = $('[data-chip][aria-pressed="true"]'), nom = c ? c.dataset.chip : 'telephone';
      allumer(besoin, $(`[data-sy="${nom}"]`, besoin) ? nom : 'question');
    };
    const o = new MutationObserver(suivre);
    $$('[data-chip]').forEach((c) => o.observe(c, { attributes: true, attributeFilter: ['aria-pressed'] }));
    suivre();
  }

  /* — Avis : chaque note donnée fait tourner l'étoile ; Questions : le point d'interrogation répond aussi — */
  $$('[data-avis-form] input[name=note]').forEach((i) => i.addEventListener('change', () => tour($('.sy--avis'))));
  $$('.qa button').forEach((b) => b.addEventListener('click', () => tour($('.sy--faq'))));

  /* — Métiers : l'échange se joue (le client parle, l'agent écrit, puis répond) ; glisser la photo change de métier — */
  const met = $('[data-metiers]');
  if (met) {
    const jouer = () => {
      const p = $('[role=tabpanel]:not([hidden])', met);
      if (!p || reduce) return;
      p.classList.remove('joue'); void p.offsetWidth; p.classList.add('joue');
    };
    const tabs = $$('[role=tab]', met);
    new MutationObserver((l) => { if (l.some((m) => !m.target.hidden)) jouer(); }).observe($('.met__p', met), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    if ('IntersectionObserver' in window) {
      const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); jouer(); } }, { rootMargin: '0px 0px -25% 0px' });
      const e = $('.echange', met); if (e) o.observe(e);
    }
    let x0 = null, y0 = 0;
    const zone = $('.met__p', met);
    zone.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    zone.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
      const i = tabs.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      tabs[(i + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length].click();
    }, { passive: true });
  }

  if (reduce) { const r = () => majLignes(innerHeight); addEventListener('scroll', r, { passive: true }); r(); return; }
  document.documentElement.classList.add('vivant');

  /* — Défilement : chaque symbole pivote selon sa place à l'écran — */
  const suivis = $$('.sy').map((el) => ({ el, p: $('.sy__p', el), vu: false, roue: el.classList.contains('sy--roue'), petit: el.classList.contains('sy--l') }));
  const etapes = $$('.mth__g li').map((el) => ({ el, img: $('.photo img', el), d: $('.mth__d', el), vu: false }));
  const tous = [...suivis, ...etapes];
  const services = $('.svl'); let servicesVus = false;
  let sx = 0, sy = 0;                                     // souris, de -1 à 1
  const maj = () => {
    prevu = 0;
    const vh = innerHeight;
    // lectures d'abord, écritures ensuite : aucun recalcul de page forcé
    const a = suivis.filter((s) => s.vu).map((s) => { const r = s.el.getBoundingClientRect(); return [s, clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1)]; });
    const b = etapes.filter((s) => s.vu).map((s) => [s, s.img.parentNode.getBoundingClientRect(), s.d.getBoundingClientRect()]);
    if (servicesVus) majLignes(vh);
    a.forEach(([s, t]) => {
      const ry = -t * (s.petit ? 52 : 38) + sx * 16, rx = t * 12 - sy * 12;
      s.p.style.transform = `perspective(900px) translate3d(0,${(s.petit ? 0 : t * (large.matches ? 26 : 8)).toFixed(1)}px,0) rotateX(${rx.toFixed(1)}deg) rotateY(${(s.roue ? ry * .35 : ry).toFixed(1)}deg)${s.roue ? ` rotateZ(${(-t * 110).toFixed(1)}deg)` : ''}`;
    });
    b.forEach(([s, r, d], i) => {
      s.img.style.transform = `scale(${(1 + .14 * clamp((r.top + r.height * .5 - vh * .45) / (vh * .6))).toFixed(4)})`;
      // la ligne rouge se trace : les trois étapes l'une après l'autre sur ordinateur, chacune à son tour sur téléphone
      const rang = etapes.indexOf(s), k = clamp((vh * .92 - d.top) / (vh * .5)), v = large.matches ? clamp(k * 3 - rang) : k;
      s.d.style.setProperty('--trait', v.toFixed(3)); s.el.classList.toggle('est-la', v > .02);
    });
  };
  let prevu = 0;
  const demande = () => { prevu = prevu || requestAnimationFrame(maj); };
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver((e) => { e.forEach((x) => { const s = tous.find((t) => t.el === x.target); if (s) { s.vu = x.isIntersecting; s.el.classList.toggle('vu', s.vu); } else servicesVus = x.isIntersecting; }); demande(); }, { rootMargin: '12% 0px' });
    tous.forEach((s) => o.observe(s.el)); if (services) o.observe(services);
  } else { tous.forEach((s) => { s.vu = true; }); servicesVus = true; }
  addEventListener('scroll', () => { if (servicesVus || tous.some((s) => s.vu)) demande(); }, { passive: true });
  addEventListener('resize', demande); addEventListener('load', demande);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', (e) => { sx = e.clientX / innerWidth * 2 - 1; sy = e.clientY / innerHeight * 2 - 1; if (tous.some((s) => s.vu)) demande(); }, { passive: true });
  majLignes(innerHeight);
})();
