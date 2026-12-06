# 퍼즐 오브젝트 12개: env/y00~y11.png(PixelLab "각 항목 설명" 세트, 48px) → art/tex/pz_<퍼즐 id>.png (그대로 복사, 48×48 투명 배경)
# 순서: 저울 크로키북 〈경고〉 탈출문 온도계 약장 열쇠함 지구본 조종기 채점표 모래병 수행카드
import shutil, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
IDS = ["f1b", "f1a", "r1", "r2", "f2a", "f2b", "f4a", "f3a", "f3b", "f3c", "f4b", "f4c"]
for i, pid in enumerate(IDS):
    shutil.copy(ROOT / f"dev/pixellab/env/y{i:02d}.png", ROOT / f"art/tex/pz_{pid}.png")
