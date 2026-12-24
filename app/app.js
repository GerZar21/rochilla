'use strict';
/* Rochilla: seguimiento de la rehabilitación del LCA.
   Todo se guarda en este dispositivo (localStorage + IndexedDB para las fotos). */

const P = window.PROTOCOLO;
const ARTICULOS = window.APRENDER || [];
const CLAVE = 'rehablca.v1';

/* ---------- Utilidades ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const z2 = n => String(n).padStart(2, '0');
const hoyISO = (d = new Date()) => `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`;
const aFecha = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 864e5);
const sumarDias = (iso, n) => { const d = aFecha(iso); d.setDate(d.getDate() + n); return hoyISO(d); };
const lunesDe = iso => { const d = aFecha(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return hoyISO(d); };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const fCorta = iso => { const d = aFecha(iso); return `${d.getDate()} ${MESES[d.getMonth()]}`; };
const fLarga = iso => { const d = aFecha(iso); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
const num = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const fmt = (n, dec = 0) => n == null || isNaN(n) ? '—' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec });
const ultimo = a => a.length ? a[a.length - 1] : null;
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const porFecha = (a, b) => a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0;

const TXT = {
  situacion: { pendiente: 'Pendiente de operar', operado: 'Operación hecha', conservador: 'Sin operación' },
  ligamento: { lca: 'Cruzado anterior (LCA)', lcp: 'Cruzado posterior (LCP)', ambos: 'Los dos cruzados' },
  injerto: { rotuliano: 'Tendón rotuliano', isquios: 'Isquiotibiales', cuadriceps: 'Tendón del cuádriceps', aloinjerto: 'De donante', nose: 'No lo sé' },
  extras: { menisco_roto: 'Menisco roto o posible', menisco_reparado: 'Menisco cosido', menisco_quitado: 'Menisco recortado', colateral: 'Ligamento colateral', cartilago: 'Cartílago' },
  mecanico: { fallo: 'Se me ha ido', enganche: 'Ha enganchado', bloqueo: 'Se ha bloqueado' },
  hinchazon: ['Nada', 'Poca', 'Moderada', 'Mucha'],
  cojera: { no: 'Sin cojear', poco: 'Cojeo un poco', muletas: 'Con muletas' },
  meniscoOp: { intacto: 'No lo tocaron', reparado: 'Lo cosieron', quitado: 'Lo recortaron', nose: 'No lo sé' },
  carga: { libre: 'Todo', parcial: 'Una parte', nada: 'Nada', nose: 'No me lo han dicho' },
  alertas: { fiebre: 'Fiebre de 38° o más, o escalofríos', gemelo: 'Pantorrilla que duele, hinchada o caliente', herida: 'La herida supura, huele mal o está muy roja', presion: 'Dolor muy fuerte que no para de crecer', pie: 'Pie frío, pálido o azulado', aire: 'Me falta el aire, me duele el pecho o me he desmayado' },
};
const GRADOS = ['0', 'traza', '1+', '2+', '3+'];
const GRADO_TXT = { '0': '0 · nada', 'traza': 'Traza', '1+': '1+', '2+': '2+', '3+': '3+' };

const PRUEBAS = {
  slr: { nombre: 'Elevación de pierna recta', tipo: 'sino', medir: 'slr' },
  puente: { nombre: 'Puente a una pierna', unidad: 'reps', min: 20, medir: 'resistencia' },
  gemelo: { nombre: 'Gemelo a una pierna', unidad: 'reps', min: 20, medir: 'resistencia' },
  plancha: { nombre: 'Plancha lateral', unidad: 's', min: 30, medir: 'resistencia' },
  silla: { nombre: 'Levantarse de una silla a una pierna', unidad: 'reps', min: 10, medir: 'resistencia' },
  eq_abiertos: { nombre: 'Equilibrio, ojos abiertos', unidad: 's', min: 43, soloOp: true, medir: 'equilibrio' },
  eq_cerrados: { nombre: 'Equilibrio, ojos cerrados', unidad: 's', min: 9, soloOp: true, medir: 'equilibrio' },
  cuad: { nombre: 'Fuerza del cuádriceps', unidad: 'kg', medir: 'fuerza' },
  isquios: { nombre: 'Fuerza de isquiotibiales', unidad: 'kg', medir: 'fuerza' },
  salto_simple: { nombre: 'Salto simple a una pierna', unidad: 'cm', medir: 'saltos', salto: true },
  salto_triple: { nombre: 'Triple salto', unidad: 'cm', medir: 'saltos', salto: true },
  salto_cruzado: { nombre: 'Triple salto cruzado', unidad: 'cm', medir: 'saltos', salto: true },
  salto_6m: { nombre: '6 m a la pata coja', unidad: 's', menorMejor: true, medir: 'saltos', salto: true },
  acl_rsi: { nombre: 'ACL-RSI (confianza para volver)', tipo: 'valor', unidad: 'puntos', max: 100, medir: 'aclrsi' },
};
const SALTOS = ['salto_simple', 'salto_triple', 'salto_cruzado', 'salto_6m'];
const RESISTENCIA = ['puente', 'gemelo', 'plancha', 'silla'];

/* ---------- Estado ---------- */
function estadoVacio() {
  return {
    version: 1, perfil: null, checkins: [], movilidad: [], perimetros: [], derrame: [], pruebas: [],
    sesiones: [], carreras: [], fotos: [], evaluaciones: [], manuales: {}, misEjercicios: [], ocultos: {},
    leidos: {}, cuidados: {}, ajustes: { posicionesMuslo: [5, 10, 15], lugar: 'gimnasio', voz: true, descanso: true }, sesionActual: null, modificado: 0, ultimaCopia: null,
  };
}
const LISTAS = ['checkins', 'movilidad', 'perimetros', 'derrame', 'pruebas', 'sesiones', 'carreras', 'fotos', 'evaluaciones', 'misEjercicios'];
const fechaValida = f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);
const esObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const numOk = v => typeof v === 'number' && isFinite(v);
/* Una serie apuntada: todo opcional (peso, repeticiones, segundos, minutos y esfuerzo). */
const CAMPOS_SERIE = ['kg', 'reps', 'seg', 'min', 'rpe'];
function sanearSerie(r) { const o = {}; for (const k of CAMPOS_SERIE) if (numOk(r?.[k])) o[k] = r[k]; return o; }
/* Deja los datos en una forma que la app sabe pintar, venga de donde venga (copia, servidor, versión antigua). */
function sanear(d) {
  const s = Object.assign(estadoVacio(), d && typeof d === 'object' ? d : {});
  for (const k of LISTAS) s[k] = (Array.isArray(s[k]) ? s[k] : []).filter(x => x && typeof x === 'object' && (k === 'misEjercicios' || fechaValida(x.fecha)));
  for (const k of ['manuales', 'ocultos', 'leidos', 'cuidados']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  s.ajustes = Object.assign(estadoVacio().ajustes, esObj(s.ajustes) ? s.ajustes : {});
  if (!Array.isArray(s.ajustes.posicionesMuslo) || !s.ajustes.posicionesMuslo.length) s.ajustes.posicionesMuslo = [5, 10, 15];
  if (s.ajustes.lugar !== 'casa') s.ajustes.lugar = 'gimnasio';
  /* Sesiones: las antiguas solo traen { id, series } por ejercicio; el registro (peso, repeticiones, esfuerzo) y la nota son opcionales. */
  s.sesiones = s.sesiones.map(x => ({
    ...x,
    ejercicios: (Array.isArray(x.ejercicios) ? x.ejercicios : []).filter(y => esObj(y) && typeof y.id === 'string').map(y => {
      const o = { ...y, series: numOk(y.series) ? y.series : 0 };
      const reg = Array.isArray(y.registro) ? y.registro.filter(r => esObj(r) && numOk(r.n)).map(r => ({ n: r.n, ...sanearSerie(r) })) : [];
      if (reg.length) o.registro = reg; else delete o.registro;
      if (typeof o.nota !== 'string' || !o.nota) delete o.nota;
      if (o.lugar !== 'casa') delete o.lugar;
      return o;
    }),
  }));
  /* Sesión a medias (también la de versiones anteriores, que no tenía registro) */
  const sa = s.sesionActual;
  if (esObj(sa) && (sa.tipo === 'rehab' || sa.tipo === 'fuerza') && fechaValida(sa.fecha)) {
    if (!Number.isInteger(sa.idx) || sa.idx < 0) sa.idx = 0;
    if (!esObj(sa.hechas)) sa.hechas = {};
    if (!esObj(sa.registro)) sa.registro = {};
    for (const k of ['dolor', 'cambios', 'saltados']) if (!esObj(sa[k])) sa[k] = {};
    for (const [k, v] of Object.entries(sa.registro)) {
      if (!esObj(v)) { delete sa.registro[k]; continue; }
      const series = {};
      for (const [n, r] of Object.entries(esObj(v.s) ? v.s : {})) if (+n >= 1 && esObj(r)) series[n] = sanearSerie(r);
      sa.registro[k] = { s: series, ...(typeof v.nota === 'string' && v.nota ? { nota: v.nota } : {}) };
    }
    if (!numOk(sa.inicio)) sa.inicio = Date.now();
    if (!sa.id) sa.id = uid();
  } else s.sesionActual = null;
  if (s.perfil && !esObj(s.perfil)) s.perfil = null;
  if (s.perfil) {
    if (!Array.isArray(s.perfil.extras)) s.perfil.extras = [];
    if (s.perfil.operacion && !esObj(s.perfil.operacion)) delete s.perfil.operacion;
  }
  /* La prehabilitación de una sola fase se partió en tres etapas (p1-p3). */
  if (s.perfil?.faseId === 'prehab') {
    s.perfil.faseId = 'p1';
    for (const [k, v] of Object.entries(s.manuales)) if (k.startsWith('prehab.')) s.manuales['p1.' + k.slice(7)] = v;
  }
  return s;
}
let aviso0 = null;
function cargar() {
  let raw = null;
  try { raw = localStorage.getItem(CLAVE); } catch (e) { return estadoVacio(); }
  if (!raw) return estadoVacio();
  try { return sanear(JSON.parse(raw)); }
  catch (e) {
    try { localStorage.setItem(CLAVE + '.corrupto', raw); } catch (e2) { /* sin espacio */ }
    aviso0 = 'Los datos guardados estaban dañados. Se ha apartado una copia; recupera tu última copia desde Ajustes.';
    return estadoVacio();
  }
}
let S = cargar();
const UI = { segSesion: 'rehab', fotosSel: [], verOcultos: false, crono: null, servidor: false, tec: {}, pruebas: null };
function guardar() {
  S.modificado = Date.now();
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); }
  catch (e) { avisar('No se ha podido guardar: no queda espacio'); }
  subirAlServidor();
}

/* ---------- Copia en el PC (server.py) ----------
   Si la app la sirve server.py, los datos se guardan también en datos/estado.json y las fotos en datos/fotos/.
   Así no se pierden aunque cambie el navegador o se borre su caché. En GitHub Pages no hay servidor y no pasa nada. */
