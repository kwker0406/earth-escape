# 과학실의 그림자: 보충의 밤 — 인수인계 (2026-11-29)

새 대화에서 이 문서 하나만 읽으면 바로 이어서 작업할 수 있게 적었다.
이 문서는 두 곳에 같은 내용으로 있다: 프로젝트 문서 `claude/인수인계_과학실의그림자.md`, 저장소 `dev/HANDOFF.md`.

## 1. 무엇인가

- 예술고 통합과학 "지구 환경의 변화" 단원용 **멀티 방탈출 웹 게임**. 한밤의 학교에서 팀(최대 5명)이 단서를 모아 퍼즐을 풀고 현관으로 탈출한다. 보충쌤(괴물)에게 잡히면 보충실에 갇힌다.
- 학생은 휴대폰으로, 선생님은 노트북으로 접속한다. 예상 규모는 6팀 × 5명 = 30명.
- 사용자: 이 학교 교사(생명과학·통합과학, 고1 미술과 담임). 코딩 초보. 직접 플레이해 보고 고칠 점을 말해 주면 Claude가 구현·시험·배포한다.

## 2. 어디에 있나

| 무엇 | 위치 |
|---|---|
| 게임 저장소 | GitHub `kwker0406/earth-escape` (main에 push → GitHub Pages가 1~2분 안에 반영) |
| 학생 주소 | https://kwker0406.github.io/earth-escape/ |
| 선생님 주소 | https://kwker0406.github.io/earth-escape/teacher.html |
| Firebase | Realtime Database, 프로젝트 `mini-game-f56d8`. 경로 `sessions`·`classes`·`codes` |
| Firebase 규칙 | **다른 저장소** `kwker0406/class-games`의 `database.rules.json`. 규칙 배포는 그 저장소만 한다 |
| 시험·도구 | 게임 저장소의 `dev/` (`dev/test`, `dev/pixellab`) |
| 프로젝트 문서 | `escape-game/미니게임_지구환경_방탈출/` 아래 `sprites.js`, `tiles.js`, `tools/gen_maps.py` 등(참고용 사본. 원본은 저장소) |

## 3. 새 대화에서 시작하는 법

```bash
# 1) 저장소를 세션에 붙이고 받는다(add_repo: kwker0406/earth-escape, push 권한). 규칙을 바꿀 때만 class-games도.
# 2) 한 번만:
bash dev/setup.sh                 # dev/game → 저장소 맨 위로 연결(시험이 dev/game/… 을 찾음)
# 3) 고친 뒤:
python3 dev/test/check.py         # 통합 시험(브라우저 + 가짜 Firebase). 끝줄이 OK면 통과. 3~4분
for t in puzzles reach statues monsters minigames; do node dev/test/$t.test.mjs; done
python3 dev/test/perf.py          # 속도 시험(30명). 화면 그리기를 건드렸으면 꼭
# 4) 배포: 커밋 → push → Actions 끝날 때까지 확인
gh run list -R kwker0406/earth-escape -L 1 --json headSha,status,conclusion
```

- 게임 파일은 저장소 **맨 위**에 있다(`index.html`, `teacher.html`, `tiles.js`, `maps.js`, `puzzles.js`, `monsters.js`, `sprites.js`, `net.js`, `intro.js`, `minigames.js`, `audio.js`, `chars/`, `art/`, `fonts/`). 예전 작업 폴더(`/home/claude/escape_20261103/game`)는 이제 없다. 저장소에서 바로 고친다.
- `maps.js`는 손으로 고치지 않는다. `dev/test/gen_maps.py`를 고치고 돌리면 `maps.js`가 다시 만들어진다.
- 시험 화면 사진은 `dev/test/shots/`에 생긴다(저장소에는 안 올라감).

## 4. 꼭 지킬 것

**보안**
- 서비스 계정 열쇠(JSON)는 GitHub Secrets `FIREBASE_SERVICE_ACCOUNT`에만 있다. 사용자에게 보내 달라고 하지 않고, 파일로 만들지 않고, 채팅에 적지 않는다.
- 저장소의 `config.js`(실제 Firebase 설정)는 덮어쓰지 않는다.
- PixelLab 계정 페이지에는 비밀 API 키가 보인다. 어디에도 복사하지 않는다. 계정 만들기·비밀번호 입력·결제는 사용자가 한다.
- 사용자 이메일은 공개 저장소에 넣지 않는다(시험용 가짜 로그인은 `teacher@example.com`).
- `database.rules.json`에서 `sessions`·`classes`·`codes` 구역을 지우거나 바꾸면 게임이 멈춘다.

**커밋**
- 작성자는 `Claude <noreply@anthropic.com>` (`git -c user.name=Claude -c user.email=noreply@anthropic.com commit`). 개인 이메일로 push하면 거절된다.
- earth-escape, class-games 두 저장소에 push해도 된다고 사용자가 허락했다.

**그림·소리**
- 저작권 캐릭터를 그리지 않는다. 아오오니 음악을 따라 만들지 않는다. "좀비고"는 분위기만 참고한다.
- 교복의 빨간 리본은 "빨간 끈을 리본 모양으로 묶은 넥타이"다. 진짜 리본을 달지 않는다.
- 학생이 입력한 글(닉네임 등)은 `textContent`로만 화면에 넣는다.

