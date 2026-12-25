/* ==========================================================================
   O NATAL, a luz: o que os dois espetáculos em WebGL têm em comum
   (js/natal/mosaico.js e js/natal/danca.js).

   Natal.luz(canvas, { alfa }) -> null se não houver WebGL, ou
     { gl, programa, textura, sementes, medir, ritmo, fechar }
   ========================================================================== */
(function () {
  'use strict';

  // ruído barato, igual nos dois
  const RUIDO = `
float acaso(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(acaso(i), acaso(i + vec2(1.0, 0.0)), f.x), mix(acaso(i + vec2(0.0, 1.0)), acaso(i + vec2(1.0, 1.0)), f.x), f.y); }
`;

  function luz(cv, o) {
    const gl = cv.getContext('webgl', { alpha: !!o.alfa, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return null;
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const alta = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0;

    // compila em segundo plano: só se pode usar quando pronto() disser que sim
    function programa(vs, fs) {
      const p = gl.createProgram(), partes = [[gl.VERTEX_SHADER, 'precision highp float;' + vs], [gl.FRAGMENT_SHADER, `precision ${alta ? 'highp' : 'mediump'} float;` + fs]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; });
      gl.bindAttribLocation(p, 0, 'a0'); gl.bindAttribLocation(p, 1, 'a1'); gl.linkProgram(p);
      const us = {}; let ok = false;
      return {
        p,
        pronto() {
          if (ok) return true;
          if (gl.isContextLost()) throw new Error('perdeu-se o WebGL');
          if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false;
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((gl.getProgramInfoLog(p) || '') + partes.map((h) => gl.getShaderInfoLog(h) || '').join(' '));
          return (ok = true);
        },
        usar(v) { // { nome: número | [2, 3 ou 4] }; os que acabam em $ são inteiros (texturas)
          gl.useProgram(p);
          Object.entries(v).forEach(([k, x]) => {
            const int = k.endsWith('$'), n = int ? k.slice(0, -1) : k; if (!(n in us)) us[n] = gl.getUniformLocation(p, n);
            if (us[n] === null) return;
            if (int) gl.uniform1i(us[n], x); else if (typeof x === 'number') gl.uniform1f(us[n], x); else gl['uniform' + x.length + 'fv'](us[n], x);
          });
        },
      };
    }
    function textura(fonte) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (Array.isArray(fonte)) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fonte[0], fonte[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      return t;
    }
    const buf = (dados) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW); return b; };
    const quadrado = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    // pontos numa grelha cols × lins, baralhados: desenhar só os primeiros continua a cobrir tudo
    function sementes(cols, lins) {
      const n = cols * lins, uv = new Float32Array(n * 2), r = new Float32Array(n * 4), ordem = new Uint32Array(n);
      for (let i = 0; i < n; i++) ordem[i] = i;
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), q = ordem[i]; ordem[i] = ordem[j]; ordem[j] = q; }
      for (let i = 0; i < n; i++) { const k = ordem[i]; uv[i * 2] = (k % cols + 0.5) / cols; uv[i * 2 + 1] = (Math.floor(k / cols) + 0.5) / lins; for (let j = 0; j < 4; j++) r[i * 4 + j] = Math.random(); }
      const a = buf(uv), b = buf(r);
      return { n, ligar() { gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); } };
    }
    const ecra = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quadrado); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(1); gl.vertexAttrib4f(1, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

    // se o telemóvel não aguentar, desenham-se menos pontos e, depois, com menos píxeis
    const r = { dpr: Math.min(window.devicePixelRatio || 1, o.dpr || 1.75), parte: 1, w: 0, h: 0 };
    let ant = 0, media = 16, quieto = 0;
    function medir() { const w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * r.dpr), H = Math.round(h * r.dpr); r.w = w; r.h = h; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } return w > 0 && h > 0; }
    function ritmo(agora) {
      const d = agora - ant; ant = agora; if (d > 250 || d <= 0) return;
      media += (d - media) * 0.04;
      if (media > 27 && agora - quieto > 1800) { quieto = agora; media = 20; if (r.parte > 0.45) r.parte *= 0.72; else if (r.dpr > 1) { r.dpr = Math.max(1, r.dpr * 0.75); } }
    }
    function fechar() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    return Object.assign(r, { gl, programa, textura, sementes, ecra, medir, ritmo, fechar });
  }

  luz.RUIDO = RUIDO;
  window.Natal.luz = luz;
})();
