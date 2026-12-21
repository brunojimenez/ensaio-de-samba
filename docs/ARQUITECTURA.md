# Arquitectura de Ensaio de samba

Revisión del 2026-12-21. Este documento describe cómo funciona hoy el motor, qué problemas tiene y qué cambio propongo.

## 1. Resumen

- La app funciona y suena bien. El problema no es la tecnología de audio: es la **organización del código**.
- Todo vive en un `index.html` de 5,1 MB: 4,8 MB son muestras en base64 y 1.314 líneas son código.
- El motor decide cada vuelta con **34 llamadas a `Math.random()` repartidas en 20 funciones**, sin semilla. Por eso no podemos repetir una vuelta ni probarla con exactitud.
- Los modos (Banda, Canción, Entrenar) y los niveles (Simple, Levada louca, Avanzado) son **banderas** que se revisan en muchos lugares (`S.modo` aparece 25 veces). Cada modo nuevo toca muchas funciones.
- **Propuesta:** separar un **arreglador puro** (estado + semilla → plan de la vuelta) del **programador de audio** y de la **interfaz**, con cada modo como una estrategia. Pasar a módulos con Vite y TypeScript, y sacar las muestras a archivos. La migración se puede hacer por partes, sin dejar de tener la app funcionando.

## 2. Contexto (C4, nivel 1)

```mermaid
flowchart LR
  U([Músico que ensaya]) -->|toca, elige ritmo y modo| APP[Ensaio de samba<br/>página web]
  APP -->|sonido| P([Parlantes])
  U -->|toca su instrumento real| P
  GH[(GitHub<br/>ensaio-de-samba)] -->|push a main| V[Vercel]
  V -->|sirve| APP
  CL[claude.ai<br/>artefacto] -->|sirve| APP
  APP -->|MP3| D[(Descargas)]
```

## 3. Cómo está hoy (C4, nivel 3)

Un solo archivo con secciones marcadas por comentarios. Todas comparten el estado global `S` y unas 19 variables globales mutables (`ciclo`, `V`, `F`, `fuera`, `parada`, `parte`, `frases`…).

```mermaid
flowchart TB
  subgraph index.html
    UI[Interfaz<br/>draw, botones, tira]
    EST[(Estado global S<br/>+ 19 let globales)]
    MOD[Modos<br/>if S.modo / S.niv]
    VUE[Vuelta<br/>turno, eligeVirada, ronda,<br/>relevo, luce, brilla, llamada]
    ARM[Armonía y frases<br/>acordeEn, punteo, baixaria]
    CAN[Canción<br/>donde, arreglo]
    ENT[Entrenar<br/>entrena, modelo]
    PROG[Programador<br/>tick cada 25 ms]
    SON[Sonido<br/>hit, nota, muestras base64]
    I18N[Idiomas<br/>DIC, capta, tr]
    REC[Grabar<br/>MediaRecorder + lamejs]
  end
  UI <--> EST
  MOD --> VUE
  VUE <--> EST
  VUE --> ARM
  VUE --> CAN
  VUE --> ENT
  PROG -->|cada 16 pasos llama| VUE
  PROG --> SON
  PROG -->|textos y tira| UI
  SON --> REC
  I18N --> UI
```

Lo que está bien:

- El programador usa la técnica correcta de Web Audio: mira 100 ms hacia adelante y agenda cada golpe con `currentTime`. El tiempo no depende del hilo de la interfaz.
- Las muestras son reales y con licencia documentada.
- Hay pruebas automáticas (6 archivos) que ya encontraron errores.

## 4. Hallazgos