**말하기(사용자 선호)**
- 항상 한국어, 짧은 문장. 영어 답을 싫어한다.
- 주장에는 [사실]/[추측]/[의견] + 확신도(높음/중간/낮음) + 이유 한 줄.
- 계획·초안에는 빠진 점·위험부터 짚고, 대안 2~3개와 추천안.
- 요청이 모호하면 질문 1~3개 먼저.
- 고친 것이 있으면 끝에 "자체 점검: ..." 한 줄. 끝에 "확인하지 않은 것"도 적는다.
- 가장 작은 변경으로 끝낸다(요청하지 않은 기능은 넣지 않는다).

## 5. 지금 상태

### 캐릭터 8명 (`sprites.js`의 `CHARS`, 그림은 `chars/<png>_{south,north,east,west}.png`, 128×128)

| 번호 | 이름 | 그림 | 만든 방법 |
|---|---|---|---|
| 1 | 보브 안경(여) | `bob` | PixelLab 생성 |
| 2 | 긴 생머리(여) | `long` | PixelLab 생성 |
| 3 | 땋은 머리(여) | `braid` | PixelLab 생성 |
| 4 | 금발 생머리(여) | `blond` | 2번을 고침: 머리 금발, 블레이저 → 흰 와이셔츠(옷깃·앞단·단추·사선 소매 끝·팔 구분선). `shirt2.py` |
| 5 | 더벅머리 안경(남) | `shaggy` | PixelLab 생성 |
| 6 | 파마머리(남) | `perm` | PixelLab 생성(2026-11-16). 곱슬보다는 부스스한 머리에 가깝다 |
| 7 | 스포츠머리(남) | `buzz` | PixelLab 생성 |
| 8 | 금발 댄디컷(남) | `dandy` | 5번의 몸·머리(금발) + 7번 얼굴(안경 없음). `compose_boy2.py`. 왼쪽 보는 머리는 오른쪽 것을 뒤집음 |

- 전체를 원본에서 다시 만들기: `bash dev/pixellab/make_chars.sh` (결과가 지금 `chars/`와 똑같이 나오는 것을 확인함).
- 3·6번 앞모습은 눈 크기를 맞췄다(`eyefix.py`: 한쪽 눈을 거울처럼 뒤집어 덮음). 5번은 눈빛(흰 점)을 더했다.
- 선생님(보충쌤) 그림은 예전 48×48 그대로.

### 걷기 동작 (2026-11-21~29)

- 1·2·3·5·6·7번: PixelLab V3 Walking으로 앞(south)·뒤(north)·오른쪽(east) 8장씩. 왼쪽은 오른쪽을 뒤집는다. `sprites.js` CHARS에 `walk: "dur"`.
- 띠 그림: `chars/<이름>_walk_<방향>.png`(256×256 × 8장). 원본 8장은 `dev/pixellab/walk/<이름>_walk_<방향>_<0..7>.png`. `walkfit.py <원본> <이름> <방향>`이 서 있는 그림과 같은 배율·발 위치로 맞춘다.
- 게임: `walkFrame`이 8장을 돌린다(`WALK_MS 110`). 띠 그림을 읽는 동안에는 서 있는 그림을 보인다(캐릭터가 잠깐 사라지던 문제 해결).
- **얼굴 고정**(`mouthfix.py`, walkfit이 앞·옆에 자동 적용): V3는 장마다 새로 그려서 입이 뻐끔거리고 눈 음영이 바뀐다. 턱에서 머리 높이의 45%까지(눈·코·입) 한 장의 얼굴을 나머지 7장에 붙인다.
  - 기준 장은 자동 선택(입 크기가 중간인 장). `REF`로 직접 고를 수 있다(5번 앞모습은 0번 장: 웃는 입).
  - `EYE`: 7번 앞모습은 오른쪽 눈에 흰 덩어리·빨간 점이 있어 왼쪽 눈을 뒤집어 덮는다.
  - 자체 점검: `python3 dev/pixellab/mouthfix.py` → `ok`.
- **4·8번은 2026-11-29에 PixelLab(구독)으로 새로 만들어 걷기까지 연결함**(예전 합성·`walkpaste` 방식은 폐기):
  - 4번 `blond`: 원본 `blond2_*`(id 98a3766b-a0de-4a32-ab12-d4392fff5d63). `fit.py blond2 blond`, 걷기 `walkfit.py blond2 blond <방향>`.
  - 8번 `dandy`: 원본 `delinq_*`(id aa6c425a-9da1-4412-af9b-4cfc7eb2e61f, 금발·빨간 넥타이·소매 걷은 셔츠·흰 운동화, 사용자 확정 "얼굴은 새 그림 그대로"). 몸이 길어 머리 아래를 세로로 줄여 머리:키 43%에 맞춤(`proportion.py delinq delinqp`, 걷기는 `squash_walk.py delinq delinqp`) → `fit.py delinqp dandy`, `walkfit.py delinqp dandy <방향>`.
  - 3·4·8번 걷기 얼굴 고정: `mouthfix.py`의 `EYEBOX`(눈·안경 상자를 눈 뜬 한 장으로 덮음). 1번 안경이 눈꺼풀처럼 깜박이던 것도 이걸로 고침(`('bob','south')`).
  - 7번 `buzz`: 5번 교복으로 통일(2026-11-29 사용자 선택 "7번을 5번 옷으로"). `swap_head.py`가 5번 몸 + 7번 머리를 합성(서 있는 그림 + 걷기 8장×3방향). 걷기 손이 하얗게 보이는 것은 5번 걷기 원본에도 있는 현상(서 있는 그림 손은 살색).
  - PixelLab Tier 1은 **동시에 걷기 작업 3개까지**(4번 3방향이 끝나야 8번을 낼 수 있음). 한 방향 약 3분.
