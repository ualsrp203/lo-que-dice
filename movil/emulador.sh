# Instala la versión de prueba en el emulador y saca una captura cada dos segundos.
mkdir -p capturas; adb install -r "$RUNNER_TEMP/prueba.apk"; adb logcat -c
adb shell am start -W -n io.github.ualsrp203.loquedicepablo/.MainActivity
for i in $(seq -w 1 34); do sleep 2; adb exec-out screencap -p > "capturas/android-$i.png"; done
adb logcat -d | grep -E 'Capacitor/Console|chromium|AndroidRuntime' | tail -40 | tee capturas/registro.txt
