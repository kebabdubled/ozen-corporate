/* Accueil : l'eau des cascades tombe, la rivière glisse et la brume passe, tant qu'on n'a pas défilé.
   (Le premier plan va et vient : sans cette couche, l'eau remonterait une fois sur deux.)
   L'eau de l'image est étirée vers le bas par deux passes décalées qui se relaient. Seules les zones d'eau et de brume libres sont peintes. Sans WebGL : le film seul. */
(function () {
  'use strict';
  const D = window.OZEN_CIEL;
  if (!D) return;
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D ciel,zone;uniform vec4 cadre;uniform float t,force;
float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return br(p)*.55+br(p*2.1+7.)*.3+br(p*4.3+3.)*.15;}
vec3 coule(vec2 p,vec2 dir,float ph,float mip,int k){float f1=fract(ph),f2=fract(ph+.5),w1=1.-abs(2.*f1-1.),w2=1.-w1;
 vec2 q1=p-dir*(f1-.5),q2=p-dir*(f2-.5);vec3 za=texture2D(zone,q1).rgb,zb=texture2D(zone,q2).rgb;
 float a=w1*((k==0?za.r:za.g)+.02),b=w2*((k==0?zb.r:zb.g)+.02),s=a+b;a/=s;b/=s;
 vec3 c=texture2D(ciel,q1).rgb*a+texture2D(ciel,q2).rgb*b,m=texture2D(ciel,p,mip).rgb;return m+(c-m)/sqrt(a*a+b*b);}
void main(){vec2 p=cadre.xy+v*cadre.zw;vec3 z=texture2D(zone,p).rgb;
 vec3 e=coule(p,vec2(0.,.07),t*.62+br(vec2(p.x*90.,3.))*.35,3.,0);
 float g=br(vec2(p.x*420.,p.y*34.-t*7.))*.6+br(vec2(p.x*190.,p.y*17.-t*4.6))*.4;e*=.84+.34*g;
 vec3 r=coule(p,vec2(-.022,.012),t*.16,3.,1);r+=.10*smoothstep(.62,.9,br(vec2(p.x*170.-t*.7,p.y*420.+t*.9)));
 float ae=z.r,ar=z.g*(1.-ae);
 float m=z.b*smoothstep(.34,.78,fbm(vec2(p.x*5.-t*.11,p.y*8.+t*.045)))*.5;
 vec3 c=e*ae+r*ar;float a=ae+ar;c=c*(1.-m)+vec3(.72,.82,.80)*m;a=a+m-a*m;
 gl_FragColor=vec4(clamp(c,0.,1.),a)*force;}`;
  window.creerNuages = (large, haut, cadre) => {
    const c = document.createElement('canvas'); c.width = large; c.height = haut; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!g) return null;
    const n = { toile: c, pret: false, force: 0 };
    const so = (type, s) => { const o = g.createShader(type); g.shaderSource(o, s); g.compileShader(o); return o; };
    const pr = g.createProgram(); g.attachShader(pr, so(g.VERTEX_SHADER, VS)); g.attachShader(pr, so(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = (x) => g.getUniformLocation(pr, x), uT = u('t'), uF = u('force');
    g.uniform1i(u('ciel'), 0); g.uniform1i(u('zone'), 1); g.uniform4f(u('cadre'), ...cadre);
    const image = (src) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
    Promise.all([image(D.ciel), image(D.zone)]).then(([x, z]) => {
      const pose = (unite, im, mip) => {
        g.activeTexture(g.TEXTURE0 + unite); g.bindTexture(g.TEXTURE_2D, g.createTexture());
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, mip ? g.MIRRORED_REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, mip ? g.MIRRORED_REPEAT : g.CLAMP_TO_EDGE);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (mip) g.generateMipmap(g.TEXTURE_2D);
      };
      pose(0, x, true); pose(1, z, false); n.pret = true;
    }).catch(() => {});
    c.addEventListener('webglcontextlost', () => { n.pret = false; c.style.opacity = '0'; });
    n.dessiner = (secondes, force) => { g.uniform1f(uT, secondes % 1200); g.uniform1f(uF, force); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); };
    n.detruire = () => { c.remove(); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    return n;
  };
})();