- 모의 실험: `node dev/test/simulate.mjs`(소요 시간), `ENGAGE=1 node dev/test/simulate.mjs`(5명 팀 4팀의 사람별 활동·기다림·보충실 시간). 가정값은 파일 위쪽 표.
- PixelLab 캐릭터 만드는 법(내장 브라우저): `/create-character` 글상자에 설명 → Create → Humanoid, Low Top-Down, 128px → Generate → 새 캐릭터의 `…/rotations/<방향>.png` 4장을 브라우저 안에서 data URL로 받아 저장(작업 환경에서는 직접 못 받음, 403) → `dev/pixellab/<이름>_<방향>.png` → `fit.py <이름> <이름>`.
  - **2026-11-26 확인: 무료 요금제는 새 캐릭터 128px가 잠김**(v3·Pro·Standard 모두 "Requires subscription", 64px까지). Create State(모습 바꾸기)는 128px지만 10~25회라 무료 하루 횟수를 넘음.
  - 기존 캐릭터 설명문(새로 만들 때 맞춰 쓸 것): 각 캐릭터 페이지 맨 위 글. 4번용 초안: "Cute chibi Korean high school girl student, RPG Maker style, … NO glasses. Long straight blonde golden hair … School uniform WITHOUT blazer: white long-sleeved collared dress shirt … thin red cord (string) tie knotted into a small bow shape … Navy pleated skirt, white knee socks, brown loafers." 8번은 7번 설명(`short black buzz cut … no glasses`)에서 머리만 "messy shaggy blonde golden hair".
- PixelLab 걷기 만드는 법: `/create-character/<id>/add-animation` → 8초 기다림 → **V3** 클릭(기본은 PixMiniMax) → Walking → 방향 라디오(800×600 화면 기준 South 62,397 / East 62,420 / North 62,443) → 화면으로 선택 확인 → `Generate in Background`(find로 찾아 scroll_to 후 클릭). 방향당 3회. 무료는 동시 1개, 하루 6~9회쯤.
  - 진행: 페이지 글에서 `%` / `Animation complete` / `Not enough free generations`(한도 끝)를 5초 간격으로 확인(한 번에 45초 넘기지 않기).
  - 받기: 캐릭터 페이지를 새로 열고 8초 뒤 `performance` 목록에서 `…/animations/<animId>/<방향>/0.png` 주소를 찾아 0~7.png를 data URL로 받음(결과를 12만 자 넘게 채워 파일로 저장되게) → `python3 dev/pixellab/walk/save.py <결과파일> <이름> <방향>` → `walkfit.py`.
  - 캐릭터 id: bob a927e4c9-cd7a-498a-ab5b-fa2abb889d5a, long 48b0bbec-d4c7-4488-a735-3a52766a6211, braid e4a7b845-9e08-44fb-b79b-7db662acd936, shaggy 4d4435c2-ecb2-467b-b25f-11e9216a4226, perm 08e32828-2152-4db2-be3e-9696728a5dcd, buzz 159173cf-61d6-465f-8aaf-5cfd291a163d.

### 지도 (`maps.js` ← `dev/test/gen_maps.py`)

- 1~3층. 1층은 가로 109칸(나머지 100칸). 쉬움은 1·2층만 쓴다.
- 1층 조소 2실은 18×25 미로(가운데가 목표, 최단 74걸음, 갈림길 16, 고리 4개). 미로벽은 **작품대나 바닥에 놓인 물품 더미**(사용자가 "조금 헷갈리는 게 재미"라며 확정). 지도 화면(미니맵)에는 미로가 안 보인다.
- 1층 갤러리: 실제 명화 10점(공개 저작물, `art/`)이 액자에 보이고 "🖼 그림 감상"으로 크게 본다. 좌대 10개에 작품 5종.
- **밤 분위기**: 지도 전체에 남색을 곱하고(`NIGHT`), 내 캐릭터에서 멀수록 어둡다(미리 그려 둔 그림 `vig`를 얹음. 매 장면 계산하면 느린 폰에서 끊긴다).
- **교실 명패**: 문틀 위 벽에 붙은 얇은 명패. 세로 벽의 문은 세로 글씨.
- **방 배치 개편(2026-11-30, 배치만. 타일 그림·괴담풍 꾸밈은 다음 단계)**: 화장실 블록은 세 층 모두 x79~83(남 79~80, 여 82~83, 문은 각 방 왼쪽 칸). 1층: 보충학습실(폭5)+교장실(폭6), 작품 보관실 절반(폭6), 조소 연구실(1실 오른쪽 벽 문으로만, 2실 바로 아래). 2층: 2교무실·보건실·방송실 3등분(폭 8·8·7), 아르떼라운지(위4~5)↔보충학습실(위6, 절반은 화장실) 맞바꿈, 2-5반~3-5반을 왼쪽으로 붙이고 오른쪽 끝에 통합지원반. 3층: 보충학습실을 맨 왼쪽(1교무실 절반)으로 옮김, 본교무실 오른쪽 6칸=교사 휴게실, 평가실 절반(폭6)+만화·애니메이션실 왼쪽으로 당김+화장실, 1-4반~3교무실 왼쪽으로 당김, 맨 오른쪽 18칸을 상담실·3교무실·학생부 교무실(폭 5·6·5)로 3등분, 한국화 1·2실 모두 14줄(2실 위쪽 11줄은 벽), 미술과 연구실(6줄)·휴게실(4줄, 연구실 문으로만).
- 새 타일 글자(`tiles.js`·`index.html` walkable·`monsters.js`·`teacher.html`·`reach.test.mjs`·`puzzles.js` 단서 후보에 같이 넣음): p 칸막이 컴퓨터 책상(붙은 p 사이에 칸막이) · I 칸막이 · g 싱크대 · q 정수기 · e 화장실 칸 · x 방송 장비 · o 원탁 · h 의자. 단서는 D·B·P·E·p 위에 놓임.
- 퍼즐 칸 자리: 보건실 2는 (3,2), 3교무실 5는 (4,7), 나머지는 교탁(2,4). 방 이름은 그대로라 퍼즐 문구는 안 바꿈. 온도계 Y는 라운지 안 x=50(A)·60(B).
- 사물함(숨는 곳)은 3개 중 1개만 남김. 남긴 사물함 옆이 가구로 막히면 gen_maps가 옆 가구를 치운다(`reach.test.mjs`가 확인).

