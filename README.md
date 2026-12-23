# Ensaio de samba

Base de samba y pagode para ensayar en el navegador.

En línea: https://ensaio-de-samba.vercel.app

## Desarrollo

Requiere Node 20.19 o más nuevo.

```
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la app en `http://localhost:5173` y recarga al guardar. |
| `npm test` | Corre las pruebas (Vitest). |
| `npm run build` | Revisa tipos y arma `dist/` (lo que sirve Vercel). |
| `npm run build:unico` | Arma `dist-unico/index.html`: un solo archivo con todo adentro, para claude.ai o para abrir sin servidor. |
| `npm run verifica` | Todo lo anterior. `docs/github-actions-pruebas.yml` lo deja corriendo en GitHub Actions, una vez copiado a `.github/workflows/`. |

Cada push a `main` lo publica Vercel (`vercel.json`).

## Estructura

```
index.html            la página (marcado); carga src/main.ts
muestras/*.wav        golpes grabados (mono, 16 bits, 44100 Hz) y CREDITOS.md
src/
  main.ts             carga las muestras y arranca
  app.ts              montaje de cada sección, en orden
  estado.ts           estado compartido ($s) y los eventos que el audio le pasa a la pantalla
  acciones.ts         todo lo que el usuario puede cambiar; no toca la pantalla ni el audio
  guardado.ts         presets, guardado en localStorage y migración de versiones viejas
  datos/              instrumentos y toques, acordes, ritmos
  motor/              qué suena en cada vuelta: arreglador (entrada), memoria (tipos del plan), azar (semilla),
                      modos/ (Simple, En vivo, Avanzado, Música, Entrenar, Canciones), armonía, banda, canción, entrenar, vuelta
  audio/              sonido (Web Audio), programador de tiempos, muestras, conversión a MP3 (lamejs). No importa nada de ui/
  apariencia.ts       nivel (Ritmo, Instrumentos, Estudio), vista y color; se guardan aparte del ritmo
  ui/                 niveles (menú, selector de ritmo, color), fichas (vistas simples), panel, vista (tira y filas), modos,
                      controles (cada botón con su acción), dibujos (íconos de línea), tocar y grabar
  i18n/               textos (es → pt, en), traducción y cambio de idioma
herramientas/muestras.ts   plugin de Vite: sirve los WAV o los incrusta en el archivo único
pruebas/              pruebas de Vitest; motor.ts arma el motor sin audio ni pantalla
```

Para cambiar un sonido, reemplaza su WAV en `muestras/` con el mismo nombre. El build lo toma solo.

## Pruebas

- `oro`: con el azar fijado por una semilla, el motor da exactamente las mismas vueltas que antes de la migración a módulos (40 configuraciones, 3840 vueltas).
- `arreglador`: cada modo se elige como antes y, con semilla, un ensayo se repite exacto.
- `huella`: Simple repite lo mismo cada 4 vueltas en cada ritmo.
- `musica`, `modos`, `adornos`: toques, frases, acordes, reglas de Música y Entrenar, platillos y carrilhão.
- `acciones`: cada acción deja el estado como corresponde y avisa a la pantalla.
- `estados`: los datos guardados por versiones viejas se reparan.
- `niveles`: el dibujo de cada ritmo sale de su toque real, y la apariencia guardada siempre queda usable.
- `idiomas`: todo texto visible tiene portugués e inglés.
- `muestras`: cada golpe grabado tiene su WAV y su nivel.

El texto en español es la clave del diccionario `DIC` (`src/i18n/textos.ts`). Si cambias un texto, cambia también su entrada.

Los conceptos musicales y las reglas de la banda están en [`docs/MUSICA.md`](docs/MUSICA.md). La arquitectura y los pasos que siguen están en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md). De dónde sale cada toque: [`TOQUES.md`](TOQUES.md). Cada instrumento, sus sonidos y lo que se le retocó: [`docs/INSTRUMENTOS.md`](docs/INSTRUMENTOS.md).

## Licencia

El código es MIT (ver `LICENSE`). Los sonidos mantienen su propia licencia (CC0, CC BY 3.0, CC BY 4.0 o permiso de quien grabó, detalle en `muestras/CREDITOS.md`). La grabación en MP3 usa [lamejs](https://github.com/zhuker/lamejs) 1.2.1 (LGPL), en `src/audio/lame.js`.

Las canciones con partitura, sus fuentes y cómo agregar otra: [docs/PARTITURAS.md](docs/PARTITURAS.md).
