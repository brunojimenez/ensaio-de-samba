# Los instrumentos, uno por uno

De dónde sale cada sonido, qué se le retocó, cómo toca y con quién. Estado al 2026-12-23.

Para no repetir:

- La lista completa de archivos, enlaces y licencias está en [`muestras/CREDITOS.md`](../muestras/CREDITOS.md).
- La fuente de cada toque y cada virada está en [`TOQUES.md`](../TOQUES.md).
- Las reglas de la banda (quién llama, quién descansa) están en [`MUSICA.md`](MUSICA.md).

## Cómo se hace un sonido

1. **Se corta** cada golpe de una grabación. Quedan en `muestras/`, en mono, 16 bits y 44100 Hz. Hoy son 325 archivos.
2. **Se nivela.** Cada grabación tiene un volumen propio (`NIV`, en `src/datos/instrumentos.ts`) para que ninguna salte.
3. **Se alternan las tomas.** Si hay varias grabaciones del mismo golpe, la app no repite la última.
4. **Se humaniza.** Cada golpe se mueve unos 1,4 ms y varía cerca de 1,1 dB. Las medidas salen de BRID; el tiempo se dejó más firme que en los músicos medidos, de oído.
5. **Se ubica.** Cada instrumento tiene su volumen y su lugar entre izquierda y derecha.
6. **Se mezcla.** Hay tres mezclas (Natural, Con golpe, Original) y tres salidas (Audífonos, PC, Teléfono).

**Golpe derivado:** cuando falta una grabación, se usa otra del mismo tambor, más aguda o más grave. Abajo se dice dónde.

**BRID** es la colección de solos de percusión de la UFRJ (CC BY 4.0). Es la fuente que más se usa.

## Resumen

«Lado» va de −1 (izquierda) a 1 (derecha). «Archivos» cuenta golpes y tomas. «Viradas» son las que puede sortear.

| Instrumento | Volumen | Lado | Archivos | Toques | Viradas |
|---|---|---|---|---|---|
| Surdo | 80 | 0 | 17 | 6 | 11 |
| Surdo de segunda | 74 | −0,25 | usa los del surdo | 2 | no hace |
| Surdo de terceira | 72 | 0,25 | usa los del surdo | 4 | 4 |
| Tantan | 86 | 0 | 27 | 9 | 18 |
| Repique de mão | 79 | −0,35 | 19 | 5 | 32 |
| Repique de escola | 72 | 0,4 | 8 | 3 | 15 |
| Pandeiro 1 y 2 | 66 y 56 | 0,3 y −0,25 | 37 | 18 | 22 |
| Tamborim | 74 | 0,45 | 9 | 4 | 12 |
| Ganzá | 44 | 0,5 | 12 | 2 | no hace |
| Reco-reco | 39 | −0,5 | 16 | 5 | 5 |
| Caixa | 61 | 0,15 | 12 | 5 | 6 |
| Agogô | 39 | −0,6 | 12 | 6 | 14 |
| Asalato | 74 | −0,45 | 2 | 5 | 6 |
| Cuíca | 31 | 0,6 | 6 | 3 | 7 |
| Palmas | 50 | 0,2 | 9 | 5 | no hace |
| Cavaquinho | 94 | 0,25 | 119 | 11 | frases calculadas |
| Banjo | 66 | −0,4 | 5 | 8 | frases calculadas |
| Violão | 72 | −0,2 | 7 | 6 | baixarias calculadas |
| Contrabajo | 60 | 0 | 5 | 8 | no hace |
| Platillos | 58 | −0,3 | 4 | 3 | no hace |
| Carrilhão | 56 | 0,35 | 5 | 2 | no hace |
| Apito | 68 | −0,1 | 9 | 2 | no hace |
| Aro de caixa | 50 | 0,2 | 2 | 3 | no hace |
| Triángulo | 54 | 0,5 | 4 | 4 | no hace |
| Cabasa | 46 | 0,5 | 4 | 3 | no hace |
| Conga | 56 | −0,35 | 6 | 3 | no hace |
| Vibráfono | 50 | 0,4 | 4 | 3 | no hace |
| Olas | 50 | 0 | 2 | 2 | no hace |
| Semillas | 54 | −0,4 | 8 | 3 | no hace |

## Quién toca en cada ritmo

El nombre es el toque con que parte.

