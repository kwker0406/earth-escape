# 4번(2026-11-29 사용자 요청): 2번(long, 검은 긴 생머리·블레이저) 그림을 모든 프레임에서 → 금발 + 파란 눈 + 블레이저를 벗은 니트 조끼(소매는 흰 셔츠)
# 서 있는 그림 4방향(long_<방향>.png → girl4_<방향>.png)과 걷기 원본(walk/long_walk_<방향>_<n>.png → walk/girl4_walk_<방향>_<n>.png)에 같은 규칙을 씀.
# 규칙은 색과 위치(정수리 기준)로만 정해서 128/136/140칸 어느 캔버스에도 맞는다. 사용: python3 recolor_girl.py [stand|walk|all]
import sys, math, pathlib
from PIL import Image
H = pathlib.Path(__file__).resolve().parent
def lerp(ramp, t):
    t = max(0, min(1, t)) * (len(ramp) - 1); i = min(int(t), len(ramp) - 2); f = t - i
    return tuple(round(a + (b - a) * f) for a, b in zip(ramp[i], ramp[i + 1]))
GOLD = [(70, 40, 18), (128, 82, 32), (190, 135, 50), (228, 182, 82), (248, 222, 140), (255, 244, 200)]
BLUE = [(14, 30, 96), (30, 64, 160), (52, 110, 214), (110, 170, 240)]                       # 눈: 어두운 파랑 → 밝은 파랑
VEST = [(96, 72, 48), (138, 106, 72), (176, 142, 100), (206, 176, 132), (226, 202, 160)]    # 니트 조끼: 카멜 베이지
SHIRT = [(120, 124, 140), (190, 195, 210), (226, 229, 237), (246, 247, 250), (255, 255, 255)]  # 소매(와이셔츠)
L = lambda c: (c[0] + c[1] + c[2]) / 3
def hair(r, g, b): return r < 135 and g < 105 and b <= r + 8 and 6 <= r - g <= 40 and r - b <= 35 and r + g + b > 70
def navy(r, g, b): return b > r + 10 and b > g + 5
def skin(c): return c[0] > 180 and c[0] > c[2] + 30 and c[1] > 120
def white(c): return min(c[:3]) > 165 and max(c[:3]) - min(c[:3]) < 30
STAND_EYE = {'south': [(50, 55, 45, 53), (65, 71, 45, 53)], 'east': [(62, 70, 46, 54)], 'west': [(49, 58, 46, 53)], 'north': []}   # 서 있는 그림: 눈 자리(x0,x1,y0,y1) — 칸 위에서 직접 잰 값
WALK_EYE = {'south': [(51, 58, 49, 56), (67, 75, 49, 57)], 'east': [(66, 74, 50, 60)], 'north': []}                              # 걷기 1번 장 기준(다른 장은 shift로 옮김)
def eyes(im, boxes, off=(0, 0)):
    """눈 상자 안에서 살색·흰 눈빛·검은 윤곽이 아닌 어두운 갈색 칸 = 눈동자. [(x, y)]"""
    px = im.load(); out = set()
    for x0, x1, y0, y1 in boxes:
        for y in range(y0 + off[1], y1 + off[1] + 1):
            for x in range(x0 + off[0], x1 + off[0] + 1):
                c = px[x, y]
                if c[3] and 22 < L(c) < 110 and c[0] >= c[2] and not skin(c) and not white(c): out.add((x, y))
    return out
def hands(im, top):
    px = im.load(); S = {(x, y) for y in range(top + 56, top + 74) for x in range(im.width) if px[x, y][3] and skin(px[x, y])}
    seen, out = set(), []
    for p in sorted(S):
        if p in seen: continue
        st, g = [p], []; seen.add(p)
        while st:
            q = st.pop(); g.append(q)
            for n in ((q[0] + 1, q[1]), (q[0] - 1, q[1]), (q[0], q[1] + 1), (q[0], q[1] - 1)):
                if n in S and n not in seen: seen.add(n); st.append(n)
        if len(g) >= 4: out.append((sum(a for a, b in g) / len(g), sum(b for a, b in g) / len(g)))
    return out
def segdist(p, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay; t = max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy or 1)))
    return math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)
def recolor(im, side, boxes, off=(0, 0)):
    px = im.load(); src = im.copy().load(); top = im.getbbox()[1]; vest_bot = top + 69
    eye = eyes(im, boxes, off)
    body = [(x, y) for y in range(top + 40, vest_bot) for x in range(im.width) if src[x, y][3] and navy(*src[x, y][:3])]
    cx = sum(x for x, y in body) / max(1, len(body)); segs = []
    for hx, hy in hands(im, top):
        sx = hx + (3 if hx < cx else -3) if side in ('south', 'north') else cx
        segs.append(((sx, top + 44), (hx, hy)))
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = src[x, y]
            if not a: continue
            if (x, y) in eye: px[x, y] = lerp(BLUE, (L((r, g, b)) - 26) / 55) + (a,)
            elif y < top + 80 and hair(r, g, b): px[x, y] = lerp(GOLD, (L((r, g, b)) - 25) / 90) + (a,)
            elif y < vest_bot and navy(r, g, b) and any(segdist((x, y), a, b2) <= 4.6 for a, b2 in segs): px[x, y] = lerp(SHIRT, (L((r, g, b)) - 22) / 75) + (a,)
            elif y < vest_bot and navy(r, g, b): px[x, y] = lerp(VEST, (L((r, g, b)) - 22) / 75) + (a,)
    return im
if __name__ == '__main__':
    import mouthfix
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what in ('stand', 'all'):
        for d in ['south', 'north', 'east', 'west']:
            recolor(Image.open(H / f'long_{d}.png').convert('RGBA'), d, STAND_EYE[d]).save(H / f'girl4_{d}.png')
    if what in ('walk', 'all'):
        for d in ['south', 'north', 'east']:
            fr = [Image.open(H / 'walk' / f'long_walk_{d}_{i}.png').convert('RGBA') for i in range(8)]
            for i, f in enumerate(fr):
                off = mouthfix.shift(fr[1], f) if WALK_EYE[d] else (0, 0)
                recolor(f.copy(), d, WALK_EYE[d], off).save(H / 'walk' / f'girl4_walk_{d}_{i}.png')