let subidaT = null;
function subirAlServidor() {
  if (!UI.servidor) return;
  clearTimeout(subidaT);
  subidaT = setTimeout(async () => {
    try {
      const r = await fetch('api/datos', { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-Mi-Rodilla': '1' }, body: JSON.stringify(S) });
      if (!r.ok) throw new Error(r.status);
    } catch (e) { avisar('No se ha podido guardar en el PC. Los datos siguen en el navegador.'); }
  }, 700);
}
async function conectarServidor() {
  if (!/^https?:$/.test(location.protocol)) return false;
  try {
    const ping = await fetch('api/ping', { cache: 'no-store' });
    if (!ping.ok || (await ping.json()).app !== 'mi-rodilla') return false;
  } catch (e) { return false; }
  UI.servidor = true;
  try {
    const r = await fetch('api/datos', { cache: 'no-store' });
    if (r.ok) {
      const remoto = sanear(await r.json());
      if ((remoto.modificado || 0) > (S.modificado || 0)) { S = remoto; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* sigue en memoria */ } return true; }
    }
    if (S.perfil || S.checkins.length) subirAlServidor();
  } catch (e) { /* sin datos en el PC todavía */ }
  return false;
}
function insertar(lista, item) { lista.push(item); lista.sort(porFecha); guardar(); }

/* ---------- Fotos (IndexedDB) ---------- */
const FotosDB = (() => {
  let dbp = null;
  const abrir = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('rehablca-fotos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('fotos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async (modo, fn) => {
    const db = await abrir();
    return new Promise((res, rej) => {
      const t = db.transaction('fotos', modo); const req = fn(t.objectStore('fotos'));
      t.oncomplete = () => res(req ? req.result : undefined); t.onerror = () => rej(t.error);
    });
  };
  return {
    put: (id, blob) => tx('readwrite', s => s.put(blob, id)),
    get: id => tx('readonly', s => s.get(id)),
    del: id => tx('readwrite', s => s.delete(id)),
    clear: () => tx('readwrite', s => s.clear()),
  };
})();
const urlFotos = {};
async function urlFoto(id) {
  if (urlFotos[id]) return urlFotos[id];
  let b = await FotosDB.get(id).catch(() => null);
  if (!b && UI.servidor) {
    try { const r = await fetch('api/fotos/' + encodeURIComponent(id)); if (r.ok) { b = await r.blob(); await FotosDB.put(id, b); } } catch (e) { /* sin copia en el PC */ }
  }
  if (!b) return null;
  return (urlFotos[id] = URL.createObjectURL(b));
}
async function fotoAlServidor(id, blob, borrar = false) {
  if (!UI.servidor) return;
  try { await fetch('api/fotos/' + encodeURIComponent(id), borrar ? { method: 'DELETE', headers: { 'X-Mi-Rodilla': '1' } } : { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', 'X-Mi-Rodilla': '1' }, body: blob }); }
  catch (e) { /* se reintenta al guardar otra foto */ }
}

/* ---------- Perfil, fases y criterios ---------- */
const ruta = () => (S.perfil && P.rutas[S.perfil.situacion]) || [];
const faseActual = () => P.fases[S.perfil?.faseId] || P.fases[ruta()[0]];
function siguienteFase() {
  const r = ruta(); const i = r.indexOf(faseActual().id);
  return i >= 0 && i < r.length - 1 ? P.fases[r[i + 1]] : null;
}
function diasDesde() {
  const p = S.perfil; if (!p) return null;
  if (p.situacion === 'operado' && p.fechaOperacion) return diasEntre(p.fechaOperacion, hoyISO());
  if (p.situacion === 'conservador' && p.fechaLesion) return diasEntre(p.fechaLesion, hoyISO());
  return null;
}
function etiquetaTiempo() {
  const p = S.perfil, h = hoyISO();
  if (p.situacion === 'operado' && p.fechaOperacion) {
    const d = diasEntre(p.fechaOperacion, h);
    if (d < 0) return `Te operan en ${-d} días`;
    return `Día ${d} desde la operación · semana ${Math.floor(d / 7) + 1}`;
  }
  if (p.situacion === 'pendiente') {
    if (p.fechaOperacion) { const d = diasEntre(h, p.fechaOperacion); if (d > 0) return `Faltan ${d} días para la operación`; if (d === 0) return 'Hoy te operan. Mucha suerte'; }
    return 'Preparando la rodilla para la operación';
  }
  if (p.fechaLesion) { const d = diasEntre(p.fechaLesion, h); return `Día ${d} desde la lesión · semana ${Math.floor(d / 7) + 1}`; }
  return TXT.situacion[p.situacion] || '';
}
function rangoSemanas(txt) {
  const s = String(txt || '');
  let m = s.match(/(\d+)\s*[-–]\s*(\d+)/); if (m) return [+m[1], +m[2]];
  m = s.match(/(\d+)\s*\+/); if (m) return [+m[1], null];
  return [null, null];
}
function faseSugerida(situacion, fechaOp, fechaLesion) {
  const r = P.rutas[situacion] || []; if (!r.length) return null;
  let sem = null;
  if (situacion === 'operado' && fechaOp) sem = diasEntre(fechaOp, hoyISO()) / 7;
  if (situacion === 'conservador' && fechaLesion) sem = diasEntre(fechaLesion, hoyISO()) / 7;
  if (sem == null || sem < 0) return r[0];
  let elegida = r[0];
  for (const id of r) { const f = P.fases[id]; const [a] = rangoSemanas((situacion === 'conservador' && f.semanasSC) || f.semanas); if (a != null && sem >= a) elegida = id; }
  return elegida;
}
const tiene = extra => (S.perfil?.extras || []).includes(extra);
/* La operación parte el seguimiento en dos. Lo medido antes (o el mismo día) se conserva como punto de partida y sale en
   los gráficos, pero no cuenta para saber cómo está la rodilla ahora ni para pasar de fase. */
const fechaOp = () => S.perfil?.situacion === 'operado' ? S.perfil.fechaOperacion || null : null;
const deAhora = lista => { const f = fechaOp(); return f ? lista.filter(x => x.fecha > f) : lista; };
/* Lo que ha dicho el cirujano (se apunta en «Datos de la operación»). Cada límite caduca en su fecha. */
function limites() {
  const o = fechaOp() ? S.perfil.operacion || {} : {}, h = hoyISO();
  const vencido = f => !!f && f < h;
  const carga = o.carga === 'nada' || o.carga === 'parcial' ? o.carga : null, rodillera = !!o.rodillera;
  /* Con el menisco cosido (o sin confirmar) y sin nada apuntado, 90° hasta la semana 6: es lo que piden casi todos */
  const prudente = !numOk(o.flexMax) && o.flexLimite !== 'no' && meniscoProtegido() && (semanas() ?? 0) < 6;
  const flexMax = numOk(o.flexMax) ? o.flexMax : prudente ? 90 : null;
  return {
    carga, cargaHasta: o.cargaHasta || null, flexMax, flexHasta: prudente ? sumarDias(fechaOp(), 42) : o.flexHasta || null, prudente, sinCarga: meniscoProtegido() && (!o.carga || o.carga === 'nose') && (semanas() ?? 0) < 6, rodillera, rodilleraHasta: o.rodilleraHasta || null,
    /* Llegada la fecha, el límite sigue puesto hasta que se confirme que el cirujano lo ha levantado */
    vencidos: [carga && vencido(o.cargaHasta) && ['carga', '¿Puedes apoyar ya todo el peso?'], flexMax != null && !prudente && vencido(o.flexHasta) && ['flex', `¿Te han quitado ya el tope de ${fmt(flexMax)}°?`], rodillera && vencido(o.rodilleraHasta) && ['rodillera', '¿Te han quitado ya la rodillera?']].filter(Boolean),
  };
}
const hasta = f => !f ? ' hasta que te digan otra cosa' : f < hoyISO() ? ' hasta que te lo confirmen' : ` hasta el ${fCorta(f)}`;
function frasesLimites() {
  const l = limites(), out = [];
  if (l.carga === 'nada') out.push(`Sin apoyar la pierna${hasta(l.cargaHasta)}`);
  if (l.carga === 'parcial') out.push(`Apoyo parcial con muletas${hasta(l.cargaHasta)}`);
  if (l.flexMax != null) out.push(l.prudente ? 'No has apuntado tope al doblar: por el menisco, no pases de 90° hasta que te lo digan' : `Sin doblar más de ${fmt(l.flexMax)}°${hasta(l.flexHasta)}`);
  if (l.sinCarga) out.push('Pregunta cuánto peso puedes apoyar');
  if (l.rodillera) out.push(`Con la rodillera puesta${hasta(l.rodilleraHasta)}`);
  return out;
}
/* Menisco roto o posible, todavía sin operar: activa límites, alarmas y una regla del dolor más estricta. */
const menisco = () => tiene('menisco_roto') && S.perfil?.situacion !== 'operado';
const limiteDolor = () => menisco() || (meniscoProtegido() && (semanas() ?? 0) < 12) ? (P.reglaDolor?.limiteMenisco ?? 3) : (P.reglaDolor?.limite ?? 5);
const mecanicoDesde = (tipo, dias) => S.checkins.filter(c => c.fecha >= sumarDias(hoyISO(), -dias) && (c.mecanico || []).includes(tipo));

function ultimaMov(campo) { return ultimo(deAhora(S.movilidad).filter(m => m[campo] != null)); }
function mejorMov(campo) {
  const v = deAhora(S.movilidad).map(m => m[campo]).filter(x => x != null);
  if (!v.length) return null; return campo === 'ext' ? Math.min(...v) : Math.max(...v);
}
const fmtExt = v => v == null ? '—' : v === 0 ? '0°' : v > 0 ? `${fmt(v)}°` : `−${fmt(-v)}°`;
const txtExt = v => v == null ? 'sin medir' : v === 0 ? 'recta del todo' : v > 0 ? `le faltan ${fmt(v)}°` : `${fmt(-v)}° de hiperextensión`;
/* Cuánto vale una medida para pasar de fase, en días. Pasado ese plazo hay que repetirla. */
const VIGENCIA = { movilidad: 14, derrame: 14, slr: 21, prueba: 42, acl_rsi: 60, chequeo: 10 };
const chequeosVigentes = campo => deAhora(S.checkins).filter(c => c[campo] != null && c.fecha >= sumarDias(hoyISO(), -VIGENCIA.chequeo));
function mediaCampo(campo, n = 3) { return media(chequeosVigentes(campo).slice(-n).map(c => c[campo])); }
const checkinDe = f => S.checkins.find(c => c.fecha === f);
function ultimaPrueba(tipo) { return ultimo(deAhora(S.pruebas).filter(p => p.tipo === tipo)); }
const ultimoDerrame = () => ultimo(deAhora(S.derrame));
function lsiDe(p) {
  if (!p || !p.op || !p.sana) return null;
  return PRUEBAS[p.tipo]?.menorMejor ? (p.sana / p.op) * 100 : (p.op / p.sana) * 100;
}
const lsiTipo = t => lsiDe(ultimaPrueba(t));
function semanas() { const d = diasDesde(); return d == null ? null : d / 7; }

function claveManual(faseId, cid) { return `${faseId}.${cid}`; }
function evaluar(c, faseId) {
  const u = c.umbral;
  const falta = (detalle, ir) => ({ estado: 'falta', detalle, ir });
  /* Un criterio cumplido con una medida vieja no vale: la rodilla cambia. fecha y dias dicen hasta cuándo sirve. */
  const res = (ok, detalle, fecha, dias, ir) => ok && fecha && diasEntre(fecha, hoyISO()) > dias
    ? { estado: 'falta', vieja: true, detalle: `Lo cumplías el ${fCorta(fecha)}, pero esa medida ya es vieja. Repítela`, ir }
    : { estado: ok ? 'ok' : 'no', detalle, ir: ok ? undefined : ir };
  switch (c.medida) {
    case 'ext_max': {
      const m = ultimaMov('ext'); if (!m) return falta('Aún no has medido la extensión', 'progreso-movilidad');
      if (c.profesional && m.ext <= u && m.metodo !== 'fisio') {
        const f = [...deAhora(S.movilidad)].reverse().find(x => x.ext != null && x.metodo === 'fisio');
        if (!f || f.ext > u) return { estado: 'falta', detalle: `Tú mides ${fmtExt(m.ext)}: falta que lo confirme tu fisio (apúntalo como medido por el fisio)`, ir: 'progreso-movilidad' };
      }
      return res(m.ext <= u, `Última: ${fmtExt(m.ext)} (${fCorta(m.fecha)})${m.metodo === 'fisio' ? ', medida por el fisio' : ''}`, m.fecha, VIGENCIA.movilidad, 'progreso-movilidad');
    }
    case 'derrame_estable': {
      const dias = c.dias || 14, desde = sumarDias(hoyISO(), -dias);
      const r = deAhora(S.derrame).filter(d => d.fecha >= desde);
      if (r.length < 2 || diasEntre(r[0].fecha, ultimo(r).fecha) < Math.floor(dias / 2)) return falta(`Mide el derrame al menos una vez por semana durante ${dias} días`, 'progreso-hinchazon');
      const peor = r.reduce((a, d) => GRADOS.indexOf(d.grado) > GRADOS.indexOf(a) ? d.grado : a, '0');
      return res(GRADOS.indexOf(peor) <= GRADOS.indexOf(String(u)), `${r.length} medidas en ${dias} días · la peor: ${GRADO_TXT[peor]}`);
    }
    case 'sin_fallos': {
      const dias = c.dias || 28, desde = sumarDias(hoyISO(), -dias);
      const ck = deAhora(S.checkins).filter(x => x.fecha >= desde);
      const fallos = ck.filter(x => (x.mecanico || []).includes('fallo'));
      if (fallos.length) return res(false, `Ha fallado ${fallos.length} ${fallos.length === 1 ? 'vez' : 'veces'} (la última, el ${fCorta(ultimo(fallos).fecha)})`);
      if (ck.length < Math.min(10, dias / 2)) return falta(`Haz el chequeo diario: hay ${ck.length} en los últimos ${dias} días`, 'checkin');
      return res(true, `Sin fallos en ${ck.length} chequeos de los últimos ${dias} días`);
    }
    case 'linea_base': {
      const hecho = [
        ['flexión de la sana', !!S.perfil.flexSana], ['movilidad', S.movilidad.length > 0], ['derrame', S.derrame.length > 0], ['perímetros', S.perimetros.length > 0],
        ['fuerza del cuádriceps', !!ultimaPrueba('cuad')], ['resistencia', RESISTENCIA.every(t => ultimaPrueba(t))], ['equilibrio', !!(ultimaPrueba('eq_abiertos') && ultimaPrueba('eq_cerrados'))],
      ];
      const faltan = hecho.filter(x => !x[1]).map(x => x[0]);
      return faltan.length ? { estado: 'falta', detalle: `Te falta: ${faltan.join(', ')}`, ir: 'progreso-pruebas' } : res(true, 'Todas guardadas');
    }
    case 'flex_min': { const m = ultimaMov('flex'); if (!m) return falta('Aún no has medido la flexión', 'progreso-movilidad'); { const L = limites().flexMax; return res(m.flex >= u, `Última: ${fmt(m.flex)}° (${fCorta(m.fecha)})${L != null && L < u ? `. Tu cirujano te limita a ${fmt(L)}°${hasta(limites().flexHasta)}` : ''}`, m.fecha, VIGENCIA.movilidad, 'progreso-movilidad'); } }
    case 'derrame_max': { const d = ultimoDerrame(); if (!d) return falta('Haz la prueba del derrame', 'progreso-hinchazon'); return res(GRADOS.indexOf(d.grado) <= GRADOS.indexOf(String(u)), `Último: ${GRADO_TXT[d.grado]} (${fCorta(d.fecha)})`, d.fecha, VIGENCIA.derrame, 'progreso-hinchazon'); }
    case 'dolor_max': { const v = mediaCampo('dolorActividad', 3); if (v == null) return falta('Haz el chequeo diario', 'checkin'); return res(v <= u, `Media de tus últimos chequeos: ${fmt(v, 1)}/10`); }
    case 'sin_cojera': { const c2 = ultimo(chequeosVigentes('cojera')); if (!c2) return falta('Dilo en el chequeo diario', 'checkin'); return res(c2.cojera === 'no', `Último chequeo: ${TXT.cojera[c2.cojera].toLowerCase()}`); }
    case 'confianza_min': { const v = mediaCampo('confianza', 3); if (v == null) return falta('Haz el chequeo diario', 'checkin'); return res(v >= u, `Media de tus últimos chequeos: ${fmt(v, 1)}/10`); }
    case 'slr_sin_lag': { const p = ultimaPrueba('slr'); if (!p) return falta('Haz la prueba de la pierna recta', 'progreso-pruebas'); return res(p.valor === 'si', p.valor === 'si' ? `Sin caída (${fCorta(p.fecha)})` : `Aún cae la rodilla (${fCorta(p.fecha)})`, p.fecha, VIGENCIA.slr, 'progreso-pruebas'); }
    case 'lsi_cuad': case 'lsi_isquios': {
      const t = c.medida === 'lsi_cuad' ? 'cuad' : 'isquios'; const v = lsiTipo(t);
      if (v == null) return falta('Mide la fuerza de las dos piernas', 'progreso-pruebas');
      return res(v >= u, `Tu pierna operada rinde un ${fmt(v)} % de la sana`, ultimaPrueba(t).fecha, VIGENCIA.prueba, 'progreso-pruebas');
    }
    case 'lsi_saltos': {
      const hechasS = SALTOS.filter(t => lsiTipo(t) != null), v = hechasS.map(lsiTipo);
      if (!v.length) return falta('Haz las pruebas de salto', 'progreso-pruebas');
      const min = Math.min(...v); const completo = !c.todos || v.length === SALTOS.length;
      return res(min >= u && completo, `La peor: ${fmt(min)} % · ${v.length} de ${SALTOS.length} pruebas hechas`, hechasS.map(t => ultimaPrueba(t).fecha).sort()[0], VIGENCIA.prueba, 'progreso-pruebas');
    }
    case 'lsi_tipo': { const v = lsiTipo(c.tipo); if (v == null) return falta(`Haz la prueba: ${PRUEBAS[c.tipo].nombre.toLowerCase()}`, 'progreso-pruebas'); return res(v >= u, `${fmt(v)} % de la sana`, ultimaPrueba(c.tipo).fecha, VIGENCIA.prueba, 'progreso-pruebas'); }
    case 'resistencia': {
      const hechas = RESISTENCIA.map(t => ({ t, p: ultimaPrueba(t) })).filter(x => x.p);
      if (!hechas.length) return falta('Haz las pruebas de puente, gemelo, plancha lateral y silla', 'progreso-pruebas');
      const bien = hechas.filter(({ t, p }) => lsiDe(p) >= u && p.op >= (PRUEBAS[t].min || 0));
      return res(bien.length === RESISTENCIA.length, `${bien.length} de ${RESISTENCIA.length} cumplen · ${hechas.length} hechas`, hechas.map(x => x.p.fecha).sort()[0], VIGENCIA.prueba, 'progreso-pruebas');
    }
    case 'equilibrio': {
      const a = ultimaPrueba('eq_abiertos'), b = ultimaPrueba('eq_cerrados');
      if (!a && !b) return falta('Haz las pruebas de equilibrio', 'progreso-pruebas');
      const ok = a && b && a.op >= PRUEBAS.eq_abiertos.min && b.op >= PRUEBAS.eq_cerrados.min;
      return res(!!ok, `Ojos abiertos ${a ? fmt(a.op) + ' s' : '—'} · cerrados ${b ? fmt(b.op) + ' s' : '—'}`, [a, b].filter(Boolean).map(x => x.fecha).sort()[0], VIGENCIA.prueba, 'progreso-pruebas');
    }
    case 'funcion_min': { const v = mediaCampo('funcion', 3); if (v == null) return falta('Responde «cómo funciona tu rodilla» en el chequeo', 'checkin'); return res(v >= u, `Media de tus últimos chequeos: ${fmt(v, 1)}/10`); }
    case 'flex_pct': {
      const m = ultimaMov('flex'), s = S.perfil.flexSana;
      if (!m) return falta('Aún no has medido la flexión', 'progreso-movilidad');
      if (!s) return falta('Mide una vez la flexión de la rodilla sana', 'progreso-movilidad');
      const pct = m.flex / s * 100; return res(pct >= u, `${fmt(m.flex)}° de ${fmt(s)}° de la sana (${fmt(pct)} %)`, m.fecha, VIGENCIA.movilidad, 'progreso-movilidad');
    }
    case 'aclrsi_min': { const p = ultimaPrueba('acl_rsi'); if (!p) return falta('Haz el cuestionario ACL-RSI', 'progreso-pruebas'); return res(p.valor >= u, `Último: ${fmt(p.valor)} puntos`, p.fecha, VIGENCIA.acl_rsi, 'progreso-pruebas'); }
    case 'semanas_min': {
      const s = semanas(); if (s == null) return falta('Pon la fecha en tu perfil', S.perfil?.situacion === 'operado' ? 'operacion' : 'bienvenida');
      return res(s >= u, `Llevas ${Math.floor(s)} semanas`);
    }
    default: {
      const k = S.manuales[claveManual(faseId, c.id)];
      return { estado: k ? 'ok' : 'manual', detalle: k ? `Marcado el ${fCorta(k)}` : 'Márcalo tú (o tu fisio) cuando lo cumplas', manual: true };
    }
  }
}
const criteriosDe = f => (f.criterios || []).filter(c => !c.solo || c.solo === S.perfil?.situacion);
const semanasDe = f => (S.perfil?.situacion === 'conservador' && f.semanasSC) || f.semanas;
/* Si el cirujano no deja doblar o apoyar, los criterios que lo piden quedan en pausa: ni cuentan ni frenan */
function enPausa(c) {
  const l = limites();
  if (l.flexMax != null && ((c.medida === 'flex_min' && c.umbral > l.flexMax) || c.medida === 'flex_pct')) return l.prudente ? 'En pausa: por el menisco, no pases de 90° las 6 primeras semanas' : `En pausa: tu cirujano te limita a ${fmt(l.flexMax)}°${hasta(l.flexHasta)}`;
  if (l.sinCarga && (c.medida === 'sin_cojera' || c.id === 'escaleras')) return 'En pausa: falta saber cuánto peso puedes apoyar';
  if (l.carga && (c.medida === 'sin_cojera' || c.id === 'escaleras')) return `En pausa: ${l.carga === 'nada' ? 'aún no puedes apoyar' : 'apoyo parcial'}${hasta(l.cargaHasta)}`;
  return null;
}
function estadoFase(f = faseActual()) {
  const todos = criteriosDe(f).map(c => { const p = enPausa(c); return { c, r: p ? { estado: 'pausa', detalle: p } : evaluar(c, f.id) }; });
  const ev = todos.filter(x => x.r.estado !== 'pausa');
  return { ev, pausa: todos.filter(x => x.r.estado === 'pausa'), ok: ev.filter(x => x.r.estado === 'ok').length, total: ev.length };
}

/* ---------- Sesiones ---------- */
function objetivo(f) {
  const s = f?.sesiones || {};
  if (s.porDia) return { n: s.porDia, periodo: 'hoy', semana: s.porDia * 7 };
  return { n: s.porSemana || 3, periodo: 'semana', semana: s.porSemana || 3 };
}
function sesionesEn(tipo, desde, hasta = hoyISO()) { return S.sesiones.filter(s => s.tipo === tipo && s.fecha >= desde && s.fecha <= hasta).length; }
const sesionesHoy = (tipo = 'rehab') => sesionesEn(tipo, hoyISO());
const sesionesSemana = (tipo = 'rehab') => sesionesEn(tipo, lunesDe(hoyISO()));
/* En casa o en el gimnasio: solo en las fases que lo ofrecen (desde fuerza y control). En casa, cada ejercicio con
   máquina se cambia por su variante sin máquinas; el id no cambia y el registro guarda que fue en casa. */
const lugarDe = f => f?.casaGimnasio && S.ajustes.lugar === 'casa' ? 'casa' : 'gimnasio';
const enLugar = (e, f) => e.casa && lugarDe(f) === 'casa' ? { ...e, ...e.casa, enCasa: true, nombreGimnasio: e.nombre } : e;
const calentamientoDe = (f = faseActual()) => (f.calentamiento || []).filter(e => !S.ocultos[e.id]).map(e => ({ ...enLugar(e, f), cal: true }));
function ejerciciosFase(f = faseActual(), conOcultos = false) {
  const base = (f.ejercicios || []).filter(e => conOcultos || !S.ocultos[e.id]).map(e => enLugar(e, f));
  const mios = S.misEjercicios.filter(e => e.activo !== false).map(e => ({ ...e, mio: true }));
  return [...base, ...mios];
}
const extraDe = id => (P.sesionesExtra || []).find(x => x.id === id) || null;
/* Todos los ejercicios que conoce la app, por id (los de tu fisio también) */
let catalogoP = null;
function ejercicio(id) {
  if (!catalogoP) {
    catalogoP = {};
    const poner = l => (l || []).forEach(e => { if (!catalogoP[e.id]) catalogoP[e.id] = e; });
    Object.values(P.fases).forEach(f => { poner(f.calentamiento); poner(f.ejercicios); });
    poner(P.fuerzaGeneral?.ejercicios); (P.sesionesExtra || []).forEach(x => poner(x.ejercicios));
  }
  return S.misEjercicios.find(e => e.id === id) || catalogoP[id] || null;
}
const nombreEj = id => ejercicio(id)?.nombre || id;
/* ---------- Qué ejercicios quedan fuera, y por qué ----------
   Tras la operación, el plan de fase se recorta con lo que diga el cirujano (peso y grados), con lo que hicieron en el
   menisco y con el injerto. Si no se sabe qué hicieron en el menisco y estaba tocado, se protege como si estuviera cosido.
   Plazos de P.desde (consenso ESSKA-AOSSM-AASPT 2025, HSS, Sanford, Delaware, Aspetar): investigacion/postoperatorio. */
const DE_PIE = new Set(['mini_sent', 'talones_pie', 'equilibrio', 'step_up', 'step_down', 'prensa', 'prensa_1', 'abd_banda', 'puente_dos', 'puente_uno', 'bici', 'bici2', 'sentadilla', 'zancada', 'peso_muerto', 'talones_uno', 'perturbaciones', 'cal_bici', 'cal_puente', 'cal_lateral', 'cal_sentadilla', 'pogos', 'aterrizaje', 'aterrizaje_1', 'tijera', 'trote', 'x_bici', 'x_tandem', 'x_una', 'x_estrella', 'x_peso', 'x_pecho', 'x_palo', 'x_pallof', 'x_aperturas', 'x_flexiones', 'x_plancha', 'x_gato', 'x_perro', 'fg_flexiones', 'fg_plancha']);
/* Con apoyo parcial: fuera lo que carga todo el peso en una pierna o empuja contra una máquina */
const TODO_EL_PESO = new Set(['equilibrio', 'step_up', 'step_down', 'prensa', 'prensa_1', 'puente_uno', 'zancada', 'sentadilla', 'peso_muerto', 'talones_uno', 'perturbaciones', 'pogos', 'aterrizaje', 'aterrizaje_1', 'tijera', 'trote', 'x_una', 'x_estrella']);
/* Grados que hay que doblar para hacerlo bien */
const DOBLA = { bici: 110, bici2: 110, cal_bici: 110, x_bici: 110, sentadilla: 90, zancada: 90, prensa_1: 80, curl_isquios: 90, ext_corta: 90, ext_completa: 90, puente_dos: 90, puente_uno: 90, cal_puente: 90, cal_sentadilla: 70, step_up: 60, step_down: 60, prensa: 45, mini_sent: 45, x_gato: 90, x_perro: 90, x_bicho: 90, core: 90 };
const meniscoProtegido = () => S.perfil?.situacion === 'operado' && (tiene('menisco_reparado') || !!S.perfil.operacion?.meniscoDuda);
function motivoFuera(e) {
  if (e.mio || S.perfil?.situacion !== 'operado') return null;
  const l = limites(), s = semanas() ?? 0, id = e.id, D = P.desde || {};
  if (l.carga === 'nada' && DE_PIE.has(id)) return 'hasta que puedas apoyar la pierna';
  if (l.carga === 'parcial' && TODO_EL_PESO.has(id)) return 'mientras el apoyo sea parcial';
  if (l.flexMax != null && (DOBLA[id] || 0) > l.flexMax) return `porque piden doblar más de ${fmt(l.flexMax)}°`;
  let sem = D.todos?.[id] || 0, por = '';
  if (S.perfil.injerto === 'isquios' && (D.isquios?.[id] || 0) > sem) { sem = D.isquios[id]; por = ' por el injerto de isquios'; }
  if (meniscoProtegido() && (D.meniscoCosido?.[id] || 0) > sem) { sem = D.meniscoCosido[id]; por = ' para proteger el menisco'; }
  if (tiene('colateral') && (D.colateral?.[id] || 0) > sem) { sem = D.colateral[id]; por = ' para proteger el colateral'; }
  return s < sem ? `hasta la semana ${sem}${por}` : null;
}
/* Ejercicios de la fase que tocan de verdad hoy. Si la protección deja la fase de fuerza temprana muy corta, se siguen
   haciendo los básicos de la fase anterior. */
const BASICOS = ['cuad_estatico', 'slr', 'desliz_talon'];
function planFase(f = faseActual()) {
  const todos = ejerciciosFase(f), l = todos.filter(e => !motivoFuera(e));
  if (f.id === 'f2' && todos.length - l.length >= 3) for (const id of [...BASICOS].reverse()) if (!l.some(e => e.id === id) && !S.ocultos[id]) l.unshift(ejercicio(id));
  return l;
}
/* «Fuera por ahora», agrupado por motivo */
function fueraDeFase(f = faseActual()) {
  const g = {}; for (const e of ejerciciosFase(f)) { const m = motivoFuera(e); if (m) (g[m] = g[m] || []).push(e.nombre.replace(/ \(.*\)$/, '').toLowerCase()); }
  return Object.entries(g);
}
/* Los que se pueden hacer un día en rojo: no cargan la rodilla */
const SUAVES = new Set(['bombeo', 'ext_pasiva', 'cuad_estatico', 'desliz_talon', 'rotula', 'frio']);
/* Versión más fácil de cada ejercicio, para cuando duele: el paso anterior del mismo trabajo */
const MAS_FACIL = {
  sentadilla: 'mini_sent', zancada: 'mini_sent', step_up: 'mini_sent', step_down: 'step_up', mini_sent: 'cuad_estatico', prensa_1: 'prensa', prensa: 'cuad_estatico',
  ext_completa: 'ext_corta', ext_corta: 'cuad_estatico', curl_isquios: 'puente_dos', puente_uno: 'puente_dos', peso_muerto: 'puente_dos', talones_uno: 'talones_pie', talones_pie: 'talones_sentado',
  slr: 'cuad_estatico', bici: 'desliz_talon', bici2: 'desliz_talon', perturbaciones: 'equilibrio', plancha_lat: 'core', aterrizaje: 'mini_sent', pogos: 'talones_uno', tijera: 'aterrizaje',
  aterrizaje_1: 'aterrizaje', saltos_1: 'aterrizaje', cajon: 'aterrizaje', trote: 'bici2', esprint: 'trote', ocho: 'trote', lateral: 'abd_banda', agilidad: 'talones_uno', fuerza_mant: 'mini_sent', fuerza_alta: 'sentadilla',
};
/* Lista de la sesión en curso, con los cambios que se hayan hecho sobre la marcha (la versión más fácil de uno que dolía).
   El calentamiento solo entra en las sesiones empezadas con conCal, para no descolocar una sesión a medias de antes. */
function listaSesion(sa) {
  if (sa.tipo === 'fuerza') return (extraDe(sa.extra) || P.fuerzaGeneral).ejercicios.filter(e => !motivoFuera(e)).map(e => sa.corta ? { ...e, series: 1 } : e);
  const f = P.fases[sa.faseId] || faseActual();
  let l = [...(sa.conCal ? calentamientoDe(f).filter(e => !motivoFuera(e)) : []), ...planFase(f)];
  if (sa.suave) { l = l.filter(e => SUAVES.has(e.id)); for (const id of ['ext_pasiva', 'frio']) if (!l.some(e => e.id === id)) l.push(ejercicio(id)); }
  if (sa.corta) l = l.filter(e => !e.cal).map(e => ({ ...e, series: 1 }));   /* versión corta: una serie de cada */
  return l.map(e => { const alt = sa.cambios?.[e.id] && ejercicio(sa.cambios[e.id]); return alt ? { ...enLugar(alt, f), enVezDe: e.nombre, idOriginal: e.id } : e; });
}
/* Cómo se hace una serie: aguantando (con cuenta), por minutos, contando repeticiones sin peso o con peso (a tu ritmo) */
const RITMO = 4, RITMOS = { bombeo: 2, talones_sentado: 3, talones_pie: 3 };   /* segundos por repetición cuando la app las cuenta */
const SUELTA = 3;  /* segundos de soltar entre repeticiones de aguantar */
function formaDe(e) {
  const d = String(e.dosis || ''), lados = /por lado|por pierna|de cada/.test(d) ? 2 : 1;
  const m = d.match(/×\s*(\d+)/), n = e.reps || (m ? +m[1] : null);
  if (e.seg && e.seg >= 20) return { tipo: 'aguanta', seg: e.seg, reps: lados, lados };
  if (e.seg) return { tipo: 'aguanta', seg: e.seg, reps: n || 10, lados: 1 };
  const min = !d.includes('×') && d.match(/(\d+)(?:\s*[-–]\s*\d+)?\s*min/);
  if (min) return { tipo: 'aguanta', seg: +min[1] * 60, reps: 1, lados: 1 };
  if (n && !conPeso(e) && /×\s*\d+(?!\s*(?:s|m|min)\b)/.test(d) && (e.series || 1) <= 4) return { tipo: 'cuenta', ritmo: RITMOS[e.id] || RITMO, reps: n * lados, porLado: lados > 1 ? n : null, lados };
  return { tipo: 'libre' };
}
const descansoDe = e => { const r = parseFloat(String(e.rpe || '').split('-').pop()); return !(r >= 6) ? 20 : r >= 8 ? 120 : r >= 7 ? 90 : 60; };
function segundosDe(e) {
  const f = formaDe(e), n = e.series || 1;
  const una = f.tipo === 'aguanta' ? f.reps * (f.seg + (f.seg < 20 ? SUELTA : 0)) : f.tipo === 'cuenta' ? f.reps * f.ritmo : 45;
  return n * una + (n - 1) * descansoDe(e) + 20;
}
/* La extensión pasiva y el frío se hacen a la vez que otras cosas, pero cuentan: mejor pasarse que quedarse corta */
const minutosDe = lista => Math.max(1, Math.round(lista.reduce((a, e) => a + segundosDe(e), 0) / 60 / 5) * 5);

/* ---------- Registro por ejercicio ----------
   Todo opcional: tocar «serie hecha» sigue bastando. Por serie se puede apuntar peso, repeticiones (o segundos o minutos)
   y esfuerzo (RPE 0-10); por ejercicio, una nota. Se guarda dentro de la sesión: S.sesiones[].ejercicios[].registro / nota. */
function cantidadDe(e) {
  if (e.sinRegistro) return null;
  const d = String(e.dosis || '');
  if (/\bmin\b/.test(d) && !d.includes('×')) return 'min';
  if ((e.seg || 0) >= 20) return 'seg';
  return 'reps';
}
const conPeso = e => cantidadDe(e) === 'reps' && (!!e.rpe || !!e.mio) && !e.cal;
const CANTIDAD = { reps: { etq: 'Repeticiones hechas', paso: 1, max: 100 }, seg: { etq: 'Segundos aguantados', paso: 5, max: 900 }, min: { etq: 'Minutos', paso: 1, max: 180 } };
function planDe(e) {
  const c = cantidadDe(e), d = String(e.dosis || '');
  if (c === 'seg') return e.seg;
  if (c === 'min') { const m = d.match(/(\d+)(?:\s*[-–]\s*\d+)?\s*min/); return m ? +m[1] : null; }
  if (e.reps) return e.reps;
  const m = d.match(/×\s*(\d+)(?!\d)(?!\s*(?:s|min)\b)/);
  return m ? +m[1] : null;
}
/* Con espacios que no parten línea: «8,5 kg × 9» no se separa en dos renglones */
const NB = ' ';
const fmtKg = v => `${fmt(v, 2)}${NB}kg`;
/* «20 kg × 10», «10 rep.», «30 s», «8 min» */
function txtCarga(r) {
  const cant = r.seg != null ? `${fmt(r.seg)}${NB}s` : r.min != null ? `${fmt(r.min)}${NB}min` : r.reps != null ? String(fmt(r.reps)) : '';
  if (r.kg > 0) return cant ? `${fmtKg(r.kg)}${NB}${r.reps != null ? '×' : '·'}${NB}${cant}` : fmtKg(r.kg);
  if (r.reps != null && r.seg == null && r.min == null) return `${cant}${NB}rep.`;
  return cant || 'hecha';
}
function txtEsfuerzo(regs) {
  const v = regs.map(r => r.rpe).filter(numOk); if (!v.length) return '';
  const a = Math.min(...v), b = Math.max(...v);
  return `esfuerzo ${a === b ? fmt(a) : `${fmt(a)}-${fmt(b)}`}`;
}
const resumenRegistro = regs => [regs.map(txtCarga).join(', '), txtEsfuerzo(regs)].filter(Boolean).join(' · ');
const mismoLugar = (x, e) => (x.lugar === 'casa') === !!e.enCasa;
/* Últimas sesiones guardadas en las que se apuntó algo de este ejercicio (la más reciente primero) */
function historialEj(e, max = 5) {
  const out = [];
  for (let i = S.sesiones.length - 1; i >= 0 && out.length < max; i--) {
    const s = S.sesiones[i];
    const x = (s.ejercicios || []).find(y => y.id === e.id && mismoLugar(y, e));
    if (x && ((x.registro || []).length || x.nota)) out.push({ fecha: s.fecha, registro: x.registro || [], nota: x.nota || '', series: x.series });
  }
  return out;
}
function mejorPeso(e) {
  let mejor = null;
  for (const s of S.sesiones) for (const x of s.ejercicios || []) {
    if (x.id !== e.id || !mismoLugar(x, e)) continue;
    for (const r of x.registro || []) if (r.kg > 0 && (!mejor || r.kg > mejor.kg)) mejor = { kg: r.kg, fecha: s.fecha };
  }
  return mejor;
}
const registroDe = (sa, e) => sa?.registro?.[e.id] || { s: {} };
function notasEjercicio(e) {
  const out = [];
  const inj = S.perfil?.injerto;
  if (e.injerto && S.perfil?.situacion === 'operado') {
    if (inj && inj !== 'nose' && e.injerto[inj]) out.push(e.injerto[inj]);
    else if (!inj || inj === 'nose') Object.entries(e.injerto).forEach(([k, v]) => out.push(`${TXT.injerto[k] || k}: ${v}`));
  }
  if (meniscoProtegido() && P.notasMenisco?.[e.id]) out.push(P.notasMenisco[e.id]);
  if (tiene('colateral') && P.notasColateral?.[e.id]) out.push(P.notasColateral[e.id]);
  const L = limites(); if (L.flexMax != null && /desliz|flex_sentada|bici/.test(e.id)) out.push(L.prudente ? 'Sin pasar de 90°, por el menisco, hasta que tu cirujano diga otra cosa.' : `Sin pasar de ${fmt(L.flexMax)}°: es el límite de tu cirujano.`);
  if (L.carga === 'parcial' && DE_PIE.has(e.id)) out.push('Con apoyo parcial: reparte el peso y no pongas en la pierna más del que te dejan.');
  if (e.meniscoRoto && menisco()) out.push(e.meniscoRoto);
  return out;
}

/* ---------- Semáforo de carga del día ----------
   Sale del chequeo de hoy, del de ayer (para ver si vas a peor) y de cuánto dolió la sesión anterior. Reglas fijas:
   - Rojo: la rodilla se ha bloqueado, mucha hinchazón, dolor en reposo de 7 o más, o una señal de alarma del chequeo.
     En rojo la sesión se queda en movilidad y frío; con una señal de alarma no hay sesión: primero, llamar.
   - Ámbar: dolor por encima del tope (5/10, o 3/10 con el menisco tocado), hinchazón moderada, peor que ayer, la rodilla ha
     fallado o enganchado, la sesión de ayer pasó del tope, o menos de 6 horas de sueño.
   - Verde: todo lo demás.
   Umbrales en P.semaforo y P.reglaDolor; el tope del dolor sale de limiteDolor(). */
const UMBRAL = () => ({ reposoRojo: 7, hinchazonRojo: 3, hinchazonAmbar: 2, subidaDolor: 2, suenoMin: 6, ...(P.semaforo || {}) });
function reglaSemaforo() {
  const u = UMBRAL(), L = limiteDolor();
  return `Rojo: bloqueo, mucha hinchazón, dolor en reposo de ${u.reposoRojo} o más, o una señal de alarma. Ámbar: dolor por encima de ${L}/10${L < 5 ? ' (tope por el menisco)' : ''}, hinchazón moderada, peor que ayer, fallo o enganche, que la última sesión doliera más de la cuenta, o menos de ${u.suenoMin} h de sueño. Verde: todo lo demás.`;
}
/* Lo que más dolió en las sesiones de ayer (o de hoy, para la siguiente sesión del mismo día) */
function dolorSesiones(fecha) {
  const ses = S.sesiones.filter(s => s.fecha === fecha || s.fecha === sumarDias(fecha, -1));
  let peor = null;
  for (const s of ses) {
    for (const x of s.ejercicios || []) if (numOk(x.dolor) && (!peor || x.dolor > peor.n)) peor = { n: x.dolor, nombre: nombreEj(x.id), fecha: s.fecha };
    if (numOk(s.dolor) && (!peor || s.dolor > peor.n)) peor = { n: s.dolor, nombre: null, fecha: s.fecha };
  }
  return peor;
}
function semaforo(fecha = hoyISO()) {
  const ck = checkinDe(fecha); if (!ck) return null;
  const u = UMBRAL(), L = limiteDolor(), mec = ck.mecanico || [], al = ck.alertas || [], ayer = checkinDe(sumarDias(fecha, -1));
  if (al.length) return { nivel: 'rojo', alerta: true, alarma: true, titulo: al.includes('aire') ? 'Llama al 112 ahora' : al.includes('pie') || al.includes('presion') ? 'Ve a urgencias ahora' : al.includes('gemelo') ? 'Llama hoy a tu cirujano o ve a urgencias' : 'Llama hoy a tu cirujano', motivos: al.map(a => TXT.alertas[a]?.toLowerCase()).filter(Boolean), consejo: al.includes('aire') ? 'Después de una operación no puede esperar. No conduzcas.' : al.includes('pie') || al.includes('presion') ? 'La pierna puede tener demasiada presión o poco riego, y eso se trata de urgencia.' : `Hoy no hagas la sesión.${al.includes('gemelo') ? ' No te masajees la pierna.' : ''} Si no te cogen el teléfono, ve a urgencias.` };
  const rojo = [], ambar = [];
  if (mec.includes('bloqueo')) rojo.push('se te ha bloqueado la rodilla');
  if (ck.hinchazon != null && ck.hinchazon >= u.hinchazonRojo) rojo.push('mucha hinchazón');
  if (ck.dolorReposo != null && ck.dolorReposo >= u.reposoRojo) rojo.push(`dolor en reposo de ${fmt(ck.dolorReposo)}/10`);
  if (ck.dolorReposo != null && ck.dolorReposo > L && ck.dolorReposo < u.reposoRojo) ambar.push(`dolor en reposo de ${fmt(ck.dolorReposo)}/10`);
  if (ck.dolorActividad != null && ck.dolorActividad > L) ambar.push(`dolor al moverte de ${fmt(ck.dolorActividad)}/10`);
  if (ck.hinchazon != null && ck.hinchazon >= u.hinchazonAmbar && ck.hinchazon < u.hinchazonRojo) ambar.push('hinchazón moderada');
  const peorQueAyer = ayer && ((ck.hinchazon != null && ayer.hinchazon != null && ck.hinchazon > ayer.hinchazon) || (ck.dolorActividad != null && ayer.dolorActividad != null && ck.dolorActividad - ayer.dolorActividad >= u.subidaDolor));
  if (peorQueAyer) ambar.push('estás peor que ayer');
  const ds = dolorSesiones(fecha);
  if (ds && ds.n > L) ambar.push(`${ds.nombre ? `«${ds.nombre}» te dolió` : 'la sesión te dolió'} ${fmt(ds.n)}/10${ds.fecha === fecha ? ' hoy' : ' ayer'}`);
  if (mec.includes('fallo')) ambar.push('la rodilla se te ha ido');
  if (mec.includes('enganche')) ambar.push('ha enganchado');
  if (ck.sueno != null && ck.sueno < u.suenoMin) ambar.push(`has dormido ${fmt(ck.sueno, 1)} h`);
  if (rojo.length) return { nivel: 'rojo', titulo: 'Hoy, solo movilidad y frío', motivos: rojo, consejo: mec.includes('bloqueo') ? 'Un bloqueo hay que consultarlo. No fuerces la rodilla para soltarla.' : 'Si ha aparecido de golpe o mañana sigue igual, llama a tu cirujano.', alarma: true };
  if (ambar.length) {
    const consejo = [peorQueAyer ? P.reglaDolor?.siPeor : 'Haz la sesión con la carga de la última vez, sin subir, y deja el ejercicio que moleste.'];
    if (mec.includes('fallo') || mec.includes('enganche')) consejo.push('Deja el gesto o el ejercicio que lo provocó y coméntalo con tu fisio.');
    return { nivel: 'ambar', titulo: 'Sesión suave: sin subir la carga', motivos: ambar, consejo: consejo.filter(Boolean).join(' ') };
  }
  return { nivel: 'verde', titulo: 'Sesión normal', motivos: [], consejo: 'La rodilla está tranquila según tu chequeo.' };
}
const NIVEL_TXT = { verde: 'verde', ambar: 'ámbar', rojo: 'rojo' };
/* Bloque del semáforo en Hoy (con el porqué y la regla) o línea para Sesión */
function htmlSemaforo(sem, linea = false) {
  if (!sem) return '';
  const porque = sem.motivos.length ? `${sem.motivos.join(', ')}.` : '';
  const frase = porque ? porque.charAt(0).toUpperCase() + porque.slice(1) : '';
  if (linea) return `<div class="sem linea" data-nivel="${sem.nivel}"><i class="luz" aria-hidden="true"></i><p><b>${esc(sem.titulo)}</b>${frase ? ` <span>${esc(frase)}</span>` : ''}</p></div>`;
  return `<div class="sem" data-nivel="${sem.nivel}">
    <i class="luz" aria-hidden="true"></i>
    <div class="sem-cuerpo"><h3>${esc(sem.titulo)}</h3>${frase ? `<p>${esc(frase)}</p>` : ''}<p>${esc(sem.consejo)}</p>
      ${sem.alarma ? `<button class="btn peq peligro" data-ir="alarma">Señales de alarma</button>` : ''}
      <details class="regla"><summary>Cómo se decide</summary><p>${esc(reglaSemaforo())}</p></details></div>
  </div>`;
}

/* ---------- Racha y logros ---------- */
function racha() {
  const dias = new Set([...S.checkins.map(c => c.fecha), ...S.sesiones.filter(s => s.tipo !== 'dolor').map(s => s.fecha)]);
  let d = hoyISO(); if (!dias.has(d)) d = sumarDias(d, -1);
  let n = 0; while (dias.has(d)) { n++; d = sumarDias(d, -1); }
  return n;
}
function logros() {
  const L = [];
  const add = (t, si) => L.push({ t, si: !!si });
  const nSes = S.sesiones.filter(s => s.tipo !== 'dolor').length, r = racha(), bf = mejorMov('flex'), be = mejorMov('ext');
  const saltos = SALTOS.map(lsiTipo).filter(x => x != null);
  add('Primera sesión', nSes >= 1);
  add('7 días seguidos', r >= 7);
  add('30 días seguidos', r >= 30);
  add('25 sesiones', nSes >= 25);
  add('100 sesiones', nSes >= 100);
  add('Rodilla recta', be != null && be <= 0);
  add('Flexión de 90°', bf >= 90);
  add('Flexión de 120°', bf >= 120);
  add('Flexión de 135°', bf >= 135);
  add('Pierna recta sin caer', S.pruebas.some(p => p.tipo === 'slr' && p.valor === 'si'));
  add('Sin derrame', S.derrame.length > 1 && ultimoDerrame()?.grado === '0');
  add('Sin cojear', S.checkins.some(c => c.cojera === 'no'));
  add('Primera fase superada', S.evaluaciones.some(e => !e.forzado));
  add('Primera carrera', S.carreras.length >= 1);
  add('5 km seguidos', S.carreras.some(c => c.km >= 5));
  add('Saltos al 90 %', saltos.length === SALTOS.length && Math.min(...saltos) >= 90);
  return L;
}

/* ---------- Gráficos (SVG propio, sin librerías) ---------- */
function marcas(a, b, n = 4) {
  const bruto = (b - a) / n; if (!(bruto > 0)) return [a];
  const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
  const paso = [1, 2, 2.5, 5, 10].map(m => m * mag).find(p => p >= bruto) || bruto;
  const out = []; for (let v = Math.ceil(a / paso) * paso; v <= b + 1e-9; v += paso) out.push(+v.toFixed(6));
  return out;
}
function grafLinea(series, o = {}) {
  const W = 340, H = o.alto || 170, pl = 34, pr = 12, pt = 14, pb = 22;
  const todos = series.flatMap(s => s.puntos);
  if (!todos.length) return `<div class="vacio">${esc(o.vacio || 'Aún no hay datos. Añade la primera medida.')}</div>`;
  const ts = todos.map(p => aFecha(p.x).getTime());
  let x0 = Math.min(...ts), x1 = Math.max(...ts);
  if (x1 - x0 < 864e5 * 6) { const c = (x0 + x1) / 2; x0 = c - 864e5 * 3.5; x1 = c + 864e5 * 3.5; }
  const vals = todos.map(p => p.y); if (o.objetivo != null) vals.push(o.objetivo);
  let y0 = Math.min(...vals), y1 = Math.max(...vals);
  const m = Math.max((y1 - y0) * 0.15, o.margen ?? 2); y0 -= m; y1 += m;
  if (o.min != null) y0 = o.min; if (o.max != null) y1 = o.max;
  const X = t => pl + (t - x0) / (x1 - x0) * (W - pl - pr);
  const Y = v => pt + (y1 - v) / (y1 - y0) * (H - pt - pb);
  let s = `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titulo || 'Gráfico')}">`;
  for (const t of marcas(y0, y1, 4)) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" class="rej"/><text x="${pl - 6}" y="${(Y(t) + 3).toFixed(1)}" text-anchor="end">${fmt(t, 1)}${o.sufijo || ''}</text>`;
  if (o.objetivo != null) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(o.objetivo).toFixed(1)}" y2="${Y(o.objetivo).toFixed(1)}" class="obj"/><text class="obj-t" x="${pl + 4}" y="${(Y(o.objetivo) - 4).toFixed(1)}" text-anchor="start">objetivo</text>`;
  const op = fechaOp() && aFecha(fechaOp()).getTime();
  if (op && op > x0 && op < x1) s += `<line x1="${X(op).toFixed(1)}" x2="${X(op).toFixed(1)}" y1="${pt}" y2="${H - pb}" class="op"/><text class="op-t" x="${(X(op) + 4).toFixed(1)}" y="${pt + 8}">operación</text>`;
  const fx = [x0, (x0 + x1) / 2, x1];
  fx.forEach((t, i) => { s += `<text x="${X(t).toFixed(1)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}">${fCorta(hoyISO(new Date(t)))}</text>`; });
  for (const se of series) {
    const p = [...se.puntos].sort((a, b) => a.x < b.x ? -1 : 1);
    if (!p.length) continue;
    const d = p.map((q, i) => `${i ? 'L' : 'M'}${X(aFecha(q.x).getTime()).toFixed(1)},${Y(q.y).toFixed(1)}`).join(' ');
    s += `<path d="${d}" class="curva" style="stroke:${se.color}"/>`;
    if (p.length <= 45) p.forEach(q => { s += `<circle cx="${X(aFecha(q.x).getTime()).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3" class="pto" style="stroke:${se.color}"/>`; });
    const u = p[p.length - 1];
    s += `<text x="${Math.min(X(aFecha(u.x).getTime()), W - pr - 2).toFixed(1)}" y="${(Y(u.y) - 8).toFixed(1)}" text-anchor="end" style="fill:${se.color};font-weight:700">${fmt(u.y, 1)}${o.sufijo || ''}</text>`;
  }
  s += '</svg>';
  const conDatos = series.filter(se => se.puntos.length);
  if (conDatos.length > 1 || (series.length > 1 && conDatos.length === 1)) s += `<div class="leyenda">${conDatos.map(se => `<span><i style="background:${se.color}"></i>${esc(se.nombre)}</span>`).join('')}</div>`;
  return s;
}
function grafBarras(datos, o = {}) {
  const W = 340, H = o.alto || 150, pl = 8, pr = 8, pt = 18, pb = 22;
  const max = Math.max(o.objetivo || 0, ...datos.map(d => d.v), 1);
  const bw = (W - pl - pr) / datos.length;
  let s = `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.titulo || 'Gráfico de barras')}">`;
  datos.forEach((d, i) => {
    const h = (d.v / max) * (H - pt - pb); const x = pl + i * bw + bw * 0.18; const w = bw * 0.64; const y = H - pb - h;
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h, d.v ? 2 : 0).toFixed(1)}" rx="4" style="fill:${d.color || 'var(--g1)'}"/>`;
    if (d.v) s += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" class="val-barra">${fmt(d.v, 1)}</text>`;
    s += `<text x="${(x + w / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${esc(d.etq)}</text>`;
  });
  if (o.objetivo) { const y = H - pb - (o.objetivo / max) * (H - pt - pb); s += `<line x1="${pl}" x2="${W - pr}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="obj"/>`; }
  return s + '</svg>';
}
/* ---------- Piezas de formulario ---------- */
/* opcional: en una elección única, tocar otra vez la marcada la desmarca (para campos que se pueden dejar en blanco) */
function opciones(grupo, items, sel, completas = false, multi = false, opcional = false, columna = false) {
  const activo = v => multi ? (sel || []).includes(v) : sel != null && String(sel) === String(v);
  return `<div class="opciones${completas ? ' completas' : ''}${columna === 'dos' ? ' dos' : columna ? ' columna' : ''}" role="group" data-grupo="${grupo}"${multi ? ' data-multi="1"' : ''}${opcional ? ' data-opcional="1"' : ''}>${items.map(([v, t]) => `<button type="button" data-valor="${esc(v)}" class="${activo(v) ? 'activo' : ''}" aria-pressed="${activo(v)}">${esc(t)}</button>`).join('')}</div>`;
}
function deslizador(id, etq, v, min, max, a, b) {
  return `<div class="deslizador"><div class="cab"><label for="${id}">${etq}</label><span class="valor" id="${id}-v">${v}</span></div><input type="range" id="${id}" min="${min}" max="${max}" step="1" value="${v}" data-salida="${id}-v"><div class="extremos"><span>${a}</span><span>${b}</span></div></div>`;
}
function paso(id, etq, v, min, max, step) {
  return `<div class="campo"><span class="etq">${etq}</span><div class="paso" id="${id}" data-min="${min}" data-max="${max}" data-step="${step}" data-v="${v}"><button type="button" data-d="-1" aria-label="Menos">−</button><output>${fmt(v, 1)}</output><button type="button" data-d="1" aria-label="Más">+</button></div></div>`;
}
const leerOpcion = g => $(`[data-grupo="${g}"] .activo`)?.dataset.valor ?? null;
const leerMulti = g => $$(`[data-grupo="${g}"] .activo`).map(b => b.dataset.valor);
const leerPaso = id => num($('#' + id)?.dataset.v);
const leerNum = id => num($('#' + id)?.value);
const leerTxt = id => ($('#' + id)?.value || '').trim();
const cabHoja = t => `<div class="cab-panel"><h2>${t}</h2><button class="enlace" data-accion="cerrar">Cerrar</button></div>`;
const campoFecha = (id, v = hoyISO()) => `<div class="campo"><label for="${id}">Fecha</label><input id="${id}" type="date" value="${v}" max="${hoyISO()}"></div>`;
const COMO_ETQ = { derrame: ' el líquido', perimetro: ' el contorno', slr: ' la pierna recta', resistencia: ' la resistencia', equilibrio: ' el equilibrio', fuerza: ' la fuerza', saltos: 'n los saltos', aclrsi: ' la confianza' };
const como = clave => P.medir?.[clave] ? `<details class="card"><summary><b>Cómo se mide${COMO_ETQ[clave] && UI.ruta === 'progreso' ? COMO_ETQ[clave] : ''}</b></summary><div class="articulo" style="margin-top:8px">${md(P.medir[clave])}</div></details>` : '';

/* Mini markdown: ## títulos, - listas, **negrita**, párrafos */
function md(txt) {
  const lineas = String(txt).split('\n'); let html = '', lista = false, parrafo = [];
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const cerrarP = () => { if (parrafo.length) { html += `<p>${inline(parrafo.join(' '))}</p>`; parrafo = []; } };
  for (const l0 of lineas) {
    const l = l0.trim();
    if (l.startsWith('## ')) { cerrarP(); if (lista) { html += '</ul>'; lista = false; } html += `<h2>${inline(l.slice(3))}</h2>`; }
    else if (l.startsWith('- ')) { cerrarP(); if (!lista) { html += '<ul>'; lista = true; } html += `<li>${inline(l.slice(2))}</li>`; }
    else if (!l) { cerrarP(); if (lista) { html += '</ul>'; lista = false; } }
    else { if (lista) { html += '</ul>'; lista = false; } parrafo.push(l); }
  }
  cerrarP(); if (lista) html += '</ul>';
  return html;
}
const fuenteTxt = ids => {
  const l = [].concat(ids || []).map(id => P.fuentes[id]).filter(Boolean);
  return l.length ? `<p class="fuente">Fuente: ${l.map(f => f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.corto || f.nombre)}</a>` : esc(f.corto || f.nombre)).join(' · ')}</p>` : '';
};

/* ---------- Piezas de pantalla ---------- */
const ICONOS = {
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', sig: '<path d="M9 5l7 7-7 7"/>', play: '<path d="M8 5.5v13l10.5-6.5z"/>', alarma: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.4v.1"/>',
  dolor: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>', lapiz: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/>', saltar: '<path d="M6 6l8 6-8 6zM18 6v12"/>', ant: '<path d="M18 6l-8 6 8 6zM6 6v12"/>',
  voz: '<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>', mudo: '<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', compartir: '<path d="M12 15V4M8 7.5L12 3.5l4 4M6 11.5H5V20h14v-8.5h-1"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>', pausa: '<path d="M8.5 6v12M15.5 6v12"/>', papelera: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
};
const ico = (n, t = 20) => `<svg class="ico" viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n]}</svg>`;
/* Renglón pulsable: siempre un botón de verdad, para que funcione con teclado y con VoiceOver */
const renglon = ({ ir, accion, datos = '', antes = '', titulo, sub = '', dcha = null, clase = '' }) => `<button type="button" class="renglon ${clase}" ${ir ? `data-ir="${esc(ir)}"` : `data-accion="${esc(accion)}"`}${datos}>${antes}<span class="r-cuerpo"><b>${titulo}</b>${sub ? `<span class="sub">${sub}</span>` : ''}</span>${dcha ?? `<span class="r-sig">${ico('sig', 18)}</span>`}</button>`;
const cabeza = (t, sub = '') => `<header class="cabeza"><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;
const seccion = (t, extra = '') => `<div class="seccion"><h2>${t}</h2>${extra}</div>`;
const listaTxt = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} y ${a[a.length - 1]}`;
const vinetas = a => `<ul class="vinetas">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
/* Escala de 0 a 10 en botones: nada marcado hasta que se elige, para no apuntar un «0» sin querer */
const escala = (grupo, v, izq = 'Nada', der = 'El peor', tras = '') => `<div class="escala"${tras ? ` data-tras="${tras}"` : ''}>${opciones(grupo, Array.from({ length: 11 }, (_, i) => [String(i), String(i)]), v ?? null, false, false, true)}<div class="extremos"><span>0 = ${izq.toLowerCase()}</span><span>10 = ${der.toLowerCase()}</span></div></div>`;

/* ---------- Vistas ---------- */
const VISTAS = {};

