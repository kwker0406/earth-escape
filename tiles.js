// 지도 도트 타일(32×32). 위에서 내려다보되 벽 앞면·책상 옆면·그림자를 그려 입체처럼 보이게 한다.
// 그림 파일 없이 코드로 점을 찍고, 같은 모양은 한 번만 만들어 기억해 둔다.
import { AREAS } from "./maps.js";
const S = 32, cache = new Map();
const ART_NAMES = ["hunters", "mona", "parliament", "pearl", "scream", "ssireum", "starry", "sunrise", "turner", "wave"], ART = []; // index.html PAINTINGS와 같은 순서
let artCb = () => {};
export const onArt = cb => { artCb = cb; }; // 갤러리 그림을 불러올 때마다 알림 → 화면을 다시 그리게
const artImg = i => ART[i] ??= Object.assign(new Image(), { onload: () => artCb(), src: `art/${ART_NAMES[i]}.jpg` }); // 갤러리가 처음 보일 때 불러옴(첫 화면 로딩을 늦추지 않게)
// PixelLab으로 만든 그림(art/tex/*.png, dev/pixellab 참고). 아직 못 불러왔으면 null → 코드로 그린 기본 그림을 쓰고, 불러온 뒤 다시 그린다
const TEX = {};
export const tex = n => { const t = TEX[n] ??= Object.assign(new Image(), { onload: () => artCb(), src: `art/tex/${n}.png` }); return t.complete && t.naturalWidth ? t : null; };
// 입장할 때 미리 받을 그림 목록(art/tex 전부). 목록에 없는 그림은 예전처럼 처음 쓸 때 받음. dev/test/check.py가 빠진 파일이 없는지 검사
export const TEX_LIST = ["board_0", "board_1", "board_2", "c_desk", "c_f1a", "c_f1b", "c_f2a", "c_f2b", "c_f3a", "c_f3b", "c_f3c", "c_f4a", "c_f4b", "c_f4c", "c_locker", "c_r1", "c_r2", "c_sym", "c_talk", "clue_0", "clue_1", "clue_10", "clue_11", "clue_12", "clue_13", "clue_14", "clue_15", "clue_2", "clue_3", "clue_4", "clue_5", "clue_6", "clue_7", "clue_8", "clue_9", "easel", "easel_1", "ic_bag", "ic_battery", "ic_board", "ic_bubble", "ic_bulb", "ic_card", "ic_check", "ic_cross", "ic_door", "ic_drawer", "ic_flag", "ic_flashlight", "ic_flask", "ic_frame", "ic_ghost", "ic_globe", "ic_hand", "ic_hourglass", "ic_key", "ic_keypad", "ic_lever", "ic_lock", "ic_locker", "ic_magnifier", "ic_map", "ic_megaphone", "ic_mute", "ic_note", "ic_party", "ic_pause", "ic_puzzle", "ic_question", "ic_scientist", "ic_siren", "ic_speaker", "ic_stairs", "ic_star", "ic_statue", "ic_steth", "ic_stopwatch", "ic_thermo", "ic_unlock", "ic_warn", "ic_zzz", "panel", "plinth", "sign", "pz_f1a", "pz_f1b", "pz_f2a", "pz_f2b", "pz_f3a", "pz_f3b", "pz_f3c", "pz_f4a", "pz_f4b", "pz_f4c", "pz_r1", "pz_r2", "statue_0", "statue_1", "statue_2", "statue_3", "statue_4", "wall_0", "wall_1", "wall_2"];
export const preloadTex = () => Promise.all(TEX_LIST.map(n => new Promise(ok => { const i = TEX[n] ??= Object.assign(new Image(), { onload: () => artCb(), src: `art/tex/${n}.png` }); if (i.complete) ok(); else i.addEventListener("load", ok), i.addEventListener("error", ok); })));
const inGallery = (f, x, y) => (AREAS[f] ?? []).some(a => x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1);
const WALL = "#", BOUND = "#+Gabcr", FURN = "DBTLHPEUFNOAwpIgqexoh"; // P 컴퓨터 책상 E 이젤 U 좌대 F 전시 패널 N 침대 O 복사기 A 그림 더미
const hash = (x, y) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0;

function art(key, paint) {
  let cv = cache.get(key);
  if (!cv) {
    cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d");
    paint((x, y, w, h, c) => {
      const m = y >= 26 && h <= 4 && w >= 8 && /^rgba\(0,0,0,([\d.]+)\)$/.exec(c); // 물건 밑 바닥 그림자 → 가장자리가 옅어지는 타원(칸 폭 띠로 보이지 않게)
      if (m) { g.fillStyle = `rgba(0,0,0,${m[1] * 0.5})`; for (const k of [0, 1, 2]) { g.beginPath(); g.ellipse(x + w / 2, y + h / 2 + 0.5, w / 2 - k * w * 0.14 + 1, (h + 1) / 2 - k * 0.35 + 0.5, 0, 0, 7); g.fill(); } return; }
      g.fillStyle = c; g.fillRect(x, y, w, h);
    }, g);
    cache.set(key, cv);
  }
  return cv;
}

// 칸마다 바닥 종류: hall 복도, room 교실, lock 잠긴 방, jail 보충실, roof 옥상, maze 조소 2실(어두운 미로). 벽·문으로 나뉜 구역 단위로 정함
// 교실은 칠판이 있는 쪽(face: l·r·u·d)도 함께 기억 → 책상·의자가 칠판을 바라보게
const kinds = new WeakMap();
function kindsOf(map, f) {
  if (kinds.has(map)) return kinds.get(map);
  const W = map[0].length, H = map.length, out = new Array(W * H).fill("hall"), face = new Array(W * H).fill("l"), seen = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (seen[y * W + x] || BOUND.includes(map[y][x])) continue;
    const cells = [], boards = [], q = [[x, y]]; seen[y * W + x] = 1; let has = "";
    while (q.length) {
      const [a, b] = q.pop(); cells.push(b * W + a); const c = map[b][a]; if (!has.includes(c)) has += c;
      if (c === "B") boards.push([a, b]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = a + dx, ny = b + dy, ch = map[ny]?.[nx];
        if (ch && !BOUND.includes(ch) && !seen[ny * W + nx]) { seen[ny * W + nx] = 1; q.push([nx, ny]); }
      }
    }
    const furn = /[DBTLPEUFNOApIgqexoh]/.test(has), k = has.includes("z") ? "maze" : has.includes("m") ? "room" : has.includes("j") ? "jail" : /[CKRVWXS]/.test(has) ? "hall" // 계단이 있는 구역 = 복도(벽 없이 이어진 갤러리 포함)
      : has.includes(",") ? (furn ? "lock" : "roof") : furn ? "room" : "hall"; // z 조소 2실(어두운 흙바닥), m 조소 1실
    let fc = "l";
    if (boards.length) {
      const avg = (arr, j) => arr.reduce((t, p) => t + (j ? Math.floor(p / W) : p % W), 0) / arr.length;
      const dx = boards.reduce((t, p) => t + p[0], 0) / boards.length - avg(cells, 0), dy = boards.reduce((t, p) => t + p[1], 0) / boards.length - avg(cells, 1);
      fc = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "l" : "r") : (dy < 0 ? "u" : "d");
    }
    for (const i of cells) { out[i] = k; face[i] = fc; }
  }
  const res = { k: out, face }; kinds.set(map, res); return res;
}

