<p align="center"><img src="src-tauri/icons/svg/icono.svg" width="140" alt="Icono de imgXplorer: una página de cómic con la cámara enfocando una viñeta"></p>

<h1 align="center">imgXplorer</h1>

<p align="center"><strong>Tu cómic, viñeta a viñeta.</strong></p>

<p align="center">
  <a href="https://github.com/idNull/ImgXplorer/releases/latest"><img alt="Versión" src="https://img.shields.io/github/v/release/idNull/ImgXplorer?label=versi%C3%B3n&color=3b82f6"></a>
  <a href="docs/instalar.md"><img alt="Linux y macOS" src="https://img.shields.io/badge/Linux%20%C2%B7%20macOS-disponible-2ea44f"></a>
  <img alt="Rust" src="https://img.shields.io/badge/Rust-motor-b7410e?logo=rust&logoColor=white">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-24c8db?logo=tauri&logoColor=white">
  <img alt="Svelte 5" src="https://img.shields.io/badge/Svelte-5-ff3e00?logo=svelte&logoColor=white">
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-64748b"></a>
</p>

<p align="center">
  <a href="https://imgxplorer.app"><strong>Web</strong></a> ·
  <a href="https://github.com/idNull/ImgXplorer/releases/latest"><strong>Descargar</strong></a> ·
  <a href="docs/funciones.md"><strong>Guía de funciones</strong></a> ·
  <a href="CHANGELOG.md"><strong>Cambios</strong></a>
</p>

imgXplorer es un visor de cómics e imágenes para **Linux y macOS** que, además de leer, convierte un cómic en un **vídeo animado**: detecta las viñetas, las recorre con una cámara y añade transiciones, efectos, sonido y voces. Es software libre, sin cuentas ni anuncios.

![El Modo Acción recorre una página viñeta a viñeta, con una explosión y su «¡BOOM!»](docs/img/modo-accion.gif)

*Este GIF lo ha exportado la propia app.*

## Qué hace

- **Leer.** Abre carpetas, `cbz`, `cbr`, `cb7` y más de veinte formatos de imagen, incluidos HEIC, JPEG XL, PSD y RAW. Doble página, sentido manga, tira vertical para webtoons y limpieza de escaneos.
- **Animar.** El Modo Acción detecta las viñetas y mueve la cámara en orden de lectura. Un editor de línea de tiempo permite ajustar cada movimiento, con curvas, efectos y onomatopeyas.
- **Sonorizar.** Voces, efectos y ambientes en varias pistas, con mezclador y grabación de micrófono. También voces generadas con ElevenLabs, con el coste a la vista antes de pedir nada.
- **Compartir.** Exporta a MP4, WebM o GIF, en horizontal o vertical, o guarda la historia completa en un solo archivo [`.imgxstory`](docs/imgxstory.md).
- **Automatizar.** Un servidor MCP con 62 herramientas permite que Claude Code, Codex o Gemini CLI monten la animación. Está apagado hasta que el usuario lo autoriza.

| Visor | Editor |
|---|---|
| ![Visor con una página de cómic y la tira de miniaturas](docs/img/captura-visor.jpg) | ![Editor con las pistas de cámara, efectos, voz y ambiente](docs/img/captura-editor.jpg) |

La lista completa está en la [guía de funciones](docs/funciones.md) y en los [atajos de teclado](docs/atajos.md).

