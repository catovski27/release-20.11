/* ==========================================================================
   O NATAL, a sala: uma parede de museu à noite com uma só pintura, que é uma
   janela para a cena que vem a seguir, já viva lá dentro. Ao tocar na pintura
   o cordão solta-se e a câmara entra pela moldura.

   Natal.sala(palco, { sinal, parede, placa, dentro, onEntrar }) -> Promise
     parede   -> linhas escritas na parede
     placa    -> as linhas da legenda ao lado da pintura
     dentro   -> (elemento, entrar, noToque) => Promise (noToque(f): f corre no próprio toque): monta a cena na pintura; entrar é a
                 promessa que se cumpre quando a câmara chega lá dentro
   A pintura tem o ecrã inteiro em ponto pequeno: no fim da viagem fica à escala 1,
   sem trocar nada. O buraco na parede deixa ver o céu verdadeiro.
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, focar, f1, filtro, som, vibrar } = window.Natal.pecas;
  const acaso = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  // a moldura: talha dourada em vários degraus, com um fio de contas e folhas nos cantos
  function moldura(w, h, b) {
    const r = (d, cor, l, mais) => `<rect x="${f1(-d)}" y="${f1(-d)}" width="${f1(w + d * 2)}" height="${f1(h + d * 2)}" fill="none" stroke="${cor}" stroke-width="${f1(l)}" ${mais || ''}/>`;
    const luz = (d, cor, l, o) => `<path d="M${f1(-d)} ${f1(h + d)}V${f1(-d)}H${f1(w + d)}" fill="none" stroke="${cor}" stroke-width="${f1(l)}" opacity="${o}"/>`, sombra = (d, l, o) => `<path d="M${f1(w + d)} ${f1(-d)}V${f1(h + d)}H${f1(-d)}" fill="none" stroke="#3a1c14" stroke-width="${f1(l)}" opacity="${o}"/>`;
    const folha = (x, y, sx, sy) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sx * b / 30} ${sy * b / 30})"><path d="M-4 -4C10 -12 28 -10 44 0C34 2 30 8 20 6C14 14 8 12 6 20C8 30 2 34 0 44C-10 28 -12 10 -4 -4Z" fill="url(#ntsouro)" stroke="#7a4a1e" stroke-width="1.4"/><path d="M0 0C10 -4 22 -5 34 -1M0 0C-4 10 -5 22 -1 34M2 2C8 4 12 5 17 3M2 2C4 8 5 12 3 17" fill="none" stroke="#fff0bd" stroke-width="1.7" stroke-linecap="round" opacity=".85"/><circle r="5" fill="#ffe6a4" stroke="#8a5a26" stroke-width="1.2"/></g>`;
    const m = b / 2;
    return `<svg class="nts-moldura" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${f1(w)} ${f1(h)}" overflow="visible" aria-hidden="true" focusable="false"><defs>${filtro('ntsaq', -b * 2, -b * 2, w + b * 4, h + b * 4, 2.4)}<linearGradient id="ntsouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d78f"/><stop offset=".45" stop-color="#c99442"/><stop offset="1" stop-color="#8b5a26"/></linearGradient></defs>
<g filter="url(#ntsaq)">${r(m, 'url(#ntsouro)', b)}${sombra(b * 0.94, b * 0.12, 0.6)}${luz(b * 0.94, '#fff1c0', b * 0.09, 0.95)}${r(b * 0.74, '#8a5723', b * 0.06, 'opacity=".75"')}${luz(b * 0.66, '#ffe9ad', b * 0.06, 0.8)}
${r(b * 0.5, '#7a4a1e', b * 0.2, 'opacity=".6"')}${r(b * 0.5, '#f7dc97', b * 0.15, `stroke-linecap="round" stroke-dasharray="0 ${f1(b * 0.235)}"`)}
${r(b * 0.27, '#8a5723', b * 0.05, 'opacity=".7"')}${sombra(b * 0.2, b * 0.08, 0.4)}${luz(b * 0.2, '#fff1c0', b * 0.06, 0.8)}${r(b * 0.05, '#4a2616', b * 0.1)}${r(b * 0.01, '#f0cf83', b * 0.035)}
${folha(-b * 0.82, -b * 0.82, 1, 1)}${folha(w + b * 0.82, -b * 0.82, -1, 1)}${folha(-b * 0.82, h + b * 0.82, 1, -1)}${folha(w + b * 0.82, h + b * 0.82, -1, -1)}</g></svg>`;
  }

  // a grinalda por cima da moldura: um festão de pinheiro com bagas e luzinhas
  function grinalda(w, k) {
    const R = acaso(77), ponto = (t) => [t * w, Math.sin(Math.PI * ((t * 2) % 1 || (t === 1 ? 1 : 0))) * 24 * k], fundo = [], meio = [], luz = []; let bagas = '', luzes = '';
    const n = Math.round(w / 1.1);
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = ponto(t), a = R() * Math.PI * 2, c = (9 + R() * 11) * k, s = `M${f1(x)} ${f1(y)}l${f1(Math.cos(a) * c)} ${f1(Math.sin(a) * c * 0.8 + 2)}`; [fundo, meio, luz][i % 3].push(s);
    }
    [[0, 1], [0.5, 0.65], [1, 1]].forEach(([t, g]) => { const [x, y] = ponto(t); for (let i = 0; i < 80 * g; i++) { const q = R(), yy = y + q * 62 * k * g, c = (12 - q * 6 + R() * 6) * k, a = R() * Math.PI; [fundo, meio, luz][i % 3].push(`M${f1(x)} ${f1(yy)}l${f1(Math.cos(a) * c)} ${f1(Math.sin(a) * c)}`); } });
    for (let i = 0; i < Math.round(w / (30 * k)); i++) { const [x, y] = ponto(R()); bagas += `<circle cx="${f1(x + (R() - 0.5) * 9)}" cy="${f1(y + (R() - 0.3) * 9)}" r="${f1(3.3 * k)}" fill="#c22f4e" stroke="#6b1a34" stroke-width=".9"/><circle cx="${f1(x - 1)}" cy="${f1(y - 1)}" r="0" fill="#fff"/>`; }
    const nl = Math.round(w / (34 * k)); for (let i = 0; i <= nl; i++) { const [x, y] = ponto(i / nl); luzes += `<circle class="nts-luz" style="--i:${i % 5}" cx="${f1(x + (R() - 0.5) * 10 * k)}" cy="${f1(y + 6 * k * R())}" r="${f1(9 * k)}" fill="url(#ntsluz)"/>`; }
    const laco = (x, y, q) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${q})"><path d="M0 0C-16 -20 -36 -14 -30 0C-26 10 -10 8 0 0C16 -20 36 -14 30 0C26 10 10 8 0 0Z" fill="#c03250" stroke="#6b1a34" stroke-width="1.6"/><path d="M-2 2L-15 34L-7 31L-3 38L3 4L9 36L14 29L21 31L3 2Z" fill="#a32844" stroke="#6b1a34" stroke-width="1.4"/><path d="M-8 -3C-16 -10 -24 -9 -25 -3M8 -3C16 -10 24 -9 25 -3" fill="none" stroke="#ffb4c0" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><circle r="6" fill="#d8516b" stroke="#6b1a34" stroke-width="1.4"/></g>`;
    return `<svg class="nts-grinalda" width="${f1(w)}" height="60" viewBox="0 0 ${f1(w)} 60" overflow="visible" aria-hidden="true" focusable="false"><defs><radialGradient id="ntsluz"><stop offset="0" stop-color="#fffdf0"/><stop offset=".22" stop-color="#ffe3a0"/><stop offset=".5" stop-color="#ffc766" stop-opacity=".3"/><stop offset="1" stop-color="#ffc766" stop-opacity="0"/></radialGradient></defs>
<g fill="none" stroke-linecap="round"><path d="${fundo.join('')}" stroke="#173d38" stroke-width="${f1(2.6 * k)}"/><path d="${meio.join('')}" stroke="#2f6350" stroke-width="${f1(2.1 * k)}"/><path d="${luz.join('')}" stroke="#6da27a" stroke-width="${f1(1.5 * k)}"/></g>${bagas}${laco(0, 2, 0.72 * k)}${laco(w, 2, 0.72 * k)}${luzes}</svg>`;
  }

  // o candeeiro de quadro, em latão
  const candeeiro = (w) => `<svg class="nts-candeeiro" width="${f1(w)}" height="${f1(w * 0.34)}" viewBox="0 0 200 68" overflow="visible" aria-hidden="true" focusable="false"><path d="M100 66C100 40 98 30 100 20" stroke="#7a4a1e" stroke-width="8" fill="none"/><path d="M99 66C99 40 97 30 99 20" stroke="#e7bf6c" stroke-width="4" fill="none"/><rect x="18" y="6" width="164" height="19" rx="9.5" fill="#a87431"/><rect x="18" y="6" width="164" height="19" rx="9.5" fill="none" stroke="#5f3717" stroke-width="2"/><path d="M27 11.5H172" stroke="#ffeab2" stroke-width="3" stroke-linecap="round" opacity=".9"/><path class="nts-bolbo" d="M28 25H172" stroke="#fff6d2" stroke-width="5" stroke-linecap="round"/></svg>`;
  // dois postes de latão e o cordão de veludo entre eles
  function cordao(w, h) {
    const poste = (x) => `<ellipse cx="${x}" cy="${f1(h - 4)}" rx="17" ry="5.5" fill="#6a3f1c"/><ellipse cx="${x}" cy="${f1(h - 7)}" rx="16" ry="5" fill="#d9aa56"/><path d="M${x} ${f1(h - 8)}V13" stroke="#7a4a1e" stroke-width="7.5"/><path d="M${x - 1} ${f1(h - 8)}V13" stroke="#e9c273" stroke-width="4"/><path d="M${x - 2} ${f1(h - 10)}V14" stroke="#fff3c9" stroke-width="1.3"/><circle cx="${x}" cy="9" r="8" fill="#d6a44f" stroke="#7a4a1e" stroke-width="1.4"/><circle cx="${x - 2.4}" cy="6.4" r="2.4" fill="#fff6d8"/>`;
    const c = `M20 24Q${f1(w / 2)} ${f1(h * 0.82)} ${f1(w - 20)} 24`;
    return `<svg width="${f1(w)}" height="${f1(h)}" viewBox="0 0 ${f1(w)} ${f1(h)}" overflow="visible" aria-hidden="true" focusable="false">${poste(20)}${poste(w - 20)}<g class="nts-veludo"><path d="${c}" fill="none" stroke="#4f1226" stroke-width="12" stroke-linecap="round"/><path d="${c}" fill="none" stroke="#a32746" stroke-width="8.5" stroke-linecap="round"/><path d="${c}" fill="none" stroke="#f07c92" stroke-width="2" stroke-linecap="round" opacity=".7" transform="translate(0 -2.6)"/><circle cx="20" cy="24" r="6.5" fill="#e2b45e" stroke="#7a4a1e" stroke-width="1.3"/><circle cx="${f1(w - 20)}" cy="24" r="6.5" fill="#e2b45e" stroke="#7a4a1e" stroke-width="1.3"/></g></svg>`;
  }

  window.Natal.sala = function (palco, o) {
    const { sinal } = o, calmo = reduz(), raiz = el('div', 'nts' + (calmo ? ' is-calmo' : '')), mundo = el('div', 'nts-mundo'), tela = el('div', 'nts-tela'), parede = el('div', 'nts-parede'), chao = el('div', 'nts-chao'), verniz = el('div', 'nts-verniz'), quadro = el('div', 'nts-quadro'), escrito = el('p', 'nts-escrito'), placa = el('p', 'nts-placa'), frente = el('div', 'nts-frente'), noite = el('div', 'nts-noite');
    const entrar = botao('nts-entrar'); entrar.setAttribute('aria-label', 'Entrar na pintura'); entrar.disabled = true;
    o.parede.forEach((l, i) => { const s = el('span', '', l); s.style.setProperty('--i', i); escrito.append(s, ' '); }); o.placa.forEach((l) => placa.appendChild(el('span', '', l)));
    const cone = el('div', 'nts-cone'), tabuas = el('div', 'nts-tabuas'), reflexo = el('div', 'nts-reflexo'), rodape = el('div', 'nts-rodape');
    parede.append(cone, escrito, placa); chao.append(tabuas, reflexo); mundo.append(tela, parede, rodape, chao, verniz, quadro, entrar); raiz.append(mundo, frente, noite); palco.appendChild(raiz);

    const m = {}; let la = false;
    const px = (e, v) => Object.entries(v).forEach(([k, x]) => { e.style[k] = typeof x === 'number' ? f1(x) + 'px' : x; });
    function medir() {
      const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h || la) return;
      const alto = w / h < 0.85, baixo = h < 520, k = alto ? Math.min(0.58, (h * 0.86 - 210) / h) : baixo ? 0.54 : 0.49, W = w * k, H = h * k;
      const x = alto ? (w - W) / 2 : w * (baixo ? 0.4 : 0.35), y = alto ? Math.max(196, h * 0.245) : h * (baixo ? 0.17 : 0.19), b = Math.max(15, Math.min(w, h) * (alto ? 0.052 : 0.045)), solo = Math.min(h * 0.93, y + H + b + (alto ? 58 : h * 0.13));
      Object.assign(m, { w, h, k, x, y });
      px(tela, { width: w, height: h, left: x, top: y }); tela.style.transform = `scale(${k})`;
      const E = 0.35; px(parede, { left: -w * E, top: -h * E, width: w * (1 + 2 * E), height: solo + h * E });
      const X = x + w * E, Y = y + h * E, PW = w * (1 + 2 * E), PH = solo + h * E;
      parede.style.clipPath = `path(evenodd, "M0 0H${f1(PW)}V${f1(PH)}H0ZM${f1(X)} ${f1(Y)}H${f1(X + W)}V${f1(Y + H)}H${f1(X)}Z")`;
      parede.style.setProperty('--fx', f1(X + W / 2) + 'px'); parede.style.setProperty('--fy', f1(Y + H * 0.42) + 'px'); parede.style.setProperty('--fw', f1(Math.max(W * 1.15, 260)) + 'px'); parede.style.setProperty('--fh', f1(H * 1.05) + 'px');
      px(chao, { left: -w * E, top: solo, width: PW, height: h * (1 + E) - solo + 40 }); chao.style.setProperty('--fx', f1(X + W / 2) + 'px'); chao.style.setProperty('--fw', f1(W) + 'px');
      px(rodape, { left: -w * E, width: PW, top: solo - (alto ? 20 : 26), height: alto ? 20 : 26 });
      [verniz, entrar, quadro].forEach((e) => px(e, { left: x, top: y, width: W, height: H }));
      const lamp = Math.min(W * 0.52, 210); quadro.innerHTML = moldura(W, H, b) + grinalda(W + b * 1.3, alto ? 0.8 : baixo ? 0.7 : 1) + candeeiro(lamp);
      const g = quadro.querySelector('.nts-grinalda'), c = quadro.querySelector('.nts-candeeiro'); px(g, { left: -b * 0.65, top: -b * 0.72 }); px(c, { left: (W - lamp) / 2, top: -b - lamp * 0.3 });
      const livre = y - b - lamp * 0.3; // o que sobra por cima, no telemóvel
      px(escrito, alto ? { left: w * E + 18, width: w - 36, top: h * E, height: livre + 4 } : { left: w * E + w * 0.05, width: x - b - w * 0.09, top: h * E + y - b, height: H + b * 2 });
      px(placa, alto ? { left: X + W - 118, top: Y + H + b + 11 } : { left: Math.min(X + W + b + 20, PW - w * E - 158), top: Y + H - 58 });
      const fw = Math.min(W * (alto ? 1.32 : 1.05), w * 0.94), fh = Math.min(alto ? 130 : 150, h * 0.24); frente.innerHTML = cordao(fw, fh); px(frente, { left: x + W / 2 - fw / 2, top: Math.min(h - fh - 8, solo + (h - solo) * 0.5 - fh * 0.72), width: fw, height: fh });
      // a viagem tem um ponto que não se mexe: a escala à volta dele leva a pintura ao ecrã inteiro
      const ox = x / (1 - k), oy = y / (1 - k); mundo.style.transformOrigin = `${ox}px ${oy}px`; frente.style.transformOrigin = `${f1(ox - (x + W / 2 - fw / 2))}px ${f1(oy - parseFloat(frente.style.top))}px`;
    }
    medir(); const ro = window.ResizeObserver ? new ResizeObserver(medir) : null; if (ro) ro.observe(palco); else window.addEventListener('resize', medir);

    let chegou, noToque = null; const porta = new Promise((ok) => { chegou = ok; }), cena = o.dentro(tela, porta, (f) => { noToque = f; });
    async function entra() {
      if (la || entrar.disabled) return; la = true; entrar.disabled = true; if (ro) ro.disconnect(); else window.removeEventListener('resize', medir);
      if (o.onEntrar) o.onEntrar(); if (noToque) noToque(); som.acordar(); raiz.classList.add('is-a-entrar'); som.encaixe(); vibrar(14);
      if (calmo) { noite.style.opacity = 1; await sinal.esperar(60); } else {
        await sinal.esperar(520); som.sopro(2.4); // as notas são as da música, que começou no toque
        // a mesma pressa do princípio ao fim: a escala cresce por igual em cada instante
        const S = 1 / m.k, passos = [], n = 24; for (let i = 0; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); passos.push({ transform: `scale(${Math.pow(S, e).toFixed(5)})` }); }
        const v = mundo.animate(passos, { duration: 2900, fill: 'forwards' }); frente.animate(passos.map((p, i) => ({ transform: `scale(${Math.pow(S, 2.2 * (i / n) * (i / n)).toFixed(4)})`, opacity: Math.max(0, 1 - i / n * 2) })), { duration: 2900, fill: 'forwards' });
        await Promise.race([v.finished.catch(() => {}), new Promise((ok) => setTimeout(ok, 3400))]); v.cancel();
      }
      if (sinal.saiu) return;
      // já lá está: a parede sai e a cena fica com o ecrã todo
      px(tela, { left: 0, top: 0, width: '100%', height: '100%' }); tela.style.transform = 'none'; [parede, rodape, chao, verniz, quadro, entrar, frente].forEach((e) => e.remove()); raiz.classList.add('is-dentro'); noite.remove();
      chegou();
    }
    entrar.addEventListener('click', (e) => { e.stopPropagation(); entra(); });

    // a sala está às escuras; o candeeiro pisca, acende, e só então se lê a parede
    (async () => {
      await sinal.esperar(calmo ? 60 : 650); raiz.classList.add('is-aceso'); som.tique(); som.puxao(); vibrar(10);
      await sinal.esperar(calmo ? 60 : 1500); raiz.classList.add('is-escrita'); entrar.disabled = false; focar(entrar); raiz.addEventListener('keydown', (e) => { if (e.key === 'Tab') raiz.classList.add('is-teclado'); }, { once: true });
      if (!calmo) { await sinal.esperar(9000); raiz.classList.add('is-chama'); }
    })();
    return cena;
  };
})();
