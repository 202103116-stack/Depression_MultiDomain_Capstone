/**
 * 최종 발표자료 — 운동 및 생활요인 조합과 성인 우울 증상의 관련성 (v5 원고 기준)
 * 실행: node presentation/build_final.js
 * 산출: presentation/final_v5.pptx
 * 구성: 원고 장 순서(Ⅰ 서론 → Ⅱ 이론·가설 → Ⅲ 연구모형 → Ⅳ 연구방법 → Ⅴ 결과 → Ⅵ 논의 → Ⅶ 결론).
 * 수치는 paper/paper_data_v4.json에서만 읽는다(원고와 같은 정의). 그림은 paper/figures/v5/.
 * 팀원이 Canva·미리캔버스에서 다시 디자인할 구조 초안: 모든 글은 편집 가능한 텍스트 상자, 발표 대본은 슬라이드 노트.
 */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(path.join(__dirname, "apply_theme.js"));

const ROOT = path.resolve(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "paper", "paper_data_v4.json"), "utf-8"));
const OUT = path.join(__dirname, "final_v5.pptx");
const FIG = (n) => path.join(ROOT, "paper", "figures", "v5", n);

// ---------------------------------------------------------------- 수치 (build_manuscript_v5.js와 같은 정의)
const n0 = (x) => Number(x).toLocaleString("en-US");
const f = (x, d = 3) => Number(x).toFixed(d);
const pct = (x, d = 1) => `${Number(x).toFixed(d)}%`;
const abs = (x, d = 1) => Math.abs(x).toFixed(d);
const neg = (x, d = 1) => `${x < 0 ? "−" : ""}${Math.abs(x).toFixed(d)}`;
const pv = (p) => (p < 0.001 ? "< .001" : `= ${p.toFixed(3).replace(/^0/, "")}`);
const one = (arr, pred, what) => { const x = arr.find(pred); if (!x) throw new Error(`없음: ${what}`); return x; };
const out = (k) => one(D.outcomes, (o) => o.outcome === k, k);
const y5 = out("y5"), ym = out("y_mood"), y10 = out("y10");
const rank = (a, b, st = "전체", y = "y5") => one(D.c1_rank, (r) => r.outcome === y && r.stratum === st && r.a === a && r.b === b, `${a}|${b}`);
const pat = (h, s, y = "y5") => one(D.c1_patterns, (r) => r.hypothesis.startsWith(h) && r.outcome === y && r.sport === s, `${h}|${s}|${y}`);
const inter = (ind) => one(D.e2_inter, (r) => r.indicator === ind && r.spec.startsWith("주"), ind);
const cell = (ind, g, b) => one(D.e2_cells, (r) => r.indicator === ind && r.spec.startsWith("주") && r.group === g && r.bin === b, `${ind}|${g}|${b}`);
const cross = (tr, ev) => one(D.c2_cross, (r) => r.train_target === tr && r.eval_target === ev, `${tr}>${ev}`);
const SPORT = { walk: "걷기 실천", aerobic: "중강도 이상 유산소", strength: "근력운동 주 2일 이상", pa_guide: "신체활동 권고 충족" };
const LIFE = { tobacco: "담배제품 미사용", alcohol: "고위험음주 아님", breakfast: "아침식사 주 5회 이상", social: "사회적 연결", brushing: "저녁 후·잠자기 전 칫솔질" };
const SPORTS = Object.keys(SPORT), LIVES = Object.keys(LIFE);
const RULE = {
  walk: "주 5일 이상, 하루 30분 이상 걷기", aerobic: "고강도 주 3일×20분 또는 중강도 주 5일×30분", strength: "근력운동 주 2일 이상",
  pa_guide: "(걷기 또는 유산소) 그리고 근력운동", tobacco: "궐련·전자담배 현재 사용 안 함", alcohol: "지침서 고위험음주 기준 미해당",
  breakfast: "아침식사 주 5회 이상", social: "1인 가구·연락 부족·경조사 불참 중 0~1개", brushing: "저녁식사 후 또는 잠자기 전 칫솔질",
};
const h2a = D.c1_rank.filter((r) => r.outcome === "y5" && r.stratum === "전체" && SPORTS.includes(r.a) && LIVES.includes(r.b));
let run = 0;
const h2aHolm = [...h2a].sort((a, b) => a.joint_p - b.joint_p).map((r, i) => { run = Math.max(run, Math.min(1, (h2a.length - i) * r.joint_p)); return { ...r, p_holm: run }; });
const h2aNSig = h2aHolm.filter((r) => r.joint < 0 && r.p_holm < 0.05).length;
const h2aMaxP = Math.max(...h2aHolm.map((r) => r.p_holm));
const ws = rank("walk", "social");
const p2w = pat("P2", "walk");
const p2others = ["aerobic", "strength", "pa_guide"].map((s) => pat("P2", s));
const c5 = D.c1_confirm.filter((r) => r.outcome === "y5");
const inc = inter("income"), liv = inter("livelihood"), foo = inter("food");
const xA = cross("y5", "y_mood"), xB = cross("y_mood", "y5"), xBB = cross("y_mood", "y_mood");
const so = D.c2_shap_overlap;
const RP = D.r_pairs.filter((r) => r.outcome === "y5").sort((a, b) => a.rank_all - b.rank_all);
const bestSportPair = RP.find((r) => r.kind === "운동+일반");
const nGenBefore = RP.filter((r) => r.rank_all < bestSportPair.rank_all).length;
const RI = D.r_income.filter((r) => r.outcome === "y5").sort((a, b) => a.gap - b.gap);
const nSportTop7 = RI.slice(0, 7).filter((r) => r.kind === "운동+일반").length;
const PV = (k) => one(D.r_prev, (r) => r.factor === k, k);
const ML = D.e1_ml_domains;
const mlFull = ML.find((m) => m.kind === "전체"), mlBase = ML.find((m) => m.kind === "기준");
const mlUniq = ML.filter((m) => m.kind === "고유").sort((a, b) => b.dAP - a.dAP);
const C3 = D.c3_models;
const m2 = C3.find((m) => m.model.startsWith("M2")), m3 = C3.find((m) => m.model.startsWith("M3"));
const lowA = cell("income", "하위(1분위)", "0~2개").adj_prev * 100, lowZ = cell("income", "하위(1분위)", "6개").adj_prev * 100;
const hiA = cell("income", "상위(5분위)", "0~2개").adj_prev * 100, hiZ = cell("income", "상위(5분위)", "6개").adj_prev * 100;
const NEXP = 184762, NCONF = 46528; // 원고 Ⅳ장 1절

// ---------------------------------------------------------------- 테마·색
const THEME = {
  name: "Exercise Combos Depression",
  headFontFace: "맑은 고딕",
  bodyFontFace: "맑은 고딕",
  colors: {
    dk1: "1E2522", lt1: "FFFFFF", dk2: "1F4E3D", lt2: "F3F6F4",
    accent1: "1F4E3D", accent2: "2E7D5B", accent3: "E0603A", accent4: "C98A1B", accent5: "5E6B66", accent6: "A7B3AE",
    hlink: "2E7D5B", folHlink: "5E6B66",
  },
};
const K = {
  ink: "1E2522", muted: "5E6B66", soft: "A7B3AE", rule: "DDE3E0", panel: "F3F6F4", white: "FFFFFF",
  g: "1F4E3D", g2: "2E7D5B", gT: "E3EFE8", c: "E0603A", cT: "FBE4DB", y: "C98A1B", yT: "FBF0D9",
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "운동 및 생활요인 조합과 성인 우울 증상의 관련성 — 최종 발표";
pres.author = "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈";
const MX = 0.6, CW = 12.133;

// ---------------------------------------------------------------- 레이아웃
const SRC = `자료: 2025 지역사회건강조사 원시자료, 만 19세 이상 성인 ${n0(y5.n)}명`;
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: K.white },
  margin: [0.4, MX, 0.6, MX],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.62, w: CW, h: 0.75, fontSize: 28, bold: true, color: K.ink, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: SRC, options: { x: MX, y: 7.02, w: 8.5, h: 0.28, fontSize: 10, color: K.muted, margin: 0 } } },
  ],
  slideNumber: { x: 11.93, y: 7.02, w: 0.8, h: 0.28, fontSize: 10, color: K.muted, align: "right" },
});
pres.defineSlideMaster({ title: "DARK", background: { color: K.g }, objects: [] });

