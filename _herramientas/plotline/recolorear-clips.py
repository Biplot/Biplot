# Recolorea los dos clips de BiPlot en plotline.html (assets/flatten.mp4, 3↔4, y assets/handoff.mp4, 4↔5) a la marca
# v2: la línea turquesa pasa a cielo (#9DC3FF). El punto rojo y el resto del cuadro (la página genérica del capítulo 3,
# el fondo azul de noche) se quedan como están. Se corre UNA vez sobre el clip original de Higgsfield, el anterior a la
# v2, que quedó en el historial: git show 00b0231:assets/flatten.mp4 > /tmp/flatten-v1.mp4 (correrlo sobre un clip ya
# recoloreado lo corre otro poco). Necesita ffmpeg y numpy.
# Uso: python3 _herramientas/plotline/recolorear-clips.py <entrada.mp4> <salida.mp4>
#      python3 _herramientas/plotline/recolorear-clips.py --png <cuadro.png> <salida.png>   (para probar un cuadro)
import sys, subprocess, numpy as np
W, H = 1920, 1080
HX = np.array([140, 165, 195, 222], float); HY = np.array([140, 208, 218, 222], float)   # turquesa -> cielo (216°)

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def recolor(rgb):
    a = rgb.astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); d = mx - mn
    s = np.where(mx > 0, d / np.maximum(mx, 1e-6), 0); v = mx
    dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60
    h = np.where(d > 0, h, 0)
    ws = smooth(0.08, 0.22, s) * smooth(0.04, 0.12, v)
    # turquesa: tramo 140..222 -> mapa monótono hacia 216°, y algo menos de saturación
    teal = (h >= 140) & (h <= 222)
    hn = np.where(teal, np.interp(h, HX, HY), h)
    wt = np.where(teal, smooth(140, 165, h) * (1 - smooth(205, 222, h)), 0) * ws
    sn = s * (1 - 0.28 * wt)
    vn = np.minimum(1, v * (1 + 0.06 * wt))
    # El brillo del punto ya es rojo (no coral): se deja tal cual, así no aparece un borde en el halo
    # HSV -> RGB
    c = vn * sn; hp = (hn % 360) / 60; x = c * (1 - np.abs(hp % 2 - 1)); m = vn - c
    i = np.floor(hp).astype(int) % 6
    z = np.zeros_like(c)
    rr = np.choose(i, [c, x, z, z, x, c]); gg = np.choose(i, [x, c, c, x, z, z]); bb = np.choose(i, [z, z, x, c, c, x])
    out = np.stack([rr + m, gg + m, bb + m], -1)
    return (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)

if sys.argv[1] == '--png':
    from PIL import Image
    Image.fromarray(recolor(np.asarray(Image.open(sys.argv[2]).convert('RGB')))).save(sys.argv[3]); sys.exit()
src, dst = sys.argv[1], sys.argv[2]
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '24', '-i', '-',
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-g', '8', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    enc.stdin.write(recolor(np.frombuffer(buf, np.uint8).reshape(H, W, 3)).tobytes()); n += 1
enc.stdin.close(); enc.wait(); dec.wait(); print(n, 'cuadros')
