// 문제 칸 4컷 만화(코드로 그린 도트). 컷 = { bg, floor, o: [물건…], cap }. 물건: ["r",x,y,w,h,색] 네모 / ["t","ic_thermo",x,y,크기] 도트 아이콘 / ["c",아바타,"r"|"l"|"d",x,y,크기] 학생 / ["e","😮",x,y,크기] 이모지. 컷 크기 128×96. 숫자 정답은 컷에 쓰지 않는다
import { sprite } from "./sprites.js";
import { tex } from "./tiles.js";
const SKY = "#1b2447", DAY = "#8fb8e0", ROOM = "#6a6f98", COLD = "#6f93c9", WARM = "#e8b06a";
export const COMICS = {
  f2a: [
    { bg: "#05060f", o: [["r", 0, 0, 128, 96, "#05060f"], ["t", "ic_globe", 34, 14, 60], ["e", "🌑", 100, 14, 14], ["e", "✨", 14, 18, 12], ["e", "✨", 112, 70, 10]], cap: "대기가 없는 지구를 상상해 보자." },
    { bg: COLD, floor: "#dfe9f5", o: [["t", "ic_thermo", 86, 22, 40], ["c", 1, "d", 20, 24, 64], ["e", "🥶", 52, 11, 16], ["e", "❄️", 12, 12, 12], ["e", "❄️", 100, 8, 10]], cap: "온도계 A: 꽁꽁 얼어붙은 지구!" },
    { bg: DAY, o: [["r", 0, 54, 128, 14, "#7fb0e6aa"], ["r", 0, 68, 128, 28, "#4f86c6"], ["e", "☀️", 14, 10, 18], ["e", "⬇", 40, 34, 14], ["e", "↩", 84, 38, 16], ["e", "🌍", 52, 66, 22]], cap: "대기가 열을 붙잡아 지표로 되돌려 보낸다." },
    { bg: WARM, floor: "#d9b88a", o: [["t", "ic_thermo", 86, 22, 40], ["c", 1, "d", 20, 24, 64], ["e", "😮", 52, 11, 16], ["e", "❓", 100, 8, 14]], cap: "온도계 B: 포근하다! 얼마나 올랐을까?" },
  ],
  f3a: [
    { bg: ROOM, floor: "#8a6a4a", o: [["r", 14, 56, 100, 12, "#5a3a1e"], ["t", "ic_globe", 44, 22, 48], ["c", 4, "l", 78, 22, 56], ["e", "😲", 104, 12, 14]], cap: "교감 책상 지구본에서 바람 스티커가 떨어졌다!" },
    { bg: DAY, o: [["r", 0, 70, 128, 26, "#e8b06a"], ["e", "☀️", 50, 6, 20], ["e", "🔥", 54, 66, 16], ["e", "⬆", 54, 40, 18]], cap: "적도: 햇빛을 많이 받아 공기가 위로 올라간다." },
    { bg: "#cfe3f5", o: [["r", 0, 70, 128, 26, "#f5faff"], ["e", "🧊", 54, 66, 16], ["e", "⬇", 54, 24, 18], ["e", "💨", 14, 40, 14], ["e", "💨", 98, 44, 14]], cap: "극: 차가운 공기가 아래로 내려온다." },
    { bg: ROOM, o: [["t", "ic_map", 14, 18, 48], ["t", "ic_card", 70, 14, 22], ["t", "ic_card", 98, 14, 22], ["t", "ic_card", 70, 48, 22], ["t", "ic_card", 98, 48, 22], ["e", "🤔", 100, 74, 14]], cap: "위도마다 바람 방향이 달라. 카드를 알맞은 칸에!" },
  ],
  f1a: [
    { bg: ROOM, floor: "#8a6a4a", o: [["t", "easel", 40, 14, 56], ["c", 4, "r", 6, 26, 56], ["e", "📖", 80, 40, 16]], cap: "소묘실 이젤에 크로키북이 꽂혀 있다." },
    { bg: "#2a2438", o: [["t", "ic_note", 20, 20, 24], ["t", "ic_note", 64, 36, 22], ["t", "ic_note", 92, 12, 20], ["t", "ic_note", 40, 58, 22], ["e", "💥", 52, 8, 16]], cap: "그런데 마지막 장이 찢어져 조각났다!" },
    { bg: ROOM, floor: "#8a6a4a", o: [["c", 1, "d", 32, 24, 64], ["t", "ic_note", 8, 40, 22], ["t", "ic_note", 98, 40, 22], ["e", "🔍", 76, 30, 16]], cap: "교실 곳곳의 조각 ①~④를 모아 보자." },
    { bg: "#efe6cc", o: [["r", 8, 14, 52, 66, "#fff8e4"], ["r", 68, 14, 52, 66, "#fff8e4"], ["e", "받은 것", 34, 34, 11], ["e", "=", 64, 46, 20], ["e", "내보낸 것", 94, 34, 10], ["e", "⚖️", 64, 70, 16]], cap: "대기의 수지: 받은 에너지 = 내보낸 에너지." },
  ],
};
const draw = (cv, p) => {
  const g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 128, 96);
  g.fillStyle = p.bg; g.fillRect(0, 0, 128, 96);
  if (p.floor) { g.fillStyle = p.floor; g.fillRect(0, 68, 128, 28); g.fillStyle = "#0003"; g.fillRect(0, 68, 128, 2); }
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const [k, a, b, c, d, e] of p.o) {
    if (k === "r") { g.fillStyle = e; g.fillRect(a, b, c, d); }
    else if (k === "t") { const im = tex(a); if (im) g.drawImage(im, b, c, d, d); }
    else if (k === "c") { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(sprite(a, b, 0), c, d, e, e); g.imageSmoothingEnabled = false; }
    else if (k === "e") { g.fillStyle = "#3a3024"; g.font = `${d}px sans-serif`; g.fillText(a, b, c); }
  }
};
export function comicEl(id) { // 4컷 DOM(없으면 null). 그림 파일·캐릭터가 늦게 오므로 몇 번 다시 그림
  const ps = COMICS[id]; if (!ps) return null;
  const wrap = document.createElement("div"); wrap.className = "comic";
  const cvs = ps.map(p => { const f = document.createElement("figure"), cv = document.createElement("canvas"), c = document.createElement("figcaption");
    cv.width = 128; cv.height = 96; c.textContent = p.cap; f.append(cv, c); wrap.append(f); return cv; });
  const all = () => ps.forEach((p, i) => draw(cvs[i], p)); all(); [400, 1200, 2500, 5000].forEach(t => setTimeout(all, t));
  return wrap;
}