let SEC = "";
const slide = (sectionNo, title, notes, master = "CONTENT") => {
  const s = pres.addSlide({ masterName: master, sectionTitle: SEC });
  if (sectionNo) s.addText(sectionNo, { isTextBox: true, x: MX, y: 0.3, w: 6, h: 0.3, fontSize: 12, bold: true, color: K.g2, margin: 0 });
  if (title) s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
};
const section = (t) => { SEC = t; pres.addSection({ title: t }); };
const T = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontSize: 15, color: K.ink, valign: "top", ...o });
const box = (s, x, y, w, h, fill, o = {}) => s.addShape(o.rect ? pres.shapes.RECTANGLE : pres.shapes.ROUNDED_RECTANGLE, {
  x, y, w, h, rectRadius: o.rect ? undefined : 0.12, fill: { color: fill }, line: { color: o.line || fill, width: o.lineW || 0.75, dashType: o.dash || "solid" }, objectName: o.name });
const chip = (s, text, x, y, fill, color, w) => s.addText(text, { isTextBox: true, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.17,
  x, y, w: w || Math.max(0.8, text.length * 0.16 + 0.4), h: 0.34, align: "center", valign: "middle", fontSize: 12, bold: true, margin: 0, fill: { color: fill }, color, line: { color: fill } });
const dot = (s, text, x, y, d, fill, color = K.white, size = 16) => s.addText(text, { isTextBox: true, shape: pres.shapes.OVAL,
  x, y, w: d, h: d, align: "center", valign: "middle", fontSize: size, bold: true, margin: 0, fill: { color: fill }, color, line: { color: fill } });
const arrow = (s, x1, y1, x2, y2, color = K.soft) => s.addShape(pres.shapes.LINE, {
  x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001, line: { color, width: 1.75, endArrowType: "triangle" } });
const img = (s, file, x, y, w, h) => { // 상자 안에 비율 유지로 넣기
  const { width, height } = sizeOf(file);
  const r = Math.min(w / width, h / height); const W = width * r, H = height * r;
  s.addImage({ path: file, x: x + (w - W) / 2, y: y + (h - H) / 2, w: W, h: H, altText: path.basename(file) });
};
function sizeOf(file) { // PNG 헤더에서 크기 읽기
  const b = fs.readFileSync(file); return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}
const take = (s, text, y = 6.28, color = K.g) => { // 한 줄 메시지
  box(s, MX, y, CW, 0.56, color === K.g ? K.gT : K.cT, { name: "takeaway" });
  T(s, text, { x: MX + 0.3, y, w: CW - 0.6, h: 0.56, fontSize: 15, bold: true, color, valign: "middle" });
};
const stat = (s, big, label, x, y, w, color = K.g, bigSize = 40) => {
  T(s, big, { x, y, w, h: 0.75, fontSize: bigSize, bold: true, color, valign: "bottom" });
  T(s, label, { x, y: y + 0.8, w, h: 0.6, fontSize: 13, color: K.muted });
};

// ================================================================ 표지
section("표지");
{
  const s = slide(null, null, "안녕하십니까. 저희 조는 운동을 어떤 생활요인과 함께할 때 우울 증상이 낮은지, 그리고 그 관련이 소득 계층에 따라 다른지를 분석했습니다.", "DARK");
  T(s, "2025년 지역사회건강조사 자료를 이용하여", { x: 0.9, y: 1.3, w: 11, h: 0.4, fontSize: 16, color: "BFD8CB" });
  T(s, "운동 및 생활요인 조합과\n성인 우울 증상의 관련성", { x: 0.9, y: 1.9, w: 11.5, h: 1.9, fontSize: 44, bold: true, color: K.white, valign: "top", lineSpacingMultiple: 1.05 });
  T(s, "소득 계층 간 차이와 경제적 역전점", { x: 0.9, y: 3.95, w: 11, h: 0.5, fontSize: 22, color: K.white });
  T(s, "스포츠융합산업프로젝트실습 · 담당 교수: 이승필 교수", { x: 0.9, y: 5.55, w: 11, h: 0.35, fontSize: 14, color: "BFD8CB" });
  T(s, "한국외국어대학교 글로벌스포츠산업학부  |  김대영 · 이예람 · 정승엽 · 채연지 · 최재훈", { x: 0.9, y: 5.95, w: 11.5, h: 0.35, fontSize: 14, color: K.white });
}

// ================================================================ 목차
section("목차");
{
  const s = slide(null, "목차", "발표는 논문 구성과 같은 순서로 진행합니다. 교수님 피드백에 따라 연구모형을 연구방법 앞의 독립된 장으로 두었습니다.");
  const items = [["01", "서론", "연구 배경과 연구 질문"], ["02", "이론적 배경 및 가설", "선행연구와 H1~H4"], ["03", "연구모형", "왜 두 요인의 조합인가"],
    ["04", "연구방법", "자료, 변수, 분석 방법"], ["05", "연구결과", "H1 → H2 → H3 → H4"], ["06", "논의", "결과의 의미와 한계"], ["07", "결론 및 제언", "스포츠 분야 제언"]];
  items.forEach(([n, t, d], i) => {
    const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
    const x = MX + col * 6.2, y = 1.75 + row * 1.2;
    dot(s, n, x, y, 0.8, i === 4 ? K.c : K.g, K.white, 18);
    T(s, t, { x: x + 1.05, y: y + 0.02, w: 4.8, h: 0.42, fontSize: 20, bold: true });
    T(s, d, { x: x + 1.05, y: y + 0.45, w: 4.8, h: 0.35, fontSize: 14, color: K.muted });
  });
}

// ================================================================ 01 서론
section("01 서론");
{
  const s = slide("01 서론", "운동은 혼자 실천되지 않는다",
    `성인 여섯 명 중 한 명꼴로 경도 이상의 우울 증상이 있습니다(PHQ-9 5점 이상, 가중 ${pct(y5.weighted_pct)}). 신체활동은 우울과 관련된 대표적인 바꿀 수 있는 요인입니다. 그런데 사람들은 운동만 따로 하지 않고 흡연, 음주, 식사, 사회적 관계 같은 다른 생활습관과 함께 실천합니다. 기존 연구는 건강한 생활습관을 몇 개 실천하는지만 세었고, 운동을 무엇과 함께할 때 좋은지는 비교하지 않았습니다. 또 우울은 소득이 낮을수록 흔합니다.`);
  box(s, MX, 1.75, 3.7, 4.2, K.g);
  T(s, pct(y5.weighted_pct), { x: MX + 0.35, y: 2.2, w: 3.1, h: 1.1, fontSize: 60, bold: true, color: K.white, valign: "bottom" });
  T(s, "경도 이상 우울 증상\n(PHQ-9 5점 이상, 가중)", { x: MX + 0.35, y: 3.4, w: 3.1, h: 0.8, fontSize: 15, color: K.white });
  T(s, "성인 6명 중 1명", { x: MX + 0.35, y: 4.6, w: 3.1, h: 0.5, fontSize: 20, bold: true, color: "BFD8CB" });
  const pts = [
    ["운동은 다른 생활습관과 함께", "사람들은 흡연·음주·식사·사회적 관계와 함께 운동을 하거나 하지 않는다"],
    ["기존 연구는 '몇 개'만 셌다", "생활요인 충족 개수가 많을수록 우울 위험이 낮다(Zhao et al., 2023). 어떤 요인끼리 묶일 때 좋은지는 모른다"],
    ["우울은 소득 하위층에 더 흔하다", "같은 생활습관 조합도 경제 수준에 따라 관련이 다를 수 있다(Lorant et al., 2003)"],
  ];
  pts.forEach(([h, d], i) => {
    const y = 1.75 + i * 1.45;
    dot(s, String(i + 1), 4.75, y + 0.05, 0.55, i === 2 ? K.c : K.g2, K.white, 15);
    T(s, h, { x: 5.55, y, w: 7.1, h: 0.45, fontSize: 19, bold: true });
    T(s, d, { x: 5.55, y: y + 0.5, w: 7.1, h: 0.8, fontSize: 14, color: K.muted });
  });
}
{
  const s = slide("01 서론", "연구 질문",
    "연구 질문은 네 가지입니다. 핵심은 RQ2와 RQ3입니다. 운동은 어떤 생활요인과 함께할 때 우울 증상과의 관련이 크고, 그 관련은 경제적으로 불리한 집단에서 더 큰가입니다.");
  const rq = [
    ["RQ1", "어느 생활 영역이 우울 증상과 관련되는가?", "영역별 예측 기여", false],
    ["RQ2", "운동은 어떤 생활요인과 함께할 때 우울 증상과의 관련이 큰가?", "핵심 · 조합 분석", true],
    ["RQ3", "그 관련은 경제적으로 불리한 집단에서 더 큰가?\n생활요인을 충분히 실천하면 불리 집단이 유리 집단보다 낮아지는가?", "핵심 · 소득 비교, 역전점", true],
    ["RQ4", "생활 정보로 만든 예측 모델은 다른 우울 지표에도 통하는가?", "예측 모델", false],
  ];
  let y = 1.7;
  rq.forEach(([k, q, tag, core]) => {
    const h = q.includes("\n") ? 1.3 : 0.95;
    box(s, MX, y, CW, h, core ? K.gT : K.panel);
    dot(s, k, MX + 0.25, y + (h - 0.75) / 2, 0.75, core ? K.g : K.soft, K.white, 14);
    T(s, q, { x: MX + 1.25, y, w: CW - 1.25 - 2.95, h, fontSize: 17, bold: core, valign: "middle" });
    chip(s, tag, MX + CW - 2.65, y + (h - 0.34) / 2, core ? K.g : K.white, core ? K.white : K.muted, 2.4);
    y += h + 0.2;
  });
}

