# Instalar imgXplorer

[← Volver al README](../README.md)

El instalador de cada versión está en [imgxplorer.app](https://imgxplorer.app) y en [GitHub Releases](https://github.com/idNull/ImgXplorer/releases/latest). En cada sitio, junto al archivo, está su huella SHA-256 para comprobar la descarga (`sha256sum archivo` en Linux, `shasum -a 256 archivo` en macOS).

Los dos instaladores primero comprueban el sistema, enseñan qué van a hacer y no cambian nada hasta que respondes que sí.

## Linux

Descomprime `imgxplorer-<versión>-linux-x86_64.tar.gz` y ejecuta `./install.sh`. El instalador:

- Comprueba el procesador, la distribución y su versión, la glibc y que el gestor de paquetes tenga las bibliotecas.
- Instala lo que falte con pacman, apt, dnf o zypper (WebKitGTK, libheif con sus complementos, ffmpeg).
- Arranca la app en modo comprobación antes de copiarla y avisa si no abrirá HEIC.
- Copia la app en `~/.local` (o en `/usr/local` con `--system`) y la añade al menú.
- Funciona en distribuciones de 2024 en adelante: Ubuntu 24.04, Mint 22, Debian 13, Fedora 40, openSUSE Tumbleweed, Arch y derivadas.
- `--check` solo comprueba, y `--uninstall` desinstala.
- Con gráfica Nvidia (controlador propietario), la app desactiva sola el renderizado DMA-BUF de WebKit al arrancar, se abra como se abra. Evita ventanas en blanco y el cierre «WebKitWebProcess crashed with SIGFPE» de Ubuntu 26.04.
- Si algo falla, `bash diagnostico.sh --probar` recoge la información del sistema en `~/imgxplorer-diagnostico.txt` sin cambiar nada y prueba la app con distintos ajustes de WebKit.

## macOS

Descomprime `imgxplorer-<versión>-mac.tar.gz` y, en Terminal, ejecuta `bash "Instalar imgxplorer.command"`. El instalador:

- Comprueba la versión de macOS (11 o posterior), el procesador (también si la Terminal va con Rosetta), el espacio libre y la conexión.
- Instala lo que falte (herramientas de Xcode, Homebrew, Rust, Node.js, pnpm, wasm-pack, libheif, ffmpeg).
- Compila la app en el propio Mac, la firma localmente y la deja en Aplicaciones. Así no hace falta cuenta de Apple Developer y Gatekeeper no la bloquea.
- La primera vez tarda entre 20 y 40 minutos.

## Comprobar la instalación

`imgxplorer --self-check` dice si la app encuentra sus bibliotecas, la versión de libheif, si abre HEIC/AVIF y la versión de WebKitGTK. `imgxplorer --version` muestra la versión.

## Diagnóstico y registro de errores

- **Registro con rotación** (5 archivos de 2 MB) en:
  - Linux: `~/.local/share/com.imgxplorer.app/logs/imgxplorer.log`
  - macOS: `~/Library/Logs/com.imgxplorer.app/`
- Qué guarda:
  - Errores de Rust y de la interfaz.
  - *Panics* con su traza.
  - Aperturas, decodificaciones y gestos.
- **Detección de fallos**: si la app se cierra por un fallo (SIGSEGV, SIGABRT, panic…), al reabrirla se muestra un aviso con la causa, la ruta del registro y el comando para ver el volcado (`coredumpctl info <pid>`). Si la app se cerró a la fuerza (por ejemplo, al recompilar) no se muestra el aviso.
- Si el proceso web de WebKit muere, se registra y la interfaz se recarga sola.
- El panel `D` muestra:
  - Última entrada, FPS y tamaño máximo de textura.
  - Si la imagen la decodificó el webview o Rust, y cuánto tardó.
  - El número de teselas.