### 퍼즐·단서 (`puzzles.js`)

- 난이도별로 끄는 퍼즐: 어려움 없음 / 보통 `f4c` / 쉬움 `f4c, f4a, f3a, f3b`.
- 퍼즐마다 단서 5개(4개 + "💬 엿들은 잡담"). 단서는 팀원마다 다른 자리에 있고 **본인만 보인다**. 가방에는 팀원별·층별 남은 별 수가 나온다(잠긴 방 단서 제외, 안 가 본 층은 숨김).
- 현관문 안내에는 원소 힌트가 없다. 출석부는 단서 `r2-0`을 주운 뒤 가방에 생긴다.
- 현관 비밀번호(팀별 6개): 어려움 BOOKS/SPOON/SOCKS/SHOCK/PHONES/CHOCO, 보통 BOOK/SOCK/COOK/SHOP/KNOB/CHOP, 쉬움 LION/NEON/BONE/CONE/BARN/SCAN.
- 틀리면 그 퍼즐은 팀 전체가 5초 잠긴다. 힌트는 단서를 다 모은 뒤 틀려야 나온다(쉬움은 절반).

### 단서·퍼즐 화면 디자인 (2026-11-15, `index.html`)

- 단서는 맨 앞 그림글자로 종류를 정해 물건처럼 보인다(`PAPER`, `clueEl`): 쪽지·색인 카드·크로키북 조각·깨진 설명판·인쇄 서류(보충 도장)·이름표·엿들은 말. 글씨는 손글씨체 Gaegu(`fonts/`, 한글 2350자만).
- 단서를 주우면 화면 위쪽에 그 물건이 7초 동안 나타난다(`#found`, 게임은 안 멈춤).
- 퍼즐 창: 놋쇠 이름판, 손글씨 설명, 놋쇠 자물쇠(숫자), 초록 불빛 도어록(글자), 금속 레버.
- 단서 쪽지는 글 길이에 맞춘 폭(`fit-content`, 최대 420px)으로 창 끝까지 늘어나지 않는다.
- 지도 위 단서: 가구 위 쪽지 + 모서리 별빛(`clueMark`). 칠판은 분필 낙서, 벽 온도계는 별빛만.
- 미니게임 창과 "무엇을 할까?" 창도 같은 창이라 모양이 함께 바뀌었다.

### 보충쌤 (`monsters.js`)

- 층 괴물(2026-11-17 변경): 모든 난이도 1분 30초마다 등장. 보통·어려움은 경고 2초 + 추격 20초 + 쉼 68초, 쉬움은 2 + 12 + 76초(2026-11-18, 1분 안은 시뮬레이션에서 보통·어려움이 45분 안에 안 끝나 B안 채택). 첫 등장은 시작 후 1~2분.
- 어려움 깜짝 추격: 쉬는 중에 퍼즐을 풀면 그 순간 "여긴 왜 이렇게 시끄러워!"와 함께 바로 등장하고, 거기서부터 1분 30초 일정이 새로 시작된다. 기록은 `progress.noise`(게임 시각). 이미 쫓는 중이거나 마지막 현관 퍼즐이면 안 생긴다.
- 미로 괴물(보통·어려움만, 조소 2실에 늘 있음): 속도 80%, 2칸 안에서 발견, 5칸 벗어나면 놓침, 목표 4걸음 안에는 못 들어옴, 한 명을 잡으면 2초 멈춤. 상태는 `teams/<팀>/monster2`.

### 예상 소요 시간(모의 실험, 우수 1·중간 1·서툰 2명 팀)

쉬움 약 24~30분, 보통 33~41분, 어려움 36~46분(미로 괴물은 계산에 없음). 교사 혼자 보통을 하면 약 45분이었다.

## 6. 시험에 대해 알아 둘 것

- `check.py`가 자주 멈추던 원인을 찾아 고쳤다(2026-11-15). 시험 도구가 Firebase 주소를 **가로채는 방식**이 가짜 Firebase의 "멈추고 기다리는 통신"과 겹치면 새로고침에서 교착이 났다. 지금은 시험 서버(`fakeserver.py`)가 파일을 내줄 때 주소를 가짜 파일로 바꿔 준다. `ctx.route`로 되돌리지 말 것.
- 그래도 타이밍 때문에 가끔 한 항목이 실패한다(예: "조각상이 안 밀림", "시작 후에도 안내가 가림", "다시 받기 실패"). 느린 기계에서는 "조각상이 안 밀림"이 자주 나온다(키를 30ms만 누르고, 보충쌤을 `calm()`으로 멈춘 뒤 미는데도). 한 번 더 돌려서 통과하면 타이밍 문제다. 같은 항목이 연달아 실패하면 진짜 문제로 본다.
- `perf.py` 결과(30명, 2026-11-15): 보통 폰 초당 60장, 4배 느린 폰 46장, 6배 느린 폰 40장, 선생님 화면 60장, 페이지 오류 0, 30명 입장 중복 0.
- 가짜 Firebase로만 시험한다. 실제 서버 지연, 요금제 동시 접속 한도, 학교 와이파이는 **확인하지 못했다**. 수업 전에 학생 5~6명과 실제 폰으로 5분 미리 돌려 보라고 권했다.

