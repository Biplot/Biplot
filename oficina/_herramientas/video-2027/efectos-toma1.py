"""Los efectos de sonido de la toma 1 («Son las once», animada), hechos con código: el tic tac del reloj y el golpe del
minutero a las once, el aire de la grúa, el lápiz sobre el papel, la vibración del teléfono y el sonido de cada mensaje.

    python3 efectos-toma1.py   →   public/animado/toma1-efectos.wav

Solo usa numpy. Los tiempos son los de src/animado/Toma1.tsx.
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
DURA = 6.5
N = int(SR * DURA)
rng = np.random.default_rng(11)
t = np.arange(N) / SR


def db(x):
    return 10 ** (x / 20)


def banda(x, lo, hi):
    """Filtro pasabanda en frecuencia (suave en los bordes)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def normal(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def pegar(pista, sonido, en, nivel):
    i = int(en * SR)
    j = min(N, i + len(sonido))
    if j > i:
        pista[i:j] += sonido[: j - i] * db(nivel)


mezcla = np.zeros(N)

# — El reloj: un tic cada segundo; a las once (0,95 s) el minutero cae con un golpe más grave
def tic(fuerte=False):
    n = int(0.09 * SR)
    u = np.arange(n) / SR
    clic = banda(rng.standard_normal(n), 1800, 9000) * np.exp(-u / 0.0035)
    tono = np.sin(2 * np.pi * 3100 * u) * np.exp(-u / 0.01) * 0.5
    s = normal(clic + tono)
    if fuerte:
        golpe = np.sin(2 * np.pi * 180 * u) * np.exp(-u / 0.03) + 0.6 * np.sin(2 * np.pi * 740 * u) * np.exp(-u / 0.02)
        s = normal(s * 0.8 + golpe)
    return s


for k in range(6):
    en = 0.95 + k
    lejos = 0 if en < 1.3 else -8
    pegar(mezcla, tic(fuerte=(k == 0)), en, (-15 if k == 0 else -24) + lejos)

# — La grúa: un soplo de aire que sube y baja mientras la cámara baja
n = int(1.9 * SR)
u = np.linspace(0, 1, n)
soplo = normal(banda(rng.standard_normal(n), 250, 1600)) * np.sin(np.pi * u) ** 2
pegar(mezcla, soplo, 1.15, -33)

# — El lápiz: raspado que sigue las letras (más rápido cuando llegan los mensajes), con pausas entre palabras
vel = np.interp(t, [0, 2.1, 2.25, 3.4, 3.6, 4.2, 4.6, DURA], [0.2, 0.2, 0, 0, 0.2, 0.2, 0.42, 0.42])
fase = np.cumsum(vel * 27 / SR)
letras = np.abs(np.sin(np.pi * fase)) ** 1.5
palabras = (np.sin(2 * np.pi * np.cumsum(vel * 1.6 / SR) + 0.6) > -0.55).astype(float)
palabras = np.convolve(palabras, np.ones(480) / 480, mode='same')
raspa = normal(banda(rng.standard_normal(N), 2200, 7500))
cerca = np.interp(t, [0, 1.3, 2.6, DURA], [0.35, 0.35, 1, 1.15])
mezcla += raspa * letras * palabras * (vel > 0.01) * cerca * db(-31)

# — El teléfono: vibra dos veces sobre la madera, y un pulso corto con cada mensaje
def vibracion(largo):
    n = int(largo * SR)
    u = np.arange(n) / SR
    base = sum(np.sin(2 * np.pi * 168 * h * u) / h for h in (1, 3, 5, 7))
    traqueteo = banda(rng.standard_normal(n), 400, 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 168 * u)))
    env = np.minimum(1, u / 0.01) * np.minimum(1, (largo - u) / 0.015)
    return normal(base + 0.5 * traqueteo) * env


pegar(mezcla, vibracion(0.15), 3.90, -21)
pegar(mezcla, vibracion(0.16), 4.12, -21)
MENSAJES = [4.0, 4.55, 5.05, 5.45, 5.8, 6.1]


def globo(alto):
    n = int(0.16 * SR)
    u = np.arange(n) / SR
    f1 = 620 * alto + 900 * alto * np.minimum(1, u / 0.035)
    s = np.sin(2 * np.pi * np.cumsum(f1) / SR) * np.exp(-u / 0.05)
    s += 0.35 * np.sin(2 * np.pi * 2 * np.cumsum(f1) / SR) * np.exp(-u / 0.03)
    return normal(s) * np.minimum(1, u / 0.003)


for i, m in enumerate(MENSAJES):
    pegar(mezcla, globo(1 + 0.06 * (i % 3)), m, -22 - i * 0.5)
    if i > 0:
        pegar(mezcla, vibracion(0.09), m - 0.02, -27)

# — El ambiente de la pieza, muy bajo, para que el silencio no quede muerto
mezcla += normal(banda(rng.standard_normal(N), 60, 900)) * db(-50)

# Sin chasquidos al final
mezcla *= np.interp(t, [0, 0.02, DURA - 0.35, DURA], [0, 1, 1, 0])
pico = np.max(np.abs(mezcla))
if pico > db(-3):
    mezcla *= db(-3) / pico

salida = Path(__file__).parent / 'public' / 'animado' / 'toma1-efectos.wav'
salida.parent.mkdir(parents=True, exist_ok=True)
datos = (np.clip(mezcla, -1, 1) * 32767).astype('<i2')
estereo = np.repeat(datos[:, None], 2, axis=1)
with wave.open(str(salida), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(estereo.tobytes())
print('✓', salida, f'{DURA} s, pico {20 * np.log10(np.max(np.abs(mezcla)) + 1e-9):.1f} dBFS')
