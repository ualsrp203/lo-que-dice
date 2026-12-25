# Lo que dice Pablo

**[Prueba a entender a Pablo](https://ualsrp203.github.io/lo-que-dice/)** · [English](https://ualsrp203.github.io/lo-que-dice/en/)

![Pablo cruza los brazos. Al lado, la pregunta: ¿qué te está diciendo?](tarjeta-es.png)

Hay personas que no hablan y a las que solo entiende su familia. Esto es un diccionario en vídeo de una sola persona: cada gesto, qué significa y qué hay que hacer. Si alguien duda, graba el gesto y la aplicación le enseña el vídeo de la familia que más se parece.

*A video dictionary for one person who does not speak, written by their family. Record a gesture and the app shows the closest family video. Everything runs on the device.*

## Estado

Es un prototipo. Funciona con un personaje dibujado y se ha medido con grabaciones públicas. **No se ha probado con personas con discapacidad, no es un producto sanitario y no debe usarse para cuidar a nadie.** Esta versión no deja crear diccionarios de personas reales. Eso tiene que esperar a un estudio aprobado por un comité de ética.

## Cómo está hecho

- JavaScript sin compilación ni dependencias de servidor. Funciona sin conexión.
- Cuerpo, manos y cara con MediaPipe. Sonido con YAMNet. Todo dentro del navegador.
- Las posiciones se miden en anchos de hombro, para que dé igual la distancia a la cámara o estar sentado. Dos gestos se comparan con DTW, que admite que uno vaya más rápido que otro.
- Aprende con tres ejemplos por gesto. Los pesos de cada parte del cuerpo se ajustan para cada persona. Si el segundo candidato queda cerca, enseña los dos.
- Los datos se cifran con AES-GCM y una clave que sale de la contraseña (PBKDF2, 600.000 vueltas).
- Una prueba incluida mide si un desconocido entiende mejor sin ayuda, con el diccionario o con el diccionario y la IA.

El corazón está en [`app/nucleo`](app/nucleo): funciones puras que usan igual la aplicación y la medición.

## Lo medido

| Prueba | Acierto | Azar |
|---|---|---|
| 6 gestos, 3 ejemplos, 8 estudiantes sin discapacidad (UTD-MHAD) | casi 100 % | 17 % |
| Aprende de una persona y mira a otra | 81 % | 17 % |
| Solo sonido, 8 personas que apenas hablan (ReCANVo) | 29 % | 22 % |

Ante un gesto que nadie le enseñó, dice que lo tiene claro el 6 % de las veces. Método, comprobaciones y límites en [RESULTADOS.md](medicion/RESULTADOS.md).

```
node medicion/prueba-nucleo.mjs
node medicion/prueba-reparto.mjs
```

## Colaborar

Busco logopedas, familias, asociaciones e investigadores que me digan qué está mal. Abre una [incidencia](https://github.com/ualsrp203/lo-que-dice/issues) o escríbeme por [LinkedIn](https://www.linkedin.com/in/santos-rub%C3%AD-p%C3%A9rez/). No subas vídeos ni datos de ninguna persona.

Santos Rubí Pérez, estudiante de Ingeniería Informática en la Universidad de Almería.

El código se puede leer, pero todavía no tiene licencia de uso. Las piezas de terceros conservan la suya: [LICENCIAS.md](LICENCIAS.md).
