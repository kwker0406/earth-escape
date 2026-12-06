"""걷기 띠(chars/<이름>_walk_<방향>.png, 8칸×256)를 서 있는 그림(512)과 같은 키·발 위치·가운데로 맞춘다.
칸마다 키가 193~214로 달라 걸을 때 크기가 떨리던 문제 수정. 칸마다 같은 키로 늘이고 줄여, 발을 서 있는 그림의 발 높이에 둔다."""
import glob, os, sys
from PIL import Image
for w in sorted(glob.glob("chars/*_walk_*.png")):
    stand = w.replace("_walk_", "_")
    if not os.path.exists(stand): continue
    sb = Image.open(stand).convert("RGBA").getbbox(); tx0, ty0, tx1, ty1 = [v / 2 for v in sb]   # 256칸 기준 목표
    th, tcx = ty1 - ty0, (tx0 + tx1) / 2
    strip = Image.open(w).convert("RGBA"); S = strip.height; n = strip.width // S
    out = Image.new("RGBA", strip.size)
    for i in range(n):
        f = strip.crop((i * S, 0, (i + 1) * S, S)); bb = f.getbbox()
        if not bb: continue
        c = f.crop(bb); k = th / c.height
        c = c.resize((max(1, round(c.width * k)), round(th)), Image.LANCZOS)
        out.paste(c, (i * S + round(tcx - c.width / 2), round(ty0)), c)
    out.save(w, optimize=True); print(os.path.basename(w), "ok")
