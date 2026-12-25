/* ==========================================================================
   O NATAL, a música própria: a reserva para quando o YouTube não toca.
   Tudo é feito na hora (Web Audio), sem ficheiros e sem rede.

   Natal.propria(qual, { volume, desde }) -> { t, nivel, calar, fechar } ou null
     qual            'natal' (em ciclo) | 'reverie' (124 s) | 'lala' (105,8 s)
     volume          0 a 1 (1 por omissão); desde: segundos onde começa (0 por omissão);
                     ciclo: volta ao princípio quando acaba
     t()             segundos de música, contados desde o princípio dela; nunca anda para trás
     nivel(v, ms)    leva o volume até v
     calar(seg)      desce até ao silêncio e para (t() fica onde estava)
     fechar()        para já e solta tudo

   'natal' são melodias tradicionais, há muito do domínio público: Jingle Bells (1857),
   Deck the Halls e We Wish You a Merry Christmas. As outras duas são originais; só os
   instantes das notas soltas vêm das pautas do js/natal/musica.js, para a luz lhes acertar.
   ========================================================================== */
(function () {
  'use strict';

  const PI2 = Math.PI * 2, hz = (m) => 440 * Math.pow(2, (m - 69) / 12), lim = (x, a, b) => Math.min(b, Math.max(a, x));
  // sorte sempre igual: a música sai a mesma de todas as vezes
  const sorteio = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

  /* ------------------------------------------------------------- acordes */
  const PCS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const TIPOS = {
    '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], add9: [0, 2, 4, 7], m9: [0, 2, 3, 7, 10], maj9: [0, 2, 4, 7, 11],
    m6: [0, 3, 7, 9], '7sus': [0, 5, 7, 10], '9sus': [0, 2, 5, 7, 10], m7b5: [0, 3, 6, 10], madd9: [0, 2, 3, 7],
  };
  const pc = (s) => (PCS[s[0]] + (s[1] === 'b' ? 11 : s[1] === '#' ? 1 : 0)) % 12;
  function acorde(nome) {
    const [corpo, baixo] = nome.split('/'), r = /^([A-G][b#]?)(.*)$/.exec(corpo), f = pc(r[1]);
    return { pcs: TIPOS[r[2]].map((i) => (i + f) % 12), quinta: (f + TIPOS[r[2]].find((i) => i > 5 && i < 8)) % 12, baixo: baixo ? pc(baixo) : f, invertido: !!baixo };
  }
  const acima = (p, de) => de + ((p - de) % 12 + 12) % 12;                                  // a primeira nota p a partir de «de»
  const notas = (a, de, ate) => { const n = []; for (let m = de; m <= ate; m++) if (a.pcs.includes(m % 12)) n.push(m); return n; };

  /* ------------------------------------------------------------- timbres */
  // cada timbre é uma nota gravada em memória de 3 em 3 meios-tons, feita só quando é precisa
  const guardados = new Map();
  function parciais(c, taxa, dur, ataque, ps, extra) {
    const n = Math.floor(taxa * dur), b = c.createBuffer(2, n, taxa), E = b.getChannelData(0), D = b.getChannelData(1);
    ps.forEach((p) => {
      if (p.f > taxa * 0.42) return;
      const w = PI2 * p.f / taxa, cw = Math.cos(w), sw = Math.sin(w), d1 = Math.exp(-1 / (p.d * taxa)), d2 = Math.exp(-1 / (p.d * 3.4 * taxa));
      const ce = Math.cos(p.x || 0), se = Math.sin(p.x || 0);
      let x = 1, y = 0, e1 = p.a * (1 - (p.l || 0)), e2 = p.a * (p.l || 0);
      for (let i = 0; i < n; i++) {
        const e = e1 + e2; E[i] += y * e; D[i] += (y * ce + x * se) * e;
        const nx = x * cw - y * sw; y = x * sw + y * cw; x = nx; e1 *= d1; e2 *= d2;
      }
    });
    if (extra) extra(E, D, taxa);
    const na = Math.floor(ataque * taxa), nf = Math.floor(n * 0.2);
    for (let i = 0; i < na; i++) { const g = 0.5 - 0.5 * Math.cos(Math.PI * i / na); E[i] *= g; D[i] *= g; }
    for (let i = 0; i < nf; i++) { const g = i / nf; E[n - 1 - i] *= g; D[n - 1 - i] *= g; }
    return b;
  }
  const TIMBRES = {
    piano(c, m) { // cordas com alguma rigidez (parciais um pouco acima do sítio) e o feltro do martelo
      const f = hz(m), B = 0.00032 * Math.pow(f / 261, 1.1), T = lim(1.5 * Math.pow(261 / f, 0.62), 0.28, 3), ps = [], r = sorteio(m * 31 + 7);
      for (let k = 1; k <= 14; k++) {
        const a = Math.abs(Math.sin(k * Math.PI / 7.6)) / 0.45 / Math.pow(k, 1.55) * 0.3, fk = f * k * Math.sqrt(1 + B * k * k), d = T / (1 + 0.32 * (k - 1));
        ps.push({ f: fk, a: a * 0.72, d, l: 0.3, x: (r() - 0.5) * 1.1 });
        if (k < 6) ps.push({ f: fk * (1 + 0.00035 + r() * 0.0003), a: a * 0.28, d: d * 1.3, l: 0.4, x: (r() - 0.5) * 1.6 });
      }
      return parciais(c, 24000, lim(T * 4.5, 1.6, 6), 0.005, ps, (E, D, taxa) => {
        let v = 0; for (let i = 0; i < taxa * 0.06; i++) { v += (r() * 2 - 1 - v) * 0.09; const g = v * 0.16 * Math.exp(-i / (taxa * 0.011)); E[i] += g; D[i] += g; }
      });
    },
    caixa(c, m) { // a lâmina de uma caixinha de música
      const f = hz(m), T = lim(0.75 * Math.pow(1046 / f, 0.55), 0.3, 1.2), r = sorteio(m * 17 + 3);
      return parciais(c, 32000, 2.8, 0.0018, [
        { f, a: 0.36, d: T, l: 0.3, x: 0.3 }, { f: f * 1.0011, a: 0.12, d: T * 1.2, l: 0.3, x: -0.5 }, { f: f * 2.003, a: 0.075, d: T * 0.55, x: 0.6 },
        { f: f * 3.01, a: 0.035, d: T * 0.3, x: r() }, { f: f * 5.42, a: 0.04, d: 0.05, x: -r() }, { f: f * 8.9, a: 0.018, d: 0.02 }]);
    },
    baixo(c, m) {
      const f = hz(m);
      return parciais(c, 16000, 2.4, 0.012, [{ f, a: 0.5, d: 0.75, l: 0.2 }, { f: f * 2, a: 0.22, d: 0.5 }, { f: f * 3, a: 0.1, d: 0.32 }, { f: f * 4, a: 0.045, d: 0.2 }, { f: f * 5, a: 0.02, d: 0.12 }]);
    },
    guizo(c, m) { // muitas bolinhas de metal, cada uma na sua nota
      const r = sorteio(m * 97 + 11), ps = []; for (let i = 0; i < 13; i++) ps.push({ f: 4300 + r() * 6200, a: 0.03 + r() * 0.035, d: 0.03 + r() * 0.06, l: 0.12, x: r() * 3 });
      return parciais(c, 32000, 0.45, 0.003, ps, (E, D, taxa) => {
        let v = 0; for (let i = 0; i < taxa * 0.12; i++) { const n = r() * 2 - 1, g = (n - v) * 0.05 * Math.exp(-i / (taxa * 0.022)) * (0.6 + 0.4 * Math.sin(i / taxa * PI2 * 46)); v = n; E[i] += g; D[i] += g * 0.8; }
      });
    },
  };
  const base = (tipo, m) => (tipo === 'guizo' ? m : Math.round(m / 3) * 3);
  function amostra(c, tipo, m) {
    const k = tipo + base(tipo, m); let b = guardados.get(k);
    if (!b) { b = TIMBRES[tipo](c, base(tipo, m)); guardados.set(k, b); }
    return b;
  }
  const temAmostra = (e) => !TIMBRES[e.i] || guardados.has(e.i + base(e.i, e.m));

  const salas = new Map();
  function sala(c, seg) { // a sala: ruído que se apaga, com os agudos a irem-se embora primeiro
    const k = c.sampleRate + '/' + seg; if (salas.has(k)) return salas.get(k);
    const n = Math.floor(c.sampleRate * seg), b = c.createBuffer(2, n, c.sampleRate), r = sorteio(4242), pre = Math.floor(c.sampleRate * 0.014);
    for (let q = 0; q < 2; q++) {
      const d = b.getChannelData(q); let v = 0, w = 0;
      for (let i = pre; i < n; i++) { const x = (i - pre) / (n - pre), a = 0.62 * Math.pow(1 - x, 1.6) + 0.05; v += (r() * 2 - 1 - v) * a; w += (v - w) * 0.012; d[i] = (v - w) * Math.exp(-6.4 * x) * Math.min(1, (i - pre) / 500) * (1 - x); }
    }
    salas.set(k, b); return b;
  }

  /* ---------------------------------------------------------- as músicas */
  // um acontecimento: { t, i: instrumento, m: nota (ou ns: notas), v: força 0-1, d: duração, p: lado -1 a 1 }
  function folha() {
    const E = [], r = sorteio(20011);
    const poe = (i, t, m, v, d, p, solto) => E.push({ i, t: Math.max(0, t + (solto === 0 ? 0 : (r() - 0.5) * 0.014)), m, v: lim(v * (0.94 + r() * 0.12), 0.02, 1), d, p: p == null ? lim((m - 66) / 60, -0.4, 0.4) : p });
    const cordas = (t, ns, v, d, o) => E.push(Object.assign({ i: 'cordas', t, ns, v, d, sobe: 1.2, desce: 1.6, corte: 1100 }, o));
    return { E, poe, cordas, pronta: (dur, ciclo) => ({ E: E.sort((a, b) => a.t - b.t), dur, ciclo }) };
  }
  // «67:1.5 69:.5»: nota e tempos; 0 é pausa
  const linha = (s) => { let b = 0; return s.split(/[\s|]+/).filter(Boolean).map((x) => { const [m, d] = x.split(':').map(Number), n = { b, m, d }; b += d; return n; }); };
  const harmonia = (s) => { let b = 0; return s.split(/[\s|]+/).filter(Boolean).map((x) => { const [n, d] = x.split(':'), h = { b, d: Number(d), a: acorde(n) }; b += h.d; return h; }); };

  function fazerNatal() {
    const F = folha(), { poe, cordas } = F, T = 0.52, T3 = 0.45; let t = 0;
    const parte = (o) => { // uma canção: melodia na caixinha, o resto à volta
      const q = o.q, em = (b) => t + b * q, H = harmonia(o.harm), M = linha(o.mel), c = o.compasso;
      const total = H.reduce((s, h) => s + h.d, 0), ac = (b) => H.find((h) => b >= h.b - 0.01 && b < h.b + h.d - 0.01) || H[H.length - 1];
      M.forEach((n) => {
        if (!n.m) return;
        const forte = n.b % c === 0 ? 0.86 : 0.7, cheio = o.cheio && n.b >= o.cheio;
        poe('caixa', em(n.b), n.m + 12, forte, 2.8);
        if (cheio) { // da segunda vez vem com companhia: a oitava em baixo no piano e uma terceira do acorde
          poe('piano', em(n.b), n.m, forte * 0.5, n.d * q + 0.2);
          if (n.b % 1 === 0) { const abaixo = notas(ac(n.b).a, n.m - 9, n.m - 3).pop(); if (abaixo) poe('caixa', em(n.b), abaixo + 12, 0.3, 2); }
        }
      });
      H.forEach((h) => cordas(em(h.b), notas(h.a, 55, 67).slice(0, 4), o.cheio && h.b >= o.cheio ? 0.3 : 0.2, h.d * q, { sobe: 0.35, desce: 0.7, corte: 900 }));
      for (let b = 0; b < total; b++) {
        const h = ac(b).a, no = b % c, muda = H.some((x) => Math.abs(x.b - b) < 0.01), meio = notas(h, 59, 70).slice(0, 3);
        if (no === 0 || muda) poe('baixo', em(b), acima(h.baixo, 36), 0.62, q * (c === 3 ? 1.6 : 1.7), 0);
        else if (c === 4 && no === 2) poe('baixo', em(b), acima(h.quinta, 36), 0.45, q * 1.4, 0);
        if (c === 3 ? no > 0 : no % 2) meio.forEach((m) => poe('piano', em(b), m, 0.2, q * 0.7));
        poe('guizo', em(b), Math.floor(b) % 4, no === 0 ? 0.5 : 0.34, 0.45, 0.25);
        if (c === 4) poe('guizo', em(b + 0.5), 4 + (b % 2), 0.18, 0.45, -0.25);
      }
      t += total * q;
    };
    const passagem = (q, c, harm) => { const h = harmonia(harm), n = h.reduce((s, x) => s + x.d, 0); parte({ q, c, compasso: c, harm, mel: h.map((x) => { const a = notas(x.a, 62, 79); return Array.from({ length: x.d * 2 }, (_, i) => a[i % 8 < 5 ? i % 8 : 8 - i % 8] + ':.5').join(' '); }).join(' ') }); return n; };

    passagem(T, 4, 'Am7:4 D7:4');
    parte({ q: T, compasso: 4, cheio: 32, // Jingle Bells, em sol
      mel: `71:1 71:1 71:2 | 71:1 71:1 71:2 | 71:1 74:1 67:1.5 69:.5 | 71:4 | 72:1 72:1 72:1.5 72:.5 | 72:1 71:1 71:1 71:.5 71:.5 | 71:1 69:1 69:1 71:1 | 69:2 74:2
71:1 71:1 71:2 | 71:1 71:1 71:2 | 71:1 74:1 67:1.5 69:.5 | 71:4 | 72:1 72:1 72:1.5 72:.5 | 72:1 71:1 71:1 71:.5 71:.5 | 74:1 74:1 72:1 69:1 | 67:4`,
      harm: 'G:4 G:4 G:4 G:4 C:4 G:4 A7:4 D7:4 G:4 G:4 G:4 G:4 C:4 G:4 D7:4 G:4' });
    passagem(T, 4, 'G7:4');
    parte({ q: T, compasso: 4, cheio: 32, // Deck the Halls, em dó
      mel: `79:1.5 77:.5 76:1 74:1 | 72:1 74:1 76:1 72:1 | 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 | 72:1 71:1 72:2 | 79:1.5 77:.5 76:1 74:1 | 72:1 74:1 76:1 72:1 | 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 | 72:1 71:1 72:2
74:1.5 76:.5 77:1 74:1 | 76:1.5 77:.5 79:1 74:1 | 76:.5 78:.5 79:1 81:.5 83:.5 84:1 | 83:1 81:1 79:2 | 79:1.5 77:.5 76:1 74:1 | 72:1 74:1 76:1 72:1 | 81:.5 81:.5 81:.5 81:.5 79:1.5 77:.5 | 76:1 74:1 72:2`,
      harm: 'C:4 C:4 G7:2 C:2 C/G:1 G7:1 C:2 C:4 C:4 G7:2 C:2 C/G:1 G7:1 C:2 G7:4 C:3 G:1 C:2 D7:2 G:1 D7:1 G:2 C:4 C:4 F:2 C:2 C/G:1 G7:1 C:2' });
    passagem(T3, 3, 'C7:3');
    parte({ q: T3, compasso: 3, cheio: 26, // We Wish You a Merry Christmas, em fá
      mel: `0:2 72:1 | 77:1 77:.5 79:.5 77:.5 76:.5 | 74:1 74:1 74:1 | 79:1 79:.5 81:.5 79:.5 77:.5 | 76:1 72:1 72:1 | 81:1 81:.5 82:.5 81:.5 79:.5 | 77:1 74:1 72:.5 72:.5 | 74:1 79:1 76:1 | 77:2 72:1
77:1 77:1 77:1 | 76:2 76:1 | 77:1 76:1 74:1 | 72:2 79:1 | 81:1 79:1 77:1 | 84:1 72:1 72:.5 72:.5 | 74:1 79:1 76:1 | 77:3`,
      harm: 'C7:3 F:3 Bb:3 G7:3 C:3 A7:3 Dm:3 Gm:2 C7:1 F:3 F:3 C:3 G7:3 C:3 F:3 C7:3 Gm:2 C7:1 F:3' });
    return F.pronta(t, true);
  }

  // os ataques da pauta; sem ela, um gotejar regular
  function ataques(qual, dur) {
    const p = window.Natal.musica && window.Natal.musica[qual], A = [];
    if (!p) { for (let t = 0.9, i = 0; t < dur; t += 0.8, i++) A.push({ t, a: (i * 5 % 9) / 9, f: 0.5 }); return A; }
    let n = 0;
    for (let t = 0; t < dur; t += 0.02) { const e = p.em(t); if (e.n !== n) { n = e.n; A.push({ t: Math.max(0, t - e.idade), a: e.altura, f: e.forca }); } }
    return A;
  }
  // notas soltas nos ataques: a altura escolhe a nota dentro do acorde desse momento
  function soltas(F, A, H, de, ate, ganho) {
    let antes = 0;
    A.forEach((x) => {
      let k = 0; while (k + 1 < H.length && x.t >= H[k + 1].t - 0.12) k++;
      const ns = notas(H[k].a, de, ate); let j = Math.round(x.a * (ns.length - 1));
      if (ns[j] === antes) j += j ? -1 : 1; // não martela a mesma tecla
      antes = ns[j];
      const g = ganho(x.t); if (!g) return;
      F.poe('piano', x.t, antes, (0.26 + 0.5 * x.f) * g, Math.max(1.1, H[k].fim - x.t + 0.35), null, 0);
    });
  }

  function fazerReverie() {
    const F = folha(), { poe, cordas } = F, P = 4.86, T0 = 0.86, DUR = 124;
    const nomes = 'Dmaj9 Bm9 Gmaj9 A9sus F#m7 Gmaj7 Em9 A9sus Dmaj9 Bm9 Gmaj9 A9sus F#m7 Bm9 Em9 A9sus Gmaj9 A/G F#m7 Bm9 Gmaj9 Em9 A9sus Gmadd9 Dadd9'.split(' ');
    const H = nomes.map((n, k) => ({ t: T0 + k * P, fim: k === 24 ? DUR : T0 + (k + 1) * P, a: acorde(n) }));
    // o canto das cordas, uma nota longa por acorde, sempre a passo pequeno
    const canto = [0, 0, 0, 0, 73, 74, 71, 74, 76, 74, 71, 74, 76, 78, 79, 76, 78, 76, 73, 74, 71, 74, 71, 70, 69];
    soltas(F, ataques('reverie', 116.9), H, 62, 86, (t) => (t < 20 ? 0.8 : t < 98 ? 0.9 : t < 113 ? 0.72 : 0.5));
    H.forEach((h, k) => {
      const fim = k === 24, d = fim ? 3.6 : P, forca = [0.34, 0.42, 0.48, 0.54, 0.62, 0.48, 0.34][Math.min(6, k >> 2)];
      const b = acima(h.a.baixo, 38), meio = notas(h.a, 54, 69);
      cordas(h.t, [b + 12, ...meio.slice(0, 4)], forca, d, { sobe: k ? 1.3 : 0.7, desce: fim ? 2.6 : 2, corte: 700 + forca * 900 });
      // o acorde do piano abre-se devagar, de baixo para cima
      [b, acima(h.a.quinta, b + 5), ...meio.filter((_, i) => i % 2 === 0).slice(0, 3)].forEach((m, i) => poe('piano', h.t + i * (fim ? 0.16 : 0.045), m, (i ? 0.3 : 0.46) * (fim ? 0.75 : 1), fim ? 6 : P + 0.3));
      if (k >= 4 && !fim) poe('baixo', h.t, acima(h.a.baixo, 31), k < 20 ? 0.34 : 0.24, P * 0.9, 0, 0);
      if (canto[k]) cordas(h.t, [canto[k]], k < 8 ? 0.16 : k < 20 ? 0.27 : 0.17, d, { sobe: 1.1, desce: 1.8, corte: 1500, solo: true });
      if (k >= 8 && k < 23) { // a terceira camada: um brilho a balançar, muito ao de leve
        const ns = notas(h.a, 74, 91); [0, 2, 4, 3, 5, 3, 4, 2].forEach((j, i) => poe('caixa', h.t + i * P / 8, ns[Math.min(j, ns.length - 1)], (i % 4 ? 0.13 : 0.19) * (k < 12 || k > 20 ? 0.75 : 1), 2.6, i % 2 ? 0.45 : -0.45));
      }
      if (k >= 16 && k < 20) poe('piano', h.t, canto[k] + 12, 0.42, P);
    });
    [81, 86, 90, 93].forEach((m, i) => poe('caixa', 119 + i * 0.34, m, 0.2 - i * 0.03, 2.8));
    return F.pronta(DUR, false);
  }

  function fazerLala() {
    const F = folha(), { poe, cordas } = F, DUR = 105.8, V0 = 54, C = 1.8, q = 0.6;
    // a primeira parte: noite, frases soltas, acordes que esperam por elas
    const h1 = [[0.52, 'Cm9'], [5.4, 'Abmaj7'], [11.1, 'Fm9'], [16.3, 'Bb9sus'], [22.3, 'Abmaj9'], [26.7, 'Dm7b5'], [29.4, 'G7'], [31.4, 'Cm9'], [36, 'Abmaj7'], [39, 'Eb/G'], [41.9, 'Fm9'], [44.6, 'Dbmaj7'], [48.8, 'Cm7'], [50.7, 'Fm7'], [52.1, 'Bb7']];
    const H = h1.map(([t, n], i) => ({ t, fim: i + 1 < h1.length ? h1[i + 1][0] : V0, a: acorde(n) }));
    soltas(F, ataques('lala', V0 - 0.6), H, 60, 84, (t) => 0.82 + 0.2 * lim((t - 30) / 24, 0, 1));
    H.forEach((h, k) => {
      const b = acima(h.a.baixo, 36), forca = 0.17 + 0.17 * lim((h.t - 11) / 40, 0, 1);
      [b, acima(h.a.quinta, b + 5), ...notas(h.a, 55, 65).slice(0, 3)].forEach((m, i) => poe('piano', h.t + i * 0.07, m, i ? 0.24 : 0.4, h.fim - h.t + 0.3));
      cordas(h.t, notas(h.a, 53, 66).slice(0, 4), forca, h.fim - h.t, { sobe: k ? 1.1 : 1.8, desce: 1.7, corte: 850 });
    });
    // a valsa: 24 compassos em mi bemol, três frases de oito, sempre a crescer
    const hv = 'Eb Cm7 Fm7 Bb7 Eb/G Ab Fm7 Bb7 Eb G7/B Cm Cm/Bb Ab Abm Eb/Bb Bb7 Ab Bb/Ab Gm7 Cm Ab Abm6 Eb/Bb Bb7'.split(' ').map(acorde);
    const mel = linha(`67:2 70:1 | 75:2 74:1 | 72:2 68:1 | 70:3 | 67:2 70:1 | 75:1 77:1 75:1 | 72:2 72:1 | 74:2 70:1
79:2 77:1 | 77:2 74:1 | 75:2 79:1 | 84:2 82:1 | 80:2 79:1 | 75:2 77:1 | 79:2 82:1 | 77:1 80:1 82:1
84:2 82:1 | 86:2 84:1 | 82:2 86:1 | 87:3 | 87:1 86:1 84:1 | 83:2 80:1 | 79:2 82:1 | 77:3`);
    const forca = (c) => (c < 8 ? 0.5 + c * 0.018 : c < 16 ? 0.66 + (c - 8) * 0.022 : c < 19 ? 0.86 + (c - 16) * 0.045 : c < 22 ? 1 : c < 23 ? 0.82 : 0.6);
    hv.forEach((a, c) => {
      const t = V0 + c * C, g = forca(c), b = acima(a.baixo, 34), mao = notas(a, 56, 68).slice(0, 4);
      poe('piano', t, b, 0.62 * g, C * 0.95); if (c >= 8) poe('piano', t, b + 12, 0.4 * g, C * 0.9);
      if (c >= 8) poe('baixo', t, b, 0.42 * g, C * 0.8, 0);
      [1, 2].forEach((k) => mao.forEach((m) => poe('piano', t + k * q, m, (k === 1 ? 0.33 : 0.27) * g, q * 0.85)));
      cordas(t, notas(a, 53, 67).slice(0, 4), 0.42 * g * g, C, { sobe: 0.5, desce: 0.8, corte: 800 + 900 * g });
      if (c >= 12 && c < 22) { const ns = notas(a, 72, 92); [1, 2, 3, 4, 5].forEach((i) => poe('piano', t + i * q / 2, ns[Math.min(ns.length - 1, [0, 1, 2, 3, 2, 1][i] + (c >= 16 ? 2 : 0))], 0.2 * g, q)); }
    });
    mel.forEach((n) => {
      const c = Math.floor(n.b / 3), t = V0 + n.b * q, g = forca(c), d = n.d * q;
      poe('piano', t, n.m, 0.86 * g, d + 0.18, 0.1);
      if (c >= 16) poe('piano', t, n.m - 12, 0.5 * g, d + 0.1, 0);
      if (c >= 6) cordas(t, c >= 16 ? [n.m, n.m - 12] : [n.m - 12], (c < 8 ? 0.2 : 0.42) * g, d, { sobe: 0.22, desce: 0.45, corte: 1500 + 1300 * g, solo: true });
    });
    // o fim: a primeira frase outra vez, a abrandar
    const fim = [[97.2, 'Eb', 2.3, [75, 0], [70, 1.2]], [99.5, 'Abm/Eb', 2.4, [71, 0.1], [68, 1.3]], [101.9, 'Ebadd9', 3.7, [67, 0.25], [70, 0.8], [75, 1.45], [79, 2.2]]];
    fim.forEach(([t, n, d, ...m], k) => {
      const a = acorde(n), ult = k === 2, g = [0.55, 0.42, 0.36][k];
      [39, 46, ...notas(a, 55, 63).slice(0, 3)].forEach((x, i) => poe('piano', t + i * 0.09, x, (i ? 0.45 : 0.75) * g, ult ? 4 : d));
      m.forEach(([x, s]) => poe('piano', t + s, x, 0.95 * g, ult ? 4 : d - s + 0.3));
      cordas(t, notas(a, 51, 67).slice(0, 4), 0.6 * g, ult ? 1.7 : d, { sobe: 0.8, desce: ult ? 1.9 : 1.4, corte: 900 });
    });
    return F.pronta(DUR, false);
  }

  const FAZER = { natal: fazerNatal, reverie: fazerReverie, lala: fazerLala }, folhas = {};
  const SALA = { natal: [1.7, 0.3], reverie: [3.2, 0.62], lala: [2.5, 0.42] };       // segundos, quanto se ouve
  const MESA = {                                                                    // o ganho de cada instrumento em cada música
    natal: { caixa: 0.5, piano: 0.42, baixo: 0.42, guizo: 0.2, cordas: 0.17 },
    reverie: { caixa: 0.4, piano: 0.62, baixo: 0.4, guizo: 0, cordas: 0.22 },
    lala: { caixa: 0.4, piano: 0.62, baixo: 0.3, guizo: 0, cordas: 0.2 },
  };

  /* ------------------------------------------------------------- o motor */
  const ADIANTE = 0.9, PASSO = 180;
  // o.contexto: outro contexto de áudio (para gravar a música sem a ouvir); quem o dá chama passo()
  function propria(qual, o) {
    o = o || {};
    if (!FAZER[qual]) return null;
    const c = o.contexto || (window.Natal.pecas && window.Natal.pecas.som.acordar());
    if (!c || !c.createConvolver) return null;
    const M = folhas[qual] || (folhas[qual] = FAZER[qual]()), N = M.E.length, mesa = MESA[qual], ciclo = M.ciclo || !!o.ciclo, vivos = new Set();

    /* a mesa de mistura */
    const no = (g) => { const x = c.createGain(); x.gain.value = g; return x; };
    const seco = no(1), molhado = no(SALA[qual][1]), eco = c.createConvolver(), comp = c.createDynamicsCompressor(), vol = no(0), porta = no(0);
    eco.buffer = sala(c, SALA[qual][0]);
    comp.threshold.value = -15; comp.knee.value = 14; comp.ratio.value = 3; comp.attack.value = 0.006; comp.release.value = 0.24;
    seco.connect(comp); seco.connect(eco); eco.connect(molhado); molhado.connect(comp); comp.connect(porta); porta.connect(vol); vol.connect(c.destination);
    const canais = {}; Object.keys(mesa).forEach((k) => { canais[k] = no(mesa[k]); canais[k].connect(seco); });

    /* as vozes */
    const lado = (p) => { if (!c.createStereoPanner || !p) return null; const x = c.createStereoPanner(); x.pan.value = lim(p, -0.7, 0.7); return x; };
    function voz(fontes, nos, quando, fim) {
      const v = { fontes, soltar() { vivos.delete(v); fontes.concat(nos).forEach((n) => { try { n.disconnect(); } catch (x) { /* */ } }); } };
      fontes[fontes.length - 1].onended = v.soltar; vivos.add(v);
      fontes.forEach((f) => { f.start(quando); f.stop(fim); });
    }
    function toca(e, quando) {
      const s = c.createBufferSource(), g = c.createGain(), p = lado(e.p), nos = [g]; let ult = s;
      s.buffer = amostra(c, e.i, e.m); if (e.i !== 'guizo') s.playbackRate.value = Math.pow(2, (e.m - base(e.i, e.m)) / 12);
      if (e.i === 'piano') { // quanto mais força, mais brilho
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.min(9000, 480 + hz(e.m) * 1.7 + 4200 * e.v * e.v); s.connect(f); nos.push(f); ult = f;
      }
      const total = s.buffer.duration / s.playbackRate.value, d = Math.min(e.d, total);
      g.gain.setValueAtTime(Math.pow(e.v, 1.15), quando);
      if (d < total) g.gain.setTargetAtTime(0, quando + d, 0.11);
      ult.connect(g); if (p) { g.connect(p); p.connect(canais[e.i]); nos.push(p); } else g.connect(canais[e.i]);
      voz([s], nos, quando, quando + Math.min(total, d + 0.9));
    }
    function arco(e, quando, passou) { // cordas: dentes de serra um nada desafinados, um lado de cada vez
      const d = e.d - passou, sobe = Math.min(passou ? 0.5 : e.sobe, d * 0.9), fim = quando + d + e.desce, g = c.createGain(), fontes = [], nos = [g];
      const v = e.v / Math.sqrt(e.ns.length) * (e.solo ? 1.5 : 1.25);
      g.gain.setValueAtTime(0, quando); g.gain.linearRampToValueAtTime(v, quando + sobe); g.gain.setValueAtTime(v, quando + d); g.gain.setTargetAtTime(0, quando + d, e.desce / 5); g.connect(canais.cordas);
      [-1, 1].forEach((q) => {
        const f = c.createBiquadFilter(), p = lado(q * 0.5); f.type = 'lowpass'; f.Q.value = 0.4;
        if ('automationRate' in f.frequency) f.frequency.automationRate = 'k-rate'; // mais leve
        f.frequency.setValueAtTime(e.corte * 0.6, quando); f.frequency.linearRampToValueAtTime(e.corte, quando + sobe * 1.2); f.frequency.setTargetAtTime(e.corte * 0.55, quando + d, e.desce / 4);
        nos.push(f); if (p) { f.connect(p); p.connect(g); nos.push(p); } else f.connect(g);
        e.ns.forEach((m, i) => { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = hz(m); s.detune.value = q * (4.5 + (i * 2.3) % 4); s.connect(f); fontes.push(s); });
      });
      voz(fontes, nos, quando, fim);
    }

    /* o relógio: a música só anda com o contexto a andar e com a página à vista */
    let zero = 0, pos = Math.max(0, Number(o.desde) || 0), anda = false, i = 0, mostra = pos, fechado = false, calado = false, relogio = 0, acaba = 0;
    const agora = () => (anda ? Math.max(pos, c.currentTime - zero) : pos);
    const evento = (k) => M.E[((k % N) + N) % N], tempo = (k) => evento(k).t + (ciclo ? Math.floor(k / N) * M.dur : 0), existe = (k) => ciclo ? k >= 0 : k >= 0 && k < N;
    function passo() {
      if (!anda || fechado) return;
      const t = agora();
      if (!ciclo && t > M.dur + 3.5) { fechar(); return; }
      while (existe(i) && tempo(i) < t + ADIANTE) {
        const e = evento(i), atraso = Math.max(0, t - tempo(i)), quando = Math.max(c.currentTime, zero + tempo(i));
        if (e.i === 'cordas') { if (e.d - atraso > 0.3) arco(e, quando, atraso); } else if (atraso < 0.1) toca(e, quando); // tarde de mais: antes calada que fora de tempo
        i++;
      }
      for (let k = i; existe(k) && tempo(k) < t + 6; k++) if (!temAmostra(evento(k))) { amostra(c, evento(k).i, evento(k).m); break; } // uma de cada vez, com folga
    }
    function retomar() {
      if (anda || fechado) return;
      let a = 0; while (existe(a) && tempo(a) < pos) a++;
      i = a; for (let k = a; existe(k) && tempo(k) < pos + ADIANTE; k++) if (!temAmostra(evento(k))) amostra(c, evento(k).i, evento(k).m);
      zero = c.currentTime + 0.06 - pos; anda = true;
      for (let k = a - 1; existe(k) && k > a - 70; k--) { const e = evento(k), foi = pos - tempo(k); if (e.i === 'cordas' && e.d - foi > 0.6) arco(e, c.currentTime + 0.06, foi); } // os acordes que iam a meio
      porta.gain.cancelScheduledValues(c.currentTime); porta.gain.setValueAtTime(0, c.currentTime); porta.gain.linearRampToValueAtTime(1, c.currentTime + (pos > 0.01 ? 0.5 : 0.05));
      passo();
    }
    function largar() { [...vivos].forEach((v) => { v.fontes.forEach((f) => { try { f.stop(); } catch (x) { /* */ } }); v.soltar(); }); }
    let largando = 0;
    function descer() { const t = c.currentTime; const g = porta.gain.value; porta.gain.cancelScheduledValues(t); porta.gain.setValueAtTime(g, t); porta.gain.linearRampToValueAtTime(0, t + 0.04); }
    function pausar() {
      if (!anda || fechado) return;
      pos = agora(); anda = false; descer(); largando = setTimeout(() => { largando = 0; largar(); }, 90);
    }

    /* o volume */
    const rampa = { a: 0, b: 0, t: 0, d: 0.001 }, volume = () => rampa.a + (rampa.b - rampa.a) * lim((c.currentTime - rampa.t) / rampa.d, 0, 1);
    function ir(v, seg) {
      const a = volume(), t = c.currentTime; Object.assign(rampa, { a, b: lim(Number(v) || 0, 0, 1), t, d: Math.max(0.02, seg) });
      vol.gain.cancelScheduledValues(t); vol.gain.setValueAtTime(a, t); vol.gain.linearRampToValueAtTime(rampa.b, t + rampa.d);
    }

    const visto = () => { if (document.hidden) pausar(); else { acordar(); if (largando) { clearTimeout(largando); largando = 0; largar(); } retomar(); } };
    const acordar = () => { if (!fechado && !o.contexto && c.state !== 'running' && c.state !== 'closed' && c.resume) c.resume().catch(() => {}); };
    function fechar() {
      if (fechado) return;
      mostra = t(); pos = mostra; fechado = true; clearInterval(relogio); clearTimeout(acaba); clearTimeout(largando);
      if (!o.contexto) { document.removeEventListener('visibilitychange', visto); ['pointerdown', 'keydown'].forEach((x) => document.removeEventListener(x, acordar, true)); }
      if (anda) descer();
      setTimeout(() => { largar(); [seco, molhado, eco, comp, vol, porta, ...Object.values(canais)].forEach((n) => { try { n.disconnect(); } catch (x) { /* */ } }); }, 100);
    }
    function calar(seg) {
      if (calado || fechado) return;
      const s = Math.max(0.05, seg == null ? 3 : Number(seg) || 0); ir(0, s); calado = true; acaba = setTimeout(fechar, s * 1000 + 80);
    }
    function t() { if (!fechado) mostra = Math.max(mostra, ciclo ? agora() : Math.min(M.dur, agora())); return mostra; }

    ir(o.volume == null ? 1 : o.volume, 0.6);
    const api = { t, nivel(v, ms) { if (!calado && !fechado) ir(v, (ms == null ? 400 : ms) / 1000); }, calar, fechar };
    if (o.contexto) { retomar(); api.passo = passo; api.vivos = () => vivos.size; return api; }
    document.addEventListener('visibilitychange', visto);
    ['pointerdown', 'keydown'].forEach((x) => document.addEventListener(x, acordar, true)); // se o browser só o deixar tocar no toque seguinte
    acordar(); if (!document.hidden) retomar();
    relogio = setInterval(passo, PASSO);
    return api;
  }

  window.Natal = window.Natal || {};
  window.Natal.propria = propria;
})();
