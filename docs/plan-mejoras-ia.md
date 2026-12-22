# Plan: que la IA y cualquier persona hagan cualquier vídeo, de forma sencilla

Este plan sale de la prueba real de «Criss #1» (ver [ejemplo-criss.md](ejemplo-criss.md)). En esa prueba una IA convirtió un cómic en vídeo manejando imgxplorer, y salieron los huecos que hay que llenar. El objetivo tiene tres partes:
- **para la IA:** tener las mejores herramientas para cualquier escenario;
- **para quien no usa IA:** poder hacer lo mismo sin ella;
- **para todos:** que sea sencillo e intuitivo.

Cada mejora es un paso independiente que se puede probar, documentar y publicar por separado. El orden es el recomendado: primero lo que más se notó en la prueba y lo que desbloquea a otras mejoras.

## Reglas para todos los pasos

- **No se quita nada:** solo se añade o se mejora. Lo que ya existe sigue funcionando igual.
- **Compatibilidad:** los proyectos `.imgx` e historias `.imgxstory` antiguos se abren igual. Los nuevos se siguen viendo bien con versiones anteriores, aunque no aprovechen lo nuevo. Si cambia el formato, se actualizan [format.md](format.md) y [imgxstory.md](imgxstory.md).
- **Para la persona y para la IA a la vez:** cada función nueva tiene su botón o menú en la app y, si sirve a la IA, su herramienta MCP (`tools.json`, `tools.svelte.ts`, `guide.md`). Así la IA puede hacer lo mismo que la persona, y al revés.
- **El móvil:** si algo cambia en cómo se ve una historia, se comprueba en el visor del móvil, porque usa el mismo núcleo (`crates/`).
- **Documentación:** con cada paso se actualizan [funciones.md](funciones.md), [mcp.md](mcp.md) y la [lista de pruebas](lista-comprobacion.md), en español y en inglés en la interfaz (`i18n.svelte.ts`).
- **Comprobación:** pruebas automáticas en el núcleo (`cargo test`), `pnpm check` y una prueba en la app real (si hace falta, controlándola por MCP). Antes de cada commit se revisa que no haya datos privados. Commit y push, cuando el usuario lo pida.

## Estado

| # | Mejora | Para quién | Estado |
|---|---|---|---|
| 1 | Encuadres para horizontal y vertical a la vez | IA, persona y móvil | Hecho (probado en la app y en el iPhone, 22-12-2026) |
| 2 | Viñetas anchas en vertical: recorrer o aislar | IA y persona | Hecho (probado en la app y en el iPhone, 22-12-2026) |
| 3 | Notas en la línea de tiempo | Persona → IA | Hecho (falta probar en la app los botones del editor) |
| 4 | Reproducir con la forma del vídeo desde la IA | IA | Hecho |
| 5 | Leer los bocadillos (texto, tiempo de lectura y guion) | IA y persona | Pendiente |
| 6 | Ver el movimiento sin vídeo: recorrido y tira de fotogramas | IA | Pendiente |
| 7 | Herramientas por lotes | IA | Pendiente |
| 8 | Botón «Hacer vídeo automático», sin IA | Persona | Pendiente |
| 9 | Normalizar el volumen de cualquier sonido | IA y persona | Pendiente |
| 10 | Biblioteca de sonidos libres (CC0) con categorías | IA y persona | Pendiente |
| 11 | Punto de restauración antes de que trabaje la IA | Persona | Pendiente |
| 12 | Doblaje a otro idioma | IA y persona | Pendiente |
| 13 | Presupuesto sin preguntar para efectos y música, y gasto visible | IA y persona | Pendiente |

---

## 1. Encuadres para horizontal y vertical a la vez

**Lo que pasó:**
- **Planos de una sola forma:** cada imagen guarda un solo juego de planos (keyframes ya calculados para una forma). Al pasar a 9:16 hubo que volver a planificar, y los planos de 16:9 se perdieron.
- **Historia incompleta:** el `.imgxstory` publicado solo lleva la forma horizontal.
- **El móvil gira:** con el móvil en vertical, la historia se ve con planos pensados para horizontal.

**La idea:** guardar la intención del plano además del resultado. La intención es «la viñeta 3, quieta 2,5 s, llegando en 0,8 s con esta curva», y el resultado son los keyframes. Con la intención, cualquier forma se calcula al momento, como ya se hace con las plantillas.

**Pasos:**
1. **Núcleo (`imgx-core`):**
   - el plan de planos (`ShotPlan`) se guarda en la imagen: un campo nuevo `shots` en `Item`, que sea serializable;
   - una función devuelve la cámara de una imagen para una proporción dada. Si la cámara salió del plan y no se ha tocado a mano, se recalcula para esa proporción; si no, se usa la guardada;
   - pruebas: el mismo plan da poses distintas en 16:9 y 9:16, y siempre encuadra la viñeta pedida.
