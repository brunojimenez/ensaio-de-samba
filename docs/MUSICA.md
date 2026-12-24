# Cómo toca la banda

Este documento explica los conceptos musicales de Ensaio de samba y las reglas que sigue la banda. Está escrito para músicos: no hace falta leer código.

- De dónde sale cada toque: [TOQUES.md](../TOQUES.md).
- Cómo está hecho el programa: [ARQUITECTURA.md](ARQUITECTURA.md).

Primera versión: 2026-12-22.

## Cómo leerlo

Cada regla dice de dónde viene:

- **Fuente**: hay un texto o una grabación que la respalda. El detalle está en TOQUES.md.
- **Oído**: el autor de la app la propuso o la eligió escuchando.
- **Propia**: la decidimos para la app. No la presentamos como tradición.

**Regla de mantención:** si un cambio modifica una regla musical, este documento cambia en el mismo commit.

## 1. El tiempo

| Concepto | Qué es |
|---|---|
| **Cuadro** | Una semicorchea. Es lo más chico que muestra la fila de un instrumento. |
| **Tiempo** | 4 cuadros. Se cuenta «1 e y a». |
| **Compás** | 2 tiempos (2/4), o sea 8 cuadros. |
| **Vuelta** | 4 tiempos: 2 compases, 16 cuadros. Es lo que dura un toque completo. |
| **Ronda** | 2 vueltas: 8 tiempos, 4 compases. |

Los 16 cuadros de una vuelta se cuentan así:

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **1** | e | y | a | **2** | e | y | a | **3** | e | y | a | **4** | e | y | a |

**Por qué la vuelta tiene dos compases:** la levada del samba se completa en dos. *Fuente.*

**Swing:** las cuatro semicorcheas no duran lo mismo. La tercera y la cuarta se adelantan. Al 100 %, ese adelanto es el que medimos en un samba-enredo. Cada ritmo trae el suyo. *Fuente.*

## 2. Los papeles

Un mismo instrumento puede tener más de un papel.

| Papel | Qué hace | Quiénes |
|---|---|---|
| **Marca** | Da el pulso grave. | Surdo, tantan; en la Batucada, los tres surdos |
| **Llena** | Mantiene el movimiento continuo. | Pandeiros, ganzá, repiques, caixa, reco-reco, tamborim |
| **Llama** | Avisa que la banda vuelve o que va a cerrar. | Repiques primero; ver «Llamada» |
| **Acompaña** | Lleva los acordes y las frases. | Cavaquinho, banjo, violão, contrabajo |
| **Adorna** | Da color y puede faltar. | Palmas, segundo pandeiro, tamborim, agogô, caixa, cuíca, reco-reco, asalato |
| **Brilla** | Suena solo a veces. | Platillos, carrilhão |

El reparto es *propio*. Que el repique de mão haga las entradas de la roda tiene *fuente*.

## 3. Lo que pasa mientras suena

### Levada

**Qué es:** el toque base de un instrumento, el que repite.

**Qué hace la app:** cada ritmo trae una levada para cada instrumento. Las cuerdas varían la suya. La percusión la mantiene hasta que le toca una virada. *Fuente* para la mayoría de los toques; *propia* para la variación.

### Virada

**Qué es:** un instrumento sale de su levada por una vuelta y la banda sigue.

**Qué hace la app:**

- La virada cae en la última vuelta de una frase.
- En En vivo, la frase dura 8 compases.
- En Avanzado se elige: Pocas (cada 16 compases), Normal (cada 8), Muchas (cada 4) o En 4 tiempos.
- La hace un solo instrumento, elegido al azar. El repique, el pandeiro y el tantan salen más seguido.
- No la hace dos veces seguidas el mismo, si hay otro que pueda.

**Cuándo no se aplica:** en Simple no hay viradas.

**Origen:** las viradas de percusión tienen *fuente* en su mayoría. La frase de 8 compases también. Quién la hace y cuándo es *propio*.

### Respuesta

**Qué es:** después de una virada, otro instrumento contesta en la vuelta siguiente.

**Qué hace la app:** ocurre a veces: 25 % con Pocas, 40 % con Normal y 55 % con Muchas. La cadena llega a tres vueltas como máximo. *Propia*.

