"""Sintetiza el apito: tres tubos afinados juntos, el aire y la bolita que corta el sonido. Todo es propio, sin grabaciones.
   Uso: py herramientas/apito.py   (escribe muestras/apito_*.wav)"""
import wave
import numpy as np
SR = 44100
R = np.random.default_rng(7)

def apito(dur, trino):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sube = 1 - .06 * np.exp(-t / .012)                       # la altura llega desde abajo
    bola = 1 + .012 * np.sin(2 * np.pi * trino * t)          # la bolita mueve altura y volumen
    s = sum(a * np.sin(2 * np.pi * np.cumsum(f * sube * bola) / SR + R.uniform(0, 6))
            for f, a in ((2120, .8), (2480, 1), (2910, .7), (4960, .12)))
    s *= 1 - .45 * (.5 + .5 * np.sin(2 * np.pi * trino * t + 1))
    X = np.fft.rfft(R.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR)
    s += 3 * np.fft.irfft(X * np.exp(-((f - 2600) / 900) ** 2), n)
    e = np.minimum(1, t / .008) * np.minimum(1, (dur - t) / .035)
    s *= e
    return s / np.abs(s).max() * .9

for nombre, dur, trinos in (('apito_L', .42, (34, 37, 31)), ('apito_c_min', .11, (36, 33, 39))):
    for k, tr in enumerate(trinos):
        with wave.open(f'muestras/{nombre}{"" if not k else "." + str(k + 1)}.wav', 'wb') as w:
            w.setparams((1, 2, SR, 0, 'NONE', ''))
            w.writeframes((apito(dur, tr) * 32767).astype('<i2').tobytes())