## 7. 남은 일

- **이번 작업의 완료 기준(사용자, 2026-11-29)**: 캐릭터 디자인을 끝내고 배포 → 그다음 **맵 디자인 전체 리뉴얼**(PixelLab으로 가능. 아직 시작 안 함).
- 보충쌤을 PixelLab 128px로 새로 만들기: 코드 지원은 `sprites.js`의 `TEACHER.png`("teacher"로 바꾸면 `chars/teacher_*.png` 사용, 걷기는 `walk:"dur"`). 그림 만들기가 이 파일에 적힌 상태까지 끝났는지는 아래 메모 참고.
- 제안만 하고 답을 못 받은 것: 3번 앞모습 입이 살짝 벌어져 보임(원하면 `REF`로 다른 장 선택).
- 사용자가 확정한 것(2026-11-29): 밤 어둡기는 지금 그대로, 작은 폰의 손글씨는 잘 보임, 3번 앞모습 입은 벌어져 보여도 됨(걸을 때 움직이지만 않으면 됨), 실제 폰·2·3층·가로 화면도 다 잘 보임.
- 확인하지 못한 것: 실제 서버 지연·동시 접속 한도·학교 와이파이(가짜 Firebase로만 시험).

## 8. 겪은 문제와 배운 것

- 코드로 직접 그린 캐릭터는 세 번 거절당했다("밤티", "최악"). PixelLab 생성으로 바꾼 뒤 통과했다. 새 캐릭터는 생성하고, 색·옷만 다르면 고쳐 만든다.
- 안경을 지우는 것은 안 된다(눈이 렌즈와 한 덩어리로 그려져 있음). 안경 없는 얼굴을 다른 그림에서 가져와 붙인다.
- 화면 그리기를 고치면 `perf.py`를 꼭 돌린다. 밤 효과를 넣고 안 돌렸다가 느린 폰에서 초당 24장까지 떨어진 적이 있다.
- 팀은 함께 층을 옮긴다(과반이 계단 앞에 모이면 모두 이동). 팀원이 혼자 다른 층에 있을 수 없다.
- 사용자는 그림을 확대본으로 꼼꼼히 본다. 고친 뒤에는 확대 그림을 함께 보내고, 어색한 점을 먼저 말한다.
- 걷기 그림은 다른 캐릭터와 **동작이 같아야** 한다. 윗몸을 고정하고 다리만 움직이면 바로 티가 난다.
- 색만 바꿔 다른 옷을 만들면(블레이저 → 셔츠) 걷는 동작에서 옷 모양이 무너진다. 서 있는 그림에서 통과해도 걷기에서는 다시 확인한다.
- 추천하기 전에 실제로 되는지(요금제 잠금 등) 먼저 확인한다. 4·8번 새로 만들기를 추천했다가 128px 잠김을 뒤늦게 알았다.
- 사용자가 고친 점을 하나 말하면, 같은 원인의 다른 증상도 함께 찾는다(입 뻐끔거림을 고칠 때 눈 음영 흔들림을 놓쳤다).

## 4번 재작업 (2026-11-29)
- 4번 여학생은 PixelLab 생성본(blond2)의 그림체가 1~3번과 달라 폐기. 2번(long)을 `dev/pixellab/recolor_girl.py`로 바꿔 만듦: 금발, 파란 눈, 블레이저 → 카멜 니트 조끼 + 흰 소매.
- 눈 자리는 상자 좌표(STAND_EYE/WALK_EYE)로 지정. 걷기 얼굴은 mouthfix EYEBOX(girl4 south=1번 장, east=2번 장)로 입·눈을 고정.
- 남은 일: 보충쌤 PixelLab 교체(서비스 장애로 보류), 맵 리뉴얼.
- (갱신) 4번 최종본 = PixelLab 2번의 새 상태(id 787ff044…)에서 받은 vest_*, walk/vest_walk_*. fit.py/walkfit.py vest blond. 걷기 애니메이션 id: south f3ed850c…, east 922457b8…, north 43a36488….
- 사용자 지적(2026-11-29): 남학생 캐릭터가 여학생과 그림체가 다르고 SD(치비) 느낌이 약함 → 다음 작업 후보.

## 2026-11-29 남학생 5~8번 재제작(최종)
- 2번 여학생(48b0bbec…)에서 PixelLab 새 상태로 4명 생성: 5번 df22533d…, 6번 6de70799…, 7번 cbb8f10e…, 8번 38c91b2d…. 걷기 3방향 포함. 파일명은 shaggy·perm·buzz·dandy 그대로.
- 7번 옆 걷기 입 뻐끔: mouthfix REF ('boy7','east')=7로 고정. 만드는 순서는 make_chars.sh 맨 아래.
- 남은 일: 보충쌤 PixelLab 재제작(슬림·음침) → TEACHER.png 연결, 맵 개편.

