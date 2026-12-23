"""Arma ocho sonajeros de semillas que crecen hasta el 1. Uso: py herramientas/semillas.py muestras
Son sintetizados. Del video «SONAJEROS con Semillas» solo se usan medidas: en qué frecuencias suena cada sonajero y cuánto dura cada golpe.
Cada semilla resuena con sus propias notas y golpea al azar, sin vaivén. Con el tiempo hay más golpes, más fuertes y más agudos."""
import sys, wave, numpy as np
out = sys.argv[1]; SR = 44100
PICO, COLA = 3.2, 1.9
B = np.geomspace(500, 16000, 31)
# milésimas en que un golpe baja 15 dB, y reparto de la energía (por mil) en las 30 bandas de B
MEDIDAS = {
    'C': (6, [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 5, 14, 36, 44, 121, 175, 210, 152, 84, 70, 30, 12, 12, 12, 11, 3, 1, 3, 0, 1]),  # chacchas,
    'K': (8, [0, 0, 0, 0, 0, 0, 0, 0, 2, 5, 6, 12, 6, 4, 3, 4, 20, 71, 209, 364, 231, 29, 9, 9, 9, 1, 1, 3, 0, 2]),  # kenari,
    'B': (10, [0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 6, 12, 28, 83, 171, 98, 48, 37, 52, 68, 91, 103, 56, 33, 30, 7, 5, 14, 4, 44]),  # bauh,
    'I': (7, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 11, 48, 125, 170, 227, 177, 71, 52, 12, 15, 54, 13, 21]),  # ideh,
    'W': (10, [0, 0, 0, 0, 0, 1, 3, 5, 30, 176, 142, 231, 208, 87, 40, 16, 14, 10, 7, 7, 4, 4, 3, 4, 4, 1, 1, 2, 0, 0]),  # kluwak,
    'J': (6, [0, 0, 0, 0, 0, 0, 0, 1, 1, 3, 13, 60, 108, 124, 161, 118, 100, 89, 67, 42, 19, 16, 19, 22, 18, 4, 3, 8, 1, 2]),  # juju,
    'U': (10, [0, 0, 0, 0, 0, 0, 0, 1, 2, 11, 14, 14, 14, 10, 16, 44, 174, 274, 136, 116, 84, 26, 13, 24, 14, 3, 2, 9, 1, 1]),  # uyot,
    'T': (8, [0, 0, 0, 0, 0, 1, 1, 3, 15, 98, 252, 309, 163, 56, 23, 11, 6, 7, 8, 12, 12, 7, 4, 4, 4, 1, 0, 1, 0, 0]),  # togo
}
def bandas(y):
    P = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR)
    p = np.array([P[(f >= B[i]) & (f < B[i + 1])].sum() for i in range(30)]); return p / p.sum()
def arma(caida, p, R):
    p = np.array(p, float) + .2; p /= p.sum(); c = np.sqrt(B[1:] * B[:-1]); n = int(.035 * SR); t = np.arange(n) / SR
    semillas = [np.exp(np.log(R.choice(c, 4, p=p)) + R.uniform(-.06, .06, 4)) for _ in range(240)]
    def golpe(tono):
        y = np.zeros(n)
        for f in semillas[R.integers(240)] * 2 ** (tono / 12): y += R.uniform(.3, 1) * np.sin(2 * np.pi * f * t + R.uniform(0, 6.3)) * np.exp(-t / (caida * R.uniform(.7, 1.6) / 1730))
        k = 60; y[:k] += R.normal(0, .8, k) * np.linspace(1, 0, k); y[:8] *= np.linspace(0, 1, 8)
        return y / np.sqrt((y * y).sum())
    m = np.zeros(int(SR * (PICO + COLA + .05))); s = 0.
    while s < PICO + COLA - .05:
        if s < PICO: u = s / PICO; cuantos = 600 + 900 * u; fuerza = .05 + .95 * u ** 1.7; tono = -5 + 7 * u
        else: v = (s - PICO) / COLA; cuantos = 1500 * (1 - v) + 300; fuerza = (1 - v) ** 2.2; tono = 2 - 6 * v
        i = int(s * SR); y = golpe(tono) * fuerza * np.exp(R.normal(0, .75)); m[i:i + n] += y[:len(m) - i]; s += R.exponential(1 / cuantos)
    # iguala el color medido, sobre el tramo fuerte
    F = np.fft.rfft(m); f = np.fft.rfftfreq(len(m), 1 / SR); g = np.clip(np.sqrt(p / (bandas(m) + 1e-4)), .4, 2.5)
    m = np.fft.irfft(F * np.interp(f, c, g, left=.1, right=.3), len(m))
    m = np.tanh(m / np.quantile(np.abs(m), .9998) * 1.1); k = int(.08 * SR); m[-k:] *= np.linspace(1, 0, k); m[:200] *= np.linspace(0, 1, 200)
    return m

for l, (caida, p) in MEDIDAS.items():
    m = arma(caida, p, np.random.default_rng(ord(l) + 100)); r = np.sqrt((m[int(2.6 * SR):int(3.3 * SR)] ** 2).mean()); m *= min(.95 / np.abs(m).max(), .16 / r)
    with wave.open(f'{out}/semillas_{l}.wav', 'wb') as w: w.setparams((1, 2, SR, 0, 'NONE', '')); w.writeframes((m * 32767).astype('<i2').tobytes())
    f = np.fft.rfftfreq(int(.6 * SR), 1 / SR); v = [m[int(x * SR):int(x * SR) + int(.6 * SR)] for x in (0, 1, 2, 2.7)]
    print(l, 'nivel', [round(10 * np.log10((y * y).mean())) for y in v], 'centro', [int((f * np.abs(np.fft.rfft(y)) ** 2).sum() / (np.abs(np.fft.rfft(y)) ** 2).sum()) for y in v], 'cresta %.0f dB' % (20 * np.log10(np.abs(v[3]).max() / np.sqrt((v[3] ** 2).mean()))))
