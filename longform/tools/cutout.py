"""Cut out supplied character images (flat studio background) to transparent PNGs, full body kept.
Usage: python cutout.py <src_dir> <out_dir> name1 name2 ...
Checks that the figure does not touch any image edge (no cropped hair or feet) and reports its bbox."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from rembg import remove, new_session

src, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
sess = new_session("isnet-general-use")
for name in sys.argv[3:]:
    im = Image.open(src / f"{name}.png").convert("RGB")
    rgba = remove(im, session=sess)
    a = np.array(rgba)[:, :, 3]; a[a < 20] = 0; rgba.putalpha(Image.fromarray(a))
    ys, xs = np.where(a > 0)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max(), ys.max()
    touch = [n for n, c in (("left", x0 <= 1), ("top", y0 <= 1), ("right", x1 >= im.width - 2), ("bottom", y1 >= im.height - 2)) if c]
    pad = 12
    crop = rgba.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad + 1), min(im.height, y1 + pad + 1)))
    crop.save(out / f"{name}.png", optimize=True)
    print(f"{name}: bbox=({x0},{y0})-({x1},{y1}) size={crop.size} touches_edge={touch or 'none'}")
