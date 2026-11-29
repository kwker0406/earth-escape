# PixelLab V3 걷기는 장마다 다시 그려서 입이 열렸다 닫혔다 함(뻐끔거림)
# → 얼굴 아래쪽 띠(코·입, 눈 아래~턱 위)를 입이 가장 작게 닫힌 장에서 가져와 모든 장에 붙임. 눈 깜빡임은 그대로 둠
# walkfit.py가 앞·옆 방향에서 부름. 원본 프레임 파일은 바꾸지 않음
# EYE: 기준 장에서 두 눈 모양이 다른 경우, 화면 왼쪽 눈(x0~x1, y0~y1)을 거울축(ax: x → ax - x)으로 뒤집어 오른쪽 눈에 덮음
REF = {('shaggy', 'south'): 0, ('girl4', 'south'): 1, ('boy7', 'east'): 7}                              # 기준 장을 직접 고른 경우(5번: 자동으로 고른 장이 찡그린 입)
EYEBOX = {('bob', 'south'): (0, (46, 92), (47, 69)), ('blond2', 'south'): (0, (56, 82), (45, 58)), ('delinqp', 'south'): (0, (55, 79), (48, 61)), ('girl4', 'south'): (1, (51, 76), (48, 62)), ('girl4', 'east'): (2, (63, 79), (49, 63)), ('perm', 'south'): (0, (56, 68), (55, 62))}   # 1번: 눈 깜박임(안경이 눈꺼풀처럼 접힘) → 눈 뜬 장(번호)의 눈·안경 상자를 모든 장에 덮음. (기준 장, (x0, x1), (y0, y1))
EYE = {('buzz', 'south'): (6, (52, 60), (42, 49), 127)}   # 7번: 오른쪽 눈에 큰 흰 덩어리·빨간 점 → 왼쪽 눈을 뒤집어 씀
from PIL import Image, ImageChops
BAND = 0.45   # 턱에서 머리 높이(정수리~턱)의 이 비율만큼 위까지 = 눈·코·입이 든 얼굴 띠
def skin(c): return c[3] and c[0] > 180 and c[0] > c[2] + 30 and c[1] > 120
def face(f):
    """머리 부분의 피부 덩어리(20칸 이상) 중 가장 아래로 내려온 것 = 턱까지 이어진 얼굴(안경테가 이마·뺨을 나눠도 됨). {y: (x0, x1)}"""
    px = f.load(); x0, y0, x1, y1 = f.getbbox(); hy1 = y0 + int((y1 - y0) * 0.5)
    cand = {(x, y) for y in range(y0, hy1) for x in range(x0, x1) if skin(px[x, y])}
    best = []
    while cand:
        todo = [cand.pop()]; comp = []
        while todo:
            x, y = todo.pop(); comp.append((x, y))
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in cand: cand.remove(q); todo.append(q)
        if len(comp) >= 20 and (not best or max(y for x, y in comp) > max(y for x, y in best)): best = comp
    rows = {}
    for x, y in best: a, b = rows.get(y, (x, x)); rows[y] = (min(a, x), max(b, x))
    return rows
def band(f):
    rows = face(f); ys = sorted(rows); top = int(ys[-1] - (ys[-1] - f.getbbox()[1]) * BAND)
    wide = max(rows.values(), key=lambda r: r[1] - r[0])            # 안경테에 끊긴 눈 줄은 얼굴의 가장 넓은 폭을 씀
    return {(x, y) for y in range(top, ys[-1]) for x in range(rows.get(y, wide)[0] + 1, rows.get(y, wide)[1])}  # 턱 윤곽·옆 윤곽은 빼고
def shift(ref, f):
    x0, y0, x1, y1 = f.getbbox(); box = (x0, y0, x1, y0 + int((y1 - y0) * 0.5)); best = None
    for dy in range(-4, 5):
        for dx in range(-4, 5):
            s = Image.new('RGBA', ref.size); s.alpha_composite(ref, (dx, dy))
            d = sum(ImageChops.difference(s.crop(box), f.crop(box)).convert('L').get_flattened_data())
            if best is None or d < best[0]: best = (d, dx, dy)
    return best[1:]
def fix(frames, key=None):
    bands = [band(f) for f in frames]
    open_px = [sum(not skin(f.getpixel(p)) for p in b) for f, b in zip(frames, bands)]
    r = sorted(range(len(frames)), key=lambda i: open_px[i])[(len(frames) - 1) // 2]   # 입 크기가 중간(조금 작은 쪽)인 장: 크게 벌린 입·입이 안 보이는 장을 피함
    if key in REF: r = REF[key]
    if key in EYE:
        r, (x0, x1), (y0, y1), ax = EYE[key]; ref = frames[r].copy(); src = frames[r].load()
        for y in range(y0, y1):
            for x in range(x0, x1): ref.putpixel((ax - x, y), src[x, y])
        frames = frames[:r] + [ref] + frames[r + 1:]
    ref, out = frames[r], []
    rp = ref.load()
    for i, f in enumerate(frames):
        if i == r: out.append(f); continue
        dx, dy = shift(ref, f); g = f.copy(); gp = g.load()
        for x, y in bands[r]:
            X, Y = x + dx, y + dy
            if (X, Y) in bands[i] or skin(gp[X, Y]) or not skin(rp[x, y]): gp[X, Y] = rp[x, y]
        out.append(g)
    if key in EYEBOX:   # 눈 상자 덮기: 머리 흔들림(dx, dy)만큼 옮겨서 기준 장의 눈·안경을 그대로 붙임
        e, (x0, x1), (y0, y1) = EYEBOX[key]; src = frames[e].load()
        for i, g in enumerate(out):
            if i == e: continue
            dx, dy = shift(frames[e], frames[i]); gp = g.load()
            for y in range(y0, y1):
                for x in range(x0, x1): gp[x + dx, y + dy] = src[x, y]
    return out

if __name__ == '__main__':   # 자체 점검: 고친 뒤 모든 장의 입 띠가 기준 장과 같아야 함
    import pathlib
    W = pathlib.Path(__file__).resolve().parent / 'walk'
    fr = [Image.open(W / f'bob_walk_south_{i}.png').convert('RGBA') for i in range(8)]; fx = fix(fr)
    n = [sum(not skin(f.getpixel(p)) for p in band(f)) for f in fx]
    assert max(n) - min(n) <= 2 and min(n) > 0, n   # 모두 같은 입, 그리고 입이 보여야 함
    print('ok', n)
