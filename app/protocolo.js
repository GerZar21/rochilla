'use strict';
/* Contenido clínico de Mi rodilla.
   Fases y criterios: guías públicas (ver fuentes). Las guías casi nunca fijan series y repeticiones:
   las dosis que aparecen son una dosis de partida habitual para ajustar con el fisio.
   Investigación completa con citas en ../investigacion/protocolo.json y fuentes.md (21 nov 2026). */

(function () {
  const ej = (id, nombre, dosis, series, desc, extra = {}) => ({ id, nombre, dosis, series, desc, ...extra });

  const FUENTES = {
    ASP2023: { nombre: 'Guía clínica de Aspetar sobre la rehabilitación tras la reconstrucción del LCA (Kotsifaki et al., BJSM 2023)', corto: 'Aspetar 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11785408' },
    MOON2015: { nombre: 'Guía de rehabilitación del LCA del grupo MOON (Wright et al., Sports Health 2015)', corto: 'MOON 2015', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4482298' },
    MEL2: { nombre: 'Melbourne ACL Rehabilitation Guide 2.0 (Cooper y Hughes)', corto: 'Melbourne 2.0', url: 'https://omniafisioterapia.com/wp-content/uploads/2023/08/ACL-Guide-Melbourne-Oficial.pdf' },
    NHS_MEL: { nombre: 'Pasaporte del paciente de LCA del St George\'s (NHS), basado en Melbourne 2.0', corto: 'NHS St George\'s', url: 'https://www.stgeorges.nhs.uk/wp-content/uploads/2025/10/THE_ACL_01.pdf' },
    JOSPT2017: { nombre: 'Guía de práctica clínica JOSPT sobre lesiones de ligamentos de la rodilla (Logerstedt et al., 2017)', corto: 'JOSPT 2017', url: 'https://doi.org/10.2519/jospt.2017.0303' },
    DO_5A: { nombre: 'Cohorte Delaware-Oslo: resultados a 5 años y algoritmo de tratamiento (JBJS 2021)', corto: 'Delaware-Oslo 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8376754' },
    DO_2016: { nombre: 'Reglas sencillas para decidir la vuelta al deporte reducen la nueva lesión (Grindem et al., BJSM 2016)', corto: 'Grindem 2016', url: 'https://bjsm.bmj.com/content/50/13/804' },
    KANON2010: { nombre: 'Ensayo KANON: cirugía temprana frente a rehabilitación con cirugía opcional (Frobell et al., NEJM 2010)', corto: 'KANON 2010', url: 'https://pubmed.ncbi.nlm.nih.gov/20660401/' },
    KANON2023: { nombre: 'Ensayo KANON a los 11 años (2023)', corto: 'KANON 11 años', url: 'https://pubmed.ncbi.nlm.nih.gov/38320141/' },
    COPER: { nombre: 'Criterios de «potencial coper» (Fitzgerald et al., 2000), citados en revisiones; umbrales sin verificar en el original', corto: 'Fitzgerald 2000 (sin verificar)', url: null },
    MENISCO: { nombre: 'Consenso europeo y americano sobre rehabilitación del menisco (ESSKA, AOSSM y AASPT, 2025)', corto: 'Consenso del menisco 2025', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12310086/' },
    DELAWARE: { nombre: 'Guía de rehabilitación del LCA de la Universidad de Delaware (2021)', corto: 'Delaware 2021', url: 'https://bpb-us-w2.wpmucdn.com/sites.udel.edu/dist/c/3448/files/2016/01/UDPT-ACL-Rehab-Guideline-REVISED.pdf' },
    MGB: { nombre: 'Protocolo del LCA de Mass General Brigham (2024)', corto: 'Mass General 2024', url: 'https://www.massgeneralbrigham.org/content/dam/unified-xwalk/pdf/patient-education/english/rehabilitation-protocol-for-acl.pdf' },
    HSS: { nombre: 'Hospital for Special Surgery: rehabilitación tras coser el menisco', corto: 'HSS', url: 'https://www.hss.edu/files/HSSRehabilitationClinicalGuidelines-Knee-MeniscusRepair-Post-operative.pdf' },
    SANFORD: { nombre: 'Sanford Health: rehabilitación tras coser el menisco', corto: 'Sanford', url: 'https://www.sanfordhealth.org/-/media/org/files/medical-professionals/resources-and-education/standard-meniscal-repair-guideline-2.pdf' },
    COLATERAL: { nombre: 'Consenso de la sociedad alemana de rodilla sobre cruzado y colateral (2021)', corto: 'Consenso del colateral 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8649102' },
    WRIGHTINGTON: { nombre: 'Hospital de Wrightington (NHS): cruzado y colateral', corto: 'Wrightington', url: 'https://www.wwl.nhs.uk/media/Services/Sports%20Knee%20Clinic/2017_multi_ligament_acl_mcl.pdf' },
    OXFORD: { nombre: 'Hospitales de Oxford (NHS): folleto del cruzado', corto: 'Oxford', url: 'https://www.ouh.nhs.uk/media/4elhmbvs/107548acl.pdf' },
    BERKSHIRE: { nombre: 'Royal Berkshire (NHS): folleto del cruzado (2024)', corto: 'Royal Berkshire', url: 'https://royalberkshire.nhs.uk/media/4ubbobqp/anterior-cruciate-ligament-reconstruction_nov24.pdf' },
    RJAH: { nombre: 'Robert Jones and Agnes Hunt (NHS): cruzado sin ingreso (2023)', corto: 'RJAH', url: 'https://www.rjah.nhs.uk/media/wswlpdt3/daycase-acl-print-friendly.pdf' },
    SUSSEX: { nombre: 'Hospitales de Sussex (NHS): consejos tras el cruzado (2023)', corto: 'Sussex', url: 'https://www.uhsussex.nhs.uk/wp-content/uploads/2023/07/Advice-following-ACL-reconstruction.pdf' },
    LEEDS: { nombre: 'Hospitales de Leeds (NHS): operación del cruzado', corto: 'Leeds', url: 'https://www.leedsth.nhs.uk/patients/resources/anterior-cruciate-ligament-reconstruction-surgery/' },
    EASTKENT: { nombre: 'East Kent (NHS): cuidados tras coser el menisco', corto: 'East Kent', url: 'https://leaflets.ekhuft.nhs.uk/meniscal-repair-aftercare-advice/html' },
    NHS_LIG: { nombre: 'NHS: operación de ligamentos de la rodilla, preparación y recuperación', corto: 'NHS', url: 'https://www.nhs.uk/tests-and-treatments/knee-ligament-surgery/recovery/' },
    MEDLINE: { nombre: 'MedlinePlus en español: alta tras la reconstrucción del cruzado', corto: 'MedlinePlus', url: 'https://medlineplus.gov/spanish/ency/patientinstructions/000189.htm' },
    COSTASOL: { nombre: 'Hospital Costa del Sol: alta tras una artroscopia de rodilla', corto: 'Hospital Costa del Sol', url: 'https://hcs.es/html/enfermeria/web%20herramientas%20educativas/herramientas/10-UH-2300%20(Traumatolog%C3%ADa)/Recomendaciones%20al%20alta%20para%20pacientes%20tras%20una%20artroscopia%20de%20rodilla.pdf' },
    SECOT: { nombre: 'SECOT, manual del residente: fiebre tras la operación', corto: 'SECOT', url: 'https://www.secot.es/media/docs/manual_residente/C47_FIEBRE_POSTOPERATORIA_Y_DIAGNOSTICO_DIFERENCIAL_EN_CIRUGIA_TRAUMATOLOGICA.pdf' },
    NHS_TVP: { nombre: 'NHS: trombosis venosa', corto: 'NHS, trombosis', url: 'https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/' },
    NHS_TEP: { nombre: 'NHS: embolia de pulmón', corto: 'NHS, embolia', url: 'https://www.nhs.uk/conditions/pulmonary-embolism/' },
    FESEMI: { nombre: 'Sociedad Española de Medicina Interna: trombosis, información para pacientes', corto: 'FESEMI', url: 'https://www.fesemi.org/sites/default/files/documentos/enfermedades/Informacion_para_pacientes_con_ETV_2_Venosa_profunda.pdf' },
    NHS_COMP: { nombre: 'NHS: síndrome compartimental', corto: 'NHS, presión en la pierna', url: 'https://www.nhs.uk/conditions/compartment-syndrome/' },
    PINTO: { nombre: 'Pinto et al., 2017: falta de extensión tras el cruzado', corto: 'Pinto 2017', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5298440' },
    DELALOYE: { nombre: 'Delaloye et al., 2020: extensión a las 6 semanas y rigidez (3.633 operaciones, solo resumen)', corto: 'Delaloye 2020', url: 'https://pubmed.ncbi.nlm.nih.gov/31930921/' },
    GPN: { nombre: 'GPnotebook: anticonceptivos con estrógenos y cirugía (resumen de NICE)', corto: 'GPnotebook', url: 'https://gpnotebook.com/en-GB/pages/surgery/combined-oral-contraceptive-pill-and-surgery' },
    GENERAL: { nombre: 'Conocimiento clínico general (no viene de las guías anteriores): confírmalo con tu cirujano', corto: 'Conocimiento clínico general', url: null },
  };

  /* ---------- Ejercicios ---------- */
  const extPasiva = ej('ext_pasiva', 'Extensión pasiva con el talón en alto', '2 series de 5 min', 2, 'Boca arriba, con el talón apoyado en un cojín o una toalla enrollada y nada debajo de la rodilla. Deja que la gravedad la estire, con el muslo relajado. Otra opción: boca abajo con la pierna colgando fuera de la cama.', { seg: 300, video: 'heel prop knee extension ACL', fuente: 'MOON2015' });
  const deslizTalon = ej('desliz_talon', 'Deslizamiento del talón', '2 × 10', 2, 'Boca arriba, desliza el talón hacia el glúteo doblando la rodilla hasta donde puedas, aguanta un par de segundos y vuelve. Puedes ayudarte con una toalla.', { video: 'heel slides ACL rehab' });
  const cuadEstatico = ej('cuad_estatico', 'Contracción de cuádriceps', '2 × 10, aguanta 5 s', 2, 'Con la pierna estirada, aprieta el muslo empujando la parte de atrás de la rodilla contra la cama. Debes ver cómo sube la rótula.', { seg: 5, video: 'quad sets ACL rehab', fuente: 'ASP2023' });
  const slr = ej('slr', 'Elevación de pierna recta', '2 × 10', 2, 'Boca arriba, aprieta primero el cuádriceps y levanta la pierna estirada hasta la altura de la otra rodilla. Si la rodilla se dobla al subir, vuelve a la contracción de cuádriceps hasta que no pase.', { video: 'straight leg raise ACL no lag', fuente: 'MOON2015' });
  const rotula = ej('rotula', 'Movilización de la rótula', '2 min', 1, 'Pierna estirada y relajada. Desliza suavemente la rótula de lado a lado y de arriba abajo con los dedos. Para si aumenta la hinchazón.', { video: 'patella mobilization after ACL surgery', fuente: 'MOON2015', injerto: { rotuliano: 'Con injerto rotuliano es especialmente útil para que no se pegue la cicatriz (lo recomienda Mass General).' } });
  const cadera = ej('cadera', 'Cadera: pierna de lado y boca abajo', '2 × 10 de cada', 2, 'De lado, sube la pierna de arriba estirada. Luego boca abajo, sube la pierna estirada apretando el glúteo. Sin dolor en la rodilla.', { video: 'side lying hip abduction prone hip extension', fuente: 'MOON2015' });
  const bombeo = ej('bombeo', 'Mover el tobillo', '2 × 20', 2, 'Con la pierna estirada, lleva la punta del pie hacia ti y luego estírala, con ganas. Despierta la circulación.', { video: 'ankle pumps after knee surgery', fuente: 'SUSSEX' });
  const talonesSentado = ej('talones_sentado', 'Elevación de talones', '2 × 15', 2, 'En una silla, con los pies en el suelo, sube y baja los talones despacio. Cuando te dejen apoyar todo el peso, también de pie.', { video: 'calf raises after ACL surgery', fuente: 'MOON2015' });
  const frio = ej('frio', 'Frío con compresión y pierna en alto', '15 min', 1, 'Frío envuelto en un paño (nunca hielo directo sobre la piel) con algo de compresión y la pierna por encima del corazón. Sin mojar la herida, y no mientras tengas la pierna dormida. Los primeros días, cada 2 o 3 horas; después, unas 3 veces al día.', { seg: 900, video: 'ice compression elevation knee after surgery', fuente: 'MOON2015', injerto: { rotuliano: 'Pon frío también en la zona de donde sacaron el injerto.', isquios: 'Pon frío también en la zona de donde sacaron el injerto.', cuadriceps: 'Pon frío también en la zona de donde sacaron el injerto.' } });
  const bici = ej('bici', 'Bicicleta estática', '10-20 min suave', 1, 'Resistencia baja. Si aún no das la vuelta completa, empieza con medio pedaleo adelante y atrás y baja el sillín poco a poco para ganar flexión.', { video: 'stationary bike after ACL surgery', fuente: 'MOON2015' });
  const puenteDos = ej('puente_dos', 'Puente de glúteo con dos piernas', '3 × 12', 3, 'Boca arriba con las rodillas dobladas, sube la cadera apretando el glúteo y baja despacio.', { video: 'glute bridge ACL rehab', injerto: { isquios: 'Con injerto de isquiotibiales, si tira detrás del muslo, apoya los pies más cerca del glúteo o pregunta a tu fisio.' } });
  const miniSent = ej('mini_sent', 'Mini sentadilla o sentadilla en pared', '3 × 12', 3, 'Espalda contra la pared o con las manos en un apoyo, baja poco (hasta unos 45°) con las rodillas alineadas sobre los pies y el peso repartido entre las dos piernas.', { video: 'wall squat mini squat ACL rehab', fuente: 'MOON2015' });
  const talonesPie = ej('talones_pie', 'Elevación de talones de pie', '3 × 15', 3, 'De pie, sube y baja los talones despacio. Cuando sea fácil, hazlo con una pierna.', { video: 'standing calf raise single leg', fuente: 'MOON2015' });
  const equilibrio = ej('equilibrio', 'Equilibrio a una pierna', '3 × 30 s', 3, 'De pie sobre la pierna operada, rodilla ligeramente doblada, cerca de algo para agarrarte. Para hacerlo más difícil: ojos cerrados o superficie blanda.', { seg: 30, video: 'single leg balance ACL rehab', fuente: 'MOON2015' });
  const stepUp = ej('step_up', 'Subir a un escalón', '3 × 10', 3, 'Sube a un escalón bajo con la pierna operada, controlando que la rodilla no se vaya hacia dentro. Baja despacio.', { video: 'step up ACL rehab', fuente: 'MOON2015' });
  const prensa = ej('prensa', 'Prensa de piernas (0-45°)', '3 × 12', 3, 'En máquina, con las dos piernas y poco recorrido (como media sentadilla). Sube el peso poco a poco.', { video: 'leg press ACL rehab', fuente: 'ASP2023', injerto: { isquios: 'Aspetar la permite desde la semana 3 con injerto de isquiotibiales.', rotuliano: 'Con injerto rotuliano, cuándo empezar lo decide tu fisio. Vigila el dolor en la parte delantera de la rodilla.' } });
  const extCorta = ej('ext_corta', 'Extensión de rodilla en máquina (90-45°)', '3 × 12, peso ligero', 3, 'Solo el tramo de rodilla doblada a medio estirar (de 90° a unos 45°). Desde la semana 4 y con el visto bueno de tu fisio.', { video: 'knee extension 90-45 degrees ACL', fuente: 'ASP2023', injerto: { rotuliano: 'Vigila el dolor en la parte delantera de la rodilla y baja la carga si aparece.' } });
  const curl = ej('curl_isquios', 'Curl de isquiotibiales', '3 × 12', 3, 'En máquina o con banda elástica, dobla la rodilla contra resistencia, despacio.', { video: 'hamstring curl ACL rehab', fuente: 'MOON2015', injerto: { isquios: 'Con injerto de isquiotibiales, el trabajo con resistencia llega entre las semanas 8 y 12: no lo adelantes sin tu cirujano o tu fisio.' } });
  const abdBanda = ej('abd_banda', 'Abducción de cadera con banda', '3 × 12', 3, 'Banda elástica por encima de las rodillas. De lado o de pie, separa la pierna sin girar el tronco.', { video: 'banded hip abduction', fuente: 'MOON2015' });
  const bici2 = ej('bici2', 'Bicicleta o elíptica', '15-20 min', 1, 'Aeróbico sin impacto. Sube la resistencia poco a poco.', { video: 'stationary bike ACL rehab', fuente: 'MOON2015' });
  const sentadilla = ej('sentadilla', 'Sentadilla con peso', '3 × 10', 3, 'Con mancuerna delante del pecho o barra, baja controlado con las rodillas alineadas sobre los pies.', { video: 'goblet squat ACL rehab', fuente: 'JOSPT2017' });
  const prensa1 = ej('prensa_1', 'Prensa a una pierna', '3 × 10', 3, 'Una pierna cada vez. Empieza por la sana para tener referencia y busca hacer lo mismo con la operada.', { video: 'single leg press ACL', fuente: 'MEL2' });
  const stepDown = ej('step_down', 'Bajar de un escalón', '3 × 10', 3, 'De pie sobre un escalón con la pierna operada, baja el otro talón al suelo despacio, sin que la rodilla se vaya hacia dentro.', { video: 'lateral step down ACL', fuente: 'MOON2015' });
  const zancada = ej('zancada', 'Zancada atrás o sentadilla búlgara', '3 × 8 por pierna', 3, 'Paso largo hacia atrás y baja en vertical. Cuando lo controles, con el pie de atrás en un banco.', { video: 'reverse lunge bulgarian split squat ACL', fuente: 'JOSPT2017' });
  const extCompleta = ej('ext_completa', 'Extensión de rodilla en máquina (90-0°)', '3 × 10', 3, 'Ya con el recorrido completo. Sube la carga de forma gradual.', { video: 'knee extension machine ACL rehab', fuente: 'MOON2015', injerto: { rotuliano: 'Vigila el dolor en la parte delantera de la rodilla.' } });
  const pesoMuerto = ej('peso_muerto', 'Peso muerto rumano', '3 × 10', 3, 'Con mancuernas, baja el tronco con la espalda recta y las rodillas algo dobladas, notando estirar detrás del muslo.', { video: 'romanian deadlift ACL rehab', injerto: { isquios: 'Con injerto de isquiotibiales, empieza ligero y solo con el visto bueno de tu fisio.' } });
  const puenteUno = ej('puente_uno', 'Puente a una pierna', '3 × 12', 3, 'Como el puente normal pero con una sola pierna apoyada. Más difícil: talón sobre un banco.', { video: 'single leg glute bridge', fuente: 'MEL2', injerto: { isquios: 'Carga mucho los isquiotibiales: con ese injerto puede costar más al principio.' } });
  const talonesUno = ej('talones_uno', 'Elevación de talón a una pierna', '3 × 15', 3, 'En el borde de un escalón, sube y baja el talón despacio (unos 2 s cada repetición).', { video: 'single leg calf raise step', fuente: 'MEL2' });
  const planchaLat = ej('plancha_lat', 'Plancha lateral', '3 × 30 s por lado', 3, 'Con el antebrazo en el suelo y los pies, cuerpo recto. Si cuesta, con las rodillas apoyadas.', { seg: 30, video: 'side plank', fuente: 'MEL2' });
  const perturb = ej('perturbaciones', 'Equilibrio con perturbaciones', '3 × 30 s', 3, 'A una pierna sobre una superficie blanda, lanzando y recibiendo una pelota o con alguien que te dé pequeños empujones.', { seg: 30, video: 'single leg balance perturbation ACL', fuente: 'MOON2015' });
  const core = ej('core', 'Tronco: bicho muerto', '3 × 10', 3, 'Boca arriba con brazos y piernas en alto, baja a la vez el brazo y la pierna contrarios sin arquear la espalda.', { video: 'dead bug exercise', fuente: 'ASP2023' });
  const pogos = ej('pogos', 'Rebotes (pogos)', '3 × 20 rebotes', 3, 'Saltitos cortos y rápidos en el sitio, primero con las dos piernas y después con una. Sin dolor: es la prueba de que la rodilla tolera el impacto.', { video: 'pogo hops ACL return to running', fuente: 'ASP2023' });
  const aterrizaje = ej('aterrizaje', 'Saltar y aterrizar con las dos piernas', '3 × 6', 3, 'Salta poco y cae suave, con las rodillas alineadas sobre los pies, cadera atrás, y aguanta 2 s sin moverte.', { video: 'landing technique ACL drop squat', fuente: 'MEL2' });
  const tijera = ej('tijera', 'Saltos de tijera', '3 × 6 por pierna', 3, 'Desde zancada, salta y cambia de pierna en el aire. Cae controlado.', { video: 'split squat jumps ACL rehab', fuente: 'MEL2' });
  const aterrizaje1 = ej('aterrizaje_1', 'Aterrizaje a una pierna desde un escalón', '3 × 6', 3, 'Déjate caer desde un escalón bajo sobre la pierna operada y aguanta 3 s sin moverte, rodilla alineada.', { video: 'single leg landing ACL', fuente: 'MEL2' });
  const trote = ej('trote', 'Andar y trotar', '1 min trotando + 1 min andando, × 10', 10, 'Terreno llano o cinta, días alternos. Si al día siguiente la rodilla no está más hinchada ni dolorida, alarga el trote poco a poco. Ninguna guía fija el programa exacto: ajústalo con tu fisio.', { video: 'return to running program after ACL', fuente: 'ASP2023' });
  const fuerzaMant = ej('fuerza_mant', 'Fuerza: sentadilla, prensa a una pierna, extensión y curl', '3 × 8 de cada', 3, 'Mantén el trabajo de gimnasio mientras empiezas a correr y saltar.', { video: 'ACL strength training late stage', fuente: 'JOSPT2017' });
  const agilidad = ej('agilidad', 'Escalera de agilidad y skipping', '3 rondas', 3, 'Pies rápidos, cortos y ligeros. Empieza al 50-75 % de tu velocidad.', { video: 'agility ladder drills ACL rehab', fuente: 'MOON2015' });
  const lateral = ej('lateral', 'Desplazamientos laterales y carioca', '3 × 20 m', 3, 'De lado sin cruzar los pies y luego cruzando (carioca). Al 50-75 % de velocidad.', { video: 'lateral shuffle carioca drill', fuente: 'MOON2015' });
  const ocho = ej('ocho', 'Carrera en ocho', '4 vueltas', 4, 'Corre haciendo un ocho alrededor de dos conos. Al 50-75 % de velocidad, sin dolor ni sensación de inestabilidad.', { video: 'figure 8 running drill ACL', fuente: 'MOON2015' });
  const saltos1 = ej('saltos_1', 'Saltos a una pierna: adelante, atrás y de lado', '3 × 8', 3, 'Saltos cortos sobre la pierna operada, aterrizando estable antes del siguiente.', { video: 'single leg hops multidirectional ACL', fuente: 'ASP2023' });
  const cajon = ej('cajon', 'Saltos al cajón', '3 × 6', 3, 'Salta a un cajón bajo con las dos piernas y baja andando, no saltando.', { video: 'box jumps ACL rehab', fuente: 'ASP2023' });
  const fuerzaAlta = ej('fuerza_alta', 'Fuerza intensa: sentadilla, peso muerto y zancadas', '4 × 6 de cada', 4, 'Cargas altas y técnica limpia para acercar la pierna operada al 90 % de la sana.', { video: 'heavy strength training ACL late stage', fuente: 'MOON2015' });
  const prevencion = ej('prevencion', 'Programa de prevención (tipo FIFA 11+)', '15 min', 1, 'Calentamiento con carrera, fuerza, saltos y equilibrio antes de cada entrenamiento. Hazlo siempre, también cuando te den el alta.', { video: 'FIFA 11+ warm up', fuente: 'MEL2' });
  const deporte = ej('deporte', 'Entrenamiento de tu deporte, de menos a más', 'Según tu equipo', 1, 'Gestos de tu deporte sin oposición, luego con oposición controlada y después entrenamiento completo, antes de competir.', { video: 'return to sport progression ACL', fuente: 'ASP2023' });
  const esprint = ej('esprint', 'Esprints y cambios de dirección', '6-8 repeticiones', 6, 'Aceleraciones, frenadas y cambios de dirección, subiendo hasta el 100 % cuando no haya dolor ni inestabilidad.', { video: 'change of direction drills ACL', fuente: 'MOON2015' });

  /* Notas para una rodilla con el menisco roto o posiblemente roto (antes de operar).
     Límites conservadores: opinión clínica del auditor, no vienen de una guía concreta. */
  const MR = {
    flex: 'Menisco tocado: no la fuerces. Si notas un tope, un enganche o dolor en la parte interna, para ahí.',
    carga: 'Menisco tocado: con peso, no bajes de 60-70° de flexión y no gires la rodilla con el pie apoyado.',
    impacto: 'Menisco tocado: solo si no hay derrame ni fallos de la rodilla y tu fisio lo aprueba.',
  };
  extPasiva.meniscoRoto = 'Menisco tocado: deja que estire sola. No empujes contra un tope duro: un bloqueo no se vence con peso.';
  deslizTalon.meniscoRoto = MR.flex;
  bici.meniscoRoto = 'Buena opción con el menisco tocado: gana flexión poco a poco, sin forzar.';
  [miniSent, prensa, stepUp, stepDown, puenteUno].forEach(e => { e.meniscoRoto = MR.carga; });
  curl.meniscoRoto = 'Menisco tocado: sin dolor en la parte interna de la rodilla; si duele, menos recorrido.';
  perturb.meniscoRoto = 'Menisco tocado: sin giros bruscos sobre la pierna apoyada.';
  aterrizaje.meniscoRoto = MR.impacto;

  /* ---------- Técnica, esfuerzo, registro y variantes en casa ----------
     Pautas generales de ejecución, escritas para la app: no son criterios clínicos ni salen de las guías.
     Son orientativas y, si tu fisio dice otra cosa, manda lo suyo. */
  const TECNICA = {
    ext_pasiva: ['Nada debajo de la rodilla: solo el talón en alto', 'Muslo relajado: deja que la gravedad trabaje', 'Tirantez detrás de la rodilla vale; dolor fuerte, no'],
    desliz_talon: ['Talón pegado a la cama o al suelo', 'Dobla hasta notar tensión, sin rebotes', 'Vuelve despacio hasta estirar del todo'],
    cuad_estatico: ['Empuja la parte de atrás de la rodilla hacia abajo', 'Mira que la rótula suba', 'Aguanta sin contener la respiración'],
    slr: ['Aprieta el muslo antes de levantar', 'Rodilla recta durante toda la subida', 'Sube hasta la altura de la otra rodilla y baja despacio'],
    rotula: ['Pierna estirada y muslo relajado', 'Movimientos suaves en las cuatro direcciones', 'Para si la rodilla se hincha más'],
    cadera: ['Tronco quieto, sin girar la cadera', 'Pierna estirada y punta del pie al frente', 'Sube despacio y baja controlando'],
    talones_sentado: ['Peso repartido en los dos pies', 'Sube del todo y baja despacio'],
    frio: ['Siempre con un paño entre el frío y la piel', 'Pierna por encima del corazón', 'Quítalo si notas quemazón o la piel muy blanca'],
    bici: ['Sillín alto al principio: abajo la rodilla casi se estira', 'Resistencia baja y pedaleo redondo', 'Si no da la vuelta, medio pedaleo adelante y atrás'],
    puente_dos: ['Pies a la anchura de la cadera', 'Sube apretando el glúteo, sin arquear la espalda', 'Baja despacio'],
    mini_sent: ['Rodillas en la línea de los pies, sin irse hacia dentro', 'Peso en los talones y repartido en las dos piernas', 'Baja poco y controlado'],
    talones_pie: ['Sube recto, sin echar el peso a los dedos pequeños', 'Arriba un segundo y baja despacio'],
    equilibrio: ['Rodilla un poco doblada, no bloqueada', 'Cadera nivelada, sin dejarla caer', 'Mira un punto fijo al frente'],
    step_up: ['Todo el pie en el escalón', 'Rodilla hacia el segundo dedo del pie', 'Sube con la pierna de arriba, sin impulsarte con la de abajo'],
    prensa: ['Espalda y cadera pegadas al respaldo', 'Rodillas en la línea de los pies', 'Recorrido corto y sin bloquear la rodilla arriba'],
    ext_corta: ['Solo el tramo de 90° a unos 45°', 'Sube y baja despacio, sin tirones', 'Peso que puedas mover sin dolor delante de la rodilla'],
    curl_isquios: ['Cadera quieta, sin levantarla', 'Dobla despacio y baja aún más despacio', 'Para si tira de la zona del injerto'],
    abd_banda: ['Tronco recto, sin inclinarte', 'Pies al frente, sin girar la pierna', 'Banda tensa todo el rato'],
    bici2: ['Empieza suave los primeros minutos', 'Sube la resistencia poco a poco', 'Rodilla alineada con el pie al pedalear'],
    sentadilla: ['Rodillas en la línea de los pies', 'Cadera atrás y pecho alto', 'Baja hasta donde controles sin dolor'],
    prensa_1: ['Empieza por la sana para tener referencia', 'Rodilla alineada con el pie', 'La misma profundidad con las dos piernas'],
    step_down: ['Pelvis nivelada, sin dejarla caer', 'Rodilla hacia el segundo dedo, no hacia dentro', 'Baja en unos 3 s y toca el suelo con el talón'],
    zancada: ['Baja en vertical, con el tronco recto', 'Rodilla de delante sobre el pie', 'Empuja con el talón de la pierna de delante'],
    ext_completa: ['Estira del todo sin dar un golpe', 'Baja en 2-3 s', 'Si duele delante de la rodilla, menos peso'],
    peso_muerto: ['Espalda recta y mancuernas pegadas a las piernas', 'Rodillas algo dobladas y quietas', 'Lleva la cadera atrás hasta notar el estiramiento'],
    puente_uno: ['Cadera nivelada al subir', 'Empuja con el talón', 'Baja despacio sin dejar caer la cadera'],
    talones_uno: ['Sube del todo, unos 2 s cada repetición', 'Rodilla estirada, sin bloquearla', 'La mano en la pared, para el equilibrio y no para empujar'],
    plancha_lat: ['Cuerpo en línea de la cabeza a los pies', 'Cadera alta, sin dejarla caer', 'Respira con normalidad'],
    perturbaciones: ['Rodilla un poco doblada y alineada', 'Recupera el equilibrio sin girar la rodilla', 'Empieza con empujones suaves'],
    core: ['Zona lumbar pegada al suelo', 'Baja brazo y pierna contrarios despacio', 'Suelta el aire al bajar'],
    pogos: ['Rebotes cortos sobre la parte delantera del pie', 'Rodillas casi estiradas y alineadas', 'Cae suave y en silencio'],
    aterrizaje: ['Cae sobre la parte delantera del pie y amortigua', 'Rodillas en la línea de los pies', 'Aguanta 2 s sin moverte'],
    tijera: ['Tronco recto', 'Cae suave, con las rodillas alineadas', 'Para si pierdes el control'],
    aterrizaje_1: ['Cae con la rodilla algo doblada', 'Rodilla alineada con el pie', 'Aguanta 3 s sin moverte'],
    trote: ['Pasos cortos y ligeros', 'Terreno llano', 'Si al día siguiente está peor, repite la sesión'],
    fuerza_mant: ['Técnica limpia antes que más peso', 'Sube la carga poco a poco', 'Rodillas alineadas en todos los ejercicios'],
    agilidad: ['Pies rápidos y ligeros', 'Mirada al frente', 'Empieza al 50-75 % de tu velocidad'],
    lateral: ['Rodillas un poco dobladas y cadera baja', 'De lado, sin cruzar los pies', 'Frena sin que la rodilla se vaya hacia dentro'],
    ocho: ['Baja el centro de gravedad en las curvas', 'Pasos cortos al girar', 'Sin dolor ni sensación de inestabilidad'],
    saltos_1: ['Aterriza estable antes del siguiente salto', 'Rodilla alineada con el pie', 'Saltos cortos al principio'],
    cajon: ['Cajón bajo al principio', 'Cae suave arriba, con las rodillas alineadas', 'Baja andando, no saltando'],
    fuerza_alta: ['Calienta con series ligeras antes', 'Técnica limpia en cada repetición', 'Descansa 2-3 min entre series'],
    prevencion: ['Antes de cada entrenamiento', 'Cuida la técnica de los aterrizajes', 'No te lo saltes aunque vayas con prisa'],
    deporte: ['De menos a más: sin oposición, con oposición controlada y entrenamiento completo', 'Sube un escalón cada vez', 'Para si la rodilla se hincha o falla'],
    esprint: ['Calienta bien antes', 'Frena en varios pasos, sin bloquear la rodilla', 'Sube la velocidad poco a poco'],
  };
  /* Esfuerzo orientativo en los ejercicios de fuerza (RPE de 0 a 10; 10 = no podrías hacer ni una repetición más) */
  const RPE = {
    puente_dos: '5-6', mini_sent: '5-6', talones_pie: '6', step_up: '6', prensa: '6-7', ext_corta: '5-6', curl_isquios: '6', abd_banda: '6',
    sentadilla: '7', prensa_1: '7', step_down: '6-7', zancada: '7', ext_completa: '7', peso_muerto: '7', puente_uno: '7', talones_uno: '7',
    plancha_lat: '7', core: '6', fuerza_mant: '7-8', fuerza_alta: '8',
  };
  /* Sin peso ni repeticiones que apuntar: solo una nota */
  const SIN_REGISTRO = ['ext_pasiva', 'rotula', 'frio', 'trote', 'prevencion', 'deporte'];
  /* Variante sin máquinas para entrenar en casa (desde la fase de fuerza y control) */
  const CASA = {
    prensa: { nombre: 'Levantarse de una silla con las dos piernas', desc: 'Siéntate y levántate despacio de una silla alta y firme, con el peso repartido entre las dos piernas. Cuanto más alta la silla, más fácil.', tecnica: ['Mismo peso en los dos pies', 'Rodillas alineadas con los pies', 'Baja en 2-3 s, sin dejarte caer'] },
    ext_corta: { nombre: 'Extensión de rodilla con banda, medio recorrido', desc: 'En una silla, con una banda atada al tobillo y a la pata de atrás. Estira solo hasta medio camino y vuelve despacio.' },
    bici: { nombre: 'Andar en llano', dosis: '10-15 min', desc: 'Terreno llano y calzado cerrado. Con las muletas si aún cojeas.', tecnica: ['Apoya primero el talón', 'Pasos iguales con las dos piernas', 'Para si empiezas a cojear'] },
    sentadilla: { nombre: 'Sentadilla con mochila o garrafas', desc: 'Con una mochila cargada o dos garrafas de agua. Baja controlado con las rodillas alineadas sobre los pies.' },
    prensa_1: { nombre: 'Levantarse de una silla a una pierna', desc: 'Siéntate y levántate de una silla firme solo con la pierna operada, bajando despacio. Si cuesta, usa una silla más alta.', tecnica: ['Brazos cruzados o al frente', 'Rodilla alineada con el pie', 'Baja en 2-3 s, sin dejarte caer'] },
    ext_completa: { nombre: 'Extensión de rodilla en silla con banda o tobillera', desc: 'En una silla alta, con una banda o un peso en el tobillo, estira la rodilla del todo y baja despacio. Con el recorrido que te haya autorizado tu fisio.' },
    curl_isquios: { nombre: 'Curl de isquios con banda', desc: 'Boca abajo o de pie, con una banda atada a un mueble firme y al tobillo, dobla la rodilla despacio contra la banda.' },
    bici2: { nombre: 'Andar a paso ligero o subir escaleras', dosis: '15-20 min', desc: 'Aeróbico sin impacto, a un ritmo que te deje hablar.', tecnica: ['Pasos firmes, sin cojear', 'Sube el ritmo poco a poco', 'En las escaleras, rodilla alineada con el pie'] },
    fuerza_mant: { nombre: 'Fuerza en casa: sentadilla con mochila, silla a una pierna, extensión y curl con banda', desc: 'Mantén la fuerza mientras empiezas a correr y saltar. Si puedes, una sesión por semana en el gimnasio.' },
    fuerza_alta: { nombre: 'Fuerza en casa: búlgara con peso, peso muerto a una pierna y zancadas', dosis: '4 × 8-10 de cada', desc: 'En casa cuesta llegar a cargas altas: usa mochila o garrafas, baja despacio y acaba cada serie cerca del fallo con buena técnica. Si puedes, una sesión por semana en el gimnasio.' },
    cajon: { nombre: 'Saltos a un escalón firme', desc: 'Salta con las dos piernas a un escalón bajo y estable, y baja andando.' },
    agilidad: { nombre: 'Pies rápidos con marcas en el suelo', desc: 'Marca una escalera en el suelo con cinta o calcetines. Pies rápidos, cortos y ligeros, al 50-75 % de tu velocidad.' },
  };

  /* Calentamiento corto propio, al principio de la sesión desde la fase de fuerza y control */
  const CALENTAMIENTO = [
    ej('cal_bici', 'Bici o elíptica suave', '5 min', 1, 'Para que la rodilla entre en calor, con resistencia baja.', { seg: 300, video: 'stationary bike warm up knee', tecnica: ['Resistencia baja', 'Pedaleo redondo y constante'], casa: { nombre: 'Marcha en el sitio o subir y bajar un escalón', dosis: '3-5 min', desc: 'A ritmo suave, con la rodilla alineada con el pie.', tecnica: ['Ritmo suave', 'Rodilla alineada con el pie'] } }),
    ej('cal_puente', 'Puente de glúteo', '1 × 10', 1, 'Sin peso, para despertar el glúteo antes de cargar.', { video: 'glute bridge', tecnica: ['Sube apretando el glúteo', 'Sin arquear la espalda'] }),
    ej('cal_lateral', 'Pasos laterales con banda', '2 × 10 pasos por lado', 2, 'Banda alrededor de las rodillas o los tobillos, rodillas algo dobladas. Sin banda también vale.', { video: 'banded lateral walk', tecnica: ['Rodillas un poco dobladas', 'Pies al frente, sin juntarlos del todo'] }),
    ej('cal_sentadilla', 'Sentadilla sin peso', '1 × 10', 1, 'Hasta donde controles y despacio. Es para preparar, no para cansarte.', { video: 'bodyweight squat technique', tecnica: ['Rodillas en la línea de los pies', 'Baja despacio y sube sin prisa'] }),
  ];
  CALENTAMIENTO.forEach(e => { e.rpe = '3-4'; e.cal = true; e.sinRegistro = true; });
  CALENTAMIENTO[3].meniscoRoto = MR.carga;

  const evitarEspera = [
    'Forzar la extensión o la flexión contra un tope duro: un bloqueo del menisco no se vence insistiendo',
    'Agacharte profundo con peso (más de 60-70°) y girar la rodilla con el pie apoyado',
    'Pivotes, cambios de dirección y deportes de contacto: cada vez que la rodilla se va puede dañar el menisco y el cartílago',
    'Correr o saltar sin el visto bueno de tu cirujano',
    'Seguir con un ejercicio que hace que la rodilla falle, enganche o se bloquee: déjalo y avisa',
  ];

  /* ---------- Fases ---------- */
  const fases = {
    p1: {
      id: 'p1', nombre: 'Calmar la rodilla', semanas: '',
      sesiones: { porDia: 1 }, frecuencia: 'Movilidad todos los días. Frío y pierna en alto si se hincha.',
      objetivos: ['Bajar la hinchazón', 'Recuperar la extensión completa y casi toda la flexión, sin forzar', 'Caminar sin cojear', 'Despertar el cuádriceps'],
      foco: ['Rodilla recta del todo', 'Bajar la hinchazón', 'Caminar sin cojear'],
      criterios: [
        { id: 'der', texto: 'Sin derrame o solo una traza', medida: 'derrame_max', umbral: 'traza', fuente: 'DO_5A' },
        { id: 'ext', texto: 'Extensión completa: 0°, tan recta como la otra', medida: 'ext_max', umbral: 0, fuente: 'MEL2' },
        { id: 'flex', texto: 'Flexión de 120° o más (si engancha o hay tope, no la fuerces y díselo al fisio)', medida: 'flex_min', umbral: 120, fuente: 'MOON2015' },
        { id: 'slr', texto: 'Levantas la pierna recta sin que se doble la rodilla', medida: 'slr_sin_lag', fuente: 'MOON2015' },
        { id: 'marcha', texto: 'Caminas sin cojear', medida: 'sin_cojera', fuente: 'MOON2015' },
        { id: 'dolor', texto: 'Poco o ningún dolor al moverte (2/10 o menos)', medida: 'dolor_max', umbral: 2, fuente: 'DO_5A' },
      ],
      ejercicios: [extPasiva, deslizTalon, cuadEstatico, slr, cadera, talonesPie, bici, frio],
      evitar: evitarEspera,
      fuentes: ['DO_5A', 'MEL2', 'MOON2015'],
    },
    p2: {
      id: 'p2', nombre: 'Fuerza antes de operar', semanas: '',
      sesiones: { porSemana: 3 }, frecuencia: 'Fuerza 2-3 días por semana (JOSPT). Los demás días, solo movilidad y bici.',
      objetivos: ['Ganar fuerza de cuádriceps, isquiotibiales, cadera y gemelo con carga progresiva', 'Mantener la rodilla tranquila (sin derrame) mientras subes la carga', 'Que la rodilla no falle'],
      foco: ['Fuerza de cuádriceps', 'Rodilla sin hinchazón', 'Que no falle'],
      criterios: [
        { id: 'der', texto: 'Sin derrame (o solo traza) en las medidas de las últimas 2 semanas', medida: 'derrame_estable', umbral: 'traza', dias: 14, fuente: 'DO_5A' },
        { id: 'fallos', texto: 'La rodilla no ha fallado en las últimas 4 semanas', medida: 'sin_fallos', dias: 28, fuente: 'DO_5A' },
        { id: 'cuad', texto: 'Fuerza del cuádriceps al 80 % de la sana (Melbourne pide 90 % antes de operar)', medida: 'lsi_cuad', umbral: 80, fuente: 'MEL2' },
        { id: 'ext', texto: 'Mantienes la extensión completa (0°)', medida: 'ext_max', umbral: 0, fuente: 'MEL2' },
      ],
      ejercicios: [bici2, miniSent, prensa, stepUp, extCorta, curl, puenteDos, puenteUno, talonesUno, abdBanda, equilibrio, extPasiva],
      evitar: evitarEspera,
      fuentes: ['JOSPT2017', 'MEL2', 'ASP2023', 'DO_5A'],
    },
    p3: {
      id: 'p3', nombre: 'Control y llegar fuerte a la operación', semanas: '',
      sesiones: { porSemana: 3 }, frecuencia: 'Fuerza y control 2-3 días por semana hasta el día de la operación.',
      objetivos: ['Equilibrio y control de la rodilla con perturbaciones', 'Fuerza cerca del 90 % de la pierna sana', 'Guardar tus medidas de antes de operar para comparar después', 'Llegar a la operación con la rodilla tranquila, recta y fuerte'],
      foco: ['Equilibrio y control', 'Fuerza al 90 %', 'Medidas de antes de operar'],
      criterios: [
        { id: 'ext', texto: 'Extensión completa (0°), confirmada por tu fisio', medida: 'ext_max', umbral: 0, profesional: true, fuente: 'MEL2' },
        { id: 'flex', texto: 'Flexión de 120° o más', medida: 'flex_min', umbral: 120, fuente: 'MOON2015' },
        { id: 'der', texto: 'Sin derrame (Melbourne pide cero antes de operar)', medida: 'derrame_estable', umbral: 'traza', dias: 14, fuente: 'MEL2' },
        { id: 'cuad', texto: 'Fuerza del cuádriceps al 90 % de la sana', medida: 'lsi_cuad', umbral: 90, fuente: 'MEL2' },
        { id: 'resist', texto: 'Puente, gemelo, plancha lateral y silla a una pierna al 85 % de la sana', medida: 'resistencia', umbral: 85, fuente: 'MEL2' },
        { id: 'fallos', texto: 'La rodilla no ha fallado en las últimas 4 semanas', medida: 'sin_fallos', dias: 28, fuente: 'DO_5A' },
        { id: 'base', texto: 'Medidas de antes de operar guardadas: movilidad de las dos rodillas, derrame, perímetros, fuerza, resistencia y equilibrio', medida: 'linea_base', fuente: 'MEL2' },
      ],
      ejercicios: [perturb, equilibrio, miniSent, prensa, stepDown, curl, puenteUno, talonesUno, planchaLat, core, abdBanda, aterrizaje, bici2],
      evitar: evitarEspera,
      fuentes: ['MEL2', 'DO_5A', 'MOON2015'],
    },
    /* Fase antigua de un solo bloque: se conserva para perfiles guardados antes de partirla en p1-p3 (se migran a p1). */
    prehab: {
      id: 'prehab', nombre: 'Antes de operar', semanas: '',
      sesiones: { porSemana: 3 }, frecuencia: 'Unas 3 veces por semana. Delaware-Oslo hacía 10 sesiones en 5 semanas.',
      objetivos: ['Bajar la hinchazón todo lo posible', 'Recuperar la extensión completa y casi toda la flexión', 'Fuerza de cuádriceps e isquiotibiales cerca del 90 % de la pierna sana', 'Caminar sin cojear y levantar la pierna recta sin que se doble', 'Aprender los ejercicios que harás después de operarte'],
      foco: ['Rodilla recta del todo (0°)', 'Bajar la hinchazón', 'Despertar el cuádriceps'],
      criterios: [
        { id: 'ext', texto: 'Extensión completa: 0°, tan recta como la otra', medida: 'ext_max', umbral: 0, fuente: 'MEL2' },
        { id: 'flex', texto: 'Flexión de 120° o más', medida: 'flex_min', umbral: 120, fuente: 'MOON2015' },
        { id: 'der', texto: 'Sin derrame o solo una traza (Melbourne pide cero)', medida: 'derrame_max', umbral: 'traza', fuente: 'MEL2' },
        { id: 'slr', texto: 'Levantas la pierna recta sin que se doble la rodilla', medida: 'slr_sin_lag', fuente: 'MOON2015' },
        { id: 'marcha', texto: 'Caminas sin cojear', medida: 'sin_cojera', fuente: 'MOON2015' },
        { id: 'cuad', texto: 'Fuerza del cuádriceps al 90 % de la sana (si tienes cómo medirla)', medida: 'lsi_cuad', umbral: 90, fuente: 'MEL2' },
        { id: 'ref', texto: 'Has guardado tus medidas de antes de operar (saltos, fuerza) para comparar después', medida: 'manual', fuente: 'MEL2' },
      ],
      ejercicios: [extPasiva, deslizTalon, cuadEstatico, slr, puenteDos, miniSent, talonesPie, equilibrio, bici],
      evitar: ['Pivotes y cambios de dirección bruscos', 'Llegar a la operación con la rodilla hinchada, sin extensión o muy débil: se asocia a peores resultados (Melbourne)'],
      fuentes: ['MEL2', 'MOON2015', 'DO_5A'],
    },
    f1: {
      id: 'f1', nombre: 'Proteger y estirar', semanas: '0-2',
      sesiones: { porDia: 3 }, frecuencia: 'Tres sesiones cortas al día. Frío y pierna en alto entre medias.',
      objetivos: ['Extensión completa en las primeras 2-3 semanas', 'Controlar el dolor y la hinchazón', 'Despertar el cuádriceps hasta levantar la pierna recta sin que se doble', 'Caminar sin cojear y dejar las muletas'],
      foco: ['Rodilla recta del todo', 'Despertar el cuádriceps', 'Bajar la hinchazón'],
      criterios: [
        { id: 'ext', texto: 'Extensión: que no falten más de 5° (lo ideal, tan recta como la otra)', medida: 'ext_max', umbral: 5, fuente: 'PINTO' },
        { id: 'flex', texto: 'Flexión de 110° o más', medida: 'flex_min', umbral: 110, fuente: 'MOON2015' },
        { id: 'slr', texto: 'Levantas la pierna recta sin que se doble la rodilla', medida: 'slr_sin_lag', fuente: 'MOON2015' },
        { id: 'der', texto: 'Derrame mínimo (como mucho 1+)', medida: 'derrame_max', umbral: '1+', fuente: 'MOON2015' },
        { id: 'marcha', texto: 'Caminas sin cojear y sin muletas', medida: 'sin_cojera', fuente: 'MOON2015' },
        { id: 'escaleras', texto: 'Subes y bajas escaleras alternando los pies, sin dolor ni inestabilidad', medida: 'manual', fuente: 'MOON2015' },
      ],
      ejercicios: [bombeo, cuadEstatico, deslizTalon, slr, rotula, cadera, talonesSentado, extPasiva],
      evitar: ['Poner una almohada debajo de la rodilla para dormir: estropea la extensión', 'La máquina de movimiento pasivo continuo: no aporta más que moverte tú (Aspetar, MOON)', 'Inmovilizar la rodilla por tu cuenta: no quita dolor y debilita el músculo (Aspetar). Si te han puesto rodillera, llévala como te hayan dicho', 'Ejercicios de cuádriceps en máquina antes de lo que diga tu fisio'],
      fuentes: ['MOON2015', 'ASP2023', 'MEL2', 'JOSPT2017'],
    },
    f2: {
      id: 'f2', nombre: 'Fuerza temprana', semanas: '2-6',
      sesiones: { porDia: 1 }, frecuencia: 'Una sesión al día. El trabajo de fuerza, 2-3 días por semana (JOSPT).',
      objetivos: ['Movilidad completa', 'Ganar fuerza, sobre todo de cuádriceps, con carga progresiva', 'Empezar a trabajar el equilibrio', 'Mantener la hinchazón y el dolor al mínimo'],
      foco: ['Llegar a 125° de flexión', 'Fuerza de cuádriceps', 'Equilibrio a una pierna'],
      criterios: [
        { id: 'ext', texto: 'Extensión completa: 0°, tan recta como la otra', medida: 'ext_max', umbral: 0, fuente: 'MEL2' },
        { id: 'flex', texto: 'Flexión de 125° o más', medida: 'flex_min', umbral: 125, fuente: 'MEL2' },
        { id: 'der', texto: 'Sin derrame o solo una traza', medida: 'derrame_max', umbral: 'traza', fuente: 'MEL2' },
        { id: 'slr', texto: 'Levantas la pierna recta sin que se doble la rodilla', medida: 'slr_sin_lag', fuente: 'MEL2' },
        { id: 'funcion', texto: 'Tu rodilla funciona en el día a día por encima de 7 sobre 10', medida: 'funcion_min', umbral: 7, fuente: 'MOON2015' },
      ],
      ejercicios: [bici, miniSent, stepUp, prensa, extCorta, curl, talonesPie, equilibrio, abdBanda, extPasiva],
      evitar: ['Correr, saltar o pivotar', 'Subir la carga si al día siguiente aumentan el dolor o la hinchazón (Melbourne)', 'Extensión de rodilla en máquina fuera del tramo 90-45° antes de la semana 4-6'],
      fuentes: ['MOON2015', 'ASP2023', 'MEL2', 'JOSPT2017'],
    },
    f3: {
      id: 'f3', nombre: 'Fuerza y control', semanas: '6-12',
      sesiones: { porSemana: 3 }, frecuencia: 'Gimnasio 2-3 días por semana (JOSPT).',
      objetivos: ['Mantener la movilidad completa', 'Recuperar casi toda la fuerza y el equilibrio a una pierna', 'Sentadilla a una pierna limpia, sin que la rodilla se vaya hacia dentro', 'Preparar la vuelta a correr'],
      foco: ['Fuerza a una pierna', 'Sentadilla a una pierna limpia', 'Equilibrio'],
      criterios: [
        { id: 'ext', texto: 'Extensión completa: 0°, tan recta como la otra', medida: 'ext_max', umbral: 0, fuente: 'ASP2023' },
        { id: 'flex', texto: 'Flexión al 95 % de la rodilla sana', medida: 'flex_pct', umbral: 95, fuente: 'ASP2023' },
        { id: 'der', texto: 'Sin derrame o solo una traza', medida: 'derrame_max', umbral: 'traza', fuente: 'ASP2023' },
        { id: 'dolor', texto: 'Prácticamente sin dolor en el día a día (2/10 o menos)', medida: 'dolor_max', umbral: 2, fuente: 'ASP2023' },
        { id: 'resist', texto: 'Puente, gemelo, plancha lateral y silla a una pierna al 85 % de la sana (mínimos: 20, 20, 30 s y 10)', medida: 'resistencia', umbral: 85, fuente: 'MEL2' },
        { id: 'equil', texto: 'Equilibrio a una pierna: 43 s con ojos abiertos y 9 s con ojos cerrados', medida: 'equilibrio', fuente: 'MEL2' },
        { id: 'cuad', texto: 'Fuerza del cuádriceps por encima del 80 % de la sana', medida: 'lsi_cuad', umbral: 80, fuente: 'ASP2023' },
        { id: 'sentadilla', texto: 'Sentadilla a una pierna desde un cajón de 20 cm, 5 repeticiones limpias (sin que la rodilla se vaya hacia dentro ni se mueva la pelvis)', medida: 'manual', fuente: 'MEL2' },
        { id: 'pogos', texto: 'Rebotes a una pierna (pogos) sin dolor', medida: 'manual', fuente: 'ASP2023' },
        { id: 'tiempo', texto: 'Al menos 12 semanas desde la operación (los estudios usan entre 8 y 16)', medida: 'semanas_min', umbral: 12, solo: 'operado', fuente: 'ASP2023' },
      ],
      ejercicios: [sentadilla, prensa1, stepDown, zancada, extCompleta, curl, puenteUno, talonesUno, planchaLat, perturb, core, bici2],
      evitar: ['Cortes, pivotes y deporte', 'Subir de golpe el trabajo excéntrico (bajar despacio con carga): Melbourne pide descanso y vigilar la rótula'],
      fuentes: ['MEL2', 'ASP2023', 'MOON2015', 'JOSPT2017'],
    },
    f4: {
      id: 'f4', nombre: 'Vuelta a correr', semanas: '12-16', semanasSC: '20-24', carrera: true,
      sesiones: { porSemana: 3 }, frecuencia: 'Carrera en días alternos y gimnasio 2-3 días por semana.',
      objetivos: ['Volver a correr de forma progresiva, sin dolor ni hinchazón', 'Empezar a saltar: primero con las dos piernas, luego con una', 'Aterrizar y frenar con buena técnica', 'Mantener la fuerza'],
      foco: ['Correr sin dolor', 'Aterrizajes limpios', 'Mantener el gimnasio'],
      criterios: [
        { id: 'correr', texto: 'Corres seguido sin dolor y sin más hinchazón al día siguiente', medida: 'manual', fuente: 'MOON2015' },
        { id: 'saltar', texto: 'Saltas con las dos piernas y con una sin dolor, derrame ni fallos', medida: 'manual', fuente: 'MOON2015' },
        { id: 'der', texto: 'Sin derrame (0)', medida: 'derrame_max', umbral: '0', fuente: 'MEL2' },
        { id: 'resist', texto: 'Sin diferencias entre piernas en puente, gemelo, plancha lateral y silla (95 %)', medida: 'resistencia', umbral: 95, fuente: 'MEL2' },
        { id: 'saltos', texto: 'Saltos a una pierna al 75 % de la sana', medida: 'lsi_saltos', umbral: 75, fuente: 'MOON2015' },
      ],
      ejercicios: [trote, pogos, aterrizaje, tijera, aterrizaje1, fuerzaMant],
      evitar: ['Subir a la vez la distancia y la velocidad', 'Correr sin cumplir los criterios aunque haya pasado el tiempo: el tiempo es necesario pero no suficiente (Aspetar)', 'Cortes, pivotes y deporte de contacto'],
      fuentes: ['ASP2023', 'MOON2015', 'MEL2'],
    },
    f5: {
      id: 'f5', nombre: 'Saltos y agilidad', semanas: '16-24', semanasSC: '24-28',
      sesiones: { porSemana: 3 }, frecuencia: '2-3 días por semana, con descanso entre sesiones.',
      objetivos: ['Cambios de dirección y carrera en ocho a velocidad creciente', 'Pliometría sin dolor ni inestabilidad', 'Saltos a una pierna por encima del 90 % de la sana', 'Empezar ya el programa de prevención'],
      foco: ['Cambios de dirección', 'Saltos a una pierna', 'Programa de prevención'],
      criterios: [
        { id: 'saltos', texto: 'Las cuatro pruebas de salto al 90 % de la sana (Melbourne pide más del 95 %)', medida: 'lsi_saltos', umbral: 90, todos: true, fuente: 'DO_2016' },
        { id: 'cuad', texto: 'Fuerza del cuádriceps al 90 % de la sana', medida: 'lsi_cuad', umbral: 90, fuente: 'DO_5A' },
        { id: 'funcion', texto: 'Tu rodilla funciona por encima de 8 sobre 10', medida: 'funcion_min', umbral: 8, fuente: 'MOON2015' },
        { id: 'ocho', texto: 'Corres en ocho y cambias de dirección al 75 % sin dolor ni inestabilidad', medida: 'manual', fuente: 'MOON2015' },
        { id: 'prev', texto: 'Haces el programa de prevención antes de cada entrenamiento', medida: 'manual', fuente: 'MEL2' },
      ],
      ejercicios: [prevencion, agilidad, lateral, ocho, saltos1, cajon, fuerzaAlta],
      evitar: ['Deporte con oposición o contacto todavía', 'Velocidad máxima y cambios bruscos sin cumplir los criterios', 'Darte el alta porque te sientes bien: el último tramo es el que más protege (Melbourne)'],
      fuentes: ['MOON2015', 'MEL2', 'ASP2023'],
    },
    f6: {
      id: 'f6', nombre: 'Vuelta al deporte', semanas: '24+', semanasSC: '28+',
      sesiones: { porSemana: 3 }, frecuencia: 'Entrenamiento de tu deporte más fuerza 2-3 días por semana.',
      objetivos: ['Pasar de entrenar con limitaciones a entrenar sin ellas', 'Competir solo cuando la cabeza también esté lista', 'Mantener el programa de prevención siempre'],
      foco: ['Entrenar sin limitaciones', 'Confianza', 'Prevención siempre'],
      criterios: [
        { id: 'tiempo', texto: 'Al menos 9 meses desde la operación', medida: 'semanas_min', umbral: 39, solo: 'operado', fuente: 'DO_2016' },
        { id: 'saltos', texto: 'Las cuatro pruebas de salto al 90 % o más', medida: 'lsi_saltos', umbral: 90, todos: true, fuente: 'DO_2016' },
        { id: 'cuad', texto: 'Cuádriceps al 90 % o más', medida: 'lsi_cuad', umbral: 90, fuente: 'DO_2016' },
        { id: 'isq', texto: 'Isquiotibiales al 90 % o más', medida: 'lsi_isquios', umbral: 90, fuente: 'DO_5A' },
        { id: 'der', texto: 'Sin derrame', medida: 'derrame_max', umbral: '0', fuente: 'ASP2023' },
        { id: 'funcion', texto: 'Tu rodilla funciona por encima de 9 sobre 10', medida: 'funcion_min', umbral: 9, fuente: 'MOON2015' },
        { id: 'cabeza', texto: 'Te ves con ganas y confianza para volver, sin miedo a la rodilla (tu fisio puede pasarte el cuestionario ACL-RSI)', medida: 'manual', fuente: 'MEL2' },
        { id: 'cirujano', texto: 'Tu cirujano ha revisado la rodilla y está estable', medida: 'manual', fuente: 'ASP2023' },
      ],
      ejercicios: [prevencion, deporte, esprint, fuerzaAlta],
      evitar: ['Volver a competir solo porque ha pasado el tiempo', 'Dejar el programa de prevención al recibir el alta'],
      fuentes: ['DO_2016', 'MEL2', 'ASP2023', 'MOON2015'],
    },
    /* Sin operación */
    c1: {
      id: 'c1', nombre: 'Calmar la rodilla', semanas: '0-8',
      sesiones: { porDia: 1 }, frecuencia: 'Una sesión al día. En Delaware-Oslo se tardó de media unos 2 meses en llegar aquí.',
      objetivos: ['Controlar el dolor y la hinchazón', 'Recuperar la movilidad completa', 'Caminar sin cojear', 'Despertar el cuádriceps'],
      foco: ['Bajar la hinchazón', 'Rodilla recta del todo', 'Caminar sin cojear'],
      criterios: [
        { id: 'ext', texto: 'Extensión completa: 0°, tan recta como la otra', medida: 'ext_max', umbral: 0, fuente: 'MEL2' },
        { id: 'der', texto: 'Sin derrame o solo una traza', medida: 'derrame_max', umbral: 'traza', fuente: 'DO_5A' },
        { id: 'dolor', texto: 'Poco o ningún dolor (2/10 o menos)', medida: 'dolor_max', umbral: 2, fuente: 'DO_5A' },
        { id: 'slr', texto: 'Levantas la pierna recta sin que se doble la rodilla', medida: 'slr_sin_lag', fuente: 'MOON2015' },
        { id: 'marcha', texto: 'Caminas sin cojear', medida: 'sin_cojera', fuente: 'MOON2015' },
      ],
      ejercicios: [extPasiva, deslizTalon, cuadEstatico, slr, puenteDos, miniSent, talonesPie, equilibrio, bici],
      evitar: ['Deportes con pivotes y cambios de dirección hasta terminar el programa'],
      fuentes: ['DO_5A', 'MEL2', 'MOON2015'],
    },
    c2: {
      id: 'c2', nombre: 'Fuerza y control neuromuscular', semanas: '8-13',
      sesiones: { porSemana: 3 }, frecuencia: 'Delaware-Oslo: 10 sesiones supervisadas en 5 semanas. Añade el resto en casa.',
      nota: 'Al terminar esta fase toca decidir con tu cirujano si sigues sin operar o te reconstruyen el ligamento.',
      objetivos: ['Fuerza, equilibrio y saltos controlados de forma progresiva', 'Comprobar si la rodilla aguanta sin fallar', 'Decidir con el cirujano si sigues sin operar'],
      foco: ['Fuerza', 'Equilibrio y control', 'Que la rodilla no falle'],
      criterios: [
        { id: 'prog', texto: 'Has completado unas 10 sesiones del programa (5 semanas)', medida: 'manual', fuente: 'DO_5A' },
        { id: 'salto6', texto: 'Salto de 6 m a la pata coja al 80 % de la sana (umbral orientativo, sin verificar en el original)', medida: 'lsi_tipo', tipo: 'salto_6m', umbral: 80, fuente: 'COPER' },
        { id: 'fallos', texto: 'Como mucho un episodio de fallo de la rodilla desde la lesión (orientativo)', medida: 'manual', fuente: 'COPER' },
        { id: 'decision', texto: 'Lo has hablado con tu cirujano y seguís sin operar', medida: 'manual', fuente: 'DO_5A' },
      ],
      ejercicios: [perturb, sentadilla, stepUp, prensa, puenteUno, talonesUno, aterrizaje, bici2],
      evitar: ['Dar la rodilla por curada sin hacer las pruebas', 'Volver a deportes con pivotes si la rodilla falla: es la señal para plantear la operación'],
      fuentes: ['DO_5A', 'COPER'],
    },
    c3: {
      id: 'c3', nombre: 'Fuerza sin cirugía', semanas: '13-20',
      sesiones: { porSemana: 3 }, frecuencia: 'Gimnasio 2-3 días por semana. En Delaware-Oslo se seguía 3-4 meses más.',
      objetivos: ['Fuerza y saltos por encima del 80 % de la sana', 'Que la rodilla no falle nunca', 'Preparar la vuelta a correr'],
      foco: ['Fuerza a una pierna', 'Equilibrio', 'Que no falle la rodilla'],
      criterios: [
        { id: 'saltos', texto: 'Saltos a una pierna al 80 % de la sana', medida: 'lsi_saltos', umbral: 80, fuente: 'DO_5A' },
        { id: 'cuad', texto: 'Cuádriceps al 80 % de la sana', medida: 'lsi_cuad', umbral: 80, fuente: 'DO_5A' },
        { id: 'der', texto: 'Sin derrame o solo una traza', medida: 'derrame_max', umbral: 'traza', fuente: 'DO_5A' },
        { id: 'resist', texto: 'Puente, gemelo, plancha lateral y silla a una pierna al 85 % de la sana', medida: 'resistencia', umbral: 85, fuente: 'MEL2' },
        { id: 'fallos', texto: 'La rodilla no ha fallado en esta fase', medida: 'manual', fuente: 'DO_5A' },
      ],
      ejercicios: [sentadilla, prensa1, stepDown, zancada, extCompleta, curl, puenteUno, talonesUno, planchaLat, perturb, core, bici2],
      evitar: ['Deportes con pivotes si hay fallos o derrame que vuelve: se plantea la operación (Delaware-Oslo)'],
      fuentes: ['DO_5A', 'MEL2'],
    },
  };

  /* Desde la fase de fuerza y control (f3) y su equivalente sin operación (c3): calentamiento y opción de casa o gimnasio */
  ['f3', 'f4', 'f5', 'f6', 'c3'].forEach(id => { fases[id].calentamiento = CALENTAMIENTO; fases[id].casaGimnasio = true; });
  ['p2', 'p3', 'f2', 'c2'].forEach(id => { fases[id].casaGimnasio = true; });

  /* ---------- Resto del cuerpo: sesiones cortas ---------- */
  const fuerzaGeneral = {
    nombre: 'Resto del cuerpo', sesiones: { porSemana: 3 },
    nota: 'Para no perder forma mientras la rodilla se recupera. Si algo carga la rodilla operada, sáltatelo.',
    ejercicios: [
      ej('fg_flexiones', 'Flexiones', '3 × 10', 3, 'Con las rodillas apoyadas o contra una mesa si aún no puedes apoyar bien la pierna.', { video: 'push ups', rpe: '7', tecnica: ['Cuerpo recto de la cabeza a las rodillas o los pies', 'Codos a unos 45° del cuerpo', 'Baja controlado'] }),
      ej('fg_remo', 'Remo con banda o mancuerna', '3 × 12', 3, 'En una silla o con apoyo en un banco, tira hacia el ombligo juntando las escápulas.', { video: 'seated band row', rpe: '7', tecnica: ['Espalda recta', 'Tira con los codos y junta las escápulas', 'Sin encoger los hombros'] }),
      ej('fg_press', 'Press de hombros en silla', '3 × 10', 3, 'Con mancuernas, en una silla con respaldo.', { video: 'seated dumbbell shoulder press', rpe: '7', tecnica: ['Espalda apoyada', 'Sube sin arquear la zona lumbar', 'Baja hasta la altura de las orejas'] }),
      ej('fg_plancha', 'Plancha', '3 × 30 s', 3, 'Antebrazos y rodillas (o pies) apoyados, cuerpo recto. No la hagas con los pies si molesta la rodilla.', { seg: 30, video: 'forearm plank', rpe: '6-7', tecnica: ['Cuerpo recto, sin hundir la cadera', 'Abdomen apretado', 'Respira con normalidad'] }),
      ej('fg_bicho', 'Bicho muerto', '3 × 10', 3, 'Boca arriba, baja brazo y pierna contrarios sin arquear la espalda.', { video: 'dead bug exercise', rpe: '6', tecnica: ['Zona lumbar pegada al suelo', 'Movimiento lento', 'Suelta el aire al estirar'] }),
      ej('fg_sana', 'Pierna sana: prensa o sentadilla a una pierna', '3 × 10', 3, 'Entrenar la pierna sana mantiene su fuerza y puede ayudar un poco a la operada (efecto cruzado).', { video: 'single leg press cross education', rpe: '7-8', tecnica: ['Rodilla alineada con el pie', 'Peso que puedas controlar', 'Recorrido completo y sin prisa'] }),
      ej('fg_brazos', 'Bici de brazos', '10 min', 1, 'Cardio sin la rodilla si tienes la máquina a mano.', { video: 'arm ergometer workout', tecnica: ['Ritmo constante', 'Espalda recta', 'Sube la intensidad poco a poco'] }),
    ],
  };
  /* Biblioteca de sesiones de 10-15 minutos para días sueltos. Mismo formato que fuerzaGeneral. Texto propio. */
  const sesionesExtra = [
    { id: 'movilidad', nombre: 'Movilidad', min: 12, nota: 'Espalda, hombros y respiración, para no quedarte rígido mientras la rodilla se recupera.', ejercicios: [
      ej('x_gato', 'Gato-vaca', '1 × 10', 1, 'A cuatro patas, redondea la espalda y luego húndela despacio, siguiendo la respiración. Con un cojín bajo las rodillas; si apoyar la operada molesta, hazlo de pie con las manos en una mesa.', { video: 'cat cow stretch', tecnica: ['Movimiento lento, de la pelvis a la cabeza', 'Suelta el aire al redondear', 'Sin dolor en la rodilla apoyada'] }),
      ej('x_libro', 'Libro abierto', '1 × 8 por lado', 2, 'De lado con las rodillas dobladas y un cojín entre ellas, abre el brazo de arriba hacia el otro lado siguiendo la mano con la mirada.', { video: 'open book thoracic rotation', tecnica: ['Rodillas juntas y quietas', 'Gira desde la parte alta de la espalda', 'Sin forzar al final'] }),
      ej('x_palo', 'Hombros con un palo o una toalla', '1 × 10', 1, 'De pie o en una silla, con un palo cogido a lo ancho, sube los brazos estirados por encima de la cabeza y bájalos despacio.', { video: 'shoulder mobility stick', tecnica: ['Brazos estirados', 'Sin arquear la zona lumbar', 'Hasta donde llegues sin dolor'] }),
      ej('x_pecho', 'Estiramiento de pecho en una puerta', '2 × 30 s', 2, 'Antebrazo apoyado en el marco de una puerta, da un paso corto al frente hasta notar el estiramiento en el pecho.', { seg: 30, video: 'doorway chest stretch', tecnica: ['Hombro relajado, lejos de la oreja', 'Estiramiento suave, sin dolor'] }),
      ej('x_respira', 'Respiración profunda boca arriba', '2 min', 1, 'Boca arriba con las rodillas dobladas o la pierna operada estirada, una mano en la tripa: coge aire por la nariz hinchando la tripa y suéltalo despacio.', { seg: 120, tecnica: ['Suelta el aire más despacio de lo que lo coges', 'Hombros quietos'] }),
    ] },
    { id: 'tronco', nombre: 'Tronco y abdomen', min: 12, nota: 'Un tronco fuerte ayuda a controlar la rodilla al saltar y al cambiar de dirección.', ejercicios: [
      ej('x_bicho', 'Bicho muerto', '3 × 8', 3, 'Boca arriba con brazos y piernas en alto, baja a la vez el brazo y la pierna contrarios sin arquear la espalda.', { video: 'dead bug exercise', rpe: '6', tecnica: ['Zona lumbar pegada al suelo', 'Movimiento lento', 'Suelta el aire al estirar'] }),
      ej('x_plancha', 'Plancha', '3 × 20-30 s', 3, 'Sobre los antebrazos y las rodillas (o los pies), cuerpo recto.', { seg: 30, video: 'forearm plank', rpe: '6-7', tecnica: ['Cuerpo recto, sin hundir la cadera', 'Abdomen apretado', 'Respira con normalidad'] }),
      ej('x_perro', 'Pájaro-perro', '3 × 8 por lado', 3, 'A cuatro patas con un cojín bajo las rodillas, estira a la vez un brazo y la pierna contraria. Si apoyar la operada molesta, sáltatelo.', { video: 'bird dog exercise', rpe: '6', tecnica: ['Espalda plana, sin girar la cadera', 'Estira despacio y aguanta 2 s', 'Mirada al suelo'] }),
      ej('x_pallof', 'Press Pallof con banda', '3 × 10 por lado', 3, 'De pie o en una silla, con una banda atada a un lado a la altura del pecho, empuja los brazos al frente sin dejar que el tronco gire.', { video: 'pallof press', rpe: '6-7', tecnica: ['Tronco quieto, sin girar', 'Brazos al frente y vuelta despacio', 'Abdomen apretado'] }),
      ej('x_lateral', 'Plancha lateral con rodillas', '2 × 20 s por lado', 2, 'Con el antebrazo en el suelo y las rodillas, sube la cadera hasta poner el cuerpo recto.', { seg: 20, video: 'side plank from knees', rpe: '6', tecnica: ['Cadera alta', 'Hombro sobre el codo'] }),
    ] },
    { id: 'superior', nombre: 'Tren superior', min: 15, nota: 'Brazos, espalda y hombros, en silla o de pie y sin cargar la rodilla.', ejercicios: [
      ej('x_flexiones', 'Flexiones inclinadas', '3 × 10', 3, 'Manos en una mesa firme o en la pared, cuerpo recto. Cuanto más bajo el apoyo, más difícil.', { video: 'incline push up', rpe: '7', tecnica: ['Cuerpo recto', 'Codos a unos 45° del cuerpo', 'Baja controlado'] }),
      ej('x_remo', 'Remo con banda', '3 × 12', 3, 'En el suelo con las piernas estiradas o de pie con la banda atada a un mueble, tira hacia el ombligo juntando las escápulas.', { video: 'resistance band row', rpe: '7', tecnica: ['Espalda recta', 'Tira con los codos', 'Sin encoger los hombros'] }),
      ej('x_press', 'Press de hombros en silla', '3 × 10', 3, 'Con mancuernas o botellas, en una silla con respaldo.', { video: 'seated dumbbell shoulder press', rpe: '7', tecnica: ['Espalda apoyada', 'Sube sin arquear la zona lumbar'] }),
      ej('x_aperturas', 'Separar la banda delante del pecho', '3 × 15', 3, 'Brazos estirados al frente con una banda entre las manos, sepáralos hasta que la banda toque el pecho.', { video: 'band pull apart', rpe: '6-7', tecnica: ['Hombros abajo', 'Junta las escápulas al final'] }),
      ej('x_brazos', 'Bíceps y tríceps', '2 × 12 de cada', 2, 'En una silla, con mancuernas o una banda: dobla los codos para el bíceps y luego estíralos por encima de la cabeza para el tríceps.', { video: 'seated biceps curl triceps extension', rpe: '7', tecnica: ['Codos quietos', 'Sube y baja sin balanceo'] }),
    ] },
    { id: 'cardio', nombre: 'Cardio sin impacto', min: 15, nota: 'Para el corazón y los pulmones sin saltar ni correr. Si la rodilla aún no tolera la bici, haz solo lo de brazos.', ejercicios: [
      ej('x_bici', 'Bici estática o elíptica suave', '8 min', 1, 'Solo si tu fase ya la permite. Resistencia baja o media, a un ritmo que te deje hablar.', { seg: 480, video: 'stationary bike workout low impact', tecnica: ['Ritmo que te deje hablar', 'Rodilla alineada con el pie'] }),
      ej('x_boxeo', 'Boxeo en silla', '6 × 30 s rápido y 30 s suave', 6, 'En una silla, con la espalda recta, lanza golpes al aire alternando los brazos: 30 s rápido y 30 s suave.', { seg: 30, video: 'seated boxing workout', tecnica: ['Espalda recta', 'Abdomen apretado', 'Respira al golpear'] }),
      ej('x_ergo', 'Bici de brazos', '5 min', 1, 'Si tienes la máquina a mano. Si no, repite el boxeo en silla.', { seg: 300, video: 'arm ergometer workout', tecnica: ['Ritmo constante', 'Espalda recta'] }),
    ] },
    { id: 'equilibrio', nombre: 'Equilibrio', min: 10, nota: 'Control y equilibrio con poca carga. Si aún no puedes apoyarte sobre la operada, haz solo la sana y el tándem.', ejercicios: [
      ej('x_tandem', 'Tándem: un pie delante del otro', '3 × 30 s', 3, 'De pie, con un pie justo delante del otro, cerca de una pared o una mesa para agarrarte.', { seg: 30, video: 'tandem stance balance', tecnica: ['Mirada al frente', 'Tronco recto'] }),
      ej('x_una', 'A una pierna, primero la sana', '3 × 30 s por pierna', 3, 'De pie sobre una pierna con la rodilla un poco doblada. Empieza por la sana y luego la operada, si tu fase lo permite.', { seg: 30, video: 'single leg balance', tecnica: ['Rodilla un poco doblada', 'Cadera nivelada', 'Mira un punto fijo'] }),
      ej('x_estrella', 'Alcances en estrella', '2 × 5 por dirección', 2, 'De pie sobre una pierna, toca el suelo con la punta del otro pie adelante, de lado y atrás, sin apoyar el peso.', { video: 'star excursion balance', tecnica: ['Rodilla de apoyo alineada con el pie', 'Toca suave y vuelve al centro', 'Sin girar la rodilla de apoyo'] }),
      ej('x_peso', 'Pasar el peso de un pie a otro', '1 min', 1, 'De pie con los pies separados, pasa el peso despacio de una pierna a la otra y luego adelante y atrás.', { seg: 60, tecnica: ['Movimiento lento', 'Rodillas un poco dobladas'] }),
    ] },
  ];


  /* ---------- Después de operar ----------
     Todo lo de aquí abajo está resumido, con sus fuentes, en ../investigacion/postoperatorio-dic-2026.md (24 dic 2026).
     Semana (cumplida) a partir de la que aparece cada ejercicio. Donde las fuentes no coinciden, va el plazo prudente. */
  const DESDE = {
    todos: {
      prensa: 3, ext_corta: 4,                                             /* Aspetar 2023 */
      /* De rodillas, a una pierna o con la rodilla muy doblada: opinión prudente, sin guía que lo fije */
      x_gato: 6, x_perro: 6, fg_flexiones: 6, fg_plancha: 6, x_plancha: 6, x_lateral: 6, x_estrella: 8, x_una: 2, x_tandem: 2, x_bici: 2,
    },
    isquios: { curl_isquios: 8, puente_uno: 8 },                           /* trabajo dinámico de isquios: Delaware 2021 */
    meniscoCosido: {                                                       /* ESSKA-AOSSM-AASPT 2025, HSS, Sanford */
      curl_isquios: 6, mini_sent: 4, cal_sentadilla: 8, prensa: 8, step_up: 8, step_down: 8, sentadilla: 8, prensa_1: 8, puente_uno: 8, zancada: 12,
      pogos: 16, aterrizaje: 16, aterrizaje_1: 16, tijera: 16, trote: 16, saltos_1: 16, cajon: 16, agilidad: 16, lateral: 16, ocho: 16, esprint: 16, deporte: 16,
    },
    colateral: { cal_lateral: 6, x_peso: 6, x_estrella: 6 },               /* giros y pasos laterales: Delaware 2021 */
  };
  const poco = 'Menisco cosido: no pases de unos 45° hasta la semana 12. La sentadilla profunda con peso, no antes de los 4 meses.';
  const NOTAS_MENISCO = {
    desliz_talon: 'Menisco cosido: tira del pie con una toalla, sin hacer fuerza con la parte de atrás del muslo, y no pases de los grados que te hayan dicho.',
    mini_sent: 'Menisco cosido: baja muy poco, unos 30° hasta la semana 8 y unos 45° hasta la 12.',
    sentadilla: poco, prensa: poco, prensa_1: poco, step_up: poco, step_down: poco, zancada: poco,
  };
  const dentro = 'Colateral tocado: vigila que la rodilla no se vaya hacia dentro. Es justo lo que lo estira.';
  const NOTAS_COLATERAL = {
    mini_sent: dentro, step_up: dentro, step_down: dentro, prensa: dentro, prensa_1: dentro, sentadilla: dentro, zancada: dentro, cal_sentadilla: dentro, aterrizaje: dentro, aterrizaje_1: dentro,
    abd_banda: 'Colateral tocado: la banda, por encima de la rodilla y no en el tobillo.', cal_lateral: 'Colateral tocado: banda por encima de la rodilla y pasos cortos.',
    cadera: 'Colateral tocado: sube solo la pierna de arriba. Nada de levantar la de abajo ni de apretar una contra otra.', plancha_lat: 'Colateral tocado: mejor con las rodillas dobladas y apoyadas que con los pies.',
  };
  /* Lo que se hace varias veces al día y no es una sesión. de/a: días desde la operación */
  const CUIDADOS = [
    { id: 'medicacion', de: 0, a: 14, texto: 'La medicación que te mandaron', detalle: 'A sus horas, aunque aún no duela. También la heparina, si te la pautaron.' },
    { id: 'frio', de: 0, a: 42, texto: 'Frío, 15-20 minutos', detalle: 'Con un paño y sin mojar la herida. Los primeros días, cada 2 o 3 horas. No mientras tengas la pierna dormida.' },
    { id: 'alto', de: 0, a: 14, texto: 'Pierna en alto', detalle: 'Con el apoyo bajo el talón o la pantorrilla, nunca bajo la rodilla.' },
    { id: 'tobillo', de: 0, a: 14, texto: 'Mover el tobillo a menudo', detalle: 'Arriba y abajo, cada vez que te acuerdes.' },
    { id: 'paseo', de: 1, a: 28, texto: 'Paseos cortos', detalle: 'Por casa y con las muletas. Pocos minutos y varias veces, mejor que uno largo.' },
    { id: 'temperatura', de: 1, a: 10, texto: 'Tomarte la temperatura', detalle: 'Con 38° o más, llama ese mismo día.' },
  ];
  const POSTOP = [
    { de: 0, a: 0, titulo: 'Hoy, solo descansar', resumen: 'Es normal tener la pierna dormida por la anestesia, a veces hasta mañana.',
      haz: ['Que haya alguien en casa contigo las primeras 24 horas', 'Mueve el tobillo a menudo', 'Tómate el calmante a su hora aunque no duela: cuando la pierna despierta, llega de golpe', 'Nada de frío hasta que vuelvas a notar la piel'],
      llama: ['La venda aprieta mucho y el dolor no para de crecer', 'El pie está frío, pálido o azulado'], fuentes: ['MEDLINE', 'OXFORD', 'LEEDS'] },
    { de: 1, a: 2, titulo: 'Estos dos días son los peores', resumen: 'Casi todo el dolor fuerte cede a las 48 horas.',
      normal: ['Dolor que aprieta por la noche', 'Algo de fiebre baja, por debajo de 38°, que se va sola en 2 o 3 días', 'Unas gotas de sangre en el vendaje'],
      haz: ['Frío y pierna en alto por delante de todo', 'Las tres sesiones, aunque sean la versión corta', 'Dormir con la pierna estirada y nada debajo de la rodilla'], fuentes: ['BERKSHIRE', 'SECOT', 'COSTASOL'] },
    { de: 3, a: 4, titulo: 'Moratones e hinchazón: normal', resumen: 'La sangre baja y puede poner morados el muslo, la pantorrilla y hasta el pie.',
      normal: ['Moratón en el muslo o la pierna', 'Rodilla hinchada y tirante'],
      haz: ['Ejercicios cortos y repartidos en el día', 'Si después de una sesión queda dolor fuerte más de media hora, haz menos la próxima vez'],
      llama: ['Aparece fiebre ahora, o la rodilla va a peor después de haber mejorado'], fuentes: ['LEEDS', 'RJAH', 'SUSSEX'] },
    { de: 5, a: 7, titulo: 'Primera semana: toca ver al fisio', resumen: 'La primera visita suele ser entre el día 5 y el 10. Si no la tienes, pídela hoy.',
      normal: ['Rigidez al levantarte', 'Una zona dormida al lado de la cicatriz'],
      haz: ['Lleva apuntado lo que te cuesta', 'Si no consigues estirarla del todo, díselo en esa primera visita', 'Referencia sin límites del cirujano: doblar unos 90° al acabar la semana'], fuentes: ['RJAH', 'BERKSHIRE', 'DELAWARE'] },
    { de: 8, a: 10, titulo: 'Poco y a menudo', resumen: 'Te encuentras mejor y es fácil pasarse. La hinchazón de mañana te dirá si hoy ha sido demasiado.',
      normal: ['Chasquidos que no duelen', 'Que un día vaya peor que el anterior'],
      haz: ['Paseos de 20 o 30 minutos como mucho', 'Muchos ratos con el talón en alto'], fuentes: ['BERKSHIRE', 'SUSSEX'] },
    { de: 11, a: 14, titulo: 'Fuera los puntos', resumen: 'Suelen quitarlos entre el día 10 y el 14. Confirma la cita.',
      normal: ['Que la hinchazón aún vaya y venga', 'Seguir con muletas: lo habitual son de 2 a 4 semanas'],
      haz: ['Objetivo: que quede tan recta como la otra', 'Subir la pierna estirada sin que la rodilla se doble'], fuentes: ['OXFORD', 'RJAH', 'MGB'] },
    { de: 15, a: 28, titulo: 'Dejar las muletas, sin prisa', resumen: 'No es cuestión de fecha. Se dejan cuando caminas sin cojear, la pierna sube recta y no hay mucho líquido.',
      haz: ['Para subir escaleras, primero la pierna buena; para bajar, primero la operada', 'Si cojeas sin muletas, vuelve a usarlas'],
      llama: ['A las 3 semanas le faltan más de 5° para estar tan recta como la otra: díselo a tu fisio esa misma semana'], fuentes: ['DELAWARE', 'OXFORD', 'PINTO'] },
    { de: 29, a: 42, titulo: 'Que quede recta del todo', resumen: 'Es lo que más se nota a la larga. Si a las 6 semanas aún no estira como la otra, conviene que lo vea tu cirujano.',
      haz: ['Mídela cada semana', 'Volver a conducir: unas 2-3 semanas si es la izquierda y 4-6 si es la derecha, y solo si puedes frenar de golpe. Nunca con rodillera ni con calmantes fuertes'], fuentes: ['DELALOYE', 'ASP2023', 'EASTKENT'] },
  ];
  const PREPARACION = {
    intro: 'Lo que conviene tener hablado y a mano antes de entrar.',
    fuentes: ['NHS_LIG', 'GPN', 'SUSSEX', 'RJAH'],
    items: [
      { id: 'estrogenos', grupo: 'Pregúntale ya a tu cirujano', texto: 'Si tomas anticonceptivos con estrógenos o has tenido trombos', detalle: 'Puede que haya que cambiar algo semanas antes. No los dejes por tu cuenta.' },
      { id: 'medicinas', grupo: 'Pregúntale ya a tu cirujano', texto: 'Qué medicación dejar y desde cuándo, y las horas de ayuno' },
      { id: 'menisco', grupo: 'Pregúntale ya a tu cirujano', texto: 'Qué hará con el menisco: coserlo o recortarlo', detalle: 'Cambia el peso que puedes apoyar, la rodillera y las primeras semanas.' },
      { id: 'injerto', grupo: 'Pregúntale ya a tu cirujano', texto: 'De dónde sacará el ligamento nuevo' },
      { id: 'heparina', grupo: 'Pregúntale ya a tu cirujano', texto: 'Si tendrás que pincharte heparina y cuántos días' },
      { id: 'telefono', grupo: 'Pregúntale ya a tu cirujano', texto: 'A qué teléfono llamar de noche o en festivo', detalle: 'Luego lo apuntas en la app y sale en «Señales de alarma».' },
      { id: 'fisio', grupo: 'Deja reservado', texto: 'Primera cita con el fisio, entre los días 5 y 10' },
      { id: 'acompanante', grupo: 'Deja reservado', texto: 'Alguien contigo las primeras 24 horas y quien te lleve a casa' },
      { id: 'trabajo', grupo: 'Deja reservado', texto: 'El trabajo o los estudios', detalle: 'Lo habitual: de 2 a 4 semanas si es de oficina y de 8 a 12 si es físico.' },
      { id: 'muletas', grupo: 'Ten en casa', texto: 'Muletas a tu altura, y la rodillera si te la han pedido' },
      { id: 'frio', grupo: 'Ten en casa', texto: 'Dos o tres bolsas de frío y paños finos' },
      { id: 'termometro', grupo: 'Ten en casa', texto: 'Termómetro y cinta métrica' },
      { id: 'ducha', grupo: 'Ten en casa', texto: 'Un taburete para la ducha y algo para tapar la pierna' },
      { id: 'suelo', grupo: 'Ten en casa', texto: 'Suelo sin alfombras ni cables, y lo de cada día a mano' },
      { id: 'ropa', grupo: 'Ten en casa', texto: 'Pantalón ancho, zapato cerrado y una mochila', detalle: 'Con muletas no puedes llevar nada en las manos.' },
      { id: 'medidas', grupo: 'La semana de antes', texto: 'Mide las dos rodillas y los dos muslos', detalle: 'Será la referencia para después. Está en Progreso.' },
      { id: 'alta-peso', grupo: 'No salgas del hospital sin saber', texto: 'Cuánto peso puedes apoyar y hasta cuándo' },
      { id: 'alta-grados', grupo: 'No salgas del hospital sin saber', texto: 'Hasta cuántos grados puedes doblar y hasta cuándo' },
      { id: 'alta-rodillera', grupo: 'No salgas del hospital sin saber', texto: 'Si la rodillera se quita para dormir y para ducharte' },
      { id: 'alta-herida', grupo: 'No salgas del hospital sin saber', texto: 'Cuándo puedes mojar la herida y cuándo quitan los puntos' },
    ],
  };

  /* Se aplican técnica, esfuerzo, variantes de casa y «solo nota» a cada ejercicio (los mismos objetos se comparten entre fases) */
  const todosEjercicios = new Set([...Object.values(fases).flatMap(f => f.ejercicios || []), ...CALENTAMIENTO, ...fuerzaGeneral.ejercicios, ...sesionesExtra.flatMap(s => s.ejercicios)]);
  todosEjercicios.forEach(e => {
    if (!e.tecnica && TECNICA[e.id]) e.tecnica = TECNICA[e.id];
    if (!e.rpe && RPE[e.id]) e.rpe = RPE[e.id];
    if (CASA[e.id]) e.casa = CASA[e.id];
    if (SIN_REGISTRO.includes(e.id) || e.id === 'bombeo') e.sinRegistro = true;
  });

  window.PROTOCOLO = {
    fuentes: FUENTES,
    rutas: { pendiente: ['p1', 'p2', 'p3'], operado: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'], conservador: ['c1', 'c2', 'c3', 'f4', 'f5', 'f6'] },
    fases,
    notaDosis: 'Las guías marcan las fases y los criterios, pero casi nunca series y repeticiones. Las dosis de aquí son un punto de partida habitual: ajústalas con tu fisio.',
    reglaDolor: {
      corta: 'una molestia de hasta 5/10 durante el ejercicio vale si al día siguiente la rodilla no está más dolorida ni más hinchada. Si empeora, vuelve a la carga anterior.',
      siPeor: 'Cuando el dolor o la hinchazón suben de un día a otro, la rodilla te dice que ayer fue demasiado. Hoy repite la carga anterior y no subas hasta que se calme.',
      limite: 5,
      primeras: 'una molestia durante el ejercicio y hasta una hora después es normal. Si queda dolor fuerte más de media hora, la próxima vez haz menos o más suave.',
      cortaMenisco: 'con el menisco tocado, el tope es más bajo: hasta 3/10 durante el ejercicio, y nada de dolor en la parte interna ni enganches. Si engancha, para ese ejercicio. Al día siguiente, la rodilla no debe estar peor.',
      limiteMenisco: 3,
    },
    notas: {
      meniscoReparado: 'cosido, necesita tiempo para pegar. Sin fuerza de la parte de atrás del muslo antes de la semana 6, sentadillas poco profundas hasta la 12 y nada de saltos hasta los 4 meses. El peso y los grados los marca tu cirujano, y manda sobre la app.',
      meniscoDuda: 'estaba tocado y aún no has apuntado qué hicieron con él. Hasta entonces lo protejo como si estuviera cosido.',
      meniscoQuitado: 'recortado, la rehabilitación es la normal y se apoya según se tolere. Avisa a tu cirujano si el dolor no se va, la hinchazón reaparece o la rodilla se bloquea.',
      colateral: 'que la rodilla no se vaya hacia dentro, sin giros ni pasos de lado hasta que te lo digan, y la banda por encima de la rodilla. Si te lo han reparado, la rodillera y los grados los marca tu cirujano.',
      cartilago: 'si te lo han tratado, el cirujano suele limitar el peso: apúntalo en los datos de la operación. Si solo está tocado, deja lo que duela dentro de la rodilla o la hinche.',
      meniscoRoto: 'con el menisco tocado, la app pone límites conservadores: sin flexión profunda con peso, sin giros con el pie apoyado y sin forzar la rodilla contra un tope. Son una opinión prudente, no una norma de las guías: confírmalos con tu fisio.',
    },
    /* Búsqueda de YouTube en español de cada ejercicio (probadas el 24 dic 2026). Si falta, se usa el nombre */
    videoEs: {
      ext_pasiva: 'extensión pasiva rodilla talón elevado cruzado', desliz_talon: 'deslizamiento de talón rodilla fisioterapia', cuad_estatico: 'isométrico de cuádriceps rodilla fisioterapia', slr: 'elevación de pierna recta cuádriceps fisioterapia',
      rotula: 'movilización de rótula fisioterapia', cadera: 'elevación lateral de pierna glúteo medio fisioterapia', talones_sentado: 'elevación de talones sentado fisioterapia', bombeo: 'bombeo de tobillo fisioterapia', frio: 'frío y compresión rodilla operada fisioterapia',
      bici: 'bicicleta estática rehabilitación rodilla', bici2: 'bicicleta estática rehabilitación rodilla', mini_sent: 'mini sentadilla pared rehabilitación rodilla', step_up: 'subir escalón rehabilitación rodilla', step_down: 'bajar escalón step down rodilla fisioterapia',
      prensa: 'prensa de piernas rehabilitación cruzado', prensa_1: 'prensa a una pierna rehabilitación cruzado', ext_corta: 'extensión de cuádriceps máquina rehabilitación cruzado', ext_completa: 'extensión de cuádriceps máquina rehabilitación cruzado',
      equilibrio: 'equilibrio a una pierna rehabilitación rodilla', perturbaciones: 'propiocepción rodilla cruzado fisioterapia', abd_banda: 'abducción de cadera con banda elástica', core: 'ejercicio bicho muerto dead bug', trote: 'volver a correr después de operación de cruzado',
      aterrizaje: 'aterrizaje de salto técnica rodilla cruzado', aterrizaje_1: 'aterrizaje a una pierna cruzado readaptación', prevencion: 'FIFA 11+ calentamiento español',
    },
    desde: DESDE, notasMenisco: NOTAS_MENISCO, notasColateral: NOTAS_COLATERAL, cuidados: CUIDADOS, postop: POSTOP, preparacion: PREPARACION,
    fuerzaGeneral,
    sesionesExtra,
    notaExtra: 'Sesiones de 10 a 15 minutos para días sueltos. Elige las que no carguen la rodilla en tu fase y, si un ejercicio molesta, sáltatelo.',
    notaTecnica: 'Los puntos de técnica y el esfuerzo son pautas generales orientativas, no criterios clínicos.',
    rpeTxt: 'Esfuerzo (RPE) de 0 a 10: 0 es nada y 10, no poder hacer ni una repetición más. Un 7 deja unas 3 en la recámara.',
    /* Semáforo de carga del día (sale del chequeo diario). Umbrales prudentes de conocimiento clínico general, no de una guía:
       los mismos que ya disparan los avisos de Hoy. El tope del dolor es el de la regla del dolor (limite / limiteMenisco). */
    semaforo: { reposoRojo: 7, hinchazonRojo: 3, hinchazonAmbar: 2, subidaDolor: 2, suenoMin: 6 },
    alarmas: [
      { texto: 'Falta de aire repentina, dolor en el pecho, tos con sangre o desmayo', accion: 'Llama al 112 ahora', urgente: true },
      { texto: 'Dolor desproporcionado que no para de crecer, con la pierna muy tirante, hormigueo o debilidad', accion: 'Ve a urgencias ya', detalle: 'Puede ser demasiada presión dentro de la pierna. A veces la causa un vendaje muy apretado.', urgente: true },
      { texto: 'Pie frío, pálido o azulado, o sangrado que empapa la venda y no para', accion: 'Ve a urgencias ya', urgente: true },
      { texto: 'Pantorrilla dolorida, hinchada, caliente o roja (sobre todo de una sola pierna)', accion: 'Llama al cirujano o ve a urgencias hoy. No te masajees la pierna', urgente: true },
      { texto: 'Fiebre de 38° o más, o escalofríos', accion: 'Llama al cirujano hoy. Con escalofríos o mucho malestar, urgencias', detalle: 'Los 2 o 3 primeros días puede haber algo de fiebre por debajo de 38° que se va sola.', urgente: true },
      { texto: 'Herida roja, caliente, con pus, mal olor o que se abre', accion: 'Llama al cirujano hoy', urgente: true },
      { texto: 'Hinchazón grande y repentina, con la rodilla caliente y dolorida', accion: 'Para el ejercicio y llama al cirujano hoy. Con fiebre o muy caliente, urgencias', urgente: true },
      { texto: 'La rodilla se bloquea: de golpe no estira o no dobla del todo, y no se suelta', accion: 'No cargues y llama al cirujano en las próximas 24 h. Si no se desbloquea en unas horas o duele mucho, urgencias', urgente: true },
      { texto: 'La rodilla falla o se escapa', accion: 'Para de progresar y avisa al fisio y al cirujano. Cada fallo puede dañar el menisco y el cartílago', urgente: false },
      { texto: 'Enganche o chasquido doloroso dentro de la rodilla', accion: 'Deja el ejercicio o el gesto que lo provoca y avisa al fisio y al cirujano', urgente: false },
      { texto: 'Dolor en la parte interna de la rodilla al agacharte o al girar', accion: 'Evita ese gesto y coméntalo con tu fisio o tu cirujano', urgente: false },
      { texto: 'La hinchazón vuelve después de la actividad', accion: 'Baja la carga a lo de antes y avisa al fisio', urgente: false },
      { texto: 'No estira: le faltan más de 5° a las 3 semanas, o estira menos que antes', accion: 'Díselo a tu fisio esa misma semana', detalle: 'Si a las 6 semanas aún no estira como la otra, pide cita con el cirujano.', urgente: false },
      { texto: 'Dolor que no cede con la medicación que te mandaron', accion: 'Llama al cirujano hoy. Si es muy fuerte, urgencias', urgente: true },
    ],
    fuentesAlarmas: ['NHS_TEP', 'NHS_TVP', 'NHS_COMP', 'FESEMI', 'SECOT', 'COSTASOL', 'MEDLINE', 'PINTO', 'DELALOYE', 'GENERAL'],
    medir: {
      movilidad: `## Extensión
Boca arriba con la pierna relajada. Lo ideal es que la mida tu fisio con un goniómetro (centro en el lateral de la rodilla, brazos hacia la cadera y el tobillo).
- **0°**: rodilla recta del todo. Apunta los grados que le **faltan** para estar recta.
- Truco de las guías: boca abajo con las piernas fuera de la cama, mira la diferencia de altura entre los talones. Más o menos, 1 cm = 1°.
## Flexión
Boca arriba, desliza el talón hacia el glúteo todo lo que puedas y mide el ángulo de la rodilla.
- Con «Medir con el móvil» puedes hacerlo tú, con un error de unos 5°. Esta forma no está validada en las guías: úsala para ver la tendencia.
- Mide la rodilla sana una vez: sirve para el criterio de «flexión al 95 % de la sana».
## Quién la mide
Para ver cómo evolucionas valen tus medidas. Para dar por buena la **extensión completa (0°)** antes de operar o para pasar de etapa, que la confirme tu fisio: con un error de 5°, un 0° falso es justo el fallo que importa.`,
      derrame: `Con la pierna estirada y relajada:
- Pasa la mano de abajo arriba por la cara **interna** de la rodilla, 2 o 3 veces, para empujar el líquido hacia arriba.
- Luego pásala de arriba abajo por la cara **externa** y mira la cara interna.
- **0**: no aparece nada. **Traza**: una ola pequeña. **1+**: un bulto claro. **2+**: el líquido vuelve solo sin pasar la mano. **3+**: hay tanto que no se puede desplazar.
Es la prueba del barrido (stroke test) que recoge la guía de Melbourne.`,
      perimetro: `Con una cinta métrica y la pierna estirada y relajada, siempre en el mismo punto y en las dos piernas:
- **Rodilla**: a la altura del centro de la rótula. Más centímetros que la sana = hinchazón.
- **Muslo**: a una distancia fija por encima del borde de arriba de la rótula (por defecto 5, 10 y 15 cm). Menos centímetros que la sana = músculo perdido.
Ninguna guía da un umbral para el muslo: sirve para ver si recuperas músculo.`,
      slr: `Boca arriba, aprieta el cuádriceps y levanta la pierna estirada. Si la rodilla se dobla un poco al subir (se «cae»), todavía hay «lag». Otra forma (Melbourne): en el borde de la cama, alguien te estira la rodilla del todo y la suelta; mira cuánto cae. Se acepta de 0 a 5°.`,
      fuerza: `Lo ideal: dinamómetro de mano con alguien que te ayude, en una silla con cadera y rodilla a 90°, empujando contra la espinilla por encima del tobillo (delante para el cuádriceps, detrás para los isquios). Sin dinamómetro: el peso máximo que mueves con buena técnica en la máquina de extensión o de curl, con cada pierna por separado. Que lo mida tu fisio si puede: es la medida más importante para correr y volver al deporte.`,
      saltos: `Solo cuando tu fisio lo apruebe y sin derrame. Calienta, empieza siempre por la pierna sana y haz 2 intentos válidos con cada una (apunta el mejor o la media).
- **Salto simple**: salta lo más lejos que puedas a una pierna y cae sobre la misma sin perder el equilibrio.
- **Triple salto**: tres saltos seguidos con la misma pierna; mide la distancia total.
- **Triple cruzado**: igual, cruzando una línea de 15 cm a cada salto.
- **6 m a la pata coja**: cronometra cuánto tardas. Aquí menos es mejor.
LSI = operada ÷ sana × 100 (en el de 6 m, al revés).`,
      resistencia: `Pruebas de Melbourne hasta fallo (cuando ya no puedes con buena técnica), con cada pierna:
- **Puente a una pierna** con el talón sobre un banco o cajón: repeticiones. Mínimo 20.
- **Gemelo a una pierna** en un escalón, 1 repetición cada 2 s: repeticiones. Mínimo 20.
- **Plancha lateral** sobre el lado de la pierna operada y de la sana: segundos. Mínimo 30.
- **Levantarse de una silla a una pierna**: repeticiones. Mínimo 10.`,
      equilibrio: `De pie sobre una pierna, brazos cruzados. Para el cronómetro cuando descruzas los brazos, apoyas el otro pie o mueves el pie de apoyo (máximo 45 s). Hazlo con ojos abiertos y con ojos cerrados. Referencia de Melbourne para adultos de 18-39 años: más de 43 s con ojos abiertos y más de 9 s con ojos cerrados.`,
      aclrsi: `El ACL-RSI son 12 preguntas sobre emociones, confianza y miedo a volver a lesionarte, puntuadas de 0 a 100. No lo incluimos en la app porque su texto tiene derechos de autor: pídeselo a tu fisio y apunta aquí la puntuación. Melbourne usa más de 90 como criterio para volver al deporte.`,
      carrera: `Ninguna guía fija el programa exacto. Lo habitual: empezar alternando andar y trotar, en llano, días alternos, y alargar el trote poco a poco. Si al día siguiente la rodilla está más dolorida o hinchada, repite la sesión anterior en vez de subir.`,
    },
  };
})();