// ================================================================ 02 이론적 배경 및 가설
section("02 이론적 배경 및 가설");
{
  const s = slide("02 이론적 배경 및 가설", "선행연구가 말하는 것과 남은 질문",
    "첫째, 신체활동은 우울 위험 감소와 일관되게 관련되고, 걷기와 근력운동 모두 근거가 있습니다. 둘째, 생활요인 결합 연구는 충족 개수를 합산했고, 어떤 짝이 유리한지는 보지 않았습니다. 두 요인을 네 집단으로 나누면 함께 충족한 효과와 시너지를 구분할 수 있습니다. 셋째, 자원 대체 가설은 불리한 집단에서 건강 자원의 이점이 더 크다고 보고, 근본 원인 이론은 격차가 남는다고 봅니다.");
  const cols = [
    ["신체활동과 우울", ["신체활동은 우울 위험 감소와 관련(Schuch et al., 2018)", "권고량의 절반만 해도 상당한 감소(Pearce et al., 2022)", "걷기·근력운동 모두 효과(Noetel et al., 2024; Gordon et al., 2018)"], "→ 운동 지표 4개의 근거"],
    ["생활요인의 결합", ["충족 개수를 합산한 0~7점 점수(Zhao et al., 2023)", "'몇 개'가 아니라 '무엇과 함께'는 미해결", "두 노출의 네 집단 비교로 결합과 시너지를 구분(VanderWeele & Knol, 2014)"], "→ 1:1 조합 설계의 근거"],
    ["경제적 불리와 생활요인", ["자원 대체: 자원이 부족할수록 하나의 자원이 주는 이점이 크다(Ross & Mirowsky, 2006)", "근본 원인: 생활습관만으로 격차는 해소되지 않는다(Link & Phelan, 1995)"], "→ 소득 조절효과·역전점의 근거"],
  ];
  const w = (CW - 0.6) / 3;
  cols.forEach(([h, items, foot], i) => {
    const x = MX + i * (w + 0.3);
    box(s, x, 1.7, w, 4.35, K.panel);
    T(s, h, { x: x + 0.3, y: 1.9, w: w - 0.6, h: 0.45, fontSize: 19, bold: true, color: i === 2 ? K.c : K.g });
    T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1, paraSpaceAfter: 8 } })),
      { x: x + 0.3, y: 2.5, w: w - 0.6, h: 2.8, fontSize: 14 });
    T(s, foot, { x: x + 0.3, y: 5.45, w: w - 0.6, h: 0.4, fontSize: 14, bold: true, color: i === 2 ? K.c : K.g2 });
  });
  take(s, "남은 질문: 운동을 '무엇과 함께' 할 때 우울 증상이 낮고, 그 관련은 소득 하위층에서 더 큰가");
}
{
  const s = slide("02 이론적 배경 및 가설", "연구 가설",
    "가설은 네 묶음입니다. H2와 H3a가 이 연구의 중심입니다. H2b는 운동과 짝지을 때만 특별히 커지는 생활요인이 있는지를 묻는 탐색적 가설입니다.");
  const H = [
    ["H1", "인구·경제·신체건강·건강행태·사회관계·생활환경·의료접근 영역은 각각 독립적으로 우울 증상과 관련될 것이다", false],
    ["H2a", "운동 요인과 일반 생활요인을 함께 충족한 집단은 둘 다 충족하지 않은 집단보다 우울 증상 유병률이 낮을 것이다", true],
    ["H2b", "일반 생활요인 가운데 운동과 결합할 때 시너지가 특히 큰 요인이 있을 것이다(탐색적)", true],
    ["H3a", "운동 및 생활요인 조합의 우울 증상 감소는 경제적으로 불리한 집단에서 더 클 것이다(자원 대체)", true],
    ["H3b", "불리 집단도 생활요인을 충분히 실천하면 생활요인이 적은 유리 집단보다 유병률이 낮아지는 역전점이 있을 것이다", false],
    ["H4a", "생활 정보로 학습한 예측 모델은 PHQ-9가 아닌 우울 지표도 무작위보다 잘 예측할 것이다", false],
    ["H4b", "운동 조합 정보를 강조하면 예측 성능이 향상될 것이다", false],
  ];
  H.forEach(([k, t, core], i) => {
    const y = 1.65 + i * 0.72;
    chip(s, k, MX, y + 0.12, core ? K.g : K.panel, core ? K.white : K.muted, 0.9);
    T(s, t, { x: MX + 1.15, y, w: CW - 1.15, h: 0.6, fontSize: 15, bold: core, valign: "middle" });
  });
}