| Instrumento | Pagode | Partido alto | Roda de samba | Baiano | Samba-enredo | Batucada | Samba lento | Bossa nova |
|---|---|---|---|---|---|---|---|---|
| Surdo | Marcación | Partido alto | Con mano | Samba de roda | Primera y segunda | Solo el dos | Marcación | |
| Surdo de segunda | | | | | | Respuesta | | |
| Surdo de terceira | | | | | | Salgueiro | | |
| Tantan | Pum pa doble | Pum pa doble | Pum pa doble con swing | Timbal del samba de roda | | | Pum pa | |
| Repique de mão | Roda de samba | Roda de samba | Roda de samba | | | | Roda de samba | |
| Repique de escola | | | | | Samba-enredo | Samba-enredo | | |
| Pandeiro 1 | Roda de samba | Bira Presidente | Roda de samba | Samba de roda de Paulinho | | | Samba corrido | Bossa nova, suave |
| Pandeiro 2 | | Samba corrido | | Samba de roda, galope | | | | |
| Tamborim | Teleco-teco | | Teleco-teco con dedo | | Carreteiro | Carreteiro (5 músicos) | | |
| Ganzá | Samba | | Samba | | Samba | Samba | Parejo | |
| Reco-reco | | Con la clave | Samba | | | | | |
| Caixa | | | | | Samba-enredo | Império Serrano (5 músicos) | | |
| Agogô | | | Roda de samba | Samba de roda | 4 campanas | 4 campanas | | |
| Asalato | | | Samba corrido | | | | | |
| Cuíca | a veces | a veces | Roda de samba | | Roda de samba | a veces | | |
| Palmas | | 3-3-2 | 3-3-2 | 3-3-2 | | | | |
| Cavaquinho | Samba 1 con frases | Partido alto 1 | Samba 2 | Samba 2 | Samba-enredo | | Base y respuesta | |
| Banjo | | Partido alto | | | | | | |
| Violão | Samba con baixarias | Partido alto | Samba | Samba | | | Samba con baixarias | Bossa nova, al frente |
| Contrabajo | Samba tradicional | Partido alto sincopado | | | | | Samba | Bossa nova, suave |
| Platillos | a veces | a veces | | | a veces | a veces | a veces | sube antes de una parte |
| Carrilhão | a veces | | | | | | a veces | |
| Aro de caixa | | | | | | | | Clave de bossa nova |
| Triángulo | | | | | | | a veces, y lleva el refrão | a veces, y lleva el refrão |
| Cabasa | | | | | | | | Semicorcheas |
| Conga | | | | Con las palmas | | | | |
| Vibráfono | | | | | | | | a veces |
| Olas | | | | | | | | abre y cierra |
| Semillas | | | | | | | | suben antes de una parte |
| Apito | | | | | | solo avisa | | |

Las combinaciones Cuarteto, Regional y Percusión están en `MUSICA.md`, «Combinaciones».

## Los graves

### Surdo

- **Sonido:** tiene dos. Parte con «Grabado 2», de BRID, con 5 tomas. «Grabado» viene de Freesound y tiene una toma del abierto y una del apagado. El golpe de mano es de BRID en los dos.
- **Derivado:** el abierto de segunda es el mismo abierto, 4 semitonos más agudo.
- **Decisión:** el usuario comparó las dos grabaciones y eligió «Grabado 2».
- **Papel:** marca el segundo tiempo. Nunca descansa, salvo que el usuario lo permita.

### Surdo de segunda y de terceira

- **Sonido:** no hay grabación propia. Son las del surdo, 4 y 8 semitonos más agudas.
- **Con fuente:** el orden de alturas, los papeles y los cuatro toques de la terceira. **Propio:** los semitonos.
- **Solo parten** en la Batucada.

### Tantan

- **Sonido:** «Grabado» es de Freesound, con las tapas de BRID, porque el original no las traía. «Grabado 2» es completo de BRID.
- **Dos manos:** una toca el cuero y la otra, el cuerpo. Son dos toques separados que se suman.
- **Medido:** 3 cortes y 2 levadas de la mano en el cuerpo salen de videos de Aprendendo Percussão. Se midió el ritmo; el audio no se usa.
- **Papel:** marca junto al surdo y hace el «PUM» que devuelve a la banda.

### Contrabajo

- **Sonido:** 5 notas punteadas de VSCO 2 CE. La app usa la más cercana y la mueve.
- **Toques:** fundamental y quinta. El de Pagode y el de Partido alto se eligieron de oído entre varios.
- **Retoque:** bajó de 84 a 60, porque sonaba tan fuerte como el surdo y tapaba a las cuerdas.

