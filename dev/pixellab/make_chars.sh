#!/bin/bash
# 캐릭터 그림을 원본(PixelLab)에서 다시 만든다. dev/setup.sh 를 먼저 한 번 돌릴 것. 결과: chars/<이름>_<방향>.png
set -e; cd "$(dirname "$0")"
for n in bob long; do python3 fit.py $n $n; done                          # 1·2번: 원본 그대로 크기만 맞춤
for n in braid perm; do python3 eyefix.py $n && python3 fit.py ${n}_eye $n; done   # 3·6번: 앞모습 두 눈 크기를 맞춘 뒤
python3 -c "                                                                  # 5번: 안경 렌즈 때문에 눈빛이 없음 → 앞모습 두 눈에 흰 눈빛 2칸씩
from PIL import Image
for d in ['south', 'north', 'east', 'west']:
    im = Image.open(f'shaggy_{d}.png').convert('RGBA')
    if d == 'south':
        for x, y in [(54, 48), (54, 49), (65, 48), (65, 49)]: im.putpixel((x, y), (250, 250, 252, 255))
    im.save(f'shaggy_lit_{d}.png')" && python3 fit.py shaggy_lit shaggy          # 1·2·3·7·5·6번: 원본 그대로 크기만 맞춤
python3 fit.py vest blond                                                   # 4번(2026-11-29 최종): PixelLab 2번 캐릭터의 '새 상태'(금발·파란 눈·네이비 니트 조끼·흰 소매, id 787ff044-a21d-4fe1-86e8-4c3fd9ca149a)를 받아 vest_*·walk/vest_walk_*로 저장. 앞서 만든 recolor_girl.py(girl4)는 쓰지 않음. 이전 PixelLab 생성본 blond2는 그림체가 달라 쓰지 않음(2026-11-29, 128px 금발 생머리·흰 셔츠·빨간 끈 넥타이. id 98a3766b-a0de-4a32-ab12-d4392fff5d63)
python3 proportion.py delinq delinqp && python3 fit.py delinqp dandy         # 8번: PixelLab 새로 생성(금발·빨간 넥타이·소매 걷은 셔츠, id aa6c425a-9da1-4412-af9b-4cfc7eb2e61f). 몸이 길어 머리 아래를 세로로 줄여 머리:키 = 43%로 맞춤
# 4·8번 걷기: for n in blond2:blond delinqp:dandy; do ...walkfit (8번은 python3 squash_walk.py delinq delinqp 먼저, 원본 프레임은 walk/delinq_walk_*)
for d in south east north; do python3 walkfit.py vest blond $d; python3 walkfit.py delinqp dandy $d; done
# 걷기 8장(PixelLab V3 Walking, 방향당 2~3회): walk/<원본>_walk_<방향>_<0..7>.png → chars/<이름>_walk_<방향>.png. sprites.js CHARS에 walk: "dur" 처럼 방향을 적음(왼쪽은 오른쪽을 뒤집음)
for n in shaggy perm bob long braid; do for d in south east north; do python3 walkfit.py $n $n $d; done; done
# 7번(2026-11-29): 5번 교복으로 통일 = 몸(턱 아래)은 5번 shaggy, 머리는 7번 buzz 원본. 걷기는 5번 걷기 몸에 7번 머리를 고정해 붙임
python3 swap_head.py && python3 fit.py buzz2 buzz && for d in south east north; do python3 walkfit.py buzz2 buzz $d; done
