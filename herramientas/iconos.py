"""Genera los PNG y el ICO de public/ con el mismo dibujo de public/favicon.svg.
Uso: py herramientas/iconos.py  (necesita Pillow; la imagen del enlace usa Segoe UI Black, de Windows)"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SALIDA = Path(__file__).resolve().parent.parent / 'public'
FONDO, VERDE, SOL, ROSA, CREMA = '#04251f', '#17604f', '#ffd23f', '#ff5fa2', '#fff4e6'


def azulejo(lado, redondo=True, escala=1.0):
    """Dibuja a 4x y reduce. escala < 1 acerca las figuras al centro (para la máscara de Android)."""
    n = lado * 4
    im = Image.new('RGBA', (n, n), FONDO)
    d = ImageDraw.Draw(im)
    k = lambda v: (32 + (v - 32) * escala) * n / 64
    caja = lambda *v: [k(x) for x in v]
    d.rectangle([0, 0, n // 2 - 1, n // 2 - 1], fill=VERDE)
    d.rectangle([n // 2, n // 2, n, n], fill=VERDE)
    d.pieslice(caja(4, 4, 60, 60), 180, 270, fill=SOL)
    d.polygon([(k(x), k(y)) for x, y in ((48, 4), (60, 16), (48, 28), (36, 16))], fill=ROSA)
    d.ellipse(caja(5, 37, 27, 59), fill=ROSA)
    d.pieslice(caja(4, 4, 60, 60), 0, 90, fill=SOL)
    if redondo:
        m = Image.new('L', (n, n), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, n - 1, n - 1], n * 14 / 64, fill=255)
        im.putalpha(m)
    return im.resize((lado, lado), Image.LANCZOS)


def enlace():
    """Imagen de 1200x630 que se ve al compartir el enlace."""
    im = Image.new('RGB', (1200, 630), FONDO)
    a = azulejo(380)
    im.paste(a, (90, 125), a)
    d = ImageDraw.Draw(im)
    d.text((540, 170), 'Ensaio\nde samba', font=ImageFont.truetype('seguibl.ttf', 112), fill=CREMA, spacing=0)
    d.text((546, 452), 'ensaio-de-samba.vercel.app', font=ImageFont.truetype('segoeui.ttf', 40), fill=SOL)
    return im


azulejo(192).save(SALIDA / 'icono-192.png', optimize=True)
azulejo(512).save(SALIDA / 'icono-512.png', optimize=True)
azulejo(512, False, .8).convert('RGB').save(SALIDA / 'icono-512-mascara.png', optimize=True)
azulejo(180, False).convert('RGB').save(SALIDA / 'apple-touch-icon.png', optimize=True)
azulejo(48).save(SALIDA / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=[azulejo(16), azulejo(32)])
enlace().save(SALIDA / 'enlace.png', optimize=True)