**Un ejemplo completo:** [«Criss #1»](docs/ejemplo-criss.md) es un cómic que una IA convirtió en vídeo manejando imgxplorer, con voces de ElevenLabs. Se puede descargar para el escritorio o el móvil, y hay un vídeo de cómo se hizo.

## Instalar

Descarga el instalador desde [imgxplorer.app](https://imgxplorer.app) o [GitHub Releases](https://github.com/idNull/ImgXplorer/releases/latest), descomprímelo y ejecuta:

| Sistema | Orden | Requisitos |
|---|---|---|
| Linux | `./install.sh` | x86_64, distribuciones de 2024 en adelante |
| macOS | `bash "Instalar imgxplorer.command"` | macOS 11 o posterior, Apple Silicon o Intel |

El instalador comprueba el sistema, muestra lo que va a hacer y pide confirmación antes de cambiar nada. En macOS compila la app en el propio equipo, así que la primera vez tarda entre 20 y 40 minutos. Más detalles en [docs/instalar.md](docs/instalar.md).

## Cómo está hecho

El motor está escrito en **Rust** y la interfaz en **Svelte 5 + TypeScript**, unidos con **Tauri 2**. El dibujo va por **WebGL2**.

```mermaid
flowchart LR
  core["imgx-core<br>cámara, línea de tiempo, efectos"]
  media["imgx-media<br>formatos y viñetas"]
  audio["imgx-audio<br>mezclador y efectos"]
  story["imgx-story<br>archivos .imgxstory"]
  host["imgx-host<br>capa común de Tauri"]
  desk["Escritorio<br>Linux y macOS"]
  mob["Móvil<br>Android e iOS"]
  core --> host
  media --> host
  audio --> host
  story --> host
  host --> desk
  host --> mob
```

Algunas decisiones de diseño:

- **Un solo motor.** `imgx-core` se compila a código nativo y a WebAssembly. La vista previa, el vídeo exportado y el visor móvil comparten los mismos cálculos de cámara y efectos.
- **Sonido propio.** El mezclador es determinista, y una prueba comprueba que lo que se oye en directo y lo que se exporta son las mismas muestras.
- **Los originales no se tocan.** Las animaciones y los ajustes se guardan aparte, en un archivo [`.imgx`](docs/format.md) documentado.
- **Credenciales protegidas.** La clave de ElevenLabs se guarda en el llavero del sistema (o, si no hay, en un archivo que solo puede leer el usuario), nunca en el proyecto ni en los registros.
- **Rendimiento medido.** Con un cómic de 300 páginas, la primera aparece en unos 0,25 s y pasar página tarda 8 ms de mediana en el equipo de desarrollo ([método y resultados](docs/rendimiento.md)).

Para compilarlo:

```bash
pnpm install
pnpm wasm          # compila imgx-core a WebAssembly
pnpm tauri dev
```

Los requisitos, las pruebas y la estructura del código están en [docs/desarrollo.md](docs/desarrollo.md).

## Android y iPhone

<p align="center"><img src="docs/img/movil.svg" width="720" alt="Dos móviles: en Android, una página de cómic con la cámara enfocando una viñeta y un «¡BOOM!»; en el iPhone, un pase de fotos fundiéndose de una a otra"></p>

El visor móvil lee cómics y reproduce las historias creadas en el escritorio, con su cámara, sus efectos y su sonido. Comparte el motor en Rust con la app de escritorio. Está terminado y probado en dispositivos reales, y en **fase de publicación** en Google Play y la App Store. Más información en [mobile/README.md](mobile/README.md).

## Documentación

| Para usarlo | Para entenderlo por dentro |
|---|---|
| [Guía de funciones](docs/funciones.md) | [Desarrollo y estructura](docs/desarrollo.md) |
| [Atajos de teclado](docs/atajos.md) | [Formato `.imgx`](docs/format.md) y [formato `.imgxstory`](docs/imgxstory.md) |
| [Instalación y diagnóstico](docs/instalar.md) | [Servidor MCP](docs/mcp.md) |
| [Cambios](CHANGELOG.md) y [hoja de ruta](docs/hoja-de-ruta.md) | [Instaladores](docs/packaging.md) y [rendimiento](docs/rendimiento.md) |
| [La historia del proyecto](docs/imgXplorer-la-historia.docx) (Word) | [Visor móvil](mobile/README.md) |
| [Ejemplo: «Criss #1», hecho por una IA](docs/ejemplo-criss.md) | |

## Autor y licencia

Creado por **Pedro López del Castillo** y programado con **Claude Code** (Anthropic). [Créditos y agradecimientos](docs/creditos.md).

Licencia [MIT](LICENSE). Las bibliotecas de terceros conservan las suyas: [THIRD-PARTY.md](THIRD-PARTY.md).
