/* ==========================================================================
   O NATAL, o fim: a avaliação da experiência, à maneira dos sites de opiniões.
   Escolhem-se as estrelas, escreve-se o que se quiser e publica-se. É só para
   se ver aqui: nada sai do aparelho nem fica guardado.

   Natal.avaliacao(corpo, { sinal, onPublicar })
     corpo       -> o ecrã do leitor, onde tudo aparece
     onPublicar  -> chamado uma vez, quando a avaliação fica publicada
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, focar, som, vibrar } = window.Natal.pecas;
  const QUEM = 'Catarina', DIA = '25 de dezembro de 2026';
  const NOTAS = [
    { nome: 'Mau', ao: 'O elfo responsável já foi despedido.', resposta: 'Pedimos desculpa. A devolução faz-se em beijos, e não é preciso talão.' },
    { nome: 'Fraco', ao: 'Culpa das renas, de certeza.', resposta: 'Pedimos desculpa. As renas já estão em formação.' },
    { nome: 'Razoável', ao: 'Como receber meias no Natal.', resposta: 'Obrigado. Para o ano há mais, e não são meias.' },
    { nome: 'Bom', ao: 'Falta uma. Vê se não caiu ao chão.', resposta: 'Obrigado! A estrela que falta és tu.' },
    { nome: 'Excelente', ao: 'Era esta que faltava no céu.', resposta: 'Obrigado! Avaliação aceite. O namorado não tem devolução.' },
  ];
  const ESTRELA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l2.75 6.35 6.9.62-5.22 4.55 1.55 6.75L12 17.3l-5.98 3.57 1.55-6.75L2.35 9.57l6.9-.62z"/></svg>';
  const fila = (n, c) => { const f = el('span', 'ntv-fila ' + (c || '')); f.dataset.n = n; f.setAttribute('role', 'img'); f.setAttribute('aria-label', `${n} de 5 estrelas`); for (let i = 1; i <= 5; i++) { const q = el('span', 'ntv-q' + (i <= n ? ' is-on' : '')); q.innerHTML = ESTRELA; f.appendChild(q); } return f; };
  const marca = () => { const m = el('p', 'ntv-marca'), q = el('span'); q.innerHTML = ESTRELA; m.append(q, 'TrustPilove'); return m; };

  window.Natal.avaliacao = function (corpo, o) {
    let nota = 0, feita = false;
    const f = el('form', 'ntv'), grupo = el('div', 'ntv-escolha'), nome = el('p', 'ntv-nome', 'Toca nas estrelas'), ao = el('p', 'ntv-ao', '\u00a0'), caixa = el('textarea', 'ntv-texto'), rot = el('label', 'ntv-rot', 'Conta como foi, se quiseres'), ir = el('button', 'ntv-botao', 'Publicar avaliação');
    grupo.setAttribute('role', 'radiogroup'); grupo.setAttribute('aria-label', 'As tuas estrelas'); nome.setAttribute('role', 'status');
    const quadros = NOTAS.map((n, i) => {
      const b = botao('ntv-q'); b.innerHTML = ESTRELA; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.setAttribute('aria-label', `${i + 1} de 5, ${n.nome}`); b.tabIndex = i ? -1 : 0;
      b.addEventListener('click', () => escolher(i + 1));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pintar(i + 1); });
      grupo.appendChild(b); return b;
    });
    const pintar = (n) => { quadros.forEach((b, i) => b.classList.toggle('is-on', i < n)); grupo.dataset.n = n; };
    grupo.addEventListener('pointerleave', () => pintar(nota));
    grupo.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = Math.min(5, Math.max(1, nota + d)); escolher(n); quadros[n - 1].focus();
    });
    function escolher(n) {
      som.acordar(); nota = n; pintar(n); vibrar(8 + n * 3); nome.textContent = NOTAS[n - 1].nome; ao.textContent = NOTAS[n - 1].ao; ir.disabled = false;
      quadros.forEach((b, i) => {
        b.setAttribute('aria-checked', String(i === n - 1)); b.tabIndex = i === n - 1 ? 0 : -1; if (i >= n) return;
        som.estrela(i + 1, i * 0.07); if (!reduz() && b.animate) b.animate([{ transform: 'none' }, { transform: 'scale(1.22) rotate(-7deg)', offset: 0.4 }, { transform: 'none' }], { duration: 380, delay: i * 70, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      });
    }
    caixa.id = 'ntv-texto'; rot.htmlFor = caixa.id; caixa.rows = 3; caixa.maxLength = 600; caixa.enterKeyHint = 'enter'; ir.type = 'submit'; ir.disabled = true;
    f.append(marca(), el('h2', 'ntv-tit', 'Como foi a tua experiência?'), el('p', 'ntv-sub', `O nosso Natal, ${DIA}`), grupo, nome, ao, rot, caixa, ir);
    f.addEventListener('submit', (e) => { e.preventDefault(); if (nota && !feita) { feita = true; publicar(); } });
    corpo.replaceChildren(f);

    async function publicar() {
      const n = NOTAS[nota - 1], texto = caixa.value.trim(); caixa.blur(); som.encaixe(); vibrar([15, 40, 25]);
      f.classList.add('is-fora'); await o.sinal.esperar(reduz() ? 20 : 420); if (o.sinal.saiu) return;
      const p = el('div', 'ntv ntv--feita'), alto = el('div', 'ntv-total'), c = el('article', 'ntv-carta'), quem = el('div', 'ntv-quem'), dados = el('div'), resp = el('div', 'ntv-resp');
      alto.append(el('p', 'ntv-nome', n.nome), fila(nota, 'ntv-fila--g'), el('p', 'ntv-sub', `${nota},0 de 5, com base na única opinião que conta`));
      dados.append(el('b', '', QUEM), el('span', '', '1 avaliação')); quem.append(el('span', 'ntv-cara', QUEM[0]), dados);
      quem.append(fila(nota)); c.append(quem); if (texto) c.appendChild(el('p', 'ntv-dito', texto));
      resp.append(el('b', '', 'Resposta da loja'), el('p', '', n.resposta));
      p.append(marca(), alto, c, resp); p.tabIndex = -1; corpo.replaceChildren(p); corpo.scrollTop = 0; focar(p);
      o.onPublicar();
    }
  };
})();
