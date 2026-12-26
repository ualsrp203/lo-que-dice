# Resultados de la medición (24 y 26 de diciembre de 2026)

Ninguna de estas grabaciones es de un paciente ni de una familia conocida. Se mide con el mismo código que usa la aplicación.

## Gestos: UTD-MHAD
861 vídeos de 8 estudiantes **sin discapacidad**, 27 gestos, 4 repeticiones. Cada persona se mide por separado: la app aprende de unas repeticiones y se examina con las otras.

| Gestos que conoce | Ejemplos por gesto | Acierto (media de 8 personas) | Azar | Dice «claro» ante un gesto que nadie le enseñó |
|---|---|---|---|---|
| 6 | 1 | 99 % | 17 % | 0 % (con un ejemplo nunca dice «claro») |
| 6 | 2 | 99 % | 17 % | 5 % |
| 6 | 3 | 100 % (redondeado) | 17 % | 6 % |
| 10 | 3 | 100 % (redondeado) | 10 % | 3 % |
| 27 | 3 | 100 % (redondeado) | 4 % | no se midió |

Comprobaciones para no engañarnos:
- Con los vídeos de dos personas en orden aleatorio sale igual (98-99 %): el orden no regala pistas.
- Si aprende de una persona y mira a **otra**, baja al 81-83 %. Da una idea de lo que pasa cuando el gesto cambia de forma.
- La regla que decide cuándo decir «claro» se eligió con las personas 1-4 y se comprobó con las 5-8.

**Por qué no hay que ilusionarse:** son gestos amplios, distintos entre sí, repetidos seguidos el mismo día, de pie, de frente y con la misma cámara. En casa, sentado o en silla de ruedas, con gestos pequeños y días distintos, irá peor. Cuánto peor no se sabe.

## Sonidos: ReCANVo
7.077 sonidos de 8 personas que apenas hablan, etiquetados por su familia (72 descartados por no oírse una voz clara). Aprende de unas sesiones y se examina con otras. El acierto es la media por significado.

| Ejemplos por significado | Acierto | Azar |
|---|---|---|
| 3 | 24 % | 19 % |
| 5 | 26 % | 20 % |
| 10 | 29 % | 22 % |

El sonido solo **casi no sirve**. Se probaron ocho maneras de comparar (tono, ritmo, ajustes aprendidos de otras personas) y ninguna pasó del 34 % ni con todos los ejemplos (azar, 22 %). Lo bueno: con sonidos la app casi nunca dice «claro». Por eso pesa poco y la app avisa cuando solo oye y no ve.

## La red entrenada («huella»), 26 de diciembre
Para comparar gestos entre **personas distintas** (imitar un gesto para buscarlo, o el juego en familia) se entrenó una red pequeña: 241.728 parámetros, 245 KB. Aprendió de 998 vídeos (127 señas) de PopSign ASL v1.0 y de gestos de brazos inventados por ordenador. Con la propia persona no se usa, porque ahí no hace falta.

El peso (0,25) y la versión de la red se eligieron con otros vídeos. Esta tabla sale de personas que no intervinieron ni en el entrenamiento ni en la elección, y de señas que la red no había visto. Seis gestos, tres ejemplos de **otra** persona, 150 rondas, azar 17 %:

| Examen | Sin la red | Con la red |
|---|---|---|
| Señas con las manos (PopSign, 388 vídeos, 5 personas) | 36 % | **65 %** |
| Gestos amplios (UTD-MHAD, personas 5-8, 429 vídeos) | 86 % | 88 % |
| Imitar un gesto, la mitad en espejo (UTD-MHAD, personas 5-8) | 88 % | 89 % |
| La misma persona (no se usa) | 100 % (redondeado) | 100 % (redondeado) |

- La mejora de verdad está en las señas de manos. En gestos amplios la diferencia es tan pequeña que puede ser casualidad.
- Un 65 % significa fallar una de cada tres. Por eso, al imitar, la app enseña tres posibles con su vídeo y no da nada por seguro.
- Con todos los pasos de entrenamiento empeoraba: se guardó la versión del paso 800 de 2.400, la mejor con los vídeos de elección.
- En una primera extracción se leía siempre el primer fotograma de cada vídeo de PopSign. Se tiraron esos datos y se repitió; los números de UTD-MHAD no estaban afectados.
- Quienes salen en PopSign y UTD-MHAD son personas adultas sin la discapacidad para la que se piensa la app.

## Copiar a un personaje dibujado
Con personas de UTD-MHAD copiando gestos parecidos: saludar 31 de 32, dar palmas 30 de 32, cruzar los brazos 31 de 32. El círculo con la mano sale mal. Da por bueno un gesto equivocado el 10 % de las veces.

## Lo que sale del aparato
La librería de Google intenta enviar estadísticas de uso pasado un minuto. La política de seguridad de la página lo impide, y las pruebas lo comprueban.

## Sin medir
- Gesto y sonido juntos: no hemos encontrado datos públicos de la misma persona con las dos cosas.
- Personas con discapacidad motora o del desarrollo haciendo gestos.
- Si ayuda a un desconocido. Es lo que mide el estudio propuesto.
- Velocidad y consumo en móviles reales (solo se ha probado en simuladores, y ahí la cámara no existe). En un PC con RTX 5060 tarda unos 42 ms por fotograma.