function floor(kind, v, sh) { // v: 무늬 변화(0~3), sh: 그림자(1 위쪽 벽·가구, 2 왼쪽 벽)
  return art(`F${kind}${v}${sh}`, (r) => {
    if (kind === "hall") { // 복도: 베이지 리놀륨 바둑판
      for (let i = 0; i < 4; i++) r((i & 1) * 16, (i >> 1) * 16, 16, 16, ((i & 1) ^ (i >> 1)) ? "#b4ad9f" : "#c2bbad");
      r(0, 15, 32, 1, "#9f988b"); r(15, 0, 1, 32, "#9f988b"); r(0, 31, 32, 1, "#9f988b"); r(31, 0, 1, 32, "#9f988b");
      for (let i = 0; i < 5; i++) { const h = hash(v * 7 + i, i * 3); r(h % 30 + 1, (h >> 8) % 30 + 1, 1, 1, "#a8a194"); }
    } else if (kind === "roof") { // 옥상: 콘크리트
      r(0, 0, 32, 32, "#8e959c"); r(0, 31, 32, 1, "#767d84"); r(31, 0, 1, 32, "#767d84");
      for (let i = 0; i < 9; i++) { const h = hash(v * 11 + i, i * 5 + 1); r(h % 31, (h >> 8) % 31, 1 + (h >> 20) % 2, 1, (h >> 16) & 1 ? "#7f868d" : "#9ea5ac"); }
      if (v === 3) r(6, 20, 9, 4, "#7c8a86"); // 물 얼룩
    } else if (kind === "maze") { // 조소 2실: 석고 가루·흙물 얼룩이 밴 작업실 콘크리트 바닥
      r(0, 0, 32, 32, "#6a655d"); r(0, 31, 32, 1, "#59544d"); r(31, 0, 1, 32, "#59544d");
      for (let i = 0; i < 9; i++) { const h = hash(v * 13 + i, i * 7 + 2); r(h % 30, (h >> 8) % 30, 1 + (h >> 20) % 2, 1, (h >> 16) & 1 ? "#5c5750" : "#7b766d"); }
      if (v === 1) { r(8, 18, 7, 3, "#8a857c"); r(10, 17, 3, 1, "#8a857c"); }   // 석고 가루
      if (v === 2) { r(18, 6, 6, 4, "#5e5145"); r(20, 10, 2, 1, "#5e5145"); }   // 흙물 얼룩
    } else if (kind === "gal") { // 갤러리: 짙은 나무 마루(널 네 줄, 줄마다 이음매가 어긋남)
      for (let i = 0; i < 4; i++) { r(0, i * 8, 32, 8, i & 1 ? "#6e4f38" : "#765640"); r(0, i * 8 + 7, 32, 1, "#553b29"); r((i * 13 + v * 5) % 32, i * 8, 1, 7, "#553b29"); r(0, i * 8, 32, 1, "rgba(255,255,255,0.06)"); }
    } else { // 교실·잠긴 방·보충실: 아이보리 톤 밝은 테라코타 타일(16×16 네 장)
      const [a, b, grout, dot] = kind === "jail" ? ["#d9b1a0", "#d1a693", "#a87a68", "#c4957f"] : kind === "lock" ? ["#cfc6b8", "#c7bdae", "#a0968a", "#b8ae9f"]
        : ["#efdcc4", "#e8d2b6", "#c9a888", "#dcc0a0"];
      for (let i = 0; i < 4; i++) {
        const tx = (i & 1) * 16, ty = (i >> 1) * 16, h = hash(v * 5 + i, i);
        r(tx, ty, 16, 16, (h & 1) ? a : b);
        r(tx + 1, ty + 1, 14, 1, "rgba(255,255,255,0.25)");          // 유약 광
        r(tx + 2 + h % 10, ty + 4 + (h >> 8) % 9, 2, 1, dot);         // 흙 얼룩
      }
      r(0, 15, 32, 1, grout); r(15, 0, 1, 32, grout); r(0, 31, 32, 1, grout); r(31, 0, 1, 32, grout);
    }
    if (sh & 1) { r(0, 0, 32, 4, "rgba(0,0,0,0.28)"); r(0, 4, 32, 2, "rgba(0,0,0,0.12)"); }
    if (sh & 2) r(0, 0, 3, 32, "rgba(0,0,0,0.2)");
  });
}

function wall(face, edge, maze, v = 0, bm = -1, bv = 0) { // face: 아래가 트여 앞면이 보임, edge: 트인 쪽(1 위 2 오른쪽 4 아래 8 왼쪽)
  const tw = !maze && face ? tex("wall_" + v) : null, tb = tw && bm >= 0 ? tex("board_" + bv) : null;
  return art(`W${face}${edge}${maze}${tw ? v : "x"}${tb ? "b" + bm + bv : ""}`, (r, g) => {
    const top = maze ? "#2e2620" : "#2a2440", rim = maze ? "#4a3e33" : "#4b4468";
    r(0, 0, 32, 32, top);
    if (edge & 1) r(0, 0, 32, 2, rim); if (edge & 8) r(0, 0, 2, 32, rim); if (edge & 2) r(30, 0, 2, 32, rim);
    if (!face) return;
    if (maze) { // 바위 앞면
      r(0, 10, 32, 22, "#4a3e33"); for (let i = 0; i < 6; i++) r((i * 11) % 28, 12 + (i * 7) % 16, 6, 4, i & 1 ? "#3e332a" : "#56493c");
      r(0, 10, 32, 1, "#62533f"); return;
    }
    if (tw) { g.imageSmoothingEnabled = false; g.drawImage(tw, 0, 8); r(0, 8, 32, 1, rim); if (tb) { g.save(); g.translate(32, 0); g.rotate(Math.PI / 2); paintBoard(g, tb, bm & 2, bm & 8, 9); g.restore(); } return; } // PixelLab 벽 앞면
    r(0, 8, 32, 1, rim);                // 벽 윗면 모서리
    r(0, 9, 32, 13, "#ddd3bd");         // 회벽
    r(0, 9, 32, 1, "#efe6d2");
    r(0, 22, 32, 8, "#6d8a6c");         // 아래쪽 판벽(초록)
    r(0, 22, 32, 1, "#86a585"); r(0, 30, 32, 2, "#3e4f3e"); // 걸레받이
    for (const x of [7, 23]) r(x, 23, 1, 7, "#5b765a");
  });
}

// 학생 책상 + 의자(1칸). face: 칠판 쪽. 칠판이 왼쪽이면 의자는 오른쪽, 칠판이 위쪽이면 의자는 아래쪽
function seat(face) {
  return art(`P${face}`, (r, g) => {
    if (face === "r") { g.translate(S, 0); g.scale(-1, 1); }
    const top = "#d6ad75", hi = "#ecc893", side = "#9c6a3b", line = "#5a3a1e", chair = "#5f7fa8", chairD = "#3d5578", chairH = "#86a4c8";
    if (face === "u" || face === "d") { // 칠판이 위: 위쪽에 책상, 아래쪽에 의자(등받이가 맨 아래)
      r(4, 23, 24, 2, "rgba(0,0,0,0.2)");
      r(10, 17, 12, 8, chair); r(10, 17, 12, 1, chairH); r(10, 24, 12, 1, chairD); // 앉는 판
      r(9, 25, 14, 4, chairD); r(9, 25, 14, 1, chairH);                         // 등받이
      r(3, 14, 26, 3, "rgba(0,0,0,0.22)");
      r(3, 2, 26, 10, top); r(3, 2, 26, 1, line); r(4, 3, 24, 1, hi); r(3, 2, 1, 10, line); r(28, 2, 1, 10, line);
      r(3, 12, 26, 3, side); r(3, 15, 26, 1, line); r(4, 16, 2, 2, line); r(26, 16, 2, 2, line);
      r(9, 4, 8, 6, "#f2efe6"); r(9, 4, 8, 1, "#9aa6c8"); r(19, 6, 6, 1, "#d84a3a");
      return;
    }
    // 칠판이 왼쪽: 왼쪽에 책상, 오른쪽에 의자(등받이가 맨 오른쪽)
    r(21, 26, 10, 3, "rgba(0,0,0,0.2)");
    r(20, 10, 8, 13, chair); r(20, 10, 8, 1, chairH); r(20, 22, 8, 1, chairD);    // 앉는 판
    r(27, 7, 3, 19, chairD); r(27, 7, 1, 19, chairH);                             // 등받이
    r(20, 23, 2, 4, chairD); r(25, 23, 2, 4, chairD);                             // 의자 다리
    r(3, 27, 15, 3, "rgba(0,0,0,0.22)");
    r(3, 4, 15, 18, top); r(3, 4, 15, 1, line); r(4, 5, 13, 1, hi); r(3, 4, 1, 18, line); r(17, 4, 1, 18, line);
    r(3, 22, 15, 4, side); r(3, 26, 15, 1, line); r(4, 27, 2, 3, line); r(15, 27, 2, 3, line);
    r(6, 8, 7, 9, "#f2efe6"); r(6, 8, 1, 9, "#9aa6c8"); r(9, 18, 6, 1, "#d84a3a");  // 공책(칠판 쪽으로 펼침)과 연필
  });
}

