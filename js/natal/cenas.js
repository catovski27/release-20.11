/* ==========================================================================
   O NATAL, as quatro cenas do cadeado: a fechadura, a viagem, o cofre e a tomada.

   Natal.cena(palco, qual, { sinal, frase }) -> Promise, resolvida quando acaba
     palco  -> elemento vazio por cima do céu; a cena monta-se lá e sai no fim
     qual   -> 0 a 3
     frase  -> o texto que aparece por baixo
   Cada cena desenha-se numa caixa de 340 x 340, que o CSS estica ao ecrã.
   Natal.vislumbre(qual) -> a mesma cena, parada e em ponto pequeno (340 x 340)
   O aspeto está em css/natal/cenas.css.
   ========================================================================== */
(function () {
  'use strict';

  const { reduz, el, f1, sprite, som, vibrar } = window.Natal.pecas;
  const CONTORNO = '#5b3b45';
  let serie = 0;

  // um acaso que sai sempre igual, para o desenho não mudar de cada vez
  const acaso = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const por = (pai, filho, x, y, w, h) => {
    Object.assign(filho.style, { left: f1(x) + 'px', top: f1(y) + 'px' });
    if (w) filho.style.width = f1(w) + 'px';
    if (h) filho.style.height = f1(h) + 'px';
    pai.appendChild(filho); return filho;
  };
  const anima = (e, quadros, ms, easing, atraso) => e.animate ? e.animate(quadros, { duration: ms, easing: easing || 'ease', delay: atraso || 0, fill: 'both' }) : null;
  const halo = (classe) => el('span', 'ntc-halo ' + (classe || ''));

  /* -------------------------------------------------------- 0, a fechadura */
  // por dentro de uma fechadura: cada letra da chave escreve-se na placa e põe um pino no sítio; com os seis certos, abre
  const CORTE = 186, PINOS = [[24, 10], [16, 15], [21, 13], [14, 17], [25, 9], [18, 14]], PX = (i) => 92 + i * 31.2; // [comprimento, quanto falta subir]
  const arcoF = () => sprite('', 340, 200, `<path d="M112 176V92A58 58 0 0 1 228 92V176" fill="none" stroke="#4a4660" stroke-width="25"/><path d="M112 176V92A58 58 0 0 1 228 92V176" fill="none" stroke="#b9b7cc" stroke-width="21"/><path d="M106 176V92A64 64 0 0 1 200 37" fill="none" stroke="#f6f4ff" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M235 176V92A65 65 0 0 0 214 44" fill="none" stroke="#7d7a96" stroke-width="5" stroke-linecap="round" opacity=".7"/>`);
  const corpoF = () => {
    const u = 'ntcf' + (++serie), par = (x, y) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#c08a45" stroke="#7a4a2a" stroke-width="1.3"/><path d="M${x - 3} ${y - 2}L${x + 3} ${y + 2}" stroke="#7a4a2a" stroke-width="1.6"/>`;
    return sprite('', 340, 312, `<rect x="44" y="120" width="252" height="180" rx="24" fill="url(#${u})" stroke="#6b4127" stroke-width="2.4"/><rect x="51" y="127" width="238" height="166" rx="18" fill="none" stroke="#fbe0a0" stroke-width="1.8" opacity=".75"/>
<path d="M66 125H262" stroke="#fff6d8" stroke-width="3" stroke-linecap="round" opacity=".8"/>${par(60, 138)}${par(280, 138)}${par(60, 283)}${par(280, 283)}
<rect x="72" y="142" width="196" height="88" rx="9" fill="#231a30" stroke="#6b4127" stroke-width="2.6"/><path d="M75 ${CORTE}H265V221Q265 227 259 227H81Q75 227 75 221Z" fill="#8a5c36"/><path d="M75 ${CORTE}H265" stroke="#d9a860" stroke-width="1.6"/>
${PINOS.map((p, i) => `<path d="M${f1(PX(i) - 10)} 145V224H${f1(PX(i) + 10)}V145Z" fill="#171122"/>`).join('')}
<rect x="72" y="241" width="196" height="42" rx="7" fill="#fdf3dc" stroke="#6b4127" stroke-width="2.4"/><path d="M78 246H262" stroke="#d8c199" stroke-width="2.4" opacity=".8"/>`,
    `<linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3cf7c"/><stop offset=".45" stop-color="#d6a24e"/><stop offset="1" stop-color="#9a6231"/></linearGradient>`);
  };
  // o pino de latão em baixo, o de aço em cima: a junção tem de ficar na linha de corte
  const pinoF = (l) => sprite('', 18, 18 + l, `<path d="M1 2Q1 0 3 0H15Q17 0 17 2V17H1Z" fill="#c9c8da" stroke="#55516c" stroke-width="1.1"/><path d="M4.5 2V15" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M1 19H17V${l + 11}L9 ${l + 18}L1 ${l + 11}Z" fill="#e8b653" stroke="#7a4a2a" stroke-width="1.1"/><path d="M4.5 21V${l + 10}" stroke="#fff0c0" stroke-width="2.4" stroke-linecap="round"/>`);
  const molaF = () => sprite('', 18, 24, `<path d="M3 1L15 4L3 8L15 12L3 16L15 20L3 23" fill="none" stroke="#a9a7c0" stroke-width="2" stroke-linejoin="round"/>`);

  function montarFechadura(cx) {
    por(cx, halo('ntc-halo--livro'), 170, 190);
    const raios = por(cx, el('span', 'ntc-raios'), 15, -96, 310, 260), onda = por(cx, el('span', 'ntc-onda'), 170, 200), po = por(cx, el('span', 'ntc-po'), 0, 0), R = acaso(77);
    for (let i = 0; i < 54; i++) {
      const p = por(po, el('span', 'ntc-fagulha'), 60 + R() * 220, 110 + R() * 90), t = 2.4 + R() * 6.5, a = -Math.PI * (0.08 + 0.84 * R()), d = 110 + R() * 190;
      p.style.setProperty('--t', f1(t) + 'px'); p.style.setProperty('--dx', f1(Math.cos(a) * d) + 'px'); p.style.setProperty('--dy', f1(Math.sin(a) * d) + 'px');
      p.style.setProperty('--d', f1(R() * 1.1) + 's'); p.style.setProperty('--v', f1(1.6 + R() * 1.6) + 's');
      if (i % 3 === 0) p.classList.add('ntc-fagulha--estrela');
    }
    const f = por(cx, el('span', 'ntc-fech'), 0, 0, 340, 312), arco = por(f, el('span', 'ntc-fech__arco'), 0, 0, 340, 200);
    f.prepend(por(f, el('span', 'ntc-livro__sombra'), 40, 292, 270, 36));
    arco.appendChild(arcoF()); por(f, corpoF(), 0, 0);
    const pinos = PINOS.map(([l, falta], i) => {
      const x = PX(i) - 9, mola = por(f, molaF(), x, CORTE - 42), pino = por(f, pinoF(l), x, CORTE - 18), luz = por(f, halo('ntc-halo--pino'), PX(i), CORTE);
      mola.style.transformOrigin = '50% 0'; return { mola, pino, luz, falta };
    });
    const linha = por(f, el('span', 'ntc-fech__linha'), 75, CORTE - 1.5, 190, 3), campo = por(f, el('span', 'ntc-fech__campo'), 72, 241, 196, 42), pontos = el('span', 'ntc-fech__pontos');
    const letras = PINOS.map(() => { const c = el('i', '', '•'); pontos.appendChild(c); return c; }), nome = el('span', 'ntc-fech__nome', 'Olá, Catarina');
    campo.append(pontos, nome);
    return { f, arco, pinos, linha, campo, letras, raios, onda };
  }
  async function cenaFechadura(cx, s, dizer) {
    const c = montarFechadura(cx), R = acaso(31);
    if (reduz()) { cx.classList.add('is-aberto', 'is-parada'); dizer(); return; }
    c.pinos.forEach((p) => { p.pino.style.transform = `translateY(${p.falta}px)`; p.mola.style.transform = `scaleY(${f1((24 + p.falta) / 24 * 100) / 100})`; });
    anima(c.f, [{ transform: 'perspective(900px) translateY(-330px) rotateX(-30deg) rotateZ(7deg)' }, { transform: 'perspective(900px) translateY(10px) rotateX(9deg) rotateZ(-2deg)', offset: 0.6 }, { transform: 'perspective(900px) translateY(-5px) rotateX(-3deg) rotateZ(1deg)', offset: 0.8 }, { transform: 'perspective(900px) translateY(0) rotateX(0) rotateZ(0)' }], 1050, 'cubic-bezier(.35,.1,.4,1)');
    som.sopro(0.8); await s.esperar(620);
    som.puxao(); vibrar(16); dizer(); await s.esperar(720);
    for (let i = 0; i < c.pinos.length; i++) {
      // a letra vem de fora, em luz, e cai no lugar dela
      const p = c.pinos[i], l = c.letras[i], v = por(cx, el('span', 'ntc-letra'), 122 + i * 19.2, 262), a = R() * Math.PI * 2, x = Math.cos(a) * 210, y = Math.sin(a) * 150 - 60;
      anima(v, [{ transform: `translate(${f1(x)}px,${f1(y)}px) scale(.3) rotate(-160deg)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1, offset: 0.92 }, { transform: 'scale(2)', opacity: 0 }], 430, 'cubic-bezier(.5,0,.8,.6)');
      await s.esperar(390);
      l.classList.add('is-on'); som.tique(); som.estrela(i, 0.02); vibrar(9);
      anima(p.pino, [{ transform: `translateY(${p.falta}px)` }, { transform: 'translateY(-5px)', offset: 0.5 }, { transform: 'translateY(2px)', offset: 0.75 }, { transform: 'none' }], 330, 'ease-out');
      anima(p.mola, [{ transform: p.mola.style.transform }, { transform: 'scaleY(.8)', offset: 0.5 }, { transform: 'none' }], 330, 'ease-out');
      anima(p.luz, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.25)', offset: 0.3 }, { opacity: 0.55, transform: 'scale(.7)' }], 520);
      anima(c.f, [{ transform: 'none' }, { transform: 'translateY(2.5px) scale(.994)', offset: 0.3 }, { transform: 'none' }], 200);
      setTimeout(() => v.remove(), 200);
      await s.esperar([150, 60, 190, 40, 90, 260][i]);
    }
    // os seis alinhados: a linha acende-se de ponta a ponta e o arco salta
    anima(c.linha, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }], 380, 'ease-in'); som.sopro(0.5);
    await s.esperar(400);
    som.puxao(); som.abre(); vibrar([24, 40, 60]);
    cx.classList.add('is-aberto');
    anima(c.onda, [{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1.9)', opacity: 0 }], 1100, 'cubic-bezier(.1,.6,.3,1)');
    anima(c.arco, [{ transform: 'none' }, { transform: 'translateY(-46px)', offset: 0.16 }, { transform: 'translateY(-32px)', offset: 0.28 }, { transform: 'translateY(-38px) rotateY(0)', offset: 0.38 }, { transform: 'translateY(-38px) rotateY(-62deg)', offset: 0.8 }, { transform: 'translateY(-38px) rotateY(-54deg)' }], 1500, 'ease-out');
    anima(c.f, [{ transform: 'none' }, { transform: 'translateY(9px) scale(1.03,.97)', offset: 0.14 }, { transform: 'translateY(-7px) scale(.99,1.02) rotate(-1.4deg)', offset: 0.36 }, { transform: 'rotate(.7deg)', offset: 0.62 }, { transform: 'none' }], 900, 'ease-out');
    [0, 2, 4, 5, 7, 9].forEach((n, i) => som.estrela(n, 0.4 + i * 0.12));
    await s.esperar(3700);
  }

  /* ------------------------------------------------------------ 1, a viagem */
  const GR = 165; // raio do globo
  // uma mancha de terra: costa recortada (baías e cabos) à volta de um centro
  function costa(x, y, rx, ry, R) {
    const n = 40, f = [R() * 6, R() * 6, R() * 6, R() * 6]; let d = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, k = 1 + 0.2 * Math.sin(2 * a + f[0]) + 0.17 * Math.sin(3 * a + f[1]) + 0.1 * Math.sin(5 * a + f[2]) + 0.07 * Math.sin(9 * a + f[3]);
      d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * rx * k) + ' ' + f1(y + Math.sin(a) * ry * k);
    }
    return d + 'Z';
  }
  function globo() {
    const R = acaso(23), D = GR * 2, u = 'ntcg' + (++serie); let t = '';
    const verde = ['#93b083', '#a9b98a', '#86a88c'];
    // ângulo, raio, largura, altura
    [[-38, 122, 46, 24], [-6, 84, 24, 30], [22, 128, 38, 17], [66, 108, 40, 34], [112, 118, 30, 24], [160, 90, 44, 34], [222, 112, 42, 30], [285, 96, 34, 30], [-2, 136, 9, 5], [42, 92, 7, 5], [44, 140, 6, 4], [-66, 92, 9, 6]].forEach(([g, r, a, b], i) => {
      const w = g * Math.PI / 180, x = GR + Math.sin(w) * r, y = GR - Math.cos(w) * r, d = costa(x, y, a, b, R), c = 'ntcm' + (++serie);
      t += `<g transform="rotate(${g} ${f1(x)} ${f1(y)})"><path d="${d}" fill="none" stroke="#a5d3d2" stroke-width="6" opacity=".4"/><path d="${d}" fill="${verde[i % 3]}"/>` + (a > 20 ? `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})"><ellipse cx="${f1(x - a * .7)}" cy="${f1(y - b * .5)}" rx="${f1(a * .8)}" ry="${f1(b * .7)}" fill="#dcc596" opacity=".75"/><ellipse cx="${f1(x + a * .6)}" cy="${f1(y + b * .7)}" rx="${f1(a * .7)}" ry="${f1(b * .6)}" fill="#5f8a78" opacity=".65"/></g>` : '') + `<path d="${d}" fill="none" stroke="#3f6a72" stroke-width="1.3" opacity=".65"/></g>`;
    });
    // as serras, em pé sobre a curva
    [[-13, 8], [-7, 12], [1, 9], [20, 7], [25, 10]].forEach(([g, h]) => { t += `<g transform="rotate(${g} ${GR} ${GR})"><path d="M${GR - h * 1.5} 27L${GR} ${27 - h * 2.2}L${GR + h * 1.6} 27Z" fill="#7a7fa8"/><path d="M${GR - h * 0.55} ${27 - h * 1.35}L${GR} ${27 - h * 2.2}L${GR + h * 0.6} ${27 - h * 1.35}L${GR} ${27 - h * 1.1}Z" fill="#fff5ec"/></g>`; });
    return sprite('ntc-globo__disco', D, D, `<circle cx="${GR}" cy="${GR}" r="${GR - 1}" fill="url(#${u})"/><g fill="none" stroke="#d3ecec" stroke-width="1.2" opacity=".35"><circle cx="${GR}" cy="${GR}" r="146"/><circle cx="${GR}" cy="${GR}" r="88"/></g>${t}<circle cx="${GR}" cy="${GR}" r="${GR - 2}" fill="none" stroke="#31557a" stroke-width="2.4" opacity=".7"/>`,
      `<radialGradient id="${u}"><stop offset=".4" stop-color="#5d9bb0"/><stop offset=".86" stop-color="#5590ac"/><stop offset="1" stop-color="#7fb9c0"/></radialGradient>`);
  }
  const pagode = () => sprite('', 62, 84, `<g stroke="${CONTORNO}" stroke-width="1.3" stroke-linejoin="round"><path d="M31 2V14" stroke="#d4ae5c" stroke-width="3"/><path d="M20 60H42V82H20Z" fill="#e8d3b6"/><path d="M22 39H40V54H22Z" fill="#f0dcc0"/><path d="M24 21H38V34H24Z" fill="#f0dcc0"/>
<path d="M3 62Q14 60 20 50H42Q48 60 59 62Q46 66 31 66T3 62Z" fill="#b5475a"/><path d="M8 41Q18 39 23 31H39Q44 39 54 41Q43 45 31 45T8 41Z" fill="#c35566"/><path d="M13 23Q22 21 31 10Q40 21 49 23Q41 27 31 27T13 23Z" fill="#cf6473"/></g>
<path d="M27 82V70Q31 65 35 70V82Z" fill="#7a3f4c"/><path d="M28 48V54M34 48V54M29 29V34M33 29V34" stroke="#7a3f4c" stroke-width="2"/><path d="M22 53Q31 55 41 53M25 33Q31 35 38 33M18 21Q26 18 31 12" stroke="#ffc9b8" stroke-width="1.4" fill="none" opacity=".8"/><circle cx="7" cy="65" r="2.4" fill="#f3c55c"/><circle cx="55" cy="65" r="2.4" fill="#f3c55c"/>`);
  const mesinha = () => sprite('', 78, 60, `<g stroke="#4a3038" stroke-width="1.2" stroke-linejoin="round"><path d="M12 32L8 58H13L18 33ZM62 33L66 58H71L67 32Z" fill="#6b4650"/><path d="M8 26H70L75 34H3Z" fill="#bd8468"/><path d="M3 34H75V37H3Z" fill="#7f5450"/>
<path d="M42 4H64V24H42Z" fill="#eadcc3"/><path d="M45.5 7.5H60.5V18H45.5Z" fill="#26304a"/><path d="M13 23L31 22L35 28H15Z" fill="#2f529f"/></g><path d="M47 9L55 8.6" stroke="#aab3ea" stroke-width="1.4"/><path d="M10 27H68" stroke="#ffd9bf" stroke-width="1.3" opacity=".85"/><path d="M27 9C22 3 18 9 27 16C36 9 32 3 27 9Z" fill="#d75a78"/>`);
  const aviao = () => sprite('', 54, 40, `<g stroke="#7d7088" stroke-width="1.1" stroke-linejoin="round"><path d="M52 17L2 4L16 19Z" fill="#fffaf0"/><path d="M52 17L16 19L19 35Z" fill="#cfc3d2"/><path d="M52 17L19 35L27 21Z" fill="#a99bb8"/><path d="M52 17L4 26L16 19Z" fill="#f1e4dd"/></g><path d="M8 7L46 16.6" stroke="#fff" stroke-width="1.6"/>`);
  const nuvem = (w) => sprite('', 90, 34, `<path d="M8 28C-2 26 4 14 15 17C17 6 33 3 39 12C47 2 64 6 65 16C78 11 90 22 80 28Z" fill="#fbeef0" opacity=".92"/><path d="M14 27C26 23 40 27 76 27" stroke="#c9b4cf" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`);

  async function cenaViagem(cx, s, dizer) {
    por(cx, halo('ntc-halo--globo'), 170, 250);
    const g = por(cx, el('span', 'ntc-globo'), 170 - GR - 45, 0, GR * 2 + 90, 340), roda = por(g, el('span', 'ntc-globo__roda'), 45, 168, GR * 2, GR * 2);
    // o globo gira por baixo do avião: a pagode fica para trás e a mesa chega
    const A = -30, B = 58, em = (e, graus, raio, w, h) => { e.style.width = w + 'px'; por(roda, e, GR - w / 2, GR - raio - h); e.style.transformOrigin = `50% ${raio + h}px`; e.style.transform = `rotate(${graus}deg)`; };
    const poste = (f, graus, w, h) => { const p = el('span', 'ntc-pousado'); p.appendChild(f); em(p, graus, GR - 5, w, h); return p; };
    por(roda, globo(), 0, 0);
    poste(pagode(), A, 62, 84); const mesa = poste(mesinha(), B, 78, 60);
    por(g, el('span', 'ntc-globo__luz'), 45, 168, GR * 2, GR * 2);
    // o arco do voo, em ângulo e altura sobre o centro
    const ini = A + 9, fim = B - 7, ponto = (t) => { const e = ini + (fim - ini) * t; return [e, GR + 52 + Math.sin(Math.PI * t) * 34 - t * 26 - Math.pow(1 - t, 3) * 10]; };
    const av = el('span', 'ntc-aviao'); av.appendChild(aviao()); por(roda, av, GR - 27, GR - 20);
    const quadros = [], N = 26;
    for (let i = 0; i <= N; i++) {
      const t = i / N, [a, r] = ponto(t), [, r2] = ponto(Math.min(1, t + 0.02)), [, r1] = ponto(Math.max(0, t - 0.02));
      const sobe = Math.atan2(r2 - r1, (fim - ini) * 0.04 * Math.PI / 180 * r) * 180 / Math.PI;
      quadros.push({ transform: `rotate(${f1(a)}deg) translateY(${f1(-r)}px) rotate(${f1(-sobe - 6)}deg)` });
    }
    const P = 30, VOO = 3300, rasto = [];
    for (let i = 1; i < P; i++) { const [a, r] = ponto(i / P * 0.95), d = por(roda, el('span', 'ntc-traco'), GR - 3.5, GR - 1); d.style.transform = `rotate(${f1(a)}deg) translateY(${f1(-r)}px)`; rasto.push(d); }
    const n1 = por(cx, nuvem(), 20, 50), n2 = por(cx, nuvem(), 238, 92); n1.classList.add('ntc-nuvem'); n2.classList.add('ntc-nuvem', 'ntc-nuvem--b');
    if (reduz()) { cx.classList.add('is-parada'); roda.style.transform = 'rotate(-14deg)'; av.style.transform = quadros[N >> 1].transform; rasto.forEach((d, i) => { d.style.opacity = i < P / 2 - 1 ? 0.9 : 0; }); dizer(); return; }
    av.style.transform = quadros[0].transform;
    const sobe = anima(g, [{ transform: 'translateY(210px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 900, 'cubic-bezier(.2,.7,.2,1)');
    anima(roda, [{ transform: 'rotate(6deg)' }, { transform: 'rotate(-34deg)' }], 5600, 'cubic-bezier(.35,0,.35,1)');
    await s.esperar(850);
    som.sopro(1.6); vibrar(12);
    anima(av, quadros, VOO, 'cubic-bezier(.35,.05,.45,1)');
    rasto.forEach((d, i) => { const t = (i + 1) / P; anima(d, [{ opacity: 0 }, { opacity: 0.92 }], 260, 'ease', 180 + VOO * (0.14 + 0.78 * t)); });
    await s.esperar(900); dizer();
    await s.esperar(VOO - 900);
    som.encaixe(); som.estrela(5, 0.05); vibrar(16);
    const h = halo('ntc-halo--mesa'); por(mesa, h, 39, 22); anima(h, [{ opacity: 0 }, { opacity: 1 }], 700);
    await s.esperar(1700);
    if (sobe) sobe.finish();
  }

  /* ------------------------------------------------------------- 2, o cofre */
  const corpoCofre = () => { const u = 'ntcf' + (++serie); return sprite('', 170, 176, `<path d="M20 160H44V174H20ZM126 160H150V174H126Z" fill="#3b2d4c" stroke="#2a2040" stroke-width="1.3"/><rect x="2" y="2" width="166" height="162" rx="13" fill="url(#${u})" stroke="#33284a" stroke-width="2"/><path d="M10 8H158" stroke="#c4cdee" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><path d="M6 14V150" stroke="#a7b2dc" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>
<rect x="18" y="18" width="134" height="130" rx="7" fill="#231a30" stroke="#33284a" stroke-width="2"/><path d="M18 18L34 32V136L18 148Z" fill="#4a3246"/><path d="M152 18L138 32V136L152 148Z" fill="#6e4648"/><path d="M18 148L34 136H138L152 148Z" fill="#8d5d50"/><path d="M34 32H138V136H34Z" fill="#543344"/><path d="M34 84H138L144 90H28Z" fill="#a36f58"/><path d="M30 90.5H143" stroke="#f0b98d" stroke-width="1.2"/>`,
    `<linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7f8cc4"/><stop offset=".55" stop-color="#5d679f"/><stop offset="1" stop-color="#434a7c"/></linearGradient>`); };
  const portaCofre = () => { const u = 'ntcp' + (++serie); return sprite('', 140, 136, `<rect width="140" height="136" rx="8" fill="url(#${u})" stroke="#33284a" stroke-width="2"/><rect x="9" y="9" width="122" height="118" rx="5" fill="none" stroke="#d4ae5c" stroke-width="2"/><rect x="13.5" y="13.5" width="113" height="109" rx="3" fill="none" stroke="#d4ae5c" stroke-width=".8" opacity=".8"/>
<path d="M6 4H130" stroke="#d3daf4" stroke-width="2" stroke-linecap="round" opacity=".6"/><g fill="#e4c274" stroke="#8d6230" stroke-width=".8"><circle cx="20" cy="20" r="3"/><circle cx="120" cy="20" r="3"/><circle cx="20" cy="116" r="3"/><circle cx="120" cy="116" r="3"/></g><circle cx="70" cy="62" r="34" fill="#3f4675" stroke="#33284a" stroke-width="1.5"/><path d="M58 108H82" stroke="#e4c274" stroke-width="7" stroke-linecap="round"/><path d="M59 106.5H80" stroke="#fff0c6" stroke-width="1.6" stroke-linecap="round"/>`,
    `<linearGradient id="${u}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#8b98cf"/><stop offset="1" stop-color="#525b92"/></linearGradient>`); };
  const costaPorta = () => sprite('', 140, 136, '<rect width="140" height="136" rx="8" fill="#5b5480" stroke="#33284a" stroke-width="2"/><rect x="14" y="14" width="112" height="108" rx="5" fill="#7a6c94" stroke="#40355c" stroke-width="1.4"/><path d="M24 40H116M24 68H116M24 96H116" stroke="#d4ae5c" stroke-width="4" stroke-linecap="round" opacity=".8"/>');
  function disco() {
    let m = ''; for (let i = 0; i < 24; i++) m += `<path d="M32 5V${i % 6 ? 9 : 13}" transform="rotate(${i * 15} 32 32)" stroke="#4a3038" stroke-width="${i % 6 ? 1 : 2}"/>`;
    return sprite('ntc-disco', 64, 64, `<circle cx="32" cy="32" r="30" fill="#f1e0bf" stroke="#8d6230" stroke-width="2.4"/>${m}<circle cx="32" cy="32" r="15" fill="#d9ad55" stroke="#8d6230" stroke-width="1.5"/><path d="M32 20V44M20 32H44" stroke="#8d6230" stroke-width="3.4" stroke-linecap="round"/><path d="M23 25Q27 20 33 20" stroke="#fff3cd" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 3L28.4 10H35.6Z" fill="#c8506b"/>`);
  }
  const LIVROS = ['#c8506b', '#2f56a8', '#6f9a86', '#dba24f', '#8a76b8', '#d98468', '#5f9fb0'];
  const livrinho = (cor) => sprite('', 24, 32, `<rect x="1" y="1" width="22" height="30" rx="2" fill="${cor}" stroke="#33243c" stroke-width="1.1"/><path d="M1.6 3Q1.6 1.6 3 1.6H6.4V30.4H3Q1.6 30.4 1.6 29Z" fill="#241a38" opacity=".32"/><path d="M20.8 3V29" stroke="#fff0d8" stroke-width="1.8"/><rect x="9.4" y="6" width="8.4" height="7" rx="1" fill="#ffe9c0" opacity=".85"/><path d="M10 24H17" stroke="#ffe9c0" stroke-width="1.2" opacity=".7"/>`);

  async function cenaCofre(cx, s, dizer) {
    const luz = por(cx, halo('ntc-halo--cofre'), 170, 176);
    por(cx, el('span', 'ntc-chao'), 0, 268, 340, 40);
    const cofre = por(cx, el('span', 'ntc-cofre'), 98, 112, 170, 176); cofre.appendChild(corpoCofre());
    const dentro = por(cofre, el('span', 'ntc-cofre__luz'), 19, 19, 132, 128);
    const porta = por(cofre, el('span', 'ntc-porta'), 15, 15, 140, 136), fr = el('span', 'ntc-porta__f'), tr = el('span', 'ntc-porta__t');
    fr.append(portaCofre()); const d = por(fr, disco(), 38, 30); tr.append(costaPorta()); porta.append(tr, fr);
    // onde cada livro vai pousar: x, y, rotação (pilhas de lado e livros em pé)
    const FIM = [[20, 262, 90], [22, 252, 88], [18, 242, 92], [24, 232, 90], [48, 256, 4], [70, 256, 16], [21, 222, 85],
      [312, 262, 90], [309, 252, 91], [314, 242, 88], [310, 232, 92], [288, 270, -8], [262, 280, 78], [311, 222, 96],
      [126, 96, 0], [149, 96, 1], [172, 96, -1], [196, 98, 14], [234, 104, 90], [236, 94, 87], [60, 281, 74], [140, 286, 96], [203, 287, 82], [283, 282, 102]];
    const R = acaso(9), livros = FIM.map((_, i) => { const b = el('span', 'ntc-tomo'); b.appendChild(livrinho(LIVROS[(i * 3 + (i >> 2)) % 7])); return por(cx, b, -12, -16); });
    const pousa = (i) => `translate(${FIM[i][0]}px,${FIM[i][1]}px) rotate(${FIM[i][2]}deg)`;
    if (reduz()) { cx.classList.add('is-aberto', 'is-parada'); livros.forEach((b, i) => { b.style.transform = pousa(i); b.style.opacity = 1; }); dizer(); return; }
    anima(cofre, [{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.6 }, { transform: 'translateY(-4px)', offset: 0.8 }, { transform: 'none', opacity: 1 }], 560, 'ease-in');
    await s.esperar(600); som.puxao(); vibrar(18);
    anima(d, [{ transform: 'rotate(0)' }, { transform: 'rotate(150deg)', offset: 0.34 }, { transform: 'rotate(150deg)', offset: 0.42 }, { transform: 'rotate(-70deg)', offset: 0.72 }, { transform: 'rotate(-70deg)', offset: 0.8 }, { transform: 'rotate(25deg)' }], 1200, 'ease-in-out');
    for (let i = 0; i < 6; i++) { som.tique(); await s.esperar(200); }
    som.encaixe(); vibrar([16, 40, 24]);
    cx.classList.add('is-aberto'); dizer();
    await s.esperar(420);
    som.sopro(1.4); [0, 1, 2, 4, 5, 7, 9].forEach((n, i) => som.estrela(n, 0.2 + i * 0.16));
    livros.forEach((b, i) => {
      const lado = i % 2 ? 1 : -1, voltas = 1.05 + R() * 0.45, r0 = 118 + R() * 62, a0 = R() * 0.9 + (lado > 0 ? 0 : Math.PI), q = [{ transform: 'translate(170px,190px) scale(.15)', opacity: 0 }], n = 12;
      for (let k = 1; k <= n; k++) {
        const t = k / n, a = a0 + lado * voltas * Math.PI * 2 * t, r = r0 * Math.sin(Math.PI * Math.min(1, t * 0.72 + 0.1)), m = t * t * (3 - 2 * t), z = Math.sin(a);
        const x = 170 + Math.cos(a) * r, y = 180 - t * 120 + z * r * 0.34, X = x * (1 - m * m) + FIM[i][0] * m * m, Y = y * (1 - m * m) + FIM[i][1] * m * m;
        q.push(k === n ? { transform: pousa(i) + ' scale(1)', opacity: 1 } : { transform: `translate(${f1(X)}px,${f1(Y)}px) rotate(${f1(FIM[i][2] + (1 - t) * lado * 300)}deg) scale(${f1(0.75 + 0.35 * t + z * 0.2 * (1 - t))})`, opacity: 1 });
      }
      anima(b, q, 2100 + R() * 500, 'cubic-bezier(.25,.3,.5,1)', i * 42);
    });
    await s.esperar(3700);
  }

  /* ----------------------------------------------------------- 3, a tomada */
  // a tomada vista de lado: os pinos entram nos buracos e desaparecem lá dentro (o recorte acaba na boca deles, em x = BOCA)
  const BOCA = 238;
  const pinosFicha = () => sprite('', 80, 40, `<path d="M42 11H70M42 29H70" stroke="#7a5a34" stroke-width="6.6" stroke-linecap="round"/><path d="M42 11H70M42 29H70" stroke="#e6cd93" stroke-width="4.6" stroke-linecap="round"/><path d="M44 9.8H69M44 27.8H69" stroke="#fff8df" stroke-width="1.4" stroke-linecap="round"/>`);
  const ficha = () => sprite('', 62, 40, `<path d="M0 15.5H12V24.5H0Z" fill="#8a4256"/><path d="M9 11Q22 1 42 1V39Q22 39 9 29Z" fill="#c8506b" stroke="#6d2f45" stroke-width="1.5"/><ellipse cx="43" cy="20" rx="7" ry="19" fill="#a83c58" stroke="#6d2f45" stroke-width="1.5"/><path d="M14 11.5Q25 5 38 4.6" stroke="#ffc3cb" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 13V28M28 11.5V29M34 10.5V30" stroke="#8a3450" stroke-width="1.8" stroke-linecap="round"/>`);
  const tomada = () => sprite('', 80, 116, `<path d="M41 -34H104V150H41Z" fill="url(#ntcpar)"/><path d="M41 -34V150" stroke="#8f86b8" stroke-width="2" opacity=".8"/><path d="M58 -30V146M76 -30V146" stroke="#8f86b8" stroke-width="1.4" opacity=".22"/><path d="M30 12Q30 6 36 6H42V108H36Q30 108 30 102Z" fill="#f7ebd4" stroke="#8a786a" stroke-width="1.5"/><path d="M38 8V106" stroke="#cdb999" stroke-width="3"/>
<path d="M12 24H36V90H12Z" fill="#e3d2b3"/><path d="M12 24H36M12 90H36" stroke="#8a786a" stroke-width="1.6"/><path d="M14 82H36V89H14Z" fill="#a8957f" opacity=".55"/><path d="M15 29H35" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="12" cy="57" rx="11" ry="33" fill="#f3e6cd" stroke="#8a786a" stroke-width="1.6"/><ellipse cx="12.6" cy="57" rx="8.4" ry="26" fill="#bfab8d" stroke="#a08c74" stroke-width="1"/><ellipse cx="12" cy="48" rx="3.6" ry="5" fill="#2c2033"/><ellipse cx="12" cy="66" rx="3.6" ry="5" fill="#2c2033"/>`,
    '<linearGradient id="ntcpar"><stop offset="0" stop-color="#5a5590"/><stop offset="1" stop-color="#5a5590" stop-opacity="0"/></linearGradient>');
  const lampada = (cor, luz) => `<path d="M9 1H17V10H9Z" fill="#3e5a52" stroke="#24383a" stroke-width="1"/><path d="M13 9C21 9 23 17 21 23C19 30 15 35 13 37C11 35 7 30 5 23C3 17 5 9 13 9Z" fill="${cor}" stroke="#4a3038" stroke-width="1.1" stroke-opacity=".7"/><path d="M8.6 15Q9 12.6 11.4 12" stroke="${luz}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const CORES = [['#7e5260', '#ff9aa8'], ['#75654a', '#ffd982'], ['#4b6b70', '#a5e6dc'], ['#7b5a4a', '#ffb688']];

  async function cenaTomada(cx, s, dizer) {
    const amb = por(cx, halo('ntc-halo--luzes'), 170, 120);
    // o fio das luzes, em duas voltas, e o cabo que desce até às espirais
    const FIO = 'M326 38Q250 96 170 62Q92 28 26 74';
    const DESCE = 'M26 74C6 120 10 214 34 252';
    let mola = 'M34 252';
    for (let i = 1; i <= 132; i++) { const t = i / 132, a = t * Math.PI * 2 * 7, e = Math.min(1, t * 9, (1 - t) * 9); mola += `L${f1(34 + t * 154 + Math.sin(a) * 11 * e)} ${f1(252 + t * 10 - (1 - Math.cos(a)) * 13 * e + 8 * e * t)}`; }
    const fio = (d, w) => `<path d="${d}" fill="none" stroke-linejoin="round" stroke="#1c2a34" stroke-width="${w + 2.2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#46695f" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#9cc0a4" stroke-width="1" stroke-linecap="round" opacity=".7" transform="translate(-.6 -1)"/>`;
    const brilho = (d) => { const x = el('span', 'ntc-corrente'); x.innerHTML = `<svg viewBox="0 0 340 340" width="340" height="340" overflow="visible" aria-hidden="true" focusable="false"><path class="ntc-corrente__h" d="${d}" pathLength="100"/><path d="${d}" pathLength="100"/></svg>`; return x; };
    const prego = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#d9ad55" stroke="#8d6230" stroke-width="1.4"/><circle cx="${x - 1.4}" cy="${y - 1.6}" r="1.4" fill="#fff3cd"/>`;
    por(cx, sprite('', 340, 340, fio(FIO, 2.8) + fio(DESCE, 3.2) + prego(26, 74) + prego(326, 38)), 0, 0);
    const g1 = por(cx, brilho(FIO), 0, 0), g2 = por(cx, brilho(DESCE), 0, 0);
    const cabo = por(cx, el('span', 'ntc-cabo'), 0, 0, 340, 340); cabo.appendChild(sprite('', 340, 340, fio(mola, 3.2)));
    const g3 = brilho(mola); por(cabo, g3, 0, 0);
    por(cx, tomada(), BOCA - 12, 205);
    const recorte = por(cx, el('span', 'ntc-recorte'), 90, 200, BOCA - 90, 120), pf = por(recorte, pinosFicha(), 186 - 90, 42, 80, 40), f = por(cx, ficha(), 186, 242, 62, 40);
    const chispa = por(cx, halo('ntc-halo--faisca'), 240, 262);
    // as lâmpadas ao longo do fio, da esquerda (onde a corrente chega) para a direita
    const bez = (a, b, c, t) => a * (1 - t) * (1 - t) + 2 * b * t * (1 - t) + c * t * t, luzes = [];
    [[26, 74, 92, 28, 170, 62, [0.1, 0.32, 0.54, 0.76, 0.98]], [170, 62, 250, 96, 326, 38, [0.2, 0.42, 0.64, 0.86]]].forEach(([x0, y0, x1, y1, x2, y2, ts]) => ts.forEach((t) => {
      const i = luzes.length, [apagada, acesa] = CORES[i % 4], l = por(cx, el('span', 'ntc-luz'), bez(x0, x1, x2, t) - 13, bez(y0, y1, y2, t) - 1, 26, 40), on = el('span', 'ntc-luz__on');
      l.style.setProperty('--r', [8, -6, 4, -9, 6, -4, 9, -7, 5][i] + 'deg'); on.style.setProperty('--cor', acesa);
      on.append(halo(), sprite('', 26, 40, lampada(acesa, '#fffdf0'))); l.append(sprite('', 26, 40, lampada(apagada, '#c9b0ae')), on); luzes.push(on);
    }));
    if (reduz()) { [pf, f].forEach((x) => { x.style.transform = 'translateX(6px)'; }); cx.classList.add('is-parada', 'is-acesa'); luzes.forEach((l) => { l.style.opacity = 1; }); dizer(); return; }
    const PUXA = -58; // a ficha começa afastada e as espirais acompanham-na
    anima(cx, [{ opacity: 0 }, { opacity: 1 }], 500);
    // chega torta, endireita-se à frente dos buracos e só então entra
    const fio0 = (d) => `scaleX(${(1 + d / 154).toFixed(3)})`, passos = [[PUXA, -11, 0], [PUXA - 9, 5, 0.24], [-34, 0, 0.5], [-32, 0, 0.66], [8.5, 0, 0.93], [6, 0, 1]];
    [pf, f].forEach((x) => anima(x, passos.map(([d, g, o]) => ({ transform: `translateX(${d}px) rotate(${g}deg)`, offset: o })), 1700, 'ease-in-out'));
    anima(cabo, passos.map(([d, , o]) => ({ transform: fio0(d), offset: o })), 1700, 'ease-in-out');
    await s.esperar(1560);
    som.encaixe(); vibrar([20, 30, 12]);
    anima(chispa, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.25 }, { opacity: 0, transform: 'scale(1.5)' }], 620);
    const corre = (g, ms, atraso) => g.querySelectorAll('path').forEach((p) => anima(p, [{ strokeDashoffset: -100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], ms, 'linear', atraso));
    corre(g3, 620, 60); corre(g2, 360, 680); corre(g1, 1500, 1040);
    dizer();
    await s.esperar(1080);
    cx.classList.add('is-acesa');
    for (let i = 0; i < luzes.length; i++) {
      anima(luzes[i], [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0.55, offset: 0.55 }, { opacity: 1 }], 480);
      som.estrela(i); if (i % 3 === 0) vibrar(8);
      await s.esperar(165);
    }
    som.estrela(2, 0.1); som.estrela(7, 0.25);
    await s.esperar(1700);
  }

  /* ------------------------------------------------------------------ a cena */
  const CENAS = [cenaFechadura, cenaViagem, cenaCofre, cenaTomada];
  async function cena(palco, qual, o) {
    const s = o.sinal, raiz = el('div', 'ntc-cena ntc-cena--' + qual), quadro = el('div', 'ntc-quadro'), cx = el('div', 'ntc-caixa'), p = el('p', 'ntc-frase', o.frase || '');
    p.setAttribute('role', 'status');
    try {
      quadro.appendChild(cx); raiz.append(quadro, p); palco.appendChild(raiz);
      requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('is-on')));
      await CENAS[qual](cx, s, () => p.classList.add('is-on'));
      if (reduz()) await s.esperar(2500);
    } catch (x) { console.warn('Natal, cena ' + qual + ':', x); }
    if (!s.saiu) {
      raiz.classList.remove('is-on');
      await new Promise((ok) => setTimeout(ok, reduz() ? 60 : 620));
    }
    raiz.remove();
  }

  /* ------------------------------------------------------- os vislumbres */
  // cada cena em ponto pequeno e parada, para caber dentro de uma bola de Natal
  const VISTAS = [
    (cx) => { por(cx, arcoF(), 0, 6); por(cx, corpoF(), 0, 6); PINOS.forEach(([l], i) => por(cx, pinoF(l), PX(i) - 9, CORTE - 12)); const p = por(cx, el('span', 'ntc-fech__pontos'), 72, 247, 196, 42); PINOS.forEach(() => p.appendChild(el('i', 'is-on', '•'))); },
    (cx) => {
      const R = 122, cxx = 170, cy = 262, g = por(cx, globo(), cxx - GR, cy - GR); g.style.transform = `rotate(-14deg) scale(${(R / GR).toFixed(3)})`; g.style.transformOrigin = '50% 50%';
      for (let i = 0; i < 9; i++) { const a = (-52 + i * 7.6) * Math.PI / 180, t = por(cx, el('span', 'ntc-traco'), cxx + Math.sin(a) * 178, cy - Math.cos(a) * 178); Object.assign(t.style, { opacity: 1, width: '11px', height: '5px', transform: `rotate(${f1(-52 + i * 7.6)}deg)` }); }
      const v = por(cx, aviao(), 200, 62); v.style.transform = 'rotate(20deg) scale(1.9)';
    },
    (cx) => {
      const c = por(cx, el('span'), 46, 40, 170, 176); c.style.transform = 'scale(1.48)'; c.style.transformOrigin = '0 0'; c.appendChild(corpoCofre());
      const l = halo(); l.style.setProperty('--h', '190px'); por(c, l, 86, 84);
      [[38, 52], [61, 52], [84, 52], [107, 52], [40, 104], [63, 104], [92, 104]].forEach(([x, y], i) => por(c, livrinho(LIVROS[i]), x, y));
    },
    (cx) => {
      const h = halo(); h.style.setProperty('--h', '330px'); por(cx, h, 170, 130);
      por(cx, sprite('', 340, 340, '<path d="M-10 84Q80 142 170 104T350 84" fill="none" stroke="#1c2a34" stroke-width="7"/><path d="M-10 84Q80 142 170 104T350 84" fill="none" stroke="#6f9a86" stroke-width="4"/><path d="M20 262C40 214 74 308 100 262S140 262 156 262" fill="none" stroke="#1c2a34" stroke-width="8"/><path d="M20 262C40 214 74 308 100 262S140 262 156 262" fill="none" stroke="#6f9a86" stroke-width="5"/>'), 0, 0);
      [[52, 108], [118, 116], [186, 101], [254, 86]].forEach(([x, y], i) => { const l = por(cx, el('span', 'ntc-luz'), x - 13, y, 26, 40), on = el('span', 'ntc-luz__on'); l.style.setProperty('--r', [6, -4, 5, -7][i] + 'deg'); l.style.scale = '1.7'; on.style.setProperty('--cor', CORES[i][1]); on.append(halo(), sprite('', 26, 40, lampada(CORES[i][1], '#fffdf0'))); l.appendChild(on); });
      // a ficha já enfiada, no mesmo sítio em que a cena acaba
      const g = por(cx, el('span'), 152, 235, 114, 116); g.style.scale = '1.35'; g.style.transformOrigin = '0 0'; por(g, tomada(), 34, -37); por(g, ficha(), 0, 0);
    },
  ];
  window.Natal.vislumbre = (i) => { const cx = el('span', 'ntc-caixa'); try { VISTAS[i](cx); } catch (x) { console.warn('Natal, vislumbre ' + i + ':', x); } return cx; };

  window.Natal.cena = cena;
})();