// ================================================================ 03 연구모형
section("03 연구모형");
{
  const s = slide("03 연구모형", "연구모형",
    "연구모형입니다. 운동 지표 4개와 일반 생활요인 5개를 두 개씩 짝지어 30개 조합을 만들고, 조합마다 네 집단을 비교해 우울 증상과의 관련을 봅니다. 경제 수준, 즉 소득 하위 20%와 상위 20%가 이 관련의 크기를 바꾸는지가 조절효과(H3a)입니다. 인구·경제·신체건강 변수는 통제했습니다. 화살표는 분석 흐름과 관련성을 뜻하며 인과효과를 뜻하지 않습니다.");
  img(s, FIG("fig_model.png"), MX, 1.5, 6.4, 5.4);
  const pts = [
    ["독립변수", "운동 4개 × 일반 생활요인 5개로 만든 두 지표 조합 30개", K.g],
    ["종속변수", `우울 증상 여부: PHQ-9 5점 이상(가중 ${pct(y5.weighted_pct)})`, K.g],
    ["조절변수 (H3a)", "경제 수준: 균등화 소득 하위 20% vs 상위 20%", K.c],
    ["통제변수", "인구·경제·신체건강 18개 변수. 소득 집단별 분석에서는 소득 항이 빠지고, 역전점 분석은 경제 변수를 조정하지 않아 조절변수와 겹치지 않음", K.muted],
  ];
  let y = 1.6;
  pts.forEach(([h, d, c]) => {
    T(s, h, { x: 7.35, y, w: 5.4, h: 0.38, fontSize: 17, bold: true, color: c });
    const hh = d.length > 60 ? 1.05 : 0.7;
    T(s, d, { x: 7.35, y: y + 0.42, w: 5.4, h: hh, fontSize: 14, color: K.ink });
    y += 0.42 + hh + 0.2;
  });
}
{
  const s = slide("03 연구모형", "왜 두 요인의 '조합'인가",
    "기존 결합 연구는 몇 개를 실천하는지 셌습니다. 저희는 운동을 무엇과 함께하는지를 봅니다. 두 개씩 묶으면 네 집단이 생겨서, A만 했을 때, B만 했을 때, 둘 다 했을 때를 나눠 비교할 수 있습니다. 둘 다 충족과 둘 다 미충족의 차이가 결합 감소, 각자의 몫을 넘는 추가 감소가 시너지입니다. 세 개 이상 묶으면 집단이 여덟 개로 잘게 나뉘고 조합 수도 84개로 늘어납니다. 운동끼리의 6개 조합은 연구 질문이 운동과 생활요인의 짝이고, 신체활동 권고 충족이 근력운동을 포함하는 등 정의가 겹쳐서 뺐습니다.");
  // 왼쪽: 개수 vs 짝
  box(s, MX, 1.65, 4.0, 1.9, K.panel);
  T(s, "기존 연구", { x: MX + 0.3, y: 1.8, w: 3.4, h: 0.35, fontSize: 14, bold: true, color: K.muted });
  T(s, "건강한 생활습관을\n몇 개 실천하나?", { x: MX + 0.3, y: 2.2, w: 3.4, h: 0.9, fontSize: 20, bold: true });
  T(s, "충족 개수 합산(0~7점)", { x: MX + 0.3, y: 3.1, w: 3.4, h: 0.3, fontSize: 13, color: K.muted });
  box(s, MX, 3.75, 4.0, 1.9, K.gT);
  T(s, "본 연구", { x: MX + 0.3, y: 3.9, w: 3.4, h: 0.35, fontSize: 14, bold: true, color: K.g });
  T(s, "운동을 무엇과\n함께 실천하나?", { x: MX + 0.3, y: 4.3, w: 3.4, h: 0.9, fontSize: 20, bold: true, color: K.g });
  T(s, "두 지표의 1:1 조합 비교", { x: MX + 0.3, y: 5.2, w: 3.4, h: 0.3, fontSize: 13, color: K.g2 });
  // 가운데: 네 집단
  const gx = 5.0, gy = 1.65, cw = 1.75, chh = 1.2;
  T(s, "조합 하나 = 네 집단", { x: gx, y: gy, w: 3.7, h: 0.35, fontSize: 15, bold: true });
  [["00", "둘 다 미충족", K.panel, K.ink], ["10", "A(운동)만", K.panel, K.ink], ["01", "B(생활요인)만", K.panel, K.ink], ["11", "둘 다 충족", K.g, K.white]].forEach(([c, l, fill, col], i) => {
    const x = gx + (i % 2) * (cw + 0.2), y = gy + 0.5 + Math.floor(i / 2) * (chh + 0.2);
    box(s, x, y, cw, chh, fill);
    T(s, c, { x, y: y + 0.12, w: cw, h: 0.5, fontSize: 24, bold: true, color: col, align: "center" });
    T(s, l, { x, y: y + 0.65, w: cw, h: 0.35, fontSize: 13, color: col, align: "center" });
  });
  T(s, [{ text: "결합 감소", options: { bold: true, color: K.g } }, { text: " = 11 − 00", options: { breakLine: true } },
    { text: "시너지", options: { bold: true, color: K.c } }, { text: " = 결합 감소 − (A만 + B만)" }],
  { x: gx, y: 4.95, w: 3.8, h: 0.8, fontSize: 14, paraSpaceAfter: 4 });
  // 오른쪽: 2개·30개 이유
  const rx = 9.15, rw = 3.58;
  T(s, "왜 2개씩?", { x: rx, y: 1.65, w: rw, h: 0.35, fontSize: 15, bold: true });
  T(s, [
    { text: "네 집단으로 '따로'와 '함께'를 구분", options: { bullet: true, breakLine: true } },
    { text: "3개 이상은 8집단으로 쪼개지고 조합 84개", options: { bullet: true, breakLine: true } },
    { text: "모든 조합의 크기가 같아 '무엇끼리'를 비교", options: { bullet: true } },
  ], { x: rx, y: 2.1, w: rw, h: 1.7, fontSize: 14, paraSpaceAfter: 6 });
  T(s, "왜 30개?", { x: rx, y: 3.85, w: rw, h: 0.35, fontSize: 15, bold: true });
  T(s, [
    { text: "운동 × 일반 4 × 5 = 20개", options: { bullet: true, breakLine: true } },
    { text: "일반 × 일반 5개 중 2개 = 10개 (비교 기준)", options: { bullet: true, breakLine: true } },
    { text: "운동 × 운동 6개 제외: 질문 범위, 정의 중복", options: { bullet: true } },
  ], { x: rx, y: 4.3, w: rw, h: 1.5, fontSize: 14, paraSpaceAfter: 6 });
  take(s, "'몇 개'가 아니라 '무엇과 함께'를 묻는 것이 이 연구의 차별점");
}