## Los que llaman y conversan

### Repique de mão

- **Sonido:** BRID. Grave, medio y tapa son del **mismo tambor**; el aro es de otra pista. Antes se mezclaban tambores distintos y sonaba falso.
- **Derivados:** los dedos suaves y el rulo usan el abierto.
- **Viradas:** es quien más tiene, 32. Unas son medidas en BRID y otras propias, con la idea de Ubirany de tocar liviano. No son transcripciones suyas.
- **Papel:** es el primero que llama, y abre la partida «Con llamada».

### Repique de escola

- **Sonido:** un repinique tocado con la mano, de Freesound.
- **Toques:** siguen lo medido en el repique 2 de BRID.
- **Papel:** en la Batucada llama, pregunta y dirige. Sus dos entradas tienen partitura.

## Los que llenan

### Pandeiro 1 y 2

- **Sonido:** dos opciones. «Grabado» es de Freesound. «Nylon» es el pandeiro 3 de BRID, de 11 pulgadas. El Pagode parte con Nylon.
- **Golpes:** grave suelto (136 Hz medido), grave abafado (232 Hz), tapa y platinela. La platinela acentuada es la misma, más fuerte.
- **Pandeiro 2:** usa las mismas grabaciones, 3 semitonos más agudas, al otro lado.
- **Medido:** 4 levadas salen de videos de Aprendendo Percussão. Su «1» se dedujo por comparación y falta que lo confirme un pandeirista.

### Tamborim

- **Sonido:** Freesound, fuerte y suave, con varias tomas.
- **En la Batucada** suenan 5 músicos: cada uno con su lugar, su atraso y su afinación. El número es propio.

### Ganzá

- **Sonido:** parte con «Grabado 2», de BRID, con 5 tomas. «Grabado» es de Freesound, con una sola.

### Reco-reco

- **Sonido:** «Resortes» (metal) y «Madera», los dos de BRID. Cada raspado corta al anterior, como la misma mano que va y vuelve.
- **Volumen:** bajó de 52 a 39 (unos 4 dB). En el Partido alto sonaba más que el pandeiro entre 2.500 y 8.000 Hz, y es un adorno.
- **Pendiente:** el raspado largo de madera tiene una sola toma.

### Caixa

- **Sonido:** parte con «Grabado 2», de BRID. «Grabado» es de Freesound.
- **En la Batucada** son 5 músicos, igual que los tamborins.

## Los que adornan

### Agogô

- **Sonido:** parte con «Grabado 2», de BRID. «Grabado» es de VCSL.
- **Derivado:** el de 4 campanas sale de dos grabaciones, movidas de altura. Esa afinación es propia.

### Asalato

- **Sonido:** el grano es una grabación. El choque es una **mezcla** de esa grabación con un golpe de madera de VCSL.
- **Aviso:** no encontramos fuentes de su uso en samba. Los toques son propios.

### Cuíca

- **Sonido:** aguda y grave, de Freesound. La media es la grave, 5 semitonos más arriba.
- **Papel:** aparece a veces y se luce por una o dos vueltas.

### Palmas

- **Sonido:** VCSL, 6 tomas de grupo y 3 de una persona.
- **Toque:** el 3-3-2 tiene fuente.

### Platillos y carrilhão

- **Sonido:** los platillos son de VSCO 2 CE. El carrilhão mezcla dos trozos de un barrido de Freesound con tres barridos de VCSL. El platillo que sube es de VCSL, y su punto más fuerte cae justo en el 1.
- **Papel:** entran al empezar una sección o al volver de un silencio. Esas reglas son propias.

### Apito

- **Sonido:** un silbato de bolita grabado, de VCSL. El anterior, **sintetizado** con `herramientas/apito.py`, sigue como opción.
- **Papel:** avisa el diálogo de la Batucada.

### Aro de caixa y triángulo

- **Sonido:** grabados, de VCSL (CC0), dos tomas por golpe. En el aro, el golpe suave es el mismo, más bajo.
- **Papel:** el aro marca la clave de la Bossa nova. El triángulo suena a veces, al empezar una sección, donde el platillo sería muy fuerte. Esas reglas son propias.

### Cabasa, conga, vibráfono y olas

