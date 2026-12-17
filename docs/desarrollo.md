# Desarrollo

[← Volver al README](../README.md)

## Requisitos

- Rust 1.88 o superior, con el target `wasm32-unknown-unknown`.
- `wasm-pack`.
- Node 22 o superior y `pnpm`.
- `libheif`.
- En Linux, WebKitGTK 4.1 y ALSA (`alsa-lib` o `libasound2-dev`, para el sonido).

En Arch/CachyOS:

```bash
sudo pacman -S rust rust-wasm wasm-pack libheif webkit2gtk-4.1 alsa-lib pnpm
```

## Arrancar

```bash
pnpm install
pnpm wasm          # compila imgx-core a WASM para la interfaz
pnpm tauri dev
```

## Instaladores

Más detalle en [packaging.md](packaging.md).

```bash
pnpm dist          # instaladores para repartir (Linux y macOS) en dist/; el de Linux necesita Docker
pnpm icons         # iconos de la app (PNG, .ico y .icns) a partir de los SVG de src-tauri/icons/svg
pnpm tauri build --bundles appimage,deb,rpm   # Linux: quedan en target/release/bundle/
cd packaging/aur && IMGX_REPO="file://$(realpath ../..)" makepkg -si   # Arch: instalar desde el código
```

## Pruebas

```bash
cargo test --workspace
pnpm check
```

## Licencias de terceros

Cuando cambian las dependencias (`Cargo.lock` o `pnpm-lock.yaml`), hay que regenerar la lista del «Acerca de» y `THIRD-PARTY.md`:

```bash
cargo install cargo-about --locked --features cli   # una sola vez
pnpm third-party
```

- Una prueba (`cargo test`) y `pnpm dist` avisan si se te olvida.
- Solo se admiten las licencias de [about.toml](../about.toml), compatibles con la MIT. Si una dependencia nueva trae otra (GPL, por ejemplo), la generación falla.
- Los avisos que las herramientas no conocen (UnRAR, libheif, FFmpeg…) están en `packaging/licenses-extra.json`.

## Compilar sin RAR

UnRAR es *freeware*, no código abierto. Para un paquete 100 % libre se compila sin él (los `.rar`/`.cbr` darán un aviso):

```bash
pnpm tauri build -- --no-default-features
```

## Compilar sin libheif

`imgx-media` tiene la función `heif` (activada por defecto) para abrir HEIC/HEIF con libheif. El escritorio la usa siempre. El visor móvil compila sin ella, y entonces un `.heic` da el aviso «no admitido» en lugar de abrirse. Para comprobarlo: `cargo test -p imgx-media --no-default-features`.

## Probar con tus propios archivos

Para probar la decodificación y la detección de viñetas con tus propios archivos (RAW, HEIC, cómics…) sin abrir la app (la ruta debe ser absoluta):

```bash
IMGX_SAMPLES=~/Imágenes cargo test -p imgx-media --release --test samples -- --ignored --nocapture
```

## Estructura

```
crates/imgx-core    Cámara, easing, esquema .imgx, timeline, plantillas, planos de director, efectos especiales, orden de viñetas, transiciones y simplificación de grabaciones (Rust puro, nativo + WASM)
crates/imgx-media   Fuentes (carpeta, zip, 7z, rar), decodificadores, RAW, miniaturas y detección de viñetas
crates/imgx-story   Historias .imgxstory: leer, comprobar y escribir el archivo para compartir (páginas, proyecto, sonidos y datos calculados), sin Tauri para poder usarlo en el móvil
crates/imgx-audio   Sonido: decodificación (symphonia), mezclador por pistas (en directo y para exportar), efectos de audio (fx), sonidos de serie por síntesis, salida y micrófono (cpal)
crates/imgx-wasm    Enlace de imgx-core para la interfaz
crates/imgx-host    Capa Tauri común al escritorio y al visor móvil: fuente abierta, protocolo imgx://, portadas, archivos .imgx y biblioteca de sonidos con sus órdenes
mobile              Visor para Android e iOS (Tauri 2): interfaz táctil (mobile/ui), crate imgxplorer-mobile (mobile/src-tauri); ver mobile/README_Android.md y mobile/README_iOS.md
src-tauri           App Tauri 2 de escritorio (usa imgx-host): gestos, diagnóstico, archivos .imgx, ajustes, recientes, biblioteca, paquetes .imgxpack, historias .imgxstory, listado de carpetas del selector propio, exportación a vídeo con ffmpeg, biblioteca de sonidos y servidor MCP para las IAs (src-tauri/src/mcp)
ui                  Interfaz Svelte 5 + TypeScript: visor WebGL2, miniaturas, ajustes y atajos, Modo Acción (ui/src/lib/action), editor (ui/src/lib/editor), selector de archivos (ui/src/lib/files), exportar vídeo (ui/src/lib/export), sonido (ui/src/lib/audio), efectos especiales (ui/src/lib/fx), ajustes de imagen (ui/src/lib/adjust), lectura (ui/src/lib/reading), herramientas de la IA (ui/src/lib/mcp)
docs                Guía de funciones, instalación, especificación de los formatos .imgx e .imgxstory, servidor MCP e instaladores
packaging           Instaladores de Linux y macOS, dist.sh (crea los paquetes), PKGBUILD de AUR, lanzador .desktop, generador de la lista de licencias (licenses.mjs) y de los iconos (iconos.py)
```