// ================================================================ 04 연구방법
section("04 연구방법");
{
  const s = slide("04 연구방법", "자료와 대상",
    `2025년 지역사회건강조사 원시자료에서 PHQ-9 총점을 계산할 수 있는 성인 ${n0(y5.n)}명을 분석했습니다. 층, 집락, 가중치를 반영한 조사설계 분석입니다. 우연히 나온 결과를 줄이기 위해 가구 단위로 탐색 세트와 확인 세트를 나누었습니다. 탐색 세트에서 후보를 고르고, 확인 세트에서 한 번만 검정했습니다. 주 결과는 PHQ-9 5점 이상이고, 우울감 경험과 PHQ-9 10점 이상으로 결과가 유지되는지 확인했습니다.`);
  stat(s, n0(y5.n), "분석 대상 성인(명)\n2025 지역사회건강조사", MX, 1.6, 4.2, K.g, 44);
  // 분할 막대
  const bx = MX, by = 3.55, bw = 5.6, tot = NEXP + NCONF;
  box(s, bx, by, bw * NEXP / tot, 0.6, K.g2, { rect: true });
  box(s, bx + bw * NEXP / tot, by, bw * NCONF / tot, 0.6, K.c, { rect: true });
  T(s, `탐색 세트 ${n0(NEXP)}명`, { x: bx, y: by + 0.7, w: 3.6, h: 0.3, fontSize: 13, bold: true, color: K.g2 });
  T(s, `확인 세트 ${n0(NCONF)}명`, { x: bx + 3.4, y: by + 0.7, w: 2.2, h: 0.3, fontSize: 13, bold: true, color: K.c, align: "right" });
  T(s, "가구 단위로 나눔: 탐색 세트에서 후보를 고르고, 확인 세트에서 한 번만 검정", { x: bx, y: by + 1.1, w: bw, h: 0.6, fontSize: 13, color: K.muted });
  // 결과변수
  const ox = 6.95, ow = 5.78;
  T(s, "결과변수", { x: ox, y: 1.6, w: ow, h: 0.4, fontSize: 17, bold: true });
  [["주 결과", "PHQ-9 5점 이상", pct(y5.weighted_pct), K.g], ["교차 확인", "최근 1년 우울감 경험", pct(ym.weighted_pct), K.g2], ["민감도", "PHQ-9 10점 이상", pct(y10.weighted_pct), K.muted]].forEach(([r, t, v, c], i) => {
    const y = 2.15 + i * 1.05;
    box(s, ox, y, ow, 0.88, i === 0 ? K.gT : K.panel);
    chip(s, r, ox + 0.25, y + 0.27, c, K.white, 1.25);
    T(s, t, { x: ox + 1.7, y, w: 2.8, h: 0.88, fontSize: 15, bold: i === 0, valign: "middle" });
    T(s, v, { x: ox + 4.3, y, w: 1.25, h: 0.88, fontSize: 22, bold: true, color: c, align: "right", valign: "middle" });
  });
  T(s, "층·집락·가중치를 반영한 조사설계 분석, 보고는 STROBE 지침을 따름", { x: ox, y: 5.4, w: ow, h: 0.5, fontSize: 13, color: K.muted });
}
{
  const s = slide("04 연구방법", "변수: 운동 4개와 일반 생활요인 5개",
    "독립변수는 충족 여부를 0과 1로 나타낸 9개 지표입니다. 운동 4개는 지역사회건강조사 지침서와 WHO 권고의 정의를 따랐고, 일반 생활요인 5개는 우울 관련 생활 영역과 국민건강증진종합계획 분야에서 영역당 하나씩 골랐습니다. 수면은 PHQ-9 문항과 겹쳐서 뺐습니다. 오른쪽 숫자는 충족률이며, 소득 하위층은 운동과 사회적 연결 충족률이 낮습니다.");
  const rows = [[
    { text: "구분", options: { bold: true, color: K.white, fill: { color: K.g } } },
    { text: "지표", options: { bold: true, color: K.white, fill: { color: K.g } } },
    { text: "충족 기준", options: { bold: true, color: K.white, fill: { color: K.g } } },
    { text: "전체", options: { bold: true, color: K.white, fill: { color: K.g }, align: "center" } },
    { text: "하위 20%", options: { bold: true, color: K.white, fill: { color: K.g }, align: "center" } },
    { text: "상위 20%", options: { bold: true, color: K.white, fill: { color: K.g }, align: "center" } },
  ]];
  [...SPORTS.map((k) => ["운동", k]), ...LIVES.map((k) => ["일반 생활요인", k])].forEach(([g, k], i) => {
    const label = { ...SPORT, ...LIFE }[k], p = PV(k), fill = { color: g === "운동" ? K.gT : K.white };
    const low = p["소득 하위 20%"], high = p["소득 상위 20%"];
    rows.push([
      { text: g, options: { fill, color: K.muted } }, { text: label, options: { fill, bold: true } }, { text: RULE[k], options: { fill, color: K.muted } },
      { text: f(p["전체"], 1), options: { fill, align: "center" } },
      { text: f(low, 1), options: { fill, align: "center", bold: low < high - 5, color: low < high - 5 ? K.c : K.ink } },
      { text: f(high, 1), options: { fill, align: "center" } },
    ]);
  });
  s.addTable(rows, { x: MX, y: 1.55, w: 8.6, colW: [1.35, 2.05, 2.9, 0.7, 0.8, 0.8], fontSize: 12, fontFace: "맑은 고딕", color: K.ink,
    border: { type: "solid", pt: 0.5, color: K.rule }, rowH: 0.42, valign: "middle", margin: [0.03, 0.08, 0.03, 0.08] });
  T(s, "충족률(%, 가중). 하위·상위 = 균등화 소득 하위·상위 20%. 주황 = 하위층이 5%p 이상 낮음", { x: MX, y: 5.95, w: 8.6, h: 0.3, fontSize: 11, color: K.muted });
  const rx = 9.55, rw = 3.18;
  box(s, rx, 1.55, rw, 1.6, K.cT);
  T(s, "조절변수", { x: rx + 0.25, y: 1.7, w: rw - 0.5, h: 0.35, fontSize: 16, bold: true, color: K.c });
  T(s, "경제 수준: 균등화 소득\n하위 20% vs 상위 20%\n(보조: 수급, 식품 불안정)", { x: rx + 0.25, y: 2.1, w: rw - 0.5, h: 0.95, fontSize: 13 });
  box(s, rx, 3.3, rw, 2.65, K.panel);
  T(s, "통제변수", { x: rx + 0.25, y: 3.45, w: rw - 0.5, h: 0.35, fontSize: 16, bold: true, color: K.muted });
  T(s, [
    { text: "인구: ", options: { bold: true } }, { text: "연령, 성별, 교육, 혼인, 세대유형", options: { breakLine: true } },
    { text: "경제: ", options: { bold: true } }, { text: "소득, 수급, 식품안정성, 직업", options: { breakLine: true } },
    { text: "신체건강: ", options: { bold: true } }, { text: "BMI, 인지 체형, 고혈압, 당뇨, 골다공증, 구강건강, 저작불편, 낙상, 사고" },
  ], { x: rx + 0.25, y: 3.85, w: rw - 0.5, h: 2.0, fontSize: 12, paraSpaceAfter: 4 });
}
{
  const s = slide("04 연구방법", "분석 방법",
    `조합마다 조사설계 로지스틱 회귀로 네 집단의 조정 유병률을 구했습니다. 모든 사람이 같은 인구, 경제, 건강 구성을 가졌다고 가정하고 계산한 유병률입니다. 탐색 세트에서는 ${n0(D.c1_n_specs)}개 대비를 모두 계산해 기록하고, 미리 정한 규칙을 통과한 후보만 확인 세트에서 한 번 검정한 뒤 Holm 방법으로 다중비교를 보정했습니다. 역전점은 생활요인 개수와 경제 집단을 교차해 보았고, 예측 모델은 CatBoost와 SHAP을 썼습니다.`);
  const steps = [
    ["1", "조합별 조정 유병률", "조합마다 조사설계 로지스틱 회귀\n우울 ~ A + B + A×B + 통제변수\n→ 네 집단의 조정 유병률", K.g],
    ["2", "탐색 세트", `${n0(D.c1_n_specs)}개 대비를 모두 계산·기록\n사전 규칙 통과 후보 선정`, K.g2],
    ["3", "확인 세트", "후보와 패턴만 한 번 검정\nHolm 다중비교 보정", K.c],
  ];
  const w = 3.75;
  steps.forEach(([n, h, d, c], i) => {
    const x = MX + i * (w + 0.44);
    box(s, x, 1.65, w, 2.15, K.panel);
    dot(s, n, x + 0.25, 1.85, 0.6, c, K.white, 16);
    T(s, h, { x: x + 1.0, y: 1.9, w: w - 1.2, h: 0.5, fontSize: 18, bold: true, color: c });
    T(s, d, { x: x + 0.25, y: 2.65, w: w - 0.5, h: 1.4, fontSize: 14 });
    if (i < 2) arrow(s, x + w + 0.05, 2.72, x + w + 0.39, 2.72, K.soft);
  });
  const sub = [
    ["H3a 소득 비교", "소득 하위·상위 20%에서 따로 적합해 결합 감소의 차이를 비교"],
    ["H3b 경제적 역전점", "생활요인 개수(0~2·3·4·5·6개) × 경제 불리 지표 3개의 조정 유병률"],
    ["H1·H4 예측 모델", "CatBoost, 53개 변수(PHQ·증상근접 변수 제외), 시험셋 AP, SHAP"],
  ];
  sub.forEach(([h, d], i) => {
    const y = 4.2 + i * 0.68;
    T(s, h, { x: MX, y, w: 2.7, h: 0.5, fontSize: 15, bold: true, valign: "middle" });
    T(s, d, { x: MX + 2.8, y, w: CW - 2.8, h: 0.5, fontSize: 14, color: K.muted, valign: "middle" });
  });
}