function desk(m, teacher) { // 교탁·큰 실험 책상. m: 같은 가구가 붙은 쪽(1 위 2 오른쪽 4 아래 8 왼쪽) → 이어서 그림
  return art(`D${m}${teacher}`, (r) => {
    const [top, hi, face, line] = teacher ? ["#8d5a33", "#a56d42", "#5c381c", "#2e1a0c"] : ["#d6ad75", "#ecc893", "#9c6a3b", "#5a3a1e"];
    const n = m & 1, e = m & 2, s = m & 4, w = m & 8;
    const x0 = w ? 0 : 3, x1 = e ? 32 : 29, y0 = n ? 0 : 4, y1 = s ? 32 : 21;
    if (!s) r(x0 + 2, 28, x1 - x0 - 4, 3, "rgba(0,0,0,0.25)"); // 바닥 그림자
    r(x0, y0, x1 - x0, y1 - y0, top);
    if (!n) { r(x0, y0, x1 - x0, 1, line); r(x0 + (w ? 0 : 1), y0 + 1, x1 - x0 - (w ? 0 : 1) - (e ? 0 : 1), 1, hi); }
    if (!w) r(x0, y0, 1, y1 - y0, line);
    if (!e) r(x1 - 1, y0, 1, y1 - y0, line);
    if (!s) { // 앞면과 다리
      r(x0, y1, x1 - x0, 5, face); r(x0, y1 + 5, x1 - x0, 1, line);
      if (!w) r(x0 + 1, y1 + 6, 3, 4, line);
      if (!e) r(x1 - 4, y1 + 6, 3, 4, line);
      if (teacher) r(x0 + 3, y1 + 1, x1 - x0 - 6, 3, "#4a2c14"); // 교탁 앞판
    }
  });
}

// 칠판 그림을 세로 좌표(깊이 x, 이어진 방향 y)로 그림. a·b는 이어지지 않은 두 끝
// 아래 칸이 가로로 이어진 칠판이면 그 이어짐(오른쪽 2·왼쪽 8), 아니면 -1
const hbm = (map, x, y) => { const B = (dx, dy) => map[y + dy]?.[x + dx] === "B"; return B(0, 1) && (B(-1, 1) || B(1, 1)) && !B(0, 2) ? (B(1, 1) ? 2 : 0) | (B(-1, 1) ? 8 : 0) : -1; };
function paintBoard(g, tb, a, b, x) {
  g.imageSmoothingEnabled = false;
  const y0 = a ? 0 : 3, y1 = b ? 32 : 29, h = tb.height, L = h - 16; let y = y0;
  if (!a) { g.drawImage(tb, 0, 0, 22, 8, x, y, 22, 8); y += 8; }
  const yEnd = y1 - (b ? 0 : 8);
  while (y < yEnd) { const hh = Math.min(L, yEnd - y); g.drawImage(tb, 0, 8, 22, hh, x, y, 22, hh); y += hh; }
  if (!b) g.drawImage(tb, 0, h - 8, 22, 8, x, yEnd, 22, 8);
}
function board(m, v) {
  const tb = tex("board_0"); // 칠판: 나무 틀 + 짙은 초록 판 + 분필 글씨 + 분필 받침. 이어진 쪽으로 길게, 칸마다 글씨가 다름
  return art(`B${m}${v}${tb ? 1 : 0}`, (r, g) => {
    const vert = (m & 5) || !(m & 10), n = m & 1, s2 = m & 4, e = m & 2, w = m & 8;
    if (!vert && tb) { // 가로 칠판은 위쪽 벽 앞면에 달려 있고, 이 칸은 분필 받침대(턱)만
      const x0 = w ? 0 : 3, x1 = e ? 32 : 29;
      r(x0, 0, x1 - x0, 3, "#9a7048"); r(x0, 0, x1 - x0, 1, "#c29a6a"); r(x0, 3, x1 - x0, 1, "#5a3a1e"); r(x0, 4, x1 - x0, 3, "rgba(0,0,0,0.22)");
      const h2 = hash(m, v + 5); if (w || e) { r(x0 + 4 + h2 % 7, 1, 4, 1, "#ffffff"); r(x0 + 14 + (h2 >> 3) % 6, 1, 3, 1, "#f2c84a"); }
      return;
    }
    if (!vert) { g.translate(S, 0); g.rotate(Math.PI / 2); } // 가로 칠판은 세로 칠판을 돌려서
    const a = vert ? n : e, b = vert ? s2 : w;                 // 칠판의 두 끝(이어지면 틀 없음). 돌리면 오른쪽 끝이 위로 감
    const y0 = a ? 0 : 3, y1 = b ? 32 : 29;
    if (tb) { // 벽에 딱 붙임(x=0), 그림자는 판 앞쪽 바닥에
      r(24, y0 + 1, 3, y1 - y0 - 1, "rgba(0,0,0,0.22)");
      paintBoard(g, tb, a, b, 1);
      return;
    }
    r(4, y0, 4, y1 - y0, "rgba(0,0,0,0.25)");
    r(6, y0, 18, y1 - y0, "#7a5230"); r(6, y0, 1, y1 - y0, "#4a2e16"); r(23, y0, 1, y1 - y0, "#4a2e16"); // 나무 틀
    if (!a) { r(6, y0, 18, 3, "#7a5230"); r(6, y0, 18, 1, "#a8784a"); }
    if (!b) r(6, y1 - 3, 18, 3, "#7a5230");
    const by0 = a ? 0 : y0 + 3, by1 = b ? 32 : y1 - 3;
    r(8, by0, 14, by1 - by0, "#1f3d2c"); r(9, by0, 1, by1 - by0, "#2c5240");   // 판 + 빛 반사
    const h = hash(m, v * 7 + 3);
    for (let i = 0; i < 4; i++) { const yy = by0 + 3 + i * 6; if (yy + 1 < by1) r(11 + (h >> i) % 3, yy, 4 + (h >> (i + 4)) % 6, 1, "#dfe8df"); } // 분필 글씨 줄
    if (v === 1) { r(12, by0 + 10, 7, 7, "#1f3d2c"); r(12, by0 + 10, 7, 1, "#f0e6a0"); r(12, by0 + 16, 7, 1, "#f0e6a0"); r(12, by0 + 10, 1, 7, "#f0e6a0"); r(18, by0 + 10, 1, 7, "#f0e6a0"); } // 노란 분필 그림
    r(24, y0, 4, y1 - y0, "#9a7048"); r(27, y0, 1, y1 - y0, "#5a3a1e");      // 분필 받침
    if (v === 2) { r(24, 9, 3, 2, "#ffffff"); r(24, 13, 3, 2, "#f2c84a"); r(24, 17, 3, 5, "#3a3a46"); } // 분필·지우개
  });
}

function locker(m, hide) { // 교실 사물함(L)과 숨을 수 있는 사물함(H)
  return art(`L${m}${hide}`, (r) => {
    const [body, dark, hi] = hide ? ["#c08a4a", "#6e4a22", "#dcae72"] : ["#6c7b93", "#3c4558", "#8d9bb2"];
    const n = m & 1, s = m & 4, x0 = 3, x1 = 29, y0 = n ? 0 : 2, y1 = s ? 32 : 28;
    if (!s) r(x0 + 1, 29, x1 - x0 - 2, 3, "rgba(0,0,0,0.25)");
    r(x0, y0, x1 - x0, y1 - y0, body); r(x0, y0, 1, y1 - y0, dark); r(x1 - 1, y0, 1, y1 - y0, dark);
    if (!n) { r(x0, y0, x1 - x0, 1, dark); r(x0 + 1, y0 + 1, x1 - x0 - 2, 2, hi); }
    if (!s) r(x0, y1 - 1, x1 - x0, 1, dark);
    r(15, y0 + 1, 1, y1 - y0 - 2, dark);                          // 문 두 짝
    for (const vy of [6, 9, 12]) { r(6, vy, 6, 1, dark); r(19, vy, 6, 1, dark); } // 통풍구
    r(12, 17, 2, 4, "#e8e2d0"); r(18, 17, 2, 4, "#e8e2d0");      // 손잡이
    if (hide) { r(15, y0 + 1, 2, y1 - y0 - 2, "#2a1a0a"); r(13, 23, 6, 2, "#fff2b0"); } // 살짝 열린 틈과 표시
  });
}