## 2026-11-29 보충쌤 재제작(최종)
- 2번 여학생에서 PixelLab 새 상태(099bd1d5-5dcf-4534-bb84-dce81807b085): 마르고 지친 표정, 둥근 안경, 흰 가운. 걷기 3방향 포함. sprites.js TEACHER.png = "teacher".
- PixelLab 웹 조작 팁: 생성 버튼은 첫 클릭이 안 먹을 때가 있어 5초 뒤 한 번 더 누름(이미 접수됐으면 페이지가 이동함). '새 상태' 설명에 sickly·hollow·no smile 같은 낱말을 넣으면 두 번 FAILED 났음.
- simulate.mjs는 시험이 아니라 난이도 보고서(종료 코드와 무관).
- 남은 일: 맵 개편(범위 질문 먼저). → 2026-11-30 배치는 끝남. 타일 그림·괴담풍은 아직.

## 2026-11-30 방 배치 개편
- 위 '지도' 절에 정리. `gen_maps.py`의 SPEC만 고치면 됨(Tp·Bt로 x 범위, 방 사이 벽 1칸). 시험 3개를 새 배치에 맞게 고침: puzzles(단서 글자에 p), statues(1실 복도 문 찾기), monsters(벽 너머 옆 교실 예: 2층 2교무실↔2-1반).
- 남은 일: 타일·벽·바닥 그림을 괴담풍으로(PixelLab), 새 가구 그림 다듬기(지금은 코드로 그린 임시 그림).

## 2026-11-30 배치 수정 2차
- 2교무실·1교무실(3층): 칠판·교탁 없음, 가운데 큰 책상 1개에 칸막이 컴퓨터 6대. 2교무실 퍼즐 3은 (1,4).
- 2층 서양화 1실 아래 6줄=미술과 강사실, 서양화 1·2실 18줄로 통일. 3층 한국화 1·2실 19줄(각 +5).
- 조소 2실 미로는 BFS로 통과 확인(237칸, 최단 74걸음). 교사 지도(teacher.html) 색이 벽·길 구분이 안 돼 w·z 색을 바꿈.

## 2026-11-30 테스트 난이도(`level: "test"`)
- 교사 화면 반 만들기·팀 난이도 목록에 '테스트'. 퍼즐은 어려움과 같음. 보충쌤 없음(`phaseAt`이 늘 rest), 조소 2실 상주 보충쌤·어둠 잡힘 없음(어둠 그리기도 끔), 열쇠 문·위층 계단 잠금 없음, 조각상은 지나다님, 책상 미니게임 없음. 캐릭터 걸음·맵 그림 확인용. `index.html`의 `isTest()`로 분기.

## PixelLab 그림 (벽·칠판·조각상·좌대·액자 패널·이젤·작품 더미)
- 원본: `dev/pixellab/env/` (o=물건 16, b=벽걸이 칠판 16, w=벽 앞면 16, 모두 64×64). PixelLab 사이트 Objects 페이지(Pro, 64px, 참고 이미지=기존 타일)로 3번 생성(30회 사용).
- `python3 dev/pixellab/build_tex.py` → `art/tex/*.png`(32×32 줄임). tiles.js `tex()`/`texTile()`이 불러오고, 못 불러오면 코드로 그린 옛 그림(`*0` 함수)을 쓴다.
- 바닥·문·책상·사물함·갤러리 그림 액자(framed)는 그대로. 벽은 변형 3종(해시로 섞임), 칠판은 v=0·1·2에 3종(c 시리즈: 글씨 없는 깨끗한 판, 가운데 칸을 되풀이해도 티가 덜 남).
- 칠판(B)은 벽에 딱 붙여 그리고(x=0), 교탁(T)은 칠판 가운데 1칸(gen_maps의 put(2, 4, "T")).
- 위쪽 벽 칠판은 벽 앞면(wall())에 그려지고(hbm/paintBoard), B 칸은 분필 받침대만. 옆벽(세로) 칠판은 B 칸에 그려 벽에 붙임.

## 도트 UI·필드 단서 (추가)
- 필드 단서: `art/tex/clue_0..15.png`(PixelLab 16종, `build_tex.py`의 `clue()`로 18px→32px 캔버스). `index.html`의 `clueMark`가 칸 해시로 고르고 `pixStar`(네모 점 별빛)를 얹음. 칠판 "B"는 분필 점, 온도계 "Y"는 별빛만. `tiles.js`가 `tex`를 export.
- UI: 갤무리11(`fonts/galmuri11*.woff2`, OFL) + `<style>` 맨 끝 "도트 UI" 블록(모서리 0, 그라데이션·번짐 제거, 3칸 테두리, 단단한 그림자, `!important`로 앞 규칙을 덮음). 이모지 아이콘은 그대로(도트 아이콘 교체는 다음 버전).
- 도트 틀: `dev/pixellab/ui_frames.py` → `art/ui/*.png`(칠판 나무틀·종이 6종·어두운 창틀 9분할). CSS는 `index.html` `<style>` 끝 "도트 틀" 블록(border-image + drop-shadow). 이모지→도트 아이콘은 `index.html` 맨 끝 MutationObserver(`ICM` 표 + `art/tex/ic_*.png` 32종, `build_tex.py`).

## 안내창·미니게임 창 도트 틀
- `ui_frames.py`에 `panel_red/ok/gold` 추가. index.html 끝 CSS "안내창·미니게임 창에도 같은 도트 틀".
- 적용: #alert(일반=금색, .mon=빨강), #toast, #found>b, .modal .sub/.fb(정답 초록·오답 빨강), .opt, #jailQ button, .wires, #jailMsg.
- 미확인: #alert 실제 화면, 감옥(#jail) 창 캡처.

