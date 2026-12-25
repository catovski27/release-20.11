/* ==========================================================================
   O NATAL, a constelação: os dois sentados no prado, de costas, com o televisor
   ao lado. Seis estrelas guardam seis fotografias; quando a música abre, o sen e
   o cos dançam no céu (js/natal/danca.js) até fazerem as duas alianças.

   Natal.constelacao(palco, { sinal, memorias, fim, musica, entrar }) -> Promise
     entrar   -> promessa: até se cumprir é só uma pintura (js/natal/sala.js)
     memorias -> 6 × { foto, frase }; abrem pela ordem, seja qual for a estrela tocada
     fim      -> linhas que aparecem quando as alianças se fecham
   A música começa no toque na pintura e marca o tempo de tudo (js/natal/musica.js).
   A promessa cumpre-se depois do silêncio. O aspeto está em css/natal/ceu.css.
   ========================================================================== */
(function () {
  'use strict';
  const { el, botao, focar, f1, sprite, som, vibrar, reduz } = window.Natal.pecas;

  // acaso com semente: o prado é sempre o mesmo
  const acaso = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  /* --------------------------------------------------------------- os dois */
  const W = 420, H = 380;
  // uma forma pintada: cor com luz, manchas de tinta, pregas e o fio de luz da aurora na borda
  let n = 0;
  function pintar(classe, d, cor, dentro, luz, desfaz) {
    const k = 'nte' + (++n);
    const [claro, escuro] = cor, l = luz || ['#8ff5d2', 0.85];
    return sprite('nte-parte ' + classe, W, H,
      `<g${desfaz ? ` mask="url(#${k}m)"` : ''}><path d="${d}" fill="url(#${k}c)"/><g clip-path="url(#${k}k)">${dentro || ''}
<path d="${d}" fill="none" stroke="url(#${k}l)" stroke-width="7" stroke-linejoin="round" opacity="${l[1] * 0.45}"/>
<path d="${d}" fill="none" stroke="url(#${k}l)" stroke-width="2.6" stroke-linejoin="round" opacity="${l[1]}"/></g></g>`,
      `${desfaz ? `<linearGradient id="${k}n" gradientUnits="userSpaceOnUse" x1="0" y1="${desfaz[0]}" x2="0" y2="${desfaz[1]}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${k}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${k}n)"/></mask>` : ''}<clipPath id="${k}k"><path d="${d}"/></clipPath>
<linearGradient id="${k}c" gradientUnits="userSpaceOnUse" x1="150" y1="50" x2="230" y2="350"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${escuro}"/></linearGradient>
<linearGradient id="${k}l" gradientUnits="userSpaceOnUse" x1="150" y1="40" x2="200" y2="${l[2] || 250}"><stop offset="0" stop-color="${l[0]}"/><stop offset=".55" stop-color="#b79cf0" stop-opacity=".7"/><stop offset="1" stop-color="#b79cf0" stop-opacity="0"/></linearGradient>`);
  }
  const traco = (d, cor, w, o) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o == null ? 1 : o}"/>`;
  const mancha = (x, y, rx, ry, cor, o, r) => { const k = 'ntem' + (++n); return `<radialGradient id="${k}"><stop offset="0" stop-color="${cor}"/><stop offset=".45" stop-color="${cor}" stop-opacity=".72"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${f1(rx * 1.35)}" ry="${f1(ry * 1.35)}" fill="url(#${k})" opacity="${o}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`; };

  // os livros dela, empilhados ao lado como o computador dele, e um aberto em cima
  function livros() {
    const L = [[338, 330, 74, 20, '#7a3650', -1], [342, 312, 66, 18, '#2f6a68', 1.5], [336, 296, 70, 16, '#c08a3e', -2], [345, 277, 60, 19, '#4a4f92', 1], [339, 262, 64, 15, '#a9485a', -1.5], [346, 246, 54, 16, '#d8c7a4', 2.5], [341, 229, 60, 17, '#365a86', -2]];
    let s = '<ellipse cx="374" cy="350" rx="50" ry="7" fill="#0a0e2c" opacity=".55"/>';
    L.forEach(([x, y, w, h, c, r], i) => {
      s += `<g transform="rotate(${r} ${x + w / 2} ${y})"><path d="M${x} ${y}H${x + w - 5}Q${x + w} ${y + h / 2} ${x + w - 5} ${y + h}H${x}Q${x - 5} ${y + h / 2} ${x} ${y}Z" fill="${c}"/><path d="M${x + w - 6} ${y + 2.6}H${x + 8}V${y + h - 2.6}H${x + w - 6}Q${x + w - 9} ${y + h / 2} ${x + w - 6} ${y + 2.6}Z" fill="#efe3c8" opacity="${i % 2 ? 0 : 0.92}"/>` +
        (i % 2 ? `<path d="M${x + 9} ${y + 1}V${y + h - 1}M${x + 13} ${y + 1}V${y + h - 1}M${x + w - 15} ${y + 1}V${y + h - 1}" stroke="#e9cd86" stroke-width="1.5" opacity=".85"/><path d="M${x + 21} ${y + h / 2}H${x + w - 23}" stroke="#f4e3b8" stroke-width="2.4" stroke-dasharray="9 3 14 3" opacity=".75"/>` : `<path d="M${x + 9} ${y + h * 0.4}H${x + w - 8}M${x + 9} ${y + h * 0.65}H${x + w - 8}" stroke="#b7a582" stroke-width="1" opacity=".8"/>`) +
        `<path d="M${x} ${y + h}H${x + w - 6}" stroke="#141634" stroke-width="2.6" opacity=".4"/><path d="M${x + 1} ${y + 0.8}H${x + w - 6}" stroke="#9ff7dc" stroke-width="1.3" opacity=".4"/></g>`;
    });
    // o aberto: páginas em arco, com a luz da aurora
    s += '<path d="M336 228Q352 211 371 223Q391 209 408 224L410 229Q391 216 371 229Q352 217 335 232Z" fill="#7a3650"/><path d="M338 225Q353 205 371 220V226Q353 213 338 229Z" fill="#f6ecd4"/><path d="M371 220Q390 204 406 221L407 225Q390 211 371 226Z" fill="#dfe6ea"/><path d="M344 219Q355 209 367 218M345 222Q356 213 367 221M376 217Q389 207 401 218M376 220Q389 211 401 221" stroke="#8f8a92" stroke-width="1" fill="none" opacity=".75"/><path d="M338 225Q353 205 371 220Q390 204 406 221" stroke="#c9ffee" stroke-width="1.4" fill="none" opacity=".7"/><path d="M371 222C374 236 369 246 373 256L377 250L380 257C377 246 381 236 374 222Z" fill="#c8425f"/>';
    return sprite('nte-parte nte-livros', W, H, s);
  }

  function casal() {
    const c = el('div', 'nte-casal'); c.setAttribute('aria-hidden', 'true');
    const g = (cl) => el('div', 'nte-grupo ' + cl);

    // ela: a camisa azul às riscas, larga
    const ela = g('nte-ela');
    let riscas = '';
    for (let i = 0; i < 15; i++) { const x = 206 + i * 9.6; riscas += `M${f1(246 + (x - 262) * 0.62)} 186Q${f1(x)} 240 ${f1(x + (x - 268) * 0.1)} 350`; }
    ela.append(
      pintar('', 'M252 184C236 188 221 198 214 214C205 240 203 300 197 350L347 350C346 310 340 262 330 234C323 213 307 199 289 192C277 188 264 183 252 184Z', ['#a9c6ec', '#5a76b4'],
        mancha(320, 300, 34, 70, '#41589a', 0.35, -8) + mancha(214, 300, 18, 62, '#354a88', 0.5) + mancha(276, 236, 26, 34, '#c5dbf6', 0.3) +
        traco(riscas, '#4a68ab', 1.5, 0.42) +
        traco('M300 226C306 262 304 300 312 346M246 262C240 290 238 320 228 346M272 300C276 318 270 334 274 348', '#33487f', 3.2, 0.4) +
        traco('M322 250C328 280 326 316 334 346', '#33487f', 4, 0.42)));
    // ele: a camisola cinzenta
    const ele = g('nte-ele');
    ele.append(
      pintar('nte-braco', 'M116 170C96 180 86 206 79 240C73 274 64 304 55 330C51 344 72 350 79 338C94 312 108 284 116 252C124 220 130 190 128 176Z', ['#aeb0bd', '#5e637f'],
        mancha(100, 262, 12, 56, '#464b6b', 0.4, 18) + traco('M88 246C96 250 104 252 112 250M84 262C90 266 98 268 104 266M62 322C68 328 76 330 82 328', '#3f4464', 2.6, 0.5)),
      sprite('nte-parte', W, H, '<path d="M54 329C46 338 42 346 48 350C58 355 74 352 77 344C78 338 76 334 74 331Z" fill="#b98577"/>' + traco('M53 342L50 350M60 344L59 352M67 344L68 351', '#7d5360', 1.4, 0.7)),
      sprite('nte-parte', W, H, '<path d="M141 122C143 140 141 152 126 162L196 162C184 152 182 140 185 122Z" fill="#c08c7b"/><path d="M141 122C143 134 142 142 140 148C152 156 174 154 185 142L185 122Z" fill="#7d5162" opacity=".55"/>'),
      pintar('', 'M160 156C148 152 130 160 114 169C99 178 93 198 91 224C88 264 86 308 84 350L233 350C233 300 232 250 228 216C225 190 219 175 204 167C191 160 174 152 160 156Z', ['#b4b6c2', '#5f6482'],
        mancha(208, 270, 26, 90, '#454a6c', 0.42, 4) + mancha(140, 214, 34, 44, '#cfd0da', 0.24) + mancha(108, 300, 18, 60, '#4a4f70', 0.34) +
        traco('M134 163C146 171 178 171 192 161', '#50556f', 4.4, 0.55) + traco('M136 167C148 175 176 175 191 166', '#c9cad5', 1.4, 0.5) +
        traco('M116 196C124 214 122 238 112 256M150 268C146 292 152 318 144 344M186 240C194 270 188 306 198 344M206 200C200 214 202 232 208 244', '#474c6c', 3.2, 0.42) +
        traco('M84 336C130 342 190 342 233 336', '#43486a', 3, 0.5)));
    // a cabeça dele: cabelo escuro e curto, orelhas, a haste fina dos óculos
    const cabele = g('nte-cab-ele');
    const orelha = (x, s) => `<path d="M${x} 95C${x - 9 * s} 91 ${x - 11 * s} 102 ${x - 7 * s} 111C${x - 5 * s} 118 ${x} 118 ${x + 2 * s} 113Z" fill="#c58d7c"/>${traco(`M${x - 6 * s} 98C${x - 7 * s} 104 ${x - 5 * s} 110 ${x - 2 * s} 112`, '#8a5a60', 1.4, 0.8)}`;
    let fios = '', brilhos = '';
    const r = acaso(11);
    for (let i = 0; i < 58; i++) {
      const a = r() * Math.PI * 2, d0 = 6 + r() * 40, cx = 158, cy = 72, k = 1 + (Math.sin(a) > 0 ? 0.55 : 0), q = a + 0.32, d1 = d0 + 11 + r() * 9;
      const t = `M${f1(cx + Math.cos(a) * d0 * 0.9)} ${f1(cy + Math.sin(a) * d0 * k)}Q${f1(cx + Math.cos(a + 0.1) * (d0 + d1) * 0.47)} ${f1(cy + Math.sin(a + 0.1) * (d0 + d1) * 0.5 * k)} ${f1(cx + Math.cos(q) * d1 * 0.9)} ${f1(cy + Math.sin(q) * d1 * k)}`;
      if (i % 4) fios += t; else brilhos += t;
    }
    cabele.append(
      sprite('nte-parte', W, H, traco('M126 99L116 97.5C114.5 100 114.5 103 116 105.5M201 96L210 94.5C211.5 97 211.5 100 210 102.5', '#e8cf9a', 1.7, 0.9) + orelha(127, 1) + orelha(200, -1)),
      pintar('', 'M126 110C119 98 119 82 127 71C129 60 141 50 152 51C160 44 176 46 183 53C195 57 204 70 203 84C206 96 203 108 198 116C196 128 190 136 184 141C176 146 150 147 143 142C135 138 130 128 128 120Z', ['#3a3448', '#17131f'],
        mancha(150, 78, 16, 20, '#574f6b', 0.4, 20) + traco(fios, '#0d0a14', 1.9, 0.5) + traco(brilhos, '#8a84a6', 1.4, 0.5), ['#9ff7dc', 1, 170]));
    // o braço dele à volta dela, por baixo do cabelo
    const abraco = g('nte-ele nte-abraco');
    abraco.append(
      sprite('nte-parte', W, H, '<path d="M306 209C318 210 332 218 334 230C336 242 331 252 326 253C322 254 321 248 322 243C320 250 316 256 312 254C309 252 311 246 312 241C309 247 304 250 301 247C298 242 300 228 303 222Z" fill="#c08c7b"/>' + traco('M322 243C324 238 325 234 324 229M312 241C314 236 315 232 315 228', '#7d5162', 1.6, 0.75)),
      pintar('', 'M222 176C246 179 272 189 298 201C308 206 312 214 309 225C307 235 300 238 292 235C270 226 246 219 226 217C220 206 219 188 222 176Z', ['#a5a7b6', '#6b7090'],
        mancha(246, 218, 58, 10, '#454a6c', 0.5, 14) + traco('M232 182C230 194 232 206 238 216M262 192C258 202 260 214 266 224M296 203C291 212 290 224 293 234', '#474c6c', 2.6, 0.48)));
    // ela: o cabelo comprido, em madeixas que o vento leva uma a uma
    const cabela = g('nte-cab-ela');
    const madeixa = (cl, d, cor, fio) => pintar('nte-madeixa ' + cl, d, cor, fio, ['#8ff5d2', 0.6, 230]);
    cabela.append(
      sprite('nte-parte', W, H, traco('M277 139L287 141.5C289 144 289 148 287 151', '#e8cf9a', 1.7, 0.9)),
      madeixa('nte-m1', 'M262 150C284 168 290 204 296 236C300 262 306 280 318 292C302 294 286 286 278 268C266 240 258 200 252 164Z', ['#5d3c38', '#33202c'], traco('M272 176C282 206 284 246 300 284M264 176C270 210 276 246 288 276', '#8f6351', 1.8, 0.55)),
      madeixa('nte-m2', 'M208 150C204 184 210 222 214 250C216 270 212 284 204 296C222 296 236 284 240 264C246 230 246 190 242 160Z', ['#55363a', '#2c1b29'], traco('M220 176C218 210 228 246 220 284M232 172C232 208 238 240 230 272', '#855a4e', 1.8, 0.5)),
      madeixa('nte-m3', 'M214 146C214 190 224 230 230 262C234 286 242 300 254 308C268 300 282 284 283 258C284 220 280 184 274 150Z', ['#6a4540', '#38232d'], mancha(246, 220, 14, 46, '#9a6a55', 0.25, -4) + traco('M226 172C230 214 240 256 248 296M240 168C242 212 252 258 256 300M256 168C262 206 266 250 262 290M268 170C274 206 276 240 272 274', '#a0715b', 1.7, 0.45) + traco('M233 180C236 220 246 262 252 300M262 176C268 216 270 256 266 284', '#24151f', 1.8, 0.45)),
      pintar('', 'M225 105C250 97 279 114 283 144C285 162 282 184 274 214L222 214C214 190 199 168 199 146C199 124 207 110 225 105Z', ['#6e453e', '#4f3036'],
        mancha(240, 126, 24, 14, '#a87660', 0.35, -20) +
        traco('M230 108C218 124 212 150 216 182M234 108C228 130 226 158 232 188M238 108C244 128 248 160 248 190M242 108C258 122 266 150 264 188M246 108C268 118 278 144 277 180', '#a37360', 1.7, 0.5) +
        traco('M232 108C222 128 218 156 224 186M240 108C250 130 256 160 256 190M244 108C264 124 272 150 271 184', '#2e1b24', 1.7, 0.45), ['#9ff7dc', 1, 170], [160, 208]));
    c.append(livros(), ela, ele, cabele, abraco, cabela);
    return c;
  }

  /* --------------------------------------------------------------- o prado */
  const PW = 1600, PH = 460;
  function colina(classe, y0, amp, cor, seed, erva, flores) {
    const r = acaso(seed), topo = [], f1a = 1.3 + r(), fa = r() * 6;
    const alt = (x) => y0 - amp * Math.cos((x - 800) / PW * 5.4) - amp * 0.3 * Math.sin(x / 160 * f1a + fa) * Math.min(1, Math.abs(x - 800) / 260);
    for (let x = -20; x <= PW + 20; x += 20) topo.push(`${x} ${f1(alt(x))}`);
    let a = '', b = '', fl = '';
    for (let i = 0; i < erva; i++) {
      const x = r() * PW, y = alt(x) + r() * r() * 170 + 3, h = 13 + r() * 24, t = (r() - 0.4) * 15;
      const s = `M${f1(x)} ${f1(y)}q${f1(t * 0.2)} ${f1(-h * 0.6)} ${f1(t)} ${f1(-h)}`; if (i % 3) a += s; else b += s;
    }
    const cores = ['#e9d28a', '#f0a6ba', '#d9d6f5', '#9fb0f0'];
    for (let i = 0; i < flores; i++) {
      const x = r() * PW, y = alt(x) + 14 + r() * 110, h = 20 + r() * 24, c = cores[i % 4], q = 2.4 + r() * 2;
      fl += traco(`M${f1(x)} ${f1(y)}q2 ${f1(-h / 2)} 0 ${f1(-h)}`, '#3f5f8a', 1.6, 0.9) + `<g fill="${c}" opacity=".85">` + [0, 1, 2, 3, 4].map((k) => `<circle cx="${f1(x + Math.cos(k * 1.256) * q)}" cy="${f1(y - h + Math.sin(k * 1.256) * q)}" r="${f1(q * 0.72)}"/>`).join('') + `</g><circle cx="${f1(x)}" cy="${f1(y - h)}" r="${f1(q * 0.5)}" fill="#fff0c0"/>`;
    }
    const s = sprite('nte-colina ' + classe, PW, PH, `<path d="M${topo.join('L')}V${PH + 20}H-20Z" fill="url(#g${classe})"/>` + mancha(420, y0 + 130, 330, 46, cor[2], 0.28, -3) + mancha(1180, y0 + 110, 300, 40, cor[2], 0.24, 4) +
      traco(`M${topo.join('L')}`, '#7fe6cb', 2.4, 0.26) + traco(a, cor[3], 2, 0.75) + traco(b, cor[4], 1.8, 0.65) + fl,
    `<linearGradient id="g${classe}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor[0]}"/><stop offset="1" stop-color="${cor[1]}"/></linearGradient>`);
    s.dataset.topo = y0 - amp;
    return s;
  }
  // um tufo de erva à frente deles, que balança
  function tufo(classe, seed, flor) {
    const r = acaso(seed); let a = '', b = '';
    for (let i = 0; i < 26; i++) { const x = 20 + r() * 100, h = 26 + r() * 46, t = (x - 70) * 0.3 + (r() - 0.5) * 16; const s = `M${f1(x)} 104q${f1(t * 0.15)} ${f1(-h * 0.6)} ${f1(t)} ${f1(-h)}`; if (i % 2) a += s; else b += s; }
    let fl = '';
    if (flor) [[44, 30], [92, 44]].forEach(([x, y], k) => { fl += traco(`M${x + 6} 104Q${x + 5} ${y + 34} ${x} ${y}`, '#5a86a0', 2) + `<g fill="${k ? '#f0a6ba' : flor}">` + [0, 1, 2, 3, 4].map((i) => `<circle cx="${f1(x + Math.cos(i * 1.256) * 5.4)}" cy="${f1(y + Math.sin(i * 1.256) * 5.4)}" r="4"/>`).join('') + `</g><circle cx="${x}" cy="${y}" r="2.8" fill="#fff0c0"/>`; });
    return sprite('nte-tufo ' + classe, 140, 110, traco(a, '#2f4c80', 3) + traco(b, '#4b7a92', 2.4) + fl);
  }

  /* ----------------------------------------------------------- as alianças */
  // dois círculos de raio 1 com os centros a ±0,6: cruzam-se em dois pontos, que também são estrelas
  const INCL = -0.13; // um pouco inclinadas
  const roda = (x, y) => [x * Math.cos(INCL) - y * Math.sin(INCL), x * Math.sin(INCL) + y * Math.cos(INCL)];
  const GR = Math.PI / 180;
  const ANEIS = [-1, 1].map((l) => [53.13, 103.9, 154.6, 205.4, 256.1, 306.87].map((a) => [l * (0.6 + -Math.cos(a * GR)), Math.sin(a * GR)]));
  // 0 e 9: os cruzamentos; 1-4: aliança da esquerda; 5-8: a da direita
  const PONTOS = [ANEIS[0][0], ...ANEIS[0].slice(1, 5), ...ANEIS[1].slice(1, 5), ANEIS[0][5]].map(([x, y]) => roda(x, y));
  const TRACOS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 9], [0, 5], [5, 6], [6, 7], [7, 8], [8, 9]];
  const ACESAS = [9, 2, 7, 4]; // as quatro que as pistas já acenderam

  /* ----------------------------------------------------------- a música */
  // se ela não tocar na estrela seguinte, acende-se sozinha no começo de uma frase do piano
  const FRASES = [0, 10.9, 22, 33.2, 46.3, 58];
  // a dança: quando entra cada figura (js/natal/danca.js) e a fórmula que a desenha.
  // depois da última estrela a música volta ao princípio, para cada figura ter o seu tempo e as alianças fecharem no ponto alto
  const VOLTA = 1;
  const DANCA = [[8.5, 2], [22, 6], [42, 8], [95, 1]];
  const FECHO = 97.6, MUDA = 3.2; // MUDA: segundos que a luz leva de uma figura à outra
  // o que se diz em cada figura: segundos depois de ela começar; e as fórmulas (s: do sen, c: do cos)
  const s = (t) => ['s', t], c = (t) => ['c', t], j = (t) => ['', t];
  const LICOES = {
    0: { passos: [[2.4, 'O círculo dourado é o sen(x).'], [4.9, 'O círculo azul é o cos(x).']], contas: [] }, // os dois anéis, antes de começarem a dançar
    2: { passos: [[0.9, 'O sen(x) e o cos(x) são a mesma onda.'], [7, 'O sen(x) só vai um passo à frente.']], contas: [[s('sen(x)')], [c('cos(x)')]] },
    6: { passos: [[0.9, 'O sen(x) e o cos(x), juntos, também sabem desenhar.'], [14.6, 'Olha o que fazem os dois.']], contas: [] },
    8: { passos: [[1.2, 'Um círculo. O raio mede 1.'], [4.8, 'Lá dentro, um triângulo: um lado é o cos(x), o outro é o sen(x).'], [9.6, 'Faz um quadrado encostado ao sen(x): é o sen²(x).'], [14.4, 'Faz outro encostado ao cos(x): é o cos²(x).'], [19.2, 'Agora junta os dois…'], [24.2, '…e enchem, à justa, o quadrado da hipotenusa.'], [30, 'Quando um dá menos, o outro dá mais.'], [35.6, 'Mas juntos dão sempre 1.']], contas: [[s('sen²(x)'), j(' + '), c('cos²(x)'), j(' = 1')]], desde: 5 },
    1: { passos: [], contas: [[s('sen²(x)'), j(' + '), c('cos²(x)'), j(' = 1')]] },
  };
  const CERTO = Math.atan2(0.8, 0.6), SOLTA = 29.8, CALMA = 1.325; // o ângulo em que os quadrados são 36 e 64, quando ela o pode mudar, e quanto se estica a lição

  function constelacao(palco, cfg) {
    const sinal = cfg.sinal, memorias = (cfg.memorias || []).slice(0, 6), fimTxt = cfg.fim || [];
    const calmo = reduz(), pista = window.Natal.musica.lala;
    const raiz = el('div', 'nte-raiz' + (calmo ? ' is-calmo' : ''));

    const prado = el('div', 'nte-prado'), monte = el('div', 'nte-monte');
    prado.append(
      colina('nte-c1', 150, 26, ['#39477f', '#232e62', '#4d6aa0', '#41578f', '#54789c'], 7, 260, 0),
      colina('nte-c2', 205, 40, ['#28356d', '#141b45', '#3b5a92', '#36508a', '#4a7490'], 23, 620, 26));
    monte.append(el('div', 'nte-sombra'), casal(), tufo('nte-t1', 5, '#e9d28a'), tufo('nte-t2', 17), tufo('nte-t3', 41, '#d9d6f5'), tufo('nte-t4', 29));
    const frente = colina('nte-c3', 330, 22, ['#19224f', '#0c1130', '#2c4377', '#2b4176', '#3d6384'], 91, 420, 14);

    const ceu = el('div', 'nte-ceu');
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'nte-linhas'); svg.setAttribute('aria-hidden', 'true');
    ceu.appendChild(svg);
    const estrelas = PONTOS.map((p, i) => {
      const b = botao('nte-estrela', ''); b.innerHTML = '<span class="nte-halo"></span><svg viewBox="-20 -20 40 40" aria-hidden="true" focusable="false"><path d="M0-17C1.4-5 5-1.4 17 0C5 1.4 1.4 5 0 17C-1.4 5-5 1.4-17 0C-5-1.4-1.4-5 0-17Z"/><circle r="4.2"/></svg>';
      b.style.setProperty('--i', i);
      ceu.appendChild(b); return b;
    });
    const acesa = PONTOS.map((_, i) => ACESAS.includes(i));

    const dica = el('p', 'nte-dica', 'Toca nas estrelas.'); dica.setAttribute('role', 'status');
    const letras = el('div', 'nte-fim'); letras.setAttribute('role', 'status');
    const { c: tv, vidro } = window.Natal.musica.tv(), aviso = el('p', 'nte-aviso'), formula = el('p', 'nte-formula'), noite = el('div', 'nte-noite'), saltar = botao('ntf-saltar', 'saltar');
    aviso.setAttribute('role', 'status'); formula.setAttribute('aria-hidden', 'true'); saltar.hidden = true;
    // o teorema por cima da luz: os eixos, o círculo, o triângulo, os quadrados e os nomes
    const teo = document.createElementNS(NS, 'svg'); teo.setAttribute('class', 'nte-teo'); teo.setAttribute('aria-hidden', 'true');
    teo.innerHTML = ['eixo', '1', 'gc', 'gs', 'cos', 'sen', 'gu', 'um', 'lc', 'ls', 'raio', 'reto', 'ang'].map((n) => `<path class="nte-t-${n}"/>`).join('') + '<circle class="nte-t-p" r="5"/>' + '<text></text>'.repeat(8);
    // o ponto que desenha o coração
    const pena = document.createElementNS(NS, 'svg'); pena.setAttribute('class', 'nte-teo nte-pena'); pena.setAttribute('aria-hidden', 'true');
    pena.innerHTML = '<circle class="nte-t-p" r="6"/>';
    let tela = null, danca = null;
    if (!calmo) {
      tela = el('canvas', 'nte-tela'); tela.setAttribute('aria-hidden', 'true');
      try { danca = window.Natal.danca(tela, { em: pista.em }); } catch (x) { console.warn('Natal, dança:', x); }
    }
    raiz.append(noite, ...(danca ? [tela] : []), prado, tv, monte, frente, teo, pena, ceu, dica, letras, formula, aviso, saltar);
    palco.appendChild(raiz);
    const leitor = window.Natal.musica.leitor({ vidro, video: pista.video, duracao: pista.duracao, aviso, propria: 'lala' });
    leitor.aoMudo = () => raiz.classList.add('is-mudo');
    // a música começa quando ela toca na pintura (ou, sem pintura, na primeira estrela); atraso: por onde ia quando a primeira estrela se acendeu
    let comecou = false, atraso = 0;
    const comecar = () => { if (comecou) return; comecou = true; if (cfg.musica) cfg.musica.parar(); leitor.tocar(); raiz.classList.add('is-a-tocar'); };
    if (cfg.noToque) cfg.noToque(comecar);

    /* ---- onde fica cada coisa: alianças em cima, eles em baixo, a fotografia no meio ou ao lado */
    const m = {};
    const arco = (c, a, b, r, longo, varre) => `M${f1(a[0])} ${f1(a[1])}A${f1(r)} ${f1(r)} 0 ${longo} ${varre} ${f1(b[0])} ${f1(b[1])}`;
    function medir() {
      const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return;
      const alto = w / h < 0.85, baixo = h < 520;
      const topo = alto ? Math.max(58, h * 0.085) : baixo ? 26 : h * 0.07;
      const casalH = alto ? Math.min(h * 0.25, w * 0.5) : h * (baixo ? 0.47 : 0.42);
      const raio = alto ? Math.min((w - 56) / 3.25, h * 0.15) : Math.min(h * (baixo ? 0.19 : 0.19), w * 0.12);
      Object.assign(m, { w, h, alto, baixo, raio, cx: w / 2, cy: topo + raio * 1.08 });
      const base = h * (alto ? 0.045 : 0.03), cw = casalH * W / H;
      const px = (e, o) => Object.entries(o).forEach(([k, v]) => { e.style[k] = typeof v === 'number' ? f1(v) + 'px' : v; });
      const tvE = alto ? 0.835 : baixo ? 0.75 : 0.9, casalX = alto ? w - cw + 3 : w / 2 - cw / 2;
      px(monte, { width: cw, height: casalH, left: casalX, bottom: base });
      px(tv, { left: alto ? Math.max(-6, casalX - 276 * tvE + 26) : Math.max(4, casalX - 276 * tvE - w * 0.015), bottom: base + casalH * 0.02 }); tv.style.transform = `scale(${tvE})`;
      const esc = Math.max((w + 60) / PW, casalH / 330);
      [[prado.children[0], 0.5], [prado.children[1], 0.39], [frente, 0.075]].forEach(([c, a]) => px(c, { width: PW * esc, height: PH * esc, left: (w - PW * esc) / 2, top: h - base - casalH * a - c.dataset.topo * esc }));
      m.pos = PONTOS.map(([x, y]) => [m.cx + x * raio, m.cy + y * raio]);
      estrelas.forEach((b, i) => px(b, { left: m.pos[i][0], top: m.pos[i][1] }));
      const fundoAneis = m.cy + raio * 1.12, topoCasal = h - base - casalH * 0.88;
      const meio = { left: 0, width: w, top: fundoAneis, height: topoCasal - fundoAneis };
      const ladoX = m.cx + raio * 1.72 + 24, lado = { left: ladoX, width: w - ladoX - 20, top: h * 0.06, height: h * (baixo ? 0.86 : 0.7) };
      m.foto = alto ? meio : lado;
      const cT = alto ? topo * 0.7 : 14, cB = topoCasal - (alto ? 66 : 44); // por baixo fica a fórmula
      // para o teorema o prado desce, como quem levanta os olhos, e o céu fica maior
      m.desce = casalH * (alto ? 0.5 : 0.62); raiz.style.setProperty('--desce', f1(m.desce) + 'px');
      { const base1 = cB + m.desce - (alto ? 44 : 58), alt = base1 - cT - 6, l = Math.min(alt / 2.46, w * (alto ? 0.4 : 0.3)); m.teo = { l, a: [w / 2 - l * 0.2, cT + 6 + (alt - l * 2.46) / 2 + l * 1.44] }; m.aula = [w / 2, cT + 6 + alt / 2, alto ? w * 0.46 : Math.min(w * 0.4, h * 0.95), alt / 2]; }
      m.ceu = [w / 2, (cT + cB) / 2, alto ? w * 0.44 : Math.min(w * 0.4, h * 0.95), (cB - cT) / 2];
      px(formula, { top: topoCasal - (alto ? 62 : 58) }); px(aviso, { top: topoCasal - 96 });
      const aoLado = !alto && (baixo || fimTxt.length > 2); // ao meio só cabem duas linhas
      px(dica, baixo && !alto ? lado : meio); px(letras, aoLado ? lado : meio);
      letras.classList.toggle('is-lado', aoLado && baixo);
      if (m.print) porPrint(m.print);
      // as linhas: um arco entre estrelas vizinhas, os dois arcos de dentro e o brilho que dá a volta
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      if (!svg.childNodes.length) {
        let s = '';
        TRACOS.forEach((_, i) => { const n = i < 5 ? ' nte-l--cos' : ''; // cada aliança por cima do seu dono: a do cos à esquerda, a do sen à direita
          s += `<path class="nte-l nte-l--luz${n}" pathLength="1"/><path class="nte-l${n}" pathLength="1"/>`; });
        ['', ' nte-l--cos'].forEach((n) => { s += `<path class="nte-l nte-l--luz nte-dentro${n}" pathLength="1"/><path class="nte-l nte-dentro${n}" pathLength="1"/>`; });
        s += '<circle class="nte-volta" pathLength="1"/><circle class="nte-volta nte-volta--2" pathLength="1"/><text class="nte-gravado">sen(x)</text><text class="nte-gravado nte-gravado--2">cos(x)</text>';
        svg.innerHTML = s;
      }
      const ps = svg.querySelectorAll('.nte-l');
      TRACOS.forEach(([a, b], i) => { const d = arco(0, m.pos[a], m.pos[b], raio, 0, i < 5 ? 1 : 0); ps[i * 2].setAttribute('d', d); ps[i * 2 + 1].setAttribute('d', d); });
      [0, 1].forEach((l) => { const d = arco(0, m.pos[0], m.pos[9], raio, 0, l); ps[20 + l * 2].setAttribute('d', d); ps[21 + l * 2].setAttribute('d', d); });
      [-1, 1].forEach((l, i) => {
        const [x, y] = roda(l * 0.6, 0), c = svg.querySelectorAll('.nte-volta')[i], t = svg.querySelectorAll('.nte-gravado')[1 - i];
        c.setAttribute('cx', f1(m.cx + x * raio)); c.setAttribute('cy', f1(m.cy + y * raio)); c.setAttribute('r', f1(raio));
        const [tx, ty] = roda(l * 0.98, 0); t.setAttribute('x', f1(m.cx + tx * raio)); if (t.lastElementChild) t.lastElementChild.setAttribute('x', f1(m.cx + tx * raio)); t.setAttribute('y', f1(m.cy + ty * raio)); t.setAttribute('font-size', f1(raio * 0.25)); t.setAttribute('transform', `rotate(${f1(INCL / GR)} ${f1(m.cx + tx * raio)} ${f1(m.cy + ty * raio)})`);
      });
    }
    function porPrint(p) {
      const f = m.foto, lado = !m.alto && !m.baixo;
      p.classList.toggle('is-ao-alto', lado);
      const lw = Math.min(f.width - 28, lado ? 270 : 330), lh = Math.min(f.height - 16, lado ? 430 : 236);
      p.style.width = f1(lw) + 'px'; p.style.height = f1(lh) + 'px';
      p.style.left = f1(f.left + (f.width - lw) / 2) + 'px'; p.style.top = f1(f.top + (f.height - lh) / 2) + 'px';
    }
    const ligar = () => { const ps = svg.querySelectorAll('.nte-l'); TRACOS.forEach(([a, b], i) => { if (acesa[a] && acesa[b]) { ps[i * 2].classList.add('is-on'); ps[i * 2 + 1].classList.add('is-on'); } }); };
    const pintarEstrelas = () => estrelas.forEach((b, i) => {
      b.classList.toggle('is-acesa', acesa[i]); b.disabled = acesa[i];
      if (acesa[i]) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); } else b.setAttribute('aria-label', 'Estrela por acender');
    });

    medir(); pintarEstrelas();
    const ro = window.ResizeObserver ? new ResizeObserver(medir) : null; if (ro) ro.observe(palco); else window.addEventListener('resize', medir);

    /* ---- profundidade: as camadas seguem o rato ou o dedo, devagar */
    let ax = 0, x = 0, vivo = true;
    const mexe = (e) => { ax = (e.clientX / Math.max(1, m.w) - 0.5) * 2; };
    if (!calmo) {
      raiz.addEventListener('pointermove', mexe);
      const passo = () => {
        if (!vivo || !raiz.isConnected) return;
        if (Math.abs(ax - x) > 0.002) {
          x += (ax - x) * 0.045;
          prado.style.transform = `translate3d(${f1(-x * 5)}px,0,0)`; monte.style.transform = `translate3d(${f1(-x * 9)}px,0,0)`; frente.style.transform = `translate3d(${f1(-x * 17)}px,0,0)`;
        }
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    }

    memorias.forEach((k) => { const f = (window.PHOTOS || {})[k.foto]; if (f) { const i = new Image(); i.decoding = 'async'; i.src = f.src; } });

    /* ---- a espera por um toque; ao fim de 8 s, uma estrela chama */
    let escolher = null, chama = 0;
    estrelas.forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); som.acordar(); if (acesa[i]) return; if (escolher) { const f = escolher; escolher = null; f(i); } else sinal.saltar(); }));
    raiz.addEventListener('click', () => { if (!escolher && feito === Infinity) sinal.saltar(); });
    const chamar = () => { clearTimeout(chama); chama = setTimeout(() => { const i = acesa.indexOf(false); if (i >= 0 && escolher && raiz.isConnected) estrelas[i].classList.add('is-chama'); }, 8000); };
    // espera por uma estrela tocada; a partir da segunda, também pela frase seguinte da música
    const tocar = (k) => new Promise((ok) => {
      const fim = (i) => { clearInterval(v); escolher = null; ok(i); };
      const v = setInterval(() => { if (sinal.saiu) clearInterval(v); else if (k && leitor.t() >= FRASES[k] + atraso) fim(acesa.indexOf(false)); }, 100);
      escolher = fim; raiz.classList.add('is-a-escolher'); chamar();
    });

    /* ---- a luz do céu: um só ciclo, sempre certo com a música */
    let feito = Infinity, figura = -1, saltou = false;
    /* ---- o que se diz: uma frase de cada vez e, por baixo, as contas */
    let dita = '';
    function legenda(b, k) {
      const L = LICOES[b]; let i = -1; if (L && k >= 0.9) while (i + 1 < L.passos.length && k >= L.passos[i + 1][0]) i++;
      const chave = !L || k < 0.9 || (i < 0 && L.passos.length) ? '' : b + '.' + i; if (chave === dita) return;
      dita = chave; formula.classList.remove('is-on'); if (!chave) return;
      setTimeout(() => {
        if (dita !== chave) return;
        const ls = i >= 0 ? [el('b', '', L.passos[i][1])] : [];
        if (i >= (L.desde || -1)) L.contas.forEach((q) => { const l = el('span', q.length > 1 ? 'nte-soma' : ''); q.forEach(([d, t]) => l.append(d ? el('i', 'nte-t-' + d, t) : t)); ls.push(l); });
        formula.replaceChildren(...ls); formula.classList.add('is-on');
      }, 420);
    }

    /* ---- o coração: um ponto de luz desenha-o devagar e só depois se enche */
    const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    let giro = 0, giroAnt = 0;
    function estadoAula(b, k) {
      const agora = performance.now(), dt = Math.min(0.1, (agora - giroAnt) / 1000), abre = b === 6 ? suave((k - 14.8) / 2) : 1; giroAnt = agora;
      if (abre === 0) giro = 0; else giro += dt * 0.12 * abre;
      return [b === 6 ? Math.min(1, Math.max(0, (k - 3.4) / 11)) : 1, 1, abre, giro];
    }
    function caneta(b, k, a, ceu) {
      const on = b === 6 && k > 2.8 && a[2] < 0.3; pena.classList.toggle('is-on', on); if (!on) return;
      const [cx, cy, rx, ry] = ceu, t = a[0] * Math.PI * 2, S = Math.min(rx, ry) * 0.86 / 15.5, p = pena.firstChild; pena.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`);
      p.setAttribute('cx', f1(cx + 16 * Math.sin(t) ** 3 * S)); p.setAttribute('cy', f1(cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) * S));
    }

    /* ---- o teorema: o ângulo anda sozinho, ou com o dedo dela, e acaba nos dois iguais */
    let teoX = 0.35, teoAlvo = null, teoVisto = 0;
    raiz.addEventListener('pointermove', (e) => {
      if (figura < 0 || DANCA[figura][1] !== 8 || !m.teo || !e.isPrimary) return;
      const [x, y] = m.teo.a; teoAlvo = Math.min(1.3, Math.max(0.27, Math.atan2(y - e.clientY, Math.max(1, e.clientX - x)))); teoVisto = performance.now();
    });
    function estadoTeo(t) {
      const k = Math.max(0, t - DANCA.find((d) => d[1] === 8)[0]) / CALMA, falta = FECHO - 2.6 - t, r = suave;
      let alvoX = 0.35 + (CERTO - 0.35) * r((k - 4.8) / 3.6) + (k < SOLTA ? 0 : Math.sin((k - SOLTA) * 0.9) * 0.36);
      if (teoAlvo !== null && performance.now() - teoVisto < 2600 && k > SOLTA) alvoX = teoAlvo;
      if (falta < 2.4) alvoX = Math.PI / 4;
      teoX = k < SOLTA ? alvoX : teoX + (alvoX - teoX) * 0.07; // até lá é sempre certo com a música
      return { x: teoX, q: r((k - 9.8) / 3.4) + r((k - 14.6) / 3.2), c: r((k - 19.4) / 4.4), l1: r((k - 1) / 2), l2: r((k - 4.8) / 1.6), a: m.teo.a, l: m.teo.l, k };
    }
    function teorema(t) {
      if (t < 0) { teo.classList.remove('is-on'); return; }
      const e = estadoTeo(t), { l, a: [ox, oy], c: jt } = e, se = Math.sin(e.x), co = Math.cos(e.x), c2 = co * co, qS = Math.min(1, e.q), qC = Math.max(0, e.q - 1), lc = l * co, ls = l * se, Px = ox + lc, Py = oy - ls, d = teo.children, fora = 1 - Math.min(1, jt * 1.6), vem = Math.max(0, jt * 2 - 1);
      const por = (i, p, o) => { d[i].setAttribute('d', p); d[i].style.opacity = o; };
      // um quadrado a partir de um canto e de dois lados, e os quadradinhos lá dentro
      const quadro = ([x, y], [ax, ay], [bx, by]) => `M${f1(x)} ${f1(y)}l${f1(ax)} ${f1(ay)}l${f1(bx)} ${f1(by)}l${f1(-ax)} ${f1(-ay)}Z`;
      const grade = ([x, y], [ax, ay], [bx, by], n) => { let g = ''; for (let i = 1; i < n; i++) { const k = i / n; g += `M${f1(x + ax * k)} ${f1(y + ay * k)}l${f1(bx)} ${f1(by)}M${f1(x + bx * k)} ${f1(y + by * k)}l${f1(ax)} ${f1(ay)}`; } return g; };
      const qs = [[Px, oy], [ls, 0], [0, -ls]], qc = [[ox, oy], [lc, 0], [0, lc]], qh = [[ox, oy], [lc, -ls], [-ls, -lc]]; // cada um encostado ao seu lado do triângulo, para fora
      teo.classList.add('is-on'); teo.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`);
      por(0, `M${f1(ox - l * 1.06)} ${f1(oy)}H${f1(ox + l * 1.06)}M${f1(ox)} ${f1(oy + l * 1.06)}V${f1(oy - l * 1.06)}`, e.l1 * 0.3);
      por(1, `M${f1(ox - l)} ${f1(oy)}a${f1(l)} ${f1(l)} 0 1 1 ${f1(l * 2)} 0a${f1(l)} ${f1(l)} 0 1 1 ${f1(-l * 2)} 0`, e.l1);
      por(2, grade(...qc, 6), qC * fora); por(3, grade(...qs, 8), qS * fora); por(4, quadro(...qc), qC * fora); por(5, quadro(...qs), qS * fora);
      por(6, grade(...qh, 10), vem); por(7, quadro(...qh), vem);
      por(8, `M${f1(ox)} ${f1(oy)}H${f1(ox + lc * e.l2)}`, e.l2); por(9, `M${f1(Px)} ${f1(oy)}V${f1(oy - ls * e.l2)}`, e.l2); por(10, `M${f1(ox)} ${f1(oy)}L${f1(Px)} ${f1(Py)}`, e.l1);
      const z = Math.min(10, l * 0.06); por(11, `M${f1(Px - z)} ${f1(oy)}V${f1(oy - z)}H${f1(Px)}`, e.l2 * 0.85);
      const g = l * 0.17; por(12, `M${f1(ox + g)} ${f1(oy)}A${f1(g)} ${f1(g)} 0 0 0 ${f1(ox + g * co)} ${f1(oy - g * se)}`, e.l2);
      d[13].setAttribute('cx', f1(Px)); d[13].setAttribute('cy', f1(Py)); d[13].style.opacity = e.l1;
      const F = Math.max(17, l * 0.12), meio = (u) => [ox + lc * u - ls * 0.5, oy - ls * u - lc * 0.5], [bx, by] = meio(c2 / 2), [gx, gy] = meio(c2 + se * se / 2), dentro = e.l2 > 0.5 ? 1 : -1;
      // o nome de cada lado dá lugar ao do seu quadrado, e volta quando a luz sai de lá
      const nomes = [
        ['1', ox + lc * 0.6 + dentro * se * F * 0.7, oy - ls * 0.6 + dentro * co * F * 0.7, F * 1.1, e.l1, ''], ['x', ox + g * 1.5 * Math.cos(e.x / 2), oy - g * 1.5 * Math.sin(e.x / 2), F * 0.9, e.l2, ''],
        ['cos(x)', ox + lc * 0.5, oy + F * 0.8, F, e.l2 * Math.max(1 - qC * 2, vem), 'c'], ['sen(x)', Px + F * 1.6, oy - ls * 0.45, F, e.l2 * Math.max(1 - qS * 2, vem), 's'],
        ['cos²(x)', ox + lc * 0.5, oy + lc * 0.5, F * 1.15, qC * fora, 'c'], ['sen²(x)', Px + ls * 0.5, oy - ls * 0.5, F * 1.25, qS * fora, 's'],
        ['cos²(x)', bx, by, F, vem * (c2 > 0.2 ? 1 : 0), 'c'], ['sen²(x)', gx, gy, F, vem * (se * se > 0.2 ? 1 : 0), 's'],
      ];
      nomes.forEach(([x, tx, ty, fs, o, cl], i) => { const n = d[14 + i]; if (n.textContent !== x) n.textContent = x; n.setAttribute('x', f1(tx)); n.setAttribute('y', f1(ty)); n.setAttribute('font-size', f1(fs)); n.setAttribute('class', cl ? 'nte-t-' + cl : ''); n.style.opacity = o; });
    }

    let ceuAgora = null, aoQuadrado = false;
    function luz() {
      if (!vivo || !danca) return;
      if (sinal.saiu || !raiz.isConnected) { fecharTudo(); return; }
      requestAnimationFrame(luz);
      try {
        if (!danca.pronto() || !m.ceu) return;
        const t = leitor.t(); let q = -1; while (q + 1 < DANCA.length && t >= DANCA[q + 1][0]) q++;
        if (feito === Infinity) q = -1;
        const ini = q < 0 ? feito : DANCA[q][0], a = q < 0 ? 0 : q ? DANCA[q - 1][1] : 1, b = q < 0 ? (feito === Infinity ? 0 : 1) : DANCA[q][1], k = t - ini, aula = b === 6 || b === 8;
        // no coração e no teorema o prado desce e o céu cresce, sem saltos
        const alvo = aula ? m.aula : m.ceu; ceuAgora = !ceuAgora || b === 0 || ceuAgora.w !== m.w || ceuAgora.h !== m.h ? Object.assign([...alvo], { w: m.w, h: m.h }) : Object.assign(ceuAgora.map((v, i) => v + (alvo[i] - v) * 0.06), { w: m.w, h: m.h });
        // enquanto uma figura dá lugar à outra, a que sai continua aberta
        const dela = estadoAula(b, k);
        danca.quadro({ t, a, b, m: b === 0 ? 0 : Math.min(1, Math.max(0, k / (q < 0 ? 4.2 : MUDA))), forca: b === 0 ? 0.55 : 1, anel: [m.cx, m.cy, m.raio], ceu: ceuAgora, incl: INCL, teo: estadoTeo(t), aula: dela });
        caneta(b, k, dela, ceuAgora);
        if (q !== figura) {
          const dentro = q >= 0 && q < DANCA.length - 1; figura = q; raiz.classList.toggle('is-danca', dentro); raiz.classList.toggle('is-teorema', dentro && aula);
          setTimeout(() => { if (window.Ceu && figura === q) window.Ceu.pausar(dentro && vivo); }, dentro ? 2500 : 0);
        }
        legenda(q >= 0 ? b : feito === Infinity ? -1 : 0, b === 8 ? k / CALMA : k);
        // antes de dançarem, os anéis dizem quem são; no fim, voltam ao quadrado
        raiz.classList.toggle('is-sen', q < 0 && feito !== Infinity && k > 2.4); raiz.classList.toggle('is-cos', q < 0 && feito !== Infinity && k > 4.9);
        if (q >= 1 && !aoQuadrado) { aoQuadrado = true; svg.querySelectorAll('.nte-gravado').forEach((n, i) => { n.innerHTML = `${i ? 'cos²' : 'sen²'}<tspan class="nte-dono" x="${n.getAttribute('x')}" dy="1.25em">${i ? 'eu' : 'tu'}</tspan>`; }); }
        teorema(b === 8 ? t : -1);
      } catch (x) { console.warn('Natal, dança:', x); danca = null; if (window.Ceu) window.Ceu.pausar(false); tela.remove(); pena.remove(); teo.remove(); raiz.classList.remove('is-danca', 'is-teorema'); }
    }
    // se ela sair a meio, seja em que passo for, cala-se tudo
    const vigia = setInterval(() => { if (sinal.saiu) fecharTudo(); }, 100);
    function fecharTudo() { clearInterval(vigia); vivo = false; figura = -2; if (window.Ceu) window.Ceu.pausar(false); leitor.fechar(); if (danca) danca.fechar(); danca = null; if (ro) ro.disconnect(); else window.removeEventListener('resize', medir); }
    const ate = (seg) => new Promise((ok) => { const v = setInterval(() => { if (sinal.saiu) { clearInterval(v); fecharTudo(); } else if (saltou || !danca || leitor.t() >= seg) { clearInterval(v); ok(); } }, 80); });
    saltar.addEventListener('click', (e) => { e.stopPropagation(); saltou = true; sinal.saltar(); });
    if (danca) { luz(); const toca = (e) => danca && danca.dedo(e.clientX, e.clientY, 1); raiz.addEventListener('pointermove', toca); raiz.addEventListener('pointerdown', toca); }


    async function memoria(i, k) {
      clearTimeout(chama); raiz.classList.remove('is-a-escolher');
      estrelas.forEach((b) => b.classList.remove('is-chama'));
      acesa[i] = true; pintarEstrelas(); estrelas[i].classList.add('is-flor');
      som.estrela(k + 2); vibrar(18); dica.classList.add('is-fora');
      const mem = memorias[k], f = mem && (window.PHOTOS || {})[mem.foto];
      if (mem) {
        const p = el('figure', 'nte-print'), cx = el('div', 'nte-print__foto'), img = el('img');
        if (f) { cx.style.backgroundImage = `url(${f.thumb})`; img.src = f.src; } img.alt = ''; img.onerror = () => img.remove();
        cx.appendChild(img); p.append(cx, el('figcaption', '', mem.frase));
        p.style.setProperty('--r', (k % 2 ? 1.6 : -1.8) + 'deg');
        raiz.appendChild(p); m.print = p; porPrint(p);
        // nasce na estrela e volta para lá
        const r = p.getBoundingClientRect(), o = raiz.getBoundingClientRect(), s = m.pos[i];
        const longe = `translate(${f1(s[0] + o.left - r.left - r.width / 2)}px, ${f1(s[1] + o.top - r.top - r.height / 2)}px) rotate(-14deg) scale(.04)`;
        const pousado = `rotate(${k % 2 ? 1.6 : -1.8}deg)`;
        await sinal.esperar(calmo ? 0 : 260);
        if (p.animate && !calmo) p.animate([{ transform: longe, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: pousado, opacity: 1 }], { duration: 950, easing: 'cubic-bezier(.2,.8,.25,1)' });
        p.classList.add('is-on');
        await sinal.esperar(950 + 5400);
        if (p.animate && !calmo) { const a = p.animate([{ transform: pousado, opacity: 1 }, { opacity: 0.9, offset: 0.7 }, { transform: longe, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.6,0,.8,.3)', fill: 'forwards' }); await a.finished.catch(() => {}); }
        p.remove(); m.print = null;
        if (!calmo) som.estrela(k + 4);
      }
      ligar(); estrelas[i].classList.remove('is-flor');
    }

    return (async () => {
      await sinal.esperar(60); raiz.classList.add('is-on');
      if (cfg.entrar) await cfg.entrar;
      await sinal.esperar(calmo ? 200 : cfg.entrar ? 700 : 2200); ligar(); dica.classList.add('is-on'); raiz.classList.add('is-pronta');
      focar(estrelas[acesa.indexOf(false)]);
      for (let k = 0; k < 6; k++) {
        const i = await tocar(k);
        // se ficou muito tempo a olhar, a música volta ao princípio, para chegar até à última memória
        if (!k) { comecar(); atraso = leitor.t(); if (atraso > 44) { atraso = VOLTA; leitor.ir(VOLTA); } }
        await memoria(i, k);
        if (sinal.saiu) return new Promise(() => {});
        const seg = acesa.indexOf(false); if (seg >= 0) focar(estrelas[seg]);
      }
      raiz.classList.remove('is-a-escolher'); saltar.hidden = false;
      if (danca) {
        await leitor.ir(VOLTA); if (sinal.saiu) return new Promise(() => {});
        feito = leitor.t(); raiz.classList.add('is-aneis'); svg.querySelectorAll('.nte-dentro').forEach((x) => x.classList.add('is-on'));
        await ate(FECHO);
      } else await sinal.esperar(700);
      // fecham-se as alianças
      raiz.classList.remove('is-danca', 'is-teorema'); raiz.classList.add('is-completa');
      svg.querySelectorAll('.nte-dentro').forEach((q) => q.classList.add('is-on')); vibrar([20, 70, 20, 70, 45]);
      if (!saltou) {
        await sinal.esperar(2600); formula.classList.add('is-fora');
        for (const t of fimTxt) { const l = el('p', '', t); letras.appendChild(l); void l.offsetWidth; l.classList.add('is-on'); await sinal.esperar(1900); }
        if (danca) await ate(pista.duracao - 0.6); // sem a dança não se espera pelo fim da música
        // o silêncio: só a aurora, o vento e a respiração dos dois
        if (!saltou) await sinal.esperar(4500);
      }
      leitor.calar(1.2); raiz.classList.remove('is-on'); raiz.classList.add('is-fora');
      await new Promise((ok) => setTimeout(ok, calmo ? 50 : 1300));
      fecharTudo();
      if (sinal.saiu) return new Promise(() => {});
      raiz.remove();
    })();
  }

  window.Natal.constelacao = constelacao;
})();