### Silencio

**Qué es:** la banda corta y calla una vuelta. También es una parte de una canción. En la roda se le dice además quebre, breque o parada; la app usa solo **silencio**, en todos los idiomas.

**Qué hace la app:**

1. En el 1, cada instrumento da el golpe de su toque y calla. Si su toque no tiene golpe en el 1, calla desde el comienzo.
2. A veces el corte tiene tres golpes juntos: en los cuadros 1, 4 y 7; en 1, 7 y 9; o en 1, 11 y 13.
3. Un instrumento llama.
4. Llega el PUM.
5. Todos entran en el 1 de la vuelta siguiente.

**Cuándo ocurre:**

- En vivo: una vez en cada recorrido, en la parte Silencio. El recorrido completo dura 66 compases.
- Música: donde el usuario ponga un silencio.
- Avanzado: al final de cada 16 compases, 6 de cada 10 veces, si «Silencios» está prendido. Con viradas «En 4 tiempos», también donde el usuario ponga un silencio.

**Silencio «Total»** (Avanzado): la llamada es corta y llega recién al final de la vuelta.

**Origen:** el diálogo entre un solista y el grupo tiene *fuente*. Los cortes y las probabilidades son *propios*.

### Llamada

**Qué es:** la frase de un solo instrumento que trae a la banda de vuelta.

**Quién llama:** se sortea entre los que están prendidos. Un número mayor sale más seguido.

| Instrumento | Peso |
|---|---|
| Repique de mão, repique de escola | 7 cada uno |
| Pandeiro 1, tantan | 3 cada uno |
| Tamborim | 2 |
| Caixa, pandeiro 2 | 1 cada uno |

Las cuerdas llaman solo si no hay ninguno de estos. Si el elegido estaba descansando, entra para llamar.

**Qué toca:**

- El repique y el tantan usan más de la mitad de las veces una llamada medida de un músico. *Fuente.*
- El pandeiro usa llamadas propias. Una de cada tres veces toca «tacutu tacutu tum» en tresillo. *Propia*, elegida de *oído*.
- Los demás juntan mitades de viradas, o usan la llamada escrita del repique o del tamborim.
- No se repite la llamada anterior, si hay otra.

**Remate:** las llamadas medidas y las de tresillo terminan con un golpe fuerte del que llamó, en el 1 y junto con la banda.

### El PUM

**Qué es:** el golpe grave que empuja a la banda hacia el 1.

**Qué hace la app:** al final de un silencio, el surdo y el tantan dan juntos un golpe abierto en el cuadro 15, la «y» del 4. No importa quién llame.

**Cuándo cambia:**

- Si falta uno de los dos o está descansando, lo da el otro.
- Si no hay surdo ni tantan, lo da otro grave, uno solo. El orden es: contrabajo, bajo del violão, grave del pandeiro. Se salta al que está llamando, para no cortarle la frase.
- Si solo queda el pandeiro que llama, lo da él mismo dentro de su llamada. Si llama en tresillo, toca su frase entera.
- Si no hay ningún grave, no hay PUM.
- Si el tantan llama con una frase medida, toca su frase y no agrega el PUM. El surdo lo da igual.

**En el 1 no hay refuerzo:** el surdo y el tantan tocan lo que dice su levada. En la Marcación del surdo, ese golpe es apagado.

**Origen:** la entrada del surdo y el tantan en la última corchea tiene *fuente* (la partitura de Guimarães). Que otro grave los reemplace lo pidió el autor de la app; el orden es *propio*.

### Partida

**Qué es:** cómo empieza la banda al apretar Tocar.

| Opción | Qué suena |
|---|---|
| Directo | La banda entra de inmediato. |
| 1 2 3 4 | Cuatro clics. |
| Con llamada | Alterna dos partidas. |

Las dos partidas de «Con llamada»:

1. El repique abre solo, «tracataca ta tracata», y el tantan responde con el PUM en el cuadro 15 y marca el 1.
2. Cuatro clics, con el mismo PUM y la misma marca en el 1.

Sin repique, y al entrenar, se usa siempre la segunda. Sin tantan, responde el surdo. La frase es de *oído*; el reparto en los cuadros es *propio*.

