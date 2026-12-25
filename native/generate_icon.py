"""Original Vision Lab icon artwork; development-only generator (Pillow 13.0.0).
Run: python native/generate_icon.py. Neither build nor runtime needs Pillow.
"""
from pathlib import Path
from PIL import Image, ImageDraw

SCALE = 4
SIZES = [(s, s) for s in (16, 24, 32, 48, 64, 128, 256)]
image = Image.new("RGBA", (256 * SCALE, 256 * SCALE))
draw = ImageDraw.Draw(image)


def scaled(values):
    return tuple(v * SCALE for v in values)


draw.rounded_rectangle(scaled((7, 7, 249, 249)), radius=49 * SCALE, fill="#30413d")
draw.rounded_rectangle(scaled((12, 12, 244, 244)), radius=44 * SCALE, fill="#12191a")
for points in [((48, 70), (78, 70), (124, 153), (108, 182)),
               ((168, 70), (198, 70), (128, 207), (112, 178))]:
    draw.polygon([scaled(p) for p in points], fill="#bbf54c")
draw.ellipse(scaled((113, 72, 143, 102)), fill="#e8ffbc")

if __name__ == "__main__":
    path = Path(__file__).with_name("vision.ico")
    image.resize((256, 256), Image.Resampling.LANCZOS).save(path, sizes=SIZES)
    with Image.open(path) as ico:
        assert ico.ico.sizes() == set(SIZES)
        for size in SIZES:
            ico.ico.getimage(size).load()
