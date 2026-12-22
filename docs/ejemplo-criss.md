# Ejemplo: «Criss #1», un cómic convertido en vídeo por una IA

«Criss #1» es el primer cómic de prueba de imgxplorer: una historia corta de 11 páginas, con la portada. Una IA, Claude, la convirtió en vídeo manejando la app por el [servidor MCP](mcp.md): miró cada página, planificó la cámara viñeta a viñeta, puso voces con ElevenLabs, añadió efectos de sonido y efectos visuales, y exportó el vídeo en horizontal y en vertical. La persona revisaba, aceptaba los gastos y daba su opinión.

Aquí tienes el resultado para descargarlo y probarlo, y cómo se hizo.

![La IA reproduce una página en imgxplorer: la cámara va de viñeta en viñeta](img/criss/como-se-hizo.gif)

## Descargas

Todo está en la versión [Ejemplo: Criss #1](https://github.com/idNull/ImgXplorer/releases/tag/ejemplo-criss-01) de GitHub.

| Archivo | Qué es | Tamaño | Con qué se abre |
|---|---|---|---|
| [`criss-01.cbz`](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01.cbz) | El cómic **sin sonido**, página a página (11 páginas, con la portada) | 20 MB | imgxplorer de escritorio o del móvil, o cualquier lector de cómics |
| [`criss-01.imgxstory`](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01.imgxstory) | La **historia animada** completa: las 11 páginas y 3 viñetas sueltas, con cámara, transiciones, efectos, voces y sonido | 49 MB | imgxplorer del **móvil** (Android e iPhone) o de escritorio. Se reproduce en directo, sin pasar por vídeo |
| [`criss-01-horizontal-16x9.mp4`](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-horizontal-16x9.mp4) | El vídeo para pantallas grandes (1920×1080) | 251 MB | Cualquier reproductor |
| [`criss-01-vertical-9x16.mp4`](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-vertical-9x16.mp4) | El vídeo para el móvil y las redes (1080×1920) | 250 MB | Cualquier reproductor |
| [`criss-01-como-se-hizo.mp4`](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-como-se-hizo.mp4) | **Cómo se hizo**: 2 min 41 s con rótulos | 28 MB | Cualquier reproductor |

**En el móvil:** descarga `criss-01.imgxstory` y ábrelo con imgxplorer. En Android, desde Descargas; en el iPhone, desde Archivos con «Abrir con». Se ve con su cámara, sus efectos y su sonido, en horizontal o en vertical según gires el móvil.

**En el escritorio:** abre `criss-01.imgxstory` con imgxplorer para verlo y también para editarlo: cada plano, voz y efecto es un clip normal que se puede retocar.

## Los vídeos

| Horizontal (16:9) | Vertical (9:16) |
|---|---|
| ![Fotograma del vídeo horizontal: Criss en su escritorio, con la cámara sobre una viñeta](img/criss/reproduccion.jpg) | <img src="img/criss/vertical.jpg" width="220" alt="Fotograma del vídeo vertical"> |
| 7 min 29 s · [descargar](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-horizontal-16x9.mp4) | 7 min 29 s · [descargar](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-vertical-9x16.mp4) |

## Cómo se hizo

El vídeo [«Cómo se hizo»](https://github.com/idNull/ImgXplorer/releases/download/ejemplo-criss-01/criss-01-como-se-hizo.mp4) está grabado en la app mientras la IA la maneja. Estos son los pasos.

### 1. La historia y las páginas

La historia es del autor. Las páginas se dibujaron con una IA de imágenes, con fichas de personaje para que Criss saliera siempre igual. Los textos (bocadillos, pensamientos, onomatopeyas y las ventanas azules del «Asistente Cuántico») van dibujados en la propia página, como en cualquier cómic. Para el vídeo se añadieron tres viñetas sueltas (el edificio al atardecer, el anillo en la palma y la moto) con la herramienta `create_comic`, sin tocar el cómic original.

### 2. La IA toma el control (con permiso)

La IA solo puede tocar la app si está activado **⚙ Ajustes → pestaña IA → «Permitir el control por IA»**. Si intenta algo con el control apagado, la app lo avisa y lo puedes activar con un clic. Todo lo que hace se ve en directo y se deshace con `Ctrl+Z`.

![Aviso de la app: una IA intenta manejar imgxplorer con el control apagado, con el botón «Activar el control por IA»](img/criss/aviso-control-ia.jpg)

### 3. Mirar, leer y planificar

La IA no ve el movimiento: trabaja con imágenes. Primero mira cada página con sus viñetas numeradas en orden de lectura (`view_image`) y lee los textos de cerca (`view_panel`). Después decide los planos con sus tiempos de lectura (`plan_shots`), y la app calcula la posición exacta de la cámara para la forma del vídeo. Al pasar a vertical, vuelve a planificar los planos para esa forma.

| Lo que ve la IA | Cómo revisa la animación |
|---|---|
| <img src="img/criss/vinetas-ia.jpg" width="300" alt="Página con las viñetas numeradas del 1 al 6"> | <img src="img/criss/hoja-contactos-ia.jpg" width="420" alt="Hoja de fotogramas de la página animada, cada uno con su segundo"> |

Para revisar, pide hojas de fotogramas exactos del vídeo (`render_frames`), un resumen con avisos (`summary`) y un informe de la mezcla de sonido (`sound_report`). Para escuchar te necesita a ti: la IA no oye.

### 4. Voces con ElevenLabs

- **Reparto:** la IA creó el reparto con cinco personajes: Criss, el Asistente Cuántico, el mensaje grabado, Pedro al teléfono y la anciana.
- **Voces:** diseñó tres voces a partir de una descripción (edad, acento, tono). El mensaje grabado y Pedro al teléfono usan la voz del Asistente, cada uno con sus propios efectos.
- **Guion:** escribió el guion de cada página con etiquetas de interpretación (`[surprised]`, `[nervous]`…) y el momento exacto de cada frase.
- **Aprobación:** antes de gastar nada, la app enseña el **resumen del pedido**, con los fragmentos y su coste aproximado, y espera a que pulses **Generar**. La IA no puede saltárselo, y la clave de ElevenLabs no la ve nunca. Si nadie acepta en 20 minutos, el pedido se retira solo.
- **Gasto:** las voces de todo el cómic fueron unos 3.300 caracteres.

![Resumen del pedido de un efecto de sonido pedido por la IA, con su coste y el botón «Generar»](img/criss/pedido-elevenlabs.jpg)

### 5. Sonido y efectos

- **Pistas:** cada personaje va en su propia pista de voz, con sus efectos: Pedro suena a teléfono, el Asistente lleva un toque robótico con eco y el mensaje grabado suena a grabación.
- **Efectos:** los efectos de sonido salen de la biblioteca o se generan con ElevenLabs. La app los sube a un volumen de trabajo, porque llegan muy flojos.
- **Efectos visuales:** líneas de choque, golpes de zoom, destellos y textos animados, en el punto exacto de la viñeta.
- **Resultado:** 85 sonidos en total.

![El editor con las pistas de voz por personaje y los clips de sonido](img/criss/editor-pistas.jpg)

### 6. Exportar y comprobar

La IA exportó los dos vídeos en MP4 (`export_video`) y los revisó con `inspect_video`: duración, nivel del sonido y fotogramas sacados del propio archivo. También guardó la historia en `.imgxstory` (`export_story`), que es el archivo que abre el móvil.

## Qué hizo la IA y qué hizo la persona

| La IA (Claude, por MCP) | La persona |
|---|---|
| Planos y tiempos de cada página | La historia y las páginas |
| Reparto, voces y guion | Activar el control por IA |
| Sonidos, efectos y mezcla | Aceptar cada gasto de ElevenLabs |
| Revisión con fotogramas y medidas | Escuchar y decir qué cambiar |
| Exportar y comprobar los vídeos | Decidir cuándo estaba terminado |

Para probarlo con tu propio cómic, mira [Servidor MCP](mcp.md) y la sección «Control por IA» de la [guía de funciones](funciones.md).
