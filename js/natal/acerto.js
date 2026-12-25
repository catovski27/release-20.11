/* ==========================================================================
   O NATAL, o acerto: as palavras do cartão acendem-se, soltam-se do papel e
   juntam-se num desenho; do desenho sai uma frase escrita à mão e, no fim, tudo
   se desfaz em neve.

   Natal.acerto(palco, { sinal, palavras, frase, nota }) -> Promise
     palavras -> elementos com texto (ou um campo escrito) de onde sai a luz
     frase    -> linhas escritas à mão; nota -> a frase pequena por baixo
   Um toque passa à frente. Sem WebGL, ou com menos movimento, fica só a frase.
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, som, vibrar } = window.Natal.pecas;
  const DESENHO = [0.25, 1.75], FRASE = [2.75, 4.7], NEVE = [8.7, 10];

  const VS = `
attribute vec2 a0; attribute vec4 a1; uniform vec2 uRes; uniform float uT, uM1, uM2, uM3, uDpr, uHalo; varying vec4 vCor;
float h(float n){ return fract(sin(dot(vec3(a0, a1.x + a1.w), vec3(12.9898, 78.233, 37.719)) * 0.013 + n) * 43758.5453); }
void main(){
  float r = h(1.0), s = h(2.0), q = h(3.0), mn = min(uRes.x, uRes.y), TAU = 6.2831853;
  float k1 = smoothstep(0.0, 1.0, clamp(uM1 * 1.6 - r * 0.6, 0.0, 1.0));
  float x = a1.z / uRes.x + 0.5, k2 = smoothstep(0.0, 1.0, clamp(uM2 * 2.0 - x * 0.8 - r * 0.2, 0.0, 1.0)); // escreve-se da esquerda para a direita
  vec2 p = mix(mix(a0, a1.xy, k1), a1.zw, k2); float a = r * TAU + uT * (0.6 + s), arco = sin(k1 * 3.14159) * (1.0 - k2) * 0.26 + sin(k2 * 3.14159) * 0.17;
  vec2 c = p; float gi = arco * 5.0; p = mix(p, mat2(cos(gi), sin(gi), -sin(gi), cos(gi)) * p, 0.35 * step(0.001, arco)); p += vec2(cos(a), sin(a)) * arco * mn * (0.3 + s);
  p += vec2(sin(uT * 2.0 + r * 30.0), cos(uT * 1.7 + s * 30.0)) * 0.7;
  float n = uM3 * uM3; p += vec2(sin(uT * 1.4 + r * TAU) * 60.0 * uM3 + (s - 0.5) * uRes.x * 0.5 * n, -(0.25 + r) * uRes.y * 0.62 * n + 40.0 * uM3 * (1.0 - uM3));
  gl_Position = vec4(p / (uRes * 0.5), 0.0, 1.0);
  float cint = 0.65 + 0.35 * sin(uT * (3.0 + q * 5.0) + r * 50.0), grande = step(0.985, q);
  gl_PointSize = ((1.5 + 1.5 * s) * (1.0 + 0.5 * uM3 + arco * 2.0) + grande * 7.0) * uDpr * (mn / 620.0 * 0.35 + 0.7) * (uHalo > 0.5 ? 6.0 : 1.0);
  vec3 quente = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.95, 0.88), s), frio = mix(vec3(0.62, 0.8, 1.0), vec3(1.0, 0.93, 0.8), step(0.55, s)), ouro = mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.5, 0.58), smoothstep(0.35, 1.0, s));
  vec3 k = mix(mix(quente, frio, k1), ouro, k2); k = mix(k, vec3(0.9, 0.95, 1.0), uM3);
  vCor = vec4(k * cint * (uHalo > 0.5 ? 0.024 : 0.72) * (1.0 - uM3 * uM3 * 0.9) * smoothstep(0.0, 0.35, uT + 0.1), 0.0);
}`;
  const FS = 'varying vec4 vCor; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vCor * exp(-d * d * 3.0) * (1.0 - smoothstep(0.75, 1.0, d)); }';

  // pinta numa folha à parte e devolve n pontos tirados de onde há tinta, com o centro do ecrã em (0, 0)
  function pontos(w, h, n, pintar) {
    const f = document.createElement('canvas'), c = f.getContext('2d', { willReadFrequently: true }); f.width = w; f.height = h; c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; pintar(c);
    const d = c.getImageData(0, 0, w, h).data, tinta = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 110) tinta.push((i - 3) / 4);
    const r = new Float32Array(n * 2); if (!tinta.length) return r;
    for (let i = 0; i < n; i++) { const k = tinta[Math.floor(Math.random() * tinta.length)]; r[i * 2] = k % w + Math.random() - w / 2; r[i * 2 + 1] = h / 2 - Math.floor(k / w) - Math.random(); }
    f.width = f.height = 0; return r;
  }
  // cada palavra no sítio exato onde está escrita no cartão
  function doCartao(c, alvos, base) {
    alvos.forEach((e) => {
      const s = getComputedStyle(e); c.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.textBaseline = 'middle';
      if (e.value !== undefined) { const r = e.getBoundingClientRect(); c.fillText(e.value, r.left - base.left + parseFloat(s.paddingLeft), r.top - base.top + r.height / 2); return; }
      const t = e.firstChild; if (!t || t.nodeType !== 3) return;
      for (const m of t.data.matchAll(/\S+/g)) { const g = document.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); const r = g.getBoundingClientRect(); c.fillText(m[0], r.left - base.left, r.top - base.top + r.height / 2); }
    });
  }
  function desenho(c, w, h) {
    const A = Math.min(h * 0.56, w * 1.0), L = A * 0.72, x = (w - L) / 2, y = (h - A) / 2, caixa = (a, b, l, t, r) => { c.beginPath(); c.moveTo(a + r, b); c.arcTo(a + l, b, a + l, b + t, r); c.arcTo(a + l, b + t, a, b + t, r); c.arcTo(a, b + t, a, b, r); c.arcTo(a, b, a + l, b, r); c.closePath(); c.stroke(); };
    c.lineWidth = Math.max(4, L * 0.022); caixa(x, y, L, A, L * 0.08); c.lineWidth = 2; const m = L * 0.085; caixa(x + m, y + m, L - m * 2, A - m * 2.7, 4);
    const lw = L - m * 4, n = 11, y0 = y + m * 2.2, dy = (A - m * 6) / n; c.lineWidth = Math.max(2, L * 0.012);
    [1, 0.94, 0.98, 0.6, 0, 1, 0.92, 0.97, 0.99, 0.44].forEach((k, i) => { if (k) { c.beginPath(); for (let a = 0; a < k - 0.03;) { const b = Math.min(k, a + 0.07 + ((i * 7 + a * 40) % 5) * 0.022); c.moveTo(x + m * 2 + lw * a, y0 + dy * i); c.lineTo(x + m * 2 + lw * b, y0 + dy * i); a = b + 0.035; } c.stroke(); } });
    const cx = w / 2, cy = y + A - m * 3.1, q = L * 0.045; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2; c.lineTo(cx + 16 * Math.sin(t) ** 3 * q / 11, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * q / 11); } c.fill();
  }
  function aMao(c, w, h, linhas, familia) {
    let t = 200; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${t}px ${familia}`;
    t *= Math.min(1.5, w * 0.84 / Math.max(...linhas.map((l) => c.measureText(l).width)), h * 0.62 / (linhas.length * t * 0.8)); c.font = `${t}px ${familia}`; c.lineWidth = Math.max(1, t / 90);
    linhas.forEach((l, i) => { const y = h * 0.46 + (i - (linhas.length - 1) / 2) * t * 0.78; c.fillText(l, w / 2, y); c.strokeText(l, w / 2, y); });
  }

  // a letra vem de casa já carregada, para a luz arrancar no instante em que acerta
  window.Natal.acertoPreparar = (frase) => { try { document.fonts.load('80px "Mrs Saint Delafield"', frase.join('')).catch(() => {}); } catch (x) { /* */ } };
  window.Natal.acerto = async function (palco, o) {
    const { sinal } = o, raiz = el('div', 'nta'), brilho = el('div', 'nta-brilho'), tela = el('canvas', 'nta-tela'), nota = el('p', 'nta-nota', o.nota); tela.setAttribute('aria-hidden', 'true');
    const dito = el('p', 'nta-dito'); o.frase.forEach((l) => dito.append(el('span', '', l), ' ')); dito.setAttribute('role', 'status');
    raiz.append(brilho, tela, dito, nota); palco.appendChild(raiz);
    const parado = async () => { raiz.classList.add('is-parado', 'is-frase'); som.abre(); await sinal.esperar(4000); raiz.remove(); };
    let L = null; if (!reduz()) { try { L = window.Natal.luz(tela, { alfa: true, dpr: 2 }); } catch (x) { /* */ } }
    if (!L) { await parado(); return; }
    const { gl } = L, familia = getComputedStyle(document.documentElement).getPropertyValue('--mao') || 'cursive';
    try { await Promise.race([document.fonts.load('80px "Mrs Saint Delafield"', o.frase.join('')), new Promise((ok) => setTimeout(ok, 250))]); } catch (x) { /* */ }
    const base = raiz.getBoundingClientRect(), w = Math.round(base.width), h = Math.round(base.height), n = Math.min(w, h) < 600 ? 13000 : 26000;
    const A = pontos(w, h, n, (c) => doCartao(c, o.palavras, base)), B = pontos(w, h, n, (c) => desenho(c, w, h)), C = pontos(w, h, n, (c) => aMao(c, w, h, o.frase, familia)), BC = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { BC[i * 4] = B[i * 2]; BC[i * 4 + 1] = B[i * 2 + 1]; BC[i * 4 + 2] = C[i * 2]; BC[i * 4 + 3] = C[i * 2 + 1]; }
    const prog = L.programa(VS, FS), buf = [A, BC].map((d, i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i ? 4 : 2, gl.FLOAT, false, 0, 0); return b; });
    await new Promise((ok, mau) => {
      let ini = 0, salto = 0, passo = 0, ant = 0; const espera = performance.now();
      const toca = () => { if (ini) salto += Math.max(0, NEVE[0] - ((performance.now() - ini) / 1000 + salto)); };
      raiz.addEventListener('click', toca);
      // o que se ouve e se sente em cada momento
      const momentos = [[DESENHO[0], () => { som.sopro(1.2); [0, 2, 4, 5, 7].forEach((k, i) => som.estrela(k, i * 0.16)); }], [DESENHO[1] - 0.25, () => { raiz.classList.add('is-desenho'); som.encaixe(); vibrar(22); }], [FRASE[0], () => som.sopro(1)], [FRASE[0] + 0.5, () => { raiz.classList.add('is-frase'); som.abre(); vibrar([20, 60, 40]); }], [NEVE[0], () => { raiz.classList.add('is-neve'); som.sopro(1.4); }]];
      const m = (t, p) => Math.min(1, Math.max(0, (t - p[0]) / (p[1] - p[0])));
      (function quadro(agora) {
        if (sinal.saiu || !raiz.isConnected) { L.fechar(); return; }
        try {
          if (!ini) { if (prog.pronto()) { ini = performance.now(); } else if (performance.now() - espera > 4000) throw new Error('a luz demorou'); else { requestAnimationFrame(quadro); return; } }
          const n0 = performance.now(); if (ant && n0 - ant > 1000) ini += n0 - ant; ant = n0; // esteve fora: continua de onde ia
          const t = Math.max(0, (n0 - ini) / 1000 + salto); L.medir(); L.ritmo(agora || performance.now());
          while (passo < momentos.length && t >= momentos[passo][0]) momentos[passo++][1]();
          gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
          const v = { uRes: [L.w, L.h], uT: t, uM1: m(t, DESENHO), uM2: m(t, FRASE), uM3: m(t, NEVE), uDpr: L.dpr }, q = Math.floor(n * L.parte);
          prog.usar(Object.assign({ uHalo: 1 }, v)); gl.drawArrays(gl.POINTS, 0, Math.floor(q * 0.5)); prog.usar({ uHalo: 0 }); gl.drawArrays(gl.POINTS, 0, q);
          if (t >= NEVE[1]) { ok(); return; }
          requestAnimationFrame(quadro);
        } catch (x) { mau(x); }
      })();
    }).catch(async (x) => { console.warn('Natal, acerto:', x); tela.remove(); await parado(); });
    buf.forEach((b) => gl.deleteBuffer(b)); L.fechar(); raiz.remove();
  };
})();