## 마감 다듬기(감옥·알림·분필 가루·속삭임·이모지)
- `art/ui/dust.png`(분필 가루 타일, `.board::before`), `paper_whisper.png`(.whisper 틀), `art/tex/ic_clock.png`(코드로 그린 시계; ⏱ ⏳).
- 이모지 매핑 추가: 🩺→note 🌐→map 🫣→drawer 🎉→star 🏁→check 😱→megaphone 👀→magnifier 👨‍🔬→board ⏸→zzz (의미가 비슷한 기존 아이콘 재사용).
- #jail .sub 틀, #alert 한 줄 맞춤(폰트 14px, 여백 축소).

## 아이콘 3차(PixelLab, 알림·HUD용)
- 생성: `create-object` 사이트에서 **"Describe each item (16)" 스위치를 눌러 펼친 뒤** 16칸 입력(스위치를 안 누르면 설명이 무시되고 일반 아이콘이 나옴 — 10회 낭비한 적 있음). 원본 `dev/pixellab/env/x00~x15.png`(주의: w00~w15는 벽 원본이라 덮어쓰지 말 것).
- `build_tex.py`의 ICONS3 → `ic_{siren,eyes→미사용,locker,globe,flag,scientist,stopwatch,hourglass,party,pause,steth,warn,ghost}.png`. 매핑: 😱 siren, 👀 ghost, 🫣 locker, 🌐 globe, 🏁 flag, 👨‍🔬 scientist, ⏱ stopwatch, ⏳ hourglass, 🎉 party, ⏸ pause, 🩺 steth, ⚠ warn.
- 코드로 그린 시계는 제거.
- #alert는 왼쪽에 붙이고 폭을 팀원 목록만큼 줄여(세로 54%, 가로 66%) 겹침을 없앰. 긴 문구는 두 줄로 접힘.
- #found("단서를 찾았다!")는 `top:30%`(알림 아래·캐릭터 위, 가운데). 아래쪽 배치는 가로 화면에서 조이스틱과 겹쳐 폐기.
- `perf.py`(30명, 2026-12-01, 도트 틀·아이콘 적용 후 cad26e2): 보통 폰 60.2장, 4배 느린 폰 41.5, 6배 38.4, 선생님 화면 60.3(4배 느리게 57.7), 오류 0, 입장 중복 0, 메모리 10MB 유지. 같은 날 틀 적용 전(07d2bcf)을 같은 방식으로 재면 4배 30.2, 6배 20.3으로 오히려 낮았음 → 이 환경의 측정 편차가 커서(±10장 이상) 느려졌다고 볼 근거 없음. 비교는 같은 날·같은 환경에서만.
- 주의: 다른 커밋을 `git worktree`로 perf 돌릴 땐 `ln -s .. dev/game`(git이 추적하지 않는 링크)을 만들어야 함.

## 마무리 조정(2026-12-01)
- 사이렌 아이콘: 빛살을 잘라 본체만 24px로(build_tex.py ICONS3의 siren 예외), `#alert .ic` 1.7em. 분필 가루(dust.png) 알파 상향.
- 수업 리허설·당일 체크리스트: `dev/REHEARSAL.md`(실제 폰 시험 절차 포함). Firebase Spark 동시 접속 100(공식 문서).

## 입장 때 타일 그림 미리 받기 (2026-12-02)
- `tiles.js`의 `TEX_LIST`(art/tex 77장, 약 68KB)와 `preloadTex()`. `index.html` 입장 직전 `await Promise.race([preloadTex(), 4초])`. 느린 망에서도 4초 넘게 입장을 막지 않음.
- `check.py` 맨 위에서 `TEX_LIST`가 `art/tex/*.png`와 같은지 검사 → **새 그림을 art/tex에 넣으면 목록에도 추가**(빠뜨리면 시험이 실패).
- 측정(로컬): 게임 화면까지 요청 83→153, 1,060→1,123KB(+62KB). 텍스처 요청은 입장 전에 77장 모두 끝남(예전엔 7장 + 걷는 중 16요청).
- 남은 지연 로딩: 캐릭터 방향 그림(`chars/<이름>_east.png` 등, 처음 그 방향으로 걸을 때) · 갤러리 jpg · 칠판 글꼴 462KB(A안, 아직 안 함).
- perf(2026-12-02): 보통 60.2, 4배 39.7, 6배 40.3, 선생님 59.7, 오류 0.

## 캐릭터 그림도 입장 때 미리 받기 (2026-12-02)
- `sprites.js`: `loadPng(url)`(받기·기다리는 목록 공용), `preloadChar(kind)`(서 있기 4방향 + 걷기 그림 있는 방향, kind는 아바타 번호 또는 "teacher"). `sprite()`는 같은 `loadPng`를 씀 → 중복 요청 없음.
- `index.html`: 입장 직전 `Promise.race([Promise.all([preloadTex(), preloadChar(avatar), preloadChar("teacher")]), 4초])`. 팀원 그림은 `net.onTeam`에서 처음 보일 때 기다리지 않고 받음.
- 측정(로컬): 게임 화면까지 chars 8개 135KB → 21개 666KB(+약 530KB), 전체 1,123→1,656KB. 4방향으로 걸어도 `chars/` 새 요청 0(예전엔 걷다 `bob_east` 등을 받음).
- 보충쌤을 입장 때 받아 두므로 첫 등장(1분 30초 뒤)에 그림이 늦게 뜨던 위험이 없어짐.
- perf: 보통 60.1, 4배 49.3, 6배 44.0, 선생님 60.2, 오류 0(편차 큼).