const EXTRAS_ANTES = ['menisco_roto', 'colateral', 'cartilago'];
VISTAS.bienvenida = () => {
  const p = S.perfil || {}, nuevo = !S.perfil;
  return `<div class="pila">
    ${cabeza(nuevo ? 'Vamos a montar tu plan' : 'Tu perfil', 'Con esto la app sabe en qué fase estás y qué ejercicios te tocan. Puedes cambiarlo cuando quieras.')}
    <div class="campos" id="form-perfil">
      <div class="campo"><label for="f-nombre">¿Cómo te llamas?</label><input id="f-nombre" type="text" value="${esc(p.nombre || (nuevo ? nombreInvitado() : ''))}" autocomplete="given-name"></div>
      <div class="campo"><span class="etq">¿Qué rodilla?</span>${opciones('rodilla', [['izquierda', 'Izquierda'], ['derecha', 'Derecha']], p.rodilla, true)}</div>
      <div class="campo"><span class="etq">¿En qué punto estás?</span>${opciones('situacion', [['pendiente', 'Me van a operar'], ['operado', 'Ya me han operado'], ['conservador', 'Sin operación']], p.situacion, false, false, false, true)}</div>
      <div class="campo" id="c-op"><label for="f-op" id="f-op-etq">Fecha de la operación</label><input id="f-op" type="date" value="${p.fechaOperacion || ''}"><span class="ayuda" id="f-op-ayuda"></span></div>
      <div class="campo"><label for="f-lesion">¿Cuándo te lesionaste?</label><input id="f-lesion" type="date" value="${p.fechaLesion || ''}" max="${hoyISO()}"></div>
      <div class="campo"><span class="etq">¿Qué ligamento?</span>${opciones('ligamento', Object.entries({ lca: 'Anterior (LCA)', lcp: 'Posterior (LCP)', ambos: 'Los dos' }), p.ligamento || 'lca', false, false, false, true)}</div>
      <div class="campo" id="c-extras"><span class="etq">¿Hay algo más tocado?</span><span class="ayuda">Marca lo que diga la resonancia, aunque sea «posible».</span>${opciones('extras', EXTRAS_ANTES.map(k => [k, TXT.extras[k]]), p.extras || [], false, true, false, true)}</div>
      <div class="campo"><label for="f-deporte">¿A qué quieres volver?</label><input id="f-deporte" type="text" placeholder="Fútbol, esquí, pádel, correr…" value="${esc(p.deporte || '')}"></div>
      <div class="campo" id="c-fase"><label for="f-fase">Fase en la que empiezas</label><select id="f-fase"></select><span class="ayuda" id="f-fase-ayuda"></span></div>
    </div>
    <p class="sub">La app no sustituye a tu cirujano ni a tu fisio. Si te dicen algo distinto, manda lo que digan.</p>
    ${nuevo ? '<div class="aviso-b linea"><p><b>¿Ya la usabas en otro sitio?</b> Recupera la copia que guardaste.</p><label class="btn peq borde" for="importar-input">Tengo una copia</label></div><input class="solo-lector" type="file" accept="application/json,.json" id="importar-input">' : ''}
    <div class="pie"><button class="btn ancho" data-accion="guardar-perfil">${nuevo ? 'Empezar' : 'Guardar'}</button></div>
  </div>`;
};
function actualizarFormPerfil() {
  if (!$('#form-perfil')) return;
  const sit = leerOpcion('situacion');
  $('#c-op').hidden = !(sit === 'operado' || sit === 'pendiente');
  $('#c-extras').hidden = sit === 'operado';
  $('#f-op-ayuda').textContent = sit === 'pendiente' ? 'Si aún no la sabes, déjala vacía.' : 'Lo del menisco, el injerto y los límites del cirujano te lo pregunto luego.';
  const sel = $('#f-fase'); const r = P.rutas[sit] || [];
  $('#c-fase').hidden = !r.length;
  if (!r.length) return;
  const sug = faseSugerida(sit, $('#f-op').value, $('#f-lesion').value);
  const actual = S.perfil?.situacion === sit ? S.perfil.faseId : null;
  const elegida = sel.dataset.tocado ? sel.value : (actual || sug);
  sel.innerHTML = r.map(id => { const f = P.fases[id], s = (sit === 'conservador' && f.semanasSC) || f.semanas; return `<option value="${id}" ${id === elegida ? 'selected' : ''}>${esc(f.nombre)}${s ? ` · semanas ${esc(s)}` : ''}</option>`; }).join('');
  $('#f-fase-ayuda').textContent = sit === 'pendiente' ? 'Si dudas, la primera.' : `Por las fechas te tocaría «${P.fases[sug].nombre}». Si dudas, empieza en una anterior.`;
}

/* Datos de la operación: se piden al marcar «Ya me han operado» y se corrigen desde Ajustes. Todo admite «no lo sé». */
VISTAS.operacion = () => {
  const p = S.perfil, o = p.operacion || {}, nueva = p.situacion !== 'operado';
  const men = o.menisco || (tiene('menisco_reparado') ? 'reparado' : tiene('menisco_quitado') ? 'quitado' : null);
  const fecha = nueva && p.fechaOperacion > hoyISO() ? hoyISO() : (p.fechaOperacion || hoyISO());
  return `<div class="pila">
    ${cabeza(nueva ? 'Ya está hecho. Ahora, a recuperar' : 'Datos de la operación', 'Lo pone el informe que te dan al salir. Si algo no lo sabes, déjalo y complétalo cuando hables con tu cirujano.')}
    <div class="campos" id="form-op">
      <div class="campo"><label for="op-f">¿Qué día te operaron?</label><input id="op-f" type="date" value="${fecha}" max="${hoyISO()}"></div>
      <div class="campo"><span class="etq">¿Qué hicieron con el menisco?</span><span class="ayuda">Es lo que más cambia las primeras semanas: si lo cosieron, hay que protegerlo más.</span>${opciones('op-men', Object.entries(TXT.meniscoOp), men, false, false, true, 'dos')}</div>
      <div class="campo"><span class="etq">¿De dónde salió el ligamento nuevo?</span>${opciones('op-inj', Object.entries(TXT.injerto), p.injerto || null, false, false, true, 'dos')}</div>
      <div class="campo"><span class="etq">¿Qué más tienes tocado?</span><span class="ayuda">Aunque no te lo hayan arreglado.</span>${opciones('op-ext', [['colateral', TXT.extras.colateral], ['cartilago', TXT.extras.cartilago]], p.extras || [], false, true, false, 'dos')}</div>
    </div>
    ${seccion('Lo que te ha dicho el cirujano')}
    <div class="campos">
      <div class="campo"><span class="etq">¿Cuánto peso puedes apoyar?</span>${opciones('op-carga', Object.entries(TXT.carga), o.carga ?? null, false, false, true, 'dos')}</div>
      <div class="campo" id="op-c-carga"><label for="op-carga-h">¿Hasta cuándo?</label><input id="op-carga-h" type="date" value="${o.cargaHasta || ''}"><span class="ayuda">Vacío si no te han dado fecha.</span></div>
      <div class="campo"><span class="etq">¿Te han puesto un tope al doblar?</span>${opciones('op-flexl', [['si', 'Sí'], ['no', 'Sin tope'], ['nose', 'No lo sé']], numOk(o.flexMax) ? 'si' : o.flexLimite || null, true, false, true)}</div>
      <div class="num-par" id="op-c-flex"><div class="campo"><label for="op-flex">Grados</label><input id="op-flex" type="text" inputmode="numeric" value="${o.flexMax ?? ''}" placeholder="90"></div><div class="campo"><label for="op-flex-h">Hasta</label><input id="op-flex-h" type="date" value="${o.flexHasta || ''}"></div></div>
      <div class="campo"><span class="etq">¿Llevas rodillera?</span>${opciones('op-rod', [['si', 'Sí'], ['no', 'No']], o.rodillera == null ? null : o.rodillera ? 'si' : 'no', true, false, true)}</div>
      <div class="campo" id="op-c-rod"><label for="op-rod-h">¿Hasta cuándo?</label><input id="op-rod-h" type="date" value="${o.rodilleraHasta || ''}"></div>
      <div class="campo"><label for="op-tel">Teléfono para dudas o urgencias</label><input id="op-tel" type="tel" inputmode="tel" autocomplete="off" value="${esc(o.telefono || '')}" placeholder="El de la unidad o el cirujano"><span class="ayuda">Sale en «Señales de alarma» para llamar con un toque.</span></div>
    </div>
    ${nueva && (S.movilidad.length || S.pruebas.length) ? '<p class="sub">Lo que mediste antes de operarte se guarda como punto de partida. Para avanzar de fase cuenta lo que midas a partir de ahora.</p>' : ''}
    <div class="pie"><button class="btn ancho" data-accion="guardar-operacion">${nueva ? 'Empezar la recuperación' : 'Guardar'}</button></div>
  </div>`;
};
function actualizarFormOp() {
  if (!$('#form-op')) return;
  const c = leerOpcion('op-carga');
  $('#op-c-carga').hidden = !(c === 'nada' || c === 'parcial');
  $('#op-c-rod').hidden = leerOpcion('op-rod') !== 'si';
  $('#op-c-flex').hidden = leerOpcion('op-flexl') !== 'si';
}

/* ---------- Hoy ---------- */
/* Hasta dónde hay que llegar en flexión en esta fase, sin pasar nunca del límite del cirujano */
function metaFlexion(f = faseActual()) {
  const c = criteriosDe(f).find(x => x.medida === 'flex_min' || x.medida === 'flex_pct'); let m = null;
  if (c?.medida === 'flex_min') m = c.umbral;
  if (c?.medida === 'flex_pct' && S.perfil.flexSana) m = Math.round(S.perfil.flexSana * c.umbral / 100);
  const L = limites().flexMax; return L != null && (m == null || L < m) ? L : m;
}
const ORDINAL = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta'];
/* Lo que toca hoy, en orden. La primera sin hacer es la acción principal de la pantalla. */
function tareasHoy() {
  const p = S.perfil, f = faseActual(), obj = objetivo(f), h = hoyISO(), t = [], sem = semaforo(), ck = checkinDe(h), sa = enCursoDe('rehab');
  t.push({ id: 'chequeo', hecho: !!ck, titulo: 'Chequeo de la rodilla', sub: ck ? [ck.dolorActividad != null ? `Dolor ${fmt(ck.dolorActividad)}/10` : '', ck.hinchazon != null ? `hinchazón: ${TXT.hinchazon[ck.hinchazon].toLowerCase()}` : ''].filter(Boolean).join(' · ') : 'Cuatro preguntas, medio minuto', accion: 'abrir-checkin', cta: 'Hacer el chequeo de hoy' });
  if (!sem?.alerta && !(p.situacion === 'operado' && diasDesde() === 0)) {
    const suave = sem?.nivel === 'rojo', enCurso = !!sa;
    const lista = listaSesion(enCurso ? sa : { tipo: 'rehab', faseId: f.id, conCal: true, suave });
    const que = suave && !enCurso ? 'Movilidad y frío' : `${lista.length} ejercicios`, detalle = `${que} · unos ${minutosDe(lista)} min`;
    const medias = enCurso ? `A medias: ejercicio ${Math.min(sa.idx + 1, lista.length)} de ${lista.length}` : '';
    if (lista.length) {
      if (obj.periodo === 'hoy') {
        const n = sesionesHoy();
        for (let i = 0; i < obj.n; i++) t.push({ id: 'sesion' + i, hecho: i < n, titulo: obj.n > 1 ? `${ORDINAL[i]} sesión` : 'Sesión del día', sub: i < n ? '' : i === n && medias ? medias : detalle, accion: 'empezar-sesion', datos: ' data-tipo="rehab"', cta: i === n && medias ? 'Seguir la sesión' : `Empezar${obj.n > 1 ? ` la ${ORDINAL[i].toLowerCase()} sesión` : ' la sesión'}` });
      } else {
        const n = sesionesSemana(), hoy = sesionesHoy() > 0, ayer = sesionesEn('rehab', sumarDias(h, -1), sumarDias(h, -1)) > 0;
        const cuenta = `${n} de ${obj.n} esta semana`;
        t.push({ id: 'sesion', hecho: hoy, opcional: !medias && (n >= obj.n || ayer), titulo: 'Sesión de fuerza', sub: hoy ? cuenta : medias || (n >= obj.n ? `Semana completa: ${cuenta}` : ayer ? `Ayer entrenaste, hoy puedes descansar · ${cuenta}` : `${detalle} · ${cuenta}`), accion: 'empezar-sesion', datos: ' data-tipo="rehab"', cta: medias ? 'Seguir la sesión' : 'Empezar la sesión' });
      }
    }
  }
  const reciente = (x, d) => x && diasEntre(x.fecha, h) < d, dia = diasDesde();
  const mv = ultimo(deAhora(S.movilidad)), dr = ultimoDerrame();
  if (!(p.situacion === 'operado' && dia != null && dia < 3)) {
    if (!reciente(mv, 7) || mv.fecha === h) t.push({ id: 'mov', hecho: mv?.fecha === h, titulo: 'Medir cuánto dobla y estira', sub: mv ? (mv.fecha === h ? 'Medida hoy' : `La última, el ${fCorta(mv.fecha)}`) : 'Una vez por semana', ir: 'progreso-movilidad', cta: 'Medir la rodilla' });
    if (criteriosDe(f).some(c => /derrame/.test(c.medida)) && (!reciente(dr, 7) || dr.fecha === h)) t.push({ id: 'derrame', hecho: dr?.fecha === h, titulo: 'Mirar si hay líquido', sub: dr ? (dr.fecha === h ? GRADO_TXT[dr.grado] : `La última, el ${fCorta(dr.fecha)}`) : 'La prueba del barrido, una vez por semana', ir: 'progreso-hinchazon', cta: 'Hacer la prueba del barrido' });
  }
  return t;
}
const ariaTarea = t => t.hecho ? '<span class="solo-lector">Hecho: </span>' : '';
function semanaTira() {
  const l = lunesDe(hoyISO()), h = hoyISO();
  return `<div class="semana" role="img" aria-label="Sesiones de esta semana: ${sesionesSemana() + sesionesSemana('fuerza')}">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => { const f = sumarDias(l, i), n = S.sesiones.filter(s => s.fecha === f && s.tipo !== 'dolor').length, ck = checkinDe(f); return `<span class="${f === h ? 'hoy' : ''}${f > h ? ' futuro' : ''}"><i>${d}</i><b class="${n ? 'lleno' : ck ? 'medio' : ''}">${n > 1 ? n : n ? ico('check', 14) : ''}</b></span>`; }).join('')}</div>`;
}
function titularHoy() {
  const p = S.perfil, h = hoyISO();
  if (p.situacion === 'operado' && p.fechaOperacion) { const d = diasEntre(p.fechaOperacion, h); return d <= 0 ? ['Hoy', 'es el día de la operación'] : d < 85 ? [`Día ${d}`, 'desde la operación'] : [`Semana ${Math.floor(d / 7) + 1}`, 'desde la operación']; }
  if (p.situacion === 'pendiente') {
    if (!p.fechaOperacion) return ['Antes', 'de la operación'];
    const d = diasEntre(h, p.fechaOperacion);
    return d > 1 ? [`${d} días`, 'para la operación'] : d === 1 ? ['Mañana', 'te operan'] : d === 0 ? ['Hoy', 'te operan. Mucha suerte'] : ['¿Qué tal?', `La operación era el ${fCorta(p.fechaOperacion)}`];
  }
  const s = semanas(); return s != null ? [`Semana ${Math.floor(s) + 1}`, 'desde la lesión'] : ['Tu rodilla', 'sin operación'];
}
function tarjetaRodilla(f) {
  const ext = ultimaMov('ext'), flex = ultimaMov('flex'), meta = metaFlexion(f), hay = ext || flex;
  const dobla = flex ? `<b class="gordo">${fmt(flex.flex)}°</b><span>dobla${meta && flex.flex < meta ? ` · siguiente: ${fmt(meta)}°` : meta ? ' · objetivo cumplido' : ''}</span>` : '';
  const estira = ext ? `<b>${ext.ext <= 0 ? 'Recta del todo' : `Le faltan ${fmt(ext.ext)}°`}</b><span>${ext.ext <= 0 ? 'al estirar' : 'para estar recta'}</span>` : '';
  return `<button type="button" class="escenario rodilla-hoy" data-ir="progreso-movilidad" aria-label="Tu rodilla${flex ? `: dobla ${fmt(flex.flex)} grados` : ''}${ext ? `, ${txtExt(ext.ext)}` : ''}. Ver movilidad">
    <span class="rh-txt">${hay ? `${dobla}${estira}` : `<b class="medio-gordo">${fechaOp() && diasDesde() < 3 ? 'Aún no la midas' : 'Mide tu rodilla'}</b><span>${fechaOp() && diasDesde() < 3 ? 'Estos días, descanso. A partir del tercero te lo iré pidiendo.' : fechaOp() ? 'Desde la operación aún no la has medido.' : 'Cuánto dobla y cuánto estira. Se hace en un minuto con el móvil.'}</span>`}</span>
    ${DIBUJOS.recorrido({ ext: ext?.ext, flex: flex?.flex, meta })}
  </button>`;
}
/* Avisos que mandan sobre todo lo demás */
function avisosHoy(sem) {
  const p = S.perfil, a = [], mec = checkinDe(hoyISO())?.mecanico || [], h = hoyISO();
  if (sem?.alerta) a.push(`<div class="aviso-b mal"><h3>${esc(sem.titulo)}</h3><p>Has marcado: ${esc(listaTxt(sem.motivos))}. ${esc(sem.consejo)}</p>${botonesLlamar(sem.titulo.includes('112'))}</div>`);
  else if (mec.includes('bloqueo')) a.push(`<div class="aviso-b mal"><h3>Hoy se te ha bloqueado la rodilla</h3><p>Si no estira o no dobla del todo y no se suelta, no cargues y llama a tu cirujano en las próximas 24 horas. Si no se desbloquea en unas horas o duele mucho, ve a urgencias.</p>${botonesLlamar()}</div>`);
  if (p.situacion === 'pendiente' && p.fechaOperacion && p.fechaOperacion <= h) a.push(`<div class="aviso-b tinta"><h3>¿Ya te han operado?</h3><p>Dímelo y cambio el plan al de después de la operación.</p><div class="fila"><button class="btn peq" data-ir="operacion">Sí, ya me han operado</button><button class="btn peq borde" data-ir="bienvenida">Cambiar la fecha</button></div></div>`);
  if (p.situacion === 'operado' && !p.operacion) a.push(`<div class="aviso-b tinta"><h3>Faltan los datos de la operación</h3><p>Qué hicieron con el menisco, el injerto y cuánto puedes apoyar. Con eso el plan se adapta.</p><button class="btn peq" data-ir="operacion">Completarlos</button></div>`);
  for (const [k, t] of limites().vencidos || []) a.push(`<div class="aviso-b tinta"><h3>${esc(t)}</h3><p>La fecha que apuntaste ha pasado. Lo mantengo hasta que te lo confirme tu cirujano o tu fisio.</p><div class="fila"><button class="btn peq" data-accion="quitar-limite" data-k="${k}">Sí, confirmado</button><button class="btn peq borde" data-ir="operacion">Cambiar la fecha</button></div></div>`);
  const dia = p.situacion === 'operado' ? diasDesde() : null, ex = ultimaMov('ext');
  if (dia != null && ex && diasEntre(ex.fecha, h) <= 10) {
    const mejor = mejorMov('ext');
    if (dia >= 42 && ex.ext >= 3) a.push(`<div class="aviso-b ojo"><h3>Aún no estira del todo</h3><p>Han pasado ${Math.floor(dia / 7)} semanas y le faltan ${fmt(ex.ext)}°. Pide cita con tu cirujano: a estas alturas conviene mirarlo pronto.</p></div>`);
    else if (dia >= 21 && ex.ext > 5) a.push(`<div class="aviso-b ojo"><h3>Le cuesta estirar</h3><p>A las tres semanas le faltan ${fmt(ex.ext)}°. Díselo a tu fisio esta misma semana y haz más ratos de talón en alto.</p></div>`);
    else if (dia >= 7 && ex.ext - mejor >= 5) a.push(`<div class="aviso-b ojo"><h3>Estira menos que antes</h3><p>Llegó a faltarle ${fmt(Math.max(0, mejor))}° y ahora le faltan ${fmt(ex.ext)}°. Mídela otra vez y, si sale igual, avisa a tu fisio.</p></div>`);
  }
  if (p.situacion === 'operado' && p.operacion?.meniscoDuda) a.push('<div class="aviso-b tinta"><h3>¿Ya sabes qué hicieron con el menisco?</h3><p>Hasta que lo apuntes, lo protejo como si estuviera cosido. Lo pone el informe de alta.</p><button class="btn peq" data-ir="operacion">Apuntarlo</button></div>');
  if (p.ligamento !== 'lca') a.push(`<div class="aviso-b ojo"><h3>Ojo: cruzado posterior</h3><p>Este programa está hecho para el cruzado anterior. El posterior se rehabilita distinto (por ejemplo, sin cargar los isquiotibiales al principio). Usa los ejercicios que te mande tu fisio y añádelos a tu sesión.</p></div>`);
  if (FALTA_INSTALAR()) a.push('<div class="aviso-b linea"><p><b>Ponla en la pantalla de inicio.</b> Si no, el navegador puede borrar lo que apuntes.</p><button class="btn peq borde" data-ir="instalar">Cómo</button></div>');
  const ref = S.ultimaCopia || p.creado;
  if (!UI.servidor && ref && diasEntre(ref, h) >= 7) a.push(`<div class="aviso-b linea"><p><b>Guarda una copia.</b> ${S.ultimaCopia ? `La última es del ${fCorta(S.ultimaCopia)}` : 'Aún no has hecho ninguna'} y tus datos solo están en este móvil.</p><button class="btn peq borde" data-accion="exportar">Guardar</button></div>`);
  return a.join('');
}
const telLimpio = t => String(t || '').replace(/[^\d+]/g, '');
function botonesLlamar(solo112 = false) {
  const t = telLimpio(S.perfil?.operacion?.telefono);
  return `<div class="fila">${t && !solo112 ? `<a class="btn peq peligro" href="tel:${t}">Llamar a la unidad</a>` : ''}${solo112 ? '<a class="btn peq peligro" href="tel:112">Llamar al 112</a>' : ''}<button class="btn peq borde" data-ir="alarma">Señales de alarma</button></div>`;
}
/* Guía del postoperatorio: qué es normal y qué toca según el día (P.postop) */
function guiaDia() {
  const d = S.perfil.situacion === 'operado' ? diasDesde() : null; if (d == null || d < 0) return null;
  return (P.postop || []).find(x => d >= x.de && d <= x.a) || null;
}
/* Lo que se hace varias veces al día y no es una sesión: frío, pierna en alto, tobillo… Con casillas, sin exigir nada */
function cuidadosHoy() {
  const d = S.perfil.situacion === 'operado' ? diasDesde() : null; if (d == null || d < 0) return [];
  return (P.cuidados || []).filter(c => d >= c.de && d <= c.a);
}
function htmlCuidados() {
  const l = cuidadosHoy(), h = S.cuidados[hoyISO()] || []; if (!l.length) return '';
  return `<section>${seccion('Cuidados de hoy', `<span class="sub">${l.filter(c => h.includes(c.id)).length} de ${l.length}</span>`)}<div class="tareas">${l.map(c => `<button type="button" class="tarea peq${h.includes(c.id) ? ' hecha' : ''}" data-accion="cuidado" data-id="${esc(c.id)}" aria-pressed="${h.includes(c.id)}"><i class="marca">${h.includes(c.id) ? ico('check', 16) : ''}</i><span class="r-cuerpo"><b>${esc(c.texto)}</b><span class="sub">${esc(c.detalle)}</span></span></button>`).join('')}</div></section>`;
}
function htmlGuia(g) {
  return `<section class="guia">${seccion(esc(g.titulo))}
    <p>${esc(g.resumen || '')}</p>
    ${g.normal?.length ? `<h3>Es normal</h3>${vinetas(g.normal)}` : ''}
    ${g.haz?.length ? `<h3>Lo que más ayuda</h3>${vinetas(g.haz)}` : ''}
    ${g.llama?.length ? `<h3>Llama si</h3>${vinetas(g.llama)}` : ''}
    ${fuenteTxt(g.fuentes)}</section>`;
}
VISTAS.hoy = () => {
  const p = S.perfil, f = faseActual(), sig = siguienteFase(), ef = estadoFase(f), sem = semaforo();
  const tareas = tareasHoy(), prox = tareas.find(t => !t.hecho && !t.opcional), [t1, t2] = titularHoy(), g = guiaDia();
  const r = ruta(), nf = r.indexOf(f.id);
  const leer = ARTICULOS.filter(a => articuloVale(a) && !S.leidos[a.id]), art = leer.find(a => a.extra && (a.fases || []).includes(f.id)) || leer.find(a => (a.fases || []).includes(f.id)) || leer.find(a => a.etapa === etapaDe(f));
  const prep = p.situacion === 'pendiente' && P.preparacion ? P.preparacion.items : null, prepHechas = prep ? prep.filter(x => S.manuales['prep.' + x.id]).length : 0;
  const boton = t => `<button class="btn ancho grande" ${t.ir ? `data-ir="${t.ir}"` : `data-accion="${t.accion}"${t.datos || ''}`}>${esc(t.cta)}</button>`;
  return `<div class="pila hoy">
    <header class="cabeza hoy-cab"><p>Hola${p.nombre ? ', ' + esc(p.nombre) : ''}</p><h1><b>${esc(t1)}</b> <span>${esc(t2)}</span></h1></header>
    ${avisosHoy(sem)}
    ${tarjetaRodilla(f)}
    ${sem && !sem.alerta ? htmlSemaforo(sem) : ''}
    <section>${seccion(prox ? 'Hoy te toca' : 'Todo hecho por hoy', prox ? '' : '')}
      <div class="tareas">${tareas.map(t => `<button type="button" class="tarea${t.hecho ? ' hecha' : ''}${t === prox ? ' ahora' : ''}" ${t.ir ? `data-ir="${t.ir}"` : `data-accion="${t.accion}"${t.datos || ''}`}><i class="marca">${t.hecho ? ico('check', 16) : ''}</i><span class="r-cuerpo"><b>${ariaTarea(t)}${esc(t.titulo)}</b>${t.sub ? `<span class="sub">${esc(t.sub)}</span>` : ''}</span></button>`).join('')}</div>
      ${prox ? '' : '<p class="sub">Lo que queda del día: pierna en alto si se hincha, y dormir bien.</p>'}</section>
    ${semanaTira()}
    ${htmlCuidados()}
    ${g ? htmlGuia(g) : ''}
    <section>${seccion('Tu recorrido')}
      <div class="lista-r">
        <button type="button" class="renglon fase-r" data-ir="evaluar"><span class="r-cuerpo"><b>${esc(f.nombre)}</b><span class="sub">${nf >= 0 ? `Fase ${nf + 1} de ${r.length} · ` : ''}${ef.ok} de ${ef.total} ${sig ? 'criterios para pasar' : p.situacion === 'pendiente' ? 'objetivos antes de operar' : 'criterios para el alta'}</span><span class="tramos" aria-hidden="true">${ef.ev.map(x => `<i class="${x.r.estado === 'ok' ? 'si' : ''}"></i>`).join('')}</span></span><span class="r-sig">${ico('sig', 18)}</span></button>
        ${prep ? renglon({ ir: 'preparar', titulo: 'Preparar la operación', sub: `${prepHechas} de ${prep.length} cosas listas` }) : ''}
        ${p.situacion === 'pendiente' && !(p.fechaOperacion && p.fechaOperacion <= hoyISO()) ? renglon({ ir: 'operacion', titulo: 'Ya me han operado', sub: 'Cambia el plan al de después de la operación' }) : ''}
        ${art ? renglon({ ir: 'articulo-' + art.id, titulo: esc(art.titulo), sub: 'Para leer ahora' }) : ''}
        ${renglon({ ir: 'alarma', titulo: 'Señales de alarma', sub: 'Cuándo llamar o ir a urgencias', clase: 'rojo', antes: `<span class="r-ico">${ico('alarma', 20)}</span>` })}
      </div></section>
    ${prox ? `<div class="pie">${boton(prox)}</div>` : ''}
  </div>`;
};
VISTAS.preparar = () => {
  const items = P.preparacion?.items || [], grupos = [...new Set(items.map(x => x.grupo))];
  return `<div class="pila">${cabeza('Preparar la operación', esc(P.preparacion?.intro || ''))}
    ${grupos.map(g => `<section>${seccion(esc(g))}<div class="lista-r">${items.filter(x => x.grupo === g).map(x => { const si = !!S.manuales['prep.' + x.id]; return `<button type="button" class="tarea${si ? ' hecha' : ''}" data-accion="prep" data-id="${esc(x.id)}" aria-pressed="${si}"><i class="marca">${si ? ico('check', 16) : ''}</i><span class="r-cuerpo"><b>${esc(x.texto)}</b>${x.detalle ? `<span class="sub">${esc(x.detalle)}</span>` : ''}</span></button>`; }).join('')}</div></section>`).join('')}
    ${fuenteTxt(P.preparacion?.fuentes)}</div>`;
};

/* ---------- Sesión ---------- */
const mini = (e, clase = '') => `<span class="mini ${clase}">${DIBUJOS.quieto(e.mio ? 'libre' : e.id, e.enCasa)}</span>`;
const ultimoDolorEj = id => { for (let i = S.sesiones.length - 1; i >= 0 && i > S.sesiones.length - 12; i--) { const x = (S.sesiones[i].ejercicios || []).find(y => y.id === id && y.series > 0 || y.id === id && numOk(y.dolor)); if (x) return numOk(x.dolor) ? { n: x.dolor, fecha: S.sesiones[i].fecha } : null; } return null; };
function filaEjercicio(e) {
  const d = ultimoDolorEj(e.id);
  return `<button type="button" class="renglon ejer" data-ir="ejercicio-${esc(e.id)}">${mini(e)}<span class="r-cuerpo"><b>${esc(e.nombre)}</b><span class="sub">${esc(e.dosis || '')}${e.mio ? ' · de tu fisio' : ''}</span>${d && d.n > limiteDolor() ? `<span class="sub mal-t">Te dolió ${fmt(d.n)}/10 el ${fCorta(d.fecha)}</span>` : ''}</span><span class="r-sig">${ico('sig', 18)}</span></button>`;
}
/* Todo lo que limita la sesión, en un solo sitio plegado: cirujano, menisco, colateral, cartílago y la regla del dolor */
function tenEnCuenta() {
  const out = [], n = P.notas || {};
  if (menisco()) out.push(['Menisco tocado', n.meniscoRoto]);
  if (meniscoProtegido()) out.push(tiene('menisco_reparado') ? ['Menisco cosido', n.meniscoReparado] : ['Menisco sin confirmar', n.meniscoDuda]);
  if (tiene('menisco_quitado')) out.push(['Menisco recortado', n.meniscoQuitado]);
  if (tiene('colateral')) out.push(['Colateral', n.colateral]);
  if (tiene('cartilago')) out.push(['Cartílago', n.cartilago]);
  if (S.perfil.ligamento !== 'lca') out.push(['Cruzado posterior', 'programa pensado para el cruzado anterior: confirma cada ejercicio con tu fisio.']);
  out.push(['Regla del dolor', limiteDolor() < 5 ? P.reglaDolor?.cortaMenisco : P.reglaDolor?.corta]);
  if (S.perfil.situacion === 'operado' && (diasDesde() ?? 99) < 15) out.push(['Después de cada sesión', P.reglaDolor?.primeras]);
  return out.filter(x => x[1]);
}
VISTAS.sesion = () => {
  const f = faseActual(), tipo = UI.segSesion;
  const seg = `<div class="conmutador" role="group" aria-label="Tipo de sesión">${[['rehab', 'Rodilla'], ['fuerza', 'Resto del cuerpo']].map(([v, t]) => `<button type="button" data-accion="seg-sesion" data-v="${v}" class="${tipo === v ? 'activo' : ''}" aria-pressed="${tipo === v}">${t}</button>`).join('')}</div>`;
  const historial = S.sesiones.length ? `<div class="lista-r">${renglon({ ir: 'historial', titulo: 'Sesiones hechas', sub: `${S.sesiones.length} en total. Ver, corregir o borrar` })}</div>` : '';
  if (tipo === 'fuerza') {
    const g = P.fuerzaGeneral, extras = (P.sesionesExtra || []).map(x => ({ ...x, ejercicios: x.ejercicios.filter(e => !motivoFuera(e)) })).filter(x => x.ejercicios.length > 1), ej = g.ejercicios.filter(e => !motivoFuera(e));
    return `<div class="pila">${cabeza('Sesión')}${seg}
      <p class="sub">${esc(g.nota || '')} Esta semana: ${sesionesSemana('fuerza')} de ${objetivo(g).n}.</p>
      <div class="lista-r">${ej.map(filaEjercicio).join('')}</div>
      ${extras.length ? `<section>${seccion('Sesiones cortas')}<p class="sub">${esc(P.notaExtra || '')}</p><div class="lista-r">${extras.map(x => { const medias = !!enCursoDe('fuerza', x.id); return renglon({ accion: 'empezar-sesion', datos: ` data-tipo="fuerza" data-extra="${esc(x.id)}"`, antes: mini(x.ejercicios[0]), titulo: esc(x.nombre), sub: `${medias ? 'A medias, toca para seguir' : `${Math.min(x.min, minutosDe(x.ejercicios))} min`} · ${x.ejercicios.length} ejercicios` }); }).join('')}</div></section>` : ''}
      ${historial}
      <div class="pie">${semaforo()?.alerta ? '<button class="btn ancho grande peligro" data-ir="alarma">Hoy no: mira qué hacer</button>' : `<button class="btn ancho grande" data-accion="empezar-sesion" data-tipo="fuerza">${enCursoDe('fuerza') ? 'Seguir la sesión' : `Empezar <span>${ej.length} ejercicios · ${minutosDe(ej)} min</span>`}</button>`}</div>
    </div>`;
  }
  const sem = semaforo(), suave = sem?.nivel === 'rojo', enCurso = enCursoDe('rehab'), diaCero = S.perfil.situacion === 'operado' && diasDesde() === 0;
  const base = { tipo: 'rehab', faseId: f.id, conCal: true, suave: enCurso ? enCurso.suave : suave };
  const lista = listaSesion(enCurso || base), cal = lista.filter(e => e.cal), ej = lista.filter(e => !e.cal);
  const quitados = [...(f.calentamiento || []), ...(f.ejercicios || [])].filter(e => S.ocultos[e.id]);
  const fuera = fueraDeFase(f), lim = frasesLimites(), obj = objetivo(f);
  const hechas = obj.periodo === 'hoy' ? sesionesHoy() : sesionesSemana();
  return `<div class="pila">${cabeza('Sesión', `${esc(f.nombre)} · ${hechas} de ${obj.n} ${obj.periodo === 'hoy' ? 'hoy' : 'esta semana'}`)}${seg}
    ${sem ? htmlSemaforo(sem, true) : ''}
    ${lim.length ? `<div class="limites"><b>Tu cirujano:</b> ${esc(lim.join('. '))}. <button class="enlace" data-ir="operacion">Cambiar</button></div>` : ''}
    <details class="ojo-d"><summary><span class="fijo">Ten en cuenta</span> <span class="sub">${esc(tenEnCuenta().map(x => x[0].toLowerCase()).join(', '))}</span></summary>${tenEnCuenta().map(([t, x]) => `<p><b>${esc(t)}:</b> ${esc(x)}</p>`).join('')}${f.evitar?.length ? `<p><b>En esta fase, evita:</b></p>${vinetas(f.evitar)}` : ''}<p class="sub">${esc(P.notaDosis || '')} ${esc(P.notaTecnica || '')}</p>${fuenteTxt(f.fuentes)}</details>
    ${f.casaGimnasio ? conmutadorLugar(f) : ''}
    ${cal.length ? `<section>${seccion('Calentamiento')}<div class="lista-r">${cal.map(filaEjercicio).join('')}</div></section>` : ''}
    <section>${cal.length ? seccion('Ejercicios') : ''}<div class="lista-r">${ej.map(filaEjercicio).join('') || '<p class="vacio">No hay ejercicios en esta fase. Añade los de tu fisio.</p>'}</div></section>
    ${fuera.length ? `<div class="sub fuera"><p><b>Fuera por ahora</b></p>${fuera.map(([m, l]) => `<p>${esc(m.charAt(0).toUpperCase() + m.slice(1))}: ${esc(listaTxt(l))}.</p>`).join('')}</div>` : ''}
    <div class="lista-r">
      ${renglon({ accion: 'nuevo-ejercicio', titulo: 'Añadir un ejercicio de tu fisio', antes: `<span class="r-ico">${ico('mas', 20)}</span>`, dcha: '' })}
      ${quitados.length ? quitados.map(e => `<div class="renglon"><span class="r-cuerpo"><b class="tenue">${esc(e.nombre)}</b><span class="sub">Quitado de tu sesión</span></span><button class="btn peq borde" data-accion="mostrar-ej" data-id="${e.id}">Volver a poner</button></div>`).join('') : ''}
      ${S.sesiones.length ? renglon({ ir: 'historial', titulo: 'Sesiones hechas', sub: `${S.sesiones.length} en total. Ver, corregir o borrar` }) : ''}
    </div>
    ${diaCero ? '<div class="aviso-b tinta"><h3>Hoy, solo descansar</h3><p>Mueve el tobillo a menudo y ten la pierna en alto. Las sesiones empiezan mañana.</p></div>' : ''}<div class="pie"${diaCero && !sem?.alerta ? ' hidden' : ''}>${sem?.alerta ? `<button class="btn ancho grande peligro" data-ir="alarma">Hoy no: mira qué hacer</button>` : `<button class="btn ancho grande" data-accion="empezar-sesion" data-tipo="rehab">${enCurso ? `Seguir <span>ejercicio ${Math.min(enCurso.idx + 1, lista.length)} de ${lista.length}</span>` : `${suave ? 'Movilidad y frío' : 'Empezar'} <span>${lista.length} ejercicios · ${minutosDe(lista)} min</span>`}</button>${enCurso || suave ? '' : `<button class="enlace" data-accion="empezar-sesion" data-tipo="rehab" data-corta="1">Versión corta, una serie de cada · ${minutosDe(listaSesion({ ...base, corta: true }))} min</button>`}`}</div>
  </div>`;
};
const conmutadorLugar = f => `<div class="conmutador" role="group" aria-label="Dónde entrenas">${[['casa', 'En casa'], ['gimnasio', 'En el gimnasio']].map(([v, t]) => `<button type="button" data-accion="lugar" data-v="${v}" class="${lugarDe(f) === v ? 'activo' : ''}" aria-pressed="${lugarDe(f) === v}">${t}</button>`).join('')}</div>`;
/* La búsqueda ya hecha en YouTube: en español, y otra en inglés, donde hay más vídeos de postoperatorio */
const consultaVideo = (e, en) => en ? (e.enCasa ? null : e.video) : (!e.enCasa && P.videoEs?.[e.id]) || `${e.nombre.replace(/ *\(.*?\)/g, '')} ejercicio`;
const urlVideo = (e, en) => `https://www.youtube.com/results?search_query=${encodeURIComponent(consultaVideo(e, en))}`;
const botonVideo = (e, clase = 'btn borde ancho') => e.mio ? '' : `<a class="${clase}" href="${urlVideo(e)}" target="_blank" rel="noopener">${ico('play', 18)}<span>Ver vídeos en YouTube</span></a>`;