// ================================================================ 05 연구결과
section("05 연구결과");
{
  const s = slide("05 연구결과 · H1", "모든 생활 영역이 우울 증상 예측에 고유하게 기여한다",
    `CatBoost 전체 모델의 시험셋 AP는 ${f(mlFull.AP)}로 무작위 기준의 ${f(mlFull.AP_lift, 1)}배였고, 인구 정보만 쓴 모델(${f(mlBase.AP)})보다 높았습니다. 다른 영역을 모두 넣은 뒤에도 각 영역이 고유하게 더하는 기여가 모두 0보다 커서 H1은 지지되었습니다. 기여가 가장 큰 영역은 ${mlUniq[0].domain_label}이었습니다.`);
  img(s, FIG("fig_v4_08_domains_y5.png"), MX, 1.55, 8.3, 4.6);
  stat(s, f(mlFull.AP), `전체 모델 AP\n(무작위 기준의 ${f(mlFull.AP_lift, 1)}배)`, 9.35, 1.7, 3.4);
  stat(s, mlUniq[0].domain_label, `고유 기여가 가장 큰 영역\n(ΔAP ${f(mlUniq[0].dAP)})`, 9.35, 3.5, 3.4, K.g2, 30);
  chip(s, "H1 지지", 9.35, 5.35, K.g, K.white, 1.6);
}
{
  const s = slide("05 연구결과 · H2a", "운동과 생활요인을 함께 충족하면 유병률이 낮다",
    `확인 세트에서 운동과 일반 생활요인 20개 조합 모두, 둘 다 충족한 집단의 유병률이 둘 다 미충족보다 낮았고 Holm 보정 후에도 모두 유의했습니다. 걷기와 사회적 연결을 함께 충족한 집단의 조정 유병률은 ${pct(ws.p11)}로 둘 다 아닌 집단 ${pct(ws.p00)}보다 ${abs(ws.joint)}%p 낮았습니다. 우울감 경험과 PHQ-9 10점 기준에서도 같은 방향이었습니다.`);
  img(s, FIG("fig_v4_01_joint_heatmap.png"), MX, 1.55, 7.6, 4.5);
  T(s, "걷기 + 사회적 연결", { x: 8.65, y: 1.6, w: 4.1, h: 0.4, fontSize: 17, bold: true });
  // 두 막대
  const bx = 8.65, base = 4.55, maxH = 2.2, sc = maxH / 25;
  [[ws.p00, "둘 다 미충족", K.soft], [ws.p11, "둘 다 충족", K.g]].forEach(([v, l, c], i) => {
    const x = bx + 0.3 + i * 1.9, h = v * sc;
    box(s, x, base - h, 1.2, h, c, { rect: true });
    T(s, pct(v), { x: x - 0.2, y: base - h - 0.45, w: 1.6, h: 0.4, fontSize: 18, bold: true, color: c === K.soft ? K.muted : K.g, align: "center" });
    T(s, l, { x: x - 0.3, y: base + 0.08, w: 1.8, h: 0.3, fontSize: 13, color: K.muted, align: "center" });
  });
  T(s, `${neg(ws.joint)}%p`, { x: 8.65, y: 4.95, w: 4.1, h: 0.55, fontSize: 28, bold: true, color: K.g, align: "center" });
  chip(s, `H2a 지지 · ${h2aNSig}/20 조합 유의`, 8.95, 5.6, K.g, K.white, 3.5);
  take(s, `20개 조합 모두 Holm 보정 후 유의(최대 p ${pv(h2aMaxP)}). 조정 유병률은 '같은 조건이라면'의 비교`);
}
{
  const s = slide("05 연구결과 · H2", "그러나 운동은 '가장 강한 짝'은 아니었다",
    `30개 조합을 결합 감소 크기로 줄 세우면 1위부터 ${nGenBefore}위까지는 모두 일반 생활요인끼리의 조합이었고, 운동이 포함된 조합은 최고 ${bestSportPair.rank_all}위였습니다. 이 순위는 점추정치를 정렬한 탐색적 비교입니다. 또 운동과 짝지을 때만 특별히 커지는 생활요인(H2b)은 확인 세트에서 확인되지 않았습니다.`);
  const top = RP.slice(0, 12);
  s.addChart(pres.charts.BAR, [{ name: "결합 감소(%p)", labels: top.map((r) => `${r.rank_all}. ${r.a_label} + ${r.b_label}`), values: top.map((r) => Math.abs(r.joint)) }], {
    x: MX, y: 1.5, w: 7.9, h: 4.65, barDir: "bar", catAxisOrientation: "maxMin",
    chartColors: top.map((r) => (r.kind === "운동+일반" ? K.c : K.g2)), showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0",
    dataLabelFontSize: 11, dataLabelFontFace: "+mn-lt", dataLabelColor: K.ink, catAxisLabelFontSize: 11, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: K.ink,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 45,
    showTitle: true, title: "결합 감소 상위 12개 조합(%p, 전체 표본)", titleFontSize: 13, titleFontFace: "+mn-lt", titleColor: K.ink,
  });
  T(s, "주황 = 운동 포함 조합, 초록 = 일반 생활요인끼리의 조합", { x: MX, y: 6.15, w: 7.9, h: 0.3, fontSize: 11, color: K.muted });
  const rx = 8.85, rw = 3.88;
  stat(s, `${bestSportPair.rank_all}위`, `운동 포함 조합의 최고 순위\n(${bestSportPair.a_label} + ${bestSportPair.b_label})`, rx, 1.6, rw, K.c, 44);
  box(s, rx, 3.5, rw, 2.0, K.panel);
  T(s, "H2b 운동 특이적 시너지", { x: rx + 0.25, y: 3.65, w: rw - 0.5, h: 0.35, fontSize: 15, bold: true });
  T(s, `탐색에서 고른 후보 ${c5.length}개 모두 확인 세트에서 신뢰구간이 0을 포함`, { x: rx + 0.25, y: 4.05, w: rw - 0.5, h: 0.8, fontSize: 14, color: K.muted });
  chip(s, "H2b 기각", rx + 0.25, 4.95, K.muted, K.white, 1.5);
}
{
  const s = slide("05 연구결과 · H3a", "걷기 + 사회적 연결은 소득 하위층에서 약 3배",
    `확인 세트에서 걷기와 사회적 연결의 결합 감소는 소득 하위 20%에서 ${abs(p2w.value_1)}%p, 상위 20%에서 ${abs(p2w.value_2)}%p였습니다. 하위층에서 ${abs(p2w.contrast)}%p 더 컸고 Holm 보정 후에도 유의했습니다. 유산소, 근력운동, 권고 충족과 사회적 연결의 조합도 같은 방향이었지만 보정 후 유의하지 않아, H3a는 걷기 + 사회적 연결에 한해 지지되었습니다.`);
  img(s, FIG("fig_v4_03_income_link.png"), MX, 1.55, 7.4, 4.55);
  const rx = 8.4, rw = 4.33;
  box(s, rx, 1.6, rw, 1.25, K.cT);
  T(s, "소득 하위 20%", { x: rx + 0.3, y: 1.7, w: 2.2, h: 0.4, fontSize: 15, bold: true, color: K.c });
  T(s, `${neg(p2w.value_1)}%p`, { x: rx + 1.9, y: 1.68, w: 2.2, h: 1.0, fontSize: 36, bold: true, color: K.c, align: "right", valign: "middle" });
  box(s, rx, 3.0, rw, 1.25, K.panel);
  T(s, "소득 상위 20%", { x: rx + 0.3, y: 3.1, w: 2.2, h: 0.4, fontSize: 15, bold: true, color: K.muted });
  T(s, `${neg(p2w.value_2)}%p`, { x: rx + 1.9, y: 3.08, w: 2.2, h: 1.0, fontSize: 36, bold: true, color: K.muted, align: "right", valign: "middle" });
  T(s, `차이 ${neg(p2w.contrast)}%p, Holm p ${pv(p2w.p_holm)}`, { x: rx, y: 4.4, w: rw, h: 0.4, fontSize: 16, bold: true });
  T(s, `다른 운동 3개 + 사회적 연결: 같은 방향이지만 보정 후 비유의(${p2others.map((x) => neg(x.contrast)).join(", ")}%p)`, { x: rx, y: 4.85, w: rw, h: 0.75, fontSize: 13, color: K.muted });
  chip(s, "H3a 걷기 + 사회적 연결에 한해 지지", rx, 5.65, K.c, K.white, 4.0);
}
{
  const s = slide("05 연구결과 · H3a", "소득 간 차이가 큰 조합의 상위권은 운동 조합",
    `30개 조합을 소득 하위층과 상위층의 결합 감소 차이로 줄 세우면, 상위 7개 중 ${nSportTop7}개가 운동 조합이었습니다. 운동 조합은 상위층에서 3%p 안팎이었지만 하위층에서는 11%p 안팎이었습니다. 다만 이 순위는 전체 표본의 탐색적 비교이고, 확인 세트에서 검증된 것은 걷기 + 사회적 연결입니다. 차이를 만든 것은 짝이었고, 사회적 연결과 아침식사와 묶인 조합에서 소득 간 차이가 컸습니다.`);
  const rows = [[
    ...["순위", "조합", "하위 20%", "상위 20%", "차이"].map((t, i) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.g }, align: i < 2 ? "left" : "center" } })),
  ]];
  RI.slice(0, 7).forEach((r) => {
    const sp = r.kind === "운동+일반", fill = { color: sp ? K.cT : K.white };
    rows.push([
      { text: `${r.rank_gap}`, options: { fill, bold: true } }, { text: r.pair, options: { fill, bold: sp } },
      { text: neg(r.low_joint), options: { fill, align: "center" } }, { text: neg(r.high_joint), options: { fill, align: "center" } },
      { text: neg(r.gap), options: { fill, align: "center", bold: true, color: sp ? K.c : K.ink } },
    ]);
  });
  s.addTable(rows, { x: MX, y: 1.6, w: 8.2, colW: [0.8, 3.9, 1.15, 1.15, 1.2], fontSize: 14, fontFace: "맑은 고딕", color: K.ink,
    border: { type: "solid", pt: 0.5, color: K.rule }, rowH: 0.5, valign: "middle", margin: [0.03, 0.1, 0.03, 0.1] });
  T(s, "값 = 결합 감소(%p, 전체 표본). 주황 = 운동 포함 조합. 순위는 탐색적", { x: MX, y: 5.7, w: 8.2, h: 0.3, fontSize: 11, color: K.muted });
  stat(s, `${nSportTop7} / 7`, "소득 간 차이 상위 7개 중\n운동 포함 조합", 9.3, 1.6, 3.4, K.c, 54);
  T(s, `전체 효과 순위에서는 최고 ${bestSportPair.rank_all}위였던 운동 조합이 소득 간 차이에서는 상위권을 차지`, { x: 9.3, y: 3.55, w: 3.4, h: 1.2, fontSize: 15, bold: true });
  take(s, "운동 조합의 가치는 효과의 크기보다 형평성에서 드러난다(탐색적 관찰)", 6.28, K.c);
}
{
  const s = slide("05 연구결과 · H3b", "생활요인을 충분히 실천하면 소득 하위층이 역전한다",
    `생활요인 개수로 보면 소득 하위 20%의 조정 유병률은 0~2개에서 ${pct(lowA)}, 6개에서 ${pct(lowZ)}로 크게 낮아졌습니다. 상위 20%는 ${pct(hiA)}에서 ${pct(hiZ)}였습니다. 하위층은 5개부터 생활요인이 적은 상위층보다 낮아졌고(역전 ①), 6개에서는 상위층 평균보다도 낮았습니다(역전 ②). 기초생활수급과 식품 불안정 집단은 역전 ①만 나타나 H3b는 부분 지지입니다.`);
  img(s, FIG("fig_v4_06_reversal_y5.png"), MX, 1.5, CW, 3.6);
  const cards = [
    ["소득 하위 20%", `${pct(lowA, 0)} → ${pct(lowZ, 0)}`, "생활요인 0~2개 → 6개", K.c, K.cT],
    ["소득 상위 20%", `${pct(hiA, 0)} → ${pct(hiZ, 0)}`, "생활요인 0~2개 → 6개", K.muted, K.panel],
    ["역전 ①", `${inc.reversal_1}부터`, "하위층 < 생활요인 적은 상위층\n(소득·수급·식품 모두)", K.g, K.gT],
    ["역전 ②", `${inc.reversal_2}`, "하위층 < 상위층 평균\n(소득에서만)", K.g, K.gT],
  ];
  const w = (CW - 0.9) / 4;
  cards.forEach(([h, v, d, c, fill], i) => {
    const x = MX + i * (w + 0.3);
    box(s, x, 5.2, w, 1.65, fill);
    T(s, h, { x: x + 0.2, y: 5.28, w: w - 0.4, h: 0.32, fontSize: 13, bold: true, color: c });
    T(s, v, { x: x + 0.2, y: 5.6, w: w - 0.4, h: 0.5, fontSize: 22, bold: true, color: c });
    T(s, d, { x: x + 0.2, y: 6.12, w: w - 0.4, h: 0.65, fontSize: 11, color: K.muted });
  });
}
{
  const s = slide("05 연구결과 · H4", "생활 정보만으로 다른 우울 지표도 예측된다",
    `우울감 경험을 결과로 학습한 모델의 AP는 ${f(xBB.AP)}로 무작위 기준의 ${f(xBB.AP_lift, 1)}배였습니다. PHQ-9로 학습한 모델이 우울감 경험을 예측할 때 전용 모델 성능의 ${f(xA.AP_retained_pct, 0)}%를, 반대 방향은 ${f(xB.AP_retained_pct, 0)}%를 회복했습니다. 전용 모델보다는 유의하게 낮았고, SHAP 상위 10개 중 ${so.top10_overlap}개가 겹친 것은 기술적 관찰이라 H4a는 탐색적 지지입니다. 운동 조합 정보를 더하거나 강조해도 성능이 오르지 않아 H4b는 기각되었습니다.`);
  img(s, FIG("fig_v4_04_cross_outcome.png"), MX, 1.55, 8.0, 3.6);
  const ys = 5.3, w = 2.55;
  [[`${f(xA.AP_retained_pct, 0)}~${f(xB.AP_retained_pct, 0)}%`, "교차 예측의 성능 회복률\n(전용 모델 대비)"], [`${so.top10_overlap} / 10`, "SHAP 상위 10개\n공통 변수"]].forEach(([v, l], i) => {
    stat(s, v, l, MX + i * (w + 0.3), ys - 0.2, w, K.g, 30);
  });
  const rx = 8.95, rw = 3.78;
  box(s, rx, 1.6, rw, 1.9, K.gT);
  T(s, "H4a 다른 지표 예측", { x: rx + 0.25, y: 1.75, w: rw - 0.5, h: 0.35, fontSize: 15, bold: true, color: K.g });
  T(s, "무작위보다 높지만 전용 모델보다 낮음. 사전 기준이 없어 탐색적 판단", { x: rx + 0.25, y: 2.15, w: rw - 0.5, h: 0.8, fontSize: 13 });
  chip(s, "탐색적 지지", rx + 0.25, 3.0, K.g, K.white, 1.6);
  box(s, rx, 3.7, rw, 1.9, K.panel);
  T(s, "H4b 운동 조합 강조", { x: rx + 0.25, y: 3.85, w: rw - 0.5, h: 0.35, fontSize: 15, bold: true, color: K.muted });
  T(s, `지시변수 추가 ΔAP ${neg(m2.dAP_vs_M1, 4)}\n특성 가중 ΔAP ${neg(m3.dAP_vs_M1, 4)}\n신뢰구간이 0을 포함`, { x: rx + 0.25, y: 4.25, w: rw - 0.5, h: 0.8, fontSize: 13 });
  chip(s, "기각", rx + 0.25, 5.1, K.muted, K.white, 1.0);
}
{
  const s = slide("05 연구결과", "가설 검증 요약",
    "가설 검증 결과를 정리했습니다. H1과 H2a는 지지, H2b와 H4b는 기각, H3a는 걷기 + 사회적 연결에 한해 지지, H3b는 부분 지지, H4a는 탐색적 지지입니다.");
  const R = [
    ["H1", "각 영역의 독립적 관련", "모든 영역의 고유 기여 > 0", "지지", K.g],
    ["H2a", "함께 충족 시 유병률이 낮다", `확인 세트 20/20 조합, 최대 Holm p ${pv(h2aMaxP)}`, "지지", K.g],
    ["H2b", "운동과만 시너지가 큰 생활요인", `확인 세트 후보 ${c5.length}개 모두 0 포함`, "기각", K.muted],
    ["H3a", "불리 집단에서 감소가 더 크다", `걷기 + 사회적 연결 ${neg(p2w.contrast)}%p(Holm p ${pv(p2w.p_holm)}), 나머지 3개는 비유의`, "조합 한정 지지", K.c],
    ["H3b", "경제적 역전점이 있다", `역전 ① 세 지표 모두 5개, 역전 ② 소득만`, "부분 지지", K.c],
    ["H4a", "다른 우울 지표도 예측", "AP > 무작위 기준, 전용 모델보다 낮음, SHAP 7/10 공통", "탐색적 지지", K.g2],
    ["H4b", "운동 조합 강조 시 성능 향상", "ΔAP 신뢰구간 0 포함", "기각", K.muted],
  ];
  const head = ["가설", "내용", "근거", "판정"].map((t, i) => ({ text: t, options: { bold: true, color: K.white, fill: { color: K.g }, align: i === 3 ? "center" : "left" } }));
  const rows = [head, ...R.map(([h, c, e, v, col]) => [
    { text: h, options: { bold: true } }, { text: c }, { text: e, options: { color: K.muted } }, { text: v, options: { bold: true, color: col, align: "center" } }])];
  s.addTable(rows, { x: MX, y: 1.6, w: CW, colW: [0.9, 3.6, 5.83, 1.8], fontSize: 14, fontFace: "맑은 고딕", color: K.ink,
    border: { type: "solid", pt: 0.5, color: K.rule }, rowH: 0.56, valign: "middle", margin: [0.03, 0.12, 0.03, 0.12] });
}