function door(vert, kind) { // vert: 좌우로 통하는 문(세로 벽). kind: + 교실 문, a·b·c 열쇠 문, r 옥상 문, G 보충실 문
  return art(`O${vert}${kind}`, (r) => {
    const panel = kind === "G" ? "#8a2a2a" : kind === "r" ? "#8a929c" : "abc".includes(kind) ? "#6a5a7a" : "#9c6b3c";
    const frame = "#3e2a18", glass = kind === "G" ? "#2a1010" : "#a9d3e6";
    if (vert) { // 세로 벽(복도 옆)의 문: 위에서 보면 벽 줄을 따라 선 얇은 문짝. 위아래는 벽 끝(문설주), 양옆은 문턱
      r(0, 0, 32, 32, "#8b6a4a"); r(0, 0, 32, 32, "rgba(0,0,0,0.15)");      // 나무 문턱
      r(10, 0, 12, 4, "#2a2440"); r(10, 28, 12, 4, "#2a2440"); r(10, 3, 12, 1, "#4b4468"); r(10, 28, 12, 1, "#4b4468"); // 문설주
      r(12, 4, 8, 24, panel); r(12, 4, 1, 24, "#00000055"); r(19, 4, 1, 24, "#ffffff33"); // 문짝(두께)
      r(14, 8, 4, 7, glass); r(14, 8, 4, 1, frame);                         // 문 유리(좁게)
      if (kind === "G") for (const y of [9, 12]) r(14, y, 4, 1, "#5a5a60");
      r(10, 18, 2, 3, "#f0d27a"); r(20, 18, 2, 3, "#f0d27a");               // 양쪽 손잡이
      if ("abc".includes(kind)) r(12, 21, 8, 3, "#c8c8d0");
      r(0, 30, 32, 2, "rgba(0,0,0,0.25)");
      return;
    }
    r(0, 0, 32, 32, frame); r(0, 0, 32, 2, "#4b4468");
    r(4, 3, 24, 29, panel); r(4, 3, 24, 1, "#c8a070");
    r(8, 7, 16, 9, frame); r(9, 8, 14, 7, glass);                  // 문 유리창
    if (kind === "G") for (const x of [11, 15, 19]) r(x, 8, 1, 7, "#5a5a60"); // 쇠창살
    r(8, 19, 16, 1, frame); r(8, 25, 16, 1, frame);
    r(23, 20, 2, 3, "#f0d27a");                                     // 손잡이
    if ("abc".includes(kind)) r(21, 18, 5, 6, "#c8c8d0");           // 자물쇠 판
  });
}