/* Ficha de un ejercicio: el dibujo en movimiento, cómo se hace, los vídeos y lo que llevas hecho */
VISTAS.ejercicio = id => {
  const e0 = ejercicio(id); if (!e0) return '<p class="vacio">No encontrado</p>';
  const f = faseActual(), mio = String(id).startsWith('mio-'), e = mio ? { ...e0, mio: true } : enLugar(e0, f);
  const deFase = [...(f.calentamiento || []), ...(f.ejercicios || [])].some(x => x.id === id);
  const hist = historialEj(e, 8), mejor = mejorPeso(e), notas = notasEjercicio(e);
  return `<div class="pila ficha">
    <div class="escenario">${DIBUJOS.vivo(mio ? 'libre' : id, e.enCasa)}</div>
    <header class="cabeza"><h1>${esc(e.nombre)}</h1><p class="dosis">${esc(e.dosis || '')}${e.rpe ? ` · esfuerzo ${esc(e.rpe)} de 10` : ''}</p></header>
    ${e.desc ? `<p>${esc(e.desc)}</p>` : ''}
    <div class="videos">${botonVideo(e)}${!e.mio && consultaVideo(e, true) ? `<a class="enlace" href="${urlVideo(e, true)}" target="_blank" rel="noopener">Buscar en inglés, hay más</a>` : ''}</div>
    ${notas.map(n => `<div class="aviso-b ojo"><p>${esc(n)}</p></div>`).join('')}
    ${(e.tecnica || []).length ? `<section>${seccion('Técnica')}<ul class="tecnica">${e.tecnica.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    ${e.enCasa ? `<p class="sub">En el gimnasio: ${esc(e.nombreGimnasio)}.</p>` : ''}
    ${hist.length ? `<section>${seccion('Lo que llevas')}${mejor ? `<p><b>${fmtKg(mejor.kg)}</b> <span class="sub">es lo máximo, el ${fCorta(mejor.fecha)}</span></p>` : ''}<div class="lista-r">${hist.map(h => `<div class="renglon"><span class="r-cuerpo"><b>${fCorta(h.fecha)}</b><span class="sub">${esc([resumenRegistro(h.registro), h.nota ? `«${h.nota}»` : ''].filter(Boolean).join(' · '))}</span></span></div>`).join('')}</div></section>` : ''}
    <p class="sub">El dibujo es un esquema del gesto. Para ver el movimiento real están los vídeos, y la referencia buena es tu fisio.</p>
    ${mio ? `<button class="btn peq borde mal-t" data-accion="borrar-mio" data-id="${esc(id)}">Borrar este ejercicio</button>` : deFase ? (S.ocultos[id] ? `<button class="btn peq borde" data-accion="mostrar-ej" data-id="${esc(id)}">Volver a ponerlo en mi sesión</button>` : `<button class="btn peq borde" data-accion="ocultar-ej" data-id="${esc(id)}">No me lo han mandado</button>`) : ''}
  </div>`;
};

/* ---------- Sesión guiada ----------
   Pensada para tener el móvil apoyado a un metro: un número enorme, voz y un solo botón grande siempre en el mismo sitio.
   UI.g guarda la cuenta en marcha: una lista de pasos con sus segundos y la hora a la que empezó. Todo se calcula con el
   reloj, así que si el móvil se bloquea o se cambia de app, al volver la cuenta sigue donde toca. */
const ejActual = () => { const sa = S.sesionActual, l = sa ? listaSesion(sa) : []; return { sa, l, e: l[sa?.idx] }; };
function pasosSerie(e) {
  const f = formaDe(e), out = [{ t: 'prepara', s: 5 }];
  if (f.tipo === 'aguanta') for (let k = 1; k <= f.reps; k++) { out.push({ t: 'aguanta', s: f.seg, k, n: f.reps, lados: f.lados }); if (k < f.reps) out.push(f.lados > 1 ? { t: 'cambia', s: 6 } : { t: 'suelta', s: SUELTA, k, n: f.reps }); }
  else for (let k = 1; k <= f.reps; k++) { out.push({ t: 'rep', s: f.ritmo, k: f.porLado && k > f.porLado ? k - f.porLado : k, n: f.porLado || f.reps }); if (f.porLado && k === f.porLado) out.push({ t: 'cambia', s: 6 }); }
  return out;
}
const relojTxt = s => s >= 60 ? `${Math.floor(s / 60)}:${z2(s % 60)}` : String(s);
/* Sugerencia de carga: solo si las dos últimas veces salieron todas las repeticiones, sin pasarse de esfuerzo ni de dolor */
function sugerenciaCarga(e) {
  if (!conPeso(e)) return null;
  const h = historialEj(e, 2), ult = h[0]; if (!ult?.registro.length) return null;
  const kg = Math.max(...ult.registro.map(r => r.kg || 0)), plan = planDe(e), tope = parseFloat(String(e.rpe || '').split('-').pop()) || 7;
  const bien = x => x && x.registro.length >= (e.series || 1) && x.registro.every(r => (r.kg || 0) >= kg && (plan == null || (r.reps || 0) >= plan) && (r.rpe == null || r.rpe <= tope));
  const sinDolor = !S.sesiones.slice(-6).some(s => (s.ejercicios || []).some(x => x.id === e.id && x.dolor > limiteDolor()));
  const sem = semaforo(), ok = kg > 0 && h.length > 1 && bien(h[0]) && bien(h[1]) && sinDolor && sem?.nivel === 'verde' && !e.cal;
  return { kg, ult, subir: ok ? Math.max(0.5, Math.round(kg * 0.05 * 2) / 2) : 0 };
}
VISTAS.guiada = () => {
  const { sa, l: lista } = ejActual();
  if (!sa || !lista.length) { setTimeout(() => ir('sesion', 'atras'), 0); return ''; }
  if (sa.idx >= lista.length) sa.idx = lista.length - 1;   /* la lista ha encogido (ejercicio quitado o borrado) */
  const e = lista[sa.idx], notas = notasEjercicio(e), rg = registroDe(sa, e), sug = sugerenciaCarga(e);
  return `<div class="guiada">
    <div class="tramos g-tramos" role="img" aria-label="Ejercicio ${sa.idx + 1} de ${lista.length}">${lista.map((x, i) => `<i class="${i === sa.idx ? 'ahora' : (sa.hechas[x.id] || 0) >= (x.series || 1) ? 'si' : sa.saltados?.[x.id] || (sa.hechas[x.id] || 0) > 0 ? 'medio' : ''}"></i>`).join('')}</div>
    <div class="escenario g-escena">${DIBUJOS.vivo(e.mio ? 'libre' : e.id, e.enCasa)}</div>
    <div class="g-nombre"><h1>${esc(e.nombre)}</h1><p class="dosis">${esc(e.dosis || '')}</p>${e.enVezDe ? `<p class="sub">En vez de: ${esc(e.enVezDe.toLowerCase())}</p>` : ''}</div>
    <div id="g-zona" aria-live="off"></div>
    ${sug ? `<p class="g-carga">${sug.subir ? `<b>Puedes probar con ${fmtKg(sug.kg + sug.subir)}.</b> Las dos últimas veces hiciste todo con ${fmtKg(sug.kg)} sin pasarte.` : `La última vez: ${esc(resumenRegistro(sug.ult.registro))}`}</p>` : ''}
    ${Object.keys(rg.s || {}).length ? `<div class="apuntes">${Object.keys(rg.s).map(Number).sort((a, b) => a - b).map(n => `<button class="apunte" data-accion="anotar-serie" data-n="${n}" aria-label="Cambiar lo apuntado en la serie ${n}"><b>${n}</b>${esc(txtCarga(rg.s[n]))}</button>`).join('')}</div>` : ''}
    ${rg.nota ? `<p class="sub">Nota: ${esc(rg.nota)}</p>` : ''}
    ${botonVideo(e, 'btn borde peq g-video')}
    <div class="g-como">${e.desc ? `<p>${esc(e.desc)}</p>` : ''}${(e.tecnica || []).length ? `<ul class="tecnica">${e.tecnica.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${notas.map(n => `<div class="aviso-b ojo"><p>${esc(n)}</p></div>`).join('')}</div>
    <div class="pie g-pie" id="g-pie"></div>
  </div>`;
};
/* Solo se repinta la zona de la cuenta y el pie: el dibujo sigue moviéndose sin saltos */
function pintarGuiada() {
  const { sa, l, e } = ejActual(), zona = $('#g-zona'), pie = $('#g-pie'); if (!e || !zona) return;
  const series = e.series || 1, hechas = Math.min(series, sa.hechas[e.id] || 0), f = formaDe(e), g = UI.g, ultimo = sa.idx >= l.length - 1, listo = hechas >= series || sa.saltados?.[e.id];
  const puntos = `<div class="puntos" role="group" aria-label="Series hechas: ${hechas} de ${series}">${Array.from({ length: series }, (_, i) => `<button type="button" data-accion="serie" data-n="${i + 1}" class="${i < hechas ? 'si' : ''}" aria-pressed="${i < hechas}" aria-label="Serie ${i + 1}">${i < hechas ? ico('check', 16) : i + 1}</button>`).join('')}</div>`;
  let z = '', principal = '';
  if (g?.modo === 'cuenta') {
    z = `<p class="g-que" id="g-que"></p><div class="g-num" id="g-num" role="timer"></div>`;
    principal = `<button class="btn ancho grande" data-accion="g-pausa">${g.pausa ? 'Seguir' : 'Pausa'}</button>`;
  } else if (g?.modo === 'descanso') {
    z = `<p class="g-que">Descansa. Luego, serie ${Math.min(series, hechas + 1)} de ${series}</p><div class="g-num" id="g-num" role="timer"></div>`;
    principal = `<button class="btn ancho grande" data-accion="g-ya">Seguir ya</button>`;
  } else if (listo) {
    z = `<p class="g-que">${sa.saltados?.[e.id] && hechas < series ? 'Saltado por hoy' : 'Ejercicio hecho'}</p>${series <= 6 ? puntos : ''}`;
    principal = ultimo ? '<button class="btn ancho grande" data-accion="terminar-sesion">Terminar la sesión</button>' : `<button class="btn ancho grande" data-accion="ej-sig">Siguiente <span>${esc(l[sa.idx + 1].nombre)}</span></button>`;
  } else {
    z = `<p class="g-que">Serie ${hechas + 1} de ${series}</p>${series <= 6 ? puntos : ''}`;
    principal = f.tipo === 'libre'
      ? `<button class="btn ancho grande" data-accion="g-hecha">Serie hecha</button>`
      : `<button class="btn ancho grande" data-accion="g-contar">Empezar <span>${f.tipo === 'aguanta' ? (f.seg >= 60 ? `${fmt(f.seg / 60)} min` : `${f.reps > 1 && f.lados < 2 ? `${f.reps} × ` : ''}${f.seg} s${f.lados > 1 ? ' por lado' : ''}`) : `cuento ${f.porLado || f.reps}${f.porLado ? ' por lado' : ''}`}</span></button>`;
  }
  zona.innerHTML = z; zona.removeAttribute('data-paso');
  const sec = (a, i, t, extra = '') => `<button type="button" class="g-sec" data-accion="${a}"${extra}>${ico(i, 20)}<span>${t}</span></button>`;
  /* A un lado, lo de este ejercicio; al otro, seguir. «Ya hecha» es para quien prefiere contar por su cuenta */
  const propia = g?.modo === 'descanso' && f.tipo !== 'libre' ? sec('g-mas', 'mas', '30 s más') : f.tipo !== 'libre' && !listo && !g ? sec('g-hecha', 'check', 'Ya hecha') : sec('anotar-serie', 'lapiz', 'Apuntar', ` data-n="${cantidadDe(e) ? Math.max(1, hechas || 1) : 0}"`);
  pie.innerHTML = `${principal}<div class="g-secs">${sec('ej-ant', 'ant', 'Anterior', sa.idx === 0 ? ' disabled' : '')}${sec('me-duele', 'dolor', 'Me duele')}${propia}${ultimo ? sec('terminar-sesion', 'saltar', 'Terminar') : sec('ej-saltar', 'saltar', 'Saltar')}</div>`;
  tictac(true);
}

VISTAS.evaluar = () => {
  const f = faseActual(), sig = siguienteFase(), ef = estadoFase(f), todo = ef.ok === ef.total, pend = S.perfil.situacion === 'pendiente';
  const orden = { no: 0, falta: 1, manual: 2, ok: 3 }, ev = [...ef.ev].sort((a, b) => (orden[a.r.estado] ?? 2) - (orden[b.r.estado] ?? 2));
  const dp = pasosPrueba(false), r = ruta(), i = r.indexOf(f.id);
  const linea = ({ c, r: x }) => {
    const si = x.estado === 'ok', manual = x.manual || c.medida === 'manual';
    const cuerpo = `<i class="marca">${si ? ico('check', 16) : ''}</i><span class="r-cuerpo"><b>${esc(c.texto)}</b><span class="sub">${esc(x.detalle)}</span></span>`;
    if (manual) return `<button type="button" class="tarea${si ? ' hecha' : ''}" data-accion="manual" data-id="${c.id}" aria-pressed="${si}">${cuerpo}</button>`;
    if (x.ir) return `<button type="button" class="tarea" ${x.ir === 'checkin' ? 'data-accion="abrir-checkin"' : `data-ir="${x.ir}"`}>${cuerpo}<span class="r-sig">${ico('sig', 18)}</span></button>`;
    return `<div class="tarea quieta${si ? ' hecha' : ''}">${cuerpo}</div>`;
  };
  return `<div class="pila">
    ${cabeza(sig ? '¿Puedo avanzar?' : pend ? 'Antes de operar' : 'Para el alta', sig ? `Ahora: ${esc(f.nombre)}. Después: ${esc(sig.nombre)}. Se avanza cuando la rodilla cumple, no por el calendario.` : pend ? 'Lo que conviene tener antes de entrar al quirófano.' : 'Es la última fase. El alta para volver a competir la da tu equipo médico.')}
    <section class="cifras"><div><b class="gordo">${ef.ok}<small> de ${ef.total}</small></b><span>cumplidos</span></div></section>
    <div class="tramos" aria-hidden="true">${ef.ev.map(x => `<i class="${x.r.estado === 'ok' ? 'si' : ''}"></i>`).join('')}</div>
    ${todo && sig ? `<div class="aviso-b bien"><h3>Cumples todo para pasar a ${esc(sig.nombre)}</h3><p>Coméntalo con tu fisio en la próxima cita. Si te da el visto bueno, avanza.</p></div>` : ''}
    ${f.nota ? `<p class="sub">${esc(f.nota)}</p>` : ''}
    <div class="tareas">${ev.map(linea).join('')}${ef.pausa.map(({ c, r: x }) => `<div class="tarea quieta pausa"><i class="marca">${ico('pausa', 14)}</i><span class="r-cuerpo"><b>${esc(c.texto)}</b><span class="sub">${esc(x.detalle)}</span></span></div>`).join('')}</div>
    ${fuenteTxt([...new Set(ef.ev.flatMap(x => [].concat(x.c.fuente || [])))])}
    ${sig ? `<section>${seccion(`Lo que viene: ${esc(sig.nombre)}`)}${vinetas(sig.objetivos || [])}</section>` : ''}
    <div class="lista-r">
      ${pasosPrueba(true).length && !dp.length ? renglon({ accion: 'hacer-pruebas', datos: ' data-todas="1"', titulo: 'Repetir todas las pruebas' }) : ''}
      ${sig && !todo ? renglon({ accion: 'avanzar', datos: ' data-forzar="1"', titulo: 'Mi fisio me ha dicho que pase', sub: 'Avanzar sin cumplirlo todo' }) : ''}
      ${i > 0 ? renglon({ accion: 'retroceder', titulo: 'Volver a la fase anterior', sub: esc(P.fases[r[i - 1]].nombre) }) : ''}
      ${pend ? renglon({ ir: 'operacion', titulo: 'Ya me han operado', sub: 'Cambia el plan al de después de la operación' }) : ''}
    </div>
    ${todo && sig ? `<div class="pie"><button class="btn ancho grande" data-accion="avanzar">Pasar de fase <span>${esc(sig.nombre)}</span></button></div>` : dp.length ? `<div class="pie"><button class="btn ancho grande" data-accion="hacer-pruebas">Hacer las pruebas <span>${dp.length} por medir</span></button></div>` : ''}
  </div>`;
};

/* ---------- Día de pruebas ----------
   Desde «¿Puedo avanzar?»: recorre una a una las medidas de la fase que faltan, que aún no se cumplen o cuya última medida
   tiene más de 14 días (no las que ya se han hecho hoy). Cada paso abre la hoja de siempre (movilidad, derrame, perímetros
   o pruebas) y guarda en los registros de siempre; los criterios a mano que son una prueba física se marcan en el mismo paso. */
const VIGENCIA_PRUEBA = 14;
const PASOS_PRUEBA = {
  movilidad: { titulo: 'Extensión y flexión', corto: 'movilidad', texto: 'Boca arriba y sin hacer fuerza. Apunta los grados que le faltan para estar recta y cuánto dobla.', material: 'Goniómetro o el móvil', como: 'movilidad' },
  derrame: { titulo: 'Derrame: prueba del barrido', corto: 'derrame', texto: 'Pierna estirada y relajada. Sube el líquido por la cara interna de la rodilla y mira si vuelve al barrer por la externa.', material: 'Nada', como: 'derrame' },
  perimetros: { titulo: 'Perímetros de rodilla y muslo', corto: 'perímetros', texto: 'Pierna estirada y relajada. Mide las dos piernas en los mismos puntos.', material: 'Cinta métrica', como: 'perimetro' },
  slr: { corto: 'pierna recta', texto: 'Boca arriba, aprieta el muslo y levanta la pierna estirada. Mira si la rodilla se dobla al subir.', material: 'Nada' },
  puente: { corto: 'puente a una pierna', texto: 'Con el talón sobre un banco o un cajón. Repeticiones hasta que no puedas con buena técnica, con cada pierna.', material: 'Banco o cajón' },
  gemelo: { corto: 'gemelo a una pierna', texto: 'En el borde de un escalón, una repetición cada 2 s hasta que no puedas, con cada pierna.', material: 'Escalón y cronómetro' },
  plancha: { corto: 'plancha lateral', texto: 'Sobre el lado de cada pierna, con el cuerpo recto. Para el cronómetro cuando caiga la cadera.', material: 'Cronómetro' },
  silla: { corto: 'silla a una pierna', texto: 'Con los brazos cruzados, levántate de una silla con una sola pierna. Repeticiones hasta que no puedas, con cada pierna.', material: 'Una silla' },
  eq_abiertos: { corto: 'equilibrio con ojos abiertos', texto: 'De pie a una pierna con los brazos cruzados. Para al descruzarlos, apoyar el otro pie o mover el de apoyo (máximo 45 s).', material: 'Cronómetro' },
  eq_cerrados: { corto: 'equilibrio con ojos cerrados', texto: 'Igual, con los ojos cerrados y algo cerca para agarrarte.', material: 'Cronómetro' },
  cuad: { corto: 'fuerza del cuádriceps', texto: 'Mejor con dinamómetro y tu fisio. Si no, el peso máximo que mueves con buena técnica en la máquina de extensión, cada pierna por separado.', material: 'Dinamómetro o máquina de extensión' },
  isquios: { corto: 'fuerza de isquiotibiales', texto: 'Como el cuádriceps: con dinamómetro o en la máquina de curl, cada pierna por separado.', material: 'Dinamómetro o máquina de curl' },
  salto_simple: { corto: 'salto simple', texto: 'Salta lo más lejos que puedas a una pierna y cae sobre la misma, quieto. Empieza por la sana; 2-3 intentos con cada una.', material: 'Cinta métrica' },
  salto_triple: { corto: 'triple salto', texto: 'Tres saltos seguidos con la misma pierna; apunta la distancia total.', material: 'Cinta métrica' },
  salto_cruzado: { corto: 'triple salto cruzado', texto: 'Tres saltos cruzando una línea de 15 cm a cada salto; apunta la distancia total.', material: 'Cinta métrica y una línea en el suelo' },
  salto_6m: { corto: '6 m a la pata coja', texto: 'Recorre 6 m a la pata coja lo más rápido que puedas. Aquí menos segundos es mejor.', material: 'Cronómetro y 6 m marcados' },
  acl_rsi: { corto: 'cuestionario ACL-RSI', texto: 'Pide el cuestionario a tu fisio y apunta la puntuación.', material: 'El cuestionario' },
  /* Criterios que se marcan a mano pero son una prueba física */
  'm:escaleras': { titulo: 'Escaleras', corto: 'escaleras', texto: 'Sube y baja un tramo alternando los pies, con la mano en la barandilla.', material: 'Una escalera con barandilla' },
  'm:sentadilla': { titulo: 'Sentadilla a una pierna', corto: 'sentadilla a una pierna', texto: 'Desde un cajón de 20 cm, 5 repeticiones. Grábate de frente o que alguien te mire.', material: 'Cajón o escalón de 20 cm' },
  'm:pogos': { titulo: 'Rebotes a una pierna', corto: 'rebotes', texto: 'Saltitos cortos y rápidos a una pierna, en el sitio.', material: 'Nada' },
  'm:saltar': { titulo: 'Saltos con las dos piernas y con una', corto: 'saltos suaves', texto: 'Unos saltos suaves en el sitio con las dos piernas y luego con una. Mira también cómo está la rodilla al día siguiente.', material: 'Nada' },
  'm:ocho': { titulo: 'Carrera en ocho', corto: 'carrera en ocho', texto: 'Corre en ocho alrededor de dos conos al 75 % y cambia de dirección.', material: 'Dos conos' },
};
const ORDEN_PASOS = ['movilidad', 'derrame', 'perimetros', 'slr', ...RESISTENCIA, 'eq_abiertos', 'eq_cerrados', 'cuad', 'isquios', 'm:escaleras', 'm:sentadilla', 'm:pogos', 'm:saltar', 'm:ocho', ...SALTOS, 'acl_rsi'];
const PASOS_DE = { ext_max: ['movilidad'], flex_min: ['movilidad'], flex_pct: ['movilidad'], derrame_max: ['derrame'], derrame_estable: ['derrame'], slr_sin_lag: ['slr'], resistencia: RESISTENCIA, equilibrio: ['eq_abiertos', 'eq_cerrados'], lsi_cuad: ['cuad'], lsi_isquios: ['isquios'], lsi_saltos: SALTOS, aclrsi_min: ['acl_rsi'] };
const PASOS_FUERTES = [...RESISTENCIA, 'cuad', 'isquios', 'm:sentadilla', 'm:pogos', 'm:saltar', 'm:ocho', ...SALTOS];
function infoPaso(id) {
  const d = PASOS_PRUEBA[id] || {}, nombre = PRUEBAS[id]?.nombre || id;
  return { titulo: d.titulo || nombre, corto: d.corto || nombre.toLowerCase(), texto: d.texto || '', material: d.material || '', como: d.como || PRUEBAS[id]?.medir || null };
}
function fechaPaso(id) {
  if (id.startsWith('m:')) return null;
  if (id === 'movilidad') return ultimo(deAhora(S.movilidad))?.fecha || null;
  if (id === 'derrame') return ultimoDerrame()?.fecha || null;
  if (id === 'perimetros') return ultimo(deAhora(S.perimetros))?.fecha || null;
  return ultimaPrueba(id)?.fecha || null;
}
function faltanLineaBase(todas) {
  const t = [];
  if (todas || !S.perfil?.flexSana || !S.movilidad.length) t.push('movilidad');
  if (todas || !S.derrame.length) t.push('derrame');
  if (todas || !S.perimetros.length) t.push('perimetros');
  if (todas || !ultimaPrueba('cuad')) t.push('cuad');
  for (const x of [...RESISTENCIA, 'eq_abiertos', 'eq_cerrados']) if (todas || !ultimaPrueba(x)) t.push(x);
  return t;
}
const PRIORIDAD_MOTIVO = { falta: 4, no: 3, vieja: 2, repetir: 1, marcar: 1 };
function pasosPrueba(todas = false, f = faseActual()) {
  const motivo = {}, crit = {}, h = hoyISO();
  const poner = (id, m, c) => { if (!motivo[id] || PRIORIDAD_MOTIVO[m] > PRIORIDAD_MOTIVO[motivo[id]]) motivo[id] = m; if (c && !crit[id]) crit[id] = c; };
  for (const c of criteriosDe(f)) {
    if (enPausa(c) && c.medida !== 'flex_min' && c.medida !== 'flex_pct') continue;
    const r = evaluar(c, f.id);
    if (r.manual) { if (PASOS_PRUEBA['m:' + c.id] && (todas || r.estado !== 'ok')) poner('m:' + c.id, 'marcar', c); continue; }
    const ids = c.medida === 'linea_base' ? (r.estado === 'ok' && !todas ? [] : faltanLineaBase(todas)) : c.medida === 'lsi_tipo' ? [c.tipo] : (PASOS_DE[c.medida] || []);
    for (const id of ids) {
      const fch = fechaPaso(id);
      if (!fch) poner(id, 'falta');
      else if (todas) poner(id, 'repetir');
      else if (fch >= h) continue;   /* ya hecha hoy */
      else if (r.estado !== 'ok') poner(id, 'no');
      else if (diasEntre(fch, h) >= VIGENCIA_PRUEBA) poner(id, 'vieja');
    }
  }
  return ORDEN_PASOS.filter(id => motivo[id]).map(id => ({ id, motivo: motivo[id], criterio: crit[id] || null }));
}
function chipMotivo(p) {
  if (apuntadoHoy(p.id) || (p.criterio && S.manuales[claveManual(faseActual().id, p.criterio.id)] === hoyISO())) return '<span class="chip ok" style="flex:0 0 auto">Hecha hoy</span>';
  const fch = fechaPaso(p.id);
  const [cls, t] = { falta: ['falta', 'Falta medirla'], no: ['falta', 'Toca repetirla'], vieja: ['', fch ? `La última, el ${fCorta(fch)}` : 'Toca repetirla'], repetir: ['acento', 'Repetir'], marcar: ['', 'Se marca a mano'] }[p.motivo] || ['', ''];
  return t ? `<span class="chip${cls ? ' ' + cls : ''}" style="flex:0 0 auto">${esc(t)}</span>` : '';
}
function valorPrueba(p) {
  const d = PRUEBAS[p.tipo] || {};
  if (d.tipo === 'sino') return p.valor === 'si' ? 'Sin caída' : 'Cae la rodilla';
  if (d.tipo === 'valor') return `${fmt(p.valor)} ${d.unidad || ''}`.trim();
  const l = lsiDe(p), u = d.unidad || '';
  return `Operada ${fmt(p.op, 1)} ${u} · sana ${p.sana ? `${fmt(p.sana, 1)} ${u}` : '—'}${l != null ? ` · ${fmt(l)} %` : ''}`;
}
/* Lo que se ha apuntado hoy en ese paso (o null) */
function apuntadoHoy(id) {
  const h = hoyISO();
  if (id.startsWith('m:')) return null;
  if (id === 'movilidad') { const u = ultimo(S.movilidad.filter(x => x.fecha === h)); return u ? `Extensión ${fmtExt(u.ext)} · flexión ${u.flex != null ? fmt(u.flex) + '°' : '—'}` : null; }
  if (id === 'derrame') { const u = ultimo(S.derrame.filter(x => x.fecha === h)); return u ? GRADO_TXT[u.grado] || u.grado : null; }
  if (id === 'perimetros') { const u = ultimo(S.perimetros.filter(x => x.fecha === h)); return u ? `Guardados${u.rodilla?.op ? ` · rodilla ${fmt(u.rodilla.op, 1)} / ${fmt(u.rodilla.sana, 1)} cm` : ''}` : null; }
  const u = ultimo(S.pruebas.filter(x => x.tipo === id && x.fecha === h));
  return u ? valorPrueba(u) : null;
}
function abrirPaso(id) {
  if (id === 'movilidad') hojaMovilidad();
  else if (id === 'derrame') hojaDerrame();
  else if (id === 'perimetros') hojaPerimetro();
  else if (PRUEBAS[id]) hojaPrueba(id);
}
VISTAS.pruebas = () => {
  if (!UI.pruebas) UI.pruebas = { pasos: pasosPrueba(false), i: 0 };
  const dp = UI.pruebas, total = dp.pasos.length, f = faseActual();
  if (!total) return `<div class="pila"><div class="saludo"><h1>Día de pruebas</h1><p>En esta fase no te falta ninguna prueba: todo está medido y al día.</p></div>
    <button class="btn ancho" data-accion="hacer-pruebas" data-todas="1">Repetir todas las pruebas</button><button class="btn borde ancho" data-accion="pruebas-fin">Volver</button></div>`;
  if (dp.i > total) dp.i = total;
  if (dp.i <= 0) {
    dp.i = 0;
    const sem = semaforo(), fuerte = dp.pasos.some(p => PASOS_FUERTES.includes(p.id));
    const material = [...new Set(dp.pasos.map(p => infoPaso(p.id).material).filter(m => m && m !== 'Nada'))];
    return `<div class="pila guiada">
      <div class="saludo"><h1>Día de pruebas</h1><p>${total} ${total === 1 ? 'prueba' : 'pruebas'} de «${esc(f.nombre)}», una a una. La que no puedas hacer hoy, sáltatela.</p></div>
      ${sem && sem.nivel !== 'verde' && fuerte ? `<div class="card aviso-suave"><h3>Hoy tu semáforo está en ${NIVEL_TXT[sem.nivel]}</h3><p style="margin-top:4px">Deja las pruebas de fuerza, resistencia y salto para un día en verde. Las de movilidad, derrame y equilibrio sí puedes hacerlas.</p></div>` : ''}
      <div class="card"><div class="lista">${dp.pasos.map((p, i) => `<div class="item"><div class="ej" style="flex:1;align-items:center"><div class="num">${i + 1}</div><div class="cuerpo"><b>${esc(infoPaso(p.id).titulo)}</b></div></div>${chipMotivo(p)}</div>`).join('')}</div></div>
      ${material.length ? `<div class="card"><h3>Ten a mano</h3><p class="sub" style="margin-top:4px">${esc(material.join(' · '))}</p></div>` : ''}
      ${fuerte ? '<div class="nota">Calienta 5-10 minutos antes de las pruebas de fuerza, resistencia y salto, y empieza siempre por la pierna sana. Si la rodilla duele o se hincha, para y déjalas para otro día.</div>' : ''}
      <button class="btn ancho" data-accion="pruebas-sig">Empezar</button>
    </div>`;
  }
  const p = dp.pasos[dp.i - 1], info = infoPaso(p.id), hecho = apuntadoHoy(p.id), manual = p.id.startsWith('m:');
  const marcado = manual && p.criterio ? S.manuales[claveManual(f.id, p.criterio.id)] : null;
  const pideSana = p.id === 'movilidad' && !S.perfil.flexSana && criteriosDe(f).some(c => c.medida === 'flex_pct' || c.medida === 'linea_base');
  const listo = !!(hecho || marcado), ultima = dp.i === total;
  return `<div class="pila guiada">
    <div class="cab"><span>Prueba ${dp.i} de ${total}</span><span>Día de pruebas</span></div>
    <div class="barra"><i style="width:${((dp.i - 1) / total) * 100}%"></i></div>
    <div class="card pila">
      <div class="fila entre" style="align-items:flex-start"><h1>${esc(info.titulo)}</h1>${chipMotivo(p)}</div>
      <p>${esc(info.texto)}</p>
      ${info.material && info.material !== 'Nada' ? `<p class="sub">Necesitas: ${esc(info.material)}</p>` : ''}
      ${pideSana ? '<p class="sub">Mide también una vez la flexión de la rodilla sana: está en la misma hoja.</p>' : ''}
      ${manual && p.criterio ? `<div class="nota"><b>Para darla por buena:</b> ${esc(p.criterio.texto)}</div>` : ''}
    </div>
    ${hecho ? `<div class="card bien"><h3>Apuntado hoy</h3><p style="margin-top:4px">${esc(hecho)}</p></div>` : ''}
    ${manual
      ? `<div class="rejilla-2"><button class="btn${marcado ? '' : ' claro'}" data-accion="prueba-manual" data-id="${esc(p.criterio?.id || '')}" data-si="1" aria-pressed="${!!marcado}">${marcado ? 'Cumplida' : 'Sí, la cumplo'}</button><button class="btn borde" data-accion="prueba-manual" data-id="${esc(p.criterio?.id || '')}">Todavía no</button></div>`
      : `<button class="btn ancho${hecho ? ' claro' : ''}" data-accion="prueba-apuntar">${hecho ? 'Apuntar otra vez' : 'Apuntar el resultado'}</button>`}
    ${como(info.como)}
    <div class="rejilla-2">
      <button class="btn borde" data-accion="pruebas-ant">Anterior</button>
      ${ultima ? '<button class="btn" data-accion="pruebas-fin">Terminar</button>' : `<button class="btn${listo ? '' : ' borde'}" data-accion="pruebas-sig">${listo ? 'Siguiente' : 'Saltar'}</button>`}
    </div>
  </div>`;
};

/* Progreso: un resumen y, debajo, cada apartado en su propia pantalla con su último valor a la vista */
const SECC_PROG = { movilidad: 'Movilidad', hinchazon: 'Hinchazón y muslo', pruebas: 'Fuerza y saltos', habitos: 'Dolor y día a día', carrera: 'Carrera', fotos: 'Fotos' };
VISTAS.progreso = (sub = 'resumen') => {
  if (sub !== 'resumen' && !SECC_PROG[sub]) sub = 'resumen';
  return `<div class="pila">${cabeza(sub === 'resumen' ? 'Progreso' : SECC_PROG[sub])}${PROG[sub]()}</div>`;
};
const PROG = {};
PROG.resumen = () => {
  const h = hoyISO(), l = lunesDe(h), lAnt = sumarDias(l, -7), f = faseActual(), obj = objetivo(f);
  const ses = sesionesEn('rehab', l), ckSem = S.checkins.filter(c => c.fecha >= l), ckAnt = S.checkins.filter(c => c.fecha >= lAnt && c.fecha < l);
  const val = (a, k) => a.map(c => c[k]).filter(x => x != null);
  const dSem = media(val(ckSem, 'dolorActividad')), dAnt = media(val(ckAnt, 'dolorActividad'));
  const flex = ultimaMov('flex'), ext = ultimaMov('ext'), der = ultimoDerrame(), per = ultimo(deAhora(S.perimetros)), dif = per ? difMuslo(per) : null, cu = lsiTipo('cuad');
  const antes = [...deAhora(S.movilidad)].reverse().find(m => m.flex != null && m.fecha <= sumarDias(h, -7));
  const frases = [];
  if (flex && antes && flex.fecha > antes.fecha) { const d = flex.flex - antes.flex; frases.push(d > 0 ? `Dobla ${fmt(d)}° más que el ${fCorta(antes.fecha)}.` : d === 0 ? 'Dobla lo mismo que hace una semana.' : `Dobla ${fmt(-d)}° menos que el ${fCorta(antes.fecha)}: coméntalo con tu fisio.`); }
  if (dSem != null && dAnt != null && Math.abs(dSem - dAnt) >= 0.5) frases.push(`El dolor al moverte ha ${dSem < dAnt ? 'bajado' : 'subido'} de ${fmt(dAnt, 1)} a ${fmt(dSem, 1)}.`);
  const fila = (k, sub) => renglon({ ir: 'progreso-' + k, titulo: SECC_PROG[k], sub });
  const base = fechaOp() ? ultimo(S.movilidad.filter(m => m.fecha <= fechaOp() && m.flex != null)) : null;
  return `
    <section class="cifras"><div><b class="gordo">${ses}<small> de ${obj.semana}</small></b><span>sesiones esta semana</span></div><div><b class="gordo">${racha()}</b><span>${racha() === 1 ? 'día seguido' : 'días seguidos'}</span></div></section>
    ${semanaTira()}
    ${frases.length ? `<p>${esc(frases.join(' '))}</p>` : ''}
    <div class="lista-r">
      ${fila('movilidad', flex || ext ? [flex ? `Dobla ${fmt(flex.flex)}°` : '', ext ? txtExt(ext.ext) : ''].filter(Boolean).join(' · ') : fechaOp() ? 'Sin medir desde la operación' : 'Sin medir')}
      ${fila('hinchazon', [der ? `Líquido: ${GRADO_TXT[der.grado].toLowerCase()}` : 'Sin medir', dif != null ? `al muslo le faltan ${fmt(dif, 1)} cm` : ''].filter(Boolean).join(' · '))}
      ${fila('pruebas', cu != null ? `Cuádriceps al ${fmt(cu)} % de la sana` : 'Comparar una pierna con la otra')}
      ${fila('habitos', dSem != null ? `Dolor medio de la semana: ${fmt(dSem, 1)}/10` : 'Tus chequeos')}
      ${S.sesiones.length ? renglon({ ir: 'historial', titulo: 'Sesiones hechas', sub: `${S.sesiones.length} en total` }) : ''}
      ${fila('carrera', S.carreras.length ? `${fmt(S.carreras.reduce((a, x) => a + (x.km || 0), 0), 1)} km en total` : 'Más adelante')}
      ${fila('fotos', S.fotos.length ? `${S.fotos.length} ${S.fotos.length === 1 ? 'foto' : 'fotos'}` : 'Para ver el cambio del muslo')}
    </div>
    ${base ? `<p class="sub">Antes de operarte doblaba ${fmt(base.flex)}° (${fCorta(base.fecha)}). Es tu punto de partida.</p>` : ''}
    <section>${seccion('Hitos')}<ul class="hitos">${logros().map(x => `<li class="${x.si ? 'si' : ''}"><i>${x.si ? ico('check', 14) : ''}</i>${esc(x.t)}</li>`).join('')}</ul></section>
    <section>${seccion('Compartir')}<div class="lista-r">
      ${renglon({ ir: 'informe', titulo: 'Informe para tu fisio', sub: 'Para enseñar en consulta, imprimir o mandar' })}
      ${renglon({ accion: 'opinar', titulo: '¿Algo de la app no va bien?', sub: 'Escríbelo y mándalo por WhatsApp' })}
    </div></section>`;
};
PROG.movilidad = () => {
  const ext = ultimaMov('ext'), flex = ultimaMov('flex');
  const objFlex = metaFlexion();
  const hist = [...S.movilidad].reverse().slice(0, 30);
  return `
    <div class="rejilla-2">
      <div class="card dato"><span class="l">Extensión</span><span class="n">${fmtExt(ext?.ext)}</span><span class="l">${esc(txtExt(ext?.ext))}</span></div>
      <div class="card dato"><span class="l">Flexión</span><span class="n">${flex ? fmt(flex.flex) + '°' : '—'}</span><span class="l">${objFlex ? `Para avanzar: ${objFlex}°` : 'Objetivo final: como la sana'}</span></div>
    </div>
    <div class="rejilla-2"><button class="btn" data-accion="nueva-mov">Añadir medida</button><button class="btn claro" data-accion="gonio">Medir con el móvil</button></div>
    <div class="card"><h3>Extensión</h3><p class="sub">Grados que le faltan para estar recta. 0° = recta; negativo = pasa de recta.</p>${grafLinea([{ nombre: 'Extensión', color: 'var(--g1)', puntos: S.movilidad.filter(m => m.ext != null).map(m => ({ x: m.fecha, y: m.ext })) }], { objetivo: 0, sufijo: '°', titulo: 'Evolución de la extensión' })}</div>
    <div class="card"><h3>Flexión</h3>${grafLinea([{ nombre: 'Flexión', color: 'var(--g1)', puntos: S.movilidad.filter(m => m.flex != null).map(m => ({ x: m.fecha, y: m.flex })) }], { objetivo: objFlex ?? null, sufijo: '°', titulo: 'Evolución de la flexión' })}</div>
    ${como('movilidad')}
    <div class="card"><h3>Historial</h3>${hist.length ? `<div class="lista" style="margin-top:6px">${hist.map(m => `<div class="item"><div class="cuerpo"><b>${fLarga(m.fecha)}</b><div class="sub">Extensión ${fmtExt(m.ext)} · Flexión ${m.flex != null ? fmt(m.flex) + '°' : '—'}${m.metodo === 'movil' ? ' · con el móvil' : ''}${m.nota ? ' · ' + esc(m.nota) : ''}</div></div><button class="borrar" data-accion="borrar" data-lista="movilidad" data-id="${m.id}" aria-label="Borrar">✕</button></div>`).join('')}</div>` : '<div class="vacio">Sin medidas</div>'}</div>`;
};
function difMuslo(p, pos) {
  const posiciones = pos != null ? [String(pos)] : Object.keys(p.muslo || {});
  const d = posiciones.map(k => p.muslo?.[k]).filter(m => m && m.op && m.sana).map(m => m.sana - m.op);
  return d.length ? Math.max(...d) : null;
}
PROG.hinchazon = () => {
  const der = ultimoDerrame(), per = S.perimetros;
  const posiciones = S.ajustes.posicionesMuslo;
  const colores = ['var(--g1)', 'var(--g2)', 'var(--g3)'];
  const rod = per.filter(p => p.rodilla?.op && p.rodilla?.sana).map(p => ({ x: p.fecha, y: +(p.rodilla.op - p.rodilla.sana).toFixed(1) }));
  return `
    <div class="card pila"><div class="fila entre"><div><h3>Derrame (prueba del barrido)</h3><p class="sub">${der ? `Último: <b>${GRADO_TXT[der.grado]}</b> · ${fLarga(der.fecha)}` : 'Aún no lo has medido'}</p></div><button class="btn peq" data-accion="nuevo-derrame">Añadir</button></div>
      ${S.derrame.length ? `<div class="fila" style="flex-wrap:wrap;gap:6px">${S.derrame.slice(-10).map(d => `<span class="chip ${d.grado === '0' ? 'ok' : GRADOS.indexOf(d.grado) >= 3 ? 'no' : 'falta'}">${fCorta(d.fecha)}: ${esc(d.grado)}</span>`).join('')}</div>
      <details><summary class="sub">Ver todas o borrar una</summary><div class="lista" style="margin-top:6px">${[...S.derrame].reverse().map(d => `<div class="item"><div class="cuerpo">${fLarga(d.fecha)} · <b>${esc(GRADO_TXT[d.grado])}</b></div><button class="borrar" data-accion="borrar" data-lista="derrame" data-id="${d.id}" aria-label="Borrar">✕</button></div>`).join('')}</div></details>` : ''}
    </div>
    ${como('derrame')}
    <div class="card pila"><div class="fila entre"><div><h3>Perímetros</h3><p class="sub">Rodilla (hinchazón) y muslo (músculo) de las dos piernas</p></div><button class="btn peq" data-accion="nuevo-perimetro">Añadir</button></div></div>
    <div class="card"><h3>Hinchazón de la rodilla</h3><p class="sub">Centímetros de más en la operada respecto a la sana. Lo ideal: 0.</p>${grafLinea([{ nombre: 'Diferencia', color: 'var(--g1)', puntos: rod }], { objetivo: 0, sufijo: ' cm', titulo: 'Diferencia de perímetro de rodilla' })}</div>
    <div class="card"><h3>Músculo del muslo</h3><p class="sub">Centímetros que le faltan a la operada respecto a la sana. Lo ideal: 0.</p>${grafLinea(posiciones.map((pos, i) => ({ nombre: `${pos} cm sobre la rótula`, color: colores[i % 3], puntos: per.filter(p => p.muslo?.[pos]?.op && p.muslo?.[pos]?.sana).map(p => ({ x: p.fecha, y: +(p.muslo[pos].sana - p.muslo[pos].op).toFixed(1) })) })), { objetivo: 0, sufijo: ' cm', titulo: 'Diferencia de perímetro del muslo' })}</div>
    ${como('perimetro')}
    <div class="card"><h3>Historial</h3>${per.length ? `<div class="lista" style="margin-top:6px">${[...per].reverse().slice(0, 20).map(p => `<div class="item"><div class="cuerpo"><b>${fLarga(p.fecha)}</b><div class="sub">${p.rodilla?.op ? `Rodilla ${fmt(p.rodilla.op, 1)} / ${fmt(p.rodilla.sana, 1)} cm · ` : ''}${Object.entries(p.muslo || {}).filter(([, m]) => m.op).map(([k, m]) => `Muslo ${k}: ${fmt(m.op, 1)} / ${fmt(m.sana, 1)}`).join(' · ')}</div></div><button class="borrar" data-accion="borrar" data-lista="perimetros" data-id="${p.id}" aria-label="Borrar">✕</button></div>`).join('')}</div><p class="sub" style="margin-top:6px">Operada / sana</p>` : '<div class="vacio">Sin medidas</div>'}</div>`;
};
/* Pruebas que ya pide tu fase (o alguna anterior), y las que ya has hecho. Las demás, más adelante */
function pruebasDeAhora() {
  const r = ruta(), i = r.indexOf(faseActual().id), v = new Set(['slr']);
  for (const id of r.slice(0, i + 1)) for (const c of criteriosDe(P.fases[id])) {
    if (c.medida === 'linea_base') [...RESISTENCIA, 'eq_abiertos', 'eq_cerrados', 'cuad'].forEach(t => v.add(t));
    if (c.medida === 'lsi_tipo') v.add(c.tipo);
    (PASOS_DE[c.medida] || []).forEach(t => PRUEBAS[t] && v.add(t));
  }
  return Object.keys(PRUEBAS).filter(t => v.has(t) || S.pruebas.some(p => p.tipo === t));
}
PROG.pruebas = () => {
  const ahora = pruebasDeAhora(), luego = Object.keys(PRUEBAS).filter(t => !ahora.includes(t));
  const filas = ahora.map(t => [t, PRUEBAS[t]]).map(([t, d]) => {
    const p = ultimaPrueba(t); let val = '—', chip = '';
    if (p) {
      if (d.tipo === 'sino') { val = p.valor === 'si' ? 'Sin caída' : 'Cae'; chip = `<span class="chip ${p.valor === 'si' ? 'ok' : 'no'}">${p.valor === 'si' ? 'Bien' : 'Aún no'}</span>`; }
      else if (d.tipo === 'valor') { val = `${fmt(p.valor)} ${d.unidad}`; }
      else if (d.soloOp) { val = `${fmt(p.op, 1)} ${d.unidad}${p.sana ? ` (sana ${fmt(p.sana, 1)})` : ''}`; chip = `<span class="chip ${p.op >= d.min ? 'ok' : 'no'}">${p.op >= d.min ? 'Bien' : `Meta ${d.min} ${d.unidad}`}</span>`; }
      else { const l = lsiDe(p); val = `${fmt(p.op, 1)} / ${fmt(p.sana, 1)} ${d.unidad}`; const minOk = !d.min || p.op >= d.min; chip = l != null ? `<span class="chip ${l >= 90 && minOk ? 'ok' : l >= 80 ? 'falta' : 'no'}">${fmt(l)} %</span>` : ''; }
    }
    return `<div class="item"><div class="cuerpo"><b>${esc(d.nombre)}</b><div class="sub">${val}${p ? ' · ' + fCorta(p.fecha) : ''}</div></div>${chip}<button class="btn claro peq" data-accion="nueva-prueba" data-tipo="${t}">Añadir</button></div>`;
  }).join('');
  const lsiSeries = SALTOS.map((t, i) => ({ nombre: PRUEBAS[t].nombre, color: ['var(--g1)', 'var(--g2)', 'var(--g3)', 'var(--g4)'][i], puntos: S.pruebas.filter(p => p.tipo === t).map(p => ({ x: p.fecha, y: Math.round(lsiDe(p)) })).filter(p => !isNaN(p.y)) }));
  const fuerza = ['cuad', 'isquios'].map((t, i) => ({ nombre: PRUEBAS[t].nombre, color: ['var(--g1)', 'var(--g3)'][i], puntos: S.pruebas.filter(p => p.tipo === t).map(p => ({ x: p.fecha, y: Math.round(lsiDe(p)) })).filter(p => !isNaN(p.y)) }));
  return `
    <div class="card"><p class="sub">El índice de simetría (LSI) compara la pierna operada con la sana: operada ÷ sana × 100. Para volver al deporte se pide un 90 % o más.</p></div>
    <div class="card"><div class="lista">${filas}</div></div>
    ${luego.length ? `<p class="sub"><b>Más adelante</b>, cuando toque en tu fase: ${esc(listaTxt(luego.map(t => PRUEBAS[t].nombre.replace(/ \(.*\)/, '').toLowerCase())))}. No las hagas antes.</p>` : ''}
    <div class="card"><h3>Simetría de fuerza</h3>${grafLinea(fuerza, { objetivo: 90, sufijo: ' %', titulo: 'Simetría de fuerza', vacio: 'Sin medidas de fuerza todavía' })}</div>
    <div class="card"><h3>Simetría en los saltos</h3>${grafLinea(lsiSeries, { objetivo: 90, sufijo: ' %', titulo: 'Simetría en los saltos', vacio: 'Los saltos llegan en las últimas fases' })}</div>
    ${[...new Set(ahora.map(t => PRUEBAS[t].medir))].map(como).join('')}
    <div class="card"><h3>Historial</h3>${S.pruebas.length ? `<div class="lista" style="margin-top:6px">${[...S.pruebas].reverse().slice(0, 25).map(p => `<div class="item"><div class="cuerpo"><b>${esc(PRUEBAS[p.tipo]?.nombre || p.tipo)}</b><div class="sub">${fLarga(p.fecha)} · ${p.valor != null ? (p.tipo === 'slr' ? (p.valor === 'si' ? 'sin caída' : 'cae') : fmt(p.valor)) : `${fmt(p.op, 1)} / ${fmt(p.sana, 1)} ${PRUEBAS[p.tipo]?.unidad || ''}`}</div></div><button class="borrar" data-accion="borrar" data-lista="pruebas" data-id="${p.id}" aria-label="Borrar">✕</button></div>`).join('')}</div>` : '<div class="vacio">Sin pruebas</div>'}</div>`;
};
PROG.carrera = () => {
  const c = S.carreras, u = ultimo(c);
  const total = c.reduce((a, x) => a + (x.km || 0), 0);
  const larga = c.reduce((a, x) => Math.max(a, x.km || 0), 0);
  const lunesHoy = lunesDe(hoyISO());
  const semanasD = Array.from({ length: 8 }, (_, i) => { const l = sumarDias(lunesHoy, -7 * (7 - i)); const fin = sumarDias(l, 6); return { etq: fCorta(l).replace(' ', ' '), v: +c.filter(x => x.fecha >= l && x.fecha <= fin).reduce((a, x) => a + (x.km || 0), 0).toFixed(1) }; });
  const r = ruta(), iCarrera = r.findIndex(id => P.fases[id].carrera), iAct = r.indexOf(faseActual().id);
  const ritmo = x => x.km && x.min ? `${Math.floor(x.min / x.km)}:${z2(Math.round((x.min / x.km % 1) * 60))} min/km` : '';
  return `
    ${iCarrera > -1 && iAct < iCarrera ? `<div class="card aviso-suave"><h3>Todavía no toca correr</h3><p style="margin-top:4px">Se empieza en la fase «${esc(P.fases[r[iCarrera]].nombre)}», cuando cumplas sus criterios. Puedes ir registrando la bici o andar en las notas.</p></div>` : ''}
    <div class="card oscura pila"><div class="fila entre"><div><p class="sub">Última carrera</p><h2 style="font-size:1.6rem">${u ? fmt(u.km, 2) + ' km' : '—'}</h2></div><p class="sub">${u ? fLarga(u.fecha) : ''}</p></div>
      ${u ? `<div class="rejilla-3"><div class="dato"><span class="n" style="font-size:1.1rem">${u.min ? fmt(u.min) + ' min' : '—'}</span><span class="l">Duración</span></div><div class="dato"><span class="n" style="font-size:1.1rem">${ritmo(u) || '—'}</span><span class="l">Ritmo</span></div><div class="dato"><span class="n" style="font-size:1.1rem">${u.dolor ?? '—'}/10</span><span class="l">Dolor después</span></div></div>` : ''}
    </div>
    <button class="btn ancho" data-accion="nueva-carrera">Añadir carrera</button>
    <div class="rejilla-3"><div class="card dato"><span class="n">${fmt(total, 1)}</span><span class="l">km en total</span></div><div class="card dato"><span class="n">${c.length}</span><span class="l">carreras</span></div><div class="card dato"><span class="n">${fmt(larga, 1)}</span><span class="l">la más larga</span></div></div>
    <div class="card"><h3>Kilómetros por semana</h3>${grafBarras(semanasD, { titulo: 'Kilómetros por semana' })}</div>
    ${como('carrera')}
    <div class="card"><h3>Historial</h3>${c.length ? `<div class="lista" style="margin-top:6px">${[...c].reverse().slice(0, 30).map(x => `<div class="item"><div class="cuerpo"><b>${fmt(x.km, 2)} km</b> <span class="sub">${x.tipo === 'intervalos' ? 'andar y correr' : 'seguida'}</span><div class="sub">${fLarga(x.fecha)}${x.min ? ' · ' + fmt(x.min) + ' min' : ''}${x.dolor != null ? ' · dolor ' + x.dolor + '/10' : ''}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div><button class="borrar" data-accion="borrar" data-lista="carreras" data-id="${x.id}" aria-label="Borrar">✕</button></div>`).join('')}</div>` : '<div class="vacio">Sin carreras</div>'}</div>`;
};
PROG.habitos = () => {
  const desde = sumarDias(hoyISO(), -30); const ck = S.checkins.filter(c => c.fecha >= desde);
  const serie = (campo, nombre, color) => ({ nombre, color, puntos: ck.filter(c => c[campo] != null && c[campo] !== '').map(c => ({ x: c.fecha, y: c[campo] })) });
  return `
    <div class="card"><h3>Dolor (últimos 30 días)</h3>${grafLinea([serie('dolorReposo', 'En reposo', 'var(--g6)'), serie('dolorActividad', 'Al moverte', 'var(--g7)')], { min: 0, max: 10, titulo: 'Dolor', vacio: 'Haz el chequeo diario para ver tu evolución' })}</div>
    ${[['confianza', 'Confianza en la rodilla', 'var(--g1)', { min: 0, max: 10 }], ['funcion', 'Cómo de normal funciona', 'var(--g2)', { min: 0, max: 10 }], ['sueno', 'Horas de sueño', 'var(--g5)', { min: 0, sufijo: ' h' }], ['agua', 'Vasos de agua', 'var(--g2)', { min: 0 }], ['pasos', 'Pasos al día', 'var(--g4)', { min: 0, margen: 200 }]].map(([k, t, col, o]) => { const x = serie(k, t, col); return x.puntos.length > 1 ? `<div class="card"><h3>${t}</h3>${grafLinea([x], { ...o, titulo: t })}</div>` : ''; }).join('')}
    <div class="card"><div class="fila entre"><h3>Tus chequeos</h3><button class="btn claro peq" data-accion="checkin-otro-dia">Otro día</button></div><p class="sub">Toca uno para corregirlo.</p>
      ${S.checkins.length ? `<div class="lista" style="margin-top:6px">${[...S.checkins].reverse().slice(0, 40).map(c => `<div class="item"><button type="button" class="cuerpo-btn" data-accion="abrir-checkin" data-fecha="${c.fecha}"><b>${fLarga(c.fecha)}</b><div class="sub">Dolor ${c.dolorActividad ?? '—'}/10 · hinchazón ${(TXT.hinchazon[c.hinchazon] || '—').toLowerCase()}${(c.mecanico || []).length ? ' · ' + c.mecanico.map(m => TXT.mecanico[m].toLowerCase()).join(', ') : ''}${c.notas ? ' · ' + esc(c.notas) : ''}</div></button><button class="borrar" data-accion="borrar-checkin" data-fecha="${c.fecha}" aria-label="Borrar">✕</button></div>`).join('')}</div>` : '<div class="vacio">Sin chequeos</div>'}</div>`;
};
PROG.fotos = () => {
  const sel = UI.fotosSel;
  const fotos = [...S.fotos].reverse();
  const a = S.fotos.find(f => f.id === sel[0]), b = S.fotos.find(f => f.id === sel[1]);
  let comp = '';
  if (a && b) { const [x, y] = [a, b].sort(porFecha); comp = `<div class="card pila"><div class="fila entre"><h3>Comparación</h3><span class="chip acento">${diasEntre(x.fecha, y.fecha)} días</span></div><div class="comparar"><figure><img data-foto="${x.id}" alt="Foto del ${fLarga(x.fecha)}"><figcaption style="position:absolute;left:6px;bottom:6px;background:rgba(15,23,42,.7);color:#fff;font-size:.75rem;padding:2px 6px;border-radius:6px">${fCorta(x.fecha)}</figcaption></figure><figure><img data-foto="${y.id}" alt="Foto del ${fLarga(y.fecha)}"><figcaption style="position:absolute;left:6px;bottom:6px;background:rgba(15,23,42,.7);color:#fff;font-size:.75rem;padding:2px 6px;border-radius:6px">${fCorta(y.fecha)}</figcaption></figure></div><button class="enlace" data-accion="limpiar-sel">Quitar selección</button></div>`; }
  return `
    <div class="card pila"><h3>Fotos de la rodilla y el muslo</h3><p class="sub">Haz la foto siempre igual: misma luz, misma distancia, de pie y de frente. Se guardan solo en este móvil.</p>
      <label class="btn ancho" for="foto-input">Hacer o elegir foto<input type="file" accept="image/*" capture="environment" id="foto-input" hidden></label></div>
    ${comp}
    ${fotos.length ? `<p class="sub">Toca dos fotos para compararlas.</p><div class="fotos">${fotos.map(f => `<figure class="${sel.includes(f.id) ? 'sel' : ''}"><button type="button" data-accion="sel-foto" data-id="${f.id}" aria-pressed="${sel.includes(f.id)}" aria-label="Foto del ${fLarga(f.fecha)}"></button><img data-foto="${f.id}" alt="Foto del ${fLarga(f.fecha)}" loading="lazy"><figcaption>${fCorta(f.fecha)}</figcaption></figure>`).join('')}</div>
      ${sel.length === 1 ? `<button class="btn borde peq" data-accion="borrar-foto" data-id="${sel[0]}" style="align-self:flex-start">Borrar la foto seleccionada</button>` : ''}` : '<div class="card vacio">Aún no hay fotos</div>'}`;
};

/* Sesiones hechas: verlas, corregir el dolor o la nota, y borrarlas */
const TIPO_SES = s => s.tipo === 'dolor' ? 'Dolor apuntado, sin sesión' : s.tipo === 'fuerza' ? (extraDe(s.extra)?.nombre || 'Resto del cuerpo') : (P.fases[s.faseId]?.nombre || 'Rehabilitación');
VISTAS.historial = () => {
  const l = [...S.sesiones].reverse(); let mes = '';
  return `<div class="pila">${cabeza('Sesiones hechas')}
    ${l.length ? l.slice(0, 200).map(s => {
      const m = s.fecha.slice(0, 7), cab = m !== mes ? `${mes ? '</div>' : ''}${seccion(aFecha(s.fecha).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()))}<div class="lista-r">` : ''; mes = m;
      const hechos = (s.ejercicios || []).filter(x => x.series > 0).length;
      return cab + renglon({ accion: 'ver-sesion', datos: ` data-id="${esc(s.id)}"`, antes: `<span class="r-dia"><b>${aFecha(s.fecha).getDate()}</b>${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][aFecha(s.fecha).getDay()]}</span>`, titulo: esc(TIPO_SES(s)), sub: `${hechos} ${hechos === 1 ? 'ejercicio' : 'ejercicios'}${s.min ? ` · ${fmt(s.min)} min` : ''}${s.dolor != null ? ` · dolor ${fmt(s.dolor)}/10` : ''}` });
    }).join('') + '</div>' : '<p class="vacio">Cuando acabes una sesión aparecerá aquí.</p>'}</div>`;
};
function hojaSesionHecha(id) {
  const s = S.sesiones.find(x => x.id === id); if (!s) return;
  const ejs = (s.ejercicios || []).filter(x => x.series > 0 || numOk(x.dolor) || x.nota);
  abrirHoja(`${cabHoja(fLarga(s.fecha))}<div class="pila"><p class="sub">${esc(TIPO_SES(s))}${s.min ? ` · ${fmt(s.min)} min` : ''}${s.corta ? ' · versión corta' : ''}</p>
    <div class="lista-r">${ejs.map(x => `<div class="renglon"><span class="r-cuerpo"><b>${esc(nombreEj(x.id))}</b><span class="sub">${esc([`${x.series} ${x.series === 1 ? 'serie' : 'series'}`, (x.registro || []).length ? resumenRegistro(x.registro) : '', numOk(x.dolor) ? `dolió ${x.dolor}/10` : '', x.nota ? `«${x.nota}»` : ''].filter(Boolean).join(' · '))}</span></span></div>`).join('') || '<p class="vacio">Sin series marcadas</p>'}</div>
    <div class="campo"><span class="etq">¿Cuánto te dolió?</span>${escala('sh-d', s.dolor)}</div>
    <div class="campo"><label for="sh-n">Nota</label><input id="sh-n" type="text" value="${esc(s.nota || '')}"></div>
    <button class="btn ancho" data-accion="guardar-sesion-hecha" data-id="${esc(s.id)}">Guardar</button>
    <button class="btn peq borde mal-t" data-accion="borrar-sesion" data-id="${esc(s.id)}">Borrar esta sesión</button></div>`);
}