| # | Hallazgo | Evidencia | Efecto |
|---|---|---|---|
| H1 | El azar no tiene semilla y está repartido | 34 `Math.random()` en 20 funciones (`turno`, `varia`, `relevo`, `brilla`, `luce`, `llamada`, `sortea`…) | No se puede repetir una vuelta. Las pruebas solo pueden medir promedios. |
| H2 | Estado global compartido | `S.` aparece 266 veces; 19 `let` globales que cambian en cada vuelta | Un cambio en una función afecta a otras sin aviso. |
| H3 | Modos como banderas | `S.modo` en 25 lugares; `enCan()`, `S.niv`, `S.modo===2` mezclados en el motor | Agregar Simple o Levada louca obligó a tocar 12 puntos del motor. |
| H4 | El motor escribe en la interfaz | `turno` y `cuenta` arman textos (`tr(...)`) y el programador pinta la tira | El motor no se puede probar sin la interfaz. |
| H5 | Pruebas que cortan el texto del archivo | `h.slice(h.indexOf('/* ---------- Audio'))` | Si alguien cambia un comentario, las pruebas se rompen. |
| H6 | Muestras en base64 dentro del HTML | 4,8 MB de texto | Carga lenta en el celular; cada cambio de código mueve un archivo de 5 MB en git. |
| H7 | Lo que suena depende de capas que se pisan | En Simple el ritmo era fijo, pero la progresión «Va cambiando» dura 16 vueltas | Arreglar un nivel exige entender todas las capas. |

### Caso: «Simple no deja un loop»

Hice una prueba que corre el motor sin sonido y saca una huella de cada vuelta (toques, viradas, silencios, volúmenes y acordes):

| Acordes | Vueltas distintas en 24 | Distintas sin contar acordes |
|---|---|---|
| Va cambiando | 8 | 1 |
| Vuelta de samba | 4 (ciclo 0123 exacto) | 1 |

La percusión ya era un loop exacto. Lo que no se repetía era la armonía. Con la arquitectura actual costó encontrarlo porque la armonía, el arreglo y el azar viven mezclados. Con un arreglador puro y semilla, esta prueba sería parte de la suite.

## 5. Arquitectura propuesta

Cuatro capas. Las flechas van en un solo sentido.

```mermaid
flowchart LR
  subgraph Interfaz
    V1[Vistas<br/>panel, tira, filas]
  end
  subgraph Núcleo puro - sin DOM ni audio
    ST[(Store<br/>estado + acciones)]
    AR[Arreglador<br/>planVuelta]
    ES1[Estrategia Simple]
    ES2[Estrategia Levada louca]
    ES3[Estrategia Avanzado]
    ES4[Estrategia Canción]
    ES5[Estrategia Entrenar]
    RNG[RNG con semilla]
    TEO[Teoría<br/>acordes, escalas, frases]
  end
  subgraph Audio
    PR[Programador<br/>lookahead]
    MU[Banco de muestras<br/>archivos]
    SY[Síntesis y mezcla]
  end
  V1 -->|acciones| ST
  ST -->|estado| AR
  AR --> ES1 & ES2 & ES3 & ES4 & ES5
  ES1 & ES2 & ES3 & ES4 & ES5 --> RNG
  ES1 & ES2 & ES3 & ES4 & ES5 --> TEO
  AR -->|PlanVuelta| PR
  PR --> MU
  PR --> SY
  PR -->|evento: paso actual| V1
  ST -->|estado| V1
```

### El contrato central

```ts
type Golpe = { instrumento: string; paso: number; golpe: string; nivel: number; nota?: number };
type PlanVuelta = {
  vuelta: number;
  golpes: Golpe[];          // todo lo que suena en 16 pasos
  acordes: string[];        // para la interfaz
  etiquetas: string[];      // "Refrão", "virada en el 3 y el 4"… como claves, no texto traducido
};
interface Estrategia { planVuelta(estado: Estado, vuelta: number, rng: Rng): PlanVuelta }
```

- **El arreglador es una función pura:** el mismo estado, la misma vuelta y la misma semilla dan siempre el mismo plan. Se prueba en Node sin navegador.
- **Cada modo es una estrategia** en su propio archivo. Simple no usa el RNG. Agregar un modo nuevo es agregar un archivo, no tocar 12 lugares.
- **El programador no decide nada:** toma el plan y lo agenda. La humanización (±6 % de volumen, ±2,5 ms) queda solo aquí.
- **La interfaz no sabe de audio:** lee el store y escucha el evento «paso actual».

### Una vuelta, paso a paso

```mermaid
sequenceDiagram
  participant P as Programador
  participant A as Arreglador
  participant E as Estrategia
  participant R as RNG(semilla, vuelta)
  participant S as Sonido
  participant U as Interfaz
  P->>A: planVuelta(estado, n)
  A->>E: elegir según modo y nivel
  E->>R: números al azar (si los usa)
  E-->>A: PlanVuelta
  A-->>P: PlanVuelta
  loop 16 pasos
    P->>S: agenda golpes del paso (t + humanización)
    P-->>U: paso actual, etiquetas
  end
```