2. **Saber si la cámara se ha retocado:**
   - la cámara guarda para qué proporción se calculó y una marca de «sale del plan»;
   - al editarla a mano en el editor, se convierte en cámara propia de esa forma. Las demás formas siguen calculándose del plan;
   - nada se pierde.
3. **Interfaz:**
   - el reproductor, el editor (marco «vídeo») y la exportación piden la cámara para su forma;
   - en el editor, un aviso dice si la cámara de esta forma es automática (sale de los planos) o retocada a mano, con un botón «Volver a los planos».
4. **MCP:**
   - `plan_shots` guarda el plan, y cambiar el formato con `set_output` ya no obliga a replanificar;
   - `get_timeline` dice si la cámara sale de los planos;
   - se actualiza la guía de la IA.
5. **Historia `.imgxstory` y móvil:**
   - la historia lleva el plan, y el visor del móvil calcula la forma según la orientación de la pantalla;
   - las historias antiguas, sin plan, se ven como hasta ahora.
6. **Documentación y pruebas:**
   - documentación: `format.md`, `imgxstory.md`, `funciones.md` y `mcp.md`;
   - prueba real: planificar en 16:9, cambiar a 9:16 y ver que encuadra bien sin replanificar; exportar los dos vídeos; abrir la historia en el móvil y girarlo.

**Hecho cuando:**
- un mismo proyecto exporta en horizontal y en vertical con buenos planos en los dos, sin volver a planificar;
- la historia se ve bien en el móvil en las dos orientaciones;
- los retoques a mano de una forma no estropean la otra.

## 2. Viñetas anchas en vertical: recorrer o aislar

**Lo que pasó:** en 9:16, una viñeta ancha no cabe. La cámara la encuadra entera y se ven trozos de las viñetas de alrededor (se ve en la hoja de fotogramas de la prueba).

**Pasos:**
1. **Núcleo, opción de plano «recorrer»** (`pan`): si la viñeta no cabe en la forma del vídeo, la cámara se acerca a la altura de la viñeta y la recorre de lado a lado (o de arriba abajo) durante el tiempo quieto, en el sentido de lectura.
2. **Núcleo, opción de plano «aislar»** (`isolate`): lo que queda fuera de la viñeta se oscurece o se difumina, sin cortes bruscos. Puede ser un efecto visual (`fx`) unido al plano o una máscara del propio plano. Se decide al diseñarlo, según lo que pese menos al dibujar.
3. **Automático:** en «Cómic por viñetas» y en `plan_shots`, una opción «viñetas que no caben: recorrer / aislar / encuadrar entera», con «recorrer» por defecto en vertical.
4. **Interfaz:** las dos opciones en el inspector del plano y en el Modo Acción.
5. **MCP:** los campos `fit: "pan" | "isolate" | "whole"` en cada plano de `plan_shots`, y aviso en `summary` de las viñetas que no caben.
6. **Pruebas:** la página de la prueba en 9:16 con cada opción, revisada con `render_frames`.

**Hecho cuando:** en vertical, una viñeta ancha se lee entera sin que se cuelen las de al lado.

## 3. Notas en la línea de tiempo

**Lo que pasó:** la IA no oye ni ve el movimiento. La persona se lo explica con palabras, a ojo («la segunda frase va rápida»).

**Pasos:**
1. **Formato:** una lista de notas en cada imagen, con su segundo, su texto, quién la escribió (persona o IA) y su estado (abierta o resuelta). Va en `.imgx`, no en las historias exportadas.
2. **Interfaz:**
   - en el editor, la tecla `N` o un botón 📝 añade una nota en el cabezal;
   - las notas se ven como banderitas en la regla de tiempo;
   - al reproducir, un botón «📝 Nota aquí» la añade sin parar.
3. **Notas de la IA:** la IA también puede dejar notas («he subido la música aquí, ¿te gusta?»).
4. **MCP:**
   - `get_notes`: todas las notas, o solo las abiertas;
   - `add_note`;
   - `resolve_note`: con lo que se ha cambiado.

   La guía de la IA dice que las mire al empezar y después de cada cambio que pida la persona.
5. **Pruebas:** escribir tres notas, que la IA las lea, las arregle y las marque como resueltas.

**Hecho cuando:** la persona señala un momento exacto y la IA lo arregla sin preguntar «¿dónde?».

## 4. Reproducir con la forma del vídeo desde la IA

**Lo que pasó:** durante la grabación, la IA no podía enseñar la reproducción en 9:16, porque solo se cambia con el botón «▭ Forma».

