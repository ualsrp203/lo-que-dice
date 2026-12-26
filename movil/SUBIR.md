# Cómo subirla

La aplicación compila sola en GitHub. Para que llegue a las tiendas faltan pasos que solo puede dar el titular de la cuenta, porque hay que pagar, demostrar quién eres y aceptar contratos.

## App Store (iPhone y iPad)

1. **Apúntate al Apple Developer Program**: https://developer.apple.com/programs/enroll/ . Cuesta 99 dólares al año (el precio en euros lo enseña antes de pagar), como particular y con tu nombre legal. Saldrá como vendedor en la tienda.
2. En https://appstoreconnect.apple.com acepta los acuerdos que aparezcan.
3. **Crea la clave de subida**: Usuarios y acceso → Integraciones → App Store Connect API → clave de equipo con acceso **Admin**. Descarga el archivo `.p8`, que solo se puede bajar una vez.
4. En https://github.com/ualsrp203/lo-que-dice/settings/secrets/actions crea cuatro secretos:
   - `APPLE_TEAM_ID`: el identificador de equipo, en https://developer.apple.com/account
   - `ASC_KEY_ID`: el identificador de la clave
   - `ASC_ISSUER_ID`: el identificador del emisor, encima de la lista de claves
   - `ASC_KEY_P8`: el contenido entero del archivo `.p8`
5. En https://developer.apple.com/account/resources/identifiers registra el identificador `io.github.ualsrp203.loquedicepablo`.
6. En App Store Connect, Apps → **+** → Nueva app, con ese identificador y los datos de [FICHA.md](FICHA.md).
7. En GitHub, Actions → **Subir a App Store Connect** → Run workflow. La versión aparece en TestFlight cuando Apple termina de procesarla.
8. Pruébala en tu iPhone con TestFlight, sobre todo «Hazlo tú» y «Vuestro idioma»: los simuladores no tienen cámara y allí la primera imagen tardó entre 8 y 92 segundos. Un iPhone de verdad debería tardar mucho menos, pero está sin comprobar.
9. Sube las capturas de `capturas-tienda/` (`iphone-es`, `iphone-en`, `ipad-es`, `ipad-en`), elige la compilación y pulsa Enviar a revisión.

La declaración de comerciante de la Unión Europea la decides tú: si la app es gratis y no es tu actividad profesional, lo normal es declararse no comerciante.

## Google Play (Android)

1. Crea la cuenta en https://play.google.com/console/signup . Se paga una vez y verifica tu identidad.
2. Las cuentas personales nuevas tienen que hacer una **prueba cerrada con 12 personas durante 14 días seguidos** antes de publicar: https://support.google.com/googleplay/android-developer/answer/14151465
3. Crea la app con [FICHA.md](FICHA.md) y sube el archivo `.aab` que deja la compilación «Aplicación» en GitHub (artefacto `android`). Las capturas, el icono y la cabecera están en `capturas-tienda/`.

## Mientras tanto

- **iPhone y iPad**: abre https://ualsrp203.github.io/lo-que-dice/juego/ en Safari → Compartir → Añadir a pantalla de inicio. Se abre como una app y funciona sin internet.
- **Android**: lo mismo desde Chrome, o el APK de https://github.com/ualsrp203/lo-que-dice/releases