## 팀원 그림도 입장 대기에 포함
- `index.html` 입장 처리: 첫 팀원 목록(`net.onTeam`)이 오면 팀원 캐릭터 그림 받기(`teamLoads`)가 `teamReady` 뒤에 입장 대기에 합류. 대기는 여전히 최대 4초.
- 팀원 4명이면 chars 45파일(약 1.8MB)이 게임 화면 전에 받아짐. 입장 뒤에 오는 팀원은 예전처럼 도착 때 받음.
- perf: 같은 기계에서도 실행마다 ×4가 15~28fps로 흔들려 이 변경의 영향은 가려지지 않음(같은 날 교차 측정 필요).
- 칠판 글꼴 줄이기(A안, 약 462KB)는 선생님이 단서 문구를 확정한 뒤에 진행.

## 퍼즐 오브젝트 12개 + 미니맵 표식
- 퍼즐 칸(숫자 칸)이 돋보기 대신 이야기에 맞는 오브젝트로 보임: 저울·이젤 크로키북·〈경고〉 조각상·탈출문 자물쇠·온도계 둘·약장·열쇠 보관함·지구본·날씨 조종기·채점표·모래병·게시판. 그림: `art/tex/pz_<퍼즐 id>.png`(48px), 원본 `dev/pixellab/env/y00~y11.png`, 복사 스크립트 `dev/pixellab/build_pz.py`.
- 못 푼 퍼즐은 금빛으로 깜빡이며 빛남, 푼 퍼즐은 빛이 꺼지고 흐려지며 작은 초록 체크가 붙음. 그리기는 `index.html`의 `draw()`(매 프레임) + `pzArt(id)`. 그림이 아직 안 왔으면 `paintBg`가 예전 돋보기/체크를 대신 그림.
- 미니맵: 발견했지만 못 푼 퍼즐 = 금색 동그라미+!, 푼 퍼즐 = 초록 동그라미+✓(캔버스로 직접 그림, 이모지 아님).
- y00~y11은 PixelLab 화면 캡처에서 칸 단위로 복원한 것(브라우저→파일 전송이 막혀서). 바깥 테두리 위치는 원본과 전부 일치 확인, 색은 40색으로 정리해 원본과 미세하게 다를 수 있음. 대안 y12~y15(조각상·자물쇠·열쇠함·조종기 다른 모양)는 받지 않음.
- 새 퍼즐을 추가하면 `art/tex/pz_<id>.png`와 `tiles.js`의 `TEX_LIST`에 이름을 넣어야 함(check.py가 확인).

## 단서 오브젝트·퍼즐 수정 10건
- 단서 그림 16장(`art/tex/c_*.png`, 원본 `dev/pixellab/env/c_*.png`): 퍼즐별 12종(`c_<퍼즐id>`) + 기호 카드 `c_sym` + 잡담 쪽지 `c_talk` + 열린 책상 `c_desk`·열린 사물함 `c_locker`. `clueMark()`가 단서 글(🔖·💬)과 키(`<퍼즐id>-<번호>`)로 고름. 책상 위는 별빛 2개, 이젤은 작게. 그림이 없으면 예전 clue_0~15로 대체. `c_sym`은 PixelLab 결과(흰 카드)라 기호 글자는 안 그려져 있음.
- r1 문제 고정(정답 29, 모든 팀 같음). r2 잡담은 행정부장. f4b에 모래병 9(함정) 추가·쪽지 삭제(번호는 1~8에서 뽑음).
- f2a: 온도계 두 개가 눈금 없이 보임 → 단서(눈금 스티커)를 팀이 찾으면 "온도계 A의 단서를 찾았다. 온도계에 붙여볼까?" → 예 → 눈금(`progress.therm`). 가방 단서 글에서는 숫자를 뺌.
- f3a: 새 유형 `map`(세계 지도 위도 띠 6칸, 카드 ㄱㄴㄷㄹ 끌기·탭 둘 다). 정답은 퍼즐 데이터의 `answer`(띠id→카드).
- f2b·f3c: 틀리면 경고 문구 + 1초 뒤 `progress.noise = 지금+1000` → 경고음 2초 → 3초 뒤부터 추격(길이는 난이도별 `TIMING`, 쉬움 12초). 이미 추격·경고 중이면 문구만.
- f3b: 풀면 3층 만화실 책상(58,48)·사물함(64,48)이 열린 그림으로 바뀌고, 둘 중 하나를 조사(`takeFlash`)해야 손전등(`progress.flashTaken`). 쉬움은 예전처럼 2층 라운지에서.
- check.py: 온도계 붙이기, 지도 끌기(탭), 찍기 벌, 손전등 조사 추가. 화면 확인용 `shots/ui_therm.png`·`ui_map_placed.png`.
- r1 문제는 팀마다 다름(온도 3개 × 항목 1개씩 합산). `check()`는 code형 숫자 답을 숫자로 비교(29 = 29.0).
- teacher.html: 새 반 만들기 칸이 카드 밖으로 넘치던 것 수정(form 열 minmax(0,1fr), 입력 width 100%).
- 단서 그림 크기를 가로세로 절반(넓이 1/4)으로 줄임(책상 T/2, 이젤 0.3T), 별빛도 그림 가까이.
- 걷기 그림(chars/*_walk_*.png)을 서 있는 그림과 같은 키·발 위치로 맞춤(dev/pixellab/walknorm.py). 단서 그림은 책상 윗면 위(맨 아래 줄은 앞 테두리 위)에 놓음.