/* Aprender por etapas: primero la etapa en la que estás, luego las que vienen y al final las que ya pasaste. */
const ETAPAS = [['antes', 'Antes de operar'], ['primeras', 'Primeras semanas'], ['fuerza', 'Fuerza'], ['correr', 'Volver a correr'], ['deporte', 'Vuelta al deporte']];
const ETAPA_FASE = { p1: 'antes', p2: 'antes', p3: 'antes', prehab: 'antes', f1: 'primeras', f2: 'primeras', c1: 'primeras', f3: 'fuerza', c2: 'fuerza', c3: 'fuerza', f4: 'correr', f5: 'deporte', f6: 'deporte' };
/* Los artículos de menisco y colateral solo salen si te toca */
const articuloVale = a => !a.extra || a.extra.some(tiene) || (a.extra.includes('menisco_roto') && !!S.perfil?.operacion?.meniscoDuda);
const etapaDe = f => ETAPA_FASE[f?.id] || 'antes';
VISTAS.aprender = () => {
  const f = faseActual(), actual = etapaDe(f), i = Math.max(0, ETAPAS.findIndex(([k]) => k === actual));
  const orden = [...ETAPAS.slice(i), ...ETAPAS.slice(0, i).reverse()], conocida = a => ETAPAS.some(([k]) => k === a.etapa);
  const grupos = [...orden.map(([k, t]) => ({ k, t, arts: ARTICULOS.filter(a => a.etapa === k && articuloVale(a)) })), { k: 'app', t: 'Sobre la app', arts: ARTICULOS.filter(a => !conocida(a)) }].filter(g => g.arts.length);
  const deTuFase = a => (a.fases || []).includes(f.id) || !!a.extra;
  return `<div class="pila">
    ${cabeza('Aprender', 'Entender lo que le pasa a tu rodilla ayuda a no agobiarse y a no pasarse.')}
    <div class="lista-r">${renglon({ ir: 'alarma', titulo: 'Señales de alarma', sub: 'Cuándo llamar o ir a urgencias', clase: 'rojo', antes: `<span class="r-ico">${ico('alarma', 20)}</span>` })}</div>
    ${grupos.map(g => `<section>${seccion(`${esc(g.t)}${g.k === actual ? ' <span class="chip acento">Ahora</span>' : ''}`)}<div class="lista-r">${[...g.arts].sort((a, b) => deTuFase(b) - deTuFase(a)).map(a => renglon({ ir: 'articulo-' + a.id, titulo: esc(a.titulo), sub: esc(a.resumen || ''), dcha: S.leidos[a.id] ? `<span class="r-sig leido" title="Leído">${ico('check', 18)}</span>` : undefined })).join('')}</div></section>`).join('')}
    <section>${seccion('De dónde sale todo esto')}<p class="sub">Las fases, los criterios y los ejercicios salen de guías clínicas públicas. Los textos están escritos para esta app.</p><details class="ojo-d"><summary>Ver las fuentes</summary><ul class="vinetas">${Object.values(P.fuentes).map(x => `<li>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nombre)}</a>` : esc(x.nombre)}</li>`).join('')}</ul></details></section>
  </div>`;
};
VISTAS.articulo = id => {
  const a = ARTICULOS.find(x => x.id === id); if (!a) return '<p class="vacio">No encontrado</p>';
  if (!S.leidos[a.id]) { S.leidos[a.id] = hoyISO(); guardar(); }
  return `<article class="articulo"><h1>${esc(a.titulo)}</h1>${md(a.texto)}${fuenteTxt(a.fuentes)}</article>`;
};
VISTAS.alarma = () => {
  const t = telLimpio(S.perfil?.operacion?.telefono);
  return `<div class="pila">
    ${cabeza('Señales de alarma', 'Si tienes alguna de estas, no esperes a la próxima cita.')}
    <div class="rejilla-2">${t ? `<a class="btn grande" href="tel:${t}">Llamar a la unidad</a>` : `<button class="btn grande borde" data-ir="${S.perfil?.situacion === 'operado' ? 'operacion' : 'ajustes'}">Apuntar el teléfono de la unidad</button>`}<a class="btn grande peligro" href="tel:112">Llamar al 112</a></div>
    ${[...P.alarmas].sort((a, b) => !!b.urgente - !!a.urgente).map(x => `<div class="aviso-b ${x.urgente ? 'mal' : 'ojo'}"><h3>${esc(x.texto)}</h3><p><b>${esc(x.accion)}.</b>${x.detalle ? ` ${esc(x.detalle)}` : ''}</p></div>`).join('')}
    ${fuenteTxt(P.fuentesAlarmas)}
  </div>`;
};

const HORAS_REC = ['10:00', '15:30', '20:30'];
VISTAS.ajustes = () => {
  const p = S.perfil, obj = objetivo(faseActual()), n = obj.periodo === 'hoy' ? Math.min(3, obj.n) : 1, horas = S.ajustes.horas || (n > 1 ? HORAS_REC : ['20:00']);
  const inter = (k, t, sub) => `<button type="button" class="renglon" role="switch" aria-checked="${S.ajustes[k] !== false}" data-accion="interruptor" data-k="${k}"><span class="r-cuerpo"><b>${t}</b><span class="sub">${sub}</span></span><i class="interruptor"></i></button>`;
  return `<div class="pila">
    ${cabeza('Ajustes')}
    <div class="lista-r">
      ${renglon({ ir: 'bienvenida', titulo: 'Tu perfil', sub: esc([p.nombre, 'rodilla ' + (p.rodilla || ''), TXT.situacion[p.situacion].toLowerCase()].filter(Boolean).join(' · ')) })}
      ${p.situacion === 'operado' ? renglon({ ir: 'operacion', titulo: 'Datos de la operación', sub: esc([p.fechaOperacion ? fLarga(p.fechaOperacion) : '', ...frasesLimites().map(x => x.toLowerCase())].filter(Boolean).join(' · ')) }) : ''}
      ${FALTA_INSTALAR() ? renglon({ ir: 'instalar', titulo: 'Ponerla en la pantalla de inicio', sub: 'Para no perder lo que apuntas' }) : ''}
    </div>
    <section>${seccion('Copia de seguridad')}
      <p class="sub">${UI.servidor ? 'En este PC tus datos se guardan solos en la carpeta «datos» de la app, con una copia por día.' : 'Tus datos viven solo en este dispositivo. Guarda una copia de vez en cuando, y siempre antes de cambiar de móvil.'}${S.ultimaCopia ? ` La última es del ${fLarga(S.ultimaCopia)}.` : ''}</p>
      <div class="rejilla-2"><button class="btn" data-accion="exportar">Guardar copia</button><label class="btn borde" for="importar-input">Recuperar copia</label></div><input class="solo-lector" type="file" accept="application/json,.json" id="importar-input"></section>
    <section>${seccion('Durante la sesión')}<div class="lista-r">
      ${inter('voz', 'Voz', 'Cuenta en voz alta para no mirar la pantalla')}
      ${inter('descanso', 'Descanso entre series', 'La siguiente serie empieza sola al acabar')}</div></section>
    <section>${seccion('Recordatorios')}<p class="sub">Crea ${n > 1 ? `${n} avisos diarios` : 'un aviso diario'} en el calendario del móvil.</p>
      <div class="horas">${Array.from({ length: n }, (_, i) => `<div class="campo"><label for="aj-h${i}">${n > 1 ? `${ORDINAL[i]} sesión` : 'Hora'}</label><input id="aj-h${i}" type="time" value="${horas[i] || HORAS_REC[i]}"></div>`).join('')}</div>
      <button class="btn borde ancho" data-accion="recordatorio" data-n="${n}">Añadir al calendario</button></section>
    <section>${seccion('El plan')}
      <div class="campo"><label for="aj-fase">Fase</label><select id="aj-fase">${ruta().map(id => `<option value="${id}" ${id === faseActual().id ? 'selected' : ''}>${esc(P.fases[id].nombre)}</option>`).join('')}</select><span class="ayuda">Lo normal es cambiarla desde «¿Puedo avanzar?».</span></div>
      <button class="btn borde peq" data-accion="fase-manual">Cambiar de fase</button>
      <div class="campo"><label for="aj-pos">Dónde mides el muslo (cm por encima de la rótula)</label><input id="aj-pos" type="text" value="${S.ajustes.posicionesMuslo.join(', ')}"></div>
      <button class="btn borde peq" data-accion="guardar-pos">Guardar</button></section>
    <section>${seccion('Compartir')}<div class="lista-r">
      ${renglon({ ir: 'informe', titulo: 'Informe para tu fisio', sub: 'Para enseñar en consulta, imprimir o mandar' })}
      ${renglon({ accion: 'opinar', titulo: '¿Algo de la app no va bien?', sub: 'Escríbelo y mándalo por WhatsApp' })}</div></section>
    <button class="btn borde ancho mal-t" data-accion="borrar-todo">Borrar todos mis datos</button>
    <p class="sub centro">Rochilla, hecha a medida. No sustituye a tu equipo médico.</p>
  </div>`;
};

VISTAS.informe = () => {
  const p = S.perfil, f = faseActual(), ef = estadoFase(f);
  const der = ultimoDerrame(), per = ultimo(S.perimetros);
  const h = hoyISO(), hace14 = sumarDias(h, -14);
  const ck7 = S.checkins.filter(c => c.fecha >= sumarDias(h, -7));
  const ses14 = S.sesiones.filter(s => s.fecha >= hace14 && s.tipo === 'rehab');
  const dolSes = media(ses14.map(s => s.dolor).filter(x => x != null));
  const movs = [...S.movilidad].reverse().slice(0, 8);
  return `<div class="pila informe">
    <div class="rejilla-2 no-imprimir"><button class="btn" data-accion="informe-wa">Por WhatsApp</button><button class="btn borde" data-accion="imprimir">Imprimir o PDF</button></div>
    <div class="card"><h1>Informe de rehabilitación</h1><p class="sub">${p.nombre ? esc(p.nombre) + ' · ' : ''}${fLarga(h)} · Rochilla</p>
      <table class="tabla" style="margin-top:10px"><tbody>
        <tr><td>Lesión</td><td>${esc(TXT.ligamento[p.ligamento])}, rodilla ${esc(p.rodilla || '')}${(p.extras || []).length ? ' + ' + p.extras.map(x => TXT.extras[x].toLowerCase()).join(', ') : ''}</td></tr>
        <tr><td>Situación</td><td>${esc(TXT.situacion[p.situacion])}${p.fechaOperacion ? ' · operación ' + fLarga(p.fechaOperacion) : ''}${p.situacion !== 'conservador' && p.injerto ? ' · injerto: ' + TXT.injerto[p.injerto].toLowerCase() : ''}</td></tr>
        <tr><td>Momento</td><td>${esc(etiquetaTiempo())}</td></tr>
        <tr><td>Fase</td><td>${esc(f.nombre)} (criterios cumplidos: ${ef.ok} de ${ef.total})</td></tr>
        ${p.operacion ? `<tr><td>Menisco</td><td>${esc(TXT.meniscoOp[p.operacion.menisco] || 'sin apuntar')}</td></tr>` : ''}
        ${frasesLimites().length ? `<tr><td>Límites</td><td>${esc(frasesLimites().join('. '))}</td></tr>` : ''}
        ${p.deporte ? `<tr><td>Quiere volver a</td><td>${esc(p.deporte)}</td></tr>` : ''}
      </tbody></table></div>
    <div class="card"><h2>Movilidad</h2><table class="tabla"><thead><tr><th>Fecha</th><th>Extensión</th><th>Flexión</th></tr></thead><tbody>${movs.map(m => `<tr><td>${fLarga(m.fecha)}</td><td class="n">${fmtExt(m.ext)}</td><td class="n">${m.flex != null ? fmt(m.flex) + '°' : '—'}</td></tr>`).join('') || '<tr><td colspan="3">Sin medidas</td></tr>'}</tbody></table>
      <p class="sub" style="margin-top:6px">Mejor extensión ${fmtExt(mejorMov('ext'))} · mejor flexión ${mejorMov('flex') != null ? fmt(mejorMov('flex')) + '°' : '—'}. Extensión: grados que faltan para estar recta.</p></div>
    <div class="card"><h2>Hinchazón y músculo</h2><table class="tabla"><tbody>
      <tr><td>Derrame (barrido)</td><td class="n">${der ? `${GRADO_TXT[der.grado]} (${fCorta(der.fecha)})` : '—'}</td></tr>
      <tr><td>Perímetro rodilla operada / sana</td><td class="n">${per?.rodilla?.op ? `${fmt(per.rodilla.op, 1)} / ${fmt(per.rodilla.sana, 1)} cm` : '—'}</td></tr>
      ${Object.entries(per?.muslo || {}).filter(([, m]) => m.op).map(([k, m]) => `<tr><td>Muslo a ${k} cm, operada / sana</td><td class="n">${fmt(m.op, 1)} / ${fmt(m.sana, 1)} cm</td></tr>`).join('')}
    </tbody></table></div>
    <div class="card"><h2>Últimos 7 días</h2><table class="tabla"><tbody>
      <tr><td>Chequeos</td><td class="n">${ck7.length}</td></tr>
      <tr><td>Dolor medio en reposo / al moverse</td><td class="n">${fmt(media(ck7.map(c => c.dolorReposo).filter(x => x != null)), 1)} / ${fmt(media(ck7.map(c => c.dolorActividad).filter(x => x != null)), 1)}</td></tr>
      <tr><td>Confianza media</td><td class="n">${fmt(media(ck7.map(c => c.confianza).filter(x => x != null)), 1)}/10</td></tr>
      <tr><td>Marcha (último)</td><td class="n">${ck7.length && ultimo(ck7).cojera ? TXT.cojera[ultimo(ck7).cojera] : '—'}</td></tr>
      <tr><td>Sesiones de rehabilitación (14 días)</td><td class="n">${ses14.length}${dolSes != null ? ` · dolor medio ${fmt(dolSes, 1)}/10` : ''}</td></tr>
    </tbody></table></div>
    <div class="card"><h2>Fuerza y saltos (LSI)</h2><table class="tabla"><tbody>${Object.entries(PRUEBAS).map(([t, d]) => { const x = ultimaPrueba(t); if (!x) return ''; const l = lsiDe(x); return `<tr><td>${esc(d.nombre)}</td><td class="n">${d.tipo === 'sino' ? (x.valor === 'si' ? 'sin caída' : 'cae') : d.tipo === 'valor' ? fmt(x.valor) : `${fmt(x.op, 1)} / ${fmt(x.sana, 1)} ${d.unidad} · ${fmt(l)} %`} (${fCorta(x.fecha)})</td></tr>`; }).join('') || '<tr><td>Sin pruebas</td></tr>'}</tbody></table></div>
    ${incidencias(hace14).length ? `<div class="card"><h2>Incidencias (14 días)</h2>${vinetas(incidencias(hace14))}</div>` : ''}
    ${pesosActuales().length ? `<div class="card"><h2>Cargas actuales</h2><table class="tabla"><tbody>${pesosActuales().map(x => `<tr><td>${esc(x.nombre)}</td><td class="n">${esc(x.txt)} (${fCorta(x.fecha)})</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${S.checkins.filter(c => c.notas && c.fecha >= hace14).length ? `<div class="card"><h2>Notas</h2><ul style="margin:6px 0 0;padding-left:20px">${S.checkins.filter(c => c.notas && c.fecha >= hace14).map(c => `<li>${fCorta(c.fecha)}: ${esc(c.notas)}</li>`).join('')}</ul></div>` : ''}
  </div>`;
};
/* Lo que ha pasado: fallos, enganches, bloqueos, alarmas y ejercicios que dolieron por encima del tope */
function incidencias(desde) {
  const out = [];
  for (const c of S.checkins) if (c.fecha >= desde) { const t = [...(c.mecanico || []).map(m => TXT.mecanico[m]), ...(c.alertas || []).map(a => TXT.alertas[a])].filter(Boolean); if (t.length) out.push([c.fecha, t.join(', ').toLowerCase()]); }
  for (const x of S.sesiones) if (x.fecha >= desde) for (const y of x.ejercicios || []) if (numOk(y.dolor) && y.dolor > limiteDolor()) out.push([x.fecha, `${nombreEj(y.id).toLowerCase()} dolió ${y.dolor}/10`]);
  return out.sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 12).map(([f, t]) => `${fCorta(f)}: ${t}`);
}
function pesosActuales() {
  const v = new Map();
  for (const x of [...S.sesiones].reverse().slice(0, 30)) for (const y of x.ejercicios || []) if (!v.has(y.id) && (y.registro || []).some(r => r.kg > 0)) v.set(y.id, { nombre: nombreEj(y.id), txt: resumenRegistro(y.registro), fecha: x.fecha });
  return [...v.values()].slice(0, 10);
}
function textoInforme() {
  const p = S.perfil, f = faseActual(), ext = ultimaMov('ext'), flex = ultimaMov('flex'), der = ultimoDerrame();
  const ck7 = S.checkins.filter(c => c.fecha >= sumarDias(hoyISO(), -7));
  return [`Rochilla · rehabilitación${p.nombre ? ' de ' + p.nombre : ''} (${fLarga(hoyISO())})`, etiquetaTiempo(), `Fase: ${f.nombre}`,
    `Extensión: ${ext ? fmtExt(ext.ext) : '—'} · Flexión: ${flex ? fmt(flex.flex) + '°' : '—'}`,
    `Derrame: ${der ? GRADO_TXT[der.grado] : '—'}`,
    `Dolor medio 7 días (al moverse): ${fmt(media(ck7.map(c => c.dolorActividad).filter(x => x != null)), 1)}/10`,
    `Sesiones esta semana: ${sesionesSemana()}`,
    ...(frasesLimites().length ? [`Límites: ${frasesLimites().join('. ')}`] : []),
    ...(incidencias(sumarDias(hoyISO(), -14)).length ? ['Incidencias (14 días):', ...incidencias(sumarDias(hoyISO(), -14)).map(x => '- ' + x)] : []),
    ...(pesosActuales().length ? ['Cargas:', ...pesosActuales().slice(0, 6).map(x => `- ${x.nombre}: ${x.txt}`)] : [])].join('\n').replace(/\u00a0/g, ' ');
}

/* ---------- Hojas (formularios) ---------- */
/* Como en Bloom OS: la hoja sube con curva de cajón, el fondo queda inerte (no se toca ni se mueve), el foco entra
   en la hoja sin abrir el teclado, y al cerrarla baja deslizando y el foco vuelve a donde estaba. */
const sinMovimiento = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let cierreHojaT = null, entradaHojaT = null, focoAntesHoja = null;
function abrirHoja(html) {
  UI.sinGuardar = false;
  const h = $('#hoja');
  const cambiaContenido = !h.hidden && !h.classList.contains('saliendo');
  if (h.hidden || h.classList.contains('saliendo')) focoAntesHoja = document.activeElement;
  clearTimeout(cierreHojaT); cierreHojaT = null; h.classList.remove('saliendo');
  h.innerHTML = `<div class="panel" role="dialog" aria-modal="true" tabindex="-1"><div class="asa" aria-hidden="true"></div>${nombrarPierna(html)}</div>`;
  const panel = $('.panel', h);
  if (cambiaContenido) panel.style.animation = 'none';
  const t = $('h2', panel); if (t) { t.id = 'hoja-titulo'; panel.setAttribute('aria-labelledby', 'hoja-titulo'); }
  h.hidden = false; $('#app').inert = true;
  /* Mientras sube no recoge toques: el segundo toque de un doble toque no cierra la hoja ni pulsa nada de dentro */
  if (!cambiaContenido) { h.classList.add('entrando'); clearTimeout(entradaHojaT); entradaHojaT = setTimeout(() => h.classList.remove('entrando'), 320); }
  arrastrarParaCerrar(panel, [$('.asa', panel), $('.cab-panel', panel)].filter(Boolean));
  try { panel.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
}
function quitarHoja() {
  clearTimeout(cierreHojaT); cierreHojaT = null;
  const h = $('#hoja'); h.hidden = true; h.innerHTML = ''; h.classList.remove('saliendo', 'entrando');
}
/* Tocar fuera, arrastrar o Escape: si hay algo escrito sin guardar no se cierra (para eso está «Cerrar») */
function cerrarSuave() {
  if (UI.sinGuardar && $('#hoja .panel [data-accion^="guardar"]')) { avisar('Tienes cambios sin guardar. Guarda o pulsa Cerrar'); return false; }
  cerrarHoja(); return true;
}
function cerrarHoja() {
  pararGonio(); UI.sinGuardar = false;
  if (resolverConfirmar) { const r = resolverConfirmar; resolverConfirmar = null; r(false); }
  const h = $('#hoja');
  if (h.hidden || h.classList.contains('saliendo')) return;
  h.classList.add('saliendo'); $('#app').inert = false;
  const antes = focoAntesHoja; focoAntesHoja = null;
  if (antes?.isConnected && antes.focus) { try { antes.focus({ preventScroll: true }); } catch (e) { /* sin foco */ } }
  const panel = $('.panel', h);
  if (!panel || sinMovimiento() || document.hidden) return quitarHoja();
  panel.style.animation = 'none';
  panel.style.transition = 'transform 0.26s var(--ease-sheet)';
  void panel.offsetHeight;   /* parte de donde esté, también si viene de un arrastre */
  panel.style.transform = 'translateY(calc(100% + 24px))';
  cierreHojaT = setTimeout(quitarHoja, 280);
}
/* Bajar la hoja con el dedo (o el ratón) desde el asa o su cabecera: sigue al dedo, se resiste hacia arriba,
   y se cierra al pasar de 110 px o con un tirón rápido (más de 0,11 px/ms), como en Bloom OS. */
function arrastrarParaCerrar(panel, zonas) {
  let y0 = 0, t0 = 0, dy = 0, puntero = null;
  const empezar = e => {
    if (puntero != null || e.button > 0 || e.target.closest('button, a, input, select, textarea, label')) return;
    puntero = e.pointerId; y0 = e.clientY; t0 = performance.now(); dy = 0;
    panel.style.animation = 'none'; panel.style.transition = 'none';
    try { e.currentTarget.setPointerCapture(puntero); } catch (err) { /* sin captura */ }
  };
  const mover = e => {
    if (e.pointerId !== puntero) return;
    dy = e.clientY - y0;
    panel.style.transform = `translateY(${dy > 0 ? dy : -Math.sqrt(-dy) * 2}px)`;
  };
  const soltar = e => {
    if (e.pointerId !== puntero) return;
    puntero = null;
    const v = Math.abs(dy) / Math.max(1, performance.now() - t0);
    if ((dy > 110 || (dy > 16 && v > 0.11)) && cerrarSuave()) return;
    { panel.style.transition = 'transform 0.32s var(--ease-sheet)'; panel.style.transform = ''; }
  };
  for (const z of zonas) {
    z.addEventListener('pointerdown', empezar);
    z.addEventListener('pointermove', mover);
    z.addEventListener('pointerup', soltar);
    z.addEventListener('pointercancel', soltar);
  }
}
/* Confirmación dentro de la app (el visor de Claude no muestra confirm()). */
let resolverConfirmar = null;
function confirmar(texto, si = 'Sí, seguir', no = 'Cancelar', peligro = true) {
  return new Promise(res => {
    if (resolverConfirmar) resolverConfirmar(false);
    abrirHoja(`<div class="pila"><h2 style="margin-top:6px;text-wrap:balance">${esc(texto)}</h2><div class="rejilla-2"><button class="btn borde" data-accion="conf-no">${esc(no)}</button><button class="btn${peligro ? ' peligro' : ''}" data-accion="conf-si">${esc(si)}</button></div></div>`);
    resolverConfirmar = res;
  });
}
/* Dentro del visor de Claude (un marco) no se puede imprimir ni descargar archivos. */
const EMBEBIDA = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const avisoEmbebida = () => avisar('En esta vista de prueba no se pueden descargar ni imprimir archivos. Hazlo desde la app del PC.');

/* Chequeo: cuatro preguntas y nada marcado de antemano. Un chequeo sin tocar no se puede guardar, así que nunca cuenta
   como «sin dolor». Lo demás es opcional y va plegado. Las señales de alarma solo se preguntan tras la operación. */
const DIAS_ALERTAS = 42;
function hojaCheckin(fecha = hoyISO()) {
  const c = checkinDe(fecha) || {}, d = fechaOp() ? diasEntre(fechaOp(), fecha) : null, conAlertas = d != null && d >= 0 && d <= DIAS_ALERTAS || (c.alertas || []).length;
  const pideMarcha = c.cojera == null && criteriosDe(faseActual()).some(x => x.medida === 'sin_cojera') && !chequeosVigentes('cojera').some(x => x.fecha > sumarDias(fecha, -3));
  const marcha = `<div class="campo"><span class="etq">¿Cómo caminas?</span>${opciones('ck-co', Object.entries(TXT.cojera), c.cojera ?? null, true, false, true)}</div>`;
  const antesDe = UI.trasChequeo;
  abrirHoja(`${cabHoja(fecha === hoyISO() ? 'Chequeo de hoy' : `Chequeo del ${fLarga(fecha)}`)}<div class="pila" data-fecha="${fecha}" id="ck-form">
    ${antesDe ? '<p class="sub">Antes de empezar: con esto sabrás si hoy toca la sesión normal o una más suave.</p>' : ''}
    <div class="campo"><span class="etq">Dolor al moverte o caminar</span>${escala('ck-da', c.dolorActividad)}</div>
    <div class="campo"><span class="etq">Dolor en reposo</span>${escala('ck-dr', c.dolorReposo)}</div>
    <div class="campo"><span class="etq">Hinchazón</span>${opciones('ck-hi', TXT.hinchazon.map((t, i) => [String(i), i === 2 ? 'Bastante' : t]), c.hinchazon ?? null, true)}</div>
    <div class="campo"><span class="etq">¿Le ha pasado algo a la rodilla?</span><span class="ayuda">Si no, déjalo vacío.</span>${opciones('ck-me', Object.entries(TXT.mecanico), c.mecanico || [], false, true)}</div>
    ${conAlertas ? `<div class="campo"><span class="etq">¿Tienes algo de esto?</span><span class="ayuda">Son señales de alarma tras la operación. Si no, déjalo vacío.</span>${opciones('ck-al', Object.entries(TXT.alertas), c.alertas || [], false, true, false, true)}</div>` : ''}
    ${pideMarcha ? marcha : ''}
    <details class="mas-d"${c.notas || c.confianza != null || c.sueno != null ? ' open' : ''}><summary>Añadir más detalles</summary><div class="pila">
      ${pideMarcha ? '' : marcha}
      <div class="campo"><span class="etq">Confianza en la rodilla</span>${escala('ck-cf', c.confianza, 'Ninguna', 'Total')}</div>
      <div class="campo"><span class="etq">¿Cómo de normal funciona hoy?</span>${escala('ck-fu', c.funcion, 'No puedo hacer nada', 'Como antes')}</div>
      <div class="num-par"><div class="campo"><label for="ck-su">Horas de sueño</label><input id="ck-su" type="text" inputmode="decimal" value="${c.sueno != null ? esc(String(c.sueno).replace('.', ',')) : ''}"></div><div class="campo"><label for="ck-pa">Pasos</label><input id="ck-pa" type="text" inputmode="numeric" value="${c.pasos ?? ''}"></div></div>
      <div class="campo"><label for="ck-no">Nota para tu fisio</label><textarea id="ck-no">${esc(c.notas || '')}</textarea></div>
    </div></details>
    <div class="pie-h"><button class="btn ancho grande" data-accion="guardar-checkin">${antesDe ? 'Guardar y empezar la sesión' : 'Guardar'}</button>${antesDe ? '<button class="enlace" data-accion="sin-chequeo">Empezar sin chequeo</button>' : ''}</div>
  </div>`, true);
}
/* «Me duele» en mitad de un ejercicio */
function hojaDolor(n = null) {
  const { sa, e } = ejActual(); if (!e) return;
  const L = limiteDolor(), alt = !e.enVezDe && MAS_FACIL[e.id] && ejercicio(MAS_FACIL[e.id]), yaEsta = alt && listaSesion(sa).some(x => x.id === alt.id);
  const mal = n != null && n > L;
  abrirHoja(`${cabHoja('¿Cuánto te duele?')}<div class="pila">
    <div class="campo">${escala('dl-n', n, 'Nada', 'El peor', 'dolor-elegido')}</div>
    ${n == null ? `<p class="sub">Tu tope es ${L}/10${L < 5 ? ', más bajo por el menisco' : ''}.</p>` : `<div class="aviso-b ${mal ? 'ojo' : 'linea'}"><p>${mal ? `<b>Por encima de tu tope (${L}/10).</b> Deja este ejercicio por hoy. Queda apuntado y mañana lo tendré en cuenta.${n >= 7 ? ' Si ha sido un dolor brusco, ha crujido o se hincha, mira las señales de alarma.' : ''}` : `<b>Hasta ${L}/10 se puede seguir</b>, si mañana la rodilla no está peor. Queda apuntado.`}</p></div>
      ${mal ? '' : '<button class="btn ancho" data-accion="cerrar">Seguir con cuidado</button>'}
      ${alt && !yaEsta ? `<button class="btn ancho${mal ? '' : ' borde'}" data-accion="cambiar-ej" data-id="${esc(alt.id)}">Cambiar por uno más fácil <span>${esc(alt.nombre)}</span></button>` : ''}
      <button class="btn ancho${mal && !(alt && !yaEsta) ? '' : ' borde'}" data-accion="ej-saltar">Dejarlo por hoy</button>
      ${n >= 7 ? '<button class="enlace mal-t" data-ir="alarma">Señales de alarma</button>' : ''}`}
  </div>`);
}
/* Lo que se ha dicho con «Me duele», aunque luego se saltara o se cambiara el ejercicio */
const dolorApuntado = sa => [...Object.entries(sa.dolor || {}).filter(([id]) => !(sa.previos || []).some(x => x.id === id)).map(([id, n]) => ({ id, series: 0, dolor: n })), ...(sa.previos || []).filter(x => numOk(x.dolor))];
function hojaFinSesion() {
  const { sa, l: lista } = ejActual(); if (!sa) return;
  const hechos = lista.some(e => (sa.hechas[e.id] || 0) > 0) || (sa.previos || []).some(x => x.series > 0), dolio = dolorApuntado(sa).length;
  if (!hechos) return abrirHoja(`${cabHoja('No has marcado ninguna serie')}<div class="pila"><p>Si la guardo así, contaría como una sesión que no has hecho.</p><button class="btn ancho" data-accion="cerrar">Seguir con la sesión</button><button class="btn ancho borde" data-accion="descartar-sesion">${dolio ? 'Salir. Queda apuntado lo que dolió' : 'Salir sin guardar'}</button></div>`);
  const completos = lista.filter(e => (sa.hechas[e.id] || 0) >= (e.series || 1)).length, peor = Math.max(-1, ...Object.values(sa.dolor || {}));
  abrirHoja(`${cabHoja('Terminar la sesión')}<div class="pila">
    <p>${completos === lista.length ? 'Has hecho todos los ejercicios.' : `Llevas ${completos} de ${lista.length} ejercicios completos. Lo que no hayas hecho queda sin marcar.`}</p>
    <div class="campo"><span class="etq">¿Cuánto te ha dolido durante la sesión?</span>${escala('fs-d', peor >= 0 ? peor : null)}</div>
    <div class="campo"><label for="fs-n">Nota</label><input id="fs-n" type="text" placeholder="Opcional"></div>
    <button class="btn ancho grande" data-accion="guardar-sesion">Guardar la sesión</button></div>`, true);
}
/* El final de la sesión: lo que has hecho y lo que ayuda ahora */
function hojaHecho(ses) {
  const obj = objetivo(faseActual()), n = ses.tipo === 'rehab' ? (obj.periodo === 'hoy' ? sesionesEn('rehab', ses.fecha, ses.fecha) : sesionesSemana()) : null, series = ses.ejercicios.reduce((a, x) => a + x.series, 0);
  const dolio = ses.dolor > limiteDolor();
  abrirHoja(`<div class="pila hecho"><div class="escenario">${DIBUJOS.vivo(dolio ? 'frio' : (diasDesde() ?? 99) < 21 && S.perfil.situacion === 'operado' ? 'marcha' : 'andar')}</div>
    <div class="cabeza"><h2>${dolio ? 'Guardada. Hoy ha dolido' : 'Sesión hecha'}</h2><p>${series} ${series === 1 ? 'serie' : 'series'} en ${fmt(Math.max(1, ses.min))} min${n ? `. ${n >= obj.n ? (obj.periodo === 'hoy' ? 'Con esta has cumplido el día' : 'Con esta has cumplido la semana') : `Llevas ${n} de ${obj.n} ${obj.periodo === 'hoy' ? 'hoy' : 'esta semana'}`}` : ''}.</p></div>
    <p>${dolio ? `Ha pasado de tu tope (${limiteDolor()}/10). Frío, pierna en alto, y la próxima más suave.` : 'Si la notas caliente o hinchada, frío 15 minutos y pierna en alto.'}</p>
    <button class="btn ancho grande" data-accion="cerrar">Listo</button></div>`);
  DIBUJOS.mover();
}
function hojaMovilidad(pre = {}) {
  abrirHoja(`${cabHoja('Movilidad')}<div class="pila"><div class="card pila">
    ${campoFecha('mv-f')}
    <div class="campo"><label for="mv-e">Extensión (grados)</label><input id="mv-e" type="text" inputmode="decimal" value="${pre.ext != null ? Math.abs(pre.ext) : ''}" placeholder="0 = recta del todo">
      ${opciones('mv-hiper', [['falta', 'Le faltan para estar recta'], ['pasa', 'Pasa de recta']], pre.ext < 0 ? 'pasa' : 'falta', true)}</div>
    <div class="campo"><label for="mv-fl">Flexión (grados)</label><input id="mv-fl" type="text" inputmode="decimal" value="${pre.flex ?? ''}" placeholder="Por ejemplo, 95"></div>
    <div class="campo"><span class="etq">¿Quién la ha medido?</span>${opciones('mv-quien', [['yo', 'Yo'], ['fisio', 'Fisio o médico'], ['movil', 'El móvil']], pre.metodo || 'yo', true)}${S.perfil?.situacion === 'pendiente' ? '<span class="ayuda">Para dar por buena la extensión completa antes de operar cuenta la del fisio.</span>' : ''}</div>
    <div class="campo"><label for="mv-n">Nota</label><input id="mv-n" type="text" placeholder="Medido por mi fisio, con goniómetro…"></div>
    <div class="campo"><label for="mv-fs">Flexión de la rodilla sana (grados)</label><input id="mv-fs" type="text" inputmode="decimal" value="${S.perfil?.flexSana ?? ''}" placeholder="Basta medirla una vez"><span class="ayuda">Sirve para comparar: el objetivo es llegar al 95 % de la sana.</span></div>
  </div><button class="btn ancho" data-accion="guardar-mov" data-metodo="${pre.metodo || ''}">Guardar</button></div>`);
}
function hojaDerrame() {
  abrirHoja(`${cabHoja('Derrame')}<div class="pila"><div class="card pila">${campoFecha('dr-f')}
    <div class="campo"><span class="etq">Resultado de la prueba del barrido</span>${opciones('dr-g', GRADOS.map(g => [g, g === '0' ? '0' : g === 'traza' ? 'Traza' : g]), null, true)}</div>
    <p class="sub">0: no vuelve nada de líquido. Traza: una ola mínima. 1+: vuelve una ola pequeña. 2+: el líquido vuelve solo, sin barrer hacia abajo. 3+: tanto líquido que no se puede barrer.</p></div>
    <button class="btn ancho" data-accion="guardar-derrame">Guardar</button></div>`);
}
function hojaPerimetro() {
  const ult = ultimo(S.perimetros);
  const fila = (id, etq, v) => `<div class="campo"><span class="etq">${etq}</span><div class="num-par"><div class="campo"><label for="${id}-o">Operada (cm)</label><input id="${id}-o" type="text" inputmode="decimal" step="0.1"></div><div class="campo"><label for="${id}-s">Sana (cm)</label><input id="${id}-s" type="text" inputmode="decimal" step="0.1" value="${v ?? ''}"></div></div></div>`;
  abrirHoja(`${cabHoja('Perímetros')}<div class="pila"><div class="card pila">${campoFecha('pe-f')}
    <p class="sub">Con una cinta métrica, de pie o en la cama con la pierna estirada y relajada. Rellena lo que midas.</p>
    ${fila('pe-r', 'Rodilla, a la altura de la rótula', ult?.rodilla?.sana)}
    ${S.ajustes.posicionesMuslo.map(pos => fila('pe-m' + pos, `Muslo, ${pos} cm por encima de la rótula`, ult?.muslo?.[pos]?.sana)).join('')}
  </div><button class="btn ancho" data-accion="guardar-perimetro">Guardar</button></div>`);
}
function hojaPrueba(tipo) {
  const d = PRUEBAS[tipo]; let cuerpo = '';
  if (d.tipo === 'sino') cuerpo = `<div class="campo"><span class="etq">Boca arriba, al levantar la pierna estirada, ¿la rodilla se mantiene recta?</span>${opciones('pr-v', [['si', 'Sí, sin caer'], ['no', 'No, se dobla']], null, true)}</div>`;
  else if (d.tipo === 'valor') cuerpo = `<div class="campo"><label for="pr-val">Puntuación (0-${d.max})</label><input id="pr-val" type="text" inputmode="decimal" min="0" max="${d.max}"></div>`;
  else cuerpo = `<div class="num-par"><div class="campo"><label for="pr-o">Operada (${d.unidad})</label><input id="pr-o" type="text" inputmode="decimal" step="0.1"></div><div class="campo"><label for="pr-s">Sana (${d.unidad})${d.soloOp ? ', opcional' : ''}</label><input id="pr-s" type="text" inputmode="decimal" step="0.1"></div></div>${d.min ? `<p class="sub">Mínimo de referencia (Melbourne): ${d.min} ${d.unidad}.</p>` : ''}${d.salto ?'<p class="sub">Haz 2-3 intentos válidos con cada pierna y apunta el mejor. Empieza siempre por la sana.</p>' : ''}${d.menorMejor ? '<p class="sub">Aquí menos segundos es mejor.</p>' : ''}`;
  abrirHoja(`${cabHoja(esc(d.nombre))}<div class="pila"><div class="card pila">${campoFecha('pr-f')}${cuerpo}</div><button class="btn ancho" data-accion="guardar-prueba" data-tipo="${tipo}">Guardar</button></div>`);
}
function hojaCarrera() {
  abrirHoja(`${cabHoja('Carrera')}<div class="pila"><div class="card pila">${campoFecha('ca-f')}
    <div class="num-par"><div class="campo"><label for="ca-km">Kilómetros</label><input id="ca-km" type="text" inputmode="decimal" step="0.01"></div><div class="campo"><label for="ca-min">Minutos</label><input id="ca-min" type="text" inputmode="decimal"></div></div>
    <div class="campo"><span class="etq">Tipo</span>${opciones('ca-t', [['intervalos', 'Andar y correr'], ['continua', 'Seguida']], 'intervalos', true)}</div>
    ${deslizador('ca-d', 'Dolor después', 0, 0, 10, 'Nada', 'El peor')}
    <div class="campo"><label for="ca-n">Nota</label><input id="ca-n" type="text" placeholder="1 min corriendo, 1 andando × 10…"></div>
  </div><button class="btn ancho" data-accion="guardar-carrera">Guardar</button></div>`);
}
function hojaEjercicio() {
  abrirHoja(`${cabHoja('Ejercicio de tu fisio')}<div class="pila"><div class="card pila">
    <div class="campo"><label for="ej-n">Nombre</label><input id="ej-n" type="text" placeholder="Puente de glúteo con banda"></div>
    <div class="num-par"><div class="campo"><label for="ej-s">Series</label><input id="ej-s" type="number" inputmode="numeric" value="3"></div><div class="campo"><label for="ej-r">Repeticiones</label><input id="ej-r" type="number" inputmode="numeric" value="10"></div></div>
    <div class="campo"><label for="ej-seg">Segundos por repetición (si es de aguantar)</label><input id="ej-seg" type="number" inputmode="numeric" placeholder="Opcional"></div>
    <div class="campo"><label for="ej-d">Cómo se hace</label><textarea id="ej-d" placeholder="Lo que te haya explicado"></textarea></div>
  </div><button class="btn ancho" data-accion="guardar-ejercicio">Añadir a mi sesión</button></div>`);
}
/* Apuntar una serie (peso, repeticiones o tiempo, esfuerzo) y la nota del ejercicio. n = 0: solo la nota. */
function hojaSerie(n) {
  const sa = S.sesionActual; if (!sa) return;
  const e = listaSesion(sa)[sa.idx]; if (!e) return;
  const rg = registroDe(sa, e), cant = cantidadDe(e), total = e.series || 1;
  const campoNota = `<div class="campo"><label for="rs-nota">Nota del ejercicio${cant ? ' (opcional)' : ''}</label><input id="rs-nota" type="text" autocomplete="off" value="${esc(rg.nota || '')}" placeholder="Cómo te ha ido, qué has notado…"></div>`;
  if (!cant || !n) return abrirHoja(`${cabHoja('Nota')}<div class="pila"><p class="nota-seccion">${esc(e.nombre)}</p><div class="card pila">${campoNota}</div><button class="btn ancho" data-accion="guardar-serie" data-n="0">Guardar la nota</button></div>`);
  const actual = rg.s?.[n] || null, ult = historialEj(e, 1)[0];
  const deUlt = ult?.registro.length ? (ult.registro.find(r => r.n === n) || ultimo(ult.registro)) : null;
  const previa = actual || rg.s?.[n - 1] || deUlt || {};
  const c = CANTIDAD[cant];
  const valor = previa[cant] ?? planDe(e) ?? (cant === 'seg' ? 30 : 10);
  const kg = previa.kg;
  abrirHoja(`${cabHoja(`Serie ${n} de ${total}`)}<div class="pila">
    <p class="nota-seccion" style="margin-top:-6px">${esc(e.nombre)}${ult?.registro.length ? ` · la última vez (${fCorta(ult.fecha)}): ${esc(resumenRegistro(ult.registro))}` : ''}</p>
    <div class="card pila">
      ${conPeso(e) ? `<div class="campo"><label for="rs-kg">Peso (kg)</label><input id="rs-kg" type="text" inputmode="decimal" autocomplete="off" value="${kg != null ? esc(String(kg).replace('.', ',')) : ''}" placeholder="Vacío o 0 si es sin peso"></div>` : ''}
      ${paso('rs-c', c.etq, valor, 0, c.max, c.paso)}
      <div class="campo"><span class="etq">Esfuerzo (opcional)</span><span class="ayuda">${esc(P.rpeTxt || '')}${e.rpe ? ` Orientativo aquí: ${esc(e.rpe)}.` : ''}</span><div class="rpe-op">${opciones('rs-rpe', Array.from({ length: 11 }, (_, i) => [String(i), String(i)]), actual?.rpe ?? null, false, false, true)}</div></div>
      ${campoNota}
    </div>
    <button class="btn ancho" data-accion="guardar-serie" data-n="${n}">Guardar la serie ${n}</button>
    ${actual ? `<button class="enlace" data-accion="borrar-serie" data-n="${n}" style="align-self:center;color:var(--bad)">Borrar lo apuntado en esta serie</button>` : ''}
  </div>`);
}

/* ---------- Medir con el móvil (sensores) ---------- */
let gon = null;
function hojaGonio() {
  abrirHoja(`${cabHoja('Medir con el móvil')}<div class="pila">
    <div class="card"><p><b>1.</b> Apoya el móvil a lo largo del <b>muslo</b>, por el lado de fuera, con la pantalla hacia fuera y la parte de arriba hacia la cadera.</p><p style="margin-top:8px"><b>2.</b> Quieto, pulsa «Fijar el muslo».</p><p style="margin-top:8px"><b>3.</b> Ponlo igual (mismo lado, misma orientación) a lo largo de la <b>espinilla</b> y pulsa «Medir».</p><p class="sub" style="margin-top:8px">Error típico de unos 5°. Sirve para seguir la tendencia; la medida buena es la del goniómetro de tu fisio. Necesita abrir la app desde su dirección https.</p></div>
    <div class="card" style="text-align:center"><div class="crono" id="gon-angulo">—</div><div class="sub" id="gon-estado">Pulsa «Activar sensores»</div></div>
    <button class="btn ancho" data-accion="gon" id="gon-btn">Activar sensores</button>
    <div class="rejilla-2" id="gon-guardar" hidden><button class="btn claro" data-accion="gon-guardar" data-campo="flex">Guardar como flexión</button><button class="btn claro" data-accion="gon-guardar" data-campo="ext">Guardar como extensión</button></div>
  </div>`);
}
const anguloEntre = (a, b) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const n = Math.hypot(...a) * Math.hypot(...b); return Math.acos(Math.max(-1, Math.min(1, d / n))) * 180 / Math.PI; };
function onMotion(e) {
  const a = e.accelerationIncludingGravity; if (!gon || !a || a.x == null) return;
  const k = 0.15, g = gon.g || [a.x, a.y, a.z];
  gon.g = [g[0] + k * (a.x - g[0]), g[1] + k * (a.y - g[1]), g[2] + k * (a.z - g[2])];
  if (!gon.recibido) { gon.recibido = true; gon.fase = 'fijar'; pintarGonio(); }
  if (gon.ref && gon.fase === 'medir') { const el = $('#gon-angulo'); if (el) el.textContent = Math.round(anguloEntre(gon.ref, gon.g)) + '°'; }
}
function pintarGonio(msg) {
  const btn = $('#gon-btn'), est = $('#gon-estado'); if (!btn) return;
  const t = { fijar: ['Fijar el muslo', 'Móvil en el muslo y pulsa'], medir: ['Medir', 'Ahora en la espinilla, igual de orientado'], hecho: ['Repetir', 'Medida tomada'] }[gon?.fase] || ['Activar sensores', ''];
  btn.textContent = t[0]; est.textContent = msg || t[1];
  $('#gon-guardar').hidden = gon?.fase !== 'hecho';
}
async function accionGonio() {
  if (!gon || !gon.recibido) {
    if (typeof DeviceMotionEvent === 'undefined') return pintarGonio('Este dispositivo no tiene sensores de movimiento.');
    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      try { if (await DeviceMotionEvent.requestPermission() !== 'granted') return pintarGonio('Sin permiso para usar los sensores.'); }
      catch (err) { return pintarGonio('Abre la app desde su dirección https para poder usar los sensores.'); }
    }
    gon = { g: null, ref: null, fase: 'esperando' };
    window.addEventListener('devicemotion', onMotion);
    setTimeout(() => { if (gon && !gon.recibido) pintarGonio('No llegan datos de los sensores. En el ordenador no funciona: hazlo desde el móvil.'); }, 1500);
    return;
  }
  if (gon.fase === 'fijar') { gon.ref = [...gon.g]; gon.fase = 'medir'; }
  else if (gon.fase === 'medir') { gon.valor = Math.round(anguloEntre(gon.ref, gon.g)); gon.fase = 'hecho'; $('#gon-angulo').textContent = gon.valor + '°'; navigator.vibrate?.(60); }
  else if (gon.fase === 'hecho') { gon.ref = null; gon.fase = 'fijar'; $('#gon-angulo').textContent = '—'; }
  pintarGonio();
}
function pararGonio() { if (gon) { window.removeEventListener('devicemotion', onMotion); gon = null; } }

/* ---------- Acciones ---------- */
const ACC = {};
ACC.cerrar = () => cerrarHoja();
ACC.volver = () => volver();
ACC['conf-si'] = () => { const r = resolverConfirmar; resolverConfirmar = null; cerrarHoja(); r?.(true); };
ACC['conf-no'] = () => cerrarHoja();
ACC['guardar-perfil'] = () => {
  const sit = leerOpcion('situacion'), rodilla = leerOpcion('rodilla');
  if (!rodilla) return falta('rodilla', 'Elige qué rodilla');
  if (!sit) return falta('situacion', 'Dime en qué punto estás');
  const antes = S.perfil, faseId = (P.rutas[sit] || []).length ? $('#f-fase').value : null;
  /* Lo que se sabe solo tras operar (menisco cosido o recortado) no se pregunta aquí, así que se conserva */
  const extras = sit === 'operado' ? (antes?.extras || []) : [...leerMulti('extras'), ...(antes?.extras || []).filter(x => !EXTRAS_ANTES.includes(x))];
  S.perfil = {
    ...(antes || {}), nombre: leerTxt('f-nombre'), rodilla, ligamento: leerOpcion('ligamento') || 'lca', extras,
    situacion: sit, fechaLesion: $('#f-lesion').value || null, fechaOperacion: sit === 'conservador' ? null : $('#f-op').value || null,
    injerto: antes?.injerto || 'nose', deporte: leerTxt('f-deporte'), faseId, creado: antes?.creado || hoyISO(),
  };
  if (sit === 'operado' && !S.perfil.fechaOperacion) { S.perfil = antes; return falta('f-op', 'Pon la fecha de la operación'); }
  if (!antes || antes.faseId !== faseId) S.perfil.faseDesde = hoyISO();
  if (antes && (antes.faseId !== faseId || antes.situacion !== sit)) { S.sesionActual = null; UI.pruebas = null; }
  guardar(); avisar(antes ? 'Perfil guardado' : 'Plan listo');
  ir(sit === 'operado' && !S.perfil.operacion ? 'operacion' : 'hoy', sit === 'operado' && !S.perfil.operacion ? 'push' : undefined);
};
/* Señala el campo que falta y lo trae a la vista */
function falta(id, texto) {
  avisar(texto);
  const el = ($(`[data-grupo="${id}"]`) || $('#' + id))?.closest('.campo'); if (!el) return;
  el.classList.add('falta'); el.scrollIntoView({ block: 'center', behavior: sinMovimiento() ? 'auto' : 'smooth' }); setTimeout(() => el.classList.remove('falta'), 2200);
}
ACC['guardar-operacion'] = async () => {
  const p = S.perfil, f = $('#op-f').value, h = hoyISO();
  if (!fechaValida(f) || f > h) return falta('op-f', 'Revisa la fecha de la operación');
  const men = leerOpcion('op-men'), carga = leerOpcion('op-carga'), topeF = leerOpcion('op-flexl'), flex = topeF === 'si' ? leerNum('op-flex') : null, rod = leerOpcion('op-rod');
  if (topeF === 'si' && flex == null) return falta('op-flex', 'Pon los grados');
  if (flex != null && (flex < 0 || flex > 150)) return falta('op-flex', 'Revisa los grados');
  const nueva = p.situacion !== 'operado';
  const o = { menisco: men, carga, cargaHasta: $('#op-carga-h').value || null, flexLimite: topeF, flexMax: flex, flexHasta: flex != null ? $('#op-flex-h').value || null : null, rodillera: rod == null ? null : rod === 'si', rodilleraHasta: $('#op-rod-h').value || null, telefono: leerTxt('op-tel') || null, apuntado: h };
  /* El menisco «roto o posible» de antes deja de valer: ahora manda lo que hicieron. Si no se sabe, se trata como cosido
     (lo más prudente) hasta que lo diga el informe. */
  const extras = [...leerMulti('op-ext')];
  if (men === 'reparado') extras.push('menisco_reparado');
  if (men === 'quitado') extras.push('menisco_quitado');
  if (men === 'nose' || (men == null && (tiene('menisco_roto') || p.operacion?.meniscoDuda))) o.meniscoDuda = true;
  Object.assign(p, { situacion: 'operado', fechaOperacion: f, injerto: leerOpcion('op-inj') || 'nose', extras, operacion: o });
  if (nueva) { p.faseId = P.rutas.operado[0]; p.faseDesde = h; S.sesionActual = null; UI.pruebas = null; const sug = faseSugerida('operado', f, null); if (sug && sug !== p.faseId && diasEntre(f, h) > 21 && await confirmar(`Han pasado ${Math.floor(diasEntre(f, h) / 7)} semanas. ¿Empiezo por «${P.fases[sug].nombre}»?`, 'Sí', 'Desde el principio', false)) p.faseId = sug; }
  guardar(); avisar(nueva ? 'Plan de después de la operación listo' : 'Guardado'); ir('hoy');
};
ACC['quitar-limite'] = el => {
  const o = S.perfil.operacion, k = el.dataset.k; if (!o) return;
  if (k === 'carga') { o.carga = 'libre'; o.cargaHasta = null; } if (k === 'flex') { o.flexMax = null; o.flexHasta = null; o.flexLimite = 'no'; } if (k === 'rodillera') { o.rodillera = false; o.rodilleraHasta = null; }
  guardar(); avisar('Quitado. El plan se ha actualizado'); pintar(true);
};
ACC.prep = el => { const k = 'prep.' + el.dataset.id; if (S.manuales[k]) delete S.manuales[k]; else S.manuales[k] = hoyISO(); guardar(); pintar(true); };
ACC.cuidado = el => {
  const h = hoyISO(), l = S.cuidados[h] || [], id = el.dataset.id;
  S.cuidados[h] = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; guardar(); pintar(true);
};
ACC['abrir-checkin'] = el => { UI.trasChequeo = null; hojaCheckin(el?.dataset?.fecha || hoyISO()); };
ACC['guardar-checkin'] = () => {
  const h = $('#ck-form')?.dataset.fecha || hoyISO(), prev = checkinDe(h), n = g => { const v = leerOpcion(g); return v == null ? null : +v; };
  const da = n('ck-da'), dr = n('ck-dr'), hi = n('ck-hi');
  if (da == null) return falta('ck-da', 'Dime cuánto te duele al moverte');
  if (dr == null) return falta('ck-dr', 'Dime cuánto te duele en reposo');
  if (hi == null) return falta('ck-hi', 'Dime cómo está de hinchada');
  const c = { id: prev?.id || uid(), fecha: h, dolorReposo: dr, dolorActividad: da, hinchazon: hi, cojera: leerOpcion('ck-co'), mecanico: leerMulti('ck-me'), alertas: $('[data-grupo="ck-al"]') ? leerMulti('ck-al') : (prev?.alertas || []), confianza: n('ck-cf'), funcion: n('ck-fu'), sueno: leerNum('ck-su'), agua: prev?.agua ?? null, pasos: leerNum('ck-pa'), notas: leerTxt('ck-no') };
  S.checkins = S.checkins.filter(x => x.fecha !== h); insertar(S.checkins, c);
  const tras = UI.trasChequeo; UI.trasChequeo = null; cerrarHoja();
  const sem = h === hoyISO() ? semaforo() : null;
  if (tras && !sem?.alerta) return empezarSesion(tras.tipo, tras.extra, tras.corta);
  if (sem?.alerta && UI.ruta !== 'hoy') ir('hoy'); else pintar(!sem?.alerta);
  if (!sem?.alerta) avisar(sem ? `Guardado. ${sem.titulo}` : 'Chequeo guardado');
};
ACC['sin-chequeo'] = () => { const t = UI.trasChequeo; UI.trasChequeo = null; cerrarHoja(); if (t) empezarSesion(t.tipo, t.extra, t.corta); };
ACC['checkin-otro-dia'] = () => abrirHoja(`${cabHoja('Chequeo de otro día')}<div class="pila"><div class="card pila">${campoFecha('ck-otro', sumarDias(hoyISO(), -1))}</div><button class="btn ancho" data-accion="checkin-fecha">Seguir</button></div>`);
ACC['checkin-fecha'] = () => { UI.trasChequeo = null; const f = $('#ck-otro').value; hojaCheckin(fechaValida(f) && f <= hoyISO() ? f : hoyISO()); };
ACC['borrar-checkin'] = async el => {
  if (!(await confirmar(`¿Borrar el chequeo del ${fLarga(el.dataset.fecha)}?`))) return;
  S.checkins = S.checkins.filter(x => x.fecha !== el.dataset.fecha); guardar(); pintar(true);
};
ACC['seg-sesion'] = el => { UI.segSesion = el.dataset.v; pintar(true); };
ACC['ocultar-ej'] = el => { S.ocultos[el.dataset.id] = true; guardar(); avisar('Quitado de tu sesión'); pintar(true); };
ACC['mostrar-ej'] = el => { delete S.ocultos[el.dataset.id]; guardar(); pintar(true); };
ACC['ver-ocultos'] = () => { UI.verOcultos = !UI.verOcultos; pintar(true); };
ACC['nuevo-ejercicio'] = () => hojaEjercicio();
ACC['guardar-ejercicio'] = () => {
  const nombre = leerTxt('ej-n'); if (!nombre) return avisar('Ponle un nombre');
  const s = leerNum('ej-s') || 1, r = leerNum('ej-r'), seg = leerNum('ej-seg');
  S.misEjercicios.push({ id: 'mio-' + uid(), nombre, series: s, reps: r, seg, desc: leerTxt('ej-d'), dosis: `${s} × ${r || ''}${seg ? ` · aguanta ${seg} s` : ''}`.replace(' × ·', ' ·') });
  guardar(); cerrarHoja(); avisar('Añadido a tu sesión'); pintar(true);
};
ACC['borrar-mio'] = async el => { if (!(await confirmar('¿Borrar este ejercicio?'))) return; S.misEjercicios = S.misEjercicios.filter(e => e.id !== el.dataset.id); guardar(); pintar(true); };
/* La sesión a medias que se puede seguir hoy (la de hace días ya no) */
const enCursoDe = (tipo, extra) => mismaSesion(S.sesionActual, tipo, extra) ? S.sesionActual : null;
const mismaSesion = (sa, tipo, extra) => sa && sa.tipo === tipo && (sa.extra || null) === (extra || null) && diasEntre(sa.fecha, hoyISO()) <= 1;
ACC['empezar-sesion'] = el => {
  const tipo = el.dataset.tipo, extra = el.dataset.extra || null, corta = !!el.dataset.corta;
  encenderSonido();
  /* Antes de la primera sesión del día, el chequeo: es lo que decide si toca normal, suave o solo movilidad */
  if (!mismaSesion(S.sesionActual, tipo, extra) && tipo === 'rehab' && !checkinDe(hoyISO())) { UI.trasChequeo = { tipo, extra, corta }; return hojaCheckin(); }
  empezarSesion(tipo, extra, corta);
};
function empezarSesion(tipo, extra = null, corta = false) {
  const hoyS = semaforo(), sem = tipo === 'rehab' ? hoyS : null;
  if (hoyS?.alerta) { avisar('Hoy no: mira antes las señales de alarma'); return ir('alarma'); }
  /* Una sesión a medias del mismo tipo se sigue, aunque haya pasado la medianoche; se queda con su fecha. */
  if (mismaSesion(S.sesionActual, tipo, extra)) {
    if (sem?.nivel === 'rojo' && !S.sesionActual.suave) { S.sesionActual.suave = true; S.sesionActual.idx = 0; guardar(); }
  } else {
    const f = faseActual();
    S.sesionActual = { id: uid(), tipo, fecha: hoyISO(), inicio: Date.now(), faseId: f.id, idx: 0, hechas: {}, registro: {}, dolor: {}, cambios: {}, saltados: {} };
    if (extra) S.sesionActual.extra = extra;
    if (corta) S.sesionActual.corta = true;
    if (sem?.nivel === 'rojo') S.sesionActual.suave = true;
    if (tipo === 'rehab' && (f.calentamiento || []).length) S.sesionActual.conCal = true;
    guardar();
  }
  ir('guiada');
}
/* ---------- Botones de la sesión guiada ---------- */
ACC['g-contar'] = () => { encenderSonido(); empezarCuenta(); };
ACC['g-pausa'] = () => { const g = UI.g; if (!g) return; if (g.pausa) { g.inicio += ahora() - g.pausa; g.pausa = null; } else { g.pausa = ahora(); if (VOZ.hay) speechSynthesis.cancel(); } pintarGuiada(); };
ACC['g-mas'] = () => { if (UI.g?.modo === 'descanso') { UI.g.fin += 30000; UI.g.total += 30; tictac(true); } };
ACC['g-ya'] = () => { encenderSonido(); finDescanso(); };
ACC['g-hecha'] = () => { encenderSonido(); clearInterval(UI.reloj); UI.g = null; serieHecha(); };
ACC.voz = () => { S.ajustes.voz = !S.ajustes.voz; if (!S.ajustes.voz && VOZ.hay) speechSynthesis.cancel(); guardar(); pintarCabecera(UI.ruta); avisar(S.ajustes.voz ? 'Voz encendida' : 'Voz apagada'); if (S.ajustes.voz) decir('Voz encendida'); };
ACC['me-duele'] = () => { if (UI.g?.modo === 'cuenta' && !UI.g.pausa) ACC['g-pausa'](); else if (UI.g?.modo === 'descanso') { pararCrono(); pintarGuiada(); } hojaDolor(ejActual().sa?.dolor?.[ejActual().e?.id] ?? null); };
ACC['dolor-elegido'] = el => { const { sa, e } = ejActual(); if (!e) return; const n = +el.dataset.valor; sa.dolor = sa.dolor || {}; sa.dolor[e.id] = Math.max(n, sa.dolor[e.id] || 0) === n ? n : n; guardar(); hojaDolor(n); };
ACC['cambiar-ej'] = el => {
  const { sa, e } = ejActual(); if (!e) return cerrarHoja();
  sa.cambios = sa.cambios || {}; sa.cambios[e.id] = el.dataset.id;
  /* Lo que ya se había hecho del original no se pierde: se guarda aparte */
  if ((sa.hechas[e.id] || 0) > 0 || numOk(sa.dolor?.[e.id])) { sa.previos = sa.previos || []; sa.previos.push({ id: e.id, series: sa.hechas[e.id] || 0, ...(numOk(sa.dolor?.[e.id]) ? { dolor: sa.dolor[e.id] } : {}) }); }
  pararCrono(); guardar(); cerrarHoja(); pintar(); avisar('Cambiado por hoy');
};
ACC['ej-saltar'] = () => {
  const { sa, l, e } = ejActual(); if (!e) return cerrarHoja();
  if ((sa.hechas[e.id] || 0) < (e.series || 1)) { sa.saltados = sa.saltados || {}; sa.saltados[e.id] = true; }
  pararCrono(); guardar(); cerrarHoja();
  if (sa.idx >= l.length - 1) return hojaFinSesion();
  ACC['ej-sig']();
};
ACC['descartar-sesion'] = () => { const sa = S.sesionActual, d = sa ? dolorApuntado(sa) : []; pararCrono(); S.sesionActual = null;
  if (d.length) insertar(S.sesiones, { id: sa.id, fecha: sa.fecha, tipo: 'dolor', faseId: sa.faseId, min: 0, ejercicios: d, dolor: null, nota: '' });
  guardar(); cerrarHoja(); ir('hoy', 'atras'); };
ACC['ver-sesion'] = el => hojaSesionHecha(el.dataset.id);
ACC['guardar-sesion-hecha'] = el => { const s = S.sesiones.find(x => x.id === el.dataset.id); if (s) { const d = leerOpcion('sh-d'); s.dolor = d == null ? null : +d; s.nota = leerTxt('sh-n'); guardar(); } cerrarHoja(); avisar('Guardado'); pintar(true); };
ACC['borrar-sesion'] = async el => { if (!(await confirmar('¿Borrar esta sesión? No se puede deshacer.', 'Borrar'))) return; S.sesiones = S.sesiones.filter(x => x.id !== el.dataset.id); guardar(); avisar('Sesión borrada'); pintar(true); };
ACC.lugar = el => { S.ajustes.lugar = el.dataset.v === 'casa' ? 'casa' : 'gimnasio'; guardar(); pintar(true); };
ACC['ver-tec'] = el => { UI.tec[el.dataset.id] = !UI.tec[el.dataset.id]; pintar(true); };
ACC['anotar-serie'] = el => hojaSerie(+el.dataset.n || 0);
ACC['guardar-serie'] = el => {
  const sa = S.sesionActual; if (!sa) return cerrarHoja();
  const e = listaSesion(sa)[sa.idx]; if (!e) return cerrarHoja();
  const n = +el.dataset.n || 0, cant = cantidadDe(e);
  if (!esObj(sa.registro)) sa.registro = {};
  const rg = esObj(sa.registro[e.id]) ? sa.registro[e.id] : (sa.registro[e.id] = { s: {} });
  if (!esObj(rg.s)) rg.s = {};
  let r = null;
  if (cant && n >= 1) {
    const kg = conPeso(e) ? leerNum('rs-kg') : null, v = leerPaso('rs-c'), rpe = leerOpcion('rs-rpe');
    if (kg != null && (kg < 0 || kg > 500)) return avisar('Revisa el peso');
    r = {};
    if (kg != null) r.kg = kg;
    if (v != null) r[cant] = v;
    if (rpe != null) r.rpe = +rpe;
  }
  const nota = leerTxt('rs-nota');
  if (nota) rg.nota = nota; else delete rg.nota;
  if (r) { rg.s[n] = r; sa.hechas[e.id] = Math.max(sa.hechas[e.id] || 0, n); }
  guardar(); cerrarHoja(); avisar(r ? `Serie ${n} apuntada` : 'Nota guardada'); pintar(true);
  if (r && sa.hechas[e.id] === (e.series || 1)) navigator.vibrate?.(40);
};
ACC['borrar-serie'] = el => {
  const sa = S.sesionActual, e = sa && listaSesion(sa)[sa.idx]; if (!e) return cerrarHoja();
  const rg = sa.registro?.[e.id]; if (rg?.s) delete rg.s[+el.dataset.n];
  guardar(); cerrarHoja(); avisar('Borrado'); pintar(true);
};
ACC.serie = el => {
  const sa = S.sesionActual, e = listaSesion(sa)[sa.idx]; const n = +el.dataset.n;
  sa.hechas[e.id] = (sa.hechas[e.id] || 0) >= n ? n - 1 : n; guardar(); pintar(true);
  if (sa.hechas[e.id] === (e.series || 1)) navigator.vibrate?.(40);
};
ACC['ej-sig'] = () => { S.sesionActual.idx++; guardar(); pararCrono(); pintar(false, 'push'); };
ACC['ej-ant'] = () => { S.sesionActual.idx = Math.max(0, S.sesionActual.idx - 1); guardar(); pararCrono(); pintar(false, 'pop'); };
ACC['terminar-sesion'] = () => { pararCrono(); pintarGuiada(); hojaFinSesion(); };
ACC['guardar-sesion'] = () => {
  const { sa, l: lista } = ejActual(); if (!sa) return cerrarHoja();
  const d = leerOpcion('fs-d'); if (d == null) return falta('fs-d', 'Dime cuánto te ha dolido');
  const dolor = +d;
  /* Por ejercicio: series hechas y, si se apuntó, el registro de cada serie, la nota, el dolor y si fue la variante de casa */
  const ejercicios = lista.map(e => {
    const o = { id: e.id, series: sa.hechas[e.id] || 0 }, rg = registroDe(sa, e);
    const regs = Object.entries(rg.s || {}).map(([k, r]) => ({ n: +k, ...sanearSerie(r) })).filter(r => r.n >= 1).sort((a, b) => a.n - b.n);
    if (regs.length) o.registro = regs;
    if (rg.nota) o.nota = rg.nota;
    if (e.enCasa) o.lugar = 'casa';
    if (numOk(sa.dolor?.[e.id])) o.dolor = sa.dolor[e.id];
    if (sa.saltados?.[e.id] && !o.series) o.saltado = true;
    return o;
  }).concat(sa.previos || []);
  const min = Math.min(240, Math.round((Date.now() - sa.inicio) / 60000));
  const ses = { id: sa.id, fecha: sa.fecha, tipo: sa.tipo, faseId: sa.faseId, min, ejercicios, dolor, nota: leerTxt('fs-n') };
  if (sa.extra) ses.extra = sa.extra;
  if (sa.corta) ses.corta = true;
  if (sa.suave) ses.suave = true;
  S.sesionActual = null; insertar(S.sesiones, ses); pararCrono();
  ir(sa.tipo === 'fuerza' ? 'sesion' : 'hoy', 'raiz'); hojaHecho(ses);
};
ACC.manual = el => {
  const f = faseActual(), k = claveManual(f.id, el.dataset.id);
  if (S.manuales[k]) delete S.manuales[k]; else S.manuales[k] = hoyISO();
  guardar(); pintar(true);
};
ACC.avanzar = async el => {
  const f = faseActual(), sig = siguienteFase(); if (!sig) return;
  if (el.dataset.forzar && !(await confirmar(`¿Pasar a «${sig.nombre}» aunque no cumplas todos los criterios?`))) return;
  const ef = estadoFase(f);
  S.evaluaciones.push({ fecha: hoyISO(), de: f.id, a: sig.id, cumplidos: ef.ok, total: ef.total, forzado: !!el.dataset.forzar });
  S.perfil.faseId = sig.id; S.perfil.faseDesde = hoyISO(); S.sesionActual = null; UI.pruebas = null; guardar();
  avisar(`Ahora estás en ${sig.nombre}`); ir('hoy');
};
ACC.retroceder = async () => {
  const r = ruta(), i = r.indexOf(faseActual().id); if (i <= 0) return;
  if (!(await confirmar(`¿Volver a «${P.fases[r[i - 1]].nombre}»?`))) return;
  S.perfil.faseId = r[i - 1]; S.perfil.faseDesde = hoyISO(); S.sesionActual = null; guardar(); ir('hoy');
};
/* Día de pruebas */
ACC['hacer-pruebas'] = el => { UI.pruebas = { pasos: pasosPrueba(!!el.dataset.todas), i: 0 }; ir('pruebas'); };
const pasoPrueba = () => UI.pruebas && UI.pruebas.i >= 1 ? UI.pruebas.pasos[UI.pruebas.i - 1] : null;
function moverPrueba(d) {
  const dp = UI.pruebas; if (!dp) return pintar();
  const i = Math.max(0, Math.min(dp.pasos.length, dp.i + d));
  if (i === dp.i) return pintar(true);
  dp.i = i; NAVEG.scroll[hashActual()] = 0; pintar(false, d > 0 ? 'push' : 'pop');
}
ACC['pruebas-sig'] = () => moverPrueba(1);
ACC['pruebas-ant'] = () => moverPrueba(-1);
ACC['prueba-apuntar'] = () => { const p = pasoPrueba(); if (p) abrirPaso(p.id); };
ACC['prueba-manual'] = el => {
  const id = el.dataset.id; if (!id) return;
  const k = claveManual(faseActual().id, id);
  if (el.dataset.si) S.manuales[k] = hoyISO(); else delete S.manuales[k];
  guardar(); avisar(el.dataset.si ? 'Marcada como cumplida' : 'Apuntado: todavía no');
  moverPrueba(1);
};
ACC['pruebas-fin'] = () => {
  const dp = UI.pruebas, f = faseActual();
  const n = dp ? dp.pasos.filter(p => apuntadoHoy(p.id) || (p.criterio && S.manuales[claveManual(f.id, p.criterio.id)] === hoyISO())).length : 0;
  UI.pruebas = null;
  if (dp?.pasos.length) avisar(n ? `Pruebas apuntadas hoy: ${n} de ${dp.pasos.length}` : 'Hoy no has apuntado ninguna prueba');
  volver('evaluar');
};
ACC['fase-manual'] = async () => {
  const v = $('#aj-fase').value; if (v === S.perfil.faseId) return avisar('Ya estás en esa fase');
  const r = ruta(), sube = r.indexOf(v) > r.indexOf(S.perfil.faseId), ef = estadoFase();
  if (!(await confirmar(`¿Pasar a «${P.fases[v].nombre}»?${sube && ef.ok < ef.total ? ` Te faltan ${ef.total - ef.ok} criterios de la fase actual: hazlo solo si te lo ha dicho tu fisio.` : ''}`, 'Cambiar', 'Cancelar', false))) return pintar(true);
  S.evaluaciones.push({ fecha: hoyISO(), de: S.perfil.faseId, a: v, cumplidos: ef.ok, total: ef.total, forzado: true, manual: true });
  S.perfil.faseId = v; S.perfil.faseDesde = hoyISO(); S.sesionActual = null; UI.pruebas = null; guardar(); avisar('Fase cambiada'); pintar(true);
};
ACC['nueva-mov'] = () => hojaMovilidad();
ACC['guardar-mov'] = el => {
  const e0 = leerNum('mv-e'), flex = leerNum('mv-fl'), fs = leerNum('mv-fs');
  const ext = e0 == null ? null : (leerOpcion('mv-hiper') === 'pasa' ? -Math.abs(e0) : Math.abs(e0));
  if (fs != null && fs > 90 && fs <= 170 && fs !== S.perfil.flexSana) { S.perfil.flexSana = fs; guardar(); }
  if (ext == null && flex == null) { if (fs != null) { cerrarHoja(); avisar('Flexión de la sana guardada'); pintar(true); return; } return avisar('Pon al menos un valor'); }
  if (flex != null && (flex < 0 || flex > 170)) return avisar('La flexión debe estar entre 0 y 170°');
  if (ext != null && (ext < -20 || ext > 60)) return avisar('Revisa la extensión');
  insertar(S.movilidad, { id: uid(), fecha: $('#mv-f').value || hoyISO(), ext, flex, nota: leerTxt('mv-n'), metodo: leerOpcion('mv-quien') || el.dataset.metodo || null });
  cerrarHoja(); avisar('Medida guardada'); pintar(true);
};
ACC.gonio = () => hojaGonio();
ACC.gon = () => accionGonio();
ACC['gon-guardar'] = el => { const v = gon?.valor; pararGonio(); hojaMovilidad({ [el.dataset.campo]: v, metodo: 'movil' }); };
ACC['nuevo-derrame'] = () => hojaDerrame();
ACC['guardar-derrame'] = () => { const g = leerOpcion('dr-g'); if (g == null) return avisar('Elige un resultado'); insertar(S.derrame, { id: uid(), fecha: $('#dr-f').value || hoyISO(), grado: g }); cerrarHoja(); avisar('Guardado'); pintar(true); };
ACC['nuevo-perimetro'] = () => hojaPerimetro();
ACC['guardar-perimetro'] = () => {
  const par = id => ({ op: leerNum(id + '-o'), sana: leerNum(id + '-s') });
  const rodilla = par('pe-r'); const muslo = {};
  S.ajustes.posicionesMuslo.forEach(pos => { const m = par('pe-m' + pos); if (m.op || m.sana) muslo[pos] = m; });
  if (!rodilla.op && !Object.keys(muslo).length) return avisar('Rellena al menos una medida');
  insertar(S.perimetros, { id: uid(), fecha: $('#pe-f').value || hoyISO(), rodilla, muslo });
  cerrarHoja(); avisar('Guardado'); pintar(true);
};
ACC['nueva-prueba'] = el => hojaPrueba(el.dataset.tipo);
ACC['guardar-prueba'] = el => {
  const t = el.dataset.tipo, d = PRUEBAS[t]; const p = { id: uid(), fecha: $('#pr-f').value || hoyISO(), tipo: t };
  if (d.tipo === 'sino') { p.valor = leerOpcion('pr-v'); if (!p.valor) return avisar('Elige una respuesta'); }
  else if (d.tipo === 'valor') { p.valor = leerNum('pr-val'); if (p.valor == null) return avisar('Pon la puntuación'); }
  else { p.op = leerNum('pr-o'); p.sana = leerNum('pr-s'); if (!p.op || (!p.sana && !d.soloOp)) return avisar(d.soloOp ? 'Pon el resultado de la operada' : 'Pon las dos piernas'); }
  insertar(S.pruebas, p); cerrarHoja(); avisar('Guardado'); pintar(true);
};
ACC['nueva-carrera'] = () => hojaCarrera();
ACC['guardar-carrera'] = () => {
  const km = leerNum('ca-km'); if (!km) return avisar('Pon los kilómetros');
  insertar(S.carreras, { id: uid(), fecha: $('#ca-f').value || hoyISO(), km, min: leerNum('ca-min'), tipo: leerOpcion('ca-t'), dolor: leerNum('ca-d'), nota: leerTxt('ca-n') });
  cerrarHoja(); avisar('Carrera guardada'); pintar(true);
};
ACC.borrar = async el => {
  if (!(await confirmar('¿Borrar este registro?'))) return;
  S[el.dataset.lista] = S[el.dataset.lista].filter(x => x.id !== el.dataset.id); guardar(); pintar(true);
};
ACC['sel-foto'] = el => {
  const id = el.dataset.id, s = UI.fotosSel;
  UI.fotosSel = s.includes(id) ? s.filter(x => x !== id) : [...s, id].slice(-2); pintar(true);
};
ACC['limpiar-sel'] = () => { UI.fotosSel = []; pintar(true); };
ACC['borrar-foto'] = async el => {
  if (!(await confirmar('¿Borrar esta foto?'))) return;
  await FotosDB.del(el.dataset.id); fotoAlServidor(el.dataset.id, null, true);
  S.fotos = S.fotos.filter(f => f.id !== el.dataset.id); UI.fotosSel = []; guardar(); pintar(true);
};
ACC['guardar-pos'] = () => {
  const v = $('#aj-pos').value.split(/[,;\s]+/).map(num).filter(x => x != null && x > 0 && x < 40);
  if (!v.length) return avisar('Pon al menos una posición, por ejemplo 10');
  S.ajustes.posicionesMuslo = [...new Set(v)].slice(0, 3); guardar(); avisar('Guardado');
};
ACC.recordatorio = async el => {
  if (EMBEBIDA) return avisoEmbebida();
  const n = +el.dataset.n || 1, horas = Array.from({ length: n }, (_, i) => $('#aj-h' + i)?.value || HORAS_REC[i]);
  S.ajustes.horas = horas; guardar();
  const d = sumarDias(hoyISO(), 1).replace(/-/g, ''), ahoraU = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = horas.flatMap((h, i) => {
    const [hh, mm] = h.split(':').map(Number), fin = hh * 60 + mm + 20, t = n > 1 ? `Rochilla: ${ORDINAL[i].toLowerCase()} sesión` : 'Rochilla: chequeo y sesión';
    return ['BEGIN:VEVENT', `UID:${uid()}@rochilla`, `DTSTAMP:${ahoraU}`, `DTSTART:${d}T${z2(hh)}${z2(mm)}00`, `DTEND:${d}T${z2(Math.floor(Math.min(fin, 1439) / 60))}${z2(Math.min(fin, 1439) % 60)}00`, 'RRULE:FREQ=DAILY', `SUMMARY:${t}`, 'DESCRIPTION:Abre Rochilla', 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${t}`, 'END:VALARM', 'END:VEVENT'];
  });
  const r = await compartirArchivo(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Rochilla//ES', ...ev, 'END:VCALENDAR'].join('\r\n')], { type: 'text/calendar' }), 'recordatorio-rochilla.ics');
  if (r === 'hecho') avisar('Ábrelo con el calendario para añadirlo');
};
ACC.interruptor = el => { const k = el.dataset.k; if (!['voz', 'descanso'].includes(k)) return; S.ajustes[k] = S.ajustes[k] === false; guardar(); pintar(true); };
/* La app no manda nada por su cuenta: abre WhatsApp con el texto escrito y ella elige a quién */
const abrirWhatsApp = t => window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
ACC.opinar = () => abrirHoja(`${cabHoja('¿Qué cambiarías?')}<div class="pila"><div class="campo"><label for="op-txt">Cuéntalo con tus palabras</label><textarea id="op-txt" rows="5" placeholder="Me lío con…, echo de menos…, esto no funciona…"></textarea><span class="ayuda">Se abre WhatsApp con el texto y eliges a quién mandarlo. No se envían tus datos de la rodilla.</span></div><button class="btn ancho grande" data-accion="guardar-opinion">Mandar por WhatsApp</button></div>`);
ACC['guardar-opinion'] = () => { const t = leerTxt('op-txt'); if (!t) return falta('op-txt', 'Escribe algo antes'); abrirWhatsApp(`Rochilla (${fCorta(hoyISO())}, pantalla: ${TITULOS[UI.ruta] || UI.ruta}): ${t}`); cerrarHoja(); };
ACC['informe-wa'] = () => abrirWhatsApp(textoInforme());
ACC.exportar = async () => {
  if (EMBEBIDA) return avisoEmbebida();
  const datos = JSON.parse(JSON.stringify(S)); datos.sesionActual = null; datos.exportado = new Date().toISOString();
  if (S.fotos.length) { datos.fotosDatos = {}; for (const f of S.fotos) { const b = await FotosDB.get(f.id).catch(() => null); if (b) datos.fotosDatos[f.id] = await blobADataURL(b); } }
  const blob = new Blob([JSON.stringify(datos)], { type: 'application/json' }), nombre = `rochilla-${hoyISO()}.json`;
  UI.copia = { blob, nombre };
  const r = await compartirArchivo(blob, nombre);
  if (r === 'bloqueado') return abrirHoja(`${cabHoja('La copia está lista')}<div class="pila"><p>Guárdala donde la encuentres: Archivos, tu correo o un chat contigo.</p><button class="btn ancho grande" data-accion="copia-lista">Guardar la copia</button></div>`);
  copiaHecha(r);
};
ACC['copia-lista'] = async () => { const c = UI.copia; if (!c) return cerrarHoja(); const r = await compartirArchivo(c.blob, c.nombre); cerrarHoja(); copiaHecha(r); };
function copiaHecha(r) {
  if (r !== 'hecho') return avisar('No se ha guardado ninguna copia');
  S.ultimaCopia = hoyISO(); UI.copia = null; guardar(); avisar('Copia guardada'); pintar(true);
}
ACC['borrar-todo'] = async () => {
  if (!(await confirmar('Se borrarán todos tus datos de este dispositivo. ¿Seguro?'))) return;
  if (!(await confirmar('Última confirmación: no se puede deshacer si no tienes copia.'))) return;
  try { localStorage.removeItem(CLAVE); } catch (e) { /* nada que borrar */ }
  await FotosDB.clear().catch(() => {}); S = estadoVacio();
  if (UI.servidor) guardar(); /* el PC guarda copias diarias en datos/copias por si acaso */
  ir('bienvenida');
};
ACC.imprimir = () => EMBEBIDA ? avisoEmbebida() : window.print();

