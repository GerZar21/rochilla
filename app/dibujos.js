'use strict';
/* Dibujos de los ejercicios. Una sola figura articulada, con la misma pierna y la misma rodilla del logo, que se mueve
   entre posturas. Sin imágenes ni vídeos: todo es SVG calculado aquí, así que funciona sin conexión y pesa muy poco.

   Cómo se define un ejercicio
   - Lienzo de 240 × 170 (o el `vb` que ponga cada uno). El suelo está en y = 160 y la persona mira a la derecha.
   - Ángulos en grados: 0 = derecha, 90 = abajo, -90 = arriba, 180 = izquierda.
   - Postura: h (cadera [x, y]), t (ángulo del tronco, de la cadera al hombro) o s (hombro [x, y]), y las extremidades:
     p = pierna operada (delante, con la rodilla de color), q = la otra pierna, b = brazo de delante, d = brazo de detrás.
   - Una extremidad es ['a', ángulo1, ángulo2, ángulo del pie], ['p', x, y, ángulo del pie, lado] (llega a ese punto y
     la articulación se dobla sola hacia el lado -1 o 1) o ['r', dx, dy, 0, lado] (igual, pero medido desde el hombro).
   - k = posturas en orden; ms = [lo que tarda en llegar a la siguiente, lo que se queda en ella, …].
   - f(u) = postura en función del momento del ciclo (0-1), para pedalear, andar o correr.
   Son esquemas para recordar el gesto: la técnica buena es la que enseña el fisio (y para verla, los vídeos). */