**En la Batucada** la partida es otra: llama el repique de escola solo. Ver «La Batucada».

**Diferencia con la vuelta de un silencio:** la partida refuerza el 1. El silencio no.

### Cierre

**Qué es:** la banda termina junta, no se apaga de golpe.

**Qué hace la app:**

1. Una vuelta antes, un instrumento avisa siempre con la misma llamada. Avisa el primero que esté prendido, en este orden: repique de mão, repique de escola, pandeiro 1, tamborim, pandeiro 2.
2. En el último compás, todos marcan la misma figura.
3. Todos caen en el 1. Si hay platillos, suenan ahí.

| Figura | Cuadros del último compás |
|---|---|
| pa pa pa ¡pum! | 1, 4, 7 |
| pa pa… ¡pum! | 1, 4 |
| pa tacatá ¡pum! | 1, 5, 6, 7 |
| pa papá papá ¡pum! | 1, 3, 4, 6, 7 |
| tacatá pa ¡pum! | 1, 2, 3, 7 |

El surdo y el contrabajo simplifican los golpes seguidos. La cuíca calla en la figura. Nunca se repite la figura anterior.

**Dónde:** en Música, si la canción no se repite o tiene Final, y en Banda al apretar «Cerrar». Las Canciones con partitura traen su propio final.

**Origen:** la llamada tiene *fuente*. La primera figura es de *oído*. Las demás son *propias*.

### Entradas y salidas

**Qué es:** algunos instrumentos descansan para que la banda no suene siempre igual.

**Qué hace la app en Avanzado:** cada 8 compases alguien descansa o vuelve.

- «Con base fija»: el surdo y el tantan no salen nunca.
- «Libres»: puede salir cualquiera.
- Siempre quedan al menos dos.
- Con cuatro instrumentos o menos, no descansa nadie.

**En En vivo y Música manda la parte**, no esta regla. Por eso un grupo chico sí puede perder instrumentos en la batucada. Ver la sección 4.

**Origen:** *propia*.

### Partes de una canción

| Parte | Qué hace la banda |
|---|---|
| Intro | Entran de a poco, desde dos instrumentos. |
| Estrofa | Más suave. Descansan los adornos, y quedan al menos tres instrumentos. |
| Refrão | Todos, fuerte. |
| Instrumental | Las cuerdas suben, la percusión baja y la cuíca se luce. |
| Batucada | Solo percusión. |
| Silencio | La banda calla y alguien llama. |
| Final | Todos cierran juntos. |

El surdo y el tantan cambian menos de volumen que el resto. En la estrofa el pandeiro lleva semicorcheas corridas, y en el refrão, el partido alto. Ese cambio de pandeiro tiene *fuente*. Lo demás es *propio*.

**Qué partes trae cada ritmo en Música.** El número son compases.

| Ritmos | Partes | La idea |
|---|---|---|
| Pagode, Roda de samba, Samba lento, Bossa nova | Intro 8, Estrofa 16, Refrão 16, Instrumental 8, Estrofa 16, Refrão 16, Final 4 | Forma de canción: partes largas y un instrumental al medio. |
| Partido alto, Baiano | Intro 4, Refrão 8, Estrofa 8, Refrão 8, Estrofa 8, Silencio 2, Refrão 8, Final 4 | El refrão parte y vuelve seguido, con estrofas cortas para improvisar versos. |
| Samba-enredo, Batucada | Batucada 8, Estrofa 16, Refrão 16, Estrofa 16, Silencio 2, Refrão 16, Final 4 | Abre la percusión sola, y un silencio prepara el último refrão. |

Las tres formas son *propias*. Que cada ritmo traiga la suya lo acordamos con el autor de la app. Si el usuario cambia las partes, el ritmo ya no las toca.

### Brillo

**Qué hace la app:**

- El platillo marca el comienzo de una sección. Al volver de un silencio, suena casi siempre, si no sonó hace poco.
- El carrilhão se adelanta media vuelta a la sección que viene, o la abre.
- Después de sonar, cada uno descansa varias vueltas.
- La cuíca se luce una o dos vueltas de vez en cuando.

**Origen:** *propio*. Las frases de la cuíca tienen *fuente*.

## 4. Ritmos y combinaciones

### Ritmos

