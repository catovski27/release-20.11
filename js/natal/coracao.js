/* ==========================================================================
   O NATAL, o fim: neva por trás do leitor, uma estrela cadente pousa ao lado
   dele e abre-se num coração. É também a saída: um toque leva de volta à mesa.

   Natal.coracao({ raiz, sitio, sinal, atraso, onSair }) -> { fechar }
     raiz   -> o ecrã todo (para a neve e o brilho)
     sitio  -> onde o coração fica pousado
     atraso -> ms até a estrela aparecer (o tempo de se ler a avaliação publicada)
     onSair -> chamado no fim da despedida
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, f1, sprite, som, vibrar } = window.Natal.pecas;
  const W = 240, H = 224, FORMA = 'M120 200C40 146 14 110 14 70C14 34 40 14 70 14C94 14 112 27 120 46C128 27 146 14 170 14C200 14 226 34 226 70C226 110 200 146 120 200Z';
  const dentro = (k) => `translate(120 100) scale(${k}) translate(-120 -100)`;

  /* ------------------------------------------------------------ o desenho */
  const fundo = () => sprite('ntk-fundo', W, H, `<path d="${FORMA}" transform="translate(0 16)" fill="#5d1027" stroke="#3d0a1c" stroke-width="2"/><path d="${FORMA}" transform="translate(0 8)" fill="#84183a"/><path d="M20 92C28 128 62 168 120 209C178 168 212 128 220 92" fill="none" stroke="#e3b761" stroke-width="2.4" opacity=".9"/>
<path d="${FORMA}" fill="#b3274b" stroke="#6b1430" stroke-width="1.6"/><path d="${FORMA}" transform="${dentro(0.955)}" fill="none" stroke="#f0cd7e" stroke-width="2.4"/><path d="${FORMA}" transform="${dentro(0.915)}" fill="url(#ntkf)"/><path d="M34 62C36 42 52 31 70 31C90 31 104 42 113 58" fill="none" stroke="#5b2a20" stroke-width="5" opacity=".35" stroke-linecap="round"/>`,
  '<radialGradient id="ntkf" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".6" stop-color="#e9bf74"/><stop offset="1" stop-color="#b9803f"/></radialGradient>');
  const tampa = () => sprite('', W, H, `<path d="${FORMA}" transform="translate(0 7)" fill="#6d1230" stroke="#3d0a1c" stroke-width="1.6"/><path d="${FORMA}" fill="url(#ntkt)" stroke="#6b1430" stroke-width="1.8"/><path d="${FORMA}" transform="${dentro(0.93)}" fill="none" stroke="#f0cd7e" stroke-width="2.2"/><path d="${FORMA}" transform="${dentro(0.89)}" fill="none" stroke="#f0cd7e" stroke-width="1" stroke-dasharray="1.5 5" stroke-linecap="round"/>
<path d="M33 66C35 44 50 31 69 30M146 33C154 29 162 28 170 29" fill="none" stroke="#ffc2cd" stroke-width="6" stroke-linecap="round" opacity=".6"/><path d="M206 92C196 122 168 150 134 174" fill="none" stroke="#5a0f29" stroke-width="7" stroke-linecap="round" opacity=".4"/>`,
  '<linearGradient id="ntkt" x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#e2476b"/><stop offset=".5" stop-color="#c02a50"/><stop offset="1" stop-color="#8a1738"/></linearGradient>');
  const fita = () => sprite('', W, H, `<path d="M111 28L129 28V194L120 200L111 194Z" fill="#fbf1dc"/><path d="M15 84C70 98 170 98 225 84L223 101C170 114 70 114 18 101Z" fill="#fbf1dc"/><path d="M114 32V194M16 87.5C70 101 170 101 224 87.5" stroke="#e3b761" stroke-width="1.8" fill="none"/><path d="M126 32V194M18 98C70 111 170 111 222 98" stroke="#cfa254" stroke-width="1.4" fill="none"/>`);
  const laco = () => sprite('', 120, 84, `<g stroke="#a87b3a" stroke-width="1.4" stroke-linejoin="round"><path d="M56 44L30 80L42 77L49 83L64 48Z" fill="#efdfbd"/><path d="M64 44L90 80L78 77L71 83L56 48Z" fill="#efdfbd"/><path d="M60 42C40 8 6 4 6 26C6 48 38 52 60 42Z" fill="#fff6e2"/><path d="M60 42C80 8 114 4 114 26C114 48 82 52 60 42Z" fill="#fff6e2"/><path d="M58 40C44 24 22 18 20 28C19 38 40 44 58 41ZM62 40C76 24 98 18 100 28C101 38 80 44 62 41Z" fill="#d9bd86"/><path d="M50 34Q60 28 70 34V50Q60 56 50 50Z" fill="#fff6e2"/></g><path d="M12 20Q22 12 36 20M84 19Q98 11 108 20" stroke="#e3b761" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);

  // as peças lá dentro: cada uma na sua forminha de papel
  const forminha = (cor) => { let d = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = a + Math.PI / 18; d += `${i ? 'L' : 'M'}${f1(20 + Math.cos(a) * 18.4)} ${f1(20 + Math.sin(a) * 18.4)}L${f1(20 + Math.cos(b) * 16.4)} ${f1(20 + Math.sin(b) * 16.4)}`; } return `<path d="${d}Z" fill="${cor}" stroke="#4b231c" stroke-width=".8"/><circle cx="20" cy="21" r="14.6" fill="#3a1712" opacity=".5"/>`; };
  const TIPOS = [
    () => forminha('#7a4a34') + '<circle cx="20" cy="19.4" r="13.4" fill="#4d2419" stroke="#2b120d" stroke-width="1"/><path d="M12 22C12 13 26 11 27 18C28 24 17 25 18 20C18 17 23 17 23 19.5" fill="none" stroke="#8d5139" stroke-width="2.2" stroke-linecap="round"/><path d="M11.5 14Q14 9.5 19 8.6" stroke="#e0a98c" stroke-width="2" fill="none" stroke-linecap="round"/>',
    () => forminha('#e6c792') + '<rect x="8" y="7.6" width="24" height="23.4" rx="5" fill="#8a4c2e" stroke="#4d2419" stroke-width="1"/><path d="M9 14L20 8M9 22L30 9.6M12 29L31.5 17M22 30.6L31.6 24.6" stroke="#fbe7cc" stroke-width="2" stroke-linecap="round"/><path d="M11 11Q12 9.6 15 9.6" stroke="#f0c3a2" stroke-width="1.6" stroke-linecap="round" fill="none"/>',
    () => forminha('#7a4a34') + '<circle cx="20" cy="19.4" r="13.4" fill="#fbeede" stroke="#c39c79" stroke-width="1"/><path d="M9 16Q20 11 31 16M8 21Q20 16 32 21M10 26Q20 21 30 26" stroke="#c0415f" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M13 11.4Q16 8.4 21 8.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    () => forminha('#b98236') + '<path d="M20 5.4L23 8.6L27.4 7.4L28.8 11.8L33.2 13L32.2 17.4L35 20.6L31.6 23.6L32 28L27.6 29L25.6 33L21.4 31.4L17.6 33.6L15 29.8L10.4 29.6L10.4 25L6.4 22.6L8.6 18.6L6.8 14.6L11.2 13L12 8.4L16.6 9Z" fill="#e7b84f" stroke="#8d6230" stroke-width="1"/><circle cx="20" cy="19.6" r="7.4" fill="#fff4cf" stroke="#b5813a" stroke-width="1"/><path d="M20 24C15.6 21 15.8 17 18 17C19.3 17 20 18.2 20 19C20 18.2 20.7 17 22 17C24.2 17 24.4 21 20 24Z" fill="#c02a50"/><path d="M11 15L15 11M27 27L30 23" stroke="#fff6d8" stroke-width="1.8" stroke-linecap="round"/>',
    () => forminha('#e6c792') + '<path d="M20 32C8 24.6 6.4 19.4 7 15.4C7.8 10.4 12.6 8 16.4 10C18.4 11 19.6 12.8 20 14.4C20.4 12.8 21.6 11 23.6 10C27.4 8 32.2 10.4 33 15.4C33.6 19.4 32 24.6 20 32Z" fill="#d23a5e" stroke="#7d1534" stroke-width="1"/><path d="M10.4 16Q10.6 12.4 14 11.6" stroke="#ffd0d8" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    () => forminha('#7a4a34') + '<circle cx="20" cy="19.4" r="13.4" fill="#6d3521" stroke="#33150e" stroke-width="1"/><path d="M20 10.6C25 10.6 27.6 14.6 27 19C26.4 24 23 27.4 20 27.4S13.6 24 13 19C12.4 14.6 15 10.6 20 10.6Z" fill="#d9a066" stroke="#7a4a2a" stroke-width="1"/><path d="M20 11.6V26.6M16.6 13.4Q15 18 17.6 24.4" stroke="#8d5a34" stroke-width="1.2" fill="none"/><path d="M11 14Q13.4 9.6 18 8.4" stroke="#c98a6c" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  ];
  const PECAS = [[50, 58, 0], [84, 50, 3], [156, 50, 1], [190, 58, 2], [55, 95, 1], [88, 87, 2], [120, 80, 4], [152, 87, 5], [185, 95, 0], [83, 125, 5], [120, 119, 3], [157, 125, 4], [102, 155, 0], [138, 155, 2], [120, 182, 1, 0.78]];

  /* ------------------------------------------------------- a neve e o brilho */
  const folha = (raiz, classe, antes) => {
    const c = el('canvas', classe), x = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); raiz.insertBefore(c, antes);
    const F = { c, x, w: 0, h: 0, medir() { const d = Math.min(window.devicePixelRatio || 1, 2), w = raiz.clientWidth, h = raiz.clientHeight; if (w === F.w && h === F.h) return; F.w = w; F.h = h; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); } };
    F.medir(); return F;
  };
  // bolas de luz já pintadas, para cada floco ser só uma cópia
  const pinta = (cor, dureza) => { const c = el('canvas'), x = c.getContext('2d'); c.width = c.height = 32; const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, `rgba(${cor},1)`); g.addColorStop(dureza, `rgba(${cor},.75)`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; };
  function estrela(x, px, py, r, a) { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); for (let i = 0; i < 8; i++) { const b = i * Math.PI / 4, k = i % 2 ? r * 0.16 : r; x.lineTo(Math.cos(b) * k, Math.sin(b) * k); } x.closePath(); x.fill(); x.restore(); }
  function coracao(x, px, py, r, a) { x.save(); x.translate(px, py); x.rotate(a); x.scale(r / 10, r / 10); x.beginPath(); x.moveTo(0, 9); x.bezierCurveTo(-12, 0, -9, -10, -4, -9); x.bezierCurveTo(-1, -9, 0, -6, 0, -4); x.bezierCurveTo(0, -6, 1, -9, 4, -9); x.bezierCurveTo(9, -10, 12, 0, 0, 9); x.fill(); x.restore(); }

  window.Natal.coracao = function (o) {
    const { raiz, sitio, sinal } = o, calmo = reduz(), b = botao('ntk'); let vivo = true, saida = false, aberta = false;
    b.setAttribute('aria-label', 'Um coração de Natal: toca-lhe para voltar à mesa');
    const cx = el('span', 'ntk-caixa'), luz = el('span', 'ntk-luz'), corpo = el('span', 'ntk-corpo'), cima = el('span', 'ntk-tampa'), voltas = el('span', 'ntk-fita'), no = el('span', 'ntk-laco');
    corpo.append(fundo());
    const pecas = PECAS.map(([x, y, t, k], i) => { const p = sprite('ntk-peca', 40, 40, TIPOS[t]()); p.style.left = (x - 20) / W * 100 + '%'; p.style.top = (y - 21) / H * 100 + '%'; p.style.setProperty('--i', i); if (k) p.style.scale = k; corpo.appendChild(p); return p; });
    corpo.append(el('span', 'ntk-reflexo'));
    voltas.append(fita()); no.append(laco()); cima.append(tampa(), voltas, no); cx.append(luz, el('span', 'ntk-sombra'), corpo, cima); b.append(cx); sitio.appendChild(b);
    // neve pousada nos ombros do leitor
    const monte = sprite('ntk-monte', 300, 22, '<path d="M4 20C8 11 20 13 28 10C42 3 54 11 68 8C78 6 88 13 98 20ZM204 20C214 12 226 8 238 9C250 3 262 9 272 9C284 10 292 12 297 20Z" fill="#fdfcff"/><path d="M10 18C28 12 60 16 92 19M212 19C236 14 268 14 292 18" stroke="#b9c4e6" stroke-width="2" fill="none" opacity=".7"/>'); (sitio.querySelector('.nt-cartao') || sitio).appendChild(monte);

    const despedir = () => {
      if (saida || !vivo) return; saida = true; b.disabled = true; som.acordar();
      if (calmo) { o.onSair(); return; }
      b.classList.add('is-despedida'); som.tique(); [7, 5, 4, 2, 0].forEach((k, i) => som.estrela(k, 0.1 + i * 0.13)); vibrar([12, 50, 20]);
      setTimeout(() => { som.encaixe(); }, 620); setTimeout(() => { if (vivo) { explosao(150, 1.5); som.abre(); } }, 1050); setTimeout(() => { if (vivo) o.onSair(); }, 1750);
    };
    b.addEventListener('click', despedir);
    if (calmo) { b.classList.add('is-chegada', 'is-aberta', 'is-pronta'); return { fechar() { vivo = false; } }; }

    const tras = folha(raiz, 'ntk-neve', raiz.firstChild), frente = folha(raiz, 'ntk-brilho', null);
    const branco = pinta('255,255,255', 0.35), ouro = pinta('255,214,130', 0.12), rosa = pinta('255,150,170', 0.12);
    const flocos = Array.from({ length: Math.round(Math.min(230, 70 + tras.w * tras.h / 5200)) }, () => { const z = Math.random(); return { x: Math.random(), y: -Math.random() * 1.1, z, r: 1.4 + z * z * 5.4, v: 24 + z * 62, f: Math.random() * 7, o: 8 + Math.random() * 20 }; });
    let P = [], cometa = null, ant = performance.now();
    const centro = () => { const r = cx.getBoundingClientRect(), q = raiz.getBoundingClientRect(); return { x: r.left - q.left + r.width / 2, y: r.top - q.top + r.height * 0.46, w: r.width }; };
    function explosao(n, forca) {
      const c = centro();
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (60 + Math.random() * 330) * (forca || 1); P.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 130, k: 1.7, vida: 1.1 + Math.random() * 1.5, t: 0, r: 2 + Math.random() * 6, q: i % 5 === 0 ? 'c' : i % 3 === 0 ? 'e' : 'b', cor: Math.random() < 0.7, a, w: (Math.random() - 0.5) * 6 }); }
    }
    function quadro(agora) {
      if (!vivo) return;
      const dt = Math.min(0.05, (agora - ant) / 1000), t = agora / 1000; ant = agora; tras.medir(); frente.medir();
      let x = tras.x; x.clearRect(0, 0, tras.w, tras.h);
      for (const f of flocos) {
        f.y += f.v * dt / tras.h; if (f.y > 1.04) { f.y = -0.04; f.x = Math.random(); }
        x.globalAlpha = 0.35 + f.z * 0.6; const px = f.x * tras.w + Math.sin(t * 0.7 + f.f) * f.o, py = f.y * tras.h; x.drawImage(branco, px - f.r, py - f.r, f.r * 2, f.r * 2);
      }
      x = frente.x; x.clearRect(0, 0, frente.w, frente.h); x.globalCompositeOperation = 'lighter';
      if (cometa) {
        const c = centro(), k = Math.min(1, (agora - cometa.t0) / 1500), e = k * k * (3 - 2 * k), x0 = -40, y0 = frente.h * 0.2, mx = frente.w * 0.45, my = -frente.h * 0.2, u = 1 - e;
        const px = u * u * x0 + 2 * u * e * mx + e * e * c.x, py = u * u * y0 + 2 * u * e * my + e * e * c.y;
        for (let i = 0; i < 5; i++) { const q = Math.random(); P.push({ x: cometa.x === undefined ? px : cometa.x + (px - cometa.x) * q, y: cometa.y === undefined ? py : cometa.y + (py - cometa.y) * q, vx: (Math.random() - 0.5) * 46, vy: (Math.random() - 0.5) * 46 + 14, g: 46, k: 0.9, vida: 0.7 + Math.random() * 1.2, t: 0, r: 1.6 + Math.random() * 5, q: i ? 'b' : 'e', cor: true, a: q * 6, w: 2 }); }
        cometa.x = px; cometa.y = py; x.globalAlpha = 1; x.drawImage(ouro, px - 60, py - 60, 120, 120); x.drawImage(branco, px - 13, py - 13, 26, 26); x.fillStyle = '#fff6d6'; estrela(x, px, py, 34 + 5 * Math.sin(t * 30), t * 2.4);
        if (k >= 1) { const f = cometa.fim; cometa = null; f(); }
      }
      if (aberta && !saida && Math.random() < dt * 5) { const c = centro(); P.push({ x: c.x + (Math.random() - 0.5) * c.w * 0.75, y: c.y + Math.random() * 20, vx: (Math.random() - 0.5) * 14, vy: -26 - Math.random() * 28, g: 0, k: 0.1, vida: 2.4, t: 0, r: 2.5 + Math.random() * 4.5, q: Math.random() < 0.4 ? 'c' : 'e', cor: Math.random() < 0.6, a: (Math.random() - 0.5) * 0.7, w: 0.3 }); }
      P = P.filter((p) => (p.t += dt) < p.vida);
      for (const p of P) {
        const m = Math.exp(-p.k * dt); p.vx *= m; p.vy = p.vy * m + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
        const k = p.t / p.vida, al = Math.min(1, p.t * 8) * (1 - k) * (0.7 + 0.3 * Math.sin(p.t * 22 + p.r)); x.globalAlpha = Math.max(0, al); const im = p.cor ? ouro : rosa, R = p.r * 2.4; x.drawImage(im, p.x - R, p.y - R, R * 2, R * 2);
        if (p.q !== 'b') { x.fillStyle = p.cor ? '#ffeab0' : '#ff9fb2'; (p.q === 'c' ? coracao : estrela)(x, p.x, p.y, p.r * (p.q === 'c' ? 1 : 1.7), p.a); }
      }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; requestAnimationFrame(quadro);
    }
    requestAnimationFrame(quadro);

    (async () => {
      await sinal.esperar(o.atraso); if (!vivo) return;
      if (sitio.getBoundingClientRect().height && b.scrollIntoView && b.getBoundingClientRect().bottom > raiz.clientHeight + 8) b.scrollIntoView({ block: 'end', behavior: 'smooth' });
      [0, 1, 2, 3, 4, 5, 6, 7].forEach((k, i) => som.estrela(k, i * 0.17)); som.sopro(1.5);
      await new Promise((ok) => { cometa = { t0: performance.now(), fim: ok }; }); if (!vivo) return;
      b.classList.add('is-chegada'); explosao(90); som.puxao(); som.abre(); vibrar([26, 40, 30]);
      await sinal.esperar(1250); if (!vivo || saida) return;
      b.classList.add('is-desatar'); som.sopro(0.7);
      await sinal.esperar(760); if (!vivo || saida) return;
      b.classList.add('is-aberta'); aberta = true; som.sopro(1); vibrar(14);
      pecas.forEach((p, i) => som.estrela([0, 2, 4, 5, 7, 5, 4, 7, 9, 7, 5, 4, 5, 7, 9][i], 0.55 + i * 0.075));
      await sinal.esperar(1500); if (!vivo || saida) return;
      explosao(60, 0.8); b.classList.add('is-pronta');
    })();
    return { fechar() { vivo = false; } };
  };
})();
