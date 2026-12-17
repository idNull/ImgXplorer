# imgXplorer para Android y iPhone

[← Volver al README principal](../README.md)

Visor móvil de imgXplorer: fotos del carrete, cómics (`cbz`, `cbr`, `cb7`) e historias `.imgxstory` con su animación, sus efectos y su sonido. Usa el mismo código de Rust que la app de escritorio (`crates/`) y una interfaz táctil propia (`ui/`), hecha con Tauri 2 y Svelte 5. El editor y la exportación se quedan en el escritorio.

> **Estado:** terminado y comprobado en un Android y en un iPhone reales. En fase de publicación en Google Play y la App Store.

## Qué hace

Todo funciona igual en las dos plataformas:

- **Fotos del carrete**, sin pedir permiso para ver todas tus fotos.
- **Cómics** con gestos táctiles y modos página, ancho, tira y manga. Recuerda por dónde ibas.
- **Historias `.imgxstory`** con su cámara, sus transiciones, sus efectos, sus textos y su sonido. Se dibujan en directo, sin pasarlas a vídeo.
- **Encuadre automático:** en vertical, la cámara se acerca a cada viñeta; en horizontal, se ve como se diseñó.
- **Pausa sola** al salir de la app, con una llamada, con otra música o al quitar los auriculares.
- **Pase de fotos** con 7 transiciones y de 1 a 30 segundos por foto.
- **Accesibilidad:** «Reducir movimiento», VoiceOver, TalkBack y botones de 48 px.
- **Abrir con** y **Compartir** desde otras apps.

Versiones mínimas: Android 8.0 e iOS 15.

## Documentación

- **Android:** [README_Android.md](README_Android.md). Cómo está hecho, cómo compilarlo y probarlo, y el registro de cada fase.
- **iPhone:** [README_iOS.md](README_iOS.md). Lo propio de iOS: el complemento en Swift, «Abrir con», la sesión de audio y la publicación.