/* ---------- Archivos ---------- */
const blobADataURL = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
/* Devuelve 'hecho', 'cancelado' (se ha cerrado la ventana de compartir) o 'bloqueado' (el navegador pide otro toque) */
async function compartirArchivo(blob, nombre) {
  const file = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: nombre }); return 'hecho'; }
    catch (e) { if (e.name === 'AbortError') return 'cancelado'; if (e.name === 'NotAllowedError') return 'bloqueado'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  return 'hecho';
}
async function reducirImagen(file, max = 1280) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
  } finally { URL.revokeObjectURL(url); }
}
document.addEventListener('change', async e => {
  if (e.target.id === 'foto-input' && e.target.files[0]) {
    try {
      const blob = await reducirImagen(e.target.files[0]); const id = uid();
      await FotosDB.put(id, blob); fotoAlServidor(id, blob); insertar(S.fotos, { id, fecha: hoyISO() }); avisar('Foto guardada'); pintar(true);
    } catch (err) { avisar('No se ha podido guardar la foto'); }
  }
  if (e.target.id === 'importar-input' && e.target.files[0]) {
    try {
      const datos = JSON.parse(await e.target.files[0].text());
      if (!('perfil' in datos) || !Array.isArray(datos.checkins)) throw new Error('formato');
      const fotos = datos.fotosDatos || {}; delete datos.fotosDatos;
      const lista = Array.isArray(datos.fotos) ? datos.fotos : [], sinFoto = []; for (const f of lista) if (!fotos[f.id] && !(await FotosDB.get(f.id).catch(() => null))) sinFoto.push(f.id);
      const hayAlgo = !!S.perfil, avisoFotos = sinFoto.length ? ` No lleva ${sinFoto.length === 1 ? 'una foto' : `${sinFoto.length} fotos`}: ${sinFoto.length === 1 ? 'esa' : 'esas'} no se ${sinFoto.length === 1 ? 'puede' : 'pueden'} recuperar.` : '';
      if ((hayAlgo || avisoFotos) && !(await confirmar(`Copia del ${datos.exportado ? fLarga(datos.exportado.slice(0, 10)) : 'archivo'}.${hayAlgo ? ' Sustituirá los datos actuales.' : ''}${avisoFotos} ¿Seguir?`, 'Recuperar', 'Cancelar', false))) { e.target.value = ''; return; }
      try { localStorage.setItem(CLAVE + '.antes-de-importar', JSON.stringify(S)); } catch (e2) { /* sin espacio: se sigue */ }
      for (const [id, durl] of Object.entries(fotos)) { const b = await (await fetch(durl)).blob(); await FotosDB.put(id, b); fotoAlServidor(id, b); }
      datos.fotos = lista.filter(f => !sinFoto.includes(f.id));
      S = sanear(datos); S.ultimaCopia = (datos.exportado || '').slice(0, 10) || S.ultimaCopia; guardar(); avisar('Copia recuperada'); ir('hoy', 'raiz');
    } catch (err) { avisar('Ese archivo no es una copia de Rochilla'); e.target.value = ''; }
  }
  if (e.target.matches('#f-op, #f-lesion')) actualizarFormPerfil();
  if (e.target.id === 'f-fase') e.target.dataset.tocado = '1';
});

