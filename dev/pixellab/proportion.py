# 8번 새 후보(delinq)의 몸 비율을 다른 캐릭터(머리:키 ≈ 43%)에 맞춤: 머리(정수리~턱)는 그대로, 그 아래만 세로로 줄임
# 사용: python3 proportion.py <원본 이름> <저장 이름> [머리비율=0.43]  → <저장 이름>_<방향>.png (fit.py에 넣을 원본)
import sys
from PIL import Image
from mouthfix import face
src, dst = sys.argv[1:3]; target = float(sys.argv[3]) if len(sys.argv) > 3 else 0.43
f = Image.open(f'{src}_south.png').convert('RGBA'); x0, y0, x1, y1 = f.getbbox(); head = sorted(face(f))[-1] - y0 + 1; total = y1 - y0
body = total - head; new_body = round(head / target) - head; print('머리', head, '몸', body, '→', new_body)
for d in ['south', 'north', 'east', 'west']:
    im = Image.open(f'{src}_{d}.png').convert('RGBA'); bx0, by0, bx1, by1 = im.getbbox(); cut = by0 + head
    top = im.crop((0, by0, im.width, cut)); low = im.crop((0, cut, im.width, by1))
    low = low.resize((low.width, new_body), Image.NEAREST)      # 칸을 지우듯 줄여 선을 또렷하게 유지
    out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(top, (0, by0)); out.alpha_composite(low, (0, by0 + head))
    out.save(f'{dst}_{d}.png')
