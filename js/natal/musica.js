/* ==========================================================================
   O NATAL, a música: o televisor antigo onde o YouTube toca, à vista, e a pauta
   de cada música (o que se ouve em cada instante), para a luz acertar nas notas.

   Natal.musica.tv()                    -> { c, vidro }: o televisor e o ecrã dele
   Natal.musica.leitor({ vidro, video, duracao, aviso, velocidade }) -> leitor
     tocar()  dentro de um toque: é o que deixa a música começar
     ir(seg)  baixa, salta para esse instante e volta a subir
     t()      segundos da música; 0 enquanto não começa
     modo     'parado' | 'espera' | 'yt' | 'mudo'   (sem YouTube, toca a música própria: js/natal/propria.js)
   Natal.musica.reverie / lala          -> { video, duracao, em(t) }
     em(t)    { nivel 0-1, n: ataques até aqui, idade: segundos desde o último, forca, altura }
   ========================================================================== */
(function () {
  'use strict';
  const { el, sprite } = window.Natal.pecas;

  /* ------------------------------------------------------------ as pautas */
  // cada ataque: centésimos desde o anterior . força 1-9 . altura 0-9; nível: um algarismo por meio segundo
  function pauta(ataques, nivel, repete) {
    let c = 0;
    const A = ataques.split(' ').map((s) => { const [d, f, a] = s.split('.').map(Number); c += d; return { t: c / 100, f: f / 9, a: a / 9 }; });
    const N = [...nivel].map((x) => x / 9), fim = 59.2;
    if (repete) { // a harmonia repete-se: o que vem depois do primeiro minuto é o que já se ouviu
      const base = A.filter((x) => x.t > fim - repete && x.t <= fim);
      while (A[A.length - 1].t > fim) A.pop();
      for (let k = 1; k < 3; k++) base.forEach((x) => A.push({ t: x.t + repete * k, f: x.f, a: x.a }));
      const n = Math.round(repete * 2); for (let i = N.length; i < 260; i++) N[i] = N[i - n];
    }
    return (t) => {
      const i = Math.max(0, t * 2 - 0.5), k = Math.floor(i), u = N[Math.min(k, N.length - 1)], v = N[Math.min(k + 1, N.length - 1)];
      let a = 0, b = A.length; while (a < b) { const m = (a + b) >> 1; if (A[m].t <= t) a = m + 1; else b = m; }
      const x = A[a - 1];
      return { nivel: u + (v - u) * (i - k), n: a, idade: x ? t - x.t : 9, forca: x ? x.f : 0, altura: x ? x.a : 0.5 };
    };
  }

  /* ---------------------------------------------------------- o televisor */
  function tv() {
    const d = sprite('nt-tv__desenho', 276, 214, `
<path d="M112 26L74 2M150 26L196 0" stroke="#8d8aa0" stroke-width="3" stroke-linecap="round"/><circle cx="74" cy="3" r="3.4" fill="#d9d6e6"/><circle cx="196" cy="3" r="3.4" fill="#d9d6e6"/>
<path d="M104 28Q131 14 158 28Z" fill="#a8967f"/><path d="M42 200L34 213M234 200L242 213" stroke="#7d6b5b" stroke-width="7" stroke-linecap="round"/>
<rect x="3" y="26" width="270" height="177" rx="17" fill="url(#nttv)"/><path d="M18 28.4H258Q270 28.4 270.4 42V180" stroke="#ffe9d2" stroke-width="2.4" fill="none" opacity=".9"/>
<rect x="11" y="33" width="254" height="147" rx="12" fill="#15191b" stroke="#a8967f" stroke-width="2.5"/>
<g stroke="#b3a089" stroke-width="2.2" stroke-linecap="round"><path d="M22 187l3 9M30 187l3 9M38 187l3 9M46 187l3 9M54 187l3 9"/></g>
<path d="M138 188c-3-5-10-2-7 4l7 7 7-7c3-6-4-9-7-4z" fill="#c8627a"/><circle cx="246" cy="191" r="6" fill="#d2c1a5" stroke="#a8957f" stroke-width="1.2"/><circle cx="228" cy="191" r="2.6" fill="#7fe39b"/>`,
    '<linearGradient id="nttv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e5ce"/><stop offset=".55" stop-color="#e2d3b8"/><stop offset="1" stop-color="#cbb99f"/></linearGradient>');
    const c = el('div', 'nt-tv'), vidro = el('div', 'nt-tv__ecra');
    c.append(d, vidro); return { c, vidro };
  }

  /* ------------------------------------------------------------- o leitor */
  function leitor(o) {
    const vel = o.velocidade || 1, aviso = o.aviso, soltar = [];
    let yt = null, pronto = false, falhou = false, estado = -1, quer = false, fechado = false, desde = 0, parado = 0, nossaVez = false;
    let base = 0, quando = 0, mostra = 0, volume = 0, alvo = 65, baixar = 0, reserva = null, escondida = 0, indo = null, calou = false;
    const L = { modo: 'parado', duracao: o.duracao, aoMudo: null, tocar, t, mudo, ir, calar, fechar, get acabou() { return L.modo === 'yt' && estado === 0; } };

    const falha = () => { if (falhou || fechado) return; falhou = true; if (quer) mudo(); };
    function criar() {
      if (fechado) return;
      const a = el('div'); o.vidro.appendChild(a);
      try {
        yt = new window.YT.Player(a, { width: '100%', height: '100%', videoId: o.video, playerVars: { playsinline: 1, rel: 0, origin: location.origin },
          events: { onReady: () => { pronto = true; if (quer) arrancar(); }, onStateChange: (e) => { estado = e.data; }, onError: falha } });
      } catch (x) { falha(); }
    }
    if (/^https?:/.test(location.protocol)) {
      // o main.js pode já ter pedido a API: espera-se por ela sem mexer no aviso dele
      if (!(window.YT && window.YT.Player) && !document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const s = el('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; s.onerror = falha; document.head.appendChild(s);
      }
      const q0 = Date.now(), espera = setInterval(() => {
        if (window.YT && window.YT.Player) { clearInterval(espera); criar(); } else if (Date.now() - q0 > 9000) { clearInterval(espera); falha(); }
      }, 150);
      soltar.push(() => clearInterval(espera));
      const lim = setTimeout(() => { if (!pronto) falha(); }, 16000); soltar.push(() => clearTimeout(lim));
    } else falhou = true;

    function arrancar() { try { yt.setVolume(0); yt.playVideo(); } catch (x) { falha(); } }
    function tocar() {
      if (quer) return;
      quer = true; desde = Date.now(); L.modo = 'espera';
      if (falhou) mudo(); else if (pronto) arrancar();
    }
    function mudo() {
      if (L.modo === 'mudo' || fechado) return;
      t(); base = mostra; quando = performance.now(); L.modo = 'mudo';
      if (yt) { try { yt.destroy(); } catch (x) { /* */ } yt = null; }
      if (aviso) { aviso.replaceChildren(); delete aviso.dataset.k; }
      // sem YouTube não há silêncio: toca a música do próprio site
      if (vel === 1 && o.propria && window.Natal.propria) { try { reserva = window.Natal.propria(o.propria, { volume: 0.7, desde: base }); } catch (x) { console.warn('Natal, música:', x); } }
      if (L.aoMudo) L.aoMudo();
    }
    const dizer = (txt) => { if (!aviso || aviso.dataset.k === txt) return; aviso.dataset.k = txt; aviso.replaceChildren(document.createTextNode(txt)); };
    // o YouTube só diz as horas de vez em quando: entre duas respostas conta-se aqui, e nunca se anda para trás
    function t() {
      // o browser não deixou soar: o tempo corre na mesma
      if (document.hidden) escondida = performance.now(); else if (reserva && L.modo === 'mudo' && performance.now() - escondida > 2500 && performance.now() - quando > 2500 && reserva.t() < base + 0.05) { reserva.fechar(); reserva = null; quando = performance.now(); }
      if (L.modo === 'mudo') mostra = Math.min(o.duracao, Math.max(mostra, reserva ? reserva.t() : base + (performance.now() - quando) / 1000 * vel));
      else if (L.modo === 'yt') {
        const e = estado === 1 ? base + Math.min(1.5, (performance.now() - quando) / 1000) : base;
        if (e > mostra || mostra - e > 1.5) mostra = e;
        if (estado === 0 && indo === null) mostra = L.duracao;
      }
      return mostra;
    }
    const relogio = setInterval(() => {
      if (document.hidden) { escondida = performance.now(); if (parado) parado = Date.now(); desde = Math.max(desde, Date.now() - 1); }
      if (!yt || !pronto || !quer) return;
      let d = 0, ct = 0; try { d = yt.getDuration() || 0; ct = yt.getCurrentTime() || 0; } catch (x) { /* */ }
      const nossa = d > 0 && Math.abs(d - o.duracao) < 5; // antes pode vir um anúncio
      if (L.modo === 'espera' && estado === 1 && nossa) { L.modo = 'yt'; L.duracao = d; base = ct; quando = performance.now(); }
      if (L.modo === 'yt') {
        if (indo !== null && Math.abs(ct - indo) < 4) indo = null;
        if (indo === null && nossa && Math.abs(ct - base) > 0.001) { base = ct; quando = performance.now(); }
        if (volume !== alvo) { volume += Math.sign(alvo - volume) * Math.min(Math.abs(alvo - volume), baixar || 4); try { yt.setVolume(Math.round(volume)); if (!volume) yt.pauseVideo(); } catch (x) { /* */ } }
      }
      if (estado === 1 || estado === 0) { parado = 0; if (aviso && aviso.dataset.k) { aviso.replaceChildren(); delete aviso.dataset.k; } } else if (alvo) {
        parado = parado || Date.now(); const q = Date.now() - Math.max(parado, desde);
        if (q > 8000 && L.modo === 'espera' && !document.hidden) mudo(); else if (q > 2500) dizer('Toca no ▶ do televisor para ouvires a música.');
      }
    }, 60);
    const visto = () => { if (!yt || L.modo !== 'yt') return; try { if (document.hidden) { nossaVez = estado === 1; yt.pauseVideo(); } else if (nossaVez) yt.playVideo(); } catch (x) { /* */ } };
    document.addEventListener('visibilitychange', visto); soltar.push(() => document.removeEventListener('visibilitychange', visto));
    async function ir(seg) {
      const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
      if (L.modo === 'yt') {
        alvo = 1; baixar = 5; await espera(950); if (fechado || calou || L.modo !== 'yt') return;
        indo = seg; try { yt.seekTo(seg, true); yt.playVideo(); } catch (x) { /* */ }
        setTimeout(() => { indo = null; }, 5000); base = mostra = seg; quando = performance.now(); alvo = 65; baixar = 2;
      } else if (L.modo === 'mudo') {
        if (reserva) { reserva.calar(0.9); await espera(950); if (fechado || calou) return; reserva = window.Natal.propria(o.propria, { volume: 0.7, desde: seg }); }
        base = mostra = seg; quando = performance.now();
      }
    }
    function calar(seg) { calou = true; if (reserva) reserva.calar(seg || 3); alvo = 0; baixar = 65 / ((seg || 3) / 0.06); }
    function fechar() { if (fechado) return; fechado = true; clearInterval(relogio); soltar.forEach((f) => f()); if (reserva) reserva.fechar(); if (yt) { try { yt.destroy(); } catch (x) { /* */ } yt = null; } }
    return L;
  }

  window.Natal.musica = {
    tv, leitor,
    // «Floating in Reverie», mais lenta: um acorde a cada 4,86 s, a partir de 0,86
    reverie: { video: 'bQE2ptNiQ9s', duracao: 124, em: pauta('86.9.1 44.4.3 40.2.6 34.9.5 78.9.5 42.6.9 78.5.3 82.3.2 80.7.1 42.5.2 74.8.3 42.3.2 36.9.4 42.9.0 38.2.5 38.2.3 42.2.0 38.2.2 38.3.5 48.4.0 80.2.4 38.7.6 76.8.7 44.9.6 74.3.8 42.2.6 42.2.2 82.9.0 16.3.4 62.5.2 38.8.5 78.7.4 38.9.6 78.4.4 38.8.5 80.2.3 38.5.6 84.2.3 30.2.8 42.2.2 36.4.5 96.2.8 30.2.0 30.2.4 30.2.0 48.2.3 38.4.0 84.4.2 34.4.8 42.2.4 36.3.4 20.2.8 20.4.0 64.3.7 54.3.3 128.4.4 106.4.6 48.2.4 32.3.7 42.5.6 34.2.2 44.2.5 32.2.1 120.9.6 78.2.1 36.9.9 80.2.1 36.9.9 80.3.4 42.3.0 22.2.4 248.3.1 42.4.2 36.2.5 40.7.4 78.2.3 36.3.0 38.4.3 40.2.6 40.3.4 76.3.3 38.2.1 78.3.5 58.2.6 92.2.0 40.2.5 36.3.4 18.3.7 16.3.0 40.4.2 36.3.5 40.3.0 40.3.4 36.2.2 36.3.6 42.4.1 32.4.6 42.4.7 34.2.2 38.2.0 38.2.7 38.3.4 38.3.4 36.5.7 40.2.3 40.3.2 36.5.7 42.3.2 38.3.4 18.3.6 16.6.7 42.2.3 16.2.1 18.3.7 38.3.7 34.3.3 38.3.2 38.3.1 78.5.5 36.7.7', '01334544533565658667566767667777687889866556655557757766866677875777666666665754456576766698999778867978889988877788977', 38.9) },
    // «Mia & Sebastian’s Theme»: frases soltas de piano até aos 54 s, e depois abre
    lala: { video: '6HvJnBpplPc', duracao: 105.8, em: pauta('52.4.5 42.2.4 40.2.4 94.4.6 36.2.0 272.4.3 44.3.8 36.4.2 32.3.0 30.2.4 28.4.6 42.3.3 84.2.6 86.2.6 192.4.3 46.3.4 38.3.4 32.5.7 30.3.3 28.4.8 36.3.5 72.2.4 234.4.3 46.4.4 34.5.2 32.2.5 30.2.0 38.3.6 46.3.3 92.5.4 282.5.2 46.7.6 36.4.4 28.4.7 30.3.7 28.4.6 38.3.5 70.3.1 78.2.3 90.4.3 44.5.4 32.3.7 28.9.7 28.4.6 28.4.6 36.3.3 72.3.4 88.2.6 118.4.5 48.8.9 34.6.4 32.5.7 28.4.6 28.2.4 36.4.5 66.2.4 84.3.2 100.6.3 40.7.6 36.6.7 32.2.0 28.4.7 30.3.6 40.5.5 90.7.4 44.9.6 34.7.8 32.5.7 44.6.5 46.4.5 36.5.7 30.3.5 26.9.2 28.6.7 30.7.6 68.4.5 66.6.4 76.5.0 38.9.5 34.6.7 28.8.5 30.3.3 28.4.7 32.8.6 62.8.2 80.3.7 90.9.0 46.9.5 34.6.2 28.6.5 28.6.7 28.5.7 30.8.1 64.4.4 74.6.4 90.8.5 94.9.1 56.9.6 56.9.6 56.8.4 60.9.3 78.9.5 44.8.5 30.9.1 28.5.6 24.7.5 26.4.9 32.8.7 42.2.5 30.7.6', '03322321101223222111113334422111333322121111234443322334532221135545423245655246766965332589823224788632538467986399995') },
  };
})();
