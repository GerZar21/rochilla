'use strict';
/* Pruebas de Rochilla, sin nada que instalar: abren la app de verdad en un marco, la tocan y miran qué pasa.
   En el PC: «py pruebas/pasar.py» desde la carpeta del proyecto. Para verlas en pantalla, «py -m http.server 8123» y
   abrir http://localhost:8123/pruebas/
   En GitHub se pasan solas antes de publicar (.github/workflows/pages.yml): si algo falla, la web no se toca.
   Todos los datos son inventados. */
const CLAVE = 'rehablca.v1';
const espera = ms => new Promise(r => setTimeout(r, ms));
const z = n => String(n).padStart(2, '0');
const dia = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
/* Espera a que algo pase de verdad (leer archivos o la base de fotos). */
const hasta = async (fn, que) => { for (let i = 0; i < 80; i++) { if (fn()) return; await fetch('../app/manifest.webmanifest', { cache: 'no-store' }).then(r => r.text()); await espera(25); } throw new Error(que); };
const igual = (a, b, que) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${que}: sale ${JSON.stringify(a)} y debería ser ${JSON.stringify(b)}`); };
const cierto = (x, que) => { if (!x) throw new Error(que); };

const chequeo = (n, o = {}) => ({ id: 'c' + n, fecha: dia(n), dolorReposo: 1, dolorActividad: 2, hinchazon: 1, cojera: 'no', mecanico: [], alertas: [], notas: '', ...o });
const base = (perfil, o = {}) => ({ version: 1, perfil: { nombre: 'Prueba', rodilla: 'derecha', ligamento: 'lca', extras: [], situacion: 'pendiente', fechaLesion: dia(-60), fechaOperacion: dia(9), injerto: 'nose', faseId: 'p1', creado: dia(0), ...perfil }, checkins: [], movilidad: [], derrame: [], perimetros: [], pruebas: [], sesiones: [], carreras: [], fotos: [], evaluaciones: [], manuales: {}, misEjercicios: [], ocultos: {}, leidos: {}, sesionActual: null, modificado: 1, ...o });
const operada = (d, op = {}, extras = [], o = {}, fase = 'f1') => base({ situacion: 'operado', fechaOperacion: dia(-d), faseId: fase, extras, operacion: { menisco: 'intacto', carga: 'libre', ...op } }, o);
/* Lo medido antes de operarse cumpliría casi toda la primera fase */
const deAntes = { movilidad: [{ id: 'm', fecha: dia(-3), ext: 0, flex: 130, metodo: 'fisio' }], derrame: [{ id: 'd', fecha: dia(-3), grado: '0' }], pruebas: [{ id: 'p', fecha: dia(-3), tipo: 'slr', valor: 'si' }], checkins: [chequeo(-3), chequeo(-2)] };

async function abrir(estado, hash = '') {
  document.querySelectorAll('iframe').forEach(f => f.remove());
  Object.keys(localStorage).filter(k => k.startsWith(CLAVE)).forEach(k => localStorage.removeItem(k));
  if (estado) localStorage.setItem(CLAVE, JSON.stringify(estado));
  const f = document.createElement('iframe'); f.width = 390; f.height = 760; f.src = '../app/index.html' + hash;
  const cargado = new Promise(r => { f.onload = r; }); document.body.append(f); await cargado;
  const w = f.contentWindow, d = f.contentDocument, errores = [];
  w.addEventListener('error', e => errores.push(e.message)); w.addEventListener('unhandledrejection', e => errores.push(String(e.reason)));
  const ev = c => w.eval(c), q = s => d.querySelector(s);
  const toca = async s => { const el = typeof s === 'string' ? q(s) : s; cierto(el, `no se encuentra ${s}`); el.click(); await espera(60); };
  await toca('#portada-empezar'); await espera(350);
  return { w, d, ev, q, toca, errores, texto: () => q('#vista').innerText, hoja: () => q('#hoja').hidden ? '' : q('#hoja').innerText, ir: async h => { ev(`ir(${JSON.stringify(h)})`); await espera(40); }, elige: (g, v) => toca(`[data-grupo="${g}"] [data-valor="${v}"]`), S: () => JSON.parse(localStorage.getItem(CLAVE)) };
}

const PRUEBAS = {
  'un chequeo sin tocar no se guarda ni sale verde': async () => {
    const a = await abrir(operada(5)); await a.toca('.pie .btn'); cierto(a.hoja().includes('Chequeo de hoy'), 'no se abre el chequeo');
    await a.toca('[data-accion="guardar-checkin"]'); igual(a.S().checkins.length, 0, 'chequeos guardados'); cierto(!a.q('#hoja').hidden, 'la hoja se ha cerrado sin responder');
    await a.elige('ck-da', 3); await a.elige('ck-dr', 0); await a.elige('ck-hi', 1); await espera(460); await a.toca('[data-accion="guardar-checkin"]');
    igual(a.S().checkins.map(c => [c.dolorActividad, c.dolorReposo, c.hinchazon]), [[3, 0, 1]], 'chequeo');
  },
  'con el semáforo en rojo la sesión se queda en movilidad y frío': async () => {
    const a = await abrir(operada(30, {}, [], { checkins: [chequeo(0, { hinchazon: 3 })] }, 'f2')); await a.ir('sesion'); await a.toca('.pie .btn'); await espera(80);
    const l = a.ev('listaSesion(S.sesionActual).map(e => e.id)'); cierto(l.includes('ext_pasiva') && l.includes('frio'), 'faltan movilidad o frío'); cierto(!l.some(x => ['prensa', 'step_up', 'mini_sent', 'curl_isquios'].includes(x)), 'hay ejercicios de fuerza: ' + l);
  },
  'una señal de alarma quita la sesión y dice a quién llamar': async () => {
    const a = await abrir(operada(4, { telefono: '600 000 000' }, [], { checkins: [chequeo(0, { alertas: ['aire'] })] }));
    cierto(a.texto().includes('112'), 'no manda al 112'); cierto(!a.q('.pie [data-accion="empezar-sesion"]'), 'deja empezar la sesión');
    const b = await abrir(operada(4, { telefono: '600 000 000' }, [], { checkins: [chequeo(0, { alertas: ['fiebre'] })] })); cierto(b.q('a[href="tel:600000000"]'), 'no sale el teléfono de la unidad');
  },
  'el dolor de ayer en un ejercicio cuenta hoy': async () => {
    const a = await abrir(operada(10, {}, [], { checkins: [chequeo(0)], sesiones: [{ id: 's', fecha: dia(-1), tipo: 'rehab', faseId: 'f1', min: 10, dolor: 2, ejercicios: [{ id: 'slr', series: 1, dolor: 7 }] }] }));
    igual(a.ev('semaforo().nivel'), 'ambar', 'semáforo');
  },
  'lo medido antes de operarse no cuenta después': async () => {
    const a = await abrir(operada(1, {}, [], deAntes)); igual(a.ev('estadoFase().ok'), 0, 'criterios cumplidos');
    igual(a.ev('ultimaMov("flex")'), null, 'flexión actual'); await a.ir('progreso'); cierto(a.texto().includes('130°'), 'se ha perdido el punto de partida');
  },
  'una medida vieja deja de valer': async () => {
    const a = await abrir(operada(60, {}, [], { movilidad: [{ id: 'm', fecha: dia(-30), ext: 0, flex: 140 }] }, 'f2')); igual(a.ev('evaluar({ medida: "flex_min", umbral: 125, id: "flex" }, "f2").estado'), 'falta', 'criterio de flexión');
  },
  'al operarse pregunta por el menisco, el injerto y los límites': async () => {
    const a = await abrir(base({ extras: ['menisco_roto'], fechaOperacion: dia(5) })); await a.ir('operacion');
    await a.elige('op-men', 'reparado'); await a.elige('op-inj', 'isquios'); await a.elige('op-carga', 'parcial'); a.q('#op-carga-h').value = dia(30); await a.elige('op-flexl', 'si'); a.q('#op-flex').value = '90'; await a.toca('[data-accion="guardar-operacion"]'); await espera(80);
    const p = a.S().perfil; igual([p.situacion, p.fechaOperacion, p.faseId, p.extras, p.injerto], ['operado', dia(0), 'f1', ['menisco_reparado'], 'isquios'], 'perfil');
    cierto(!a.texto().includes('para la operación'), 'sigue contando los días que faltan'); igual(a.ev('limiteDolor()'), 3, 'tope de dolor');
  },
  'si no se sabe qué hicieron con el menisco, se protege': async () => {
    const a = await abrir(operada(20, { menisco: 'nose', meniscoDuda: true }, [], {}, 'f2')); cierto(!a.ev('planFase().map(e => e.id)').includes('curl_isquios'), 'sale el curl de isquios'); cierto(a.texto().includes('qué hicieron con el menisco'), 'no lo vuelve a preguntar');
  },
  'el menisco cosido recorta la fase de fuerza': async () => {
    const a = await abrir(operada(20, { menisco: 'reparado' }, ['menisco_reparado'], {}, 'f2')), l = a.ev('planFase().map(e => e.id)');
    for (const x of ['curl_isquios', 'prensa', 'step_up', 'mini_sent']) cierto(!l.includes(x), 'sale ' + x); for (const x of ['cuad_estatico', 'slr']) cierto(l.includes(x), 'falta ' + x);
    const b = await abrir(operada(20, {}, [], {}, 'f2')); cierto(b.ev('planFase().map(e => e.id)').includes('step_up'), 'sin menisco tocado también lo quita');
  },
  'sin poder apoyar no hay ejercicios de pie, y los criterios quedan en pausa': async () => {
    const a = await abrir(operada(20, { carga: 'nada', flexMax: 90 }, [], {}, 'f2')); igual(a.ev('planFase().filter(e => DE_PIE.has(e.id)).map(e => e.id)'), [], 'ejercicios de pie');
    igual(a.ev('estadoFase(P.fases.f1).pausa.map(x => x.c.id)'), ['flex', 'marcha', 'escaleras'], 'criterios en pausa'); igual(a.ev('metaFlexion(P.fases.f1)'), 90, 'meta de flexión');
  },
  'un límite del cirujano no se levanta solo al llegar la fecha': async () => {
    const a = await abrir(operada(40, { carga: 'parcial', cargaHasta: dia(-1) }, [], {}, 'f2')); igual(a.ev('limites().carga'), 'parcial', 'límite'); await a.toca('[data-accion="quitar-limite"]'); igual(a.ev('limites().carga'), null, 'límite tras confirmarlo');
  },
  'marcar colateral cambia la sesión': async () => {
    const a = await abrir(base({ extras: ['colateral'], faseId: 'p2' })); await a.ir('sesion'); cierto(/colateral/i.test(a.texto()), 'no se avisa'); await a.ir('ejercicio-mini_sent'); cierto(a.texto().includes('hacia dentro'), 'la ficha no lo dice');
  },
  'la sesión cuenta sola, descansa y se guarda': async () => {
    const a = await abrir(operada(5, {}, [], { checkins: [chequeo(0)] })); await a.toca('.pie .btn'); await espera(80); await a.toca('[data-accion="g-contar"]');
    igual(a.ev('UI.g.modo'), 'cuenta', 'modo'); a.ev('UI.g.inicio -= 600000'); await espera(500); igual([a.ev('UI.g.modo'), a.ev('S.sesionActual.hechas.bombeo')], ['descanso', 1], 'al acabar la serie');
    a.ev('UI.g.fin = 0'); await espera(500); igual(a.ev('UI.g.modo'), 'cuenta', 'la segunda serie no arranca sola'); a.ev('UI.g.inicio -= 600000'); await espera(500);
    await a.toca('[data-accion="ej-sig"]'); await espera(60); igual(a.ev('S.sesionActual.idx'), 1, 'ejercicio');
    await a.toca('[data-accion="me-duele"]'); await a.elige('dl-n', 6); cierto(a.hoja().includes('tope'), 'no avisa del tope'); await a.toca('#hoja [data-accion="ej-saltar"]'); await espera(350);
    await a.toca('#top-der [data-accion="terminar-sesion"]'); await a.elige('fs-d', 2); await a.toca('[data-accion="guardar-sesion"]'); await espera(80);
    const s = a.S().sesiones; igual([s.length, s[0].dolor, s[0].ejercicios[0].series, s[0].ejercicios[1].dolor], [1, 2, 2, 6], 'sesión guardada'); igual(a.S().sesionActual, null, 'sesión en curso');
  },
  'una sesión vacía no se guarda': async () => {
    const a = await abrir(operada(5, {}, [], { checkins: [chequeo(0)] })); await a.toca('.pie .btn'); await espera(80); await a.toca('#top-der [data-accion="terminar-sesion"]'); cierto(a.hoja().includes('ninguna serie'), 'no lo avisa'); await a.toca('[data-accion="descartar-sesion"]'); igual(a.S().sesiones.length, 0, 'sesiones');
  },
  'cambiar un ejercicio que duele por uno más fácil': async () => {
    const a = await abrir(base({ faseId: 'p2' }, { checkins: [chequeo(0)] })); a.ev('S.ocultos.puente_dos = true; empezarSesion("rehab"); S.sesionActual.idx = listaSesion(S.sesionActual).findIndex(e => e.id === "step_down" || e.id === "puente_uno"); pintar()'); await espera(60);
    await a.toca('[data-accion="me-duele"]'); await a.elige('dl-n', 5); await a.toca('[data-accion="cambiar-ej"]'); await espera(60); cierto(a.texto().includes('Puente de glúteo con dos piernas'), 'no ha cambiado');
  },
  'en un móvil nuevo se puede recuperar una copia': async () => {
    const a = await abrir(null), copia = operada(9, {}, [], { exportado: new Date().toISOString() }); cierto(a.texto().includes('Tengo una copia'), 'no se ofrece');
    const dt = new a.w.DataTransfer(); dt.items.add(new a.w.File([JSON.stringify(copia)], 'c.json', { type: 'application/json' })); const inp = a.q('#importar-input'); inp.files = dt.files; inp.dispatchEvent(new a.w.Event('change', { bubbles: true }));
    await hasta(() => a.S()?.perfil?.situacion === 'operado', 'no se recupera'); await hasta(() => a.texto().includes('Día 9'), 'no entra en Hoy');
  },
  'el icono creado desde la pantalla de instalar abre en Hoy': async () => {
    const a = await abrir(operada(9), '#instalar'); igual(a.ev('hashActual()'), 'hoy', 'dirección'); cierto(a.q('#volver').hidden, 'sale «volver»'); cierto(a.texto().includes('Día 9'), 'no abre Hoy');
    localStorage.setItem(CLAVE + '.portada', dia(0)); const f = document.querySelector('iframe'), otra = new Promise(r => { f.onload = r; }); f.contentWindow.location.replace('../app/index.html?x=2#instalar'); await otra; await espera(80); cierto(f.contentDocument.querySelector('#volver').hidden && f.contentDocument.querySelector('.hoy-cab'), 'la segunda vez del día no abre Hoy');
  },
  'con una alarma o un bloqueo, la sesión a medias tampoco sigue igual': async () => {
    const a = await abrir(operada(30, {}, [], { checkins: [chequeo(0)] }, 'f2')); a.ev('empezarSesion("rehab"); S.sesionActual.idx = 3; guardar()'); await a.ir('hoy');
    a.ev('S.checkins[0].alertas = ["gemelo"]; guardar(); empezarSesion("rehab")'); await espera(60); igual(a.ev('UI.ruta'), 'alarma', 'con alarma'); a.ev('empezarSesion("fuerza")'); await espera(60); igual(a.ev('UI.ruta'), 'alarma', 'resto del cuerpo');
    a.ev('S.checkins[0].alertas = []; S.checkins[0].mecanico = ["bloqueo"]; guardar(); empezarSesion("rehab")'); await espera(60); cierto(a.ev('listaSesion(S.sesionActual).every(e => SUAVES.has(e.id))'), 'con bloqueo sigue la fuerza');
  },
  'menisco cosido sin grados apuntados: 90° y sin prisas': async () => {
    const a = await abrir(operada(15, { menisco: 'reparado', carga: 'nose' }, ['menisco_reparado'], {}, 'f2')); igual([a.ev('limites().flexMax'), a.ev('metaFlexion()')], [90, 90], 'tope'); cierto(!a.ev('planFase().map(e => e.id)').includes('bici'), 'sale la bici');
    igual(a.ev('estadoFase(P.fases.f1).pausa.length'), 3, 'criterios en pausa'); const b = await abrir(operada(15, { menisco: 'reparado', flexLimite: 'no' }, ['menisco_reparado'], {}, 'f2')); igual(b.ev('limites().flexMax'), null, 'si dicen que sin tope');
  },
  'operarse cierra la sesión a medias de antes': async () => {
    const a = await abrir(base({ faseId: 'p2' }, { checkins: [chequeo(0)] })); a.ev('empezarSesion("rehab")'); await espera(60); await a.ir('bienvenida'); await a.elige('situacion', 'operado'); a.q('#f-op').value = dia(0); a.ev('actualizarFormPerfil()'); await a.toca('[data-accion="guardar-perfil"]'); igual(a.S().sesionActual, null, 'sesión a medias'); await a.ir('sesion'); cierto(a.texto().includes('solo descansar'), 'el día 0 ofrece sesión');
  },
  'lo que duele queda apuntado aunque no haya series': async () => {
    const a = await abrir(operada(9, {}, [], { checkins: [chequeo(0)] })); a.ev('empezarSesion("rehab")'); await espera(80); await a.toca('[data-accion="me-duele"]'); await a.elige('dl-n', 8); await a.toca('#hoja [data-accion="cerrar"]'); await espera(350); await a.toca('#top-der [data-accion="terminar-sesion"]'); await a.toca('[data-accion="descartar-sesion"]'); await espera(60);
    igual(a.ev('semaforo().nivel'), 'ambar', 'semáforo'); igual(a.ev('sesionesHoy()'), 0, 'cuenta como sesión');
  },
  'corregir y borrar una sesión hecha': async () => {
    const a = await abrir(operada(9, {}, [], { sesiones: [{ id: 's1', fecha: dia(-1), tipo: 'rehab', faseId: 'f1', min: 12, dolor: 2, ejercicios: [{ id: 'slr', series: 2 }] }] })); await a.ir('historial'); await a.toca('[data-accion="ver-sesion"]'); await a.elige('sh-d', 5); await a.toca('[data-accion="guardar-sesion-hecha"]'); igual(a.S().sesiones[0].dolor, 5, 'dolor');
    await espera(500); await a.toca('[data-accion="ver-sesion"]'); await a.toca('[data-accion="borrar-sesion"]'); await a.toca('[data-accion="conf-si"]'); await espera(80); igual(a.S().sesiones.length, 0, 'sesiones');
  },
  'cancelar la copia no la da por hecha': async () => {
    const a = await abrir(operada(9)); a.w.Object.defineProperty(a.w.navigator, 'canShare', { value: () => true, configurable: true }); a.w.Object.defineProperty(a.w.navigator, 'share', { value: () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })), configurable: true });
    const r = await a.ev('compartirArchivo(new Blob(["x"]), "x.json")'); igual(r, 'cancelado', 'resultado'); a.ev('copiaHecha("cancelado")'); igual(a.ev('S.ultimaCopia'), null, 'última copia'); a.ev('copiaHecha("hecho")'); igual(a.ev('S.ultimaCopia'), dia(0), 'última copia');
  },
  'recuperar una copia sin fotos lo avisa y no deja huecos': async () => {
    const a = await abrir(operada(9)); await a.ir('ajustes'); const copia = operada(9, {}, [], { fotos: [{ id: 'f1', fecha: dia(-2) }], exportado: new Date().toISOString() });
    const dt = new a.w.DataTransfer(); dt.items.add(new a.w.File([JSON.stringify(copia)], 'c.json', { type: 'application/json' })); const inp = a.q('#importar-input'); inp.files = dt.files; inp.dispatchEvent(new a.w.Event('change', { bubbles: true })); 
    await hasta(() => a.hoja().includes('foto'), 'no avisa de las fotos'); await a.toca('[data-accion="conf-si"]'); await hasta(() => a.S().exportado, 'no se recupera'); igual(a.S().fotos, [], 'fotos');
  },
  'tocar fuera no pierde lo que se está escribiendo': async () => {
    const a = await abrir(operada(9)); await a.toca('.pie .btn'); await a.elige('ck-da', 4); await espera(330); a.q('#hoja').click(); await espera(60); cierto(!a.q('#hoja').hidden && !a.q('#hoja').classList.contains('saliendo'), 'se ha cerrado');
  },
  'los datos de versiones antiguas siguen valiendo': async () => {
    const s = base({ faseId: 'prehab', extras: undefined }); delete s.ocultos; delete s.perfil.extras; s.sesiones = [{ id: 'a', fecha: dia(-1), tipo: 'rehab', ejercicios: [{ id: 'slr', series: 2 }] }]; s.sesionActual = { tipo: 'rehab', fecha: dia(0), idx: 0, faseId: 'p1' };
    const a = await abrir(s); igual(a.ev('S.perfil.faseId'), 'p1', 'fase'); await a.ir('historial'); await a.ir('sesion'); await a.toca('.pie .btn'); await espera(60); cierto(a.q('.g-pie .btn'), 'no abre la sesión a medias'); igual(a.errores, [], 'errores');
  },
  'todas las pantallas se pintan en todas las situaciones': async () => {
    const casos = { nueva: null, pendiente: base({ extras: ['menisco_roto', 'colateral'] }, deAntes), recien: operada(1, { carga: 'nada', flexMax: 60, rodillera: true }, ['menisco_reparado', 'cartilago']), sinDatos: base({ situacion: 'operado', fechaOperacion: dia(-15), faseId: 'f1' }), fuerza: operada(70, {}, ['menisco_quitado'], deAntes, 'f3'), final: operada(300, {}, [], {}, 'f6'), sinOperar: base({ situacion: 'conservador', faseId: 'c1', fechaOperacion: null }) };
    const rutas = ['hoy', 'sesion', 'progreso', 'progreso-movilidad', 'progreso-hinchazon', 'progreso-pruebas', 'progreso-carrera', 'progreso-habitos', 'progreso-fotos', 'aprender', 'alarma', 'ajustes', 'evaluar', 'pruebas', 'informe', 'historial', 'operacion', 'preparar', 'bienvenida', 'ejercicio-slr'];
    for (const [n, s] of Object.entries(casos)) {
      const a = await abrir(s);
      for (const r of rutas) {
        await a.ir(r); a.d.getAnimations().forEach(x => { try { x.finish(); } catch (e) { /* sin fin */ } }); const t = a.texto(), v = a.q('#vista'); cierto(t.length > 15, `${n}/${r}: vacía`); cierto(!/undefined|NaN|\[object|null/.test(t), `${n}/${r}: ${(t.match(/.{0,30}(undefined|NaN|\[object|null).{0,20}/) || [])[0]}`);
        cierto(v.scrollWidth <= v.clientWidth + 1, `${n}/${r}: se sale por el lado`);
        const malos = [...a.d.querySelectorAll('#vista [data-ir], #vista [data-accion]')].filter(e => !['BUTTON', 'A', 'LABEL', 'INPUT'].includes(e.tagName)); igual(malos.length, 0, `${n}/${r}: cosas que se tocan y no son botones`);
        const sin = [...a.d.querySelectorAll('#vista input:not([type=file]), #vista select, #vista textarea')].filter(e => !e.labels?.length && !e.getAttribute('aria-label')); igual(sin.map(e => e.id), [], `${n}/${r}: campos sin etiqueta`);
      }
      igual(a.errores, [], n + ': errores');
    }
  },
  'cada ejercicio tiene dibujo, búsqueda de vídeo y versión más fácil que existe': async () => {
    const a = await abrir(operada(5)); const r = a.ev(`(() => { ejercicio('slr'); const ids = Object.keys(catalogoP), out = [];
      for (const id of ids) { if (!DIBUJOS.hay(id)) out.push('sin dibujo: ' + id); const u = urlVideo(ejercicio(id)); if (!/youtube\\.com\\/results\\?search_query=.{4,}/.test(u)) out.push('sin vídeo: ' + id); }
      for (const [x, y] of Object.entries(MAS_FACIL)) if (!ejercicio(y)) out.push('no existe ' + y + ' (en vez de ' + x + ')');
      for (const g of Object.values(P.desde)) for (const id of Object.keys(g)) if (!ejercicio(id)) out.push('plazo de un ejercicio que no existe: ' + id);
      const f = new Set(Object.keys(P.fuentes)); const mira = (l, q) => [].concat(l || []).forEach(x => { if (!f.has(x)) out.push('fuente ' + x + ' en ' + q); });
      ARTICULOS.forEach(x => mira(x.fuentes, x.id)); P.postop.forEach(x => mira(x.fuentes, x.titulo)); mira(P.preparacion.fuentes, 'preparación'); mira(P.fuentesAlarmas, 'alarmas'); Object.values(P.fases).forEach(x => { mira(x.fuentes, x.id); x.criterios.forEach(c => mira(c.fuente, x.id + '.' + c.id)); });
      for (let d = 0; d <= 42; d++) if (!P.postop.some(x => d >= x.de && d <= x.a)) out.push('sin guía el día ' + d);
      return out; })()`); igual(r, [], 'fallos');
  },
  'la página, el trabajador y la caché van a la misma versión': async () => {
    const [h, w] = await Promise.all(['../app/index.html', '../app/sw.js'].map(u => fetch(u, { cache: 'no-store' }).then(r => r.text()))); const v = w.match(/mi-rodilla-v(\d+)/)[1];
    for (const m of h.matchAll(/(?:src|href)="([\w.]+\.(?:js|css))(\?v=(\d+))?"/g)) { igual(m[3], v, m[1] + ' en la página'); cierto(w.includes(`'./${m[1]}?v=${v}'`), m[1] + ' no está en la caché'); }
    for (const m of w.matchAll(/'(\.\/[^']+)'/g)) { const r = await fetch('../app/' + m[1].slice(2)); cierto(r.ok, 'no existe ' + m[1]); }
  },
};

(async () => {
  const out = document.getElementById('resultado'), solo = decodeURIComponent(location.hash.slice(1)); let mal = 0, n = 0;
  for (const [nombre, fn] of Object.entries(PRUEBAS)) {
    if (solo && !nombre.includes(solo)) continue;
    n++; try { await fn(); out.textContent += `bien   ${nombre}\n`; } catch (e) { mal++; out.textContent += `FALLA  ${nombre}\n       ${e.message}\n`; }
  }
  Object.keys(localStorage).filter(k => k.startsWith(CLAVE)).forEach(k => localStorage.removeItem(k)); document.querySelectorAll('iframe').forEach(f => f.remove());
  out.textContent += mal ? `\nHAN-FALLADO ${mal} de ${n}\n` : `\nTODO-BIEN ${n} pruebas\n`; document.title = mal ? 'Fallan ' + mal : 'Todo bien';
  if (location.search === '?avisa') fetch('/resultado', { method: 'POST', body: out.textContent });
})();
