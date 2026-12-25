/* ==========================================================================
   O NATAL, o vidro: a neve gelou uma janela e há uma fotografia por trás.
   Limpa-se com o dedo ou com o rato; a meio, o resto do gelo derrete sozinho.

   Natal.vidro(palco, { sinal, foto: { src, w, h, foco: [x%, y%] }, alt }) -> Promise
   A promessa cumpre-se depois de a fotografia ficar à vista. O aspeto está em css/natal/vidro.css.
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, focar, som, vibrar } = window.Natal.pecas;
  const LIMPO = 0.5;   // parte do vidro que chega para o resto derreter
  const FICA = 4200;   // o tempo da fotografia, já limpa
  const RODA = -2.4;   // a inclinação do papel, em graus

  /* --------------------------------------------------------------- o gelo */
  function pintarGelo(cv, w, h) {
    const k = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d');
    cv.width = Math.round(w * k); cv.height = Math.round(h * k); c.scale(k, k);
    const g = c.createLinearGradient(0, 0, w * 0.5, h);
    g.addColorStop(0, 'rgba(226,240,250,.97)'); g.addColorStop(0.45, 'rgba(176,205,230,.93)'); g.addColorStop(1, 'rgba(214,231,246,.97)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // manchas de frio, mais claras nas bordas
    for (let i = 0; i < 46; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 24 + Math.random() * w * 0.3, m = c.createRadialGradient(x, y, 0, x, y, r);
      m.addColorStop(0, i % 3 ? 'rgba(255,255,255,.16)' : 'rgba(112,152,200,.2)'); m.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = m; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // fetos de gelo: cada haste curva um pouco e larga ramos dos dois lados
    c.lineCap = 'round';
    const feto = (x, y, a, comp, esp, nivel) => {
      const passos = Math.max(5, Math.round(comp / 6)), volta = (Math.random() - 0.5) * 0.09;
      for (let i = 0; i < passos; i++) {
        const t = i / passos, nx = x + Math.cos(a) * comp / passos, ny = y + Math.sin(a) * comp / passos;
        c.strokeStyle = `rgba(255,255,255,${0.86 - t * 0.35 - nivel * 0.14})`; c.lineWidth = Math.max(0.5, esp * (1 - t * 0.75));
        c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
        x = nx; y = ny; a += volta;
        if (nivel < 2 && i > 0) {
          const r = comp * (nivel ? 0.3 : 0.36) * (1 - t) * (0.75 + Math.random() * 0.4);
          if (r > 3) { feto(x, y, a + 0.95, r, esp * 0.55, nivel + 1); feto(x, y, a - 0.95, r, esp * 0.55, nivel + 1); }
        }
      }
    };
    const m = Math.min(w, h);
    [[0, h, -0.95], [w, h, -2.2], [0, 0, 0.9], [w, 0, 2.3], [0, h * 0.55, -0.25], [w, h * 0.45, 2.95], [w * 0.5, h, -1.5], [w * 0.4, 0, 1.4]]
      .forEach(([x, y, a], i) => feto(x, y, a + (Math.random() - 0.5) * 0.3, m * (i < 4 ? 0.95 : 0.6) * (0.85 + Math.random() * 0.3), 2.3, 0));
    // cristais soltos
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 2 + Math.random() * 6, a0 = Math.random();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.9; c.beginPath();
      for (let j = 0; j < 6; j++) { const a = a0 + j * Math.PI / 3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      c.stroke();
    }
    return c;
  }

  window.Natal.vidro = async function (palco, o) {
    const { sinal, foto } = o, calmo = reduz(), raiz = el('div', 'ntg'), papel = el('figure', 'ntg-papel'), jan = el('div', 'ntg-janela'), img = el('img'), cv = el('canvas', 'ntg-gelo'), dedo = el('span', 'ntg-dedo'), baixo = el('div', 'ntg-baixo');
    const convite = el('p', 'ntg-convite', 'Está frio lá fora. Limpa o vidro com o ' + (window.matchMedia('(pointer: fine)').matches ? 'rato.' : 'dedo.')), limpar = botao('ntg-limpar', 'limpar o vidro');
    img.alt = ''; img.draggable = false; img.src = foto.src; img.style.objectPosition = img.style.transformOrigin = foto.foco[0] + '% ' + foto.foco[1] + '%';
    cv.setAttribute('aria-hidden', 'true'); papel.style.setProperty('--r', RODA + 'deg');
    jan.append(img, cv, dedo); papel.append(jan); baixo.append(convite, limpar); raiz.append(papel, baixo); palco.appendChild(raiz);
    // a fotografia tem de lá estar antes de o gelo se poder limpar; se não vier, segue-se em frente
    const veio = await Promise.race([(img.decode ? img.decode() : Promise.resolve()).then(() => true, () => false), new Promise((ok) => setTimeout(() => ok(false), 8000))]);
    if (sinal.saiu || !veio) { raiz.remove(); return; }

    const CX = 14, CY = 20; let W = 0, H = 0, R = 0, c2 = null, celas, feitas = 0, derretido = false, ant = null, aLimpar = false, toque = Date.now(), ultSopro = 0, fim;
    const limpo = new Promise((ok) => { fim = ok; });
    function medir() {
      const w = raiz.clientWidth, h = raiz.clientHeight; if (!w || !h) return;
      const deitado = w > h && h < 520, ph = h - (deitado ? 70 : Math.max(190, h * 0.25)), pw = Math.min(w - 56, 560); let nh = Math.min(ph, 700), nw = nh * 0.7; if (nw > pw) { nw = pw; nh = nw / 0.7; }
      nw = Math.round(nw); nh = Math.round(nh); if (nw === W && nh === H) return;
      W = nw; H = nh; R = Math.max(26, W * 0.13); jan.style.width = W + 'px'; jan.style.height = H + 'px';
      if (!derretido) { celas = new Uint8Array(CX * CY); feitas = 0; c2 = pintarGelo(cv, W, H); }
    }
    medir(); window.addEventListener('resize', medir);

    const pincel = (x, y) => {
      const g = c2.createRadialGradient(x, y, R * 0.25, x, y, R);
      g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c2.globalCompositeOperation = 'destination-out'; c2.fillStyle = g; c2.fillRect(x - R, y - R, R * 2, R * 2);
      const r = R * 0.8;
      for (let i = 0; i < CX * CY; i++) if (!celas[i] && ((i % CX + 0.5) * W / CX - x) ** 2 + ((Math.floor(i / CX) + 0.5) * H / CY - y) ** 2 < r * r) { celas[i] = 1; feitas++; }
    };
    const onde = (e) => { // o papel está inclinado: o ponto passa para as coordenadas dele
      const b = cv.getBoundingClientRect(), a = -RODA * Math.PI / 180, x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
      return [x * Math.cos(a) - y * Math.sin(a) + W / 2, x * Math.sin(a) + y * Math.cos(a) + H / 2];
    };
    function derreter() {
      if (derretido) return; derretido = true;
      dedo.remove(); cv.classList.add('is-derretido'); raiz.classList.add('is-limpo'); img.alt = o.alt || ''; som.acordar(); [2, 4, 6, 8].forEach((n, i) => som.estrela(n, i * 0.12)); vibrar(18);
      fim();
    }
    function passar(e) {
      const p = onde(e), de = ant || p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - de[0], p[1] - de[1]) / (R * 0.3)));
      for (let i = 1; i <= n; i++) pincel(de[0] + (p[0] - de[0]) * i / n, de[1] + (p[1] - de[1]) * i / n);
      ant = p; toque = Date.now(); dedo.classList.remove('is-on');
      if (toque - ultSopro > 260) { ultSopro = toque; som.sopro(0.3); }
      if (feitas / celas.length >= LIMPO) derreter();
    }
    raiz.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0 || e.target.closest('button')) return;
      if (derretido) { sinal.saltar(); return; }
      aLimpar = true; ant = null; try { raiz.setPointerCapture(e.pointerId); } catch (x) { /* */ } passar(e);
    });
    raiz.addEventListener('pointermove', (e) => { if (aLimpar && e.isPrimary && !derretido) passar(e); });
    ['pointerup', 'pointercancel'].forEach((ev) => raiz.addEventListener(ev, () => { aLimpar = false; ant = null; }));
    limpar.addEventListener('click', derreter);
    void raiz.offsetWidth; raiz.classList.add('is-on'); raiz.tabIndex = -1; focar(raiz);
    // se ela não perceber o que é para fazer, um dedo mostra
    const ajuda = setInterval(() => { if (sinal.saiu) { arrumar(); return; } if (!calmo && !derretido && Date.now() - toque > 3500) dedo.classList.add('is-on'); }, 500);
    function arrumar() { clearInterval(ajuda); window.removeEventListener('resize', medir); }

    await limpo;
    await sinal.esperar(FICA);
    arrumar(); raiz.classList.remove('is-on'); await sinal.esperar(calmo ? 0 : 600);
    cv.width = cv.height = 0; raiz.remove();
  };
})();