/* ---------- Motor de la sesión guiada ---------- */
const ahora = () => Date.now();
const VOZ = { hay: 'speechSynthesis' in window, elegida: null };
function decir(t, urgente = true) {
  if (!S.ajustes.voz || !VOZ.hay || !t) return;
  try {
    if (urgente) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'es-ES'; u.rate = 1.02;
    VOZ.elegida = VOZ.elegida || speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)).sort((a, b) => (/ES/.test(b.lang) - /ES/.test(a.lang)) || (b.localService - a.localService))[0] || null;
    if (VOZ.elegida) u.voice = VOZ.elegida;
    speechSynthesis.speak(u);
  } catch (e) { /* sin voz */ }
}
/* El iPhone solo deja sonar lo que se ha encendido dentro de un toque: se hace en el primer «Empezar» */
let audioCtx = null;
function encenderSonido() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    if (VOZ.hay && S.ajustes.voz && !VOZ.lista) { VOZ.lista = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  } catch (e) { /* sin sonido */ }
}
function pitido(f = 880, dur = 0.35) {
  try {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime;
    o.frequency.value = f; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.start(t); o.stop(t + dur);
  } catch (e) { /* sin sonido */ }
}
/* Pantalla encendida mientras dura la sesión (Android, y en iPhone desde iOS 18.4 en la app del icono) */
const DESPIERTA = { s: null, pedida: false };
async function mantenerDespierta(si) {
  if (!('wakeLock' in navigator)) return;
  if (!si) { try { await DESPIERTA.s?.release(); } catch (e) { /* ya suelta */ } DESPIERTA.s = null; return; }
  if (DESPIERTA.s || DESPIERTA.pedida || document.hidden) return;
  DESPIERTA.pedida = true;
  try { const s = await navigator.wakeLock.request('screen'); DESPIERTA.s = s; s.addEventListener('release', () => { if (DESPIERTA.s === s) DESPIERTA.s = null; }); if (UI.ruta !== 'guiada') mantenerDespierta(false); }
  catch (e) { /* batería baja o sin permiso */ }
  finally { DESPIERTA.pedida = false; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && UI.ruta === 'guiada') { mantenerDespierta(true); tictac(); } });