// 계단 2×2칸을 64×64 한 장으로 그리고 칸마다 4분의 1씩 씀 → 화살표는 계단마다 하나.
// 들어오는 쪽(from: 0 아래에서, 1 위에서)을 기준으로, 올라가는 계단은 멀어질수록 밝고 단마다 앞면(챌판)이 보이며,
// 내려가는 계단은 멀어질수록 어둡고 단 끝 너머로 그림자가 진다
function stairs(up, from, qx, qy) {
  return art(`S${up}${from}${qx}${qy}`, (r, g) => {
    g.translate(-qx * S, -qy * S);
    if (from) { g.translate(0, 2 * S); g.scale(1, -1); }       // 위에서 들어오면 위아래를 뒤집어 그림
    const N = 8, H = 64 / N;
    for (let i = 0; i < N; i++) {                              // i=0이 가장 먼 단(화면 위쪽)
      const t = i / (N - 1), y = i * H;
      if (up) {
        const L = Math.round(225 - t * 60), tread = `rgb(${L},${L - 6},${L - 18})`, riser = `rgb(${L - 70},${L - 74},${L - 84})`;
        r(0, y, 64, H - 3, tread); r(0, y, 64, 1, `rgb(${L + 15},${L + 10},${L})`); r(0, y + H - 3, 64, 3, riser);
      } else {
        const L = Math.round(90 + t * 110), tread = `rgb(${L},${L - 6},${L - 18})`;
        r(0, y, 64, H, tread); r(0, y, 64, 2, `rgba(0,0,0,${0.45 - t * 0.3})`); r(0, y + H - 1, 64, 1, `rgb(${L + 25},${L + 20},${L + 10})`); // 단 끝 모서리(밝음)
      }
    }
    if (!up) { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    r(0, 0, 3, 64, "#4a4458"); r(61, 0, 3, 64, "#4a4458"); r(3, 0, 1, 64, "#6a6480"); // 양옆 난간
    if (from) { g.translate(0, 2 * S); g.scale(1, -1); }       // 화살표는 뒤집지 않고 위(올라감)·아래(내려감)로
    const ac = up ? "#ffd84a" : "#7fc4ff", dk = "#2a2438", ay = up ? 18 : 46, d = up ? 1 : -1;
    for (let k = 0; k < 8; k++) { r(32 - k - 1, ay + d * k - 1, 2 * k + 4, 3, dk); }
    for (let k = 0; k < 8; k++) { r(32 - k, ay + d * k, 2 * k + 2, 2, ac); }
    r(28, ay + d * 8, 8, d * 16, dk); r(29, ay + d * 8, 6, d * 15, ac);
  });
}

// 벽에 걸린 온도계(아르떼라운지). v 0: 대기 없는 지구(−18 ℃, 파랑, 낮음) 1: 대기 있는 지구(15 ℃, 빨강, 높음)
const thermo = v => art("Y" + v, (r) => {
  r(9, 2, 14, 27, "#f4efe4"); r(9, 2, 14, 1, "#ffffff"); r(9, 28, 14, 1, "#b9b1a2");          // 나무 판
  r(14, 4, 4, 19, "#dfe8ef"); r(13, 21, 6, 6, "#dfe8ef");                                      // 유리관·구
  const liq = v ? "#d8433a" : "#3a7bd5", top = v ? 9 : 17;
  r(15, top, 2, 22 - top, liq); r(14, 22, 4, 4, liq);
  for (let y = 5; y < 22; y += 3) r(19, y, 2, 1, "#5a5248");                                   // 눈금
  r(10, 4, 3, 2, v ? "#d8433a" : "#3a7bd5");                                                   // 색 표시(A 파랑·B 빨강)
});

// 조각상(조소 1실): 받침대 위 석고 두상(곱슬머리·이마·눈두덩·코·귀). 빛은 왼쪽 위 → 오른쪽 면이 그늘. 밀 수 있게 받침대 옆면을 진하게
const statue0 = () => art("Q", (r) => {
  const W = "#f3efe6", L = "#ffffff", M = "#d9d2c4", Dk = "#b3aa99", X = "#8f8676";
  r(6, 28, 21, 3, "rgba(0,0,0,0.3)");                                                        // 그림자
  r(8, 23, 16, 6, "#8a8378"); r(8, 23, 16, 1, "#b3ab9f"); r(8, 27, 16, 2, "#5e584f");        // 받침대
  r(10, 21, 12, 2, M); r(13, 18, 6, 4, W); r(17, 18, 2, 4, Dk);                              // 목 받침·목
  r(10, 7, 12, 12, W); r(9, 9, 1, 8, W); r(22, 9, 1, 8, M); r(11, 19, 10, 1, W); r(13, 20, 6, 1, M); // 얼굴 윤곽(턱이 좁아짐)
  r(19, 8, 3, 11, M); r(21, 10, 1, 7, Dk);                                                   // 오른쪽 그늘
  r(8, 11, 2, 4, M); r(22, 11, 2, 4, Dk); // 귀
  for (const [x, y] of [[10, 3], [13, 2], [16, 2], [19, 3], [9, 5], [21, 5], [12, 4], [17, 4]]) { r(x, y, 3, 3, W); r(x, y, 1, 1, L); r(x + 2, y + 2, 1, 1, Dk); } // 곱슬머리
  r(9, 6, 14, 3, W); r(10, 6, 4, 1, L);                                                      // 머리 아랫단·이마 빛
  r(11, 11, 3, 1, Dk); r(18, 11, 3, 1, X); r(12, 12, 2, 1, M); r(18, 12, 2, 1, Dk);          // 눈두덩·눈
  r(15, 11, 2, 5, L); r(16, 14, 2, 2, Dk);                                                   // 콧등·콧망울 그늘
  r(14, 17, 4, 1, Dk); r(14, 16, 4, 1, M);                                                   // 입술
});

// PixelLab 물건 그림을 한 칸으로. 못 불러왔으면 null → 코드로 그린 기본 그림
const texTile = (key, name) => { const t = tex(name); return t ? art(key + "t", (r, g) => { g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0); }) : null; };
// 조소 2실 미로 벽에 쓰는 물건 14가지(r로 그림. 밑바닥이 y=19쯤)
const ITEMS = [
  r => { const W = "#f1ede4", M = "#d5cdbe", D = "#a79e8c"; r(11, 16, 10, 3, M); r(13, 12, 6, 5, W); r(17, 12, 2, 5, D);            // 석고 두상
    r(10, 2, 12, 11, W); r(19, 3, 3, 10, M); r(21, 5, 1, 6, D); for (const x of [10, 13, 16, 19]) r(x, 1, 3, 3, W); r(12, 7, 3, 1, D); r(17, 7, 2, 1, D); r(15, 7, 2, 4, "#ffffff"); r(14, 11, 4, 1, D); },
  r => { const W = "#efeae0", M = "#cfc7b7", D = "#a39a88"; r(9, 17, 14, 2, M); r(10, 4, 12, 13, W); r(18, 5, 4, 12, M); r(21, 6, 1, 10, D); // 석고 토르소
    r(8, 5, 3, 4, W); r(21, 5, 3, 4, M); r(13, 2, 6, 3, W); r(13, 8, 2, 1, D); r(17, 8, 2, 1, D); r(15, 11, 2, 4, M); },
  r => { r(8, 16, 16, 3, "#6b6f78"); r(8, 16, 16, 1, "#8d929c"); r(10, 7, 12, 9, "#8a6b52"); r(12, 5, 8, 3, "#9a7a5f"); r(18, 7, 4, 9, "#6f5440"); r(12, 9, 3, 2, "#a88a6e"); }, // 물레 위 흙덩이
  r => { r(10, 8, 12, 11, "#7d8791"); r(10, 8, 12, 2, "#a3adb7"); r(20, 10, 2, 9, "#5f6871"); r(12, 2, 1, 7, "#b08a5a"); r(15, 1, 1, 8, "#d9d2c4"); r(18, 3, 1, 6, "#8a5a2e"); r(14, 0, 3, 2, "#c95a4a"); }, // 도구 꽂은 양동이
  r => { r(7, 8, 18, 11, "#b08a5a"); r(7, 8, 18, 2, "#c9a476"); r(15, 8, 2, 11, "#8a683f"); r(21, 10, 4, 9, "#96744a"); r(9, 12, 5, 3, "#e8e0cc"); },                     // 종이 상자
  r => { r(6, 10, 14, 9, "#b08a5a"); r(6, 10, 14, 2, "#c9a476"); r(12, 3, 13, 8, "#a07c50"); r(12, 3, 13, 2, "#c09a6a"); r(18, 3, 1, 8, "#7d5f3a"); r(12, 10, 1, 9, "#8a683f"); }, // 상자 두 개
  r => { for (const [x, c] of [[7, "#c95a4a"], [13, "#4a7ac9"], [19, "#d9b04a"]]) { r(x, 11, 6, 8, "#d5d8dd"); r(x, 11, 6, 2, c); r(x + 4, 13, 2, 6, "#a9adb5"); r(x + 1, 15, 3, 2, c); } r(11, 5, 6, 6, "#d5d8dd"); r(11, 5, 6, 2, "#5a8a4a"); }, // 물감 통
  r => { const W = "#e4dfd3", M = "#c4bdae", D = "#9d9584"; r(8, 6, 16, 13, W); r(11, 2, 10, 5, W); r(19, 4, 5, 15, M); r(10, 8, 1, 11, D); r(15, 6, 1, 13, M); r(20, 9, 1, 10, D); r(11, 2, 10, 1, "#f6f2ea"); }, // 천을 덮은 작품
  r => { r(11, 17, 10, 2, "#6e4a2a"); r(15, 5, 2, 12, "#8a8f98"); r(13, 2, 6, 4, "#8a6b52"); r(10, 7, 12, 2, "#8a8f98"); r(10, 9, 2, 4, "#8a6b52"); r(20, 9, 2, 3, "#8a6b52"); r(13, 12, 2, 5, "#8a6b52"); r(17, 12, 2, 5, "#8a6b52"); }, // 뼈대에 흙을 붙이다 만 인체상
  r => { r(11, 6, 10, 13, "#b5694a"); r(9, 9, 14, 7, "#b5694a"); r(13, 3, 6, 3, "#c97b5a"); r(12, 2, 8, 1, "#8f4f36"); r(19, 7, 3, 11, "#955338"); r(11, 9, 2, 4, "#d08a68"); r(10, 13, 12, 1, "#8f4f36"); }, // 초벌 항아리
  r => { r(6, 15, 20, 4, "#e9e1cf"); r(6, 15, 20, 1, "#fbf6ea"); r(8, 11, 17, 4, "#3f5a7a"); r(8, 11, 17, 1, "#5a7a9c"); r(7, 7, 18, 4, "#d9cdb6"); r(7, 7, 18, 1, "#efe6d2"); r(10, 4, 13, 3, "#7a3e36"); }, // 화판·스케치북 더미
  r => { r(9, 13, 14, 3, "#8a6a4a"); r(9, 13, 14, 1, "#a8845e"); r(10, 3, 2, 10, "#7d8791"); r(20, 3, 2, 10, "#7d8791"); r(10, 7, 12, 1, "#7d8791"); r(9, 16, 14, 3, "#6e5238"); },                       // 뒤집어 올린 걸상
  r => { const W = "#efeae0", M = "#cdc5b5"; r(7, 9, 9, 10, W); r(7, 9, 9, 1, "#ffffff"); r(14, 10, 2, 9, M); r(18, 17, 8, 2, M); r(20, 12, 4, 5, W); r(21, 8, 2, 4, W); r(22, 9, 2, 10, M); },             // 석고 기하 모형(정육면체·원뿔)
  r => { r(7, 14, 9, 2, "#7d8791"); r(16, 13, 4, 4, "#8a5a2e"); r(9, 9, 2, 5, "#d9d2c4"); r(20, 9, 6, 6, "#8a6b52"); r(21, 8, 4, 1, "#9a7a5f"); r(12, 17, 6, 1, "#d9d2c4"); },                             // 조각칼·망치·흙 조금
];
// 틈새 잡동사니(벽이 이어지는 쪽 가장자리에 놓아 더미가 끊겨 보이지 않게 함). (r, x, y): 왼쪽 위 자리
const CLUTTER = [
  (r, x, y) => { r(x, y + 2, 6, 6, "#d5d8dd"); r(x, y + 2, 6, 2, "#c95a4a"); r(x + 4, y + 4, 2, 4, "#a9adb5"); },                     // 물감 통
  (r, x, y) => { r(x, y + 3, 7, 5, "#b08a5a"); r(x, y + 3, 7, 1, "#c9a476"); r(x + 3, y + 3, 1, 5, "#8a683f"); },                      // 작은 상자
  (r, x, y) => { r(x, y + 4, 7, 4, "#8a6b52"); r(x + 1, y + 3, 5, 1, "#9a7a5f"); r(x + 5, y + 5, 2, 3, "#6f5440"); },                  // 흙덩이
  (r, x, y) => { r(x, y + 5, 7, 3, "#e9e1cf"); r(x, y + 5, 7, 1, "#fbf6ea"); r(x + 1, y + 2, 5, 3, "#3f5a7a"); },                      // 스케치북
  (r, x, y) => { r(x + 1, y, 2, 8, "#e8e0cc"); r(x + 4, y + 1, 2, 7, "#d9cdb6"); r(x + 1, y, 2, 1, "#ffffff"); },                      // 둘둘 만 종이
  (r, x, y) => { r(x, y + 4, 7, 4, "#efeae0"); r(x + 2, y + 2, 3, 2, "#efeae0"); r(x + 5, y + 5, 2, 3, "#cdc5b5"); },                  // 석고 조각
];
// 조소 2실 미로 벽: 작품대에 올리거나 바닥에 그냥 내려놓은 작품·재료 더미(v: 물건, m: 같은 벽이 붙은 쪽, h: 섞는 수). 바닥은 그대로 보임
const junk = (m, v, h) => art(`w${m}_${v}_${h & 15}`, (r) => {
  const stand = [0, 1, 2, 7, 8, 9, 12].includes(v) && (h & 1);                           // 조각 작품은 절반쯤 작품대 위에
  const k = stand ? 1.25 : 1.5, by = stand ? 20 : 29;                                  // 키움 배율, 물건 밑바닥 높이
  const big = (x, y, w, hh, c) => { const x0 = Math.round(16 + (x - 16) * k), x1 = Math.round(16 + (x + w - 16) * k), y0 = Math.round(by - (19 - y) * k), y1 = Math.round(by - (19 - y - hh) * k); r(x0, Math.max(0, y0), x1 - x0, y1 - Math.max(0, y0), c); };
  r(3, 27, 26, 4, "rgba(0,0,0,0.3)");                                                   // 바닥 그림자
  if (stand) { r(6, 19, 20, 4, "#8f7152"); r(6, 19, 20, 1, "#a98a66"); r(6, 22, 20, 1, "#5a4430");   // 작품대: 네모 판 + 기둥 + 발
    r(14, 23, 4, 6, "#6a513a"); r(15, 23, 1, 6, "#8a6a4a"); r(9, 28, 14, 2, "#5a4430"); r(9, 28, 14, 1, "#7a5f44"); }
  ITEMS[v](big);
  if (m & 2) CLUTTER[(h >> 2) % 6](r, 25, 22);                                          // 오른쪽으로 벽이 이어짐 → 사이에 잡동사니
  if (m & 4) CLUTTER[(h >> 5) % 6](r, 2 + (h >> 8) % 6, 24);                             // 아래로 이어짐
  if (!(m & 2) && (h & 2)) CLUTTER[(h >> 9) % 6](r, 0, 23);                              // 가끔 왼쪽 발치에도
});
// 작품 보관실: 캔버스·액자·도화지 더미·말아 둔 종이·화판 가방(v%6으로 모양을 바꿈). 세운 것은 아래쪽 그림자 위에 얹힌다
const canvasArt = (r, x, y, w, h, bg, kind) => { // 틀 + 캔버스 + 간단한 그림(0 풍경, 1 인물, 2 추상)
  r(x, y, w, h, "#5b4630"); r(x + 1, y + 1, w - 2, h - 2, bg); r(x + 1, y + 1, w - 2, 1, "#ffffff");
  const iw = w - 4, ih = h - 4, ix = x + 2, iy = y + 2;
  if (kind === 0) { r(ix, iy, iw, ih >> 1, "#8fb8e0"); r(ix, iy + (ih >> 1), iw, ih - (ih >> 1), "#5a8a4a"); r(ix + 1, iy + (ih >> 1) - 1, Math.max(2, iw >> 1), 2, "#3f6a38"); }
  else if (kind === 1) { r(ix, iy, iw, ih, "#d9b88a"); r(ix + (iw >> 2), iy + 1, Math.max(2, iw >> 1), Math.max(2, ih >> 1), "#e8c9a0"); r(ix + 1, iy + ih - 3, iw - 2, 3, "#4a6a9a"); }
  else { r(ix, iy, iw, ih, "#f0e6d6"); r(ix, iy, iw >> 1, ih >> 1, "#c95a4a"); r(ix + (iw >> 1), iy + (ih >> 1), iw - (iw >> 1), ih - (ih >> 1), "#2c4a6e"); r(ix + 1, iy + ih - 2, iw - 2, 1, "#d9b04a"); }
};
const PILES = [
  r => { r(2, 27, 28, 3, "rgba(0,0,0,0.3)"); canvasArt(r, 4, 9, 13, 19, "#f4efe4", 0); canvasArt(r, 14, 5, 14, 23, "#e9dcc0", 1); r(14, 22, 3, 6, "#5b4630"); }, // 풍경·인물 캔버스 두 장을 서로 기대 세움
  r => { r(2, 27, 28, 3, "rgba(0,0,0,0.3)"); // 도화지 더미(납작) + 말아 세운 도화지
    for (let i = 0; i < 5; i++) { r(3, 25 - i * 2, 20, 2, i & 1 ? "#f1ecdf" : "#fbf8ef"); r(3, 26 - i * 2, 20, 1, "#cfc6b0"); }
    r(20, 8, 8, 19, "#f4efe4"); r(20, 8, 2, 19, "#d8d0bc"); r(26, 8, 2, 19, "#e6dfcc"); r(20, 8, 8, 2, "#cfc6b0"); r(20, 15, 8, 1, "#c95a4a"); r(20, 21, 8, 1, "#c95a4a"); },
  r => { r(2, 27, 28, 3, "rgba(0,0,0,0.3)"); // 화판 가방(포트폴리오) 기대 세움 + 작은 캔버스
    r(5, 4, 17, 24, "#2f3c4f"); r(5, 4, 17, 2, "#4a5a72"); r(5, 4, 2, 24, "#1f2a39"); r(20, 6, 2, 22, "#1f2a39"); r(9, 12, 9, 4, "#e9dcc0"); r(9, 12, 9, 1, "#ffffff"); r(13, 19, 1, 8, "#c95a4a"); r(11, 19, 5, 1, "#c95a4a");
    canvasArt(r, 21, 15, 9, 13, "#f0e6d6", 2); },
  r => { r(2, 27, 28, 3, "rgba(0,0,0,0.3)"); // 칸칸이 도화지를 꽂아 둔 나무 보관대
    r(3, 4, 26, 24, "#7a5532"); r(3, 4, 26, 2, "#a07848"); r(3, 26, 26, 2, "#5a3a1e");
    const cols = ["#f4efe4", "#e9dcc0", "#f0d9d9", "#d9e4ef", "#f4efe4", "#e6e0cf"];
    for (let c = 0; c < 6; c++) { r(5 + c * 4, 7, 3, 18, cols[c]); r(5 + c * 4, 7, 3, 1, "#ffffff"); r(7 + c * 4, 7, 1, 18, "#bdb49d"); r(4 + c * 4, 7, 1, 18, "#5a3a1e"); }
    r(28, 7, 1, 18, "#5a3a1e"); },
  r => { r(3, 27, 26, 3, "rgba(0,0,0,0.3)"); // 도화지 말이를 꽂은 통
    r(6, 17, 20, 11, "#6b7a8a"); r(6, 17, 20, 2, "#8c9bab"); r(6, 26, 20, 2, "#4a5663"); r(6, 21, 20, 1, "#55626f");
    [[8, 5, "#f4efe4"], [13, 3, "#f0d9d9"], [18, 6, "#d9e4ef"], [22, 4, "#e9dcc0"]].forEach(([x, y, c]) => { r(x, y, 4, 15, c); r(x, y, 1, 15, "#cfc6b0"); r(x + 3, y, 1, 15, "#c4bba3"); r(x, y, 4, 1, "#ffffff"); }); },
  r => { r(2, 27, 28, 3, "rgba(0,0,0,0.3)"); // 뒤집어 쌓은 캔버스(나무 틀 뒷면) + 앞을 향한 캔버스 한 장
    r(3, 12, 14, 16, "#b08a5a"); r(3, 12, 14, 1, "#cfa874"); r(5, 14, 10, 12, "#9a7448"); r(5, 14, 10, 1, "#7d5d36"); r(9, 14, 2, 12, "#7d5d36");
    canvasArt(r, 15, 7, 14, 21, "#e9dcc0", 0); r(15, 7, 1, 21, "#46361f"); },
];
const pile0 = v => art("A" + v, (r) => PILES[v % 6](r));
// ── 새 가구 ──
const monitor = () => art("PM", (r) => { // 컴퓨터 책상 위: 모니터 + 키보드(책상 그림 위에 겹쳐 그림)
  r(9, 3, 14, 10, "#2b2f3a"); r(10, 4, 12, 8, "#4f86c6"); r(10, 4, 12, 2, "#7fb0e6"); r(15, 13, 2, 3, "#2b2f3a"); r(12, 15, 8, 1, "#2b2f3a");
  r(9, 17, 14, 3, "#e4e4e8"); for (let x = 10; x < 22; x += 2) r(x, 18, 1, 1, "#9a9aa4");
});
const easel0 = () => art("E", (r) => { // 이젤 + 그리다 만 캔버스
  r(8, 28, 17, 3, "rgba(0,0,0,0.25)");
  r(9, 6, 2, 22, "#8a5a2e"); r(21, 6, 2, 22, "#8a5a2e"); r(15, 4, 2, 24, "#6e4520");     // 다리
  r(7, 20, 18, 2, "#6e4520");                                                            // 받침
  r(8, 4, 16, 16, "#f4efe4"); r(8, 4, 16, 1, "#c9c0ae"); r(8, 19, 16, 1, "#c9c0ae");      // 캔버스
  r(11, 9, 6, 5, "#c95a4a"); r(15, 11, 5, 4, "#4a7ac9"); r(11, 15, 9, 1, "#5a8a4a");      // 그림
});
const plinth0 = () => art("U", (r) => { // 좌대 위 석고 정육면체·구(정물)
  r(7, 27, 19, 3, "rgba(0,0,0,0.25)");
  r(8, 17, 16, 11, "#f1ede6"); r(8, 17, 16, 2, "#ffffff"); r(8, 26, 16, 2, "#c8c1b5");    // 좌대
  r(10, 9, 8, 8, "#e9e4da"); r(10, 9, 8, 1, "#ffffff"); r(17, 9, 1, 8, "#c9c2b5");        // 정육면체
  r(18, 10, 5, 5, "#f4f1ea"); r(19, 10, 3, 1, "#ffffff"); r(22, 11, 1, 3, "#c9c2b5");     // 구
});
const panel0 = () => art("F", (r) => { // 전시 패널(그림 액자)
  r(6, 28, 21, 3, "rgba(0,0,0,0.25)");
  r(8, 24, 2, 5, "#3a3a46"); r(22, 24, 2, 5, "#3a3a46");                                 // 다리
  r(4, 3, 24, 22, "#2e2a36"); r(6, 5, 20, 18, "#d9b04a"); r(7, 6, 18, 16, "#2c4a6e");     // 액자
  r(7, 15, 18, 7, "#3f6f4a"); r(17, 8, 5, 5, "#f0d27a"); r(9, 12, 7, 4, "#5a7fa8");        // 풍경화
});
// 갤러리 전시 패널: 실제 그림(art/)을 줄여 넣은 액자. i: 그림 번호, 액자 모양은 번호마다 다르게(금테·짙은 나무·흰 테, 가로·세로)
const framed = i => { const img = artImg(i); if (!img.naturalWidth) return panel(); // 아직 못 불러왔으면 기본 액자(불러온 뒤 다시 그려짐)
  return art("FG" + i, (r, g) => {
    const tall = img.naturalHeight > img.naturalWidth, [x, y, w, h] = tall ? [8, 1, 16, 23] : [3, 4, 26, 19];
    const [out, inn] = [["#8a6a1e", "#e0b84e"], ["#2a1c12", "#6e4a2a"], ["#8f8a80", "#f1ede4"]][i % 3];
    r(x + 2, 28, w - 4, 3, "rgba(0,0,0,0.3)"); r(x + 3, y + h, 2, 28 - y - h, "#2c2c36"); r(x + w - 5, y + h, 2, 28 - y - h, "#2c2c36"); // 그림자·다리
    r(x, y, w, h, out); r(x + 1, y + 1, w - 2, h - 2, inn); r(x + 1, y + 1, w - 2, 1, "rgba(255,255,255,0.35)");
    const s = Math.min(img.naturalWidth / (w - 4), img.naturalHeight / (h - 4)), sw = (w - 4) * s, sh = (h - 4) * s; // 액자 비율에 맞게 가운데를 잘라 넣음
    g.imageSmoothingEnabled = true; g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x + 2, y + 2, w - 4, h - 4);
  }); };
