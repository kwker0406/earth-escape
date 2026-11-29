# 8번 걷기 원본(walk/<원본>_walk_<방향>_<0..7>.png)에도 proportion.py와 같은 몸 비율 보정을 적용 → walk/<저장>_walk_<방향>_<0..7>.png
# 사용: python3 squash_walk.py delinq delinqp [머리비율=0.43]   (머리 높이는 서 있는 그림 <원본>_south.png에서 잼. 장마다 머리 위치가 달라도 정수리 기준으로 자름)
import sys, pathlib
from PIL import Image
from mouthfix import face
src, dst = sys.argv[1:3]; target = float(sys.argv[3]) if len(sys.argv) > 3 else 0.43
H = pathlib.Path(__file__).resolve().parent
f = Image.open(H / f'{src}_south.png').convert('RGBA'); x0, y0, x1, y1 = f.getbbox(); head = sorted(face(f))[-1] - y0 + 1
new_body = round(head / target) - head
for p in sorted((H / 'walk').glob(f'{src}_walk_*_*.png')):
    im = Image.open(p).convert('RGBA'); bx0, by0, bx1, by1 = im.getbbox(); cut = by0 + head
    top = im.crop((0, by0, im.width, cut)); low = im.crop((0, cut, im.width, by1)).resize((im.width, new_body), Image.NEAREST)
    out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(top, (0, by0)); out.alpha_composite(low, (0, by0 + head))
    out.save(H / 'walk' / p.name.replace(src, dst, 1))
print('ok', head, new_body)
