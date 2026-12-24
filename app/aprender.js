'use strict';
/* Artículos de «Aprender». Texto propio, basado en las fuentes que cita cada uno.
   Formato: ## título de sección, - lista, **negrita**, línea en blanco = párrafo nuevo.
   etapa: en qué etapa se agrupa en «Aprender» (antes, primeras, fuerza, correr, deporte; app = sobre la app). */
window.APRENDER = [
  {
    id: 'que-es', etapa: 'antes', titulo: 'Qué es el cruzado anterior y qué te ha pasado',
    resumen: 'Para qué sirve el ligamento y por qué casi nunca se cura solo.',
    fases: ['p1', 'p2', 'c1'], fuentes: ['MEL2', 'JOSPT2017'],
    texto: `El ligamento cruzado anterior (LCA) une el fémur con la tibia por dentro de la rodilla. Su trabajo es frenar que la tibia se vaya hacia delante y que la rodilla gire de más. Por eso se suele romper al pivotar, frenar en seco o caer mal de un salto, muchas veces sin que nadie te toque.

## Por qué no se suelda solo
Está dentro de la articulación, bañado en líquido y con poco riego. A diferencia de un hueso o de otros ligamentos, lo normal es que no vuelva a unirse.

## Lo que suele venir con él
- **Hinchazón** en las primeras horas: es sangre dentro de la rodilla.
- **Menisco**: a menudo se lesiona a la vez. Si te lo cosen, puede haber de 4 a 6 semanas con límites para apoyar o doblar.
- **Ligamento colateral** o golpe en el hueso: cambian algunas pautas.

## Qué significa para ti
Con o sin operación, la recuperación es larga: muchos meses. La buena noticia es que el trabajo que hagas cuenta mucho más que el día exacto del calendario.`,
  },
  {
    id: 'operarse', etapa: 'antes', titulo: '¿Operarse o no?',
    resumen: 'Lo que dicen los estudios que compararon las dos opciones.',
    fases: ['p1', 'p2', 'c1', 'c2'], fuentes: ['KANON2010', 'KANON2023', 'DO_5A'],
    texto: `No todo el mundo necesita operarse. La decisión se toma con el cirujano según cómo responde la rodilla, si falla y a qué quieres volver.

## Lo que se ha visto
- **Ensayo KANON** (121 adultos jóvenes y activos): hacer rehabilitación y operarse solo si hacía falta dio resultados parecidos a operarse pronto, a los 2, 5 y 11 años. Aun así, a los 11 años la mitad del grupo de rehabilitación había acabado en quirófano.
- **Delaware-Oslo** (276 deportistas): a los 5 años no hubo grandes diferencias entre operarse pronto, tarde o no operarse. Los que siguieron sin operar solían ser mayores y hacer menos deporte con pivotes.

## Cuándo se suele recomendar operar
- La rodilla **falla** (se va) en el día a día o al hacer deporte, incluso después de un buen programa de ejercicios.
- Quieres volver a deportes con **pivotes y saltos** (fútbol, baloncesto, esquí, pádel…).
- Hay otras lesiones que lo aconsejan, sobre todo una rotura de menisco que se pueda coser o que bloquee la rodilla. Pregunta a tu cirujano si la tuya es de ese tipo y cuánto se puede esperar.

En los dos caminos, el trabajo de rehabilitación es lo que marca la diferencia.`,
  },
  {
    id: 'espera', etapa: 'antes', titulo: 'Mientras esperas la operación',
    resumen: 'Qué hacer, qué evitar y qué preguntar si la operación no es inmediata.',
    fases: ['p1', 'p2', 'p3'], fuentes: ['MEL2', 'DO_5A', 'JOSPT2017'],
    texto: `Esperar meses a la operación no es tiempo perdido. Llegar con la rodilla recta, sin hinchazón y fuerte se asocia a una recuperación mejor (Melbourne), y en Delaware-Oslo un programa de unas semanas antes de decidir ayudó a muchos pacientes.

## Las tres etapas de la app
- **Calmar la rodilla**: hinchazón, extensión completa, caminar sin cojear.
- **Fuerza**: cuádriceps, isquiotibiales, cadera y gemelo, 2-3 días por semana, con carga progresiva.
- **Control**: equilibrio y perturbaciones, y guardar tus medidas para compararlas después de operar.

## Si además es el menisco
Una rodilla sin cruzado es menos estable, y cada vez que «se va» puede dañar el menisco y el cartílago. Por eso, mientras esperas:
- Nada de deportes con giros, cambios de dirección o contacto (fútbol, pádel, baloncesto, esquí).
- Ni correr ni saltar sin el visto bueno del cirujano.
- Con peso, no te agaches más de 60-70° ni gires la rodilla con el pie apoyado. Es un límite prudente, no una regla de las guías.
- En la piscina, mejor crol que braza: la patada de braza tuerce la rodilla.
- Bici, gimnasio con cuidado, caminar y nadar suave sí suelen valer.

## Qué vigilar
- **Bloqueo**: la rodilla de golpe no estira o no dobla, y no se suelta. Llama al cirujano.
- **Enganche o chasquido doloroso**, o dolor en la parte interna al agacharte o girar: deja ese gesto y coméntalo.
- **Fallos**: si la rodilla se va, apúntalo en el chequeo diario y avisa.

## Qué preguntar al cirujano
- ¿Mi menisco se puede coser? ¿Empeora si espero?
- ¿Cuál es el plazo máximo razonable para operarme?
- ¿Qué deporte puedo hacer mientras tanto?
- ¿Me recomienda un fisio para hacer la prehabilitación?`,
  },
  {
    id: 'como-funciona', etapa: 'app', titulo: 'Cómo funciona esta app',
    resumen: 'Fases por criterios, chequeo diario y tu fisio por encima de todo.',
    fases: [], fuentes: ['ASP2023', 'MEL2'],
    texto: `## Fases por criterios
Las guías actuales coinciden en que se avanza cuando la rodilla cumple unos objetivos (movilidad, hinchazón, fuerza, saltos), no porque haya pasado un número de semanas. Las semanas de cada fase son solo orientativas. En «¿Puedo avanzar?» ves qué cumples y qué te falta medir.

## El día a día
- **Chequeo diario**: cuatro preguntas. Con eso la app decide si hoy toca sesión normal, suave o solo movilidad y frío.
- **Sesión**: los ejercicios de tu fase, uno a uno. La app cuenta en voz alta, te da los descansos y puedes decir «me duele» en cualquier momento.
- **Progreso**: movilidad una vez por semana, hinchazón, músculo, fuerza, saltos, carrera y fotos.

## Tu fisio manda
Si tu fisio o tu cirujano te dicen otra cosa, haz lo que digan ellos. Puedes quitar los ejercicios que no te hayan mandado, añadir los suyos y enseñarle el informe en la consulta. Los límites del cirujano se apuntan en los datos de la operación.

## Tus datos
Todo se guarda en este móvil y en ningún otro sitio. Haz una copia de seguridad de vez en cuando desde Ajustes.`,
  },
  {
    id: 'dos-semanas', etapa: 'primeras', titulo: 'Las dos primeras semanas, día a día',
    resumen: 'Qué es normal, qué toca y cuándo preocuparse.',
    fases: ['p3', 'f1'], fuentes: ['OXFORD', 'RJAH', 'BERKSHIRE', 'SUSSEX', 'MEDLINE'],
    texto: `Vale para el cruzado solo o con el menisco recortado. Lo que ponga tu informe de alta sobre peso, grados y rodillera manda siempre.

## El día de la operación
La pierna puede seguir dormida hasta el día siguiente. No te saltes el calmante aunque no duela, y no pongas frío hasta que vuelvas a notar la piel. Conviene que haya alguien en casa las primeras 24 horas.

## Días 1 y 2
Son los que más duelen. Frío 15-20 minutos cada 2 o 3 horas, siempre con un paño, y pierna en alto con el apoyo bajo el talón. Los ejercicios son suaves: apretar el muslo, estirar y deslizar el talón.

## Días 3 y 4
Salen moratones, a veces hasta el pie. La hinchazón es normal. Reparte los ejercicios en ratos cortos.

## Días 5 a 10
Primera visita al fisio. Es normal levantarse con la rodilla rígida y notar una zona dormida al lado de la cicatriz. Los paseos, de 20 o 30 minutos como mucho.

## Días 11 a 14
Suelen quitar los puntos. El objetivo es que quede tan recta como la otra y que la pierna suba estirada sin que la rodilla se doble. Seguir con muletas es normal.

## Cuánto puede doler
Una molestia durante el ejercicio y hasta una hora después entra en lo normal. Si queda dolor fuerte más de media hora, la próxima vez haz menos o más suave.`,
  },
  {
    id: 'herida', etapa: 'primeras', titulo: 'La herida, la ducha y dormir',
    resumen: 'Lo práctico de los primeros días en casa.',
    fases: ['f1'], fuentes: ['MEDLINE', 'SUSSEX', 'EASTKENT', 'COSTASOL', 'LEEDS'],
    texto: `## La herida
Mantén la venda y los apósitos secos hasta que te digan lo contrario. Unas gotas de sangre son normales. Si se empapa y no para, llama.

## La ducha
No hay un día único: unos hospitales quitan la venda a las 48-72 horas y otros piden no tocarla hasta la revisión. Es una pregunta para antes de salir del hospital. Mientras tanto, siéntate en un taburete y tapa bien la pierna.

## Dormir
Con la pierna estirada y nada debajo de la rodilla: la almohada ahí alivia, pero hace que luego cueste estirarla. Si llevas rodillera, pregunta si se quita para dormir.

## Escaleras
Para subir, primero la pierna buena. Para bajar, primero la muleta y la operada. Siempre con una mano en la barandilla.

## Mira la herida cada día
Llama ese mismo día si está muy roja y caliente, supura, huele mal o se abre, o si tienes 38° o más.`,
  },
  {
    id: 'trombosis', etapa: 'primeras', titulo: 'Trombos: poco frecuentes, pero hay que conocerlos',
    resumen: 'Las señales que no pueden esperar.',
    fases: ['f1', 'f2'], fuentes: ['NHS_TVP', 'NHS_TEP', 'FESEMI'],
    texto: `Tras operar la pierna, la sangre puede formar un coágulo en las venas. Da síntomas en unas 2 de cada 100 personas operadas del cruzado que no toman medicación para prevenirlo. Reconocerlo pronto lo cambia todo.

## En la pierna
Una sola pierna, con la pantorrilla o el muslo doloridos, hinchados, calientes o de otro color. Tienen que verte ese mismo día. No te des masajes.

## En el pulmón
Falta de aire repentina, dolor en el pecho, tos con sangre o desmayo. Llama al 112 y no conduzcas.

## Lo que ayuda a evitarlos
- Mover el tobillo a menudo desde el primer día.
- Levantarte y dar paseos cortos.
- Ponerte la heparina todos los días que te hayan dicho, si te la han pautado.
- Decirle al cirujano, antes de operarte, si tomas anticonceptivos con estrógenos o has tenido trombos.`,
  },
  {
    id: 'menisco', etapa: 'primeras', titulo: 'Tu menisco: cosido, recortado o sin tocar',
    resumen: 'Es lo que más cambia las primeras semanas.', extra: ['menisco_roto', 'menisco_reparado', 'menisco_quitado'],
    fases: ['p1', 'p2', 'p3', 'f1', 'f2'], fuentes: ['MENISCO', 'HSS', 'SANFORD', 'DELAWARE'],
    texto: `El menisco es la almohadilla que reparte el peso dentro de la rodilla. Con el cruzado roto es frecuente que también esté tocado, y muchas veces no se sabe qué harán con él hasta que lo ven por dentro.

## Si lo dejan como está o lo recortan
La rehabilitación es prácticamente la del cruzado solo: se apoya según se tolera y no suele hacer falta rodillera.

## Si lo cosen
Es buena noticia a la larga, porque se conserva, pero necesita tiempo para pegar. Según el tipo de rotura y el hospital:
- **Peso**: desde apoyar todo hasta no apoyar nada entre 4 y 6 semanas.
- **Doblar**: muchos hospitales no dejan pasar de 90° durante 4 a 6 semanas.
- **Parte de atrás del muslo**: nada de fuerza contra resistencia antes de la semana 6, porque tira justo de donde han cosido.
- **Sentadillas**: poco profundas hasta la semana 12. Las profundas, los saltos y los giros, no antes de los 4 meses.

No hay un único protocolo, así que no te compares con nadie: vale el que te dé tu cirujano. Apúntalo en los datos de la operación y la app quita lo que no toca.

## Cuándo avisar
Dolor que no se va, hinchazón que reaparece, o una rodilla que se engancha o se bloquea.`,
  },
  {
    id: 'colateral', etapa: 'primeras', titulo: 'El ligamento colateral',
    resumen: 'Por qué la rodilla no debe irse hacia dentro.', extra: ['colateral'],
    fases: ['p1', 'p2', 'p3', 'f1', 'f2', 'f3'], fuentes: ['COLATERAL', 'DELAWARE', 'WRIGHTINGTON'],
    texto: `El colateral interno va por el lado de dentro de la rodilla y frena que se abra hacia ese lado. Se suele tocar en el mismo gesto que rompe el cruzado. A diferencia de él, muchas veces cura sin operar.

## Qué cambia
- **Que la rodilla no se vaya hacia dentro**: es lo que lo estira. Vigílalo en sentadillas, escalones y al levantarte.
- **Sin pasos laterales ni giros** hasta que te lo digan, normalmente hacia la semana 4-6.
- **La banda elástica**, por encima de la rodilla.
- **Nadar a braza**, mucho más adelante.

## Si está roto del todo o te lo han reparado
Suele llevar rodillera unas 6 semanas y límites de peso y de grados. Aquí los expertos no se ponen de acuerdo, así que cuenta lo que te diga tu cirujano. Apúntalo en los datos de la operación.`,
  },
  {
    id: 'extension', etapa: 'primeras', titulo: 'La rodilla recta, lo primero',
    resumen: 'Por qué la extensión completa es la prioridad de las primeras semanas.',
    fases: ['p1', 'p2', 'f1', 'c1'], fuentes: ['MEL2', 'MOON2015'],
    texto: `De todo lo que hay que recuperar al principio, lo más importante es que la rodilla vuelva a estirarse del todo. La guía de Melbourne insiste en conseguirlo en las primeras 2-3 semanas y no perderlo después.

## Por qué importa tanto
- Sin extensión completa se camina cojeando y la rodilla trabaja mal.
- Una rodilla que se queda doblada tiende a doler por delante y a costar más de fortalecer.
- Cuanto más tiempo pasa, más difícil es recuperarla.

## Cómo se consigue
- **Talón en alto**: boca arriba, con el talón sobre un cojín y nada debajo de la rodilla, dejando que la gravedad la estire. MOON usa series de unos 5 minutos, con poca carga y mucho tiempo.
- **Boca abajo** con la pierna colgando fuera de la cama.
- **Contracción de cuádriceps** apretando la parte de atrás de la rodilla contra la cama.

## Lo que la estropea
- Dormir o descansar con una almohada debajo de la rodilla.
- Pasar muchas horas en una silla con la rodilla doblada.

Si pierdes extensión que ya tenías, díselo pronto a tu fisio.`,
  },
  {
    id: 'hinchazon', etapa: 'primeras', titulo: 'La hinchazón te dice si te pasas',
    resumen: 'Cómo medirla y por qué te dice si te estás pasando.',
    fases: ['f1', 'f2', 'c1'], fuentes: ['MOON2015', 'MEL2', 'ASP2023'],
    texto: `El líquido dentro de la rodilla (derrame) es la forma más fiable que tiene la rodilla de decirte que algo ha sido demasiado. Melbourne lo usa, junto al dolor, como la señal principal para subir o bajar la carga.

## Cómo medirlo
Con la prueba del barrido (en Progreso → Hinchazón): empujas el líquido hacia arriba por dentro de la rodilla y miras si vuelve al pasar la mano por fuera. Se puntúa de 0 a 3+.

## Cómo bajarlo
- **Frío con compresión y la pierna en alto**. Los primeros días, 15-20 minutos cada 2 o 3 horas, con un paño y sin mojar la herida; después, unas 3 veces al día.
- Repartir la actividad a lo largo del día, sin grandes paseos de golpe.

## Cómo usarlo
- Si al día siguiente de subir la carga hay más líquido, vuelve a lo de antes.
- Para empezar a correr, Aspetar pide que no haya derrame o solo una traza.
- Una hinchazón grande y repentina, sobre todo con la rodilla caliente o fiebre, es una señal de alarma: llama al cirujano.`,
  },
  {
    id: 'cuadriceps', etapa: 'primeras', titulo: 'Cuando el cuádriceps no responde',
    resumen: 'Por qué al principio el músculo «no obedece» y qué hacer.',
    fases: ['f1', 'p1', 'p2'], fuentes: ['ASP2023', 'JOSPT2017', 'MOON2015'],
    texto: `Después de la lesión o de la operación es muy normal que el cuádriceps casi no se active: lo intentas apretar y apenas se mueve la rótula. Es un freno que pone el propio sistema nervioso por el dolor y la hinchazón, no es que hayas perdido el músculo de golpe.

## Qué ayuda
- **Contracciones de cuádriceps** frecuentes, apretando fuerte y aguantando unos segundos. Aspetar dice que se pueden hacer desde las primeras 2 semanas sin riesgo para el injerto.
- **Elevación de pierna recta** cuando ya no se doble la rodilla al subir.
- **Electroestimulación** del cuádriceps: la guía JOSPT la recomienda con nota alta junto al ejercicio durante 6-8 semanas. Pregunta a tu fisio si la usa.
- Bajar la hinchazón: con menos líquido, el músculo responde mejor.

## La prueba
Levantar la pierna estirada sin que la rodilla se doble («sin lag») es uno de los criterios para salir de la primera fase.`,
  },
  {
    id: 'muletas', etapa: 'primeras', titulo: 'Muletas, caminar y escaleras',
    resumen: 'Cuándo dejar las muletas y por qué no hace falta inmovilizar.',
    fases: ['f1'], fuentes: ['MOON2015', 'ASP2023', 'JOSPT2017'],
    texto: `## Apoyar desde el principio
Salvo que tu cirujano diga otra cosa (por ejemplo, si te han cosido el menisco o tocado el cartílago), las guías proponen apoyar el pie según lo toleres desde la primera semana. MOON lo permite desde el primer día y la guía JOSPT habla de apoyo precoz.

## Cuándo dejar las muletas
MOON pone dos condiciones: caminar sin cojear y subir y bajar escaleras alternando los pies sin dolor ni sensación de inestabilidad. Mejor dejarlas un poco más que caminar cojeando.

## Rodilleras e inmovilizadores
Solo con el cruzado, no se usan por rutina. Aspetar recuerda que inmovilizar la rodilla no quita dolor y hace perder músculo. Si tu cirujano te ha puesto una, sigue sus instrucciones.

## Volver a conducir
Necesitas poder frenar de golpe con seguridad. Aspetar habla de unas 4-6 semanas si la operada es la derecha y 2-3 si es la izquierda. Si te han cosido el menisco, no antes de 6. Nunca con rodillera ni si tomas calmantes fuertes. Confírmalo con tu cirujano y tu seguro.`,
  },
  {
    id: 'dolor', etapa: 'fuerza', titulo: 'La regla del dolor',
    resumen: 'Cuánta molestia es aceptable al hacer ejercicio.',
    fases: ['f2', 'f3', 'f4', 'c2', 'c3'], fuentes: ['MEL2', 'MOON2015'],
    texto: `Rehabilitar la rodilla no tiene por qué doler mucho, pero tampoco tiene que ser cero molestias. Una regla práctica que usan muchos fisios (Delaware pide quedarse por debajo de 5 desde la segunda semana):

- Durante el ejercicio, una molestia de **hasta 5 sobre 10** es aceptable.
- Lo que manda es **el día siguiente**: si la rodilla no está más dolorida ni más hinchada, vas bien y puedes seguir subiendo poco a poco.
- Si al día siguiente está peor, repite la carga anterior hasta que se calme.
- Con el **menisco tocado o cosido**, el tope baja a **3 sobre 10**, y nada de enganches.

Melbourne usa justo el dolor y la hinchazón como las dos señales de que la rodilla no tolera lo que le pides. MOON pide correr y saltar sin dolor ni derrame antes de pasar a cambios de dirección.

La app te ayuda con esto: te pregunta el dolor de cada sesión y en el chequeo diario, y te avisa si hoy estás peor que ayer.`,
  },
  {
    id: 'injerto', etapa: 'primeras', titulo: 'Tu injerto: rotuliano, isquiotibiales o cuádriceps',
    resumen: 'Qué cambia según de dónde salga el ligamento nuevo.',
    fases: ['f1', 'f2'], fuentes: ['ASP2023'],
    texto: `En la operación se sustituye el ligamento roto por un injerto, casi siempre de un tendón tuyo: del tendón rotuliano, de los isquiotibiales (detrás del muslo) o del tendón del cuádriceps. A veces es de donante.

## Qué cambia en la rehabilitación
Ninguna de las guías revisadas tiene un programa distinto completo para cada injerto. Sí hay matices:
- **Isquiotibiales**: la zona donante tarda en recuperarse. El curl de isquios con peso y el trabajo fuerte de isquios se meten cuando lo diga tu cirujano o fisio. Lo habitual es el trabajo con resistencia entre las semanas 8 y 12. Aspetar permite la prensa desde la semana 3.
- **Tendón rotuliano**: es más frecuente el dolor en la parte delantera de la rodilla, sobre todo al arrodillarse y en los ejercicios de cuádriceps en máquina. Aspetar pide vigilarlo y ajustar la carga.
- **Cuádriceps**: el músculo puede tardar algo más en recuperar la fuerza y hay más tendencia a la rigidez.
- **De donante**: no hay zona donante que duela, pero tarda más en integrarse. Correr, saltar y girar llegan más tarde.

La app te enseña las notas de tu injerto en cada ejercicio. Si no sabes cuál es, mira el informe de la operación o pregúntalo en la próxima revisión.`,
  },
  {
    id: 'correr', etapa: 'correr', titulo: 'Cuándo volver a correr',
    resumen: 'Criterios, no fechas: lo que pide Aspetar.',
    fases: ['f3', 'f4', 'c3'], fuentes: ['ASP2023', 'MOON2015'],
    texto: `Es una de las preguntas que más se repiten. La respuesta corta: cuando la rodilla esté lista, no cuando lo diga el calendario.

## Lo que propone Aspetar
- Flexión de al menos el 95 % de la rodilla sana y extensión completa.
- Sin derrame o solo una traza, y sin dolor.
- Fuerza del cuádriceps por encima del 80 % de la sana.
- Rebotes a una pierna sin dolor.
- Los estudios esperan entre 8 y 16 semanas desde la operación, normalmente 12; no hay pruebas de que una fecha concreta sea segura por sí sola.

## Cómo empezar
- Alterna andar y trotar, en llano, en días alternos.
- Sube una sola cosa cada vez: primero el tiempo, luego la velocidad.
- Usa la regla del día siguiente: si la rodilla está más hinchada o dolorida, repite.
- Sigue con el gimnasio a la vez.

MOON empieza a meter carrera en línea recta entre las semanas 7 y 12 en algunos casos, pero sin cortes ni pivotes. Si te cosieron el menisco, no antes de los 4 meses.`,
  },
  {
    id: 'saltos', etapa: 'correr', titulo: 'Las pruebas de salto y el LSI',
    resumen: 'Cómo comparar la pierna operada con la sana.',
    fases: ['f4', 'f5', 'f6', 'c3'], fuentes: ['MEL2', 'MOON2015', 'DO_2016'],
    texto: `El LSI (índice de simetría) compara la pierna operada con la sana: operada ÷ sana × 100. Un 90 % significa que la operada salta, o empuja, el 90 % de lo que hace la sana.

## Las cuatro pruebas de salto
- Salto simple a una pierna (distancia).
- Triple salto (distancia total).
- Triple salto cruzando una línea (distancia total).
- 6 metros a la pata coja (tiempo: aquí menos es mejor).

Hazlas solo cuando tu fisio lo vea bien, sin derrame y con buen control en la sentadilla a una pierna. Empieza siempre por la sana y haz dos intentos válidos con cada pierna.

## Los números de referencia
- MOON: 75 % para empezar la agilidad y 85 % para volver al deporte.
- Delaware-Oslo: 90 % en fuerza y saltos para volver.
- Melbourne: más del 95 %, y al menos lo mismo que saltabas antes de operarte.

Un aviso: la pierna sana también pierde fuerza mientras no entrenas. Por eso Melbourne pide comparar con tus datos de antes de la operación si los tienes.`,
  },
  {
    id: 'volver', etapa: 'deporte', titulo: 'Volver al deporte sin volver a romperte',
    resumen: 'Por qué esperar a los 9 meses y cumplir los criterios.',
    fases: ['f5', 'f6'], fuentes: ['DO_2016', 'MEL2', 'ASP2023'],
    texto: `Volver a competir es el final del camino, y también el momento con más riesgo de volver a lesionarte.

## Lo que se ha visto
En la cohorte de Delaware-Oslo (Grindem 2016), quienes volvieron a deportes con pivotes antes de los 9 meses se lesionaron bastante más, y el riesgo bajaba con cada mes de espera hasta los 9. Quienes cumplían los criterios de vuelta (fuerza y saltos al 90 % o más, entre otros) se lesionaron mucho menos que quienes no los cumplían.

## Lo que piden las guías
- **Tiempo**: Melbourne y el NHS, al menos 9 meses. Aspetar dice que el tiempo es necesario pero no suficiente.
- **Fuerza y saltos** al 90 % o más de la sana.
- **Cabeza**: sentir que puedes, y sin miedo. El miedo a volver a lesionarte es muy frecuente y merece trabajarse.
- **Entrenar antes de competir**: pasar de entrenar con limitaciones a entrenar sin ellas, y solo después competir.

## Para siempre
Un programa de prevención (tipo FIFA 11+) de 10-15 minutos antes de cada entrenamiento y partido. Aspetar recuerda que aprobar todas las pruebas no garantiza nada, pero sumar criterios, tiempo y prevención es lo mejor que tenemos.`,
  },
  {
    id: 'cabeza', etapa: 'deporte', titulo: 'Miedo, bajones y paciencia',
    resumen: 'La parte de la recuperación que no se ve.',
    fases: ['f3', 'f4', 'f5', 'f6'], fuentes: ['MEL2', 'ASP2023'],
    texto: `Una lesión de cruzado es larga y tiene días malos. Es normal pasar por frustración, aburrimiento, miedo a volver a romperte o a moverte, y bajones cuando el progreso se frena.

## Lo que ayuda
- **Ver el progreso**: por eso la app guarda tus números. En las semanas en que parece que no avanzas, mira las gráficas de hace un mes.
- **Objetivos pequeños**: el siguiente criterio, no el día de volver a competir.
- **Hablarlo**: con tu fisio, con gente que haya pasado por lo mismo y, si lo necesitas, con un psicólogo deportivo.
- **Confianza en la rodilla**: la apuntas en el chequeo diario. Si se queda baja aunque los números sean buenos, coméntalo.

Las guías de Melbourne y Aspetar incluyen la preparación psicológica como criterio para volver al deporte, con cuestionarios como el ACL-RSI. Pídeselo a tu fisio en las últimas fases.`,
  },
];