(function () {
  const L = { tronco: 46, cuello: 15, cabeza: 10, brazo: 22, ante: 21, muslo: 40, tibia: 40, pie: 13 };
  const rad = a => a * Math.PI / 180;
  const mas = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];
  const n1 = v => Math.round(v * 10) / 10;
  const mezcla = (a, b, k) => a + (b - a) * k;
  const suave = k => 0.5 - Math.cos(Math.PI * k) / 2;

  /* Dónde queda la rodilla (o el codo) para que la extremidad llegue al punto B */
  function doblar(A, B, l1, l2, lado) {
    const dx = B[0] - A[0], dy = B[1] - A[1], max = l1 + l2 - 0.01;
    let d = Math.hypot(dx, dy) || 0.01;
    const k = d > max ? max / d : 1, T = [A[0] + dx * k, A[1] + dy * k];
    d = Math.max(Math.min(d, max), Math.abs(l1 - l2) + 0.01);
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx);
    return [[A[0] + Math.cos(b + lado * a) * l1, A[1] + Math.sin(b + lado * a) * l1], T];
  }
  function extremidad(A, e, l1, l2) {
    if (e[0] === 'a') { const j = mas(A, e[1], l1); return [j, mas(j, e[2], l2)]; }
    const T = e[0] === 'r' ? [A[0] + e[1], A[1] + e[2]] : [e[1], e[2]];
    return doblar(A, T, l1, l2, e[4] || -1);
  }
  /* Postura intermedia: se mezclan todos los números de las dos */
  function entre(a, b, k) {
    if (Array.isArray(a)) return a.map((v, i) => typeof v === 'number' ? mezcla(v, b[i] ?? v, k) : v);
    if (typeof a === 'number') return mezcla(a, b ?? a, k);
    return a;
  }
  function mezclarPosturas(A, B, k) { const o = {}; for (const c of new Set([...Object.keys(A), ...Object.keys(B)])) o[c] = A[c] === undefined ? B[c] : B[c] === undefined ? A[c] : entre(A[c], B[c], k); return o; }
  function posturaEn(def, u) {
    if (def.f) return def.f(u);
    const k = def.k; if (k.length === 1) return k[0];
    const ms = def.ms || k.flatMap((_, i) => i < k.length - 1 ? [900, 600] : [1000, 350]);
    const total = ms.reduce((a, b) => a + b, 0); let t = u * total;
    for (let i = 0; i < k.length; i++) {
      const ida = ms[i * 2], pausa = ms[i * 2 + 1], sig = k[(i + 1) % k.length];
      if (t < ida) return mezclarPosturas(k[i], sig, suave(t / ida));
      t -= ida; if (t < pausa) return sig; t -= pausa;
    }
    return k[0];
  }
  const duracion = def => def.f ? (def.ciclo || 1600) : def.k.length === 1 ? 0 : (def.ms || def.k.flatMap((_, i) => i < def.k.length - 1 ? [900, 600] : [1000, 350])).reduce((a, b) => a + b, 0);

  /* Puntos del cuerpo a partir de la postura */
  function cuerpo(p) {
    const h = p.h, ang = p.s ? Math.atan2(p.s[1] - h[1], p.s[0] - h[0]) * 180 / Math.PI : (p.t ?? -90);
    const s = mas(h, ang, L.tronco), g = p.g || 0;
    const cab = mas(s, ang + (p.c || 0), L.cuello);
    const hp = [h[0] + g, h[1]], hq = [h[0] - g, h[1]], sb = [s[0] + g * 1.5, s[1] + (g ? 3 : 0)], sd = [s[0] - g * 1.5, s[1] + (g ? 3 : 0)];
    const p1 = extremidad(hp, p.p, L.muslo, L.tibia), q1 = extremidad(hq, p.q || p.p, L.muslo, L.tibia);
    const b1 = p.b ? extremidad(sb, p.b, L.brazo, L.ante) : null, d1 = p.d ? extremidad(sd, p.d, L.brazo, L.ante) : null;
    return {
      h, s, cab, g, ang, hp, hq, sb, sd, cv: p.cv || 0, mu: p.mu || 0, o: p.o,
      pr: p1[0], pt: p1[1], pd: mas(p1[1], p.p[3] ?? 3, p.g ? L.pie * 0.7 : L.pie),
      qr: q1[0], qt: q1[1], qd: mas(q1[1], (p.q || p.p)[3] ?? 3, p.g ? L.pie * 0.7 : L.pie),
      bc: b1?.[0], bm: b1?.[1], dc: d1?.[0], dm: d1?.[1],
    };
  }
  const pt = q => `${n1(q[0])} ${n1(q[1])}`;
  const linea = (c, w, ...ps) => `<path class="${c}" stroke-width="${w}" d="M${ps.map(pt).join('L')}"/>`;
  const caja = (x, y, w, h, r = 5, c = 'fg-o') => `<rect class="${c}" x="${n1(x)}" y="${n1(y)}" width="${w}" height="${h}" rx="${r}"/>`;
  const bola = (q, r, c = 'fg-o') => `<circle class="${c}" cx="${n1(q[0])}" cy="${n1(q[1])}" r="${r}"/>`;
  const trazo = (d, w = 4, c = 'fg-ol') => `<path class="${c}" stroke-width="${w}" d="${d}"/>`;

  /* Músculo que trabaja: una línea fina de color por el lado que toca */
  function musculo(m, j) {
    const lado = (A, B, k) => { const a = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.PI / 2, x = Math.cos(a) * k, y = Math.sin(a) * k; const e = (q, w) => [A[0] + (B[0] - A[0]) * w + x, A[1] + (B[1] - A[1]) * w + y]; return [e(0, 0.2), e(0, 0.8)]; };
    const segs = { muslo: [j.hp, j.pr, 2.2], isquio: [j.hp, j.pr, -2.2], gemelo: [j.pr, j.pt, -1.6], tronco: [j.h, j.s, 0], muslo2: [j.hq, j.qr, 2.2] };
    if (m === 'gluteo') return bola([j.hp[0], j.hp[1]], 5, 'fg-mg');
    const [A, B, k] = segs[m] || segs.muslo, [a, b] = lado(A, B, k);
    return linea('fg-m', 5, a, b);
  }
  function dibujar(def, u) {
    const j = cuerpo(posturaEn(def, u)); let s = '';
    if (def.detras) s += def.detras(j);
    if (j.dc) s += linea('fg-l', 8, j.sd, j.dc, j.dm);
    s += linea('fg-l', 12, j.hq, j.qr) + linea('fg-l', 10.5, j.qr, j.qt) + linea('fg-l', 8.5, j.qt, j.qd);
    if (def.medio) s += def.medio(j);
    if (j.g) s += linea('fg-t', 8, j.hp, j.hq) + linea('fg-t', 9, j.sb, j.sd);
    const mitad = [(j.h[0] + j.s[0]) / 2 + Math.cos(rad(j.ang + 90)) * j.cv, (j.h[1] + j.s[1]) / 2 + Math.sin(rad(j.ang + 90)) * j.cv];
    s += `<path class="fg-t" stroke-width="${j.g ? 22 : 17}" d="M${pt(j.h)}Q${pt(mitad)} ${pt(j.s)}"/>` + bola(j.cab, L.cabeza, 'fg-c');
    s += linea('fg-p', 13, j.hp, j.pr) + linea('fg-p', 11, j.pr, j.pt) + linea('fg-p', 8.5, j.pt, j.pd);
    if (def.m && j.mu > 0.02) s += `<g opacity="${n1(j.mu)}">${musculo(def.m, j)}</g>`;
    s += bola(j.pr, 7.6, 'fg-r');
    if (def.delante) s += def.delante(j);
    if (j.bc) s += linea('fg-b', 8, j.sb, j.bc, j.bm);
    if (def.encima) s += def.encima(j);
    return s;
  }

  /* ---------- Muebles y material ---------- */
  const suelo = trazo('M8 161H232', 2, 'fg-s');
  const cama = caja(20, 158, 206, 9, 4.5, 'fg-o') + caja(38, 147, 30, 12, 6, 'fg-o2');
  const esterilla = caja(26, 158, 194, 5, 2.5);
  const silla = (x = 68, y = 120) => trazo(`M${x + 3} ${y - 44}V160M${x + 3} ${y + 3}H${x + 48}V160`, 5);
  const pared = (x, y = 4) => caja(x, y, 9, 157 - y, 3);
  const escalon = (x, y, w) => caja(x, y, w, 160 - y, 4);
  const pesa = q => trazo(`M${n1(q[0] - 9)} ${n1(q[1])}H${n1(q[0] + 9)}`, 4, 'fg-kl') + trazo(`M${n1(q[0] - 9)} ${n1(q[1] - 5)}V${n1(q[1] + 5)}M${n1(q[0] + 9)} ${n1(q[1] - 5)}V${n1(q[1] + 5)}`, 5, 'fg-kl');
  const disco = (q, r = 15) => bola(q, r, 'fg-disco') + bola(q, 3, 'fg-k');
  const banda = (a, b) => trazo(`M${pt(a)}L${pt(b)}`, 3.5, 'fg-banda');
  const cono = x => `<path class="fg-k" d="M${x} 160l7-20h2l7 20z"/>`;
  const bicicleta = trazo('M96 82L112 132H168M160 158L146 58h10M112 132L98 158M88 159H182', 5) + `<circle class="fg-ol" stroke-width="5" cx="168" cy="134" r="16"/>` + trazo('M86 81H110', 6, 'fg-kl') + trazo('M146 58h12', 6, 'fg-kl');
  const maquina = trazo('M78 60V160M78 121H124V160', 6) + caja(74, 58, 9, 62, 4, 'fg-o2') + caja(78, 116, 44, 8, 4, 'fg-o2');
  const banco = caja(46, 123, 104, 8, 4, 'fg-o2') + trazo('M62 131V160M134 131V160', 5);
  const mesa = trazo('M136 97H200M190 97V160', 6);

  /* ---------- Posturas que se repiten ---------- */
  const enPie = (x = 112) => ({ h: [x, 74], t: -90, p: ['p', x, 152, 3, -1], q: ['p', x + 5, 152, 3, -1], b: ['a', 96, 84], d: ['a', 92, 80] });
  const tumbada = (x = 114) => ({ h: [x, 149.5], t: 180, c: 4, b: ['a', 12, -4], d: ['a', 14, 0] });
  const carrera = (u, o = {}) => {
    const w = 2 * Math.PI * u, A = o.amp ?? 34, B = o.dob ?? 70, base = o.base ?? 12, x = o.x ?? 112, y = o.y ?? 82, inc = o.inc ?? -80;
    const pierna = f => { const m = 90 - A * Math.sin(f) - (o.sube || 0), r = base + B * Math.max(0, Math.sin(f - 2.2)) + (o.dobla || 0) * Math.max(0, Math.sin(f)); return ['a', m, m + r, m + r - 88]; };
    const brazo = f => { const m = 90 + (o.braz ?? 34) * Math.sin(f); return ['a', m, m - (o.codo ?? 82)]; };
    const p = pierna(w), q = pierna(w + Math.PI);
    /* La cadera sube o baja lo justo para que el pie más bajo toque el suelo */
    const bajo = e => Math.sin(rad(e[1])) * L.muslo + Math.sin(rad(e[2])) * L.tibia;
    const alto = o.fijo ? y : 152 - Math.max(bajo(p), bajo(q)) - (o.vuelo || 0) * Math.pow(Math.sin(w), 2);
    return { h: [x, alto], t: inc, p, q, b: brazo(w + Math.PI + 0.2), d: brazo(w + 0.2) };
  };
  const pasos = u => { const x = (u * 46) % 46; return trazo(`M${n1(214 - x)} 161h-14M${n1(214 - x - 46)} 161h-14M${n1(214 - x - 92)} 161h-14M${n1(214 - x - 138)} 161h-14`, 2.5, 'fg-s'); };
  const pedalear = u => {
    const c = [130, 131], r = 13, a = 2 * Math.PI * u, q = f => [c[0] + Math.cos(f) * r, c[1] + Math.sin(f) * r], A = q(a), B = q(a + Math.PI);
    return { h: [99, 71], t: -58, p: ['p', A[0], A[1] - 3, 12, -1], q: ['p', B[0], B[1] - 3, 12, -1], b: ['p', 150, 57, 0, 1], d: ['p', 153, 57, 0, 1] };
  };

  const D = {}, BAJO = '20 64 208 106', MEDIO = '6 38 224 132', ALTO = '0 -14 240 184';
  /* ---------- Primeras semanas ---------- */
  D.bombeo = { vb: BAJO, fondo: cama, m: 'gemelo', ms: [600, 350, 600, 350], k: [
    { ...tumbada(), p: ['a', 1, 1, -100], q: ['a', 3, 3, -80], mu: 0 }, { ...tumbada(), p: ['a', 1, 1, -28], q: ['a', 3, 3, -80], mu: 1 }] };
  D.ext_pasiva = { vb: BAJO, fondo: cama + caja(180, 137, 32, 21, 8, 'fg-k'), ms: [1500, 2200, 900, 300], k: [
    { ...tumbada(112), p: ['a', -27, -1, -92], q: ['p', 160, 152, 3, -1] }, { ...tumbada(112), p: ['a', -13.5, -13.5, -104], q: ['p', 160, 152, 3, -1] }] };
  D.desliz_talon = { vb: BAJO, fondo: cama, ms: [1400, 900, 1400, 300], k: [
    { ...tumbada(), p: ['p', 192, 152, -80, -1], q: ['a', 2, 2, -80] }, { ...tumbada(), p: ['p', 158, 152, -30, -1], q: ['a', 2, 2, -80] }] };
  D.cuad_estatico = { vb: BAJO, fondo: cama + caja(143, 154, 22, 7, 3.5, 'fg-k'), m: 'muslo', ms: [450, 2000, 450, 700], k: [
    { ...tumbada(), p: ['a', -7, 8, -76], q: ['p', 160, 152, 3, -1], mu: 0 }, { ...tumbada(), p: ['a', 0.5, 0.5, -96], q: ['p', 160, 152, 3, -1], mu: 1 }] };
  D.slr = { vb: BAJO, fondo: cama, m: 'muslo', ms: [1100, 900, 1300, 400], k: [
    { ...tumbada(), p: ['a', 1, 1, -92], q: ['p', 160, 152, 3, -1], mu: 0.5 }, { ...tumbada(), p: ['a', -33, -33, -126], q: ['p', 160, 152, 3, -1], mu: 1 }] };
  D.rotula = { vb: BAJO, fondo: cama.replace(/<rect class="fg-o2".*$/, ''), ms: [700, 150, 700, 150], k: [
    { h: [74, 149], t: -60, p: ['a', 1, 1, -92], q: ['a', 3, 3, -80], b: ['p', 108, 140, 0, -1], d: ['p', 116, 140, 0, -1] },
    { h: [74, 149], t: -60, p: ['a', 1, 1, -92], q: ['a', 3, 3, -80], b: ['p', 117, 140, 0, -1], d: ['p', 125, 140, 0, -1] }] };
  D.cadera = { vb: BAJO, fondo: cama, m: 'gluteo', ms: [1000, 700, 1200, 350], k: [
    { h: [112, 147], t: 180, c: 6, p: ['a', 0, 0, 20], q: ['a', 3, 3, 24], b: ['a', 22, -14], mu: 0.2 }, { h: [112, 147], t: 180, c: 6, p: ['a', -30, -30, -10], q: ['a', 3, 3, 24], b: ['a', 22, -14], mu: 1 }] };
  const sentada = o => ({ h: [94, 112], t: -91, b: ['r', 15, 38, 0, 1], d: ['r', 18, 38, 0, 1], ...o });
  D.talones_sentado = { fondo: suelo + silla(), m: 'gemelo', ms: [700, 600, 900, 300], k: [
    sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], mu: 0 }), sentada({ p: ['p', 134, 143, 45, -1], q: ['p', 139, 143, 45, -1], mu: 1 })] };
  D.frio = { vb: BAJO, fondo: cama + `<path class="fg-k" d="M136 158L198 122q6-3 8 3l6 27q1 6-6 6z"/>`, delante: j => bola(j.pr, 16, 'fg-frio') + bola(j.pr, 7.6, 'fg-r'), ms: [1600, 200, 1600, 200], k: [
    { ...tumbada(112), p: ['a', -27, -27, -118], q: ['a', 2, 2, -85] }, { ...tumbada(112), cv: 1.5, p: ['a', -27, -27, -118], q: ['a', 2, 2, -85] }] };
  /* Andar con dos muletas */
  D.marcha = { ciclo: 2400, f: u => { const o = carrera(u, { amp: 17, dob: 34, base: 5, braz: 6, codo: 34, inc: -86, x: 108 }); return { ...o, o: [Math.sin(2 * Math.PI * u) * 12, u] }; },
    detras: j => trazo(`M${pt(j.dm)}L${n1(j.dm[0] + 3 - j.o[0])} 158`, 4, 'fg-kl'), fondo: '', delante: j => pasos(j.o[1]), encima: j => trazo(`M${n1(j.bm[0] - 5)} ${n1(j.bm[1] - 26)}L${pt(j.bm)}L${n1(j.bm[0] + 3 - j.o[0])} 158`, 4, 'fg-kl') };
  D.andar = { ciclo: 1500, f: u => ({ ...carrera(u, { amp: 21, dob: 44, base: 5, braz: 22, codo: 26, inc: -87 }), o: [0, u] }), fondo: '', delante: j => pasos(j.o[1]) };

  D.bici = { fondo: suelo + bicicleta, ciclo: 1900, f: pedalear };
  D.bici2 = { ...D.bici, ciclo: 1500 }; D.cal_bici = D.bici; D.x_bici = D.bici2;
  const puente = (sube, o = {}) => { const s = [74, 150], a = sube ? -30 : 0; return { h: mas(s, a, 46), s, c: sube ? 26 : 4, p: ['p', 166, 152, 3, -1], q: ['p', 172, 152, 3, -1], b: ['a', 10, 2], d: ['a', 10, 2], mu: sube ? 1 : 0.15, ...o }; };
  D.puente_dos = { vb: BAJO, fondo: esterilla, m: 'gluteo', k: [puente(0), puente(1)] };
  D.cal_puente = D.puente_dos;
  D.puente_uno = { vb: BAJO, fondo: esterilla, m: 'gluteo', k: [puente(0, { q: ['a', -38, -38, -128] }), puente(1, { q: ['a', -30, -30, -120] })] };
  D.mini_sent = { fondo: suelo + pared(70), m: 'muslo', ms: [900, 900, 1000, 300], k: [
    { h: [91, 76], t: -92, p: ['p', 114, 152, 3, -1], q: ['p', 119, 152, 3, -1], b: ['a', 88, 80], d: ['a', 88, 80], mu: 0.1 }, { h: [91, 88], t: -92, p: ['p', 114, 152, 3, -1], q: ['p', 119, 152, 3, -1], b: ['a', 80, 60], d: ['a', 80, 60], mu: 1 }] };
  D.talones_pie = { vb: ALTO, fondo: suelo + pared(150), m: 'gemelo', ms: [700, 600, 900, 300], k: [
    { ...enPie(), b: ['p', 148, 46, 0, 1], d: ['p', 148, 50, 0, 1], mu: 0 }, { h: [114, 64], t: -90, p: ['p', 114, 142, 45, -1], q: ['p', 119, 142, 45, -1], b: ['p', 148, 42, 0, 1], d: ['p', 148, 46, 0, 1], mu: 1 }] };
  const aUna = o => ({ h: [116, 76], t: -90, p: ['p', 116, 152, 3, -1], q: ['a', 74, 142, 60], b: ['a', 28, 8], d: ['a', 152, 172], ...o });
  D.equilibrio = { fondo: suelo, ms: [1300, 200, 1300, 200], k: [aUna({ t: -93, h: [114, 76] }), aUna({ t: -86, h: [118, 76], q: ['a', 70, 138, 58], b: ['a', 18, 0], d: ['a', 162, 182] })] };
  D.x_una = D.equilibrio;
  D.step_up = { vb: '4 -34 232 200', fondo: suelo + escalon(120, 136, 62), m: 'muslo', ms: [1000, 500, 1200, 350], k: [
    { h: [112, 77], t: -78, p: ['p', 140, 128, 3, -1], q: ['p', 98, 152, 3, -1], b: ['a', 100, 60], d: ['a', 80, 60], mu: 0.3 }, { h: [141, 50], t: -90, p: ['p', 142, 128, 3, -1], q: ['p', 149, 128, 3, -1], b: ['a', 96, 84], d: ['a', 92, 80], mu: 1 }] };
  D.step_down = { vb: '4 -34 232 200', fondo: suelo + escalon(74, 144, 66), m: 'muslo', ms: [1500, 300, 1000, 400], k: [
    { h: [122, 58], t: -90, p: ['p', 122, 136, 3, -1], q: ['p', 146, 132, -12, -1], b: ['a', 60, 30], d: ['a', 60, 30], mu: 0.2 }, { h: [120, 77], t: -78, p: ['p', 122, 136, 3, -1], q: ['p', 154, 149, -18, -1], b: ['a', 40, 20], d: ['a', 40, 20], mu: 1 }] };
  const enPrensa = (d1, d2, o = {}) => { const h = [86, 134], q = d => [h[0] + Math.cos(rad(-32)) * d, h[1] + Math.sin(rad(-32)) * d], A = q(d1), B = q(d2); return { h, t: 214, c: 6, p: ['p', A[0], A[1], -122, -1], q: ['p', B[0] + 2, B[1] + 3, -122, -1], b: ['r', 28, 26, 0, 1], d: ['r', 30, 28, 0, 1], o: q(Math.max(d1, d2)), ...o }; };
  const placa = j => { const c = mas(j.o, -32, 9); return trazo(`M${pt(mas(c, 58, 14))}L${pt(mas(c, -122, 30))}`, 7, 'fg-kl'); };
  const asientoPrensa = suelo + trazo('M92 152L196 84', 5) + trazo('M40 92L82 146H106', 9, 'fg-ol') + trazo('M70 146V160M150 116V160', 5);
  D.prensa = { vb: MEDIO, fondo: asientoPrensa, detras: placa, m: 'muslo', k: [enPrensa(66, 66, { mu: 0.3 }), enPrensa(79, 79, { mu: 1 })] };
  D.prensa_1 = { vb: MEDIO, fondo: asientoPrensa, detras: placa, m: 'muslo', k: [enPrensa(54, 54, { q: ['p', 128, 158, 3, -1], mu: 0.3 }), enPrensa(79, 79, { q: ['p', 128, 158, 3, -1], mu: 1 })] };
  D.fg_sana = { vb: MEDIO, fondo: asientoPrensa, detras: placa, m: 'muslo2', k: [54, 79].map((d, i) => { const e = enPrensa(d, d); return { ...e, q: e.p, p: ['p', 128, 156, 3, -1], mu: i ? 1 : 0.3 }; }) };
  const enMaquina = (a, mu) => ({ h: [96, 108], t: -96, p: ['a', 0, a, a - 90], q: ['a', 2, 92, 2], b: ['r', 6, 40, 0, -1], d: ['r', 8, 40, 0, -1], mu });
  const rodillo = j => bola([mezcla(j.pr[0], j.pt[0], 0.86) + (j.pt[1] - j.pr[1]) * 0.2, mezcla(j.pr[1], j.pt[1], 0.86) - (j.pt[0] - j.pr[0]) * 0.2], 6, 'fg-k');
  D.ext_corta = { fondo: suelo + maquina, m: 'muslo', encima: rodillo, ms: [1100, 700, 1300, 350], k: [enMaquina(90, 0.2), enMaquina(46, 1)] };
  D.ext_completa = { ...D.ext_corta, k: [enMaquina(90, 0.2), enMaquina(1, 1)] };
  const bocaAbajo = (a, mu) => ({ h: [112, 113], t: 180, c: -6, p: ['a', 1, a, a + 88], q: ['a', 2, 2, 90], b: ['a', 118, 168], d: ['a', 118, 168], mu });
  D.curl_isquios = { vb: MEDIO, fondo: suelo + banco, m: 'isquio', encima: j => bola([mezcla(j.pr[0], j.pt[0], 0.86) - (j.pt[1] - j.pr[1]) * 0.2, mezcla(j.pr[1], j.pt[1], 0.86) + (j.pt[0] - j.pr[0]) * 0.2 - 0], 5.5, 'fg-k'), ms: [1000, 500, 1400, 350], k: [bocaAbajo(1, 0.2), bocaAbajo(-94, 1)] };
  const frente = o => ({ h: [112, 76], t: -90, g: 7, p: ['a', 90, 90, 70], q: ['a', 90, 90, 110], b: ['a', 78, 90], d: ['a', 102, 90], ...o });
  D.abd_banda = { fondo: suelo, m: 'gluteo', detras: j => banda(j.pt, j.qt), ms: [900, 600, 1100, 350], k: [frente({ p: ['a', 84, 84, 60], mu: 0.2 }), frente({ t: -91, p: ['a', 58, 58, 30], mu: 1 })] };
  D.lateral = { fondo: suelo, ms: [420, 60, 420, 60, 420, 60, 420, 60], k: [
    frente({ h: [84, 88], p: ['p', 106, 152, 60, -1], q: ['p', 64, 152, 120, 1], b: ['a', 60, -30], d: ['a', 120, 210] }), frente({ h: [108, 84], p: ['p', 126, 152, 60, -1], q: ['p', 98, 152, 120, 1], b: ['a', 60, -30], d: ['a', 120, 210] }),
    frente({ h: [134, 88], p: ['p', 156, 152, 60, -1], q: ['p', 114, 152, 120, 1], b: ['a', 60, -30], d: ['a', 120, 210] }), frente({ h: [108, 84], p: ['p', 122, 152, 60, -1], q: ['p', 92, 152, 120, 1], b: ['a', 60, -30], d: ['a', 120, 210] })] };
  D.cal_lateral = { ...D.lateral, detras: j => banda(j.pr, j.qr), ms: [700, 250, 700, 250, 700, 250, 700, 250] };
  D.x_peso = { fondo: suelo, ms: [1300, 300, 1300, 300], k: [frente({ h: [98, 80], p: ['p', 138, 152, 60, -1], q: ['p', 86, 152, 120, 1] }), frente({ h: [126, 80], p: ['p', 138, 152, 60, -1], q: ['p', 86, 152, 120, 1] })] };

  /* ---------- Fuerza y control ---------- */
  const agachada = (o = {}) => ({ h: [97, 108], t: -60, p: ['p', 118, 152, 3, -1], q: ['p', 124, 152, 3, -1], ...o });
  D.sentadilla = { fondo: suelo, m: 'muslo', encima: j => pesa(j.bm), ms: [1200, 350, 1000, 350], k: [
    { ...enPie(116), b: ['r', 14, 14, 0, 1], d: ['r', 16, 14, 0, 1], mu: 0.1 }, agachada({ b: ['r', 17, 14, 0, 1], d: ['r', 19, 14, 0, 1], mu: 1 })] };
  D.cal_sentadilla = { fondo: suelo, m: 'muslo', ms: [1200, 350, 1000, 350], k: [{ ...enPie(116), mu: 0.1 }, agachada({ h: [100, 102], b: ['a', 10, 0], d: ['a', 12, 2], mu: 1 })] };
  const conBarra = j => disco([j.s[0] - 6, j.s[1] - 2], 14);
  D.fuerza_mant = { vb: '0 -8 240 178', fondo: suelo, m: 'muslo', encima: conBarra, ms: [1200, 300, 1000, 350], k: [{ ...enPie(116), b: ['r', 3, 4, 0, 1], d: ['r', 5, 4, 0, 1], mu: 0.1 }, agachada({ b: ['r', 5, 6, 0, 1], d: ['r', 7, 6, 0, 1], mu: 1 })] };
  D.zancada = { fondo: suelo, m: 'muslo', ms: [1100, 350, 1000, 350], k: [
    { h: [110, 84], t: -90, p: ['p', 146, 152, 3, -1], q: ['p', 74, 143, 48, -1], b: ['a', 94, 86], d: ['a', 92, 84], mu: 0.2 }, { h: [110, 108], t: -88, p: ['p', 146, 152, 3, -1], q: ['p', 74, 143, 48, -1], b: ['a', 94, 86], d: ['a', 92, 84], mu: 1 }], encima: j => pesa(j.bm) };
  D.peso_muerto = { fondo: suelo, m: 'isquio', encima: j => pesa(j.bm), ms: [1300, 350, 1100, 350], k: [
    { ...enPie(114), b: ['a', 86, 88], d: ['a', 84, 88], mu: 0.1 }, { h: [95, 84], t: -16, c: -10, p: ['p', 114, 152, 3, -1], q: ['p', 119, 152, 3, -1], b: ['a', 92, 90], d: ['a', 92, 90], mu: 1 }] };
  D.fuerza_alta = { ...D.peso_muerto, encima: j => disco(j.bm, 17) };
  D.talones_uno = { vb: '4 -34 232 200', fondo: suelo + escalon(124, 143, 70) + pared(178, -30).replace('height="187"', 'height="173"'), m: 'gemelo', ms: [900, 500, 1000, 300], k: [
    { h: [118, 60], t: -90, p: ['p', 118, 138, -18, -1], q: ['a', 76, 146, 60], b: ['p', 158, 32, 0, 1], d: ['p', 158, 36, 0, 1], mu: 0.2 }, { h: [121, 46], t: -90, p: ['p', 121, 124, 45, -1], q: ['a', 76, 146, 60], b: ['p', 160, 22, 0, 1], d: ['p', 160, 26, 0, 1], mu: 1 }] };
  D.plancha_lat = { vb: BAJO, fondo: esterilla, m: 'tronco', ms: [900, 1600, 1000, 300], k: [
    { h: [113, 149], s: [70, 133], c: -8, p: ['p', 206, 151, 40, -1], q: ['p', 206, 154, 40, -1], b: ['a', -70, -80], d: ['a', 92, 4], mu: 0.1 }, { h: [115, 137], s: [70, 130], c: -4, p: ['p', 206, 152, 40, -1], q: ['p', 206, 155, 40, -1], b: ['a', -86, -90], d: ['a', 90, 4], mu: 1 }] };
  D.x_lateral = { vb: BAJO, fondo: esterilla, m: 'tronco', ms: [900, 1400, 1000, 300], k: [
    { h: [113, 149], s: [70, 133], c: -8, p: ['a', 6, 176, 200], q: ['a', 8, 178, 200], b: ['a', -70, -80], d: ['a', 92, 4], mu: 0.1 }, { h: [115, 139], s: [70, 130], c: -4, p: ['a', 14, 178, 200], q: ['a', 16, 178, 200], b: ['a', -86, -90], d: ['a', 90, 4], mu: 1 }] };
  D.perturbaciones = { vb: ALTO, fondo: suelo + caja(98, 153, 42, 7, 3.5, 'fg-k'), ms: [600, 250, 600, 250], delante: j => bola(j.o, 9, 'fg-k'), k: [
    aUna({ h: [116, 70], p: ['p', 116, 145, 3, -1], b: ['r', 34, 8, 0, 1], d: ['r', 34, 12, 0, 1], o: [164, 34] }), aUna({ h: [116, 71], t: -87, p: ['p', 116, 145, 3, -1], b: ['r', 40, 4, 0, 1], d: ['r', 40, 8, 0, 1], o: [218, 26] })] };
  const bicho = o => ({ h: [116, 150], t: 180, c: 4, p: ['a', -88, 2, -84], q: ['a', -84, 4, -84], b: ['a', -88, -90], d: ['a', -92, -90], ...o });
  D.core = { vb: BAJO, fondo: esterilla, m: 'tronco', ms: [1300, 500, 1200, 350], k: [bicho({ mu: 0.3 }), bicho({ p: ['a', -22, -10, -96], d: ['a', -158, -166], mu: 1 })] };
  D.fg_bicho = D.core; D.x_bicho = D.core;

  /* ---------- Correr, saltar y cambiar de dirección ---------- */
  D.trote = { vb: ALTO, ciclo: 760, f: u => ({ ...carrera(u, { vuelo: 8 }), o: [0, u] }), fondo: '', delante: j => pasos(j.o[1]) };
  D.esprint = { ciclo: 520, f: u => ({ ...carrera(u, { amp: 46, dob: 92, inc: -66, vuelo: 10, braz: 48 }), o: [0, u] }), fondo: '', delante: j => pasos(j.o[1]) };
  D.ocho = { ...D.trote, fondo: cono(34) + cono(188) }; D.prevencion = D.trote;
  D.agilidad = { vb: ALTO, ciclo: 520, f: u => ({ ...carrera(u, { amp: 6, sube: 16, dob: 34, dobla: 34, vuelo: 4, braz: 26 }), o: [0, u] }), fondo: suelo, delante: () => trazo('M52 161v-6M84 161v-6M116 161v-6M148 161v-6M180 161v-6', 4, 'fg-kl') };
  D.cal_marcha = { ciclo: 1700, f: u => carrera(u, { amp: 20, sube: 14, dob: 30, dobla: 60, braz: 22 }), fondo: suelo };
  D.pogos = { vb: ALTO, fondo: suelo, m: 'gemelo', ms: [190, 40, 190, 70], k: [{ ...enPie(), h: [112, 77], b: ['a', 100, 40], d: ['a', 98, 40], mu: 0.3 }, { ...enPie(), h: [112, 58], p: ['p', 112, 137, 52, -1], q: ['p', 117, 137, 52, -1], b: ['a', 96, 30], d: ['a', 94, 30], mu: 1 }] };
  const aire = (x, y, o = {}) => ({ h: [x, y], t: -86, p: ['a', 78, 104, 62], q: ['a', 80, 106, 62], b: ['a', 20, -40], d: ['a', 22, -38], ...o });
  const caer = (x, y = 152, o = {}) => ({ h: [x - 15, y - 54], t: -62, p: ['p', x, y, 3, -1], q: ['p', x + 6, y, 3, -1], b: ['a', 40, 10], d: ['a', 42, 12], ...o });
  D.aterrizaje = { vb: '0 -26 240 196', fondo: suelo, m: 'muslo', ms: [320, 60, 360, 1500], k: [caer(112, 152, { b: ['a', 130, 110], d: ['a', 130, 110], mu: 0.6 }), aire(108, 54, { mu: 0.1 })] };
  D.tijera = { vb: '0 -16 240 186', fondo: suelo, ms: [320, 30, 320, 500, 320, 30, 320, 500], k: [
    { h: [110, 104], t: -88, p: ['p', 144, 152, 3, -1], q: ['p', 76, 143, 48, -1], b: ['a', 120, 60], d: ['a', 60, 10] }, { h: [110, 66], t: -90, p: ['a', 78, 112, 60], q: ['a', 100, 130, 80], b: ['a', 90, 30], d: ['a', 90, 30] },
    { h: [110, 104], t: -88, p: ['p', 76, 143, 48, -1], q: ['p', 144, 152, 3, -1], b: ['a', 60, 10], d: ['a', 120, 60] }, { h: [110, 66], t: -90, p: ['a', 100, 130, 80], q: ['a', 78, 112, 60], b: ['a', 90, 30], d: ['a', 90, 30] }] };
  D.aterrizaje_1 = { vb: '4 -40 232 206', fondo: suelo + escalon(46, 132, 52), m: 'muslo', ms: [420, 40, 380, 2000], k: [
    { h: [78, 48], t: -88, p: ['p', 82, 124, 3, -1], q: ['a', 76, 126, 60], b: ['a', 70, 40], d: ['a', 70, 40], mu: 0.1 }, { h: [122, 58], t: -86, p: ['a', 82, 98, 50], q: ['a', 70, 140, 60], b: ['a', 20, -20], d: ['a', 20, -20], mu: 0.1 }, { h: [140, 90], t: -68, p: ['p', 150, 152, 3, -1], q: ['a', 84, 150, 60], b: ['a', 30, 10], d: ['a', 32, 10], mu: 1 }] };
  D.aterrizaje_1.ms = [420, 20, 340, 1900, 700, 200];
  D.saltos_1 = { vb: ALTO, fondo: suelo, ms: [330, 20, 330, 900, 330, 20, 330, 900], k: [
    { h: [66, 90], t: -66, p: ['p', 76, 152, 3, -1], q: ['a', 84, 150, 60], b: ['a', 120, 90], d: ['a', 118, 90] }, { h: [108, 62], t: -80, p: ['a', 74, 102, 40], q: ['a', 66, 140, 60], b: ['a', 20, -10], d: ['a', 20, -10] },
    { h: [146, 90], t: -66, p: ['p', 156, 152, 3, -1], q: ['a', 84, 150, 60], b: ['a', 40, 10], d: ['a', 40, 10] }, { h: [108, 62], t: -90, p: ['a', 96, 120, 60], q: ['a', 80, 146, 60], b: ['a', 40, 0], d: ['a', 40, 0] }] };
  D.cajon = { vb: '0 -34 240 204', fondo: suelo + escalon(128, 122, 70), ms: [360, 30, 340, 1200, 900, 300], k: [caer(82, 152, { b: ['a', 130, 110], d: ['a', 130, 110] }), aire(116, 40, { p: ['a', 40, 96, 20], q: ['a', 44, 100, 20] }), caer(156, 114)] };
  D.deporte = { fondo: suelo, ms: [420, 30, 260, 700], delante: j => bola(j.o, 9, 'fg-k'), k: [
    { h: [104, 76], t: -84, p: ['a', 118, 176, 130], q: ['p', 108, 152, 3, -1], b: ['a', 40, 10], d: ['a', 140, 120], o: [128, 151] }, { h: [106, 76], t: -98, p: ['a', 52, 38, -30], q: ['p', 108, 152, 3, -1], b: ['a', 130, 110], d: ['a', 30, 0], o: [206, 132] }] };

  /* ---------- Variantes de casa ---------- */
  D['prensa_1@casa'] = { fondo: suelo + silla(58, 120), m: 'muslo', ms: [1100, 350, 1500, 400], k: [
    { h: [84, 111], t: -70, p: ['p', 116, 152, 3, -1], q: ['a', 14, 22, -62], b: ['a', 10, 0], d: ['a', 12, 0], mu: 0.5 }, { h: [112, 76], t: -88, p: ['p', 116, 152, 3, -1], q: ['a', 52, 50, -36], b: ['a', 10, 0], d: ['a', 12, 0], mu: 1 }] };
  D['ext_completa@casa'] = { fondo: suelo + silla(), m: 'muslo', detras: j => banda([74, 150], j.pt), ms: [1100, 700, 1300, 350], k: [sentada({ p: ['a', 0, 90, 0], q: ['p', 134, 152, 3, -1], mu: 0.2 }), sentada({ p: ['a', 0, 4, -86], q: ['p', 134, 152, 3, -1], mu: 1 })] };
  D['curl_isquios@casa'] = { fondo: suelo + trazo('M156 80V160M156 122H196V160', 5), m: 'isquio', detras: j => banda([146, 152], j.pt), ms: [1000, 500, 1300, 350], k: [
    { ...enPie(104), q: ['p', 106, 152, 3, -1], b: ['p', 152, 78, 0, 1], d: ['p', 154, 80, 0, 1], mu: 0.2 }, { ...enPie(104), p: ['a', 92, 176, 96], q: ['p', 106, 152, 3, -1], b: ['p', 152, 78, 0, 1], d: ['p', 154, 80, 0, 1], mu: 1 }] };
  D['bici2@casa'] = D.andar; D['cal_bici@casa'] = D.cal_marcha; D['fuerza_mant@casa'] = D.sentadilla; D['fuerza_alta@casa'] = D.zancada;
  D['prensa@casa'] = { ...D['prensa_1@casa'], k: [
    { h: [84, 111], t: -66, p: ['p', 114, 152, 3, -1], q: ['p', 120, 152, 3, -1], b: ['a', 10, 0], d: ['a', 12, 0], mu: 0.5 }, { h: [113, 74], t: -89, p: ['p', 114, 152, 3, -1], q: ['p', 120, 152, 3, -1], b: ['a', 40, 20], d: ['a', 42, 20], mu: 1 }] };
  D['ext_corta@casa'] = { ...D['ext_completa@casa'], k: [sentada({ p: ['a', 0, 90, 0], q: ['p', 134, 152, 3, -1], mu: 0.2 }), sentada({ p: ['a', 0, 46, -44], q: ['p', 134, 152, 3, -1], mu: 1 })] };
  D['bici@casa'] = D.andar;

  /* ---------- Resto del cuerpo ---------- */
  const flexion = (y, m) => { const a = Math.asin((150 - y) / 86) * 180 / Math.PI, s = [160 - Math.cos(rad(a)) * 86, y]; return { h: mas(s, a, 46), s, c: -6, p: ['a', a, -24, 60], q: ['a', a, -18, 66], b: ['p', 84, 154, 0, 1], d: ['p', 88, 154, 0, 1], mu: m }; };
  D.fg_flexiones = { vb: BAJO, fondo: esterilla, ms: [1000, 200, 900, 300], k: [flexion(112), flexion(136)] };
  const inclinada = (a, o) => { const h = mas([58, 151], a, 79), s = mas(h, a, 46); return { h, s, p: ['a', a + 180, a + 180, 6], q: ['a', a + 180, a + 180, 6], b: ['p', 148, 92, 0, 1], d: ['p', 152, 92, 0, 1], ...o }; };
  D.x_flexiones = { fondo: suelo + mesa, ms: [1000, 200, 900, 300], k: [inclinada(-51), inclinada(-41)] };
  D.fg_plancha = { vb: BAJO, fondo: esterilla, m: 'tronco', ms: [1500, 600, 1500, 600], k: [
    { h: [115, 139], s: [70, 130], c: 0, p: ['p', 206, 151, 62, -1], q: ['p', 206, 153, 62, -1], b: ['a', 90, 178], d: ['a', 90, 178], mu: 0.6 }, { h: [115, 137], s: [70, 130], c: 0, p: ['p', 206, 151, 62, -1], q: ['p', 206, 153, 62, -1], b: ['a', 90, 178], d: ['a', 90, 178], mu: 1 }] };
  D.x_plancha = D.fg_plancha;
  const larga = o => ({ h: [84, 149], t: -88, p: ['a', 1, 1, -92], q: ['a', 3, 3, -84], ...o });
  D.fg_remo = { vb: MEDIO, fondo: esterilla, delante: j => banda(j.bm, [167, 148]), ms: [800, 400, 1000, 300], k: [larga({ b: ['r', 40, 14, 0, 1], d: ['r', 40, 16, 0, 1] }), larga({ t: -94, b: ['r', 6, 26, 0, 1], d: ['r', 8, 27, 0, 1] })] };
  D.x_remo = D.fg_remo;
  D.fg_press = { vb: '0 -14 240 184', fondo: suelo + silla(), encima: j => pesa(j.bm), ms: [900, 300, 1000, 300], k: [sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 14, -10, 0, 1], d: ['r', 10, -10, 0, 1] }), sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 6, -42, 0, 1], d: ['r', 3, -42, 0, 1] })] };
  D.x_press = D.fg_press;
  D.x_brazos = { fondo: suelo + silla(), encima: j => pesa(j.bm), ms: [900, 300, 1000, 300], k: [sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['a', 88, 76], d: ['a', 88, 76] }), sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['a', 88, -62], d: ['a', 88, 76] })] };
  D.fg_brazos = { fondo: suelo + silla() + trazo('M168 160V74', 6) + `<circle class="fg-ol" stroke-width="4" cx="152" cy="74" r="12"/>`, ciclo: 1300, f: u => { const a = 2 * Math.PI * u, q = f => [140 + Math.cos(f) * 9, 76 + Math.sin(f) * 9], A = q(a), B = q(a + Math.PI); return sentada({ h: [96, 112], t: -84, p: ['p', 134, 152, 3, -1], q: ['p', 139, 152, 3, -1], b: ['p', A[0], A[1], 0, 1], d: ['p', B[0], B[1], 0, 1] }); } };
  D.x_ergo = D.fg_brazos;
  D.x_boxeo = { fondo: suelo + silla(), ms: [180, 60, 220, 180, 180, 60, 220, 180], k: [
    sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 14, -4, 0, 1], d: ['r', 14, -4, 0, 1] }), sentada({ t: -84, p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 42, -4, 0, 1], d: ['r', 14, -4, 0, 1] }),
    sentada({ p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 14, -4, 0, 1], d: ['r', 14, -4, 0, 1] }), sentada({ t: -84, p: ['p', 132, 152, 3, -1], q: ['p', 137, 152, 3, -1], b: ['r', 14, -4, 0, 1], d: ['r', 42, -4, 0, 1] })] };
  const cuatro = o => ({ h: [134, 113], s: [88, 112], c: 0, p: ['a', 88, 4, 20], q: ['a', 86, 4, 20], b: ['p', 88, 154, 0, 1], d: ['p', 92, 154, 0, 1], ...o });
  D.x_gato = { vb: MEDIO, fondo: esterilla, ms: [1600, 400, 1600, 400], k: [cuatro({ cv: 13, c: -26 }), cuatro({ cv: -13, c: 26 })] };
  D.x_perro = { vb: MEDIO, fondo: esterilla, m: 'tronco', ms: [1100, 1200, 1100, 350], k: [cuatro({ mu: 0.2 }), cuatro({ q: ['a', -2, -4, 40], b: ['a', 182, 180], mu: 1 })] };
  D.x_libro = { vb: BAJO, fondo: esterilla, ms: [1500, 800, 1500, 300], k: [
    { h: [122, 148], t: 180, c: 4, p: ['p', 164, 151, 3, -1], q: ['p', 169, 152, 3, -1], b: ['a', 4, -4], d: ['a', 14, 0] }, { h: [122, 148], t: 180, c: 4, p: ['p', 164, 151, 3, -1], q: ['p', 169, 152, 3, -1], b: ['a', -150, -166], d: ['a', 14, 0] }] };
  D.x_palo = { vb: '0 -36 240 206', fondo: suelo, encima: j => bola(j.bm, 4.5, 'fg-k'), ms: [1400, 500, 1400, 300], k: [{ ...enPie(), b: ['a', 60, 60], d: ['a', 60, 60] }, { ...enPie(), b: ['a', -78, -84], d: ['a', -78, -84] }] };
  D.x_pecho = { fondo: suelo + pared(92), ms: [1200, 2000, 1200, 300], k: [
    { h: [104, 78], t: -90, p: ['p', 114, 152, 3, -1], q: ['p', 92, 150, 10, -1], b: ['a', 150, -90], d: ['a', 92, 84] }, { h: [122, 80], t: -84, p: ['p', 140, 152, 3, -1], q: ['p', 92, 148, 26, -1], b: ['a', 176, -96], d: ['a', 92, 84] }] };
  D.x_respira = { vb: BAJO, fondo: esterilla, ms: [2400, 400, 3400, 400], k: [
    { ...tumbada(116), p: ['p', 160, 152, 3, -1], q: ['p', 166, 152, 3, -1], b: ['p', 98, 140, 0, -1], d: ['a', 14, 0] }, { ...tumbada(116), cv: 7, p: ['p', 160, 152, 3, -1], q: ['p', 166, 152, 3, -1], b: ['p', 98, 135, 0, -1], d: ['a', 14, 0] }] };
  D.x_pallof = { fondo: suelo + trazo('M20 34V160', 6), delante: j => banda([22, 48], j.bm), m: 'tronco', ms: [900, 900, 900, 300], k: [{ ...enPie(108), b: ['r', 12, 18, 0, 1], d: ['r', 12, 20, 0, 1], mu: 0.3 }, { ...enPie(108), b: ['r', 41, 14, 0, 1], d: ['r', 41, 16, 0, 1], mu: 1 }] };
  D.x_aperturas = { fondo: suelo, encima: j => banda(j.bm, j.dm), ms: [900, 500, 1000, 300], k: [frente({ b: ['a', 30, 176], d: ['a', 150, 4] }), frente({ b: ['a', 4, -2], d: ['a', 176, 182] })] };
  D.x_tandem = { fondo: suelo, ms: [1500, 200, 1500, 200], k: [
    { h: [110, 75], t: -92, p: ['p', 122, 152, 3, -1], q: ['p', 102, 152, 3, -1], b: ['a', 30, 10], d: ['a', 150, 170] }, { h: [113, 75], t: -87, p: ['p', 122, 152, 3, -1], q: ['p', 102, 152, 3, -1], b: ['a', 20, 0], d: ['a', 160, 180] }] };
  D.x_estrella = { fondo: suelo, m: 'muslo', ms: [1200, 500, 1100, 300], k: [aUna({ q: ['p', 128, 150, 3, -1], mu: 0.2 }), aUna({ h: [104, 92], t: -72, q: ['p', 176, 152, -8, -1], b: ['a', 20, 0], d: ['a', 24, 0], mu: 1 })] };
  /* Cualquier ejercicio sin dibujo propio (los que añade el fisio) */
  D.libre = { fondo: suelo, ms: [1200, 300, 1200, 300], k: [{ ...enPie(), h: [112, 76] }, { ...enPie(), h: [112, 82], b: ['a', 70, 30], d: ['a', 70, 30] }] };

  const defDe = (id, casa) => (casa && D[id + '@casa']) || D[id] || D.libre;
  /* Dibujo quieto: la postura final con la inicial en transparente, para que se entienda el recorrido */
  function quieto(id, casa) {
    const def = defDe(id, casa), hayDos = !def.f && def.k.length > 1;
    const fin = hayDos ? momento(def, 1) : 0.12;
    return `<svg class="fig" viewBox="${def.vb || '0 0 240 170'}" aria-hidden="true" focusable="false">${def.fondo}${hayDos ? `<g class="fg-fant">${dibujar({ ...def, detras: null, delante: null, encima: null, medio: null, m: null }, 0)}</g>` : ''}${dibujar(def, fin)}</svg>`;
  }
  /* Momento del ciclo (0-1) en el que se llega a la postura n */
  function momento(def, n) {
    const ms = def.ms || def.k.flatMap((_, i) => i < def.k.length - 1 ? [900, 600] : [1000, 350]), total = ms.reduce((a, b) => a + b, 0);
    let t = 0; for (let i = 0; i < n; i++) t += ms[i * 2] + ms[i * 2 + 1];
    return Math.max(0, (t - 1) / total);
  }
  /* Dibujo en movimiento. mover() busca los que haya en pantalla y los anima; con «reducir movimiento» se quedan quietos. */
  const vivo = (id, casa) => `<svg class="fig viva" data-fig="${id}"${casa ? ' data-casa="1"' : ''} viewBox="${defDe(id, casa).vb || '0 0 240 170'}" aria-hidden="true" focusable="false">${defDe(id, casa).fondo}<g>${dibujar(defDe(id, casa), 0)}</g></svg>`;
  let raf = 0, ultimo = 0;
  function mover() {
    cancelAnimationFrame(raf);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { document.querySelectorAll('svg.fig.viva').forEach(s => { s.outerHTML = quieto(s.dataset.fig, !!s.dataset.casa); }); return; }
    const t0 = performance.now();
    const paso = t => {
      const figs = document.querySelectorAll('svg.fig.viva'); if (!figs.length) return;
      raf = requestAnimationFrame(paso);
      if (t - ultimo < 30) return; ultimo = t;
      figs.forEach(s => {
        if (s.dataset.pausa) return;
        const def = defDe(s.dataset.fig, !!s.dataset.casa), dur = duracion(def); if (!dur) return;
        s.lastElementChild.innerHTML = dibujar(def, ((t - t0 + dur) % dur) / dur);
      });
    };
    raf = requestAnimationFrame(paso);
  }

  /* ---------- La rodilla de Hoy: tu recorrido real, medido en grados ----------
     Muslo quieto y tibia dibujada en tus dos topes (lo que estiras y lo que doblas); el abanico es lo que hay entre medias
     y la línea de puntos, la flexión que toca alcanzar. */
  function recorrido({ ext, flex, meta }) {
    const R = [96, 62], largo = 88, a = g => g, punto = (g, l) => mas(R, a(g), l);
    const e = Math.max(-8, Math.min(60, ext ?? 0)), f = Math.max(e + 4, Math.min(155, flex ?? 0)), hay = flex != null || ext != null;
    const arco = (g1, g2, l) => { const A = punto(g1, l), B = punto(g2, l); return `M${pt(R)}L${pt(A)}A${l} ${l} 0 ${Math.abs(g2 - g1) > 180 ? 1 : 0} 1 ${pt(B)}Z`; };
    const pierna = (g, c) => { const t = punto(g, largo), d = mas(t, g - 86, 17); return `<path class="${c}" stroke-width="15" d="M${pt(R)}L${pt(t)}"/><path class="${c}" stroke-width="11" d="M${pt(t)}L${pt(d)}"/>`; };
    let s = '';
    if (hay && flex != null) s += `<path class="rc-abanico" d="${arco(e, f, largo)}"/>`;
    if (meta && (flex == null || meta > f)) { const m = punto(meta, largo + 10); s += `<path class="rc-meta" d="M${pt(R)}L${pt(m)}"/>`; }
    s += `<path class="rc-muslo" stroke-width="19" d="M${pt([10, 50])}L${pt(R)}"/>`;
    if (flex != null) s += `<g class="rc-tenue">${pierna(e, 'rc-pierna')}</g>${pierna(f, 'rc-pierna')}`; else s += pierna(ext != null ? e : 0, 'rc-pierna');
    s += `<circle class="rc-rodilla" cx="${R[0]}" cy="${R[1]}" r="13"/>`;
    return `<svg class="recorrido" viewBox="0 20 200 152" aria-hidden="true" focusable="false">${s}</svg>`;
  }

  window.DIBUJOS = { quieto, vivo, mover, recorrido, hay: (id, casa) => !!((casa && D[id + '@casa']) || D[id]), ids: Object.keys(D) };
})();
