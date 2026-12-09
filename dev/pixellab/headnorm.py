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
    stand_img = Image.open(stand).convert("RGBA").resize((256, 256), Image.LANCZOS)
    med = float((np.array(stand_img)[:y1, :, 3] > 128).sum())  # 목표: 서 있는 그림의 머리 면적(멈출 때 머리가 튀지 않게)
    for _ in range(20):  # 반올림 오차 때문에 몇 번 되풀이해 칸별 차이를 1% 아래로
        area = [float((np.array(f)[:y1, :, 3] > 128).sum()) for f in fr]
        if all(abs(a / med - 1) < 0.002 for a in area): break
        for i, f in enumerate(fr):
            s = min(1.12, max(0.88, (med / area[i]) ** 0.5)) if area[i] else 1
            if abs(area[i] / med - 1) < 0.002: continue
            band = f.crop((0, 0, S, y1)); bb = band.getbbox()
            f.paste((0, 0, 0, 0), (0, 0, S, y1))
            c = band.crop(bb); w0, h0 = c.size  # 가로·세로를 ±2칸 안에서 따로 골라 면적이 목표에 가장 가깝게(정수 크기라 한쪽만 반올림하면 1% 이상 어긋남)
            w1, h1 = min(((a, b) for a in range(round(w0 * s) - 2, round(w0 * s) + 3) for b in range(round(h0 * s) - 2, round(h0 * s) + 3) if a > 0 and b > 0), key=lambda p: abs(p[0] * p[1] / (w0 * h0) - s * s) + 0.002 * abs(p[0] / w0 - p[1] / h0))
            c = c.resize((w1, h1), Image.LANCZOS)
            f.alpha_composite(c, (round((bb[0] + bb[2]) / 2 - c.width / 2), bb[3] - c.height))
    th = ty1 - ty0; out = Image.new("RGBA", strip.size)
    for i, f in enumerate(fr):  # 머리를 키우고 줄이면 전체 키가 달라지므로, 몸통(머리 띠 아래)을 가로 그대로 세로로 조금 늘이고 줄여 키·발 위치를 원래대로
        bb = f.getbbox(); d = th - (bb[3] - bb[1])
        if d:
            lower = f.crop((0, y1, S, bb[3])); head = f.crop((0, 0, S, y1)); nh = lower.height + d
            lower = lower.resize((S, nh), Image.LANCZOS); g = Image.new("RGBA", f.size)
            g.alpha_composite(lower, (0, ty1 - nh)); g.alpha_composite(head, (0, ty1 - nh - y1)); f = g
        out.paste(f, (i * S, 0))
    out.save(w, optimize=True); print(os.path.basename(w), "ok")
