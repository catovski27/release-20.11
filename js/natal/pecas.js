/* ==========================================================================
   O NATAL, as peças comuns: elementos, aguarela, sons e vibração.
   Os outros ficheiros desta pasta juntam-se a window.Natal; o js/natal/natal.js liga tudo.
   ========================================================================== */
(function () {
  'use strict';

  const reduz = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const botao = (c, txt) => { const b = el('button', c, txt); b.type = 'button'; return b; };
  const focar = (e) => { try { e.focus({ preventScroll: true }); } catch (x) { /* */ } };
  const f1 = (n) => Math.round(n * 10) / 10;
  const ler = (b) => new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));

  // a mesma aguarela dos objetos da mesa: contorno a tremer e grão de papel.
  // só em desenhos parados: o que se mexe é o elemento à volta, para o telemóvel não repintar o filtro
  const filtro = (id, x, y, w, h, tremor) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="${tremor || 3}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.84  0 0 0 0 0.86  0 0 0 0 1" result="gc"/>
<feColorMatrix in="g" type="luminanceToAlpha" result="ga"/>
<feComposite in="gc" in2="ga" operator="in" result="g2"/><feComposite in="g2" in2="d" operator="in" result="g3"/>
<feBlend in="g3" in2="d" mode="multiply" result="b"/><feComposite in="b" in2="d" operator="in"/></filter>`;

  // um desenho em aguarela, num <svg> próprio: sprite('nt-chave', 120, 60, '<path .../>')
  let serie = 0;
  function sprite(classe, w, h, dentro, defs) {
    const id = 'ntp' + (++serie), d = el('span', 'nt-sprite ' + (classe || ''));
    d.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible" aria-hidden="true" focusable="false"><defs>${filtro(id, -14, -14, w + 28, h + 28)}${defs || ''}</defs><g filter="url(#${id})">${dentro}</g></svg>`;
    return d;
  }

  /* --------------------------------------------------------------- os sons */
  // feitos na hora (Web Audio), baixinhos; só existem depois de ela tocar em alguma coisa
  let ctx = null, saida = null;
  function audio() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      try { ctx = new A(); saida = ctx.createGain(); saida.gain.value = 0.5; saida.connect(ctx.destination); } catch (x) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tom(freq, dur, vol, tipo, quando, ate) {
    const c = audio(); if (!c) return;
    const t = c.currentTime + (quando || 0), o = c.createOscillator(), g = c.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.05);
  }
  let ruidoBuf = null;
  function ruido(dur, vol, corte, quando, tipo) {
    const c = audio(); if (!c) return;
    if (!ruidoBuf) { ruidoBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + (quando || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = ruidoBuf; f.type = tipo || 'bandpass'; f.frequency.value = corte; f.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(saida); s.start(t, Math.random() * 0.4, dur + 0.05);
  }
  const NOTAS = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5]; // pentatónica: soa sempre bem
  const som = {
    acordar: audio,
    tique() { ruido(0.03, 0.22, 3200); tom(1900, 0.025, 0.05, 'square'); },
    puxao() { tom(120, 0.16, 0.35, 'triangle', 0, 70); ruido(0.09, 0.3, 900); },
    corda() { ruido(0.07, 0.3, 900); tom(150, 0.12, 0.3, 'triangle', 0, 75); [[2350, 0.05], [2960, 0.08], [3520, 0.11]].forEach(([f, q]) => tom(f, 0.2, 0.05, 'sine', q)); }, // o puxão e três guizos, num terço de segundo
    encaixe() { tom(220, 0.12, 0.3, 'triangle', 0, 150); ruido(0.05, 0.35, 2100); },
    racha() { ruido(0.12, 0.5, 2600); ruido(0.07, 0.4, 5200, 0.05); tom(180, 0.14, 0.25, 'sawtooth', 0, 60); },
    parte() { for (let i = 0; i < 7; i++) ruido(0.14, 0.5 - i * 0.05, 1200 + Math.random() * 4200, i * 0.055 + Math.random() * 0.03); tom(95, 0.6, 0.5, 'triangle', 0, 38); [0.55, 0.72, 0.95, 1.05].forEach((q) => tom(900 + Math.random() * 1400, 0.09, 0.07, 'triangle', q)); },
    abre() { som.encaixe(); tom(330, 0.5, 0.12, 'sine', 0.1); [0, 2, 4, 7].forEach((n, i) => som.estrela(n, 0.18 + i * 0.09)); },
    estrela(n, quando) { const f = NOTAS[(n || 0) % NOTAS.length], q = quando || 0; tom(f, 1.6, 0.16, 'sine', q); tom(f * 2, 0.9, 0.05, 'sine', q); tom(f * 3.01, 0.35, 0.025, 'sine', q); },
    sopro(dur) { ruido(dur || 0.6, 0.12, 700, 0, 'lowpass'); },
  };
  const vibrar = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (x) { /* */ } };

  // esperar(ms, sinal): resolve ao fim do tempo, ou já se ela saltar (sinal.saltar()) ou sair (sinal.sair())
  function sinal() {
    const presos = new Set(); let saiu = false;
    const s = {
      get saiu() { return saiu; },
      esperar(ms) { return new Promise((ok) => { if (saiu) return; let t; const fim = () => { clearTimeout(t); presos.delete(fim); if (!saiu) ok(); }; t = setTimeout(() => { if (document.hidden) document.addEventListener('visibilitychange', fim, { once: true }); else fim(); }, ms); /* com o ecrã apagado, espera por ela */ presos.add(fim); s._t = t; }); },
      saltar() { [...presos].forEach((f) => f()); },
      sair() { saiu = true; presos.clear(); },
    };
    return s;
  }

  window.Natal = { pecas: { reduz, el, botao, focar, f1, ler, filtro, sprite, som, vibrar, sinal } };
})();
