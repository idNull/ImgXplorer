#!/usr/bin/env bash
# Compila imgxplorer para la App Store y lo sube a App Store Connect (TestFlight). Se ejecuta en el
# Mac, con el llavero abierto (en el Terminal del Mac, o por SSH tras `security unlock-keychain`):
#
#   APPLE_DEVELOPMENT_TEAM=<tu Team ID> mobile/scripts/ios-publicar.sh
#
# 1. `tauri ios build --export-method app-store-connect`: compilación de publicación y archivo
#    (.xcarchive) firmado para la tienda.
# 2. `xcodebuild -exportArchive` con ExportOptions-AppStore.plist («destination: upload»): Xcode lo
#    firma con la cuenta del Mac y lo sube. Antes hay que haber creado la app en App Store Connect
#    con el identificador com.imgxplorer.mobile.
#
# Cada subida necesita un número de compilación nuevo: `bundle.iOS.bundleVersion` en
# mobile/src-tauri/tauri.conf.json (1, 2, 3…).
set -euo pipefail
cd "$(dirname "$0")/../.."
# Xcode empaqueta el .ipa con `rsync` y espera el de Apple: el de Homebrew (3.x) no entiende sus
# opciones («rsync error: syntax or usage error … [server=3.4.2]»). Las herramientas del sistema,
# primero; pnpm y node siguen saliendo de Homebrew.
export PATH="/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
: "${APPLE_DEVELOPMENT_TEAM:?Falta APPLE_DEVELOPMENT_TEAM (tu Team ID)}"
apple=mobile/src-tauri/gen/apple
pnpm --dir mobile ios build --export-method app-store-connect
archive=$(ls -dt "$apple"/build/*.xcarchive | head -1)
echo "Archivo: $archive"
xcodebuild -exportArchive -allowProvisioningUpdates \
  -archivePath "$archive" \
  -exportOptionsPlist "$apple/ExportOptions-AppStore.plist" \
  -exportPath "$apple/build/subida"
echo "Subido. En unos minutos aparece en App Store Connect → TestFlight (después de que Apple lo procese)."
