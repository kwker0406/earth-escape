# 7번(buzz)을 5번(shaggy) 교복으로 통일: 몸(턱 아래)은 5번, 머리(턱 위: 스포츠머리·얼굴)는 7번 서 있는 그림을 붙임.
# 서 있는 그림 4방향 → buzz2_<방향>.png, 걷기 원본 8장×(south·east·north) → walk/buzz2_walk_<방향>_<0..7>.png  (그 뒤 fit.py / walkfit.py 로 buzz2 → buzz)
# 머리를 한 장으로 고정해 붙이므로 걷는 동안 얼굴이 흔들리지 않는다. 머리 높이(정수리~턱)는 두 캐릭터 모두 같은 값(HEAD)을 쓴다.
import sys, pathlib
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; HEAD = 38; ROW = 10   # ROW: 턱 아래 몇 줄에서 몸통 가운데를 잴지
def cx(im, y, x0=0):   # y줄에서 칠해진 칸의 가운데 x
    xs = [x for x in range(im.width) if im.getpixel((x, y))[3]]; return (min(xs) + max(xs)) / 2
def swap(body, head, hbody, hhead, flip=False):
    """body 그림의 턱 위를 head 그림의 턱 위로 바꿈. hbody/hhead: 각 그림의 턱 줄 y."""
    cut_b = body.getbbox()[1] + HEAD; cut_h = head.getbbox()[1] + HEAD
    dx = round(cx(body, cut_b + ROW) - cx(head, cut_h + ROW)); dy = cut_b - cut_h
    out = body.copy(); out.paste((0, 0, 0, 0), (0, 0, out.width, cut_b))
    top = head.crop((0, 0, head.width, cut_h)); out.alpha_composite(top, (dx, dy)); return out
stand = {d: Image.open(H / f'{n}_{d}.png').convert('RGBA') for d in ['south', 'north', 'east', 'west'] for n in ['buzz']}
for d in ['south', 'north', 'east', 'west']:
    b = Image.open(H / f'shaggy_{d}.png').convert('RGBA'); swap(b, stand[d], 0, 0).save(H / f'buzz2_{d}.png')
for d in ['south', 'north', 'east']:
    for i in range(8):
        b = Image.open(H / 'walk' / f'shaggy_walk_{d}_{i}.png').convert('RGBA')
        big = Image.new('RGBA', b.size, (0, 0, 0, 0)); head = Image.new('RGBA', b.size, (0, 0, 0, 0)); head.alpha_composite(stand[d], (0, 0))
        swap(b, head, 0, 0).save(H / 'walk' / f'buzz2_walk_{d}_{i}.png')
print('ok')
