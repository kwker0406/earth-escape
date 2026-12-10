# PixelLab 걷기 8장을 '그대로' 게임 띠로: 8장 모두 같은 배율·같은 위치(칸마다 늘이거나 옮기지 않음 → 머리 크기·위치는 PixelLab 원본 그대로)
# 배율: 가장 큰 장의 키 = 서 있는 그림의 키. 위치: 8장 전체 테두리의 위·가운데를 서 있는 그림의 머리 위·가운데에 맞춤
# 사용(저장소 맨 위에서): python3 dev/pixellab/walkraw.py <원본 접두어> <이름> <방향>   예) longsk long south  (dev/pixellab/walk/<원본>_walk_<방향>_<0..7>.png)
import sys, pathlib
from PIL import Image
src, name, d = sys.argv[1:4]
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
raw = [Image.open(HERE / 'walk' / f'{src}_walk_{d}_{i}.png').convert('RGBA') for i in range(8)]
bbs = [f.getbbox() for f in raw]; x0, y0 = min(b[0] for b in bbs), min(b[1] for b in bbs); x1 = max(b[2] for b in bbs)
sb = Image.open(ROOT / 'chars' / f'{name}_{d}.png').convert('RGBA').getbbox(); tx0, ty0, tx1, ty1 = [v / 2 for v in sb]  # 256칸 기준
k = (ty1 - ty0) / max(b[3] - b[1] for b in bbs)
S = 256; strip = Image.new('RGBA', (S * 8, S))
for i, f in enumerate(raw):
    c = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
    cell = Image.new('RGBA', (S, S)); cell.paste(c, (round((tx0 + tx1) / 2 - (x0 + x1) / 2 * k), round(ty0 - y0 * k)), c)
    strip.alpha_composite(cell, (i * S, 0))
strip.save(ROOT / 'chars' / f'{name}_walk_{d}.png', optimize=True)
print(name, d, 'k=%.3f' % k)
