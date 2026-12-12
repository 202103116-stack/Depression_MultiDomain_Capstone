/**
 * 최종 발표자료(사진판) 재료 준비: 사진 자르기·압축, 아이콘 PNG 만들기
 * 실행(한 번만): NODE_PATH=<sharp·react·react-dom·react-icons 설치 경로> node presentation/prep_final_assets.js <원본 사진 폴더>
 * 산출: presentation/assets/final/photo_*.jpg, presentation/assets/final/icons/*.png
 * build_final_photo.js는 이 산출물만 읽으므로 팀원은 이 스크립트를 다시 돌릴 필요가 없다.
 */
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const fa = require("react-icons/fa6");
const md = require("react-icons/md");

const SRC = process.argv[2];
if (!SRC) throw new Error("원본 사진 폴더를 인자로 주세요");
const OUT = path.join(__dirname, "assets", "final");
fs.mkdirSync(path.join(OUT, "icons"), { recursive: true });

// 사진: [원본 번호, 저장 이름, 상자 가로/세로 비율, 자를 기준(left 또는 top, px)]
// 비율은 build_final_photo.js에서 사진을 넣는 상자 크기와 같다.
const PHOTOS = [
  [3, "cover_track", 5.733 / 7.5, { left: 1830 }],   // 표지 오른쪽
  [9, "contents_walk", 4.9 / 2.95, { top: 177 }],     // 목차 왼쪽 아래
  [2, "intro_depression", 5.233 / 7.5, { left: 700 }], // 01 도입(우울)
  [7, "intro_runner", 3.73 / 5.0, { top: 372 }],      // 01 운동은 혼자 실천되지 않는다
  [5, "model_notes", 5.233 / 7.5, { left: 800 }],     // 03 간지(붙임쪽지 = 조합). 원본의 검은 원 두 개는 잘라 냄
  [8, "conclusion_group", 5.233 / 7.5, { left: 900 }], // 07 결론
  [6, "thanks_bonfire", 5.233 / 7.5, { left: 960 }],  // 감사합니다
];

const ICONS = {
  walk: fa.FaPersonWalking, aerobic: fa.FaPersonRunning, strength: fa.FaDumbbell, pa_guide: fa.FaClipboardCheck,
  tobacco: fa.FaBanSmoking, alcohol: md.MdNoDrinks, breakfast: md.MdFreeBreakfast, social: fa.FaPeopleGroup, brushing: fa.FaTooth,
  puzzle: fa.FaPuzzlePiece, count: fa.FaListOl, scale: fa.FaScaleUnbalanced, balance: fa.FaScaleBalanced,
  handshake: fa.FaHandshake, care: fa.FaHandHoldingHeart, apple: fa.FaAppleWhole, trend: fa.FaArrowTrendUp,
  hourglass: fa.FaHourglassHalf, comment: fa.FaCommentDots, hidden: fa.FaEyeSlash, database: fa.FaDatabase,
  users: fa.FaUsers, search: fa.FaMagnifyingGlass, check: fa.FaCircleCheck, calc: fa.FaCalculator, chart: fa.FaChartColumn,
};
const COLORS = { ink: "#1A1A1A", white: "#FFFFFF", acc: "#E4572E", sub: "#5D6466" };

(async () => {
  for (const [n, name, ratio, at] of PHOTOS) {
    const file = fs.readdirSync(SRC).find((f) => f.startsWith(`${n}.`));
    const img = sharp(path.join(SRC, file));
    const { width, height } = await img.metadata();
    let w = width, h = Math.round(width / ratio);
    if (h > height) { h = height; w = Math.round(height * ratio); }
    const left = Math.min(at.left ?? Math.round((width - w) / 2), width - w);
    const top = Math.min(at.top ?? Math.round((height - h) / 2), height - h);
    await img.extract({ left, top, width: w, height: h }).resize({ height: Math.min(h, 1600) })
      .jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, `photo_${name}.jpg`));
    console.log(`photo_${name}.jpg  원본 ${n}  ${w}x${h}`);
  }
  for (const [name, Icon] of Object.entries(ICONS)) {
    if (!Icon) throw new Error(`아이콘 없음: ${name}`);
    for (const [cn, hex] of Object.entries(COLORS)) {
      const svg = renderToStaticMarkup(React.createElement(Icon, { color: hex, size: 256 }));
      await sharp(Buffer.from(svg)).resize(256, 256).png().toFile(path.join(OUT, "icons", `${name}_${cn}.png`));
    }
  }
  console.log(`아이콘 ${Object.keys(ICONS).length}개 × ${Object.keys(COLORS).length}색`);
})();
