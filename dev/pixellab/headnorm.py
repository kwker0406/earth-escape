"""걷기 띠(chars/*_walk_*.png)의 칸마다 머리 크기를 같게 맞춘다(walknorm.py 다음에 실행).
walknorm이 키를 같게 늘이고 줄이면서 다리 모양에 따라 머리가 칸마다 조금씩 커졌다 작아졌다 했다.
머리 띠(서 있는 그림 키의 위 28%)의 면적을 띠 안 중앙값에 맞추고, 머리 띠의 아래쪽 가운데를 기준으로 키우거나 줄인다."""
import glob, os
import numpy as np
from PIL import Image
for w in sorted(glob.glob("chars/*_walk_*.png")):
    stand = w.replace("_walk_", "_")
    if not os.path.exists(stand): continue
    sb = Image.open(stand).convert("RGBA").getbbox(); ty0, ty1 = sb[1] // 2, sb[3] // 2
    hb = round((ty1 - ty0) * 0.28); y1 = ty0 + hb
    strip = Image.open(w).convert("RGBA"); S = strip.height; n = strip.width // S
    fr = [strip.crop((i * S, 0, (i + 1) * S, S)) for i in range(n)]
    area = [float((np.array(f)[ty0:y1, :, 3] > 128).sum()) for f in fr]
    med = float(np.median([a for a in area if a]))
    out = Image.new("RGBA", strip.size)
    for i, f in enumerate(fr):
        s = min(1.06, max(0.94, (med / area[i]) ** 0.5)) if area[i] else 1
        if abs(s - 1) >= 0.01:
            band = f.crop((0, ty0, S, y1)); bb = band.getbbox()
            f.paste((0, 0, 0, 0), (0, ty0, S, y1))
            c = band.crop(bb); c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
            f.alpha_composite(c, (round((bb[0] + bb[2]) / 2 - c.width / 2), y1 - (bb[3] - bb[1] - bb[1] + bb[1]) * 0 - c.height - (hb - bb[3])))
        out.paste(f, (i * S, 0))
    out.save(w, optimize=True); print(os.path.basename(w), "ok")