| Ritmo | BPM | Swing | Surdo | Tantan | Pandeiro |
|---|---|---|---|---|---|
| Pagode | 90 | 35 % | Marcación | Pum pa doble | Roda de samba |
| Partido alto | 90 | 55 % | Partido alto | Pum pa doble | Bira Presidente |
| Roda de samba | 96 | 40 % | Con mano | Pum pa doble con swing | Roda de samba |
| Baiano (samba de roda de Bahía) | 100 | 45 % | Samba de roda | Timbal del samba de roda | Samba de roda de Paulinho |
| Samba-enredo | 120 | 95 % | Primera y segunda | no trae | no trae |
| Batucada | 120 | 95 % | Tres surdos separados | no trae | no trae |
| Samba lento | 70 | 35 % | Marcación | Pum pa | Samba corrido |
| Bossa nova | 66 | 0 % | no trae | no trae | Bossa nova |

**Bossa nova:** el violão va al frente y lo acompañan contrabajo, pandeiro y cabasa, suaves. Una ola abre y cierra. Antes de algunas partes sube un solo adorno: semillas, platillo o, rara vez, una ola. El vibráfono responde, el aro de caixa marca la clave y el triángulo lleva una frase en el refrão. En En vivo no hay batucada ni silencio, porque cortan la calma: Estrofa 16, Refrão 8, Estrofa 8, Instrumental 8, Refrão 8. En Canciones, el violão lleva solo la armonía y el segundo cavaquinho calla. La batida tiene *fuente* (ver `TOQUES.md`); la mezcla y la forma son *propias*.

### La Batucada

**Qué es:** la bateria de una escola de samba, sin cuerdas. Lo que la distingue es la conversación: entre los surdos, y entre el repique de escola y todos los demás.

**Los tres surdos son un solo instrumento repartido:**

| Surdo | Altura | Qué hace |
|---|---|---|
| Primera | El más grave | Marca el segundo tiempo de cada compás. |
| Segunda | Al medio | Responde en el primer tiempo. |
| Terceira | El más agudo | Hace las síncopas entre los otros dos. Su primera nota cae junto con la primera. |

Por eso ninguno descansa: si falta uno, se corta la conversación. Los papeles y el orden de alturas tienen *fuente*. Que no descansen es *propio*.

**Los grupos:** suenan 5 caixas y 5 tamborins. Cada músico toca apenas atrasado y con su propia afinación. Ese desorden pequeño es lo que hace que suene a grupo y no a un golpe más fuerte. *Propio.*

**La partida:** el repique de escola llama solo una vuelta entera y sigue solo un tiempo más. La bateria cae en el 2, no en el 1. Se alternan dos llamadas con el mismo ritmo, una limpia y otra con adornos. *Fuente.*

**El diálogo,** al final de cada parte Batucada:

1. El apito avisa.
2. El repique de escola pregunta solo, una vuelta entera.
3. Todos responden un compás y en el siguiente se luce uno solo. Pasan por turno la caixa, el tamborim, el agogô, la cuíca y la terceira. Se repite tres, cuatro o cinco veces: todos con la misma figura y cada vez más fuerte, y al final con otra. En una parte de menos de 16 compases responden una sola vez.
4. El repique llama, la terceira da dos golpes en el último tiempo, los otros surdos caen con ella en el segundo (el PUM) y entra la bateria completa. Después de un silencio, los surdos traen a todos de vuelta igual. *Propio.*

Tocando libre, el diálogo vuelve cada 32 compases. En Simple no hay.

**Origen del diálogo:** la pregunta y respuesta entre un solista y el grupo tiene *fuente*, y la pregunta es una virada medida de un músico. Las respuestas, el aviso del apito y cuándo ocurre son *propios*.

**Tres maneras que se turnan,** una por sección, para que la base no suene siempre igual:

| Manera | Qué pasa |
|---|---|
| Conversación | El repique de escola cambia de toque. Cada 8 compases pregunta uno, y caixas y tamborins le responden. La terceira también cambia. |
| Olas | Tamborins, agogô y caixas entran y salen. La fuerza baja y vuelve a subir. |
| Aire | El tamborim y la caixa usan toques con huecos. |

