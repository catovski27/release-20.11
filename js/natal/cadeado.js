/* ==========================================================================
   O CADEADO de latão, pendurado no cordel. Quatro rodas que se giram com o
   dedo, com o rato ou com as setas; só se confirma no botão.

   Natal.cadeado(sitio, { codigo, dicas, sinal, onCerta }) -> Promise
     codigo   -> a resposta, com quatro algarismos
     dicas    -> frases para as tentativas erradas; a última fica para depois de partir
     livre    -> as quatro rodas soltas de uma vez e sem se partir; avaliar(valor) diz o que está mal
     tons     -> três cores para o corpo, da luz para a sombra
     onCerta  -> função assíncrona chamada por cada roda que acerta (0 a 3)
   Uma roda de cada vez: as outras estão tapadas por uma chapa de latão, que só
   se abre quando a anterior acerta e a sua cena acaba. Três erros partem tudo.
   ========================================================================== */
(function () {
  'use strict';
  const { reduz, el, botao, focar, f1, sprite, filtro, som, vibrar } = window.Natal.pecas;
  const PASSO = 36; // graus entre dois algarismos: dez à volta

  function desenho(tons) {
    const [c1, c2, c3] = tons || ['#f2cd78', '#d4a04a', '#a56a34'];
    // corpo de latão gasto, com rebites e uma placa escura onde assentam as rodas
    const corpo = sprite('nt-cad__corpo', 300, 214, `
<path d="M26 12Q150 2 274 12Q292 16 292 40L288 176Q284 204 256 207Q150 215 44 207Q16 204 12 176L8 40Q8 16 26 12Z" fill="url(#ntcl)" stroke="#5d3b2c" stroke-width="3"/>
<path d="M22 24Q150 13 278 24" stroke="#ffeeb8" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
<path d="M18 176Q24 196 48 199Q150 207 252 199Q276 196 282 176" stroke="#6f4326" stroke-width="7" opacity=".4" fill="none"/>
<path d="M30 60Q60 40 52 92Q44 130 28 128Z" fill="#fff3c4" opacity=".17"/><path d="M240 150Q276 140 270 178Q250 196 226 190Z" fill="#7a4a2a" opacity=".22"/>
<path d="M27 40H273Q279 40 279 46V160Q279 166 273 166H27Q21 166 21 160V46Q21 40 27 40Z" fill="#3a2a35" stroke="#5d3b2c" stroke-width="2.5"/>
${[[24, 26], [276, 26], [30, 187], [270, 187]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#b98236" stroke="#5d3b2c" stroke-width="1.5"/><path d="M${x - 3.5} ${y - 2}L${x + 3.5} ${y + 2}" stroke="#5d3b2c" stroke-width="1.6"/>`).join('')}
<path d="M112 186q9-9 19 0q-9 9-19 0M169 186q9-9 19 0q-9 9-19 0M137 186h26" stroke="#7a4c22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<path d="M150 178c-4-6-13-2-9 5l9 9 9-9c4-7-5-11-9-5z" fill="#b52f4e" stroke="#7a1f3a" stroke-width="1.2"/>`,
    `<linearGradient id="ntcl" x1="0" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".45" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>`);
    // a perna da esquerda é mais comprida: ao abrir fica presa no corpo, e o arco roda nela
    const arco = sprite('nt-cad__arco', 180, 190, `
<path d="M26 188V74C26 6 154 6 154 74V128" fill="none" stroke="#4d4a63" stroke-width="27"/>
<path d="M26 188V74C26 6 154 6 154 74V128" fill="none" stroke="#a9adc6" stroke-width="22"/>
<path d="M19 186V72C20 14 100 6 132 34" fill="none" stroke="#eef0fb" stroke-width="5" opacity=".75" stroke-linecap="round"/>
<path d="M162 128V80C160 56 150 44 140 38" fill="none" stroke="#6d6c8d" stroke-width="5" opacity=".7"/>`);
    return { corpo, arco };
  }

  // rachas no vidro da roda: uma por cada erro
  const RACHAS = ['M8 10L24 34L18 52L34 70', 'M56 118L38 92L46 78L30 66L34 70M38 92L20 98M24 34L44 26'];

  function roda(i, aoMexer) {
    const r = el('div', 'nt-roda'); r.tabIndex = 0;
    r.setAttribute('role', 'spinbutton'); r.setAttribute('aria-label', `Algarismo ${i + 1} de 4`);
    r.setAttribute('aria-valuemin', '0'); r.setAttribute('aria-valuemax', '9'); r.setAttribute('aria-valuenow', '0');
    const tambor = el('div', 'nt-roda__tambor'); tambor.setAttribute('aria-hidden', 'true');
    for (let n = 0; n < 10; n++) { const f = el('span', 'nt-roda__face', String(n)); f.style.setProperty('--n', n); tambor.appendChild(f); }
    const vidro = el('span', 'nt-roda__vidro'); vidro.innerHTML = `<svg viewBox="0 0 64 128" preserveAspectRatio="none" aria-hidden="true">${RACHAS.map((d) => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;
    r.append(tambor, vidro);

    // ang cresce quando o número sobe; o algarismo é ang/36
    let ang = 0, vel = 0, quadro = 0, ultimo = 0, presa = false, dedo = false, y0 = 0, yA = 0, tA = 0, andou = 0;
    const valor = () => ((Math.round(ang / PASSO) % 10) + 10) % 10;
    function pintar() {
      tambor.style.transform = `translateZ(calc(var(--raio) * -1)) rotateX(${f1(ang)}deg)`;
      const v = Math.round(ang / PASSO);
      if (v !== ultimo) { ultimo = v; som.tique(); vibrar(6); r.setAttribute('aria-valuenow', valor()); if (!api.tocada) api.tocada = true; aoMexer(); }
    }
    function assentar(alvo) {
      cancelAnimationFrame(quadro);
      if (reduz()) { ang = alvo; pintar(); return; }
      const ciclo = () => { // mola curta: passa um nada e encaixa
        vel += (alvo - ang) * 0.16; vel *= 0.66; ang += vel;
        if (Math.abs(alvo - ang) < 0.15 && Math.abs(vel) < 0.15) { ang = alvo; vel = 0; pintar(); return; }
        pintar(); quadro = requestAnimationFrame(ciclo);
      };
      quadro = requestAnimationFrame(ciclo);
    }
    const girar = (n) => { if (!presa) assentar((Math.round(ang / PASSO) + n) * PASSO); };
    r.addEventListener('pointerdown', (e) => {
      if (presa || !e.isPrimary || e.button > 0) return;
      dedo = true; andou = 0; vel = 0; y0 = yA = e.clientY; tA = e.timeStamp; cancelAnimationFrame(quadro); som.acordar();
      try { r.setPointerCapture(e.pointerId); } catch (x) { /* */ }
      r.classList.add('is-dedo');
    });
    r.addEventListener('pointermove', (e) => {
      if (!dedo || !e.isPrimary) return;
      const g = -(e.clientY - yA) * PASSO / (r.offsetHeight * 0.36), dt = Math.max(1, e.timeStamp - tA);
      ang += g; vel = 0.6 * vel + 0.4 * (g / dt * 16); andou = Math.max(andou, Math.abs(e.clientY - y0)); yA = e.clientY; tA = e.timeStamp; pintar();
    });
    const largar = (e) => {
      if (!dedo || !e.isPrimary) return;
      dedo = false; r.classList.remove('is-dedo');
      if (e.type === 'pointerup' && andou < 6) { // toque simples: metade de cima recua, metade de baixo avança
        const c = r.getBoundingClientRect(); girar(e.clientY < c.top + c.height / 2 ? -1 : 1); return;
      }
      if (e.timeStamp - tA > 90) vel = 0;
      const impulso = Math.max(-150, Math.min(150, vel * 5)); vel = Math.max(-20, Math.min(20, vel));
      assentar(Math.round((ang + impulso) / PASSO) * PASSO);
    };
    r.addEventListener('pointerup', largar); r.addEventListener('pointercancel', largar);
    let soma = 0;
    r.addEventListener('wheel', (e) => { e.preventDefault(); soma += e.deltaY; if (Math.abs(soma) >= 40) { girar(soma > 0 ? 1 : -1); soma = 0; } }, { passive: false });
    r.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') girar(1); else if (e.key === 'ArrowDown') girar(-1);
      else if (/^\d$/.test(e.key)) { if (!presa) { let d = +e.key - valor(); if (d > 5) d -= 10; if (d < -5) d += 10; if (d) girar(d); else api.tocada = true; }  }
      else return;
      e.preventDefault();
    });
    const api = {
      el: r, tocada: false, erros: 0, valor: () => { return valor(); },
      assentada: () => !dedo && Math.abs(vel) < 0.2 && Math.abs(ang / PASSO - Math.round(ang / PASSO)) < 0.01,
      prender() { presa = true; r.classList.add('is-certa'); r.setAttribute('aria-disabled', 'true'); },
      parar(p) { if (!r.classList.contains('is-certa')) presa = p; },
      errar() { api.erros++; r.dataset.erros = api.erros; },
      fora() { cancelAnimationFrame(quadro); },
      get presa() { return r.classList.contains('is-certa'); },
      tapar() { presa = true; r.classList.add('is-tapada'); r.tabIndex = -1; r.setAttribute('aria-disabled', 'true'); },
      destapar() { presa = false; r.classList.remove('is-tapada'); r.tabIndex = 0; r.removeAttribute('aria-disabled'); },
    };
    tambor.style.transform = 'translateZ(calc(var(--raio) * -1)) rotateX(0deg)';
    return api;
  }

  // o cadeado aos bocados: cada peça cai com a sua gravidade
  function cair(cad) {
    if (reduz()) { cad.classList.add('is-partido'); return; }
    const alvos = [...cad.querySelectorAll('.nt-roda, .nt-cad__arco, .nt-cad__corpo')];
    alvos.forEach((p, i) => {
      const roda = p.classList.contains('nt-roda'), x = (Math.random() - 0.5) * (roda ? 420 : 160), g = (Math.random() - 0.5) * (roda ? 900 : 90), salto = roda ? -60 - Math.random() * 90 : -8;
      p.animate([
        { transform: 'none', easing: 'cubic-bezier(.2,.6,.5,1)' },
        { transform: `translate(${f1(x * 0.35)}px, ${f1(salto)}px) rotate(${f1(g * 0.3)}deg)`, offset: 0.24, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: `translate(${f1(x)}px, ${window.innerHeight}px) rotate(${f1(g)}deg)` },
      ], { duration: 1150 + Math.random() * 500, delay: roda ? i * 45 : 130 + i * 30, fill: 'both' });
    });
    // lascas de latão
    for (let i = 0; i < 26; i++) {
      const l = el('i', 'nt-lasca'); cad.appendChild(l);
      l.style.cssText = `left:${15 + Math.random() * 70}%;top:${45 + Math.random() * 35}%;width:${f1(4 + Math.random() * 11)}px;height:${f1(3 + Math.random() * 7)}px`;
      const x = (Math.random() - 0.5) * 520, y = -90 - Math.random() * 190;
      l.animate([{ transform: 'none', easing: 'cubic-bezier(.1,.7,.5,1)' }, { transform: `translate(${f1(x * 0.5)}px,${f1(y)}px) rotate(${f1(x)}deg)`, offset: 0.3, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${f1(x)}px,${window.innerHeight}px) rotate(${f1(x * 3)}deg)` }], { duration: 1300 + Math.random() * 700, fill: 'both' });
    }
    cad.classList.add('is-a-cair');
  }

  window.Natal.cadeado = function (sitio, cfg) {
    const { codigo, dicas, sinal } = cfg;
    let pistaExtra = '';
    return new Promise((feito) => {
      montar();
      function montar() {
        const cad = el('div', 'nt-cad'); cad.setAttribute('role', 'group'); cad.setAttribute('aria-label', 'Cadeado com quatro rodas');
        const d = desenho(cfg.tons), rodas = el('div', 'nt-cad__rodas'), caixa = el('div', 'nt-cad__caixa');
        const dica = el('p', 'nt-cad__dica', pistaExtra || (cfg.livre ? '' : 'Quatro pistas, quatro algarismos. Qual é o primeiro?')); dica.setAttribute('role', 'status');
        const puxar = botao('nt-cad__puxar', cfg.livre ? 'abrir' : 'selecionar');
        const rs = [0, 1, 2, 3].map((i) => roda(i, () => cad.classList.add('is-mexida')));
        rodas.append(...rs.map((r) => r.el));
        d.corpo.appendChild(rodas); caixa.append(d.arco, d.corpo); cad.append(caixa, puxar, dica);
        sitio.replaceChildren(cad);
        setTimeout(() => focar(window.matchMedia('(pointer: fine)').matches ? rs[0].el : cad), 50);
        if (!cfg.livre) rs.slice(1).forEach((r) => r.tapar());
        let vez = 0;
        const dizer = (t) => { dica.textContent = ''; requestAnimationFrame(() => { dica.textContent = t; }); };
        const anima = (e, k, o) => (reduz() || !e.animate ? Promise.resolve() : e.animate(k, o).finished.catch(() => {}));
        let ocupado = false, tentativas = 0;

        puxar.addEventListener('click', async () => {
          if (ocupado) return;
          som.acordar();
          const r = rs[vez];
          if (cfg.livre) { todas(); return; }
          if (!r.tocada) { dizer('Desliza a roda até ao algarismo que queres.'); anima(r.el, [{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 260 }); return; }
          ocupado = true; puxar.disabled = true; dica.textContent = '';
          r.parar(true);
          for (let n = 0; n < 40 && !r.assentada(); n++) await sinal.esperar(30);
          som.puxao(); vibrar(25);
          await anima(caixa, [{ transform: 'none' }, { transform: 'translateY(26px) scaleY(1.02)', offset: 0.4, easing: 'ease-in' }, { transform: 'translateY(-5px)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
          await sinal.esperar(reduz() ? 60 : 330);
          if (String(r.valor()) !== codigo[vez]) {
            r.errar(); som.racha(); vibrar([12, 30, 20]);
            await anima(r.el, [{ transform: 'none' }, { transform: 'translate(-3px,2px) rotate(-2deg)' }, { transform: 'translate(4px,-1px) rotate(2deg)' }, { transform: 'none' }], { duration: 240 });
            if (r.erros >= 3) { await partir(); return; }
            dizer(dicas[Math.min(r.erros - 1, dicas.length - 2)] + (r.erros === 2 ? ' Cuidado: mais um erro e parte-se.' : ''));
            r.parar(false); ocupado = false; puxar.disabled = false; return;
          }
          r.prender(); som.encaixe(); som.estrela(vez * 2, 0.05); vibrar(18);
          await sinal.esperar(reduz() ? 200 : 650);
          cad.classList.add('is-longe');
          await cfg.onCerta(vez);
          if (sinal.saiu) return;
          cad.classList.remove('is-longe');
          await sinal.esperar(reduz() ? 60 : 500);
          if (++vez < 4) { // a chapa da roda seguinte abre-se
            rs[vez].destapar(); som.encaixe(); vibrar(12);
            dizer(['', 'Certo! E o segundo algarismo, qual é?', 'Já vais a meio. E o terceiro?', 'Só falta um. Qual é o último?'][vez]);
            focar(window.matchMedia('(pointer: fine)').matches ? rs[vez].el : cad);
            ocupado = false; puxar.disabled = false; return;
          }
          // abriu
          som.abre(); vibrar([20, 60, 40]); cad.classList.add('is-aberto');
          await sinal.esperar(reduz() ? 700 : 2100);
          rs.forEach((r) => r.fora()); feito();
        });

        // as quatro de uma vez: ou abre, ou abana
        async function todas() {
          if (!rs.some((r) => r.tocada)) { dizer('Desliza as rodas até à data.'); return; }
          ocupado = true; puxar.disabled = true; dica.textContent = ''; rs.forEach((r) => r.parar(true));
          for (let n = 0; n < 40 && !rs.every((r) => r.assentada()); n++) await sinal.esperar(30);
          const v = rs.map((r) => r.valor()).join(''); som.puxao(); vibrar(25);
          await anima(caixa, [{ transform: 'none' }, { transform: 'translateY(18px) scaleY(1.02)', offset: 0.4, easing: 'ease-in' }, { transform: 'translateY(-4px)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
          if (v !== codigo) {
            som.encaixe(); vibrar([12, 30, 20]); await anima(caixa, [0, -7, 7, -5, 4, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x * 0.25}deg)` })), { duration: 420 });
            dizer(cfg.avaliar(v)); rs.forEach((r) => r.parar(false)); ocupado = false; puxar.disabled = false; return;
          }
          for (let i = 0; i < 4; i++) { rs[i].prender(); som.encaixe(); som.estrela(i * 2, 0.04); vibrar(14); await sinal.esperar(reduz() ? 30 : 210); }
          som.abre(); vibrar([20, 60, 40]); cad.classList.add('is-aberto'); if (cfg.certo) dizer(cfg.certo);
          await sinal.esperar(reduz() ? 700 : 1900); rs.forEach((r) => r.fora()); feito();
        }

        async function partir() {
          // um instante parado, e só depois tudo cai
          await sinal.esperar(reduz() ? 100 : 520);
          som.parte(); vibrar([60, 40, 90, 60, 140]); cair(cad);
          puxar.remove(); if (cfg.onPartir) cfg.onPartir();
          await sinal.esperar(3600);
          pistaExtra = dicas[dicas.length - 1];
          dizer('Partiste-o.');
          await sinal.esperar(2600);
          const arranjar = botao('nt-voltar nt-cad__arranjar', 'arranjar o cadeado');
          arranjar.addEventListener('click', () => { som.encaixe(); montar(); if (cfg.onRecomecar) cfg.onRecomecar(); });
          cad.appendChild(arranjar); focar(arranjar);
        }
      }
    });
  };
})();
