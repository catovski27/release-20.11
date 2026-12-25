/* ==========================================================================
   O NATAL — uma corda de cordel pendurada por cima da mesa. Ao puxá-la,
   anoitece e começa o percurso: cadeado, adivinha, fotografias, cadeado
   da data, sala, constelação e mensagem. As cenas estão nos outros ficheiros natal-*.js.

   Natal.corda({ onPuxar, onFechar, abrirJa, musica })
     onPuxar   -> a corda foi puxada (o céu muda)
     onFechar  -> fechou-se tudo (o céu volta)
     abrirJa   -> abre logo e do início (para testar: #natal no fim do endereço)
     musica    -> { entrar(nivel), nivel(0 a 1, ms), trocar(qual, nivel), acordar(), sair() }: a música de Natal do leitor do site
   Os textos guardados em base64 lêem-se com ler(). O aspeto está em css/natal*.css.
   ========================================================================== */
(function () {
  'use strict';

  const N = 'MjUxMg==';
  const T = 'eyJkaWNhc0NvZGlnbyI6IFsiSG1tLCBuw6NvIGFicml1LiBWb2x0YSBhIGZhemVyIGFzIGNvbnRhcy4iLCAiVsOqIGEgb3JkZW06IGEgcGlzdGEgMSBkw6EgbyBwcmltZWlybyBhbGdhcmlzbW8sIGEgcGlzdGEgNCBkw6EgbyDDumx0aW1vLiIsICLDiSB1bWEgZGF0YTogZGlhIGUgbcOqcy4gQSBtYWlzIGVzcGVyYWRhIGRlIGRlemVtYnJvLiJdLCAiYWRpdmluaGEiOiBbWyJPIHRldSBtdW5kbyBzw6NvIG9zIGxpdnJvcywiLCAibyBtZXUsIG8gY29tcHV0YWRvci4iLCAiSnVudGVpIG9zIGRvaXMgbnVtYSBwcmVuZGE6IiwgImFkaXZpbmhhIHF1YWwsIGFtb3IuIl0sIFsiU8OzIGFicmUgY29tIGEgdHVhIGNoYXZlLCIsICJhY29yZGEgY29tIGVuZXJnaWEsIiwgImF0cmF2ZXNzb3UgbWVpbyBtdW5kbyIsICJwJ3JhIHRlIGZhemVyIGNvbXBhbmhpYS4iXSwgWyJOYXMgbm9pdGVzIGVtIHF1ZSBlc3RvdSBsb25nZSwiLCAiZGVpdGEtbyBuYSB0dWEgYWxtb2ZhZGE6IiwgImFjZW5kZSB1bWEgbHV6IGJhaXhpbmhhIiwgImUgbMOqIGF0w6kgw6AgbWFkcnVnYWRhLiJdLCBbIk8gZWNyw6MgcGFyZWNlIHBhcGVsLCIsICJsw6otc2UgYW8gc29sLCBjYWJlIG5hIG3Do28sIiwgImxldmEgbWlsIGxpdnJvcyBsw6EgZGVudHJvLiIsICJRdWUgbm9tZSBsaGUgZMOhcywgZW50w6NvPyJdXSwgImRpY2FzQWRpdmluaGEiOiB7IjQiOiAiUGVuc2Egbm8gcXVlIG8gY2FycmVnYWRvciBjYXJyZWdhLiIsICI2IjogIsOJIHVtIGxpdnJvIHF1ZSB0YW1iw6ltIMOpIHVtIGVjcsOjLiIsICI4IjogIkNvbWXDp2EgcG9yIEsgZSBhY2FiYSBlbSBFLiJ9LCAiY2VuYXMiOiBbIlPDsyBlbnRyYXMgbmEgdHVhIGNvbnRhIHNlIHNvdWJlcmVzIGEgdHVhIGNoYXZl4oCmIiwgIkF0cmF2ZXNzb3UgbWVpbyBtdW5kbyBwJ3JhIHRlIGZhemVyIGNvbXBhbmhpYeKApiIsICJMZXZhIG1pbCBsaXZyb3MgbMOhIGRlbnRyb+KApiIsICJBY29yZGEgY29tIGVuZXJnaWHigKYiXSwgInBpc3RhIjogeyJ0aXR1bG8iOiAiUGlzdGEgZmluYWwiLCAicGVyZ3VudGEiOiAiUXVhbCBmb2kgbyBkaWEgZSBvIG3DqnMgZW0gcXVlIHRlIGZpeiBvIHBlZGlkbyBxdWUgbXVkb3UgY29tcGxldGFtZW50ZSBhcyBub3NzYXMgdmlkYXMsIMOgIGZyZW50ZSBkYSBFc2NvbGEgU2VjdW5kw6FyaWEgSm9zw6kgQWZvbnNvPyIsICJyb2RhcyI6IFsiZGlhIiwgIjI1IiwgImRlIiwgIjEyIiwgImRlemVtYnJvIiwgIsOpIE5hdGFsISJdLCAiYXJpYSI6ICJEaWEgMjUgZGUgZGV6ZW1icm8uIMOJIE5hdGFsISIsICJlcnJhZG8iOiAiRXJyYWRvLiBUZW50YSBvdXRyYSB2ZXouIiwgInF1YXNlIjogIlF1YXNlIGzDoSEiLCAiY2VydG8iOiAiQ2VydG8hIiwgImFsdCI6ICJOw7NzIGRvaXMgw6Agbm9pdGUsIGNvbSB1bSByYW1vIGRlIGZsb3JlcyIsICJyb2RhczIiOiBbImRpYSIsICIyMCIsICJkZSIsICIxMSIsICJub3ZlbWJybyIsICJvIG5vc3NvIGRpYSJdLCAiYXJpYTIiOiAiRGlhIDIwIGRlIG5vdmVtYnJvLCBvIG5vc3NvIGRpYS4iLCAiYWx0RXNjb2xhIjogIkEgRXNjb2xhIFNlY3VuZMOhcmlhIEpvc8OpIEFmb25zbyIsICJleGVtcGxvIjogIk8gY8OzZGlnbyBkbyBOYXRhbCJ9LCAicGFyZWRlIjogWyJTYWJlcyBvbmRlIGNvbG9jYXIgbyBjw7NkaWdvPyIsICJRdWFuZG8gYWJyaXJlcyBvIGNhZGVhZG8sIGUgYWJyaXJlcyBhIHByZW5kYSwgY2xpY2EgbmEgcGludHVyYS4iXSwgInBsYWNhIjogWyJBIG5vc3NhIG5vaXRlLCAyMDI2IiwgIkx1eiBlIG3DunNpY2Egc29icmUgdGVsYSJdLCAibGV0cmFzIjogeyJjdXJ0YSI6ICJGYWx0YW0gbGV0cmFzLiIsICJlcnJhZG8iOiAiRXJyYWRvLiBUZW50YSBvdXRyYSB2ZXouIiwgInF1YXNlIjogIlF1YXNlIGzDoSEifX0=';
  const R = 'a2luZGxl';
  const P = 'MjAsMTEsMjAyMg==';
  const { reduz, el, botao, focar, f1, ler, filtro, som, sinal: novoSinal } = window.Natal.pecas;

  // as seis estrelas que ela acende na constelação: frases do livro
  const MEMORIAS = [
    { foto: '2025-04-18_19-06-14', frase: 'Encontrei-me no teu olhar.' },
    { foto: '2025-04-18_19-08-22', frase: 'Tudo é simples, tudo é belo. Para quê complicar?' },
    { foto: 'selfie_us5', frase: 'Sou tão sortudo por te ter.' },
    { foto: 'us_kitchen', frase: 'Os nossos dois chefs.' },
    { foto: '2026-08-06_10-31-06', frase: 'Foto para o Insta?' },
    { foto: 'namoro', frase: 'Eu não escolhi amar, eu decidi entregar-me.' },
  ];

  const NOS = { src: 'assets/photos/natal-nos.jpg', w: 719, h: 1600, foco: [52, 45] }; // a que está por trás do vidro gelado
  const FOTO = (window.PHOTOS || {}).namoro || { src: 'assets/photos/namoro.jpg' }; // a da pista final

  const ESCOLA = 'assets/photos/natal-escola.jpg';

  const LIMIAR = 70; // px de arrasto a partir dos quais a corda dispara
  const RESPOSTAS = {
    certo: ['Acertaste,', 'meu amor'],
    nota: 'Eu sabia que chegavas lá.',
  };

  // o passo onde ela ficou: sai a meio para abrir a bolsa e o browser pode recarregar a página
  let passo = null; // só vive enquanto a página está aberta: ao recarregar, começa tudo de novo
  const guardar = (p) => { passo = p; };
  const guardado = () => passo;
  const esquecer = () => { passo = null; };

  /* ------------------------------------------------------------ o desenho */
  // cordel de embrulho: creme com uma volta vermelha
  function cordel(x, y0, y1) {
    let voltas = '';
    for (let y = y0; y < y1 - 4; y += 10) voltas += `M${x - 2.6} ${f1(y + 7)}L${x + 2.6} ${f1(y + 1.5)}`;
    return `<path d="M${x} ${y0}V${y1}" stroke="#7d4a4c" stroke-width="7.2" stroke-linecap="round"/>` +
      `<path d="M${x} ${y0}V${y1}" stroke="#f7ead6" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="${voltas}" stroke="#c23b5a" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M${x + 1.9} ${y0}V${y1}" stroke="#5a3150" stroke-width="1.3" opacity=".28"/>`;
  }
  // um ramo de pinheiro: haste e agulhas aos pares, mais curtas na ponta
  function ramo(x, y, ang, comp) {
    const a = ang * Math.PI / 180, n = Math.round(comp / 3.6), fundo = [], luz = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, px = x + Math.cos(a) * comp * t, py = y + Math.sin(a) * comp * t + 5 * t * t;
      const c = comp * (0.36 - 0.2 * t) * (i % 2 ? 1 : 0.86);
      [-1, 1].forEach((l) => {
        const b = a + l * (0.95 - 0.35 * t);
        (l < 0 ? luz : fundo).push(`M${f1(px)} ${f1(py)}L${f1(px + Math.cos(b) * c)} ${f1(py + Math.sin(b) * c)}`);
      });
    }
    const fx = f1(x + Math.cos(a) * comp), fy = f1(y + Math.sin(a) * comp + 5);
    return `<path d="M${x} ${y}Q${f1(x + Math.cos(a) * comp * .5)} ${f1(y + Math.sin(a) * comp * .5)} ${fx} ${fy}" stroke="#6b4a45" stroke-width="2"/>` +
      `<path d="${fundo.join('')}" stroke="#2f5c50" stroke-width="2.3"/><path d="${luz.join('')}" stroke="#5f9470" stroke-width="2.1"/>`;
  }
  const baga = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b52f4e" stroke="#7a1f3a" stroke-width="1"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .28}" fill="#ffe3dc"/>`;

  // a corda: tudo em px, com sobra acima do ecrã para poder descer ao puxar
  function svgCorda(H, k, txt) {
    const W = 112, x = W / 2, tw = 82 * k, th = 40 * k, ty = H - th, tx = x - tw / 2, fim = H + 13 * k, ny = ty - 17 * k;
    return `<svg width="${W}" height="${f1(H + 40)}" viewBox="0 0 ${W} ${f1(H + 40)}" overflow="visible" aria-hidden="true" focusable="false">
<defs>${filtro('nt-aq', -20, -190, W + 40, H + 250)}
<linearGradient id="nt-papel" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#eee1ca"/></linearGradient></defs>
<g filter="url(#nt-aq)" fill="none" stroke-linecap="round" stroke-linejoin="round">
${cordel(x, -180, fim)}
<path d="M${x - 1} ${f1(fim)}l-6 ${f1(17 * k)}M${x} ${f1(fim)}l-2 ${f1(20 * k)}M${x + 1} ${f1(fim)}l3 ${f1(19 * k)}M${x + 1} ${f1(fim)}l7 ${f1(15 * k)}" stroke="#f7ead6" stroke-width="2.6"/>
<path d="M${x - 1} ${f1(fim)}l-4 ${f1(19 * k)}M${x + 1} ${f1(fim)}l5 ${f1(18 * k)}" stroke="#c23b5a" stroke-width="2"/>
<ellipse cx="${x}" cy="${f1(fim)}" rx="5.4" ry="4.4" fill="#f7ead6" stroke="#7d4a4c" stroke-width="1.2"/>
${ramo(x, ny, 158, 38 * k)}${ramo(x, ny, 22, 38 * k)}${ramo(x, ny, 200, 25 * k)}${ramo(x, ny, -20, 25 * k)}
${baga(x - 5 * k, ny + 1, 4.6 * k)}${baga(x + 5 * k, ny + 2.5, 4.2 * k)}${baga(x + .5, ny - 5 * k, 4 * k)}
</g>
<g transform="rotate(-4 ${x} ${f1(ty)})">
<rect x="${f1(tx + 2)}" y="${f1(ty + 4)}" width="${f1(tw)}" height="${f1(th)}" rx="3" fill="#2a2348" opacity=".26"/>
<g filter="url(#nt-aq)"><rect x="${f1(tx)}" y="${f1(ty)}" width="${f1(tw)}" height="${f1(th)}" rx="3" fill="url(#nt-papel)"/>
<path d="M${f1(tx + tw)} ${f1(ty + th - 9 * k)}v${f1(9 * k)}h${f1(-9 * k)}z" fill="#d9c8ab"/></g>
<g transform="rotate(-3 ${x} ${f1(ty)})"><rect x="${f1(x - 16 * k)}" y="${f1(ty - 6 * k)}" width="${f1(32 * k)}" height="${f1(12 * k)}" fill="#f4a4b8" opacity=".9"/>
<path d="${[0, 1, 2, 3].map((i) => `M${f1(x - 12 * k + i * 8 * k)} ${f1(ty - 6 * k)}v${f1(12 * k)}`).join('')}" stroke="#fbd3dc" stroke-width="${f1(3 * k)}" opacity=".75"/></g>
<text class="nt-corda__txt" x="${x}" y="${f1(ty + th * .74)}" text-anchor="middle" font-size="${f1((txt.length > 5 ? 20 : 27) * k)}">${txt}</text>
</g></svg>`;
  }

  // o cordel que segura o cartão, com o ramo pousado na borda de cima
  function svgPendura() {
    return `<svg class="nt-pendura" viewBox="0 0 220 60" width="220" height="60" overflow="visible" aria-hidden="true" focusable="false">
<defs>${filtro('nt-aq2', -20, -420, 260, 510)}</defs>
<g filter="url(#nt-aq2)" fill="none" stroke-linecap="round" stroke-linejoin="round">
${cordel(110, -400, 34)}
${ramo(110, 34, 172, 88)}${ramo(110, 34, 8, 88)}${ramo(110, 34, 199, 58)}${ramo(110, 34, -19, 58)}
<path d="M108 34C92 14 74 24 84 34C90 40 102 38 110 34C128 14 146 24 136 34C130 40 118 38 110 34M108 35L94 58M112 35L127 57" stroke="#7d4a4c" stroke-width="6"/>
<path d="M108 34C92 14 74 24 84 34C90 40 102 38 110 34C128 14 146 24 136 34C130 40 118 38 110 34M108 35L94 58M112 35L127 57" stroke="#f7ead6" stroke-width="4.2"/>
<path d="M108 34C92 14 74 24 84 34C90 40 102 38 110 34C128 14 146 24 136 34C130 40 118 38 110 34M108 35L94 58M112 35L127 57" stroke="#c23b5a" stroke-width="3.6" stroke-dasharray="2.5 7"/>
${baga(103, 38, 5.6)}${baga(117, 38, 5.2)}${baga(110, 31, 5.4)}
</g></svg>`;
  }

  /* ------------------------------------------------------------- a corda */
  function corda(cfg) {
    cfg = cfg || {};
    if (document.querySelector('.nt-corda')) return;
    const b = botao('nt-corda');
    b.setAttribute('aria-label', 'Corda de Natal: puxa-a');
    b.setAttribute('aria-haspopup', 'dialog');
    const balanco = el('span', 'nt-corda__balanco'), fio = el('span', 'nt-corda__fio');
    balanco.appendChild(fio); b.appendChild(balanco);

    const mesa = document.querySelector('.mesa-palco');
    let etiqueta = 'Natal', puxada = false;
    function desenhar() {
      const w = window.innerWidth, h = window.innerHeight, retrato = w / h < 0.85; // o mesmo corte da mesa
      let H = Math.round(h * (retrato ? 0.28 : 0.3));
      const j = document.querySelector('.mesa-jarra'), t = mesa ? new DOMMatrix(getComputedStyle(mesa).transform) : { a: 1, e: 0, f: 0 };
      if (retrato && mesa && j) H = Math.min(H, j.offsetTop * t.a + t.f - 44); // nunca chega às flores (tablet ao alto)
      H = Math.max(104, H);
      const x = w * (retrato ? 0.24 : 0.42);
      if (mesa) { if (b.parentNode !== mesa) mesa.appendChild(b); b.style.left = f1((x - t.e) / t.a) + 'px'; b.style.top = f1(-t.f / t.a) + 'px'; b.style.scale = String(1 / t.a); } else b.style.left = x + 'px';
      b.style.height = (H + 34) + 'px';
      fio.innerHTML = svgCorda(H, Math.min(1.12, Math.max(0.74, H / 205)), etiqueta);
    }
    desenhar();
    window.addEventListener('resize', desenhar);
    // presa à mesa como o computador e o livro: aproxima-se com ela, e o véu e o livro passam-lhe à frente
    if (mesa) new MutationObserver(desenhar).observe(mesa, { attributes: true, attributeFilter: ['style'], childList: true }); else document.body.appendChild(b);

    // oito segundos na mesa sem ninguém lhe tocar: a etiqueta pede ajuda
    let quieta = 0;
    const espera = setInterval(() => {
      if (puxada) { clearInterval(espera); return; }
      if (document.hidden || !document.body.classList.contains('is-mesa') || document.querySelector('.mesa:is(.is-acordar, .is-agarrar, .is-zoom)')) return;
      if (++quieta < 8) return;
      clearInterval(espera);
      etiqueta = 'Puxa-me'; b.classList.add('is-chama'); desenhar();
    }, 1000);

    const desce = (y) => `translateY(${f1(y)}px)`;
    // estica com resistência: segue o dedo ao princípio e depois custa mais
    const estica = (d) => 96 * (1 - Math.exp(-Math.max(0, d) / 96));
    let y0 = 0, x0 = 0, d = 0, puxando = false, arrastou = false, ocupada = false, anim = null;

    function voltar(de, forte) {
      fio.style.transform = '';
      if (reduz() || !fio.animate) return;
      const r = forte ? 0.34 : 0.22;
      anim = fio.animate([
        { transform: desce(de) }, { transform: desce(-de * r), offset: 0.3 }, { transform: desce(de * r * .5), offset: 0.55 },
        { transform: desce(-de * r * .2), offset: 0.78 }, { transform: desce(0) },
      ], { duration: forte ? 900 : 620, easing: 'ease-out' });
    }
    // a música começa no próprio toque, sem esperar pelo cartão; o começo é Natal, o céu e a mensagem são em silêncio
    let aTocar = false;
    function musicar() {
      if (aTocar) return; aTocar = true;
      som.corda();
      if (cfg.musica) cfg.musica.entrar({ C: 0.9, D: 0.35, E: 0 }[guardado()] ?? 1, /[CD]/.test(guardado()) ? 'reverie' : 'natal');
    }
    function disparar(de) {
      if (ocupada) return;
      ocupada = true; puxada = true; musicar();
      if (etiqueta !== 'Natal') { etiqueta = 'Natal'; b.classList.remove('is-chama'); desenhar(); }
      voltar(de, true);
      b.classList.add('is-fora'); // sobe, e é o cartão que desce no cordel
      if (typeof cfg.onPuxar === 'function') cfg.onPuxar();
      setTimeout(() => percurso({
        musica: cfg.musica,
        fechar: () => { ocupada = false; aTocar = false; b.classList.remove('is-fora'); focar(b); if (typeof cfg.onFechar === 'function') cfg.onFechar(); },
      }), reduz() ? 0 : 420);
    }
    function sozinha() { // toque, clique, Enter ou Espaço
      if (ocupada || aTocar) return;
      musicar();
      if (reduz() || !fio.animate) { disparar(0); return; }
      const a = fio.animate([{ transform: desce(0) }, { transform: desce(52) }], { duration: 260, easing: 'cubic-bezier(.3,0,.3,1)', fill: 'forwards' });
      const fim = () => { a.cancel(); disparar(52); };
      a.finished.then(fim, () => {});
    }

    b.addEventListener('pointerdown', (e) => {
      arrastou = false;
      if (ocupada || !e.isPrimary || e.button > 0) return;
      puxando = true; y0 = e.clientY; x0 = e.clientX; d = 0;
      if (anim) { anim.cancel(); anim = null; }
      try { b.setPointerCapture(e.pointerId); } catch (x) { /* */ }
      b.classList.add('is-puxar');
    });
    b.addEventListener('pointermove', (e) => {
      if (!puxando || !e.isPrimary) return;
      d = e.clientY - y0;
      if (Math.hypot(d, e.clientX - x0) > 10) arrastou = true;
      b.classList.toggle('is-pronta', d >= LIMIAR);
      fio.style.transform = desce(estica(d));
    });
    const largar = (cancelado) => (e) => {
      if (!puxando || !e.isPrimary) return;
      puxando = false;
      b.classList.remove('is-puxar', 'is-pronta');
      const de = estica(d);
      if (!cancelado && d >= LIMIAR) disparar(de); else voltar(de, false);
    };
    b.addEventListener('pointerup', largar(false));
    b.addEventListener('pointercancel', largar(true));
    b.addEventListener('click', (e) => {
      if (arrastou && e.detail !== 0) { arrastou = false; return; } // o clique que vem atrás de um arrasto
      arrastou = false;
      sozinha();
    });

    if (cfg.abrirJa) esquecer();
    if (cfg.abrirJa) setTimeout(sozinha, 900);
    return b;
  }

  /* ----------------------------------------------------------- o percurso */
  function percurso(cfg) {
    const root = el('section', 'nt-fundo');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Surpresa de Natal');
    const rolo = el('div', 'nt-rolo'), pend = el('div', 'nt-pend'), papel = el('div', 'nt-cartao'), corpo = el('div', 'nt-corpo');
    papel.tabIndex = -1;
    // não há botões para sair: é o laço do cordel que se puxa e, na mensagem, o coração pousado ao lado do leitor
    const laco = botao('nt-laco');
    laco.setAttribute('aria-label', 'voltar à mesa');
    papel.append(corpo);
    pend.innerHTML = svgPendura(); pend.append(laco, papel);
    // o sítio do cadeado, o palco das cenas (por cima de tudo) e as estrelas que as pistas acendem
    const sitio = el('div', 'nt-sitio'), palco = el('div', 'nt-palco'), astros = el('div', 'nt-astros');
    astros.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) astros.appendChild(el('i', 'nt-astro'));
    pend.appendChild(sitio); rolo.appendChild(pend);
    root.append(astros, rolo, palco); document.body.appendChild(root);
    const sinal = novoSinal();
    let emCena = false;
    const M0 = () => {}, musica = cfg.musica || { entrar: M0, nivel: M0, acordar: M0, sair: M0, trocar: M0 }, calar = { parar() { musica.nivel(0, 700); } };
    root.addEventListener('pointerdown', () => musica.acordar()); root.addEventListener('keydown', () => musica.acordar());
    palco.addEventListener('click', (e) => { if (emCena && !e.target.closest('button, a')) sinal.saltar(); });

    let saiu = false, fim = null;
    // o botão de voltar atrás do telemóvel leva à mesa, e não para fora do site
    const atras = () => sair(true);
    try { history.pushState({ natal: 1 }, ''); window.addEventListener('popstate', atras); } catch (x) { /* */ }
    // o ecrã não se apaga a meio de uma cena
    let acesa = null;
    const acordado = () => { if (!saiu && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then((t) => { if (saiu) t.release(); else acesa = t; }).catch(() => {}); };
    document.addEventListener('visibilitychange', acordado); acordado();
    const ceuParado = (sim) => { if (window.Ceu) window.Ceu.pausar(sim); };

    const textos = JSON.parse(ler(T));
    const linhas = (p, ls) => { ls.forEach((l) => p.appendChild(el('span', '', l))); return p; };

    // uma cena ocupa o ecrã; o que está pendurado sobe e espera
    async function cena(nome, fn) {
      root.classList.add('is-cena', 'is-' + nome);
      await sinal.esperar(reduz() ? 0 : 450);
      const ini = performance.now();
      try { await fn(); } catch (x) { console.warn('Natal, ' + nome + ':', x); }
      if (sinal.saiu) return;
      palco.replaceChildren();
      root.classList.remove('is-cena', 'is-' + nome);
      return performance.now() - ini;
    }
    // o cordel sobe, traz outra coisa e volta a descer
    async function trocar(fn) {
      if (!reduz() && pend.animate) {
        const sobe = pend.animate([{ transform: 'none' }, { transform: 'translateY(14px)', offset: 0.25 }, { transform: 'translateY(-110%)' }], { duration: 620, easing: 'cubic-bezier(.5, 0, .8, .5)', fill: 'forwards' });
        await sobe.finished.catch(() => {});
        if (saiu) return;
        fn(); sobe.cancel(); descer(); return;
      }
      fn();
    }
    function descer() {
      if (reduz() || !pend.animate) return;
      pend.animate([
        { transform: 'translateY(-110%)', easing: 'cubic-bezier(.4, 0, .5, 1)' }, { transform: 'translateY(16px) rotate(.9deg)', offset: 0.48, easing: 'ease-in-out' },
        { transform: 'translateY(-6px) rotate(-.7deg)', offset: 0.66, easing: 'ease-in-out' }, { transform: 'translateY(2px) rotate(.3deg)', offset: 0.83 }, { transform: 'none' },
      ], { duration: 1500 });
    }
    const acender = (i, sim) => astros.children[i].classList.toggle('is-acesa', sim !== false);
    const todas = () => { for (let i = 0; i < 4; i++) acender(i); };

    /* passo A: o cadeado das quatro pistas */
    function passoA() {
      pend.classList.add('is-cadeado');
      window.Natal.cadeado(sitio, {
        codigo: ler(N), dicas: textos.dicasCodigo, sinal,
        onCerta: async (i) => {
          musica.nivel(0.3, 700); await cena('pista', async () => { emCena = true; await window.Natal.cena(palco, i, { sinal, frase: textos.cenas[i] }); emCena = false; });
          musica.nivel(1, 1600); acender(i);
        },
        onPartir: () => { musica.nivel(0, 60); for (let i = 0; i < 4; i++) setTimeout(() => acender(i, false), 500 + i * 260); },
        onRecomecar: () => { musica.nivel(1, 1800); descer(); },
      }).then(() => { guardar('B'); trocar(() => { pend.classList.remove('is-cadeado'); sitio.replaceChildren(); passoB(); }); });
    }

    /* passo B: a adivinha, letra a letra, com as quatro pistas à volta */
    function passoB() {
      window.Natal.acertoPreparar(RESPOSTAS.certo); window.Natal.mosaicoPreparar(FOTO); new Image().src = ESCOLA; new Image().src = NOS.src;
      todas(); root.classList.add('is-adivinha'); corpo.classList.add('nt-corpo--letras');
      const poema = el('div', 'ntw-poema'), coluna = el('div', 'ntw-coluna'), dica = el('p', 'ntw-dica'), legenda = el('p', 'ntw-legenda'), bolas = window.Natal.bolas(textos.cenas); let n = 0;
      textos.adivinha.forEach((e) => poema.appendChild(linhas(el('p', 'nt-verso'), e))); poema.querySelectorAll('span').forEach((v) => v.style.setProperty('--i', n++));
      dica.setAttribute('role', 'status'); [['letra certa'], ['noutro sítio']].forEach(([t]) => { const x = el('span'); x.append(el('i'), t); legenda.appendChild(x); });
      corpo.replaceChildren(el('h2', 'nt-tit', 'A adivinha final! O\u00a0que\u00a0será\u00a0a\u00a0prenda?'), poema, coluna); pend.appendChild(bolas);
      const jogo = window.Natal.palavra({
        certa: ler(R), sinal, fundo: root, coluna,
        dizer: (q, erradas) => { dica.textContent = q ? (q !== 'curta' && textos.dicasAdivinha[erradas]) || textos.letras[q] : ''; },
        onCerta: (casas) => { guardar('C'); acertou(casas, () => { jogo.fechar(); bolas.remove(); root.classList.remove('is-adivinha'); corpo.classList.remove('nt-corpo--letras'); corpo.replaceChildren(); }); },
      });
      coluna.querySelector('.ntw-grelha').after(dica, legenda);
      rolo.scrollTop = 0; focar(papel);
    }

    /* acertou: a luz sai das palavras, e as fotografias juntam-se até serem uma */
    function acertou(casas, arrumar) {
      som.acordar(); musica.trocar('reverie', 0.9);
      const palavras = [...corpo.querySelectorAll('.nt-verso span'), ...casas];
      root.classList.add('is-acerto'); ceuParado(true); // só uma luz de cada vez
      cena('fotos', async () => {
        await window.Natal.acerto(palco, { sinal, palavras, frase: RESPOSTAS.certo, nota: RESPOSTAS.nota });
        if (saiu) return; arrumar();
        await window.Natal.vidro(palco, { sinal, foto: NOS, alt: 'Nós os dois, abraçados' }); if (saiu) return;
        await window.Natal.mosaico(palco, { sinal, foto: FOTO, alt: textos.pista.alt, rodas: textos.pista.rodas, aria: textos.pista.aria });
      }).then(() => { ceuParado(false); if (saiu) return; root.classList.remove('is-acerto'); passoC(); descer(); });
    }

    /* passo C: a pista final. As duas fotografias, a pergunta e um cadeado para rodar até à data */
    function passoC() {
      guardar('C'); todas();
      // o código anterior e o que ele quer dizer, para se perceber como se lê o próximo
      const chave = () => {
        const [d, dd, de, mm, mes] = textos.pista.rodas, c = el('div', 'ntq-chave'), par = (n, t) => { const p = el('span', 'ntq-chave__par'), r = el('span', 'ntq-chave__rodas'); [...n].forEach((x) => r.appendChild(el('b', '', x))); p.append(r, el('span', '', t)); return p; };
        c.append(el('p', '', textos.pista.exemplo), par(dd, `${d} ${dd}`), par(mm, `${de} ${mes}`)); return c;
      };
      const foto = (c, src, alt) => { const f = el('figure', 'ntq-foto ntq-foto--' + c), i = el('img'); i.src = src; i.alt = alt; f.appendChild(i); return f; };
      const par = () => [foto('nos', FOTO.src, textos.pista.alt), foto('escola', ESCOLA, textos.pista.altEscola)];
      const q = el('div', 'ntq'), folha = el('div', 'ntq-papel'), fotos = el('div', 'ntq-fotos'), cad = el('div', 'ntq-cad'), [dia, mes] = ler(P).split(',');
      fotos.append(...par()); folha.append(fotos, el('h2', 'nt-tit', textos.pista.titulo), el('p', 'nt-verso', textos.pista.pergunta), chave()); q.append(folha, cad);
      pend.classList.add('is-cadeado', 'is-pedido'); sitio.replaceChildren(q); rolo.scrollTop = 0;
      window.Natal.cadeado(cad, {
        codigo: dia + mes, livre: true, tons: ['#f7cdbb', '#d98d8c', '#94485e'], sinal, certo: textos.pista.certo,
        avaliar: (v) => (v.slice(0, 2) === dia || v.slice(2) === mes ? textos.pista.quase : textos.pista.errado),
      }).then(() => cena('fotos', () => window.Natal.mosaicoDia(palco, { sinal, fotos: par().reverse(), rodas: textos.pista.rodas2, aria: textos.pista.aria2 }))).then(() => {
        if (saiu) return; pend.classList.remove('is-cadeado', 'is-pedido'); sitio.replaceChildren(); guardar('D'); passoD();
      });
    }

    /* passo D: a sala com a pintura e, lá dentro, a constelação */
    async function passoD() {
      document.body.classList.add('nt-so-ceu'); musica.nivel(0.35, 1200);
      await cena('ceu', () => window.Natal.sala(palco, {
        sinal, parede: textos.parede, placa: textos.placa,
        dentro: (tela, entrada, noToque) => window.Natal.constelacao(tela, { sinal, memorias: MEMORIAS, fim: ['Duas metades diferentes', 'fazem um inteiro.'], musica: calar, entrar: entrada, noToque }),
      }));
      if (saiu) return;
      passoE(); descer();
    }

    /* passo E: a avaliação. Publicada, chega o coração, que é a saída */
    function passoE() {
      guardar('E');
      root.classList.add('is-mensagem');
      papel.classList.add('is-folha');
      corpo.classList.remove('nt-corpo--pista');
      rolo.scrollTop = 0;
      // o ecrã de papel pisca, como quando muda de página, e apaga-se
      const apagar = () => { papel.classList.add('is-apagar'); sair(); };
      window.Natal.avaliacao(corpo, { sinal, onPublicar: () => { root.classList.add('is-publicada'); if (!saiu && !fim) fim = window.Natal.coracao({ raiz: root, sitio: pend, sinal, atraso: 1500, onSair: apagar }); } });
      corpo.tabIndex = -1; focar(corpo); // é o ecrã que desliza, também com as setas
    }

    function sair(voltou) {
      if (saiu) return;
      saiu = true; sinal.sair(); ceuParado(false);
      window.removeEventListener('popstate', atras); if (voltou !== true && history.state && history.state.natal) history.back();
      document.removeEventListener('visibilitychange', acordado); if (acesa) acesa.release().catch(() => {});
      document.body.classList.remove('nt-so-ceu');
      document.removeEventListener('keydown', teclas, true);
      root.classList.remove('is-on'); musica.sair();
      cfg.fechar();
      setTimeout(() => { if (fim) fim.fechar(); root.remove(); }, reduz() ? 0 : 600);
    }
    function teclas(e) {
      if (e.key === 'Escape') { e.preventDefault(); sair(); return; }
      if (e.key !== 'Tab') return;
      const f = [...root.querySelectorAll('button, input, textarea, a[href], [tabindex="0"]')].filter((x) => x.offsetParent && !x.disabled && getComputedStyle(x).visibility !== 'hidden'), i = f.indexOf(document.activeElement);
      const j = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
      if (root.classList.contains('is-fotos') || root.classList.contains('is-ceu') || !f.length) return; // deixa chegar ao leitor da música
      e.preventDefault(); f[j].focus();
    }
    document.addEventListener('keydown', teclas, true);
    laco.addEventListener('click', () => { som.puxao(); sair(); });

    ({ B: passoB, C: passoC, D: passoD, E: passoE }[guardado()] || passoA)(); // abre onde ela ficou
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-on')));
  }

  window.Natal.corda = corda;
})();