Los tres surdos siguen en todas. Si el usuario elige otro toque para un instrumento, ese toque se respeta. En Simple no hay. Los toques salen de la lista de cada instrumento; las figuras del repique, las respuestas y el orden son *propios*.

**Lo que se decidió de oído:**

- Las tres maneras se turnan. Antes la base era una sola y sonaba chata.
- El tempo es 120.
- La pregunta dura una vuelta entera. Con un solo compás se sentía corta: «se queda corto el repique y ya entran todos».
- Se sacó una llamada de partida en seisillos, porque no convenció.
- Se quedaron los silencios con golpes de todos juntos: es lo que mejor funciona.

**En En vivo** sigue el orden de un desfile: Batucada 24, Refrão 16, Batucada 24, Silencio 2, Refrão 8. No hay estrofa, porque ahí descansarían las caixas y los tamborins. *Propio.*

### Combinaciones

| Combinación | Quiénes tocan | Qué cambia |
|---|---|---|
| **Banda completa** | Los que trae el ritmo | Es la de fábrica. |
| **Cuarteto** | Pandeiro, tantan, repique de mão, cavaquinho | El PUM lo da solo el tantan. En la batucada calla el cavaquinho. |
| **Regional** | Pandeiro, cavaquinho, violão | Siempre llama el pandeiro. El PUM lo da el bajo del violão. En la batucada queda el pandeiro solo. |
| **Percusión** | Los del ritmo, sin cuerdas ni contrabajo | No hay acordes. |

- Cualquier combinación se puede usar con cualquier ritmo, aunque no sea la habitual. La excepción es la Batucada: no trae cuerdas, así que no las usa. «Banda completa» devuelve los instrumentos propios del ritmo.
- La combinación se mantiene al cambiar de ritmo.
- Si el ritmo no trae el pandeiro o el tantan, entran con un toque de roda: «Roda de samba» y «Pum pa doble».

**Origen:** el cuarteto lo propuso el autor de la app. Las otras tres combinaciones y los toques de los invitados son *propios*.

## 5. Qué cambia en cada modo

| Modo | Estructura | Viradas | Silencios | Descansos |
|---|---|---|---|---|
| **Simple** | Un loop de 4 vueltas, siempre igual | No | No | No |
| **En vivo** | Estrofa, refrão, estrofa, refrão, instrumental, refrão, batucada, silencio, refrão; y vuelve | Cada 8 compases, con respuestas | En la parte Silencio | Según la parte |
| **Avanzado** | Libre | El usuario elige | El usuario elige | El usuario elige |
| **Música** | Las partes que arma el usuario | El usuario elige | En la parte Silencio | Según la parte |
| **Canciones** | La partitura | El usuario elige | Si una parte es Silencio | Según la parte, pero la melodía y el violão no descansan |
| **Entrenar** | Turnos: Escucha, Te toca, Juntos | Solo las que se practican | No | No |

**Simple en Música y Canciones:** viradas normales (cada 8 compases) y sin cambio de tono. En Música usa los acordes que van cambiando. En Canciones, la canción suena una vez. El tono es siempre el del usuario.

**Quién acompaña una canción:** la banda del ritmo elegido. Si era la Batucada, acompaña la de Roda de samba, porque una melodía necesita cuerdas. *Propio.*

**Cuerdas en Canciones:** *propio, elegido de oído.*

- **Melodía:** un cavaquinho. Pesan más las notas largas y las que suben; las cortas de paso van livianas. Las largas siguen sonando hasta la nota que viene.
- **Acordes:** un segundo cavaquinho los rasguea, más suave y al otro lado. Usa el toque elegido si es de puros rasgueos; si no, Samba 1. Toca más fuerte en el refrão y el instrumental. Los dos comparten volumen y silencio.
- **Violão:** baja un poco para dejar lugar al segundo cavaquinho.

**Violão en todos los modos:** las cuerdas entran una tras otra, cada una con otra fuerza. Un golpe suave es también más oscuro, y los golpes débiles se cortan antes. *Propio, elegido de oído.*

**Cómo se reparten la armonía:** *propio, elegido de oído.*

