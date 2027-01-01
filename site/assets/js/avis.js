/* Avis clients : affichage des avis publiés, formulaire avec photos. Les textes reçus sont toujours affichés comme du texte, jamais comme du HTML. */
(function () {
  'use strict';
  const C = window.OZEN_AVIS || {}, pret = !!(C.url && C.cle), MAX = 3, COTE = 1600;
  const $ = (s, r = document) => r.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const form = $('[data-avis-form]'), liste = $('[data-avis-liste]'), vide = $('[data-avis-vide]'), etat = $('[data-avis-etat]'), ouvrir = $('[data-avis-ouvrir]');
  if (!form) return;
  // la section reste cachée tant qu'aucun avis n'est publié, sauf si on arrive avec l'adresse …#avis
  const section = $('#avis'), montrerSection = () => { if (!section.hidden) return; section.hidden = false; document.querySelectorAll('[data-avis-lien]').forEach((l) => { l.hidden = false; }); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); };
  const invite = () => { if (location.hash === '#avis') { montrerSection(); section.scrollIntoView(); } };
  addEventListener('hashchange', invite);
  const tete = (x) => ({ apikey: C.cle, ...(C.cle.startsWith('eyJ') ? { Authorization: 'Bearer ' + C.cle } : {}), ...x });
  const adresse = (chemin) => `${C.url}/storage/v1/object/public/avis/${chemin.split('/').map(encodeURIComponent).join('/')}`;

  const carte = (a) => {
    const li = el('li', 'avc'), n = Math.min(5, Math.max(1, +a.note || 1));
    const e = el('div', 'avc__e'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${n} sur 5`);
    for (let i = 1; i <= 5; i++) e.append(el('i', i <= n ? 'on' : ''));
    li.append(e, el('p', 'avc__t', a.texte));
    if (a.photos && a.photos.length) {
      const g = el('div', 'avc__p');
      a.photos.slice(0, MAX).forEach((src, i) => { const l = el('a'); l.href = src; l.target = '_blank'; l.rel = 'noopener'; const im = el('img'); im.src = src; im.alt = `Photo ${i + 1} de ${a.nom}`; im.loading = 'lazy'; l.append(im); g.append(l); });
      li.append(g);
    }
    const q = el('p', 'avc__q'); q.append(el('b', '', a.nom)); if (a.entreprise) q.append(el('span', '', a.entreprise));
    if (a.cree_le) { const d = new Date(a.cree_le); if (!isNaN(d)) q.append(el('span', '', d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))); }
    li.append(q); return li;
  };
  const charger = async () => {
    if (!pret) return;
    try {
      const r = await fetch(`${C.url}/rest/v1/avis?select=nom,entreprise,note,texte,photos,cree_le&publie=eq.true&order=cree_le.desc&limit=30`, { headers: tete() });
      if (!r.ok) throw 0;
      const l = await r.json();
      liste.replaceChildren(...l.map((a) => carte({ ...a, photos: (a.photos || []).map(adresse) }))); vide.hidden = l.length > 0; if (l.length) montrerSection();
    } catch (e) { vide.textContent = "Les avis ne se chargent pas pour l'instant."; }
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  };

  ouvrir.addEventListener('click', () => {
    form.hidden = !form.hidden; ouvrir.setAttribute('aria-expanded', String(!form.hidden));
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    if (!form.hidden) form.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  // photos : réduites et ré-enregistrées dans le navigateur (plus légères, et sans la position GPS cachée dans le fichier)
  let photos = [];
  const nb = $('[data-avis-nb]'), ap = $('[data-avis-apercus]'), champ = $('[data-avis-photos]');
  const reduire = async (f) => {
    const u = URL.createObjectURL(f);
    try {
      const im = new Image(); im.src = u; await im.decode();
      const k = Math.min(1, COTE / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      return await new Promise((ok, non) => c.toBlob((b) => (b ? ok(b) : non(new Error('photo'))), 'image/jpeg', .82));
    } finally { URL.revokeObjectURL(u); }
  };
  const montrer = () => {
    ap.replaceChildren(...photos.map((p, i) => {
      const li = el('li'), im = el('img'), x = el('button', '', '×'); im.src = p.vue; im.alt = `Photo ${i + 1}`;
      x.type = 'button'; x.setAttribute('aria-label', `Retirer la photo ${i + 1}`);
      x.addEventListener('click', () => { photos.splice(i, 1); URL.revokeObjectURL(p.vue); montrer(); }); li.append(im, x); return li;
    }));
    nb.textContent = photos.length ? `${photos.length} sur ${MAX}` : `${MAX} photos au maximum`;
  };
  champ.addEventListener('change', async () => {
    const f = [...champ.files]; champ.value = ''; let rate = 0;
    const trop = photos.length + f.length > MAX;
    for (const x of f.slice(0, MAX - photos.length)) { try { const b = await reduire(x); photos.push({ blob: b, vue: URL.createObjectURL(b) }); } catch (e) { rate++; } }
    montrer();
    if (rate) nb.textContent += '. Une photo n\'a pas pu être lue : essayez en JPG ou PNG.'; else if (trop) nb.textContent += '. Les photos en trop n\'ont pas été ajoutées.';
  });

  const dire = (t, sorte) => { etat.textContent = t; etat.dataset.sorte = sorte || ''; etat.hidden = !t; };
  const btn = $('button[type=submit]', form), btxt = $('[data-avis-btxt]', form);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); if (btn.disabled) return;
    const d = new FormData(form), v = (n) => String(d.get(n) || '').trim();
    if (v('_gotcha')) return;
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    const bad = [...form.querySelectorAll('[required]')].filter((x) => !x.checkValidity() || (x.type !== 'checkbox' && !x.value.trim()));
    if (!v('note')) { dire('Choisissez une note, de 1 à 5.', 'erreur'); $('input[name=note]', form).focus(); return; }
    if (bad.length) { bad.forEach((x) => x.setAttribute('aria-invalid', 'true')); dire(bad[0].name === 'accord' ? 'Cochez la case pour autoriser la publication.' : bad[0].name === 'texte' && bad[0].value.trim() ? 'Votre avis doit faire au moins 10 caractères.' : 'Complétez les champs entourés.', 'erreur'); bad[0].focus(); return; }
    const a = { nom: v('nom'), entreprise: v('entreprise') || null, email: v('email'), note: +v('note'), texte: v('texte') };
    if (!pret) {
      const li = carte({ ...a, photos: photos.map((p) => p.vue), cree_le: new Date() }); li.prepend(el('p', 'avc__essai', 'Essai : visible par vous seulement, rien n\'a été envoyé'));
      liste.prepend(li); vide.hidden = true; photos = []; montrer(); form.reset(); form.hidden = true; ouvrir.setAttribute('aria-expanded', 'false'); dire('');
      li.scrollIntoView({ block: 'center', behavior: 'smooth' }); return;
    }
    btn.disabled = true; btxt.textContent = 'Envoi…'; dire('');
    try {
      const dossier = crypto.randomUUID(), chemins = [];
      for (let i = 0; i < photos.length; i++) {
        const c = `${dossier}/${i + 1}.jpg`;
        const r = await fetch(`${C.url}/storage/v1/object/avis/${c}`, { method: 'POST', headers: tete({ 'Content-Type': 'image/jpeg' }), body: photos[i].blob });
        if (!r.ok) throw new Error('photo ' + r.status); chemins.push(c);
      }
      const r = await fetch(`${C.url}/rest/v1/avis`, { method: 'POST', headers: tete({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }), body: JSON.stringify({ ...a, photos: chemins }) });
      if (!r.ok) throw new Error('avis ' + r.status);
      if (C.alerte) { const m = new FormData(); m.append('subject', 'Nouvel avis à relire'); m.append('email', a.email); m.append('avis', `${a.note}/5, ${a.nom} : ${a.texte}`); fetch(C.alerte, { method: 'POST', headers: { Accept: 'application/json' }, body: m }).catch(() => {}); }
      photos = []; montrer(); form.reset(); dire('Merci ! Votre avis est bien reçu. Il apparaîtra ici après relecture.', 'ok');
    } catch (e) { dire("L'envoi n'a pas abouti. Votre texte est toujours là, réessayez dans un instant.", 'erreur'); }
    btn.disabled = false; btxt.textContent = 'Envoyer mon avis';
  });
  invite(); charger();
})();
