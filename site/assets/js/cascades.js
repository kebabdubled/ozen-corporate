/* Film, plans 2 à 5 : quand on s'arrête de défiler, l'eau des cascades continue de tomber.
   L'image affichée est étirée vers le bas dans les seules zones d'eau (eau-data.js), par deux passes décalées qui se relaient.
   Le verre et le décor ne bougent pas. Sans WebGL : l'image reste fixe, comme avant. */
(function () {
  'use strict';
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D im,zone;uniform vec4 cadre;uniform float t,force,k,gros;
float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
float un(vec2 q,float n){return texture2D(zone,(vec2(mod(n,7.),floor(n/7.))+q)/7.).r;}
float eau(vec2 p){vec2 q=clamp(p,vec2(.5/320.,.5/180.),1.-vec2(.5/320.,.5/180.));float n=floor(k);float x=un(q,n),y=un(q,min(48.,n+1.));return mix(mix(x,y,k-n),k-n<.01?x:min(x,y),gros);}
vec3 img(vec2 p){return texture2D(im,(p-cadre.xy)/cadre.zw).rgb;}
void main(){vec2 p=cadre.xy+v*cadre.zw;float z=eau(p);if(z<.01){gl_FragColor=vec4(0.);return;}
 vec2 d=vec2(0.,mix(.07,.13,gros));float ph=t*mix(.62,.55,gros)+br(vec2(p.x*mix(90.,45.,gros),3.))*.35;
 float f1=fract(ph),f2=fract(ph+.5),w1=1.-abs(2.*f1-1.);vec2 q1=p-d*(f1-.5),q2=p-d*(f2-.5);
 float a=w1*smoothstep(.3,.8,eau(q1)),b=(1.-w1)*smoothstep(.3,.8,eau(q2)),s=a+b+1e-4;z*=smoothstep(.02,.3,s);a/=s;b/=s;
 vec2 e=vec2(.004,.014);vec3 m=(img(p+e)+img(p-e)+img(p+vec2(e.x,-e.y))+img(p+vec2(-e.x,e.y))+img(p+vec2(0.,e.y*2.))+img(p-vec2(0.,e.y*2.)))/6.;
 vec3 c=m+(img(q1)*a+img(q2)*b-m)/sqrt(a*a+b*b+1e-4);
 vec2 g=mix(vec2(420.,34.),vec2(210.,15.),gros);float r=br(vec2(p.x*g.x,p.y*g.y-t*mix(7.,5.5,gros)))*.6+br(vec2(p.x*g.x*.45,p.y*g.y*.5-t*mix(4.6,3.6,gros)))*.4;
 c*=.84+.34*r;gl_FragColor=vec4(clamp(c,0.,1.),1.)*z*force;}`;
  let demande = false;
  const donnees = () => { if (demande || window.OZEN_EAU) return; demande = true; const s = document.createElement('script'); s.async = true; s.src = 'assets/js/eau-data.js'; document.head.append(s); };
  window.creerCascades = (large, haut, cadre) => {
    donnees();
    const c = document.createElement('canvas'); c.width = large; c.height = haut; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!g) return null;
    const so = (type, s) => { const o = g.createShader(type); g.shaderSource(o, s); g.compileShader(o); return o; };
    const pr = g.createProgram(); g.attachShader(pr, so(g.VERTEX_SHADER, VS)); g.attachShader(pr, so(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {}; ['t', 'force', 'k', 'gros', 'im', 'zone', 'cadre'].forEach((x) => { u[x] = g.getUniformLocation(pr, x); });
    g.uniform1i(u.im, 0); g.uniform1i(u.zone, 1); g.uniform4f(u.cadre, ...cadre);
    const texture = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); return t; };
    g.activeTexture(g.TEXTURE0); texture();
    const zones = {}, n = { toile: c, mort: false, force: 0, temps: 0, plan: 0, image: -1 };
    const zone = (plan) => {
      const D = window.OZEN_EAU && window.OZEN_EAU[plan];
      if (!D || zones[plan]) return zones[plan];
      const z = zones[plan] = { t: null }, im = new Image();
      im.onload = () => { if (n.mort) return; g.activeTexture(g.TEXTURE1); z.t = texture(); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, im); };
      im.src = D.src; return z;
    };
    // repos : la page ne défile plus. L'effet arrive en douceur et s'efface vite dès que le film repart.
    n.avancer = (dt, repos) => { n.force = Math.max(0, Math.min(1, n.force + (repos ? dt / 700 : -dt / 160))); if (n.force > 0) n.temps += dt / 1000; return n.force > 0; };
    // plan (2 à 5), image (numéro dans le plan), source (ce qui est affiché) ; vrai si l'eau est peinte
    n.dessiner = (plan, image, source) => {
      const z = !n.mort && zone(plan);
      if (!z || !z.t) { n.force = 0; return false; }
      if (plan !== n.plan || image !== n.image) {
        try { g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, source); } catch (e) { n.mort = true; return false; }
        n.plan = plan; n.image = image;
      }
      const k = Math.min(48, image / 3), G = window.OZEN_EAU[plan].gros;
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, z.t);
      g.uniform1f(u.k, k); g.uniform1f(u.gros, G ? Math.max(0, Math.min(1, .5 + (k - (G[0] + G[1]) / 2) * (G[1] - G[0]))) : 0);
      g.uniform1f(u.t, n.temps % 1200); g.uniform1f(u.force, n.force * n.force * (3 - 2 * n.force)); g.drawArrays(g.TRIANGLES, 0, 3); return true;
    };
    c.addEventListener('webglcontextlost', () => { n.mort = true; c.style.visibility = 'hidden'; });
    n.detruire = () => { n.mort = true; c.remove(); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    return n;
  };
})();