**Pasos:**
1. **MCP:** `play` acepta `shape: "video" | "window"`. Cambia el ajuste de la forma durante esa reproducción y lo deja como estaba al parar.
2. **Documentación:** en `mcp.md` y en la guía de la IA.

**Hecho cuando:** la IA puede enseñar el resultado vertical tal cual, sin pedir clics.

## 5. Leer los bocadillos

**Lo que pasó:**
- **La IA:** leía los textos con `view_panel` y los copiaba a mano al guion.
- **Sin IA:** no hay forma de saber cuánto texto tiene cada viñeta para calcular su tiempo de lectura.

**Pasos:**
1. **Elegir el lector de texto (OCR):**
   - opciones: una librería en Rust sin dependencias del sistema (por ejemplo `ocrs`, con modelos pequeños que se descargan la primera vez) o Tesseract del sistema;
   - criterios: calidad con letra de cómic, tamaño y que funcione igual en Linux, macOS y el móvil;
   - se decide con una prueba sobre las páginas de «Criss #1».
2. **Núcleo:**
   - detectar bocadillos y cartelas y leer su texto;
   - asignar cada texto a su viñeta y en orden de lectura;
   - todo en segundo plano y guardado en caché.
3. **Tiempo de lectura:**
   - la plantilla «Cómic por viñetas» y el plan de planos calculan cuánto tiempo quedarse en cada viñeta según la cantidad de texto;
   - la velocidad de lectura se puede ajustar.
4. **Guion de voces:**
   - en el panel de voces, el botón «Leer los bocadillos» rellena el guion con los textos y su momento;
   - la persona elige el personaje de cada frase, o la IA lo propone.
5. **MCP:** `read_text`: los textos de una página por viñeta, con su caja y su confianza.
6. **Pruebas:** las 11 páginas de «Criss #1», comparando con los textos reales.

**Hecho cuando:**
- el tiempo de cada plano sale de la cantidad de texto;
- el guion de voces se rellena solo y casi sin correcciones.

## 6. Ver el movimiento sin vídeo

**Lo que pasó:** la IA revisa con fotogramas sueltos (`render_frames`), sin ver por dónde va la cámara ni si un movimiento es brusco.

**Pasos:**
1. **Recorrido de la cámara:** una imagen de la página entera con el recuadro de cada plano, numerado, unidos con flechas y con sus segundos. Sirve a la IA, y también a la persona en el editor, como una capa que se puede mostrar u ocultar.
2. **Tira de un plano:** fotogramas seguidos (por ejemplo 6 en 1 s) de un movimiento, para ver si es suave.
3. **Avisos de movimiento brusco** en `summary`: saltos de zoom grandes en poco tiempo y giros rápidos.
4. **MCP:** `render_path`, y en `render_frames` la opción de tira (`strip`).
5. **Pruebas:** con la página de la prueba.

**Hecho cuando:** la IA detecta y corrige un movimiento brusco sin que se lo diga la persona.

## 7. Herramientas por lotes

**Lo que pasó:** para 14 páginas, la IA hizo una llamada por página para cada cosa (planos, efectos, formato…). Es lento y cuesta más.

**Pasos:**
1. **MCP:**
   - `plan_shots` acepta varias imágenes a la vez (`items: [{image, shots…}]`);
   - `add_fx`, `set_transition` y `set_adjust` aceptan `images`.
2. **Deshacer:** todo el lote es un solo paso.
3. **Errores:** si falla una imagen, no se aplica nada, y el error dice cuál falló.
4. **Pruebas y documentación.**

**Hecho cuando:** montar un cómic de 14 páginas lleva la mitad de llamadas.

## 8. Botón «Hacer vídeo automático», sin IA

**Lo que pasó:** sin IA, montar el vídeo es todo a mano o una plantilla por imagen.

**Pasos:**
1. **Asistente:** un asistente de tres pasos en el Modo Acción, con opciones fáciles en cada uno:
   - forma del vídeo (horizontal, vertical o las dos, ver la mejora 1);
   - ritmo (tranquilo, normal o rápido);
   - ambiente o música de la biblioteca.
2. **Qué hace por debajo:**
   - viñetas detectadas;
   - tiempo por texto (mejora 5, si está hecha; si no, por tamaño de la viñeta);
   - transiciones suaves;
   - ambiente.
3. **Antes de aceptar:**
   - vista previa reproducible;
   - botón «Aceptar» o «Deshacer todo».
4. **Pruebas** con un cómic sin animar.

**Hecho cuando:** alguien sin experiencia tiene un vídeo decente en menos de un minuto.

## 9. Normalizar el volumen de cualquier sonido