// ================================================================ 06 논의
section("06 논의");
{
  const s = slide("06 논의", "결과가 말하는 것",
    "결과를 네 가지로 정리합니다. 첫째, 운동은 가장 강한 짝은 아니었고 운동만의 시너지도 확인되지 않았습니다. 둘째, 그래도 운동과 생활요인을 함께 충족한 집단은 모든 조합에서 유병률이 낮았습니다. 셋째, 걷기와 사회적 연결의 관련은 소득 하위층에서 약 3배 컸고, 이는 자원 대체 가설과 일치합니다. 다만 수급·식품 불안정 집단은 생활요인을 모두 실천해도 유리 집단 평균에 이르지 못해 구조적 격차가 남습니다. 넷째, 생활 정보만으로 다른 우울 지표도 어느 정도 예측됐습니다.");
  const pts = [
    ["1", "운동은 '가장 강한 짝'은 아니다", `결합 감소 순위에서 운동 조합은 최고 ${bestSportPair.rank_all}위, 운동만의 시너지는 확인되지 않음`, K.muted, K.panel],
    ["2", "그래도 함께하면 유병률은 낮다", "운동 + 생활요인 20개 조합 모두 둘 다 충족 < 둘 다 미충족", K.g, K.gT],
    ["3", "가치는 형평성에 있다", "걷기 + 사회적 연결의 관련은 소득 하위층에서 약 3배. 자원 대체 가설과 일치. 단, 수급·식품 불안정 집단에는 구조적 격차가 남음(근본 원인 이론)", K.c, K.cT],
    ["4", "생활 정보로 위험군을 찾을 수 있다", "PHQ-9를 대신하는 것이 아니라, 증상을 묻지 않고 생활 정보로 위험 요인을 확인하는 쓰임", K.g2, K.gT],
  ];
  const w = (CW - 0.3) / 2, h = 2.1;
  pts.forEach(([n, t, d, c, fill], i) => {
    const x = MX + (i % 2) * (w + 0.3), y = 1.6 + Math.floor(i / 2) * (h + 0.3);
    box(s, x, y, w, h, fill);
    dot(s, n, x + 0.3, y + 0.3, 0.6, c, K.white, 16);
    T(s, t, { x: x + 1.15, y: y + 0.3, w: w - 1.4, h: 0.6, fontSize: 18, bold: true, color: c, valign: "middle" });
    T(s, d, { x: x + 1.15, y: y + 1.0, w: w - 1.4, h: 1.0, fontSize: 14 });
  });
}
{
  const s = slide("06 논의", "한계와 이 자료로 할 수 있었던 것",
    "한계도 분명합니다. 횡단면 자료라서 우울하지 않은 사람이 운동과 사회 활동을 더 잘하는 역인과를 배제할 수 없습니다. 자기보고이고, 신체활동 문항은 업무 중 활동을 포함합니다. 좌식행동이나 체육시설 이용처럼 이론상 넣고 싶었던 영역은 문항이 없어 측정하지 못했습니다. 그럼에도 지역사회건강조사는 23만 명 규모의 대표 표본이라, 측정 가능한 지표를 추출해 가설을 탐색하고 별도 세트에서 확인할 수 있었습니다.");
  T(s, "한계", { x: MX, y: 1.6, w: 5.9, h: 0.4, fontSize: 18, bold: true, color: K.muted });
  const lim = [
    ["횡단면 자료", "인과 방향을 알 수 없음(역인과 가능)"],
    ["자기보고 측정", "신체활동에 업무 중 활동 포함, 여가 운동 분리 불가"],
    ["측정하지 못한 영역", "좌식행동, 체육시설·동호회 이용 문항 없음"],
    ["가법 척도 비교", "하위층의 높은 기저 유병률이 차이를 키웠을 수 있음"],
  ];
  lim.forEach(([h, d], i) => {
    const y = 2.15 + i * 0.95;
    box(s, MX, y, 5.9, 0.8, K.panel);
    T(s, h, { x: MX + 0.25, y, w: 1.9, h: 0.8, fontSize: 14, bold: true, valign: "middle" });
    T(s, d, { x: MX + 2.2, y, w: 3.55, h: 0.8, fontSize: 13, color: K.muted, valign: "middle" });
  });
  const rx = 6.95, rw = 5.78;
  box(s, rx, 1.6, rw, 4.4, K.gT);
  T(s, "그럼에도 이 자료로 할 수 있었던 것", { x: rx + 0.35, y: 1.8, w: rw - 0.7, h: 0.4, fontSize: 18, bold: true, color: K.g });
  T(s, [
    { text: `${n0(y5.n)}명의 전국 대표 표본`, options: { bullet: true, breakLine: true } },
    { text: "이상적 모형의 영역 가운데 측정 가능한 지표를 추출해 가설로 구성", options: { bullet: true, breakLine: true } },
    { text: "탐색 세트에서 찾고 확인 세트에서 검증해 우연한 결과를 줄임", options: { bullet: true, breakLine: true } },
    { text: "세 가지 우울 지표로 결과의 견고성 확인", options: { bullet: true } },
  ], { x: rx + 0.35, y: 2.4, w: rw - 0.7, h: 3.3, fontSize: 15, paraSpaceAfter: 10 });
}