// 갤러리 좌대 위 작품(v): 청자 매병, 청동 추상 조각, 석고 흉상, 돌 조각, 유리 상자 속 도자기
const SCULPT = [
  r => { const C = "#7fa89a", H = "#a9c9bc", D = "#5a8073"; r(13, 13, 6, 3, C); r(11, 6, 10, 8, C); r(13, 3, 6, 3, C); r(14, 1, 4, 2, D); r(12, 7, 2, 5, H); r(19, 7, 2, 7, D); r(13, 9, 6, 1, "#e6efe9"); },
  r => { const B = "#7a5a34", H = "#b08a4e", D = "#4e3a22"; r(12, 13, 8, 3, D); r(14, 2, 4, 12, B); r(10, 5, 5, 3, B); r(17, 8, 6, 3, B); r(11, 4, 3, 1, H); r(14, 2, 1, 10, H); r(21, 8, 2, 3, D); r(16, 6, 2, 2, "#161018"); },
  r => { const W = "#f1ede4", M = "#d5cdbe", D = "#a79e8c"; r(10, 13, 12, 3, M); r(13, 10, 6, 4, W); r(11, 1, 10, 10, W); r(18, 2, 3, 9, M); for (const x of [11, 14, 17]) r(x, 0, 3, 2, W); r(13, 5, 2, 1, D); r(17, 5, 2, 1, D); r(15, 5, 2, 3, "#ffffff"); r(14, 8, 4, 1, D); },
  r => { const G = "#8d9299", H = "#b3b8be", D = "#63686f"; r(10, 4, 12, 12, G); r(12, 2, 8, 2, G); r(10, 4, 5, 4, H); r(18, 6, 4, 10, D); r(14, 8, 4, 4, "#3a3d44"); r(15, 9, 2, 2, G); },
  r => { r(9, 2, 14, 14, "rgba(190,220,235,0.35)"); r(9, 2, 14, 1, "#e6f2f8"); r(9, 2, 1, 14, "#cfe3ee"); r(22, 2, 1, 14, "#9db8c6"); r(13, 8, 6, 7, "#e9e4d6"); r(12, 10, 8, 3, "#e9e4d6"); r(14, 6, 4, 2, "#3f6f9a"); r(13, 11, 6, 1, "#3f6f9a"); r(11, 4, 2, 5, "rgba(255,255,255,0.5)"); },
];
const exhibit0 = v => art("UG" + v, (r) => {
  r(6, 28, 21, 3, "rgba(0,0,0,0.3)");
  r(8, 16, 16, 13, "#e6e1d6"); r(8, 16, 16, 2, "#fbf8f1"); r(8, 27, 16, 2, "#b9b2a4"); r(22, 18, 2, 9, "#cfc8ba"); // 흰 좌대
  r(12, 22, 8, 3, "#3a3640"); r(13, 23, 6, 1, "#d9b04a");                                                          // 작품 이름표
  SCULPT[v](r);
});
const bed = () => art("N", (r) => { // 보건실 침대(위에서 본 모습)
  r(4, 28, 25, 3, "rgba(0,0,0,0.25)");
  r(4, 2, 24, 26, "#9aa3ad"); r(5, 3, 22, 24, "#f2f4f6");                                // 틀 + 시트
  r(7, 4, 18, 6, "#ffffff"); r(7, 9, 18, 1, "#d6dbe0");                                   // 베개
  r(5, 13, 22, 14, "#7fa6cf"); r(5, 13, 22, 2, "#a8c6e4");                                // 이불
});
const copier = () => art("O", (r) => { // 복사기
  r(4, 27, 25, 3, "rgba(0,0,0,0.25)");
  r(5, 6, 22, 21, "#c9ccd2"); r(5, 6, 22, 2, "#e6e8ec"); r(5, 25, 22, 2, "#8e939c");      // 몸체
  r(7, 9, 18, 6, "#5d636e"); r(8, 10, 16, 4, "#3c414a");                                  // 덮개 유리
  r(7, 18, 8, 3, "#2f3540"); r(8, 19, 3, 1, "#6fe08a"); r(18, 18, 5, 5, "#f2f2f2");      // 조작판·종이
});
const mat = () => art("M", (r) => { // 현관 매트
  r(3, 5, 26, 22, "#7a2e2a"); r(3, 5, 26, 1, "#a8473f"); for (let y = 9; y < 26; y += 4) r(5, y, 22, 1, "#5e221f");
});

