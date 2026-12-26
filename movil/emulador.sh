# Instala la versión de prueba en el emulador y saca una captura cada dos segundos.
mkdir -p capturas; adb install -r "$RUNNER_TEMP/prueba.apk"; adb logcat -c
timeout 40 adb shell am start -W -n io.github.ualsrp203.loquedicepablo/.MainActivity
for i in $(seq -w 1 32); do sleep 2; timeout 8 adb exec-out screencap -p > "capturas/android-$i.png" || break; done
for i in $(seq 40 45); do sleep 12; timeout 8 adb exec-out screencap -p > "capturas/android-$i.png" || break; done
timeout 15 adb logcat -d | grep -E 'Capacitor/Console|chromium|AndroidRuntime|lowmemory' | tail -40 | tee capturas/registro.txt; exit 0
