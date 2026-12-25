/* ==========================================================================
   O NATAL, o mosaico: as nossas fotografias passam a voar e vão encaixar umas
   ao lado das outras, até serem todas uma só. Por baixo dela, quatro
   algarismos rodam e transformam-se em palavras.

   Natal.mosaico(palco, { sinal, foto, alt, rodas, aria }) -> Promise
     foto   -> { src }: a fotografia em que tudo acaba (3 por 4)
     rodas  -> [palavra antes, dois algarismos, palavra do meio, dois algarismos, no que se tornam, frase]
   Natal.mosaicoDia(palco, { sinal, fotos: [elementos], rodas, aria }) -> o mesmo final, só com duas fotografias paradas
   Natal.mosaicoPreparar(foto) vai buscar as imagens antes de serem precisas.
   Um toque passa à frente. Sem WebGL, ou com menos movimento, aparece logo a fotografia.
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, som, vibrar } = window.Natal.pecas;
  const FOLHA = 'assets/photos/natal-folha.jpg', N = 24;
  // que miniatura fica em cada casa (escolhidas pela cor): 24 linhas de 24, em base 36
  const MAPA = 'kdqtd61nix304pbhg8og43go1azka7kp84ho8m90sx3hxfhfyu61uqcsfgnsfio34f0h80s8dtpyezt0iwj304xh8oosngon7acd7maerxo8hgs0glpif3x4mubw0xoblhgoffoj9nh8wl0sy9rn9f4gnf3349mpi3xrsnj8aplj28iwjsrjb2rhs0jg4ig4cs0gs0xhbuw0xl0x4l8ho0xpmn8xnl4gqclg4swfgoff38capbl2w92r1j823hj8i3wxl9yd96cris8edwxi0o2xls0hpuk17t1ybjcpq9lsgf97ebj4r76zduqkt2mk61b28wjpcqwnqmatz6am6aydvekyrb2rz29tpydeeybcz1eutqzpc9ylij0b6c76cuq7kqm6am7tqmpwn8lisjtm716t9ad7k16kd7tzm9prn9yakemcye1czdyeayerg04bm6z1zdaq76uvetquz1c4xsyqd7ct7ytkdmq7ak1c7muni6tuvkyuu16czykzdymdakva1veaz169zeqaue1tu6te6ydtkzdmqdmqakdtvdaqek17u17u6cuy7cez';
  const VOO = 3.3, JUNTA = [3.1, 5.7], NITIDA = [6.2, 7.5], FIM = 7.8; // segundos

  const VS = `
attribute vec4 a0, a1; uniform vec2 uRes; uniform vec4 uFoto; uniform float uPos, uMais, uM, uT;
varying vec2 vQ, vFolha, vCasa, vFoto; varying float vM, vA, vLuz, vLonge;
void main(){
  vec2 q = a0.xy, casa = a0.zw; float r1 = a1.y, r2 = a1.z, mn = min(uRes.x, uRes.y), F = mn * 1.2;
  float z0 = fract(a1.w + uPos), z = max(z0, min(z0 + uMais, 0.86)), zz = mix(-5600.0, F * 0.95, z), a = r1 * 6.2831853 + zz * 0.00055 + uT * 0.22;
  vLonge = length((casa - 0.5) * vec2(0.75, 1.0));
  float m = clamp(uM * 1.75 - vLonge * 0.75 - r2 * 0.25, 0.0, 1.0); m = m * m * (3.0 - 2.0 * m);
  vec2 raio = uRes * (0.3 + 0.32 * r2) + mn * 0.12; float t = (r1 - 0.5) * 0.7 + sin(uT * 0.9 + r2 * 20.0) * 0.12, g = -cos(a) * 0.75, lado = mn * (0.3 + 0.1 * r2);
  vec2 c = mat2(cos(t), sin(t), -sin(t), cos(t)) * (q * vec2(0.75, 1.0) * lado);
  vec3 voa = vec3(cos(a) * raio.x + c.x * cos(g), sin(a) * raio.y + c.y, zz + c.x * sin(g));
  vec3 fica = vec3(uFoto.xy + (casa - 0.5 + q / ${N}.0) * uFoto.zw, 0.0);
  float arco = sin(m * 3.14159); vec3 p = mix(voa, fica, m) + vec3(cos(a + 1.9 + m * 2.0) * mn * 0.2, sin(a + 1.9 + m * 2.0) * mn * 0.2, arco * mn * 0.2) * arco;
  gl_Position = vec4(p.xy / (uRes * 0.5), 0.0, max(0.02, (F - p.z) / F));
  vM = m; vQ = q + 0.5; vFoto = vec2(casa.x + q.x / ${N}.0, 1.0 - casa.y - q.y / ${N}.0); vCasa = vec2(casa.x, 1.0 - casa.y);
  vFolha = vec2(mod(a1.x, 6.0), floor(a1.x / 6.0));
  vA = max(smoothstep(0.0, 0.16, z) * (1.0 - smoothstep(0.93, 0.98, z)), smoothstep(0.0, 0.22, m)) * smoothstep(0.0, 0.5, uT); vLuz = mix(0.28 + 0.8 * smoothstep(0.1, 0.8, z), 1.0, m);
}`;
  const FS = `
varying vec2 vQ, vFolha, vCasa, vFoto; varying float vM, vA, vLuz, vLonge; uniform sampler2D uFolha, uGrande; uniform float uN;
void main(){
  vec2 borda = vec2(0.055, 0.042) * (1.0 - vM), d = min(vQ, 1.0 - vQ); vec2 u = clamp((vQ - borda) / (1.0 - 2.0 * borda), 0.012, 0.988);
  vec3 t = texture2D(uFolha, (vFolha + vec2(u.x, 1.0 - u.y)) / 6.0).rgb, casa = mix(texture2D(uGrande, vCasa).rgb, texture2D(uGrande, vFoto).rgb, 0.45);
  float l = dot(t, vec3(0.3, 0.55, 0.15));
  vec3 k = mix(t, mix(t, casa * (0.45 + 1.25 * l), 0.72), vM);
  if (d.x < borda.x || d.y < borda.y) k = vec3(0.985, 0.955, 0.89);
  float n = clamp(uN * 1.9 - vLonge * 1.25, 0.0, 1.0), onda = sin(n * 3.14159);
  k = mix(k * vLuz, texture2D(uGrande, vFoto).rgb, smoothstep(0.25, 0.9, n)) + vec3(1.0, 0.8, 0.5) * onda * 0.5;
  gl_FragColor = vec4(k * vA, vA);
}`;

  const imagem = (src) => { const i = new Image(); i.decoding = 'async'; i.src = src; return (i.decode ? i.decode() : new Promise((ok, mau) => { i.onload = ok; i.onerror = mau; })).then(() => i); };
  let prontas = null;
  const preparar = (foto) => (prontas = prontas || Promise.all([imagem(FOLHA), imagem(foto.src)]).catch((x) => { prontas = null; throw x; }));
  window.Natal.mosaicoPreparar = (foto) => { preparar(foto).catch(() => {}); };

  // onde fica a fotografia: em cima no telemóvel, à esquerda no ecrã largo
  function sitio(w, h) {
    if (w / h < 0.85) { const a = Math.min(h * 0.58, w * 0.84 / 0.75); return { h: a, w: a * 0.75, x: (w - a * 0.75) / 2, y: h * 0.09 }; }
    const a = h * 0.8, l = a * 0.75; return { h: a, w: l, x: Math.max(24, w * 0.29 - l / 2), y: h * 0.1 };
  }

  function voar(raiz, tela, sinal, imgs) {
    const L = window.Natal.luz && window.Natal.luz(tela, { alfa: true, dpr: 1.75 }); if (!L) return Promise.reject(new Error('sem luz'));
    const { gl } = L, lado = Math.min(window.innerWidth, window.innerHeight) < 600 ? 1024 : 2048;
    // a folha num quadrado de lado certo, para se ler bem ao longe
    const folha = document.createElement('canvas'); folha.width = folha.height = lado; folha.getContext('2d').drawImage(imgs[0], 0, 0, lado, lado);
    const tF = L.textura(folha); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); folha.width = folha.height = 0;
    const g = document.createElement('canvas'), k = Math.min(1, 1500 / imgs[1].naturalHeight); g.width = Math.round(imgs[1].naturalWidth * k); g.height = Math.round(imgs[1].naturalHeight * k); g.getContext('2d').drawImage(imgs[1], 0, 0, g.width, g.height);
    const tG = L.textura(g); g.width = g.height = 0;
    // cada casa é um retângulo; vão por ordem de distância, para as de perto taparem as de longe
    const casas = []; for (let i = 0; i < N * N; i++) casas.push([(i % N + 0.5) / N, 1 - (Math.floor(i / N) + 0.5) / N, parseInt(MAPA[i], 36), Math.random(), Math.random(), Math.random()]);
    casas.sort((a, b) => a[5] - b[5]);
    const A = new Float32Array(casas.length * 24), B = new Float32Array(casas.length * 24), cantos = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0.5]];
    casas.forEach((c, i) => cantos.forEach((q, j) => { const o = (i * 6 + j) * 4; A.set([q[0], q[1], c[0], c[1]], o); B.set([c[2], c[3], c[4], c[5]], o); }));
    [A, B].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 0, 0); });
    const prog = L.programa(VS, FS), rampa = (t, p) => Math.min(1, Math.max(0, (t - p[0]) / (p[1] - p[0]))), suave = (x) => x * x * (3 - 2 * x);
    return new Promise((ok, mau) => {
      let ini = 0, salto = 0, passo = 0, ant = 0, pos = Math.random(), mais = 0, vel = 0.12, acabou = false; const espera = performance.now();
      raiz.addEventListener('click', () => { if (ini && !acabou) salto += Math.max(0, NITIDA[0] + 0.5 - ((performance.now() - ini) / 1000 + salto)); });
      const momentos = [[0.1, () => som.sopro(1.6)], ...[0.7, 1.2, 1.65, 2.05, 2.4, 2.7, 2.95, 3.2].map((t, i) => [t, () => som.estrela(i)]), [4.1, () => som.sopro(1.2)], [5.2, () => { som.encaixe(); vibrar(16); }], [NITIDA[0], () => { som.abre(); vibrar([18, 60, 34]); }]];
      const fechar = () => { acabou = true; L.fechar(); };
      (function quadro(agora) {
        if (sinal.saiu || !raiz.isConnected) { fechar(); return; }
        try {
          if (gl.isContextLost()) throw new Error('perdeu-se o WebGL');
          if (!ini) { if (prog.pronto()) { ini = ant = performance.now(); } else if (performance.now() - espera > 4000) throw new Error('demorou'); else { requestAnimationFrame(quadro); return; } }
          const n = performance.now(); if (n - ant > 1000) { ini += n - ant; ant = n; } // esteve fora: continua de onde ia
          const dt = Math.min(0.06, (n - ant) / 1000), t = (n - ini) / 1000 + salto; ant = n; L.medir(); L.ritmo(agora || n);
          while (passo < momentos.length && t >= momentos[passo][0]) momentos[passo++][1]();
          vel = t < VOO ? 0.1 + 0.42 * Math.pow(t / VOO, 2) : vel * Math.exp(-dt * 2.2); // acelera e, ao juntar, abranda
          if (t < JUNTA[0]) pos += vel * dt; else mais += vel * dt;
          const s = sitio(L.w, L.h), p0 = pos % 1, corte = casas.findIndex((c) => c[5] + p0 >= 1), i0 = corte < 0 ? 0 : corte;
          gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tG); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tF);
          prog.usar({ uRes: [L.w, L.h], uFoto: [s.x + s.w / 2 - L.w / 2, L.h / 2 - s.y - s.h / 2, s.w, s.h], uPos: p0, uMais: mais, uM: suave(rampa(t, JUNTA)), uN: rampa(t, NITIDA), uT: t, uFolha$: 0, uGrande$: 1 });
          gl.drawArrays(gl.TRIANGLES, i0 * 6, (casas.length - i0) * 6); if (i0) gl.drawArrays(gl.TRIANGLES, 0, i0 * 6);
          if (t >= FIM) { ok(fechar); return; }
          requestAnimationFrame(quadro);
        } catch (x) { fechar(); mau(x); }
      })();
    });
  }

  window.Natal.mosaico = async function (palco, o) {
    const { sinal } = o, calmo = reduz(), raiz = el('div', 'ntm' + (calmo ? ' is-calmo' : '')), brilho = el('div', 'ntm-brilho'), tela = el('canvas', 'ntm-tela'), foto = el('figure', 'ntm-foto'), img = el('img'), txt = el('div', 'ntm-texto');
    tela.setAttribute('aria-hidden', 'true'); img.src = o.foto.src; img.alt = o.alt || ''; foto.appendChild(img);
    const px = (e, v) => Object.entries(v).forEach(([k, x]) => { e.style[k] = Math.round(x * 10) / 10 + 'px'; });
    const medir = () => {
      const w = palco.clientWidth, h = palco.clientHeight, s = sitio(w, h), alto = w / h < 0.85; if (!w) return;
      px(foto, { left: s.x, top: s.y, width: s.w, height: s.h });
      px(txt, alto ? { left: 0, width: w, top: s.y + s.h, height: h - s.y - s.h } : { left: s.x + s.w, width: w - s.x - s.w, top: 0, height: h });
    };
    medir(); window.addEventListener('resize', medir);
    raiz.append(brilho, tela, foto, txt); palco.appendChild(raiz);
    try {
      if (calmo) { await (img.decode ? img.decode().catch(() => {}) : 0); raiz.classList.add('is-foto'); await sinal.esperar(900); } else {
        const demora = new Promise((_, mau) => setTimeout(() => mau(new Error('as imagens demoraram')), 6000));
        const imgs = await Promise.race([preparar(o.foto), demora]);
        const fechar = await voar(raiz, tela, sinal, imgs); raiz.classList.add('is-foto');
        setTimeout(() => { fechar(); tela.remove(); }, 500);
      }
    } catch (x) { console.warn('Natal, mosaico:', x); tela.remove(); raiz.classList.add('is-foto'); som.abre(); await sinal.esperar(900); }

    await revelar(raiz, txt, o, calmo);
    window.removeEventListener('resize', medir); raiz.remove();
  };

  /* ---- os quatro algarismos, em duas janelas como as do cadeado, que se tornam numa data */
  async function revelar(raiz, txt, o, calmo) {
    const { sinal } = o, [antes, a, de, b, vira, frase] = o.rodas, linha = el('p', 'ntm-data'), dito = el('p', 'ntm-dito', frase); linha.setAttribute('aria-label', o.aria || ''); linha.setAttribute('role', 'status');
    const janela = (dois) => { const j = el('span', 'ntm-janela'), n = el('span', 'ntm-numeros'); [...dois].forEach((d, i) => { const c = el('span', 'ntm-casa'), r = el('i', '', d); r.dataset.antes = [...'0123456789'].filter((x) => x !== d).slice(i, i + 4).join('\n'); c.appendChild(r); n.appendChild(c); }); j.appendChild(n); j.setAttribute('aria-hidden', 'true'); return j; };
    const dia = el('span', 'ntm-de ntm-de--antes', antes), j1 = janela(a), meio = el('span', 'ntm-de', de), j2 = janela(b), palavra = el('span', 'ntm-palavra', vira); [dia, meio].forEach((x) => x.setAttribute('aria-hidden', 'true')); j2.appendChild(palavra);
    linha.append(dia, j1, meio, j2); txt.append(linha, dito); void txt.offsetWidth;
    await sinal.esperar(calmo ? 400 : 1000);
    raiz.classList.add('is-codigo');
    if (!calmo) for (let i = 0; i < 4; i++) { setTimeout(() => { if (!sinal.saiu) { som.tique(); som.encaixe(); vibrar(8); } }, 620 + i * 190); }
    await sinal.esperar(calmo ? 1000 : 2300); // as rodas param ao fim de 1,3 s; depois, 1 s para ler o código
    j2.style.width = j2.offsetWidth + 'px'; void j2.offsetWidth; raiz.classList.add('is-dia'); j2.style.width = Math.ceil(palavra.scrollWidth) + 'px'; som.sopro(0.5); som.abre(); vibrar([14, 50, 26]);
    await sinal.esperar(2000); raiz.classList.add('is-dito'); [4, 5, 7, 9].forEach((n, i) => som.estrela(n, i * 0.12));
    await sinal.esperar(4000); // e o de ler a data
    raiz.classList.add('is-fora'); await sinal.esperar(calmo ? 0 : 550);
  }
  window.Natal.mosaicoDia = async function (palco, o) {
    const calmo = reduz(), raiz = el('div', 'ntm ntm--dia is-foto' + (calmo ? ' is-calmo' : '')), par = el('div', 'ntm-par'), txt = el('div', 'ntm-texto');
    par.append(...o.fotos); raiz.append(el('div', 'ntm-brilho'), par, txt); palco.appendChild(raiz); som.sopro(0.8);
    await o.sinal.esperar(calmo ? 200 : 1100); await revelar(raiz, txt, o, calmo); raiz.remove();
  };
})();
