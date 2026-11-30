# 도트 틀(9분할 테두리 그림) 만들기: 칠판 나무틀, 단서 종이 7종, 어두운 창틀. 결과는 art/ui/*.png (python3 dev/pixellab/ui_frames.py)
from PIL import Image
import os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "art", "ui"); os.makedirs(OUT, exist_ok=True)
def hexc(s): s = s.lstrip("#"); return tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
def ring(name, W, H, sl, sr, st, sb, layers, fill=None, notch=True):
    """layers: 바깥→안쪽 (색, 두께). 가장자리에서 떨어진 거리로 색을 정하고, 모서리 한 점은 비워 계단 모양으로."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()
    for y in range(H):
        for x in range(W):
            e = min(x, W - 1 - x, y, H - 1 - y); acc = 0
            for col, th in layers:
                if e < acc + th: px[x, y] = hexc(col); break
                acc += th
            else:
                if fill: px[x, y] = hexc(fill)
    if notch:
        for (x, y) in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]: px[x, y] = (0, 0, 0, 0)
    im.save(f"{OUT}/{name}.png")
# 칠판 나무틀: 왼쪽·오른쪽·위 6점, 아래(분필 받침) 9점. 가운데는 짙은 초록
def board():
    W, H, s, b = 18, 21, 6, 9; im = Image.new("RGBA", (W, H), hexc("#1f3d2c")); px = im.load()
    for y in range(H):
        for x in range(W):
            if x < s or x >= W - s or y < s or y >= H - b: px[x, y] = hexc("#8a5f3a")
    for x in range(W):                      # 위: 밝은 줄, 안쪽 홈
        for y in range(H):
            if y == 1 and 1 <= x < W - 1: px[x, y] = hexc("#b88a58")
            if y == s - 1 and s - 1 <= x < W - s + 1: px[x, y] = hexc("#2c2010")
    for y in range(H):
        if 1 <= y < H - 1 and y < H - b + 1:
            px[1, y] = hexc("#b88a58") if y < H - b else px[1, y]
            px[W - 3, y] = hexc("#6e4a2a") if y < H - b else px[W - 3, y]
            px[s - 1, y] = hexc("#2c2010") if 5 <= y < H - b + 1 else px[s - 1, y]
            px[W - s, y] = hexc("#2c2010") if 5 <= y < H - b + 1 else px[W - s, y]
    for y in range(H - b, H):               # 분필 받침: 밝은 윗면, 몸통, 그늘
        for x in range(W): px[x, y] = hexc("#9a7048")
        if y == H - b: 
            for x in range(W): px[x, y] = hexc("#2c2010")
        if y == H - b + 1:
            for x in range(W): px[x, y] = hexc("#c9a06a")
        if y >= H - 3:
            for x in range(W): px[x, y] = hexc("#6e4a2a")
    for x in range(W): px[x, H - 1] = hexc("#2a1808")
    for y in range(H): px[0, y] = hexc("#2a1808"); px[W - 1, y] = hexc("#2a1808")
    for x in range(W): px[x, 0] = hexc("#2a1808")
    for (x, y) in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]: px[x, y] = (0, 0, 0, 0)
    for (x, y) in [(2, 3), (W - 3, 3)]: px[x, y] = hexc("#d8d0c0")   # 위 모서리 못
    im.save(f"{OUT}/board.png")
board()
# 종이: 8×8, 3점 테두리(바깥 윤곽 1 + 종이색 2). 가운데는 비워 CSS 종이색이 보이게
PAPER = {"note": "#ebe1c4", "index": "#e9e6d6", "sketch": "#e2dfd2", "form": "#efeadd", "label": "#e3d39a"}
for k, c in PAPER.items(): ring(f"paper_{k}", 8, 8, 3, 3, 3, 3, [("#1c1409", 1), (c, 2)])
ring("paper_plaque", 8, 8, 3, 3, 3, 3, [("#0d0f14", 1), ("#7d838f", 1), ("#454a55", 1)])
# 어두운 창틀(가방 칸·카드): 10×10, 4점
ring("panel", 10, 10, 4, 4, 4, 4, [("#0b0912", 1), ("#4a4068", 1), ("#2c2640", 1), ("#221d30", 1)], fill="#221d30")
# 알림·정답·오답 창틀(panel과 같은 모양, 테두리 색만 다름)
ring("panel_red", 10, 10, 4, 4, 4, 4, [("#0b0912", 1), ("#d04545", 1), ("#7a2020", 1), ("#4a1418", 1)], fill="#4a1418")
ring("panel_ok", 10, 10, 4, 4, 4, 4, [("#0b0912", 1), ("#5ad19a", 1), ("#2a6a4a", 1), ("#10261c", 1)], fill="#10261c")
ring("panel_gold", 10, 10, 4, 4, 4, 4, [("#0b0912", 1), ("#e8c870", 1), ("#8a6a30", 1), ("#2a2238", 1)], fill="#2a2238")
ring("paper_whisper", 8, 8, 3, 3, 3, 3, [("#0b0912", 1), ("#6b5a8a", 1), ("#3a3052", 1)], fill="#1d1830")
