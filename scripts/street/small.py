# The first picture uses pictures a quarter of the size; the full ones follow once it is on the screen.
#   python scripts/street/small.py          (any Python with OpenImageIO, such as Blender's own)
import OpenImageIO as o, glob, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'app', 'street', 'data')
os.makedirs(os.path.join(D, 'small'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(D, '*_c.jpg')) + glob.glob(os.path.join(D, '*_n.jpg'))):
    b = o.ImageBuf(f); s = b.spec(); w, h = s.width // 2, s.height // 2
    r = o.ImageBufAlgo.resize(b, filtername='box', roi=o.ROI(0, w, 0, h)); r.set_write_format(o.UINT8); r.specmod().attribute('Compression', 'jpeg:80')
    t = os.path.join(D, 'small', os.path.basename(f)); r.write(t); print(os.path.basename(f), s.width, '->', w, os.path.getsize(f), '->', os.path.getsize(t))