function pararCrono() { UI.g = null; clearInterval(UI.reloj); UI.reloj = null; if (VOZ.hay) { try { speechSynthesis.cancel(); } catch (e) { /* sin voz */ } } }
function empezarCuenta() {
  const { e } = ejActual(); if (!e) return;
  UI.g = { modo: 'cuenta', ej: e.id, pasos: pasosSerie(e), inicio: ahora(), i: -1, pausa: null, seg: null };
  arrancarReloj();
}
function arrancarReloj() { clearInterval(UI.reloj); UI.reloj = setInterval(tictac, 200); pintarGuiada(); }
const ETQ_PASO = { prepara: 'Prepárate', aguanta: 'Aguanta', suelta: 'Suelta', cambia: 'Cambia de lado' };
function anunciar(p, primera) {
  if (p.t === 'prepara') { decir(`Serie ${(S.sesionActual?.hechas[UI.g.ej] || 0) + 1}. Prepárate`); return; }
  if (p.t === 'aguanta') { pitido(880); decir(p.lados > 1 || p.n === 1 ? 'Empieza' : `${p.k}. Aguanta`); return; }
  if (p.t === 'suelta') { pitido(587, 0.25); decir('Suelta'); return; }
  if (p.t === 'cambia') { pitido(587); decir('Cambia de lado'); return; }
  if (p.t === 'rep') { decir(String(p.k)); }
}
/* Un latido: mira la hora, decide en qué paso va y actualiza el número. forzar = se acaba de repintar la zona */
function tictac(forzar = false) {
  const g = UI.g; if (!g || UI.ruta !== 'guiada') return;
  const num = $('#g-num');
  if (g.modo === 'descanso') {
    const q = Math.max(0, Math.ceil((g.fin - ahora()) / 1000));
    if (num && (forzar === true || q !== g.seg)) num.textContent = relojTxt(q);
    if (q !== g.seg) { if (q === 10 && g.total > 20) decir('Diez segundos'); g.seg = q; }
    if (q <= 0) finDescanso();
    return;
  }
  let t = ((g.pausa || ahora()) - g.inicio) / 1000, i = 0;
  while (i < g.pasos.length && t >= g.pasos[i].s) { t -= g.pasos[i].s; i++; }
  if (i >= g.pasos.length) return serieHecha();
  const p = g.pasos[i], q = Math.max(1, Math.ceil(p.s - t));
  if (i !== g.i) { g.i = i; g.seg = null; anunciar(p); forzar = true; }
  if (forzar === true) {
    const que = $('#g-que');
    if (que) que.textContent = g.pausa ? 'En pausa' : p.t === 'rep' ? `Repeticiones: ${p.n}` : p.t === 'aguanta' && p.lados > 1 ? `Aguanta. Lado ${p.k} de 2` : p.t === 'aguanta' && p.n > 1 ? `Aguanta, ${p.k} de ${p.n}` : ETQ_PASO[p.t];
    $('#g-zona')?.setAttribute('data-paso', p.t);
  }
  if (num) num.textContent = p.t === 'rep' ? p.k : relojTxt(q);
  if (q !== g.seg) {
    g.seg = q;
    if (!g.pausa && p.t === 'aguanta' && p.s >= 20) { if (q <= 3) decir(String(q)); else if (p.s >= 60 && q === Math.round(p.s / 2)) decir('Vas por la mitad'); }
  }
}
function serieHecha() {
  const { sa, l, e } = ejActual(); if (!e) return pararCrono();
  const series = e.series || 1, n = Math.min(series, (sa.hechas[e.id] || 0) + 1);
  sa.hechas[e.id] = n; if (sa.saltados) delete sa.saltados[e.id];
  guardar(); navigator.vibrate?.(60); pitido(988, 0.5);
  if (n < series) {
    const s = S.ajustes.descanso === false ? 0 : descansoDe(e);
    if (s) { UI.g = { modo: 'descanso', ej: e.id, fin: ahora() + s * 1000, total: s, seg: null }; decir(`Serie hecha. Descansa ${s} segundos`); return arrancarReloj(); }
    decir('Serie hecha'); UI.g = null; clearInterval(UI.reloj);
  } else {
    UI.g = null; clearInterval(UI.reloj);
    const sig = l[sa.idx + 1]; decir(sig ? `Ejercicio hecho. Siguiente: ${sig.nombre}` : 'Ejercicio hecho. Has terminado');
  }
  pintarGuiada(); pintarTramos();
}
/* Al acabar el descanso, si la app lleva la cuenta la siguiente serie arranca sola: no hace falta tocar el móvil */
function finDescanso() {
  const { e } = ejActual(); clearInterval(UI.reloj); UI.g = null; pitido(880);
  if (e && formaDe(e).tipo !== 'libre' && $('#hoja').hidden) return empezarCuenta();
  decir(e ? `Serie ${(S.sesionActual.hechas[e.id] || 0) + 1}` : ''); pintarGuiada();
}
function pintarTramos() { const { sa, l } = ejActual(); $$('.g-tramos i').forEach((el, i) => { const x = l[i]; if (x) el.className = i === sa.idx ? 'ahora' : (sa.hechas[x.id] || 0) >= (x.series || 1) ? 'si' : sa.saltados?.[x.id] || (sa.hechas[x.id] || 0) > 0 ? 'medio' : ''; }); }

/* ---------- Avisos ---------- */
let avisoT = null;
function avisar(t) { const el = $('#aviso'); el.textContent = t; el.classList.add('ver'); clearTimeout(avisoT); avisoT = setTimeout(() => el.classList.remove('ver'), 2600); }

/* ---------- Ponerla en la pantalla de inicio ----------
   En el iPhone, el icono y Safari guardan los datos por separado, y Safari puede borrar los suyos tras 7 días sin abrir la
   web. Por eso se explica antes de rellenar nada: lo que se apunte desde el icono se queda en el icono. */
const ES_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const INSTALADA = () => !!navigator.standalone || !!window.matchMedia?.('(display-mode: standalone)').matches;
const FALTA_INSTALAR = () => (ES_IOS || !!UI.instalar) && !INSTALADA() && !EMBEBIDA;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); UI.instalar = e; if (UI.ruta === 'instalar' || UI.ruta === 'hoy') pintar(true); });
VISTAS.instalar = () => {
  const datos = S.perfil && (S.checkins.length || S.sesiones.length || S.movilidad.length);
  const pasos = ES_IOS
    ? [['Toca Compartir', `Es el cuadrado con la flecha hacia arriba ${ico('compartir', 18)}. Si no lo ves, está dentro de los tres puntos de abajo.`], ['Elige «Añadir a pantalla de inicio»', 'Baja un poco en la lista hasta encontrarlo y pulsa Añadir.'], ['Ábrela desde el icono nuevo', 'Y rellena tus datos allí, no aquí.']]
    : [['Abre el menú del navegador', 'Los tres puntos de arriba.'], ['Elige «Instalar aplicación»', 'O «Añadir a pantalla de inicio».'], ['Ábrela desde el icono nuevo', '']];
  return `<div class="pila">${cabeza('Primero, ponla en tu móvil', ES_IOS ? 'Lo que apuntes desde el icono se queda guardado. En Safari se puede borrar solo si pasas una semana sin entrar.' : 'Así se abre como una app y funciona sin conexión.')}
    <div class="escenario instalar-e"><img src="iconos/icono-192.png" alt="" width="96" height="96"><b>Rochilla</b></div>
    <ol class="pasos">${pasos.map(([t, x]) => `<li><b>${t}</b>${x ? `<span>${x}</span>` : ''}</li>`).join('')}</ol>
    ${datos ? `<div class="aviso-b linea"><p><b>Ya has apuntado cosas aquí.</b> Guarda una copia y, desde el icono, elige «Tengo una copia» para no perderlas.</p><button class="btn peq borde" data-accion="exportar">Guardar</button></div>` : ''}
    <div class="pie">${UI.instalar ? '<button class="btn ancho grande" data-accion="instalar">Instalar Rochilla</button>' : ''}<button class="btn ancho borde" data-accion="seguir-navegador">Seguir aquí de momento</button></div></div>`;
};
ACC.instalar = async () => { const e = UI.instalar; if (!e) return; UI.instalar = null; try { await e.prompt(); await e.userChoice; } catch (err) { /* cancelado */ } pintar(); };
ACC['seguir-navegador'] = () => ir(S.perfil ? 'hoy' : 'bienvenida', 'raiz');

/* ---------- Navegación ----------
   Como una app: cuatro pestañas raíz y subpantallas que entran desde la derecha con «Volver» en la cabecera.
   Rutas por # con guion («progreso-movilidad»): el visor de Claude solo admite #nombre sencillo, sin barras.
   NAVEG.pila lleva las pantallas por las que se ha entrado; solo se vuelve con history.back() cuando la anterior
   es de la app (así nunca se sale del visor ni de la app por error). */
const TITULOS = { hoy: 'Hoy', sesion: 'Sesión', progreso: 'Progreso', aprender: 'Aprender', articulo: 'Aprender', ajustes: 'Ajustes', evaluar: 'Avanzar de fase', guiada: 'Sesión', informe: 'Informe', alarma: 'Señales de alarma', bienvenida: 'Rochilla', pruebas: 'Día de pruebas', ejercicio: 'Ejercicio', historial: 'Sesiones hechas', operacion: 'Operación', preparar: 'Preparar la operación', instalar: 'Rochilla' };
const NAV = { hoy: 'hoy', evaluar: 'hoy', alarma: 'hoy', sesion: 'sesion', guiada: 'sesion', ejercicio: 'sesion', historial: 'progreso', operacion: 'hoy', preparar: 'hoy', instalar: 'hoy', progreso: 'progreso', informe: 'progreso', aprender: 'aprender', articulo: 'aprender', pruebas: 'hoy' };
const RAIZ = ['hoy', 'sesion', 'progreso', 'aprender'];
const PADRE = { evaluar: 'hoy', alarma: 'hoy', ajustes: 'hoy', guiada: 'sesion', articulo: 'aprender', informe: 'progreso', bienvenida: 'ajustes', pruebas: 'evaluar', ejercicio: 'sesion', historial: 'progreso', operacion: 'hoy', preparar: 'hoy', instalar: 'hoy', progreso: 'progreso' };
const ETQ_VOLVER = { hoy: 'Hoy', sesion: 'Sesión', progreso: 'Progreso', aprender: 'Aprender', ajustes: 'Ajustes', evaluar: 'Fase', alarma: 'Alarmas', informe: 'Informe', articulo: 'Artículo', bienvenida: 'Perfil', guiada: 'Sesión', pruebas: 'Pruebas', ejercicio: 'Ejercicio', historial: 'Sesiones', operacion: 'Operación', preparar: 'Preparar', instalar: 'Instalar' };
const rutaDe = h => { const g = String(h).indexOf('-'); return g < 0 ? String(h) : String(h).slice(0, g); };
const hashActual = () => decodeURIComponent(location.hash.replace(/^#/, '')) || 'hoy';
const NAVEG = { pila: [hashActual()], modo: null, actual: null, scroll: {}, atrasT: null };

/* modo: 'push' (subpantalla), 'raiz' (cambiar de pestaña), 'reemplazar' (selector dentro de la pantalla), 'atras' */
function ir(destino, modo) {
  modo = modo || (!S.perfil || RAIZ.includes(destino) ? 'raiz' : 'push');
  if (location.hash === '#' + destino) { pintar(); return; }
  if (NAVEG.actual != null) NAVEG.scroll[NAVEG.actual] = $('#vista').scrollTop;
  NAVEG.modo = modo;
  if (modo !== 'push') {
    try { history.replaceState(history.state, '', location.href.replace(/#.*$/, '') + '#' + destino); alCambiarHash(); return; }
    catch (e) { /* si el visor no deja reescribir la dirección, se navega normal */ }
  }
  location.hash = destino;
}
function volver(respaldo) {
  const p = NAVEG.pila;
  if (p.length > 1) {
    NAVEG.scroll[NAVEG.actual] = $('#vista').scrollTop;
    NAVEG.modo = 'pop';
    const antes = location.hash, destino = p[p.length - 2];
    history.back();
    clearTimeout(NAVEG.atrasT);
    NAVEG.atrasT = setTimeout(() => { if (location.hash === antes && NAVEG.modo === 'pop') { NAVEG.modo = null; p.pop(); ir(destino, 'atras'); } }, 400);
    return;
  }
  ir(respaldo || PADRE[UI.ruta] || 'hoy', 'atras');
}
function alCambiarHash() {
  clearTimeout(NAVEG.atrasT);
  const h = hashActual(), p = NAVEG.pila, modo = NAVEG.modo; NAVEG.modo = null;
  let dir;
  if (modo === 'raiz') { NAVEG.pila = [h]; dir = 'tab'; }
  else if (modo === 'atras') { NAVEG.pila = [h]; dir = 'pop'; }
  else if (modo === 'reemplazar') { p[p.length - 1] = h; dir = 'reemplazar'; }
  else if (modo === 'push') { p.push(h); dir = 'push'; }
  else if (p.length > 1 && p[p.length - 2] === h) { p.pop(); dir = 'pop'; }   /* «atrás» del navegador o de Android */
  else if (modo === 'pop') { NAVEG.pila = [h]; dir = 'pop'; }
  else { p.push(h); dir = 'push'; }
  pararCrono(); cerrarHoja(); pintar(false, dir);
}
window.addEventListener('hashchange', alCambiarHash);

function pintarCabecera(r) {
  const p = NAVEG.pila, conPerfil = !!S.perfil;
  const atras = (conPerfil && (p.length > 1 || !RAIZ.includes(hashActual()))) || r === 'instalar' && p.length > 1;
  const dest = p.length > 1 ? rutaDe(p[p.length - 2]) : (PADRE[r] || 'hoy');
  const bt = $('#volver');
  if (!bt || !$('#cabecera')) return;
  bt.hidden = !atras;
  if (atras) { $('#volver-txt').textContent = ETQ_VOLVER[dest] || 'Atrás'; bt.setAttribute('aria-label', `Volver a ${ETQ_VOLVER[dest] || 'la pantalla anterior'}`); }
  const der = $('#top-der'), g = r === 'guiada';
  der.innerHTML = g ? `<button class="icono-btn" type="button" data-accion="voz" aria-pressed="${!!S.ajustes.voz}" aria-label="Voz">${ico(S.ajustes.voz ? 'voz' : 'mudo', 22)}</button><button class="texto-btn" type="button" data-accion="terminar-sesion">Terminar</button>` : conPerfil && !atras ? `<button class="icono-btn" data-ir="ajustes" type="button" aria-label="Ajustes">${ico('ajustes', 22)}</button>` : '';
  const { sa, l } = g ? ejActual() : {};
  $('#titulo').textContent = r === 'bienvenida' && conPerfil ? 'Tu perfil' : g && sa ? `${sa.idx + 1} de ${l.length}` : r === 'progreso' && SECC_PROG[hashActual().slice(9)] || TITULOS[r] || 'Rochilla';
  $('#cabecera').classList.toggle('sub', atras);
  $('#cabecera').classList.toggle('fijo', g || r === 'pruebas');
}
/* Cabecera con cristal en cuanto hay algo debajo; el título grande pasa a la cabecera cuando se esconde bajo ella */
function actualizarCompacto() {
  const main = $('#vista'), top = $('#cabecera');
  if (!main || !top) return;
  top.classList.toggle('con-scroll', main.scrollTop > 2);
  const h1 = $('.pantalla h1', main);
  const compacto = h1 ? h1.getBoundingClientRect().bottom <= top.getBoundingClientRect().bottom - 2 : main.scrollTop > 24;
  top.classList.toggle('compacto', compacto);
}
/* Entrada de cada pantalla: corta y desde donde tiene sentido (las subpantallas, desde la derecha; al volver, desde
   la izquierda; al cambiar de pestaña, un fundido). Con «reducir movimiento», solo el fundido. */
function animarEntrada(dir) {
  const el = $('#vista > .pantalla'); if (!el?.animate || document.hidden) return;
  const quieto = sinMovimiento();
  const desde = quieto ? 'none' : dir === 'push' ? 'translateX(28px)' : dir === 'pop' ? 'translateX(-28px)' : 'translateY(6px)';
  el.animate([{ opacity: 0, transform: desde }, { opacity: 1, transform: 'none' }], { duration: quieto ? 140 : dir === 'push' || dir === 'pop' ? 280 : 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
}
/* Antes de operar no hay «pierna operada»: en las pantallas (no en los artículos) se dice «lesionada» */
const nombrarPierna = (html, r) => S.perfil?.situacion === 'operado' || ['articulo', 'alarma', 'preparar', 'operacion', 'bienvenida'].includes(r) ? html : html.replace(/\boperada\b/g, 'lesionada').replace(/\bOperada\b/g, 'Lesionada');
function pintar(mantenerScroll = false, dir = null) {
  const h = hashActual();
  const guion = h.indexOf('-');
  let r = guion < 0 ? h : h.slice(0, guion);
  const sub = guion < 0 ? undefined : h.slice(guion + 1);
  if (!S.perfil && r !== 'bienvenida' && r !== 'instalar') r = 'bienvenida';
  if (S.perfil && r === 'instalar' && INSTALADA()) r = 'hoy';
  if (!VISTAS[r]) r = 'hoy';
  const main = $('#vista'), y = main.scrollTop;
  main.innerHTML = `<div class="pantalla v-${r}">${nombrarPierna(VISTAS[r](sub), r)}</div>`;
  UI.ruta = r;
  pintarCabecera(r);
  document.body.classList.toggle('nav-oculta', ['guiada', 'pruebas', 'operacion', 'instalar', 'bienvenida'].includes(r) || !S.perfil);
  $$('#nav button').forEach(b => { const si = b.dataset.ir === NAV[r]; b.classList.toggle('activo', si); if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  main.scrollTop = mantenerScroll ? y : (dir === 'pop' || dir === 'tab') ? (NAVEG.scroll[h] || 0) : 0;
  NAVEG.actual = h; NAVEG.scroll[h] = main.scrollTop;
  actualizarCompacto();
  if (dir && !mantenerScroll) animarEntrada(dir);
  if (r === 'bienvenida') actualizarFormPerfil();
  if (r === 'operacion') actualizarFormOp();
  if (r === 'guiada') { pintarGuiada(); mantenerDespierta(true); } else { mantenerDespierta(false); if (UI.g) pararCrono(); }
  DIBUJOS.mover();
  $$('img[data-foto]').forEach(async img => { const u = await urlFoto(img.dataset.foto); if (u) img.src = u; });
}
let compactoRaf = 0;
$('#vista').addEventListener('scroll', () => {
  if (compactoRaf) return;
  compactoRaf = requestAnimationFrame(() => { compactoRaf = 0; actualizarCompacto(); if (NAVEG.actual != null) NAVEG.scroll[NAVEG.actual] = $('#vista').scrollTop; });
}, { passive: true });
window.addEventListener('resize', () => actualizarCompacto());

/* Un toque, una acción: dos toques seguidos al mismo botón (o el segundo de un doble toque) no repiten la acción,
   y una acción que espera (por ejemplo, una confirmación) no se puede lanzar dos veces. */
let ultimoToque = { clave: '', t: 0 };
function repetido(el) {
  const clave = Object.entries(el.dataset).filter(([k]) => k !== 'ocupado').map(([k, v]) => k + '=' + v).join('&');
  const ahora = performance.now(), rep = clave === ultimoToque.clave && ahora - ultimoToque.t < 450;
  ultimoToque = { clave, t: ahora };
  return rep;
}
function irDesde(el) {
  const destino = el.dataset.ir, r = UI.ruta;
  if (el.closest('#nav')) {
    /* Pestaña: si ya estás en ella, sube arriba del todo; si no, cambia de pestaña (sin apilar historial) */
    if (hashActual() === destino && NAVEG.pila.length <= 1) { $('#vista').scrollTo({ top: 0, behavior: sinMovimiento() ? 'auto' : 'smooth' }); return; }
    return ir(destino, 'raiz');
  }
  if (el.closest('#hoja')) cerrarHoja();
  if (RAIZ.includes(destino)) return ir(destino, 'raiz');   /* atajo a otra pestaña */
  ir(destino, 'push');
}

/* iOS solo pinta el estado :active (botón que se hunde) si hay algún escuchador de toques */
document.addEventListener('touchstart', () => {}, { passive: true });
document.addEventListener('click', async e => {
  if (e.target.id === 'hoja') { if (!e.target.classList.contains('entrando')) cerrarSuave(); return; }
  const op = e.target.closest('.opciones button');
  if (op) {
    const g = op.parentElement;
    if (g.dataset.multi) op.classList.toggle('activo');
    else if (g.dataset.opcional && op.classList.contains('activo')) op.classList.remove('activo');
    else $$('button', g).forEach(b => b.classList.toggle('activo', b === op));
    $$('button', g).forEach(b => b.setAttribute('aria-pressed', b.classList.contains('activo')));
    g.closest('.campo')?.classList.remove('falta');
    if (g.closest('#vista')) { actualizarFormPerfil(); actualizarFormOp(); } else UI.sinGuardar = true;
    const tras = g.closest('[data-tras]')?.dataset.tras; if (tras && op.classList.contains('activo')) ACC[tras](op);
    return;
  }
  const ps = e.target.closest('.paso button');
  if (ps) {
    const box = ps.parentElement, st = +box.dataset.step, v = Math.min(+box.dataset.max, Math.max(+box.dataset.min, +box.dataset.v + st * +ps.dataset.d));
    box.dataset.v = v; $('output', box).textContent = fmt(v, 1); if (box.closest('#hoja')) UI.sinGuardar = true; return;
  }
  const irEl = e.target.closest('[data-ir]');
  if (irEl) { e.preventDefault(); if (!repetido(irEl)) irDesde(irEl); return; }
  const ac = e.target.closest('[data-accion]');
  if (ac && ACC[ac.dataset.accion]) {
    e.preventDefault();
    if (ac.dataset.ocupado || repetido(ac)) return;
    ac.dataset.ocupado = '1'; ac.setAttribute('aria-busy', 'true');
    try { await ACC[ac.dataset.accion](ac, e); }
    finally { ac.removeAttribute('data-ocupado'); ac.removeAttribute('aria-busy'); }
  }
});
document.addEventListener('input', e => { if (e.target.closest('#hoja')) UI.sinGuardar = true; if (e.target.matches('input[type=range][data-salida]')) $('#' + e.target.dataset.salida).textContent = e.target.value; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#hoja').hidden) cerrarSuave(); });

/* ---------- Portada (pantalla de carga) ----------
   Sale cada vez que se abre la app, por encima de todo (está en index.html para verse desde el primer instante).
   Saluda con el nombre del perfil (o el del enlace de invitación), enseña la etapa si ya hay plan, y «Empezar» entra:
   al formulario si no hay perfil y a Hoy si lo hay. Mientras está, la app de detrás queda inerte
   y los avisos esperan a que se cierre. No usa rutas propias: es una capa, no una pantalla. */
const PORTADA = { pendientes: [] };
/* El nombre de quien la usa no va en el código (el repositorio es público): llega en el enlace de invitación
   (…/?para=Nombre), se recuerda en este dispositivo y rellena el saludo y el formulario inicial. */
function nombreInvitado() {
  let n = '';
  try { n = (new URLSearchParams(location.search).get('para') || '').trim().slice(0, 40); } catch (e) { /* sin parámetros */ }
  try {
    if (n) localStorage.setItem(CLAVE + '.para', n);
    else n = localStorage.getItem(CLAVE + '.para') || '';
  } catch (e) { /* sin almacenamiento */ }
  return n || String(window.NOMBRE_PREDETERMINADO || '');
}
const portadaAbierta = () => { const el = $('#portada'); return !!el && !el.classList.contains('saliendo'); };
function pintarPortada() {
  if (!$('#portada')) return;
  const nombre = String(S.perfil?.nombre || '').trim() || nombreInvitado();
  $('#portada-saludo').textContent = nombre ? `Bienvenida, ${nombre}` : 'Bienvenida';
  const etq = $('#portada-etapa'), f = S.perfil ? faseActual() : null;
  if (f) {
    const r = ruta(), i = r.indexOf(f.id);
    etq.textContent = i >= 0 ? `${S.perfil.situacion === 'pendiente' ? 'Etapa' : 'Fase'} ${i + 1} de ${r.length} · ${f.nombre}` : f.nombre;
  }
  etq.hidden = !f;
  const medias = S.sesionActual && S.sesionActual.fecha === hoyISO();
  $('#portada-empezar').textContent = medias ? 'Seguir la sesión' : 'Empezar'; $('#portada-empezar').dataset.a = medias ? 'guiada' : '';
}
const PORTADA_VISTA = CLAVE + '.portada';
function abrirPortada() {
  const el = $('#portada'); if (!el) return;
  /* Sale la primera vez de cada día; el resto, directo a la app */
  if (S.perfil && document.documentElement.classList.contains('sin-portada')) { el.remove(); return; }
  pintarPortada();
  $('#app').inert = true;
  try { el.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
}
function avisarTrasPortada(t) { if (portadaAbierta()) PORTADA.pendientes.push(t); else avisar(t); }
ACC.empezar = () => {
  const el = $('#portada'); if (!el || el.classList.contains('saliendo')) return;
  encenderSonido();
  try { localStorage.setItem(PORTADA_VISTA, hoyISO()); } catch (e) { /* sin almacenamiento */ }
  const destino = S.perfil ? ($('#portada-empezar').dataset.a || 'hoy') : FALTA_INSTALAR() ? 'instalar' : 'bienvenida', yaEstaba = location.hash === '#' + destino;
  ir(destino === 'guiada' ? 'hoy' : destino, 'raiz'); if (destino === 'guiada') ir('guiada');
  if (yaEstaba) animarEntrada('tab');
  /* Se funde y deja ver la app; hasta que desaparece del todo sigue recogiendo los toques (un doble toque no cae detrás) */
  el.classList.add('saliendo');
  setTimeout(() => {
    el.remove(); $('#app').inert = false;
    try { $('#vista').focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
    PORTADA.pendientes.splice(0).forEach(t => avisar(t));
  }, 300);
};

/* ---------- Arranque ---------- */
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
/* El icono del iPhone abre siempre la dirección con la que se creó, que puede ser la de instalar o la del formulario */
if (S.perfil && ['instalar', 'bienvenida'].includes(hashActual())) { try { history.replaceState(null, '', location.href.replace(/#.*$/, '') + '#hoy'); NAVEG.pila = ['hoy']; } catch (e) { /* se queda donde estaba */ } }
pintar();
abrirPortada();
if (aviso0) avisarTrasPortada(aviso0);
conectarServidor().then(cambiado => { if (cambiado) { pintar(); pintarPortada(); avisarTrasPortada('Datos cargados del PC'); } });
