// Los cuatro personajes: cómo se mueven, cómo suenan y qué significa cada gesto suyo.
// El mismo movimiento quiere decir cosas distintas en cada uno: esa es la idea del juego.
// Las muñecas se dan en anchos de hombro desde el centro de los hombros; la x positiva es su izquierda.
import { rasgos, CARA, FPS } from './nucleo/gestos.js';

export function dado(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const { sin, cos, PI, abs, min, max } = Math;
const sube = (t, a, b) => { const q = max(0, min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
const meseta = (t, a = .1, b = .35, c = .75, d = .95) => sube(t, a, b) * (1 - sube(t, c, d));
const va = (de, a, m) => [de[0] + (a[0] - de[0]) * m, de[1] + (a[1] - de[1]) * m];
const risa = v => ({ mouthSmileLeft: v, mouthSmileRight: v }), pena = v => ({ mouthFrownLeft: v, mouthFrownRight: v });

// Movimientos. Reciben el tiempo (0 a 1) y las posiciones de reposo de la mano derecha (D) y la izquierda (I).
const M = {
  bocaD: (t, D) => { const m = meseta(t); return { d: va(D, [-.1, -.26 + .06 * sin(t * 20)], m), cara: { mouthPucker: .7 * m } }; },
  junta: (t, D, I) => { const m = meseta(t), p = .28 * abs(sin(t * PI * 4)); return { d: va(D, [-.1 - p, .7], m), i: va(I, [.1 + p, .7], m), cara: { jawOpen: .3 * m, ...risa(.4 * m) } }; },
  orejaDuele: (t, D, I) => { const m = meseta(t); return { i: va(I, [.55, -.52], m), cab: [.12 * m, .02, .35 * m], cara: { browDownLeft: .8 * m, ...pena(.7 * m), eyeBlinkLeft: .6 * m, eyeBlinkRight: .6 * m } }; },
  fuera: (t, D) => { const m = meseta(t); return { d: va(D, [-1.65, -.1 + .1 * sin(t * 25)], m), cab: [-.1 * m, 0, 0], cara: { jawOpen: .5 * m, browInnerUp: .5 * m } }; },
  cruza: (t, D, I) => { const m = meseta(t); return { d: va(D, [.3, -.1 + .6], m), i: va(I, [-.3, -.1 + .6], m), cab: [.22 * m * sin(t * PI * 6), 0, 0], cara: { mouthRollLower: .8 * m, browDownLeft: .5 * m } }; },
  sacude: (t, D, I) => { const m = meseta(t); return { d: va(D, [-.75 - .15 * sin(t * 30), 1.1], m), i: va(I, [.75 + .15 * sin(t * 30), 1.1], m), cab: [.1 * sin(t * PI * 5) * m, 0, .12 * sin(t * PI * 5) * m], cara: { ...risa(.1 * m), jawOpen: .5 * m, browInnerUp: .4 * m } }; },
  // Vera: brazo izquierdo y mirada
  beso: (t, D, I) => { const m = meseta(t, .05, .3, .8, .98), s = sube(t, .45, .7); return { i: va(I, va([.14, -.25], [1.05, -.05], s), m), cara: { mouthPucker: .8 * m * (1 - s), ...risa(.9 * s * m) } }; },
  abraza: (t, D, I) => { const m = meseta(t); return { d: va(D, [.36, .45], m), i: va(I, [-.36, .4], m), cab: [.06 * m * sin(t * PI * 3), 0, .14 * m], cara: { ...risa(.9 * m), eyeBlinkLeft: .7 * m, eyeBlinkRight: .7 * m } }; },
  alto: (t, D, I) => { const m = meseta(t); return { i: va(I, [.85 + .08 * sin(t * 22), -1.3], m), cab: [.05 * m, -.05 * m, -.06 * m], cara: { jawOpen: .6 * m, ...risa(.7 * m), browInnerUp: .6 * m } }; },
  golpea: (t, D, I) => { const m = meseta(t, .08, .22, .82, .96); return { i: va(I, [.42, 1.12 - .4 * abs(sin(t * PI * 3.5))], m), cab: [0, .03 * m, .1 * m], cara: { ...pena(.35 * m), browInnerUp: .3 * m } }; },
  arriba: (t) => { const m = meseta(t); return { cab: [.04 * m, -.14 * m, -.1 * m], cara: { ...risa(1 * m), browInnerUp: .8 * m, eyeLookUpLeft: m } }; },
  // Tomás: solo la mano izquierda
  asiento: (t, D, I) => { const m = meseta(t, .08, .28, .82, .97); return { i: va(I, [1.45, 1.15 - .22 * abs(sin(t * PI * 3))], m), cab: [.12 * m, .02 * m, -.08 * m], cara: { ...risa(.6 * m) } }; },
  orejaOye: (t, D, I) => { const m = meseta(t); return { i: va(I, [.62, -.68], m), cab: [-.12 * m, .06 * m, -.18 * m], cara: { browInnerUp: .9 * m, jawOpen: .15 * m } }; },
  vuelta: (t, D, I) => { const m = meseta(t, .06, .22, .84, .98), a = -PI / 2 + 4 * PI * sube(t, .2, .85); return { i: va(I, [.8 + .42 * cos(a), .05 + .42 * sin(a)], m), cara: { ...risa(.5 * m), browInnerUp: .3 * m } }; },
  pecho: (t, D, I) => { const m = meseta(t); return { i: va(I, [-.05, .55], m), cab: [0, .12 * m, 0], cara: { ...risa(.7 * m), eyeBlinkLeft: .8 * m, eyeBlinkRight: .8 * m } }; },
  menton: (t, D, I) => { const m = meseta(t); return { i: va(I, [.13 + .05 * sin(t * 14), -.14], m), cab: [-.05 * m, -.02 * m, .1 * m], cara: { mouthPucker: .5 * m, browDownLeft: .4 * m, eyeLookUpLeft: .8 * m } }; },
  // Noa: gestos grandes con las dos manos
  cascos: (t, D, I) => { const m = meseta(t); return { d: va(D, [-.64, -.62], m), i: va(I, [.64, -.62], m), cab: [.08 * m * sin(t * PI * 6), .03 * m * sin(t * PI * 12), .1 * m * sin(t * PI * 6)], cara: { ...risa(.8 * m), eyeBlinkLeft: .7 * m, eyeBlinkRight: .7 * m } }; },
  aletea: (t, D, I) => { const m = meseta(t, .08, .25, .8, .96), k = .16 * sin(t * 34); return { d: va(D, [-1.05 - k, -.1], m), i: va(I, [1.05 + k, -.1], m), cab: [0, .03 * m, 0], cara: { ...pena(.6 * m), browDownLeft: .7 * m, eyeBlinkLeft: .7 * m, eyeBlinkRight: .7 * m } }; },
  punos: (t, D, I) => { const m = meseta(t), p = .3 * abs(sin(t * PI * 4)); return { d: va(D, [-.12 - p, .25], m), i: va(I, [.12 + p, .25], m), cara: { ...risa(.7 * m), jawOpen: .4 * m } }; },
  aparta: (t, D, I) => { const m = meseta(t), s = sube(t, .3, .55); return { d: va(D, va([-.2, .5], [-1.5, .55], s), m), i: va(I, va([.2, .5], [1.5, .55], s), m), cab: [0, .02 * m, .06 * m], cara: { mouthRollLower: .5 * m, browDownLeft: .4 * m } }; },
  llama: (t, D) => { const m = meseta(t); return { d: va(D, [-.95 + .4 * sin(t * PI * 5), -1.15], m), cab: [-.05 * m, 0, .05 * m], cara: { ...risa(.9 * m), jawOpen: .35 * m } }; },
};

// Cada entrada: [movimiento, voz, es: [qué quiere, qué hace, qué hacer], en: […], falsas es, falsas en]
// Voz: [tono en Hz según el tiempo, golpes, aire, cierre]. null: lo hace en silencio.
export const PERSONAJES = {
  pablo: {
    es: ['Pablo', '19 años', 'Le gustan la música y los trenes. Vive con su madre y su hermana.'], en: ['Pablo', '19 years old', 'He likes music and trains. He lives with his mum and his sister.'],
    si: ['Mira hacia arriba y sonríe.', 'He looks up and smiles.'], no: ['Aparta la cara.', 'He turns his face away.'],
    reposo: [[-.6, 1.6], [.6, 1.6]],
    gestos: {
      agua: ['bocaD', [t => 150 + 8 * sin(t * 9), 1, .02, .9], ['Quiere agua', 'Se lleva la mano a la boca y hace «mmm».', 'Dale su vaso con pajita y espera a que lo coja.'], ['He wants water', 'He brings his hand to his mouth and hums.', 'Give him his cup with a straw and wait for him to take it.'], ['Te manda un beso', 'Quiere que hables bajito', 'Le duele un diente'], ['He is blowing a kiss', 'He wants you to speak softly', 'He has toothache']],
      mas: ['junta', [t => 260 - 40 * t, 2, .05, .25], ['Quiere más', 'Junta las manos varias veces y dice «eh, eh».', 'Repite lo que estabais haciendo.'], ['He wants more', 'He brings his hands together again and again and says “eh, eh”.', 'Do again whatever you were doing.'], ['Está aplaudiendo', 'Tiene frío', 'Quiere lavarse las manos'], ['He is clapping', 'He is cold', 'He wants to wash his hands']],
      duele: ['orejaDuele', [t => 420 - 190 * t, 1, .08, .35], ['Le duele algo', 'Ladea la cabeza, se toca la oreja y se queja.', 'Mira primero el oído y avisa a su madre.'], ['Something hurts', 'He tilts his head, touches his ear and moans.', 'Look at his ear first and tell his mum.'], ['Hay mucho ruido', 'Tiene sueño', 'No te ha oído'], ['It is too loud', 'He is sleepy', 'He did not hear you']],
      salir: ['fuera', [t => 190 + 170 * t, 1, .06, .2], ['Quiere salir', 'Estira un brazo hacia el lado con un «aaah» que sube.', 'Enséñale el abrigo. Si lo mira, es que sí.'], ['He wants to go out', 'He stretches one arm to the side with a rising “aaah”.', 'Show him his coat. If he looks at it, that is a yes.'], ['Te dice adiós', 'Quiere que te apartes', 'Quiere que te sientes'], ['He is waving goodbye', 'He wants you to move away', 'He wants you to sit down']],
      para: ['cruza', [t => 125 - 15 * t, 3, .25, .7], ['Quiere que pares', 'Cruza los brazos y mueve la cabeza.', 'Para enseguida y dale espacio.'], ['He wants you to stop', 'He crosses his arms and shakes his head.', 'Stop straight away and give him space.'], ['Quiere un abrazo', 'Tiene frío', 'Está enfadado con su hermana'], ['He wants a hug', 'He is cold', 'He is cross with his sister']],
      sigue: ['sacude', [t => 480 + 70 * sin(t * 40), 1, .04, .4], ['Le gusta, sigue', 'Se balancea y sacude las manos, con un sonido agudo.', 'Sigue igual y no subas la voz.'], ['He likes it, keep going', 'He rocks and shakes his hands, with a high sound.', 'Carry on, but do not raise your voice.'], ['Está nervioso', 'Quiere que pares', 'Tiene las manos mojadas'], ['He is nervous', 'He wants you to stop', 'His hands are wet']],
    },
  },
  vera: {
    es: ['Vera', '8 años', 'Va a tercero. Su brazo izquierdo es el que mejor manda, y con los ojos dice medio diccionario.'], en: ['Vera', '8 years old', 'She is in third grade. Her left arm is the one that listens best, and her eyes say half the dictionary.'],
    si: ['Mira hacia arriba con una sonrisa enorme.', 'She looks up with a huge smile.'], no: ['Cierra los ojos un rato.', 'She closes her eyes for a while.'],
    reposo: [[-.72, 1.3], [.72, 1.3]],
    gestos: {
      beso: ['beso', [t => 420 + 160 * t, 1, .1, .3], ['Te dice que te quiere', 'Se lleva la mano a la boca y la suelta hacia ti.', 'Devuélveselo. Le encanta.'], ['She says she loves you', 'She brings her hand to her mouth and lets it go towards you.', 'Send one back. She loves that.'], ['Tiene sed', 'Quiere que te vayas', 'Le quema la comida'], ['She is thirsty', 'She wants you to leave', 'Her food is too hot']],
      abrazo: ['abraza', [t => 330 - 30 * t, 1, .03, .85], ['Quiere un abrazo', 'Cruza los brazos sobre el pecho y cierra los ojos.', 'Agáchate a su altura y abrázala despacio.'], ['She wants a hug', 'She crosses her arms on her chest and closes her eyes.', 'Get down to her height and hug her slowly.'], ['Quiere que pares', 'Tiene frío', 'Se está escondiendo'], ['She wants you to stop', 'She is cold', 'She is hiding']],
      jugar: ['alto', [t => 380 + 260 * t, 2, .05, .1], ['Quiere jugar', 'Levanta el brazo todo lo que puede y se ríe.', 'Enséñale dos juegos y mira a cuál le van los ojos.'], ['She wants to play', 'She lifts her arm as high as she can and laughs.', 'Show her two games and see which one her eyes go to.'], ['Pide permiso para hablar', 'Quiere que la lleves en brazos', 'Señala el techo'], ['She is asking permission to speak', 'She wants to be carried', 'She is pointing at the ceiling']],
      aburre: ['golpea', [t => 300 - 60 * t, 3, .1, .5], ['Se aburre', 'Da golpes en la bandeja de la silla.', 'Cambia de actividad. No está enfadada.'], ['She is bored', 'She taps on the tray of her chair.', 'Change the activity. She is not cross.'], ['Está enfadada', 'Tiene hambre', 'Está tocando el tambor'], ['She is cross', 'She is hungry', 'She is playing the drums']],
      si: ['arriba', null, ['Dice que sí', 'Mira hacia arriba y sonríe. No mueve nada más.', 'Hazle preguntas de sí o no y mírale los ojos.'], ['She is saying yes', 'She looks up and smiles. Nothing else moves.', 'Ask yes or no questions and watch her eyes.'], ['Está distraída', 'Ha visto un pájaro', 'No quiere mirarte'], ['She is distracted', 'She has seen a bird', 'She does not want to look at you']],
    },
  },
  tomas: {
    es: ['Tomás', '71 años', 'Fue cartero. Desde el ictus las palabras no le salen y su brazo derecho descansa, pero entiende todo.'], en: ['Tomás', '71 years old', 'He was a postman. Since his stroke the words do not come out and his right arm rests, but he understands everything.'],
    si: ['Te guiña un ojo.', 'He winks at you.'], no: ['Mueve la mano como si apartara una mosca.', 'He waves his hand as if shooing a fly.'],
    reposo: [[-.62, 1.55], [.62, 1.55]],
    gestos: {
      sientate: ['asiento', [t => 118 + 20 * t, 2, .12, .5], ['Quiere que te sientes con él', 'Da palmadas a su lado.', 'Siéntate. No hace falta que habléis.'], ['He wants you to sit with him', 'He pats the seat beside him.', 'Sit down. There is no need to talk.'], ['Quiere salir', 'Se le ha caído algo', 'Quiere que te vayas'], ['He wants to go out', 'He has dropped something', 'He wants you to leave']],
      repite: ['orejaOye', [t => 130 + 60 * t, 1, .1, .2], ['No te ha oído bien', 'Se pone la mano detrás de la oreja y se inclina.', 'Repítelo más despacio, no más alto.'], ['He did not quite hear you', 'He cups his hand behind his ear and leans in.', 'Say it again more slowly, not louder.'], ['Le duele el oído', 'Quiere poner música', 'Oye un ruido raro'], ['His ear hurts', 'He wants to play music', 'He hears a strange noise']],
      paseo: ['vuelta', [t => 140 + 25 * sin(t * 12), 1, .06, .4], ['Quiere dar un paseo', 'Dibuja una vuelta en el aire, como la de su antiguo reparto.', 'Coge su gorra. Diez minutos ya le alegran el día.'], ['He wants to go for a walk', 'He draws a loop in the air, like his old postal round.', 'Get his cap. Ten minutes will make his day.'], ['Se marea', 'Está removiendo el café', 'Quiere que des la vuelta'], ['He feels dizzy', 'He is stirring his coffee', 'He wants you to turn around']],
      gracias: ['pecho', [t => 112 - 8 * t, 1, .05, .9], ['Te da las gracias', 'Pone la mano en el pecho y baja la cabeza.', 'Haz lo mismo. Es vuestro saludo.'], ['He is thanking you', 'He puts his hand on his chest and bows his head.', 'Do the same. It is your secret handshake.'], ['Le duele el pecho', 'Está cansado', 'Dice que es suyo'], ['His chest hurts', 'He is tired', 'He says it is his']],
      espera: ['menton', null, ['Está buscando la respuesta', 'Se toca la barbilla y mira hacia arriba.', 'Espera. No termines la frase por él.'], ['He is looking for the answer', 'He touches his chin and looks up.', 'Wait. Do not finish the sentence for him.'], ['No te escucha', 'Quiere afeitarse', 'No le gusta lo que dices'], ['He is not listening', 'He wants a shave', 'He does not like what you are saying']],
    },
  },
  noa: {
    es: ['Noa', '15 años', 'Baila mejor que nadie de su clase. Lleva los cascos siempre al cuello, por si acaso.'], en: ['Noa', '15 years old', 'She dances better than anyone in her class. Her headphones are always round her neck, just in case.'],
    si: ['Choca los puños.', 'She bumps her fists.'], no: ['Se pone la capucha.', 'She puts her hood up.'],
    reposo: [[-.62, 1.6], [.62, 1.6]],
    gestos: {
      musica: ['cascos', [t => 260 + 50 * sin(t * 18), 4, .03, .8], ['Quiere música', 'Se lleva las dos manos a las orejas y se mueve.', 'Ponle su lista. Si baila, has acertado.'], ['She wants music', 'She puts both hands on her ears and sways.', 'Put her playlist on. If she dances, you got it right.'], ['Hay demasiado ruido', 'Le duelen los oídos', 'No quiere escucharte'], ['It is too loud', 'Her ears hurt', 'She does not want to listen to you']],
      ruido: ['aletea', [t => 520 - 60 * t, 1, .15, .15], ['Hay demasiado ruido', 'Agita las manos a los lados y aprieta los ojos.', 'Baja el volumen o id a un sitio tranquilo.'], ['It is too loud', 'She flaps her hands at her sides and squeezes her eyes shut.', 'Turn it down or go somewhere quiet.'], ['Está contenta', 'Está saludando', 'Tiene calor'], ['She is happy', 'She is waving hello', 'She is hot']],
      otra: ['punos', [t => 240 + 80 * t, 2, .05, .25], ['¡Otra vez!', 'Choca los puños delante del pecho.', 'Repítelo. Y prepárate para la tercera.'], ['Again!', 'She bumps her fists in front of her chest.', 'Do it again. And get ready for the third time.'], ['Está enfadada', 'Tiene frío', 'Está aplaudiendo'], ['She is angry', 'She is cold', 'She is clapping']],
      espacio: ['aparta', [t => 220 - 50 * t, 1, .2, .6], ['Necesita espacio', 'Abre los brazos desde el pecho hacia fuera.', 'Da dos pasos atrás. Volverá ella sola.'], ['She needs space', 'She pushes her arms out from her chest.', 'Take two steps back. She will come back on her own.'], ['Quiere un abrazo', 'Dice que no lo sabe', 'Es así de grande'], ['She wants a hug', 'She says she does not know', 'It is this big']],
      ven: ['llama', [t => 300 + 120 * abs(sin(t * 9)), 2, .04, .15], ['Quiere que vengas', 'Mueve el brazo en alto de un lado a otro.', 'Ve con ella: quiere enseñarte algo.'], ['She wants you to come', 'She swings her arm from side to side up high.', 'Go to her: she wants to show you something.'], ['Te dice adiós', 'Quiere que pares', 'Está espantando una mosca'], ['She is waving goodbye', 'She wants you to stop', 'She is shooing a fly']],
    },
  },
};
export const QUIENES = Object.keys(PERSONAJES);
export function entrada(quien, g, l = 'es') { const [mov, voz, es, en, fes, fen] = PERSONAJES[quien].gestos[g], v = l === 'en' ? en : es; return { quien, g, mov, suena: !!voz, que: v[0], hace: v[1], haz: v[2], falsas: l === 'en' ? fen : fes }; }

// Los puntos del cuerpo de un personaje haciendo un gesto, en el mismo formato que da el modelo que mira a personas.
export function posa(quien, g, semilla = 1, fps = FPS) {
  const { reposo: [RD, RI], gestos } = PERSONAJES[quien], mueve = M[gestos[g][0]], r = dado(semilla);
  const dur = 2.4 + 1.1 * r(), amp = .92 + .16 * r(), ca = .0975, cx = .5, cy = .42, dx = .08 * (r() - .5), dy = .08 * (r() - .5), pot = .85 + .3 * r(), n = Math.round(dur * fps), f = [];
  for (let k = 0; k < n; k++) {
    const t = (k / (n - 1)) ** pot, q = mueve(t, RD, RI), P = (x, y) => [cx + ca * 2 * x, cy + ca * 2 * y, 1];
    const w = (v, R) => v ? [R[0] + (v[0] - R[0]) * amp + dx, R[1] + (v[1] - R[1]) * amp + dy] : [R[0], R[1] + .012 * sin(t * 6)], md = w(q.d, RD), mi = w(q.i, RI), [hx, hy, inc] = q.cab || [0, 0, 0];
    const cab = (x, y) => P(hx * amp + x * cos(inc) - y * sin(inc), -.75 + hy + x * sin(inc) + y * cos(inc)), c = Array.from({ length: 33 }, () => P(0, 0));
    c[0] = cab(0, 0); c[7] = cab(.33, -.05); c[8] = cab(-.33, -.05); c[11] = P(.5, 0); c[12] = P(-.5, 0);
    const codo = (h, m) => [h * .5 + (m[0] - h * .5) * .5 + h * .16, .5 * m[1] + .22];
    c[13] = P(...codo(1, mi)); c[14] = P(...codo(-1, md)); c[15] = P(...mi); c[16] = P(...md);
    const mano = (m, h) => m[1] > 1.35 ? null : Array.from({ length: 21 }, (_, j) => { const d = j ? (j - 1) >> 2 : 0, l = j ? ((j - 1) & 3) + 1 : 0, a = -PI / 2 + h * (d - 2) * .28; return P(m[0] + l * .07 * cos(a), m[1] + l * .07 * sin(a)); });
    f.push({ c, i: mano(mi, 1), d: mano(md, -1), f: CARA.map(k => max(0, (q.cara?.[k] || 0) * amp)) });
  }
  return f;
}
export const rasgosDe = (quien, g, semilla = 1) => rasgos(posa(quien, g, semilla));

export function vozDe(quien, g, HZ, semilla = 1) {
  const v = PERSONAJES[quien].gestos[g][1]; if (!v) return null;
  const r = dado(semilla + 77), [tono, golpes, aire, cierre] = v, k = .95 + .1 * r(), n = Math.round((1 + .4 * r()) * HZ), x = new Float32Array(n + HZ * .6 | 0); let fase = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, u = t * golpes % 1, e = min(1, u * 9, (1 - u) * 5) ** 1.2; fase += 2 * PI * tono(t) * k / HZ;
    let s = 0; for (let h = 1; h < 14; h++) s += sin(h * fase) / h ** 1.1; s += aire * 9 * (r() - .5); lp += (s - lp) * (1 - cierre * .93); x[i + Math.round(HZ * .3)] = .22 * e * lp;
  }
  return x;
}