// ── 새 가구(방 배치 개편): p 칸막이 컴퓨터 책상 · I 칸막이 · g 싱크대 · q 정수기 · e 화장실 칸 · x 방송 장비 · o 원탁 · h 의자 ──
const divider = m => art("pd" + m, (r) => { // 붙은 p 책상 사이에 세운 칸막이(m: 이웃 p 방향 비트 위 1·오른쪽 2·아래 4·왼쪽 8)
  const C = "#9fb3c8", Hh = "#d6e2ee", Dk = "#6c7f94";
  if (m & 1) { r(1, 0, 30, 3, C); r(1, 0, 30, 1, Hh); r(1, 2, 30, 1, Dk); }
  if (m & 4) { r(1, 29, 30, 3, C); r(1, 29, 30, 1, Hh); r(1, 31, 30, 1, Dk); }
  if (m & 8) { r(0, 1, 3, 30, C); r(0, 1, 1, 30, Hh); r(2, 1, 1, 30, Dk); }
  if (m & 2) { r(29, 1, 3, 30, C); r(29, 1, 1, 30, Hh); r(31, 1, 1, 30, Dk); }
});
const screen = m => art("sc" + m, (r) => { // 칸막이(I): 이웃 I가 위·아래면 세로, 아니면 가로
  r(2, 27, 28, 3, "rgba(0,0,0,0.22)");
  if (m & 5) { r(12, 0, 8, 32, "#aab8c8"); r(12, 0, 2, 32, "#dbe6f1"); r(18, 0, 2, 32, "#74869a"); r(12, 0, 8, 2, "#dbe6f1"); }
  else { r(0, 12, 32, 8, "#aab8c8"); r(0, 12, 32, 2, "#dbe6f1"); r(0, 18, 32, 2, "#74869a"); }
});
const sink = () => art("g", (r) => { // 싱크대(개수대와 수도꼭지)
  r(2, 28, 28, 3, "rgba(0,0,0,0.25)");
  r(2, 5, 28, 23, "#c9ccd2"); r(2, 5, 28, 2, "#eceef2"); r(2, 26, 28, 2, "#8e939c");
  r(7, 10, 18, 12, "#6f8aa0"); r(8, 11, 16, 10, "#9ec3dd"); r(9, 12, 14, 2, "#c8e2f2"); r(15, 16, 2, 2, "#4a6277");
  r(14, 6, 4, 4, "#7a808a"); r(15, 3, 2, 4, "#b4bac4");
});
const purifier = () => art("q", (r) => { // 정수기
  r(7, 28, 18, 3, "rgba(0,0,0,0.25)");
  r(8, 3, 16, 25, "#dfe6ee"); r(8, 3, 16, 2, "#ffffff"); r(8, 26, 16, 2, "#9aa4b0"); r(22, 5, 2, 21, "#b9c3cf");
  r(10, 7, 12, 6, "#4f86c6"); r(11, 8, 10, 2, "#9cc4ec"); r(11, 16, 4, 3, "#d8433a"); r(17, 16, 4, 3, "#3a7bd5"); r(12, 22, 8, 3, "#5a636e");
});
const stall = () => art("e", (r) => { // 화장실 칸(문 닫힌 칸막이 + 위로 보이는 변기 뚜껑)
  r(2, 28, 28, 3, "rgba(0,0,0,0.25)");
  r(2, 3, 28, 25, "#b9c6d2"); r(2, 3, 28, 2, "#e4edf5"); r(2, 26, 28, 2, "#7c8b9a"); r(14, 4, 4, 22, "#9eaebd");
  r(9, 9, 14, 9, "#f4f6f8"); r(9, 9, 14, 2, "#ffffff"); r(11, 13, 10, 5, "#d8dee5"); r(13, 19, 6, 4, "#e9edf1"); r(21, 6, 3, 2, "#c9a24a");
});
const rack = () => art("x", (r) => { // 방송 장비(믹서·스피커 랙)
  r(2, 28, 28, 3, "rgba(0,0,0,0.3)");
  r(2, 3, 28, 25, "#2a2d36"); r(2, 3, 28, 2, "#4a4f5c"); r(2, 26, 28, 2, "#15171c");
  r(5, 7, 22, 6, "#15171c"); for (let x = 6; x < 26; x += 3) { r(x, 8, 1, 4, "#6fe08a"); r(x + 1, 8 + (x % 4), 1, 1, "#e8e8ee"); }
  r(5, 16, 10, 8, "#3a3e4a"); r(7, 18, 6, 4, "#5d636e"); r(18, 16, 9, 3, "#d8433a"); r(18, 21, 9, 3, "#e8c84a"); r(22, 17, 2, 1, "#ffffff");
});
const round = () => art("o", (r) => { // 원탁
  r(4, 27, 24, 3, "rgba(0,0,0,0.25)");
  r(10, 4, 12, 24, "#b08a5a"); r(6, 7, 20, 18, "#b08a5a"); r(4, 11, 24, 10, "#b08a5a"); r(8, 5, 16, 22, "#c9a476"); r(6, 9, 20, 14, "#c9a476"); r(11, 7, 8, 3, "#e0c294");
});
const chair = () => art("h", (r) => { // 의자(위에서 본 모습)
  r(7, 27, 18, 3, "rgba(0,0,0,0.25)");
  r(8, 8, 16, 16, "#6e4a2a"); r(9, 9, 14, 14, "#8a5a2e"); r(9, 9, 14, 3, "#a8743c"); r(8, 23, 3, 5, "#5a3a20"); r(21, 23, 3, 5, "#5a3a20");
});

