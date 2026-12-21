# Ensaio de samba

Base de samba y pagode para ensayar. Se abre `index.html` en el navegador; no hay que instalar nada.

- `TOQUES.md`: de dónde sale cada toque.
- `muestras/`: sonidos y sus créditos (`CREDITOS.md`).
- `py incrustar.py`: mete los sonidos en `index.html` después de cambiarlos.
- `node pruebas/musica.js`, `estados.js`, `adornos.js` y `muestras.js`: revisan los toques, las reglas de la banda, los datos guardados de versiones antiguas, los adornos y que no falte ninguna muestra ni nivel.
- `node pruebas/huella.js`: corre el motor sin sonido y revisa que Simple repita exactamente lo mismo cada 4 vueltas.
- `node pruebas/modos.js` e `idiomas.js`: revisan los modos Canción y Entrenar, el cambio de tono y que todo texto tenga portugués e inglés.

La revisión de arquitectura y el plan para modularizar están en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

El texto en español es la clave del diccionario `DIC`. Si cambias un texto, cambia también su entrada.

La grabación en MP3 usa [lamejs](https://github.com/zhuker/lamejs) 1.2.1 (LGPL), incluida en `index.html`.

## Licencia

El código es MIT (ver `LICENSE`). Los sonidos mantienen su propia licencia (CC0, CC BY 3.0 o CC BY 4.0, detalle en `muestras/CREDITOS.md`) y `lamejs` es LGPL.

En línea: https://ensaio-de-samba.vercel.app