- **Sonido:** VCSL (CC0). El vibráfono son 4 notas con baqueta blanda; las demás alturas salen de la más cercana. Las olas son un ocean drum, un tambor con bolitas.
- **Cabasa:** semicorcheas en la Bossa nova, en lugar del ganzá. Wikipedia la describe así.
- **Conga:** en el Baiano. Es pariente del atabaque, no lo mismo. Toques propios.
- **Vibráfono:** responde en los huecos del violão con notas del acorde. En la parte instrumental responde casi en cada vuelta. Reglas propias.
- **Olas:** abren y cierran la bossa, y casi no vuelven. Propio.
- **Semillas:** cientos de semillas que caen al azar, cada vez más, más fuertes y más agudas, hasta el 1; después se asientan de a poco, como la ola. Son ocho sonajeros: chacchas, kenari, bauh karet, ideh, kluwak, juju, uyot y togo. Se turnan, y salen más las chacchas y las kenari; también se puede elegir solo una de esas dos. Son **sintetizados** con `herramientas/semillas.py`: de un video se tomaron solo medidas (frecuencias y duración de cada golpe), no su audio.
- **Uno por vez:** en la bossa, semillas, platillo y ola se turnan para subir antes de una parte. Nunca suenan dos cerca. Idea del usuario.

## Las cuerdas

### Cavaquinho

Es el instrumento más trabajado: 119 archivos.

**De dónde sale**

- **Rasgueos:** Freesound (CC0). Son 8 acordes (Re, Mi♭, Sol, La7, Si7, Re7, Mi menor y La menor), cada uno fuerte, suave y ahogado.
- **Notas sueltas:** 15 alturas con 3 tomas, cortadas de videos de escalas de una amiga del autor. Se usan con su permiso, que es para esta página.

**Qué se retocó**

| Problema | Qué se hizo |
|---|---|
| El acorde se cortaba a los 0,13 a 0,27 s | Se calcula cómo sigue sonando, con las frecuencias de la misma toma. Es «Acorde largo». |
| Chirridos en los agudos | Se bajaron los picos, salieron dos tomas de Re, y la cola solo usa lo que está bajo 2400 Hz. |
| Resonancia en Mi menor | Se bajó 9 dB en 2664 Hz. |
| Mi♭ desafinado | Se afinó su cuerda de Si♭, que estaba 35 centésimas baja. |
| El punteo sonaba a órgano | Notas reales en vez del instrumento anterior, y cada nota se cruza 30 ms con la que sigue. |
| La misma subida aguda en cada vuelta | El rasgueo cambia de posición. |
| Golpe ahogado muy débil | Subió y dura 85 ms, según lo medido en una clase de Dudu Nobre. De ese video no se usa el sonido. |
| Sonaba muy atrás | Volumen de 81 a 94, y un poco de sala. |

**Qué se probó y se descartó:** agregar brillo artificial. Sonaba a resortes de redoblante.

**En Canciones** son dos: uno lleva la melodía y otro rasguea. Ver `MUSICA.md`, «Cuerdas en Canciones».

### Violão

**De dónde sale:** 7 notas sueltas de cuerdas de nylon, de Freesound (CC0): Fa, La, Do, Mi, Sol, Si y Re. Hay **una sola toma** de cada una.

**Cómo toca:** cada acorde se **arma** con esas notas. El pulgar hace el bajo y tres dedos, el resto del acorde.

**Qué se retocó**

- Fa, Do y Mi se apagan hasta los 2,2 s; la grabación se cortaba antes.
- Las cuerdas entran una tras otra, con distinta fuerza y una desafinación mínima.
- Un golpe suave es también más oscuro, y los débiles se cortan antes.
- Los acordes se conectan, ceden el paso al cavaquinho y suman novenas. Ver `MUSICA.md`, «Cómo se reparten la armonía».
- El volumen bajó de 80 a 72.

**Lo que falta:** es la cuerda más artificial. Harían falta acordes grabados: mayor, menor y séptima, en unas cuatro posiciones, con varias tomas fuertes y suaves.

### Banjo

- **Sonido:** 5 notas de dos banjos **de 5 cuerdas**, de Freesound. No es un banjo de samba.
- **Cómo toca:** arma acordes de 4 cuerdas y elige la posición menos estirada. Los toques se adaptaron de los del cavaquinho.
- **Decisión:** salió del Pagode, porque doblaba al cavaquinho.

## Lo más débil hoy

1. **Violão:** sin acordes grabados y con una toma por nota.
2. **Banjo:** no es el instrumento correcto.
3. **Palmas, asalato, platillos y carrilhão:** una toma por golpe.
4. **Surdos de segunda y terceira:** son el mismo surdo con otra altura.
5. **Apito:** sintetizado.
