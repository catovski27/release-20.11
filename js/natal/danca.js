/* ==========================================================================
   O NATAL, a dança do sen e do cos: duas luzes, uma dourada e uma azul, que
   desenham no céu tudo o que se faz com senos e cossenos. As contas são feitas
   ponto a ponto na placa gráfica, e são mesmo estas.

   Natal.danca(canvas, { em }) -> null (sem WebGL), ou
     { pronto(), quadro(estado), dedo(x, y, forca), fechar() }
     estado: { t, a, b, m, forca, anel: [x, y, raio], ceu: [x, y, rx, ry] }
       a, b  figuras: 0 pó de estrelas, 1 alianças, 2 ondas, 6 coração, 8 o teorema
       aula  o coração a ser desenhado: [até onde vai a luz (0 a 1), sem uso, quanto já se encheu, quanto rodou]
       teo   o teorema: { x: ângulo, q: quanto cresceram os quadrados (0 a 1 o do sen, 1 a 2 o do cos),
             c: quanto já se juntaram no quadrado da hipotenusa (0 a 1), a: [x, y] do centro, l: o raio 1 }
       m     de a (0) para b (1); as posições são em px do canto de cima
   ========================================================================== */
(function () {
  'use strict';
  const VS = (R) => R + `
attribute vec2 a0; attribute vec4 a1;
uniform vec2 uRes, uDedo; uniform vec3 uAnel; uniform vec4 uCeu;
uniform float uT, uA, uB, uM, uForcaD, uNivel, uBat, uDpr, uLuz, uRasto, uIncl; uniform vec3 uTeo, uTri; uniform vec4 uAula;
varying vec4 vCor; float gL;
const float TAU = 6.2831853;
// s: onde vai na curva (0 a 1) · l: -1 é o sen, 1 é o cos · r: o acaso de cada ponto
vec3 figura(float f, float s, float l, vec4 r, out float vivo){
  float a = s * TAU, mn = min(uCeu.z, uCeu.w); vec3 p = vec3(0.0); vec2 c = uCeu.xy; vivo = 1.0;
  vec3 pelo = (vec3(r.x, r.y, r.z) - 0.5) * pow(r.w, 5.0); // quase todos em cima da curva, alguns à volta
  if (f < 0.5) { // o céu inteiro a rodar devagar
    float g = sqrt(r.x) * length(uRes) * 0.62, b = r.y * TAU + uT * 0.02; vivo = 0.45;
    return vec3(c + vec2(cos(b), sin(b)) * g, -200.0 * r.z);
  } else if (f < 1.5) { // as duas alianças: o cos à esquerda, o sen à direita
    vec2 q = vec2(cos(a) - l * 0.6, sin(a)); float ci = cos(uIncl), si = sin(uIncl); q = vec2(q.x * ci + q.y * si, -q.x * si + q.y * ci);
    return vec3(uAnel.xy + q * uAnel.z, 0.0) + pelo * uAnel.z * 0.34;
  } else if (f < 2.5) { // y = sen x e y = cos x, em muitas camadas
    float n = floor(r.z * 7.0), x = (s * 2.0 - 1.0), arg = x * TAU * 1.5 - uT * 1.5 + n * 0.16; vivo = 1.0 - n * 0.115;
    float y = l < 0.0 ? sin(arg) : cos(arg);
    return vec3(c + vec2(x * uCeu.z * 1.25, y * uCeu.w * (0.62 + 0.1 * uBat) * (1.0 - n * 0.05)), -n * 46.0) + pelo * mn * 0.24;
  } else if (f < 6.5) { // x = 16 sen³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t
    float o = uAula.z, n = pow(r.z, 3.0) * o, e = (1.0 - n * 0.75) * (1.0 + (0.045 * sin(uT * 2.6) + 0.1 * uBat) * o); a = l < 0.0 ? s * TAU * 0.5 : TAU - s * TAU * 0.5; // cada um desenha a sua metade
    vec2 q = vec2(16.0 * pow(abs(sin(a)), 3.0) * sign(sin(a)), 13.0 * cos(a) - 5.0 * cos(2.0 * a) - 2.0 * cos(3.0 * a) - cos(4.0 * a) + 2.5) / 15.5;
    float w = sin(uAula.w * 6.0) * 0.5; vivo = mix(a < uAula.x * TAU ? 1.0 : 0.05, 1.0 - n * 0.6, o); return vec3(c + vec2(q.x * cos(w), q.y) * e * mn * 0.86, q.x * sin(w) * mn * 0.5 + (r.x - 0.5) * 60.0 * n) + pelo * mn * 0.2;
  } else { // sen² + cos² = 1, em cem quadradinhos: 36 vêm do quadrado do cos (6 × 6), 64 do quadrado do sen (8 × 8), e juntos enchem o quadrado da hipotenusa, que mede 1
    float i = floor(fract(s * 73.17 + r.x * 17.31) * 100.0), j = i - 36.0, se = sin(uTeo.x), co = cos(uTeo.x); bool doCos = i < 36.0; gL = i + 0.5 < 100.0 * co * co ? 1.0 : -1.0;
    vec2 g = vec2(fract(r.y * 7.31 + s * 3.7), fract(r.z * 11.7 + s * 5.3)) * 0.8 + 0.1, u = vec2(cos(r.y * TAU), sin(r.y * TAU)), beira = u * (1.0 + (r.w - 0.5) * 0.02), q;
    vec2 de = doCos ? vec2(co * (mod(i, 6.0) + g.x) / 6.0, -co * (floor(i / 6.0) + g.y) / 6.0) : vec2(co + se * (mod(j, 8.0) + g.x) / 8.0, se * (floor(j / 8.0) + g.y) / 8.0);
    vec2 lado = vec2(floor(i / 10.0) + g.x, mod(i, 10.0) + g.y) / 10.0, para = lado.x * vec2(co, se) + lado.y * vec2(-se, co);
    float ordem = doCos ? i / 36.0 : j / 64.0, nasce = smoothstep(0.0, 1.0, clamp((doCos ? uTeo.y - 1.0 : uTeo.y) * 1.8 - ordem * 0.8, 0.0, 1.0)), k = smoothstep(0.0, 1.0, clamp(uTeo.z * 2.6 - i * 0.016, 0.0, 1.0));
    q = mix(de, para, k); q += vec2(-q.y, q.x) * sin(k * 3.14159) * 0.3; q = mix(beira, q, nasce); vivo = mix(0.3, 1.0, nasce);
    return vec3(uTri.xy + q * uTri.z, 0.0);
  }
  return p;
}
void main(){
  float l = a1.w > 0.5 ? 1.0 : -1.0, s = a0.x; vec4 r = vec4(a1.xyz, fract(a1.w * 9.7)); float va, vb;
  vec3 pa = figura(uA, s, l, r, va); if (uA > 7.5 && uM < 0.5) l = gL; vec3 pb = figura(uB, s, a1.w > 0.5 ? 1.0 : -1.0, r, vb); if (uB > 7.5 && uM > 0.25) l = gL;
  float m = smoothstep(0.0, 1.0, clamp(uM * 1.7 - s * 0.45 - r.y * 0.25, 0.0, 1.0)), arco = sin(m * 3.14159), mn = min(uRes.x, uRes.y);
  vec3 p = mix(pa, pb, m) + vec3(sin(r.x * TAU + m * 5.0), cos(r.y * TAU + m * 5.0), sin(r.z * TAU)) * arco * mn * 0.14 * (0.3 + r.w);
  float F = mn * 1.7, z = max(60.0, F - p.z); vec2 q = p.xy - uCeu.xy; vec2 e = uCeu.xy + q * F / z;
  vec2 d = e - uDedo; float dl = length(d), k = uForcaD * exp(-dl * dl / (mn * mn * 0.02)); e += (vec2(-d.y, d.x) * 0.9 + normalize(d + 0.01) * 34.0) * k;
  gl_Position = vec4(e / (uRes * 0.5), 0.0, 1.0);
  // as duas luzes correm a curva e deixam cauda
  float cab = fract(uT * 0.11 + (l > 0.0 ? 0.5 : 0.0) - s), cauda = exp(-cab * 7.0) * mix(step(0.5, uA) * step(uA, 7.5), step(0.5, uB) * step(uB, 7.5), m), pers = clamp(F / z, 0.4, 2.4);
  float bok = step(0.988, r.x) * (1.0 - cauda) * (1.0 - mix(step(7.5, uA), step(7.5, uB), m)), cint = 0.62 + 0.38 * sin(uT * (2.0 + r.z * 4.0) + r.x * 60.0);
  gl_PointSize = (1.5 + 2.4 * r.y * r.y + cauda * 3.6 + bok * 11.0) * pers * uDpr * (mn / 620.0 * 0.3 + 0.8);
  vec3 ouro = mix(vec3(1.0, 0.68, 0.28), vec3(1.0, 0.47, 0.44), r.z * 0.7), azul = mix(vec3(0.4, 0.68, 1.0), vec3(0.62, 0.5, 1.0), r.z * 0.8), cor = l < 0.0 ? ouro : azul;
  float rosa = mix(uA > 5.5 && uA < 6.5 ? 1.0 : 0.0, uB > 5.5 && uB < 6.5 ? 1.0 : 0.0, m); cor = mix(cor, l < 0.0 ? vec3(1.0, 0.24, 0.36) : vec3(1.0, 0.5, 0.62), rosa * 0.82 * uAula.z);
  float teo = mix(step(7.5, uA), step(7.5, uB), m); cor = mix(cor, l < 0.0 ? vec3(1.0, 0.6, 0.16) : vec3(0.22, 0.48, 1.0), teo); // cores cheias, para se distinguirem
  float vivo = mix(va, vb, m) * mix(1.0, l < 0.0 ? 1.5 : 0.95, teo); cor = mix(cor, vec3(1.0, 0.95, 0.85), clamp(cauda * 0.55, 0.0, 1.0));
  vCor = vec4(cor * vivo * cint * (0.17 + 0.1 * uNivel + 0.24 * uBat * step(0.55, r.y) + cauda * 0.34) * (bok > 0.5 ? 0.3 : 1.0) * uLuz, 0.0);
  if (m < 0.01 && uA < 0.5) vCor *= step(0.72, r.z); // em pó, só algumas
}`;
  const FS = 'varying vec4 vCor; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vCor * exp(-d * d * 3.4) * (1.0 - smoothstep(0.75, 1.0, d)); }';
  const VS_ECRA = 'attribute vec2 a0; varying vec2 v; void main(){ v = a0; gl_Position = vec4(a0, 0.0, 1.0); }';
  const FS_RASTO = 'varying vec2 v; uniform sampler2D uTex; uniform vec2 uCentro; uniform float uPuxa, uFica; void main(){ vec3 k = texture2D(uTex, ((v - uCentro) * uPuxa + uCentro) * 0.5 + 0.5).rgb; gl_FragColor = vec4(max(k * uFica - 0.0045, 0.0), 1.0); }';
  const FS_SOMAR = 'varying vec2 v; uniform sampler2D uTex; void main(){ vec3 k = texture2D(uTex, v * 0.5 + 0.5).rgb; k = k * 0.4 + k * k * 0.12; gl_FragColor = vec4(k, max(max(k.r, k.g), k.b) * 0.25); }';

  window.Natal.danca = function (cv, o) {
    const L = window.Natal.luz && window.Natal.luz(cv, { alfa: true, dpr: 1.75 });
    if (!L) return null;
    const { gl } = L, R = window.Natal.luz.RUIDO, telemovel = Math.min(window.innerWidth, window.innerHeight) < 600;
    const pontos = L.programa(VS(R), FS), rasto = L.programa(VS_ECRA, FS_RASTO), somar = L.programa(VS_ECRA, FS_SOMAR), sem = L.sementes(telemovel ? 1000 : 1600, telemovel ? 24 : 30);
    const alvo2D = (w, h) => { const t = L.textura([w, h]), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, t }; };
    let voltas = null, vW = 0, vH = 0, dedo = [0, 0], forca = 0, alvo = 0, pronto = false, fechado = false, tAnt = performance.now(); const t0 = tAnt;
    return {
      pronto() { return pronto || (pronto = [pontos, rasto, somar].every((p) => p.pronto())); },
      dedo(x, y, f) { dedo = [x - L.w / 2, L.h / 2 - y]; alvo = f; },
      fechar() { fechado = true; L.fechar(); },
      quadro(e) {
        if (fechado || !pronto || gl.isContextLost() || !L.medir()) return;
        const agora = performance.now(), dt = Math.min(0.1, (agora - tAnt) / 1000), k60 = Math.min(3, dt * 60); tAnt = agora; L.ritmo(agora);
        forca += (alvo - forca) * 0.12; alvo *= 0.97;
        const nota = e.t > 0 ? o.em(e.t) : { nivel: 0.2, idade: 9, forca: 0 }, bat = Math.exp(-nota.idade * 4.5) * nota.forca, px = (x, y) => [x - L.w / 2, L.h / 2 - y];
        const c = px(e.ceu[0], e.ceu[1]);
        const v = { uRes: [L.w, L.h], uDedo: dedo, uForcaD: forca, uAnel: [...px(e.anel[0], e.anel[1]), e.anel[2]], uCeu: [c[0], c[1], e.ceu[2], e.ceu[3]], uT: (agora - t0) / 1000 + 7, uA: e.a, uB: e.b, uM: e.m, uNivel: nota.nivel, uBat: bat, uLuz: e.forca, uIncl: e.incl || 0, uDpr: L.dpr, uAula: e.aula || [1, 1, 1, 0], uTeo: e.teo ? [e.teo.x, e.teo.q, e.teo.c] : [0.8, 0, 0], uTri: e.teo ? [...px(e.teo.a[0], e.teo.a[1]), e.teo.l] : [0, 0, 1] };
        const n = Math.floor(sem.n * L.parte), nW = Math.round(L.w * 0.6), nH = Math.round(L.h * 0.6);
        if (nW !== vW || nH !== vH) { if (voltas) voltas.forEach((z) => { gl.deleteFramebuffer(z.f); gl.deleteTexture(z.t); }); vW = nW; vH = nH; voltas = [alvo2D(vW, vH), alvo2D(vW, vH)]; }
        voltas.reverse(); const [A, B] = voltas; gl.activeTexture(gl.TEXTURE0);
        gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, vW, vH); gl.bindTexture(gl.TEXTURE_2D, B.t);
        rasto.usar({ uTex$: 0, uCentro: [c[0] / L.w * 2, c[1] / L.h * 2], uPuxa: 1 - 0.0022 * k60, uFica: Math.pow(0.93, k60) }); L.ecra();
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pontos.usar(Object.assign({}, v, { uDpr: 0.6, uLuz: e.forca * 0.55 })); sem.ligar(); gl.drawArrays(gl.POINTS, 0, Math.floor(n * 0.7));
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindTexture(gl.TEXTURE_2D, A.t); somar.usar({ uTex$: 0 }); L.ecra();
        pontos.usar(v); sem.ligar(); gl.drawArrays(gl.POINTS, 0, n);
      },
    };
  };
})();