- **Acordes conectados:** el violão pasa al acorde siguiente moviendo lo menos posible cada dedo, y se queda bajo el cavaquinho.
- **Ceder el paso:** donde el cavaquinho rasguea fuerte fuera del tiempo, el violão toca más corto y suave.
- **Novenas:** reemplazan a la quinta del acorde, solo si son del tono y no quedan a un semitono de la melodía.
- **Bajos que caminan:** en Canciones, si la melodía descansa en el último tiempo y el acorde va a cambiar, el violão llega con tres notas de la escala.

En vivo y Música son *propias*: resumen cómo se mueve una canción, no copian una en particular.

**Por qué se llama En vivo:** los instrumentos entran, salen y hacen viradas como en una banda que improvisa, y lo que suena no se repite igual. Hasta el 2026-12-23 se llamaba Levada louca.

## 6. Dudas abiertas

1. **El 1 después de un silencio.** ¿Le falta peso? La partida lo refuerza y el silencio no.
2. **Batucada con pocos instrumentos.** En Regional queda el pandeiro solo durante 8 compases. ¿Es un solo, o suena a error?
3. **«Con llamada» nombra dos cosas:** una partida y un tipo de silencio.
4. **El tamaño de la bateria.** 5 caixas y 5 tamborins es una elección nuestra: no encontramos una fuente con cifras.
5. **El pandeiro que llama solo.** TOQUES.md todavía dice que se quitó y que sin repique llama el tamborim. La app ya no hace eso. Hay que corregirlo.

## 7. Dónde vive cada regla

Para quien cambia el código:

| Regla | Lugar |
|---|---|
| Virada, respuesta, silencio, llamada, cierre, descansos, brillo | `src/motor/vuelta.ts` |
| Quién da el PUM | `src/motor/vuelta.ts`, `pum` |
| Cuándo cae el PUM, el remate y la partida | `src/audio/programador.ts` |
| Quién marca y quién llena, rondas | `src/motor/banda.ts` |
| Partes de una canción | `src/motor/cancion.ts` |
| Cuerdas de Canciones | `src/audio/acompana.ts` |
| Reparto de la armonía | `src/motor/voces.ts` |
| Partes que trae cada ritmo | `src/datos/ritmos.ts`, `MODELO` |
| Diálogo de la Batucada | `src/motor/vuelta.ts`, `dialogo` y `conversa` |
| Las tres maneras de la Batucada | `src/motor/bateria.ts` |
| Partida de la Batucada | `src/audio/programador.ts`, `ENTRADAS` |
| Modos | `src/motor/modos/` |
| Ritmos y combinaciones | `src/datos/ritmos.ts` |
| Toques, llamadas y cortes | `src/datos/instrumentos.ts` |

## Para cantar encima

En **Ritmo**, cada ritmo de fábrica ofrece títulos conocidos para cantar mientras toca la banda. La lista está en `src/datos/encima.ts`.

- **Dónde está:** en Ritmo, bajo el nombre del ritmo, y en Canciones, pestaña «Para cantar encima», con todos los títulos, buscador y selector de ritmo.
- **Qué se muestra:** solo título y crédito. Nada de letra, melodía, acordes, carátulas ni grabaciones, porque casi todas están protegidas.
- **Qué suena:** el ritmo elegido, solo con percusión. Los acordes de la app chocarían con la melodía. El tempo queda como estaba. Al elegir un título, lo que sonaba para y la banda espera a Tocar.
- **Guía:** dos enlaces de búsqueda, al original en YouTube y a la letra en letras.mus.br. La app no copia ninguno de los dos.
- **Cómo se sale:** el mismo título otra vez, otro ritmo u otro modo. Vuelven los instrumentos que había.
- **Créditos:** cada autor se confirma con una búsqueda antes de agregarlo. Qué ritmo le toca a cada canción es *propio*.
- **«Madalena do Jucu»:** se acredita al congo de Espírito Santo, porque su autoría se discute (ver `CANCIONES_PENDIENTES.md`).
- **Guardada para un ijexá:** «É d'Oxum», de Gerônimo y Vevé Calazans.
- **Créditos con fuentes que no coinciden:** «O amanhã» (algunas suman a Maria Augusta o a Didi), «Disritmia» (un blog suma a Zé Katimba), «Wave» (un sitio suma a Vinicius) y «Coisinha do pai» (Luiz Carlos o Luiz Carlos da Vila).
