# PixelLab 원본(env/*.png, 64×64) → 게임용 작은 그림(art/tex/*.png). 실행: python3 dev/pixellab/build_tex.py
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ENV = f"{HERE}/env"; OUT = os.path.join(HERE, "..", "..", "art", "tex"); os.makedirs(OUT, exist_ok=True)
def box(im, w, h): # 면적 평균으로 줄이되 반투명 가장자리는 선명하게(알파 문턱)
    p = im.convert("RGBa").resize((w, h), Image.BOX).convert("RGBA")
    px = p.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]; px[x, y] = (r, g, b, 255 if a >= 110 else 0)
    return p
def obj(name, out, maxh=29, maxw=30, scale=None, flip=False):  # 물건: 알파 영역만 잘라 줄이고 32×32 칸 아래쪽에 놓음
    im = Image.open(f"{ENV}/{name}.png").convert("RGBA"); im = im.crop(im.getbbox())
    s = scale or min(maxh / im.height, maxw / im.width, 0.5)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    sm = box(im, max(1, round(im.width * s)), max(1, round(im.height * s)))
    cv = Image.new("RGBA", (32, 32), (0, 0, 0, 0)); cv.paste(sm, ((32 - sm.width) // 2, 31 - sm.height), sm); cv.save(f"{OUT}/{out}.png")
for n, o in [("o00", "statue_0"), ("o14", "statue_1"), ("o07", "statue_2"), ("o06", "statue_3"), ("o10", "statue_4"), ("o11", "plinth"), ("o05", "panel"), ("o01", "easel"), ("o12", "easel_1"), ("o03", "pile_0")]:
    obj(n, o)
obj("o03", "pile_1", flip=True)
def board(name, out):  # 가로 칠판 → 세로로 눕히고(받침이 오른쪽) 폭 22칸으로 줄임
    im = Image.open(f"{ENV}/{name}.png").convert("RGBA"); im = im.crop(im.getbbox()).rotate(90, expand=True)
    h = round(im.height * 22 / im.width); box(im, 22, h).save(f"{OUT}/{out}.png")
for n, o in [("c10", "board_0"), ("c01", "board_1"), ("c11", "board_2")]:
    board(n, o)
def wall(name, out):  # 벽 앞면: 위쪽 어두운 띠를 빼고 아래 48줄을 32×24로
    im = Image.open(f"{ENV}/{name}.png").convert("RGBA"); px = im.load()
    y0 = next(y for y in range(64) if px[32, y][3] and sum(px[32, y][:3]) > 300)  # 밝아지기 시작하는 줄 = 회벽 시작
    im = im.crop((0, 0, 64, 64)); bot = max(y for y in range(64) if px[32, y][3]) + 1
    face = im.crop((0, max(y0, bot - 48), 64, bot)); face = face.resize((64, 48), Image.NEAREST) if face.height != 48 else face
    face.convert("RGB").resize((32, 24), Image.BOX).save(f"{OUT}/{out}.png")
for n, o in [("w00", "wall_0"), ("w01", "wall_1"), ("w08", "wall_2")]:
    wall(n, o)

# 필드 단서 물건(k): 책상 위에 놓일 작은 그림 16×16 정도로 줄임. 가장자리 선명하게
def clue(name, out, target=18):
    im = Image.open(f"{ENV}/{name}.png").convert("RGBA"); im = im.crop(im.getbbox())
    s = target / max(im.width, im.height)
    sm = box(im, max(1, round(im.width * s)), max(1, round(im.height * s)))
    cv = Image.new("RGBA", (32, 32), (0, 0, 0, 0)); cv.paste(sm, ((32 - sm.width) // 2, (32 - sm.height) // 2), sm); cv.save(f"{OUT}/{out}.png")
for i in range(16):
    clue("p00", "clue_7", 10) if i == 7 else clue(f"k{i:02d}", f"clue_{i}")
# UI 아이콘(이모지 대신): 알파 영역만 잘라 24px 정사각 캔버스에 맞춤
ICONS = ["lock", "unlock", "keypad", "lever", "bag", "magnifier", "map", "bulb", "battery", "puzzle", "star", "flashlight", "key", "check", "note", "drawer"]
for i, nm in enumerate(ICONS):
    im = Image.open(f"{ENV}/u{i:02d}.png").convert("RGBA"); im = im.crop(im.getbbox())
    s = 24 / max(im.width, im.height); sm = box(im, max(1, round(im.width * s)), max(1, round(im.height * s)))
    cv = Image.new("RGBA", (24, 24), (0, 0, 0, 0)); cv.paste(sm, ((24 - sm.width) // 2, (24 - sm.height) // 2), sm); cv.save(f"{OUT}/ic_{nm}.png")

ICONS2 = ["statue", "board", "thermo", "speaker", "mute", "question", "cross", "door", "flask", "bubble", "zzz", "frame", "card", "hand", "megaphone", "stairs"]
for i, nm in enumerate(ICONS2):
    im = Image.open(f"{ENV}/v{i:02d}.png").convert("RGBA"); im = im.crop(im.getbbox())
    s = 24 / max(im.width, im.height); sm = box(im, max(1, round(im.width * s)), max(1, round(im.height * s)))
    cv = Image.new("RGBA", (24, 24), (0, 0, 0, 0)); cv.paste(sm, ((24 - sm.width) // 2, (24 - sm.height) // 2), sm); cv.save(f"{OUT}/ic_{nm}.png")

# 3차 아이콘(x00~x15, "각 항목 설명" 켠 PixelLab 세트): 알림·HUD용
ICONS3 = ["siren", "eyes", "locker", "globe", "flag", "scientist", "stopwatch", "hourglass", "party", "pause", "steth", "warn", "trophy", "ghost"]
for i, nm in enumerate(ICONS3):
    im = Image.open(f"{ENV}/x{i:02d}.png").convert("RGBA"); im = im.crop((8, 14, 42, 45) if nm == "siren" else im.getbbox())  # 사이렌은 빛살을 잘라 본체를 크게
    s = 24 / max(im.width, im.height); sm = box(im, max(1, round(im.width * s)), max(1, round(im.height * s)))
    cv = Image.new("RGBA", (24, 24), (0, 0, 0, 0)); cv.paste(sm, ((24 - sm.width) // 2, (24 - sm.height) // 2), sm); cv.save(f"{OUT}/ic_{nm}.png")