// ================================================================ 07 결론 및 제언
section("07 결론 및 제언");
{
  const s = slide("07 결론 및 제언", "결론: 운동을 사람과 묶고, 취약계층을 먼저",
    "결론입니다. 운동은 우울 증상과 관련된 가장 강한 생활요인은 아니었지만, 사회적 연결과 함께할 때 소득 하위층에서 관련이 크게 커졌습니다. 스포츠 분야에 네 가지를 제언합니다. 다만 횡단면 연구이므로, 이 제언은 중재 연구로 효과를 확인해야 할 정책 방향입니다.");
  box(s, MX, 1.6, CW, 1.15, K.g);
  T(s, "걷기와 사회적 연결을 함께 충족한 집단의 우울 증상 유병률이 낮았고, 그 차이는 소득 하위층에서 상위층의 약 3배였다", { x: MX + 0.4, y: 1.6, w: CW - 0.8, h: 1.15, fontSize: 18, bold: true, color: K.white, valign: "middle" });
  const rec = [
    ["운동을 사람과 묶는다", "지자체 걷기 사업과 생활체육에 모임·동행 요소(걷기 동호회, 이웃 걷기 모임)를 결합"],
    ["취약계층을 우선한다", "저소득층·수급 가구가 많은 지역에 무료·근거리 프로그램 우선 지원"],
    ["생활습관을 함께", "운동 프로그램 안에서 식사·금연·구강 관리 안내를 함께 제공"],
    ["걷기 → 근력운동", "접근이 쉬운 걷기로 시작해 근력운동을 더하는 프로그램 검토"],
  ];
  const w = (CW - 0.9) / 4;
  rec.forEach(([h, d], i) => {
    const x = MX + i * (w + 0.3);
    box(s, x, 3.0, w, 2.95, i === 1 ? K.cT : K.panel);
    dot(s, String(i + 1), x + 0.25, 3.2, 0.55, i === 1 ? K.c : K.g2, K.white, 15);
    T(s, h, { x: x + 0.25, y: 3.9, w: w - 0.5, h: 0.75, fontSize: 17, bold: true, color: i === 1 ? K.c : K.ink });
    T(s, d, { x: x + 0.25, y: 4.65, w: w - 0.5, h: 1.2, fontSize: 13, color: K.muted });
  });
  T(s, "횡단면 연구이므로 위 제언은 중재 연구로 검증할 정책 방향. 후속 연구: 종단 자료, 취약계층 대상 '함께 걷기' 중재 연구", { x: MX, y: 6.15, w: CW, h: 0.45, fontSize: 14, color: K.g, bold: true });
}
{
  const s = slide(null, null, "들어 주셔서 감사합니다. 질문 받겠습니다.", "DARK");
  T(s, "감사합니다", { x: 0.9, y: 2.4, w: 11.5, h: 1.2, fontSize: 48, bold: true, color: K.white });
  T(s, "질의응답", { x: 0.9, y: 3.6, w: 11.5, h: 0.6, fontSize: 24, color: "BFD8CB" });
  T(s, "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈  |  한국외국어대학교 글로벌스포츠산업학부", { x: 0.9, y: 5.6, w: 11.5, h: 0.4, fontSize: 14, color: K.white });
}

// ================================================================ 부록: 참고문헌
section("부록");
{
  const s = slide("부록", "참고문헌", null);
  const refs = [
    "보건복지부. (2026). 제6차 국민건강증진종합계획(Health Plan 2030).",
    "질병관리청. (2025). 지역사회건강조사 2025년 원시자료 이용지침서.",
    "Gordon, B. R., et al. (2018). JAMA Psychiatry, 75(6), 566–576.",
    "Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). J Gen Intern Med, 16(9), 606–613.",
    "Link, B. G., & Phelan, J. (1995). J Health Soc Behav, Extra Issue, 80–94.",
    "Lorant, V., et al. (2003). Am J Epidemiol, 157(2), 98–112.",
    "Noetel, M., et al. (2024). BMJ, 384, e075847.",
    "Pearce, M., et al. (2022). JAMA Psychiatry, 79(6), 550–559.",
    "Ross, C. E., & Mirowsky, J. (2006). Soc Sci Med, 63(5), 1400–1413.",
    "Schuch, F. B., et al. (2018). Am J Psychiatry, 175(7), 631–648.",
    "VanderWeele, T. J., & Knol, M. J. (2014). Epidemiol Methods, 3(1), 33–72.",
    "World Health Organization. (2020). WHO guidelines on physical activity and sedentary behaviour.",
    "Zhao, Y., et al. (2023). Nature Mental Health, 1(10), 736–750.",
  ];
  T(s, refs.map((r, i) => ({ text: r, options: { breakLine: i < refs.length - 1, paraSpaceAfter: 6 } })), { x: MX, y: 1.6, w: CW, h: 5.2, fontSize: 13 });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(`생성: ${OUT}`);
})();
