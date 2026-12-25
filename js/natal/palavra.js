/* ==========================================================================
   O NATAL, a adivinha letra a letra: uma linha de casas por tentativa, que se
   viram e dizem o que está certo, e quatro bolas de Natal com um vislumbre das
   pistas anteriores.

   Natal.palavra({ certa, sinal, fundo, coluna, dizer, onCerta }) -> { fechar() }
     certa    -> a palavra (só letras, sem acentos)
     fundo    -> onde fica o teclado nos ecrãs estreitos (preso em baixo)
     coluna   -> onde ficam as casas e, nos ecrãs largos, também o teclado
     dizer    -> (estado, quantas erradas): 'curta', 'errado' ou 'quase'; '' limpa
     onCerta  -> chamada com as casas da linha certa, depois da festa
   Natal.bolas(frases) -> elemento com as quatro bolas; tocar numa mostra a frase dela
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, som, vibrar } = window.Natal.pecas;
  const FILAS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], NOMES = { certa: 'no sítio certo', fora: 'noutro sítio', nada: 'não está' };

  // cada letra só conta uma vez: primeiro as que estão no sítio, depois as outras
  function avaliar(t, certa) {
    const r = Array(certa.length).fill('nada'), sobra = [...certa];
    [...t].forEach((l, i) => { if (l === certa[i]) { r[i] = 'certa'; sobra[i] = ''; } });
    [...t].forEach((l, i) => { const k = r[i] === 'nada' ? sobra.indexOf(l) : -1; if (k >= 0) { r[i] = 'fora'; sobra[k] = ''; } });
    return r;
  }

  window.Natal.palavra = function (o) {
    const certa = o.certa.toUpperCase(), N = certa.length, { sinal } = o, largo = window.matchMedia('(min-width: 760px)');
    const grelha = el('div', 'ntw-grelha'), teclas = el('div', 'ntw-teclas'), tecla = {}, ouvir = el('p', 'ntw-ouvir');
    grelha.setAttribute('role', 'group'); grelha.setAttribute('aria-label', `A tua resposta, com ${N} letras`); grelha.style.setProperty('--n', N); ouvir.setAttribute('role', 'status');
    let linha = null, txt = '', presa = false, erradas = 0, fechada = false;

    function novaLinha() {
      linha = el('div', 'ntw-linha'); txt = '';
      for (let i = 0; i < N; i++) linha.appendChild(el('span', 'ntw-casa'));
      grelha.appendChild(linha); pintar();
      if (grelha.children.length > 6) grelha.firstChild.remove();
      if (grelha.children.length > 1) verLinha();
    }
    // a linha onde se escreve fica sempre à vista, por cima do teclado
    function verLinha() {
      const rolo = o.fundo.querySelector('.nt-rolo'), chao = teclas.parentNode === o.fundo ? teclas.getBoundingClientRect().top : window.innerHeight, falta = linha.getBoundingClientRect().bottom + 44 - chao;
      if (rolo && falta > 0) rolo.scrollBy({ top: falta, behavior: reduz() ? 'auto' : 'smooth' });
    }
    function pintar() { [...linha.children].forEach((c, i) => { c.textContent = txt[i] || ''; c.classList.toggle('is-cheia', i < txt.length); c.classList.toggle('is-vez', i === txt.length); }); }
    const abana = () => { if (!reduz() && linha.animate) linha.animate([0, -7, 7, -5, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 380 }); };

    async function confirmar() {
      if (presa) return;
      if (txt.length < N) { o.dizer('curta', erradas); abana(); vibrar(10); return; }
      presa = true; o.dizer('');
      const r = avaliar(txt, certa), casas = [...linha.children], dada = txt;
      for (let i = 0; i < N; i++) { // viram-se uma a uma
        casas[i].style.setProperty('--i', 0); casas[i].classList.remove('is-cheia', 'is-vez'); casas[i].classList.add('is-virar');
        const c = casas[i]; setTimeout(() => { c.classList.add('is-' + r[i]); if (r[i] !== 'nada') som.estrela(r[i] === 'certa' ? i + 2 : i, 0); else som.tique(); }, reduz() ? 0 : 210);
        await sinal.esperar(reduz() ? 10 : 230);
      }
      await sinal.esperar(reduz() ? 20 : 330);
      [...dada].forEach((l, i) => { const t = tecla[l]; if (!t || t.dataset.e === 'certa' || (t.dataset.e === 'fora' && r[i] === 'nada')) return; t.dataset.e = r[i]; t.setAttribute('aria-label', `${l}, ${NOMES[r[i]]}`); });
      Object.values(tecla).forEach((t) => { if (t.dataset.e === 'nada') t.disabled = true; }); // o que não está na palavra deixa de se poder escolher
      ouvir.textContent = [...dada].map((l, i) => `${l} ${NOMES[r[i]]}`).join(', ');
      if (dada === certa) {
        linha.classList.add('is-festa'); som.abre(); vibrar([20, 50, 30]);
        await sinal.esperar(reduz() ? 200 : 1150); o.onCerta(casas); return;
      }
      erradas++; o.dizer(r.some((x) => x !== 'nada') ? 'quase' : 'errado', erradas); novaLinha(); presa = false;
    }
    function escrever(l) { if (presa || txt.length >= N) return; if (tecla[l].disabled) { vibrar(10); abana(); return; } if (!txt) { o.dizer(''); verLinha(); } txt += l; pintar(); som.tique(); }
    function apagar() { if (presa || !txt) return; txt = txt.slice(0, -1); pintar(); }

    FILAS.forEach((f, k) => {
      const d = el('div', 'ntw-fila');
      [...f].forEach((l) => { const b = botao('ntw-tecla', l); tecla[l] = b; b.addEventListener('click', () => escrever(l)); d.appendChild(b); });
      if (k === 2) {
        const a = botao('ntw-tecla ntw-tecla--larga', '⌫'), c = botao('ntw-tecla ntw-tecla--larga ntw-tecla--ok', 'confirmar'); a.setAttribute('aria-label', 'apagar');
        a.addEventListener('click', apagar); c.addEventListener('click', confirmar); d.prepend(a); d.append(c);
      }
      teclas.appendChild(d);
    });
    teclas.addEventListener('mousedown', (e) => e.preventDefault()); // o Enter continua a ser da palavra, e não da última tecla
    teclas.addEventListener('pointerdown', () => som.acordar());
    function noTeclado(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const emBotao = document.activeElement && document.activeElement.tagName === 'BUTTON';
      if (e.key === 'Backspace') { e.preventDefault(); apagar(); return; }
      if (e.key === 'Enter' && !emBotao) { e.preventDefault(); confirmar(); return; }
      const l = e.key.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); if (/^[A-Z]$/.test(l)) { e.preventDefault(); if (emBotao) document.activeElement.blur(); escrever(l); }
    }
    document.addEventListener('keydown', noTeclado);
    const arrumar = () => { (largo.matches ? o.coluna : o.fundo).appendChild(teclas); o.fundo.classList.toggle('is-teclado', !largo.matches); };
    o.coluna.append(grelha, ouvir); arrumar(); if (largo.addEventListener) largo.addEventListener('change', arrumar);
    novaLinha();
    return { fechar() { if (fechada) return; fechada = true; document.removeEventListener('keydown', noTeclado); if (largo.removeEventListener) largo.removeEventListener('change', arrumar); o.fundo.classList.remove('is-teclado'); teclas.remove(); } };
  };

  /* ------------------------------------------------------------- as bolas */
  window.Natal.bolas = function (frases) {
    const c = el('div', 'ntw-bolas'), papel = el('p', 'ntw-frase'); papel.setAttribute('role', 'status'); let t = 0;
    frases.forEach((f, i) => {
      const b = botao('ntw-bola ntw-bola--' + i), g = el('span', 'ntw-bola__balanco'), v = el('span', 'ntw-bola__vidro'), d = el('span', 'ntw-bola__dentro');
      b.setAttribute('aria-label', `Rever a pista ${i + 1}`); d.appendChild(window.Natal.vislumbre(i)); v.append(d); g.append(el('span', 'ntw-bola__fio'), el('span', 'ntw-bola__argola'), v); b.appendChild(g);
      b.addEventListener('click', () => {
        som.estrela(i * 2); vibrar(8); clearTimeout(t); papel.textContent = f.replace(/…$/, ''); papel.classList.add('is-on');
        const r = b.getBoundingClientRect(), p = c.getBoundingClientRect(), w = papel.offsetWidth, x = Math.min(window.innerWidth - w - 10, Math.max(10, r.left + r.width / 2 - w / 2));
        papel.style.left = x - p.left + 'px'; papel.style.top = r.bottom - p.top + 8 + 'px';
        t = setTimeout(() => papel.classList.remove('is-on'), 4200);
      });
      c.appendChild(b);
    });
    c.appendChild(papel); return c;
  };
})();
