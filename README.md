# Rochilla (rehab-lca)

App propia para seguir la rehabilitación del ligamento cruzado anterior, antes y después de operar, sin pagar una suscripción. Creada el 21 nov 2026 como «Mi rodilla»; desde la misma noche se llama **Rochilla**. Los nombres internos (`rehablca.v1`, `mi-rodilla` en el servidor) no cambian para no perder datos. Rehecha el 24 dic 2026, con el postoperatorio como centro.

No sustituye al cirujano ni al fisio: si dicen algo distinto, manda lo que digan.

## Qué hace

- **Hoy**: el día desde la operación, cuánto dobla y estira la rodilla, y lo que toca en orden (chequeo, sesiones y medidas) con un solo botón principal. Los primeros días añade los cuidados (frío, pierna en alto, medicación…) y una guía de qué es normal, qué ayuda y cuándo llamar.
- **Datos de la operación**: qué hicieron con el menisco, el injerto, y los límites del cirujano (peso, grados y rodillera) con su fecha. Con eso:
  - se quitan los ejercicios que no tocan y se dice por qué;
  - los criterios que no se pueden cumplir quedan en pausa;
  - un límite no se levanta solo al llegar su fecha: pide confirmarlo;
  - si no se sabe qué hicieron con el menisco, se protege como si estuviera cosido.
- **Chequeo diario** de cuatro preguntas, sin nada marcado de antemano. Decide la carga del día:
  - **verde**, sesión normal;
  - **ámbar**, sin subir la carga (también si la sesión de ayer dolió de más);
  - **rojo**, solo movilidad y frío;
  - **señal de alarma**, sin sesión y con el teléfono a mano.
- **Sesión guiada**, pensada para tener el móvil apoyado a un metro: dibujo en movimiento, número enorme, voz, descansos y la siguiente serie sola. «Me duele» en cualquier momento, con una versión más fácil. Versión corta, y se puede terminar cuando se quiera.
- **Vídeos**: cada ejercicio abre la búsqueda ya hecha en YouTube, en español y en inglés.
- **Plan por fases con criterios**, no por calendario: 3 antes de operar, 6 después y una ruta sin operación. Solo cuentan las medidas posteriores a la operación, y caducan (14 días la movilidad y el líquido, 42 la fuerza).
- **Progreso**: movilidad, hinchazón, fuerza, saltos, carrera, dolor, fotos y sesiones hechas (se pueden corregir o borrar).
- **Aprender**: 19 artículos cortos y las señales de alarma.
- **Compartir**: informe para el fisio y comentarios sobre la app, por WhatsApp. La app no envía nada por su cuenta.
- **Copia de seguridad** con las fotos incluidas y recordatorios en el calendario, uno por sesión.

## Cómo se usa

**En el móvil**: la carpeta `app/` se publica en GitHub Pages cada vez que se suben cambios, si pasan las pruebas. En el iPhone hay que abrir el enlace en Safari y añadirla a la pantalla de inicio **antes de rellenar nada**: el icono y Safari guardan los datos por separado, y la app lo explica al abrirla. Funciona sin conexión.

**Enlace de invitación**: el nombre de quien la usa no está en el código (el repositorio es público). Se pasa en el enlace, `…/rochilla/?para=Nombre`.

**En el PC**: doble clic en `abrir.bat` (http://127.0.0.1:8790) y `parar.bat` para pararla. Necesita Python 3, ya instalado.

## Dónde están los datos

- **En el móvil**, solo en el propio móvil. La app recuerda hacer una copia cada 7 días.
- **En el PC**, en `datos/estado.json` y `datos/fotos/`, con una copia por día en `datos/copias/`. La carpeta `datos/` nunca se sube a GitHub.
- **De un sitio a otro**: «Guardar copia» en uno y «Recuperar copia» en el otro.

## De dónde sale el contenido

`investigacion/protocolo.json` y `fuentes.md` recogen la investigación de noviembre (Aspetar, MOON, Melbourne, JOSPT, Delaware-Oslo y KANON). La del postoperatorio, del 24 dic 2026, está en `investigacion/postoperatorio-dic-2026.md` (solo en local). Las fuentes de cada texto se enlazan en la propia app.

Lo que conviene saber:
- **Dosis**: las guías casi nunca dan series y repeticiones. Son un punto de partida habitual y la app lo dice.
- **Plazos con el menisco cosido**: los hospitales no se ponen de acuerdo. Se usan los prudentes, y mandan los que ponga el cirujano.
- **Qué queda como opinión prudente**: el tope de dolor de 3/10 con el menisco tocado, la frecuencia de las medidas, la banda por encima de la rodilla con el colateral y los plazos de caducidad.

Descartado: medir el ángulo con la cámara, un chat con IA sobre la rodilla, Apple Salud y sincronizar en la nube.

## Estructura

```
rehab-lca/
├── abrir.bat / parar.bat   arrancar y parar en el PC
├── server.py               servidor local (solo biblioteca estándar): sirve app/ y guarda datos/
├── app/                    lo que se publica tal cual
│   ├── index.html, estilos.css
│   ├── app.js              estado, criterios, semáforo, protección, pantallas, sesión guiada, copias
│   ├── protocolo.js        fases, ejercicios, plazos, cuidados, guía de los primeros días, alarmas, fuentes
│   ├── dibujos.js          la figura articulada de los ejercicios (SVG calculado, sin imágenes)
│   ├── aprender.js         artículos
│   └── manifest.webmanifest, sw.js, iconos/
├── pruebas/                pruebas automáticas en el navegador, sin nada que instalar
├── investigacion/          fuentes clínicas
└── datos/                  datos en el PC (no se sube)
```

**Para cambiar algo**
- Ejercicios, dosis, criterios o plazos: `app/protocolo.js`.
- Al publicar, sube el número de versión a la vez en `app/sw.js` (`CACHE` y los `?v=`) y en los `?v=` de `app/index.html`. Una prueba comprueba que coinciden.
- Para pasar las pruebas en el PC: `py -m http.server 8123` en esta carpeta y abrir http://localhost:8123/pruebas/.