## 6. Tecnología

**Recomendación: sí cambiar la forma de construir, no el motor de audio.**

| Tema | Hoy | Propuesta | Por qué |
|---|---|---|---|
| Módulos | Un HTML | **Vite + ES modules** | Un archivo por capa y por estrategia. Recarga al instante mientras se desarrolla. |
| Tipos | JavaScript | **TypeScript** | El contrato `PlanVuelta` y el estado quedan revisados por el compilador. |
| Pruebas | Cortan texto del HTML | **Vitest** sobre el núcleo puro | Importan funciones de verdad. Pruebas de huella con semilla fija. |
| Muestras | base64 en el HTML | **Archivos en `public/`** (OGG/MP3 + WAV de respaldo) | Carga por partes y con caché; git deja de mover 5 MB. |
| Audio | Web Audio directo | **Se queda Web Audio directo** | Ya funciona bien. Tone.js agrega peso y otro modelo de tiempo sin resolver H1–H5. |
| Interfaz | DOM a mano | **Se queda DOM a mano**, dividido en vistas | Un framework (Svelte, Preact) sirve después, si la interfaz sigue creciendo. No es urgente. |
| claude.ai | Un HTML | **`vite-plugin-singlefile`** para el artefacto | La versión de claude.ai sigue siendo un solo archivo; Vercel usa la versión con archivos. |

## 7. Decisiones (ADR)

**ADR-1. Arreglador puro.** El motor que decide qué suena no toca el DOM ni el audio. *Consecuencia:* hay que mover textos y pintura de la tira fuera de `turno` y `cuenta`.

**ADR-2. Azar con semilla.** Un RNG simple (por ejemplo mulberry32) con semilla por sesión y por vuelta. *Consecuencia:* se puede reproducir un ensayo, compartirlo por enlace y probarlo con exactitud.

**ADR-3. Modos como estrategias.** Simple, Levada louca, Avanzado, Canción y Entrenar implementan la misma interfaz. *Consecuencia:* desaparecen los `if (S.modo…)` del motor.

**ADR-4. Vite + TypeScript, salida doble.** Sitio con archivos para Vercel y un solo HTML para claude.ai. *Consecuencia:* hay un paso de build; `npm run build` antes de cada push.

**ADR-5. Muestras como archivos.** *Consecuencia:* la primera carga necesita esperar las muestras; se muestra un indicador mientras cargan.

## 8. Plan de migración (por partes)

Cada paso deja la app funcionando y se puede subir por separado.

1. **Red de seguridad.** Agregar la prueba de huella (ya existe como script) a `pruebas/`. Agregar un RNG con semilla, aún sin cambiar el sonido.
2. **Vite sin cambiar código.** Mover el script a `src/main.js` y las muestras a `public/`. La app suena igual.
3. **Sacar el núcleo.** Mover datos (toques, presets, acordes) y teoría a módulos puros. Las pruebas pasan a importar módulos.
4. **Arreglador y contrato.** Crear `planVuelta` y que el programador consuma el plan. Primero con una sola estrategia que envuelva el código actual.
5. **Estrategias.** Separar Simple, Levada louca, Avanzado, Canción y Entrenar, una por vez, comparando huellas antes y después.
6. **TypeScript** en el núcleo; la interfaz puede quedar en JavaScript.
7. **Interfaz en vistas.** Panel, tira, filas e idiomas en módulos propios.

Estimación gruesa: pasos 1–2, una sesión; pasos 3–5, dos o tres sesiones; pasos 6–7, una o dos sesiones.

## 9. Riesgos

- **Cambios de sonido sin querer** durante la migración. Mitigación: huellas con semilla fija, comparadas antes y después de cada paso.
- **El artefacto de claude.ai** necesita un solo archivo de menos de 16 MiB. Mitigación: `vite-plugin-singlefile`.
- **Más herramientas:** Node y npm para desarrollar. Vercel ya construye proyectos Vite sin configuración extra.