const FURN_M = (map, x, y, set) => [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].reduce((m, [dx, dy, b]) => set.includes(map[y + dy]?.[x + dx]) ? m | b : m, 0);

// 한 칸 그리기: 바닥 → 그 위의 물건(가구·계단·문) 순서
export const statue = () => texTile("Q", "statue_0") || statue0();
const plinth = () => texTile("U", "plinth") || plinth0();
const panel = () => texTile("F", "panel") || panel0();
const easel = () => texTile("E", "easel") || easel0();
const pile = v => pile0(v);
const exhibit = v => texTile("UG" + v, ["statue_0", "statue_3", "statue_2", "statue_1", "statue_4"][v]) || exhibit0(v);
// 1칸 책상(의자 딸린 책상)의 윗면 가운데: 타일 32칸 기준 [x, y]. 여러 칸 책상이면 null
export function seatTop(map, f, x, y) {
  if (map[y][x] !== "D" || FURN_M(map, x, y, "D")) return null;
  const fc = kindsOf(map, f).face[y * map[0].length + x];
  return fc === "l" ? [10.5, 13] : fc === "r" ? [21.5, 13] : [16, 7];
}
// 모든 층의 타일 그림을 쉬는 틈에 미리 만들어 둠 → 처음 보는 방·층에 들어설 때 그림을 한꺼번에 만드느라 멈칫하지 않게(한 번에 4ms까지만)
export function warmTiles(maps) {
  const g = document.createElement("canvas").getContext("2d"), jobs = [];
  maps.forEach((map, f) => map?.forEach((row, y) => jobs.push([map, f, y])));
  const run = () => { const end = performance.now() + 4;
    while (jobs.length && performance.now() < end) { const [map, f, y] = jobs.shift(); for (let x = 0; x < map[y].length; x++) drawTile(g, map, f, x, y, 0, 0, 1); }
    if (jobs.length) setTimeout(run, 16); };
  setTimeout(run, 500);
}
export function drawTile(ctx, map, f, x, y, px, py, T) {
  const c = map[y][x], K = kindsOf(map, f), k = K.k[y * map[0].length + x], put = cv => ctx.drawImage(cv, px, py, T + 1, T + 1);
  if (c === WALL || c === "Y") { // Y = 벽에 걸린 온도계
    const isW = n => n === WALL || n === "Y", below = map[y + 1]?.[x], edge = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]].reduce((m, [dx, dy, b]) => { const n = map[y + dy]?.[x + dx]; return n && !isW(n) ? m | b : m; }, 0);
    put(wall(below && !isW(below) && !BOUND.includes(below) ? 1 : 0, edge, f === 0 ? 1 : 0, [0, 0, 0, 1, 0, 2, 0][hash(x, y) % 7], hbm(map, x, y), 0)); // 아래가 문이면(세로 벽의 문) 앞면 없음
    if (c === "Y") put(thermo((x >> 3) & 1)); // 라운지 왼쪽(x 66) 온도계 A, 오른쪽(x 76) 온도계 B
    return;
  }
  if (BOUND.includes(c)) return put(door(map[y][x - 1] !== WALL && map[y][x + 1] !== WALL ? 1 : 0, c));
  const up = map[y - 1]?.[x], left = map[y]?.[x - 1];
  const sh = (up === WALL || (up !== "B" && FURN.includes(up ?? "")) ? 1 : 0) | (left === WALL ? 2 : 0);
  const gal = inGallery(f, x, y);
  put(floor(gal && k === "hall" ? "gal" : k, hash(x, y) & 3, FURN.includes(c) || "CKRVWX".includes(c) ? 0 : sh));
  if (c === "D") { const dm = FURN_M(map, x, y, "D"); put(dm ? desk(dm, 0) : seat(K.face[y * map[0].length + x])); } // 1칸 책상은 의자와 함께
  else if (c === "P") { put(desk(FURN_M(map, x, y, "P"), 0)); put(monitor()); }        // 컴퓨터 책상(붙은 책상은 한 판으로)
  else if (c === "E") put(easel());
  else if (c === "U") put(gal ? exhibit(((x >> 2) + y) % 5) : plinth());
  else if (c === "F") put(gal ? framed((x >> 1) % ART_NAMES.length) : panel());
  else if (c === "A") put(pile(hash(x, y) % 6));
  else if (c === "w") put(junk(FURN_M(map, x, y, "w"), (x * 7 + y * 3 + (hash(x, y) >> 4) % 3) % 14, hash(x, y) >>> 6)); // 옆 칸과 물건이 겹치지 않게 자리로 섞음
  else if (c === "p") { put(desk(FURN_M(map, x, y, "p"), 0)); put(monitor()); const dm = FURN_M(map, x, y, "p"); if (dm) put(divider(dm)); } // 칸막이 컴퓨터 책상: 붙은 책상 사이에 칸막이
  else if (c === "I") put(screen(FURN_M(map, x, y, "I")));
  else if (c === "g") put(sink());
  else if (c === "q") put(purifier());
  else if (c === "e") put(stall());
  else if (c === "x") put(rack());
  else if (c === "o") put(round());
  else if (c === "h") put(chair());
  else if (c === "N") put(bed());
  else if (c === "O") put(copier());
  else if (c === "T" || (/\d/.test(c) && FURN_M(map, x, y, "T"))) put(desk(FURN_M(map, x, y, "T0123456789"), 1)); // 교탁 위 퍼즐 칸도 교탁으로
  else if (c === "B") put(board(FURN_M(map, x, y, "B"), hash(x, y) % 3));
  else if (c === "L" || c === "H") put(locker(FURN_M(map, x, y, "LH"), c === "H" ? 1 : 0));
  else if ("CKRVWX".includes(c)) { // 2×2 계단에서 이 칸의 자리(왼쪽 위·오른쪽 위·…)와 들어오는 쪽
    const qx = map[y][x - 1] === c ? 1 : 0, qy = map[y - 1]?.[x] === c ? 1 : 0, top = y - qy;
    put(stairs("CKR".includes(c) ? 1 : 0, map[top - 1]?.[x] === "." ? 1 : 0, qx, qy));
  }
  else if (c === "S") put(mat());
}