**Lo que pasó:**
- **Generados:** los efectos generados ya se suben solos.
- **Importados:** los importados no, y la persona tuvo que normalizar 20 efectos a mano.

**Pasos:**
1. **Biblioteca de sonidos:** «Normalizar volumen» en el menú de un sonido o de varios seleccionados. Crea una copia normalizada y no toca el original. Usa el mismo cálculo que los efectos generados (`sfx_gain`).
2. **Al importar:** opción «Normalizar al importar» (apagada de fábrica).
3. **MCP:** `import_sounds` con `normalize: true`, y `sound_report` avisa de sonidos muy flojos.
4. **Pruebas:** con los efectos flojos originales de la prueba.

**Hecho cuando:** ningún sonido de la biblioteca necesita arreglarse fuera de la app.

## 10. Biblioteca de sonidos libres

**Lo que pasó:** de serie hay 14 sonidos sintetizados, y para un cómic de verdad hacen falta muchos más.

**Pasos:**
1. **Elegir los sonidos:**
   - origen: sonidos CC0, de dominio público, sin obligación de atribuir. Los 20 efectos normalizados de la prueba son candidatos, si sus condiciones lo permiten;
   - categorías: golpes, ambiente, ciudad, naturaleza, tecnología, magia, interfaz y voces de multitud;
   - registro: un listado con origen y licencia en `THIRD-PARTY.md`.
2. **Descarga aparte:** que no engorde el instalador. Se instalan desde la biblioteca, con un botón «Descargar sonidos libres», que dice el tamaño.
3. **Buscador por etiquetas** en la biblioteca y en `list_sounds` (`tags`).
4. **Pruebas:** buscar «puerta», «lluvia» y «magia».

**Hecho cuando:** para una escena típica, la IA y la persona encuentran un sonido adecuado sin generarlo ni buscarlo fuera.

## 11. Punto de restauración

**Lo que pasó:** deshacer va paso a paso. Tras una sesión larga de la IA, volver atrás de golpe no es cómodo, y da miedo dejarle hacer cambios grandes.

**Pasos:**
1. **Al conectar una IA:** al empezar su primera acción, la app guarda una copia del proyecto con fecha.
2. **Restaurar:** en el menú del botón 🤖 IA, «Volver a como estaba antes de la IA» y la lista de copias. Volver a una copia también se puede deshacer.
3. **Copias manuales:** guardar una copia con nombre desde el editor.
4. **MCP:** `checkpoint` (guarda con nombre) y, en la guía, el consejo de usarlo antes de cambios grandes.
5. **Pruebas:** que la IA cambie varias páginas y luego volver atrás de una vez.

**Hecho cuando:** la persona deja trabajar a la IA sin miedo, sabiendo que vuelve a su versión en un clic.

## 12. Doblaje a otro idioma

**Lo que pasó:** «Criss #1» solo está en español, y hacerlo en inglés supondría repetir todo el trabajo de voces.

**Pasos:**
1. **Formato:** idiomas del guion. Cada frase puede tener su texto en otros idiomas, y cada idioma su juego de voces generadas.
2. **Traducir:**
   - la IA traduce el guion (MCP `script_set` con `language`);
   - sin IA, la persona escribe o pega la traducción en el panel de voces.
3. **Generar:** las mismas voces de los personajes en el otro idioma, con el mismo pedido y aprobación de siempre.
4. **Exportar:** elegir el idioma de las voces y de los subtítulos (`.srt`). La historia `.imgxstory` puede llevar varios idiomas, y el móvil elige el del sistema.
5. **Textos dibujados:** los bocadillos de la página no cambian. Para eso, una opción de subtítulos traducidos encima.
6. **Pruebas:** «Criss #1» en inglés.

**Hecho cuando:** el mismo proyecto exporta el vídeo en español y en inglés, con sus voces y subtítulos.

## 13. Presupuesto para efectos y música, y gasto visible

**Lo que pasó:**
- **Solo voces:** el presupuesto que la IA puede gastar sin preguntar solo vale para voces; cada efecto o música abre el pedido.
- **Gasto oculto:** el gasto de la sesión no se ve mientras la IA trabaja.

**Pasos:**
1. **Ajustes → Voces IA:** el presupuesto sin preguntar, en dólares aproximados, cubre también efectos y música, con un tope por pedido.
2. **Botón 🤖 IA:** en la cabecera se ve lo gastado en la sesión, en caracteres y en dólares aproximados.
3. **Gasto de un pedido grande:** un pedido que pase del presupuesto sigue mostrando el resumen y esperando a que lo aceptes.
4. **Pruebas:** con el proveedor simulado.

**Hecho cuando:** la persona decide cuánto puede gastar la IA sola y en todo momento ve cuánto lleva.
