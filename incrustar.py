"""Mete los WAV de muestras/ dentro de index.html.

Para cambiar un sonido: reemplaza muestras/<instrumento>_<golpe>.wav y corre
    py incrustar.py
El WAV tiene que ser mono, 16 bits y 44100 Hz. El golpe parte al inicio del archivo.
"""
import base64, json, re, wave
from pathlib import Path

base = Path(__file__).parent
datos = {}
for f in sorted((base / "muestras").glob("*.wav")):
    with wave.open(str(f)) as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, 44100):
            raise SystemExit(f"{f.name}: tiene que ser mono, 16 bits y 44100 Hz")
        datos[f.stem] = base64.b64encode(w.readframes(w.getnframes())).decode()
html = base / "index.html"
texto, n = re.subn(r"(?s)/\*MUESTRAS\*/.*?/\*FIN\*/", lambda _: "/*MUESTRAS*/" + json.dumps(datos).replace(", ", ",\n") + "/*FIN*/", html.read_text("utf-8"))
if n != 1:
    raise SystemExit("No encontré el bloque MUESTRAS en index.html")
html.write_text(texto, "utf-8", newline="\n")
print(f"{len(datos)} muestras, {html.stat().st_size // 1024} KB")
