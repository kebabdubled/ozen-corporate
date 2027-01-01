/* Accueil : le logo tourne sans saccade tant qu'on n'a pas défilé.
   Le plan 1 n'a que 49 images clés : on calcule celles d'entre deux en déplaçant chaque pixel selon son mouvement réel (flux-data.js).
   Sans WebGL, ou si une image est refusée : le film s'affiche comme avant. */
(function () {
  'use strict';
  const D = window.OZEN_FLUX;
  if (!D) return;
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,flux;uniform vec4 cadre;uniform float f,k;
float lire(vec2 p,float bas){vec2 c=vec2(mod(k,8.),floor(k/8.)+bas*6.),q=clamp(p,vec2(.5/240.,.5/135.),1.-vec2(.5/240.,.5/135.));return (texture2D(flux,(c+q)/vec2(8.,12.)).r*255.-128.)/127.*32.;}
void main(){vec2 p=cadre.xy+v*cadre.zw,d=vec2(lire(p,0.)/960.,lire(p,1.)/540.)/cadre.zw;
 gl_FragColor=vec4(mix(texture2D(A,v-f*d).rgb,texture2D(B,v+(1.-f)*d).rgb,f),1.);}`;
  window.creerFluide = (large, haut, cadre) => {
    const c = document.createElement('canvas'); c.width = large; c.height = haut; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!g) return null;
    const so = (type, s) => { const o = g.createShader(type); g.shaderSource(o, s); g.compileShader(o); return o; };
    const pr = g.createProgram(); g.attachShader(pr, so(g.VERTEX_SHADER, VS)); g.attachShader(pr, so(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = (x) => g.getUniformLocation(pr, x), uF = u('f'), uK = u('k');
    g.uniform1i(u('A'), 0); g.uniform1i(u('B'), 1); g.uniform1i(u('flux'), 2); g.uniform4f(u('cadre'), ...cadre);
    const texture = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; };
    const n = { toile: c, pret: false, mort: false, max: D.n - 1 };
    // réserve : 5 images clés, la plus éloignée de la position laisse sa place
    const cles = Array.from({ length: 5 }, () => ({ k: -99, t: texture() }));
    const ou = (k) => cles.find((x) => x.k === k);
    n.a = (k) => !!ou(k);
    n.poser = (k, source, pos) => {
      if (n.mort || ou(k)) return;
      const x = cles.reduce((p, q) => (Math.abs(q.k - pos) > Math.abs(p.k - pos) ? q : p));
      try { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, x.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, source); x.k = k; } catch (e) { n.mort = true; }
    };
    n.dessiner = (pos) => { // pos : place entre deux images clés (12,4 = entre la 12 et la 13) ; faux si une image manque
      if (n.mort || !n.pret) return false;
      const k = Math.min(n.max - 1, Math.floor(pos)), A = ou(k), B = ou(k + 1);
      if (!A || !B) return false;
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, A.t); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, B.t);
      g.uniform1f(uF, pos - k); g.uniform1f(uK, k); g.drawArrays(g.TRIANGLES, 0, 3); return true;
    };
    n.detruire = () => { n.mort = true; c.remove(); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    c.addEventListener('webglcontextlost', () => { n.mort = true; });
    const im = new Image();
    im.onload = () => { if (n.mort) return; g.activeTexture(g.TEXTURE2); texture(); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, im); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.BROWSER_DEFAULT_WEBGL); n.pret = true; };
    im.src = D.src;
    return n;
  };
  /* Ordinateur : un second lecteur, invisible, va chercher les images clés dans la vidéo déjà téléchargée. */
  window.creerFluideVideo = (video, url, layer) => {
    const n = window.creerFluide(video.videoWidth, video.videoHeight, [0, 0, 1, 1]);
    if (!n) return null;
    const w = document.createElement('video'); w.muted = true; w.playsInline = true; w.preload = 'auto'; w.setAttribute('muted', ''); w.setAttribute('playsinline', ''); w.setAttribute('aria-hidden', 'true'); w.style.cssText = 'opacity:0;pointer-events:none'; w.src = url;
    n.toile.className = 'film__fluide'; n.toile.style.visibility = 'hidden'; layer.append(w, n.toile);
    let cle = -1, pos = 0, sens = 1;
    w.addEventListener('seeked', () => { if (cle >= 0) { n.poser(cle, w, pos); cle = -1; } });
    w.addEventListener('error', () => { n.mort = true; });
    n.montrer = (temps) => { // temps dans la vidéo, en secondes
      const x = Math.min(n.max, Math.max(0, (temps * D.ips - .5) / D.pas));
      if (Math.abs(x - pos) > 1e-5) sens = x > pos ? 1 : -1; pos = x;
      if (cle < 0 && w.readyState > 0) {
        const i = Math.min(n.max - 1, Math.floor(x)), k = [i, i + 1, sens > 0 ? i + 2 : i - 1, sens > 0 ? i + 3 : i - 2].find((j) => j >= 0 && j <= n.max && !n.a(j));
        if (k !== undefined) { cle = k; w.currentTime = (k * D.pas + .5) / D.ips; }
      }
      const ok = n.dessiner(x);
      if (ok && n.toile.style.visibility !== 'visible') n.toile.style.visibility = 'visible';
      return ok || (!n.mort && n.toile.style.visibility === 'visible');
    };
    n.cacher = () => { n.toile.style.visibility = 'hidden'; };
    const fin = n.detruire; n.detruire = () => { w.remove(); w.removeAttribute('src'); fin(); };
    return n;
  };
})();
