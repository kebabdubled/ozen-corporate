/* Onglet « Parler à l'IA » : conversation vocale en direct avec l'agent ElevenLabs du site.
   Rien n'est chargé ni envoyé avant le clic. Le micro s'arrête à la fin de la conversation.
   Pour changer d'agent : modifier AGENT. Pour changer la durée : DUREE, en secondes. */
(function () {
  'use strict';
  const AGENT = 'agent_2801mb906dgxe5ss79v6s0w7f48t', DUREE = 180, ATTENTE = 20000;
  const p = document.querySelector('[data-agent]');
  if (!p) return;
  const $ = (s) => p.querySelector(s), go = $('[data-agent-go]'), micro = $('[data-agent-micro]'), contact = $('[data-agent-contact]'), liste = $('[data-agent-texte]'), tete = $('[data-agent-tete]');
  const statut = $('[data-agent-statut]'), detail = $('[data-agent-detail]'), questions = [...document.querySelectorAll('[data-agent-q]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let appel = 0, conv = null, parle = false, coupe = false, debut = 0, repondu = false, attente = null, horloge = 0, garde = 0, image = 0, niveau = 0, sdk = null;

  const ecrire = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const etat = (nom, s, d) => { p.dataset.etat = nom; ecrire(statut, s); ecrire(detail, d); };
  const charger = () => sdk || (sdk = new Promise((ok, non) => {
    const s = document.createElement('script'); s.src = 'assets/js/vendor/voix.min.js'; s.async = true;
    s.onload = () => (window.OZEN_VOIX ? ok(window.OZEN_VOIX) : non(new Error('sdk'))); s.onerror = () => { sdk = null; s.remove(); non(new Error('sdk')); };
    document.head.append(s);
  }));
  const ligne = (role, texte) => {
    if (!texte) return;
    const li = document.createElement('li'), q = document.createElement('span');
    q.textContent = role === 'ia' ? 'IA OZEN.' : 'Vous'; if (role === 'ia') li.className = 'est-ia';
    li.append(q, texte); liste.append(li); liste.hidden = false; liste.scrollTop = liste.scrollHeight;
  };
  const voix = () => { // le visuel suit le volume : voix de l'IA, ou celle du visiteur
    if (!conv) return;
    let v = 0; try { v = parle ? conv.getOutputVolume() : coupe ? 0 : conv.getInputVolume(); } catch (e) { /* pas encore prêt */ }
    niveau += (Math.min(1, v * 2.2) - niveau) * .22; tete.style.setProperty('--n', niveau.toFixed(3)); image = requestAnimationFrame(voix);
  };
  const temps = () => {
    const r = Math.max(0, Math.ceil(DUREE - (Date.now() - debut) / 1000));
    ecrire(detail, `Il reste ${Math.floor(r / 60)} min ${String(r % 60).padStart(2, '0')} s`);
    if (!r) finir('limite');
  };
  const boutons = (enCours) => { go.textContent = enCours ? 'Terminer' : 'Parler à l\'IA'; micro.hidden = !(enCours && conv); questions.forEach((b) => { b.disabled = enCours && !conv; }); };

  const FINS = {
    fin: ['repos', 'Conversation terminée', 'Merci. Vous pouvez recommencer, ou nous parler directement.'],
    limite: ['repos', 'Les trois minutes sont passées', 'Pour aller plus loin, réservez un appel avec nous.'],
    micro: ['repos', 'Le micro est bloqué', 'Autorisez le micro pour ce site dans les réglages de votre navigateur, puis réessayez.'],
    sansMicro: ['repos', 'Aucun micro trouvé', 'Branchez un micro, ou ouvrez cette page sur votre téléphone.'],
    coupure: ['repos', 'La conversation a été coupée', 'Vérifiez votre connexion, puis réessayez.'],
    indispo: ['indispo', 'L\'IA n\'est pas disponible', 'Réessayez plus tard, ou réservez un appel : nous vous répondons nous-mêmes.'],
  };
  function finir(raison) {
    const c = conv; appel++; conv = null; parle = coupe = false; attente = null;
    clearInterval(horloge); clearTimeout(garde); cancelAnimationFrame(image); niveau = 0; tete.style.setProperty('--n', 0);
    if (c) Promise.resolve(c.endSession()).catch(() => {});
    etat(...FINS[raison]); boutons(false); contact.hidden = raison === 'micro' || raison === 'sansMicro'; micro.setAttribute('aria-pressed', 'false'); micro.textContent = 'Couper mon micro';
  }
  async function lancer(question) {
    const moi = ++appel, actif = () => moi === appel;
    attente = question || null; repondu = false; liste.replaceChildren(); liste.hidden = true; contact.hidden = true;
    etat('appel', 'Connexion…', 'Autorisez le micro si votre navigateur le demande.'); boutons(true);
    document.querySelectorAll('audio').forEach((a) => a.pause());
    let flux = null;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('micro'), { name: 'NotFoundError' });
      const pret = charger(); pret.catch(() => {});
      flux = await navigator.mediaDevices.getUserMedia({ audio: true }); // demandé dès le clic : obligatoire sur iPhone
      const Conversation = await pret;
      if (!actif()) return;
      garde = setTimeout(() => { if (actif()) finir('indispo'); }, ATTENTE);
      const c = await Conversation.startSession({
        agentId: AGENT,
        onModeChange: ({ mode }) => { if (!actif()) return; parle = mode === 'speaking'; if (conv) ecrire(statut, parle ? 'L\'IA vous répond' : coupe ? 'Votre micro est coupé' : 'Je vous écoute'); },
        onMessage: (m) => { if (!actif()) return; const ia = (m.role || m.source) === 'agent' || m.source === 'ai'; if (ia) repondu = true; ligne(ia ? 'ia' : 'vous', m.message); },
        onDisconnect: (d) => { if (actif()) finir(!repondu ? 'indispo' : d && d.reason === 'error' ? 'coupure' : 'fin'); },
        onError: () => {},
      });
      if (!actif()) { Promise.resolve(c.endSession()).catch(() => {}); return; }
      clearTimeout(garde); conv = c; debut = Date.now();
      etat('direct', parle ? 'L\'IA vous répond' : 'Je vous écoute', ''); boutons(true); temps(); horloge = setInterval(temps, 500);
      if (!reduce) image = requestAnimationFrame(voix);
      if (attente) { const q = attente; attente = null; demander(q); }
    } catch (e) {
      if (actif()) finir(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'micro' : e && e.name === 'NotFoundError' ? 'sansMicro' : 'indispo');
    } finally { if (flux) flux.getTracks().forEach((t) => t.stop()); }
  }
  const demander = (q) => { ligne('vous', q); conv.sendUserMessage(q); };

  go.addEventListener('click', () => (go.textContent === 'Terminer' ? finir('fin') : lancer()));
  micro.addEventListener('click', () => { if (!conv) return; coupe = !coupe; conv.setMicMuted(coupe); micro.setAttribute('aria-pressed', String(coupe)); micro.textContent = coupe ? 'Rallumer mon micro' : 'Couper mon micro'; if (!parle) ecrire(statut, coupe ? 'Votre micro est coupé' : 'Je vous écoute'); });
  questions.forEach((b) => b.addEventListener('click', () => {
    const q = b.dataset.agentQ; // vide : ouvre la conversation sans question
    if (!conv) lancer(q); else if (q) demander(q);
    if (b.closest('#agent-ia') && !matchMedia('(max-width: 980px)').matches) return;
    p.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); go.focus({ preventScroll: true });
  }));
  addEventListener('pagehide', () => { if (conv) finir('fin'); });
})();
