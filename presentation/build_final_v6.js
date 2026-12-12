/**
 * 최종 발표자료 v6(사진판) — 신체활동 및 생활요인 조합과 성인의 우울 증상 간 관련성 (글쓰기 팀 수정본 '졸업논문_수정.docx' 기준)
 * 실행: node presentation/build_final_v6.js
 * 산출: presentation/final_v6_photo.pptx
 * 연구모형: paper/figures/v5/fig_model_simple.png (paper/make_model_figure_simple.py, 12/12 '너무 복잡' 피드백 후 단순화)
 * 디자인: 도루코 포트폴리오 틀(흑백 샌드위치, 강조색 하나, 상단 장 타일, 큰 숫자, 반쪽 사진). 강조색은 육상 트랙 주황.
 * 글꼴: 제목 Black Han Sans, 숫자 Unbounded Black, 본문 Pretendard (없으면 PowerPoint가 다른 글꼴로 대신 보여 줌).
 * 사진·아이콘: presentation/assets/final/ (prep_final_assets.js로 미리 자르고 만든 것).
 * 수치는 paper/paper_data_v4.json에서만 읽는다(원고와 같은 정의). 그림은 paper/figures/v5/.
 * 팀원이 Canva·미리캔버스에서 다시 다듬을 뼈대: 모든 글은 편집 가능한 텍스트 상자, 발표 대본은 슬라이드 노트.
 */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(path.join(__dirname, "apply_theme.js"));

const ROOT = path.resolve(__dirname, "..");
const D = JSON.parse(fs.readFileSync(path.join(ROOT, "paper", "paper_data_v4.json"), "utf-8"));
const OUT = path.join(__dirname, "final_v6_photo.pptx");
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

// ---------------------------------------------------------------- 디자인 (도루코 포트폴리오 틀: 흑백 샌드위치 + 강조색 하나)
const SANS = "Pretendard", HEAD = "Black Han Sans", NUM = "Unbounded Black";
const BLACK = "111111", INK = "1A1A1A", BODY = "323232", SUB = "5D6466", LINE = "D9DCDC", PAPER = "F5F6F6", MID = "BEC3C5";
const ACC = "E4572E", ACC_T = "FCE6DE";      // 강조: 육상 트랙 주황(원고 그림의 '소득 하위 20%' 색과 같은 계열)
const BLUE = "2F7BD6", BLUE_T = "E6F0FB";    // 원고 그림의 '소득 상위 20%' 색. 소득 비교 장에서만 쓴다
const W = 13.333, H = 7.5, M = 0.7, CW = W - 2 * M, PX = 8.1; // PX = 어두운 장 오른쪽 사진의 시작 x
const ASSET = (n) => path.join(__dirname, "assets", "final", n);
const ICON = (name, color = "ink") => ASSET(`icons/${name}_${color}.png`);

const THEME = {
  name: "Exercise Combos Depression (photo)",
  headFontFace: HEAD,
  bodyFontFace: SANS,
  colors: {
    dk1: INK, lt1: "FFFFFF", dk2: BLACK, lt2: PAPER,
    accent1: ACC, accent2: INK, accent3: BLUE, accent4: SUB, accent5: MID, accent6: LINE,
    hlink: ACC, folHlink: SUB,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: HEAD, bodyFontFace: SANS };
pres.title = "신체활동 및 생활요인 조합과 성인의 우울 증상 간 관련성 — 최종 발표";
pres.author = "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈";

const SRC = `자료: 2025 지역사회건강조사 원시자료, 만 19세 이상 성인 ${n0(y5.n)}명`;
const LABEL = "HUFS 글로벌스포츠산업학부";
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: "FFFFFF" },
  margin: [0.4, M, 0.6, M],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.86, w: CW, h: 0.68, fontFace: HEAD, fontSize: 26, bold: false, color: INK, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: LABEL, options: { x: W - M - 3, y: 0.36, w: 3, h: 0.28, fontFace: SANS, fontSize: 9, bold: true, color: INK, align: "right", valign: "middle", margin: 0 } } },
    { text: { text: SRC, options: { x: M, y: 7.02, w: 8.5, h: 0.25, fontFace: SANS, fontSize: 9, color: SUB, margin: 0 } } },
  ],
  slideNumber: { x: W - M - 1, y: 7.02, w: 1, h: 0.25, fontFace: SANS, fontSize: 9, color: SUB, align: "right" },
});
pres.defineSlideMaster({ title: "DARK", background: { color: BLACK }, objects: [] });

// ---------------------------------------------------------------- 도구
const SECS = [["01", "서론"], ["02", "이론"], ["03", "가설·모형"], ["04", "연구방법"], ["05", "연구결과"], ["06", "논의"], ["07", "결론"]];
const START = {}; // 장 번호 → 첫 쪽 (목차에 씀)
let SEC = "", PAGE = 0;
const section = (t, no) => { SEC = t; pres.addSection({ title: t }); if (no) START[no] = PAGE + 1; };

const T = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, fontFace: SANS, fontSize: 14, color: BODY, valign: "top", ...o });
const HD = (s, t, o) => T(s, t, { fontFace: HEAD, color: INK, ...o }); // 제목 글꼴 문장
const mix = (str, o = {}) => { // 숫자·영문은 Unbounded, 한글은 Black Han Sans
  const runs = []; let cur = "", kind = null;
  for (const ch of str) {
    const k = /[가-힣]/.test(ch);
    if (kind !== null && k !== kind) { runs.push({ text: cur, options: { fontFace: kind ? HEAD : NUM, ...o } }); cur = ""; }
    cur += ch; kind = k;
  }
  runs.push({ text: cur, options: { fontFace: kind ? HEAD : NUM, ...o } });
  return runs;
};
const BIG = (s, t, o) => T(s, mix(t), { color: ACC, valign: "bottom", ...o }); // 큰 숫자
const rect = (s, x, y, w, h, fill, o = {}) => s.addShape(pres.shapes.RECTANGLE, {
  x, y, w, h, fill: { color: fill }, line: o.line ? { color: o.line, width: o.lineW || 0.75 } : { type: "none" }, objectName: o.name });
const oval = (s, x, y, d, fill) => s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" } });
const hline = (s, x, y, w, color = LINE, width = 0.75) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width } });
const arrow = (s, x, y, w, color = MID) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: 1.5, endArrowType: "triangle" } });
const tag = (s, text, x, y, w, fill = ACC, color = "FFFFFF", size = 11) =>
  T(s, text, { shape: pres.shapes.RECTANGLE, x, y, w, h: 0.32, fill: { color: fill }, color, fontSize: size, bold: true, align: "center", valign: "middle" });
const icon = (s, name, x, y, d, color = "ink") => s.addImage({ path: ICON(name, color), x, y, w: d, h: d, altText: name });
const iconDot = (s, name, x, y, d, fill = ACC, color = "white") => { oval(s, x, y, d, fill); icon(s, name, x + d * 0.22, y + d * 0.22, d * 0.56, color); };
const photo = (s, name, x, y, w, h, alt) => s.addImage({ path: ASSET(`photo_${name}.jpg`), x, y, w, h, altText: alt });
const img = (s, file, x, y, w, h) => { // 그림을 상자 안에 비율 유지로
  const b = fs.readFileSync(file), iw = b.readUInt32BE(16), ih = b.readUInt32BE(20);
  const r = Math.min(w / iw, h / ih), ww = iw * r, hh = ih * r;
  s.addImage({ path: file, x: x + (w - ww) / 2, y: y + (h - hh) / 2, w: ww, h: hh, altText: path.basename(file) });
};
const tiles = (s, cur, dark = false, sub = "") => { // 상단 목차 타일: 현재 장만 강조색
  let x = M;
  SECS.forEach(([n, name]) => {
    const on = n === cur;
    T(s, [{ text: ` ${n}  `, options: { bold: true } }, { text: name, options: { bold: on } }], {
      shape: pres.shapes.RECTANGLE, x, y: 0.36, w: 1.0, h: 0.28, fill: { color: on ? ACC : dark ? "2A2A2A" : PAPER },
      fontSize: 8, color: on ? "FFFFFF" : dark ? MID : SUB, valign: "middle", margin: [0, 0, 0, 0] });
    x += 1.04;
  });
  if (sub) T(s, sub, { x: x + 0.12, y: 0.36, w: 2.2, h: 0.28, fontSize: 9, bold: true, color: ACC, valign: "middle" });
};
const slide = (cur, title, notes, o = {}) => {
  PAGE += 1;
  const s = pres.addSlide({ masterName: o.dark ? "DARK" : "CONTENT", sectionTitle: SEC });
  if (cur !== null) tiles(s, cur, o.dark, o.sub);
  if (title) s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
};
const take = (s, text, y = 6.3) => { // 한 줄 메시지: 선 + 강조색 제목 글꼴
  hline(s, M, y, CW, INK, 1);
  HD(s, text, { x: M, y: y + 0.14, w: CW, h: 0.42, fontSize: 16, color: ACC, valign: "middle" });
};
const stat = (s, big, label, x, y, w, color = ACC, size = 36, sub = "") => {
  BIG(s, big, { x, y, w, h: 0.72, fontSize: size, color });
  T(s, label, { x, y: y + 0.8, w, h: 0.3, fontSize: 13, bold: true, color: INK });
  if (sub) T(s, sub, { x, y: y + 1.12, w, h: 0.5, fontSize: 11, color: SUB });
};
const verdict = (s, text, x, y, w, strong = true) => tag(s, text, x, y, w, strong ? ACC : SUB, "FFFFFF", 12);

// ---------------------------------------------------------------- 수정안(졸업논문_수정.docx)의 용어
// 운동 → 신체활동, 결합 감소 → 유병률 차이, 신체활동 권고 충족 → 복합 신체활동 충족, 경제 수준 → 소득 수준
const L = (s) => String(s).replace(/신체활동 권고 충족|신체활동 권고|권고 충족/g, "복합 신체활동 충족");
SPORT.pa_guide = "복합 신체활동 충족";
const isPA = (r) => r.kind === "운동+일반";
const RIy = D.r_income.filter((r) => r.outcome === "y5");
const meanGap = (k) => { const a = RIy.filter((r) => isPA(r) === k); return a.reduce((t, r) => t + r.gap, 0) / a.length; };
const gapPA = meanGap(true), gapGen = meanGap(false);
const SHARE = (ind) => one(D.e2_dec, (r) => r.indicator === ind && r.spec.startsWith("주") && r.method.startsWith("연령"), ind).share_explained * 100;
const shares = ["income", "livelihood", "food"].map(SHARE);
const NEW_TITLE = "신체활동 및 생활요인 조합과 성인의 우울 증상 간 관련성";
const NEW_SUB = "소득 수준에 따른 차이를 중심으로";

// ================================================================ 표지
section("표지");
{
  const s = slide(null, null, "안녕하십니까. 저희 조는 신체활동과 일반 생활요인의 조합에 따라 성인의 우울 증상이 어떻게 다른지, 그리고 그 관련성이 소득 수준에 따라 달라지는지를 분석했습니다.", { dark: true });
  photo(s, "cover_track", 7.6, 0, W - 7.6, H, "육상 트랙을 함께 달리는 사람들(위에서 본 모습)");
  rect(s, 7.6, 0, 0.09, H, ACC, { name: "accent-divider" });
  T(s, LABEL, { x: M, y: 0.65, w: 5, h: 0.3, fontSize: 12, bold: true, color: "FFFFFF" });
  T(s, [{ text: "스포츠융합산업프로젝트실습", options: { bold: true } }, { text: "   최종 발표", options: { color: MID } }], { x: M, y: 1.6, w: 6.6, h: 0.3, fontSize: 12, color: "FFFFFF" });
  HD(s, [{ text: "신체활동 및 생활요인 조합과", options: { breakLine: true } }, { text: "성인의 우울 증상 간 관련성", options: { color: ACC } }],
    { x: M, y: 2.05, w: 6.75, h: 1.6, fontSize: 33, color: "FFFFFF", lineSpacingMultiple: 1.15 });
  T(s, NEW_SUB, { x: M, y: 3.75, w: 6.6, h: 0.4, fontSize: 18, bold: true, color: "FFFFFF" });
  T(s, "— 2025년 지역사회건강조사 자료를 이용하여 —", { x: M, y: 4.18, w: 6.6, h: 0.32, fontSize: 12, color: MID });
  rect(s, M, 4.75, 0.9, 0.06, ACC);
  HD(s, "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈", { x: M, y: 5.0, w: 6.6, h: 0.45, fontSize: 20, color: "FFFFFF" });
  T(s, "담당 교수: 이승필 교수", { x: M, y: 5.7, w: 6.6, h: 0.3, fontSize: 12, color: LINE });
}

// ================================================================ 목차
section("목차");
const contentsSlide = slide("", null, "발표는 논문 구성과 같은 순서로 진행합니다. 서론, 이론적 배경, 연구 가설 및 모형, 연구방법, 연구 결과, 논의, 결론 및 제언 순입니다.");
{
  const s = contentsSlide;
  T(s, "CONTENTS", { x: M, y: 1.2, w: 5, h: 0.8, fontFace: NUM, fontSize: 34, color: INK });
  rect(s, M, 2.15, 0.9, 0.06, ACC);
  T(s, [NEW_TITLE.replace(" 간 관련성", ""), "간 관련성: " + NEW_SUB].map((t, i) => ({ text: t, options: { breakLine: i === 0 } })),
    { x: M, y: 2.45, w: 5.2, h: 0.7, fontSize: 13, color: SUB, lineSpacingMultiple: 1.4 });
  photo(s, "contents_walk", M, 3.75, 4.9, 2.95, "햇살 비치는 길을 걷는 사람");
}

// ================================================================ 01 서론
section("Ⅰ 서론", "01");
{
  const s = slide("01", null, `성인 여섯 명 중 한 명꼴로 경도 이상의 우울 증상이 있습니다. PHQ-9 5점 이상, 가중 ${pct(y5.weighted_pct)}입니다. 우울은 개인의 일상생활과 사회적 기능에 영향을 미치는 주요 정신건강 문제입니다.`, { dark: true });
  photo(s, "intro_depression", PX, 0, W - PX, H, "어두운 방에 웅크려 앉은 사람");
  rect(s, PX, 0, 0.09, H, ACC);
  BIG(s, pct(y5.weighted_pct), { x: M, y: 1.4, w: 7, h: 1.5, fontSize: 80 });
  T(s, "경도 이상 우울 증상 (PHQ-9 5점 이상, 가중)", { x: M, y: 3.05, w: 7, h: 0.35, fontSize: 14, color: LINE });
  HD(s, "성인 6명 중 1명", { x: M, y: 3.6, w: 7, h: 0.7, fontSize: 32, color: "FFFFFF" });
  rect(s, M, 4.6, 0.9, 0.06, ACC);
  T(s, ["우울은 일상생활과 사회적 기능에 영향을 미치는", "주요 정신건강 문제입니다."].map((t, i) => ({ text: t, options: { breakLine: i === 0 } })),
    { x: M, y: 4.95, w: 6.8, h: 0.9, fontSize: 15, color: LINE, lineSpacingMultiple: 1.4 });
}
{
  const s = slide("01", "연구의 필요성",
    "생물심리사회적 관점에서 우울에는 신체활동뿐 아니라 식생활, 사회적 관계, 경제적 여건이 함께 관여합니다. 기존 연구는 건강 생활요인을 몇 개 충족하는지를 셌는데, 이 방식으로는 구성의 차이를 볼 수 없습니다. 예를 들어 걷기와 아침식사, 걷기와 사회적 연결은 둘 다 두 개지만 구성이 다릅니다. 또 같은 조합이라도 소득 수준에 따라 관련성이 다를 수 있습니다.");
  const pts = [
    ["puzzle", "우울에는 여러 생활요인이 함께 관여한다", "생물심리사회적 관점(Engel, 1977). 신체활동은 낮은 우울 위험과 관련(Schuch et al., 2018; Pearce et al., 2022)"],
    ["count", "'몇 개'로는 구성의 차이를 볼 수 없다", "충족 개수 분석(Zhao et al., 2023). 걷기 + 아침식사와 걷기 + 사회적 연결은 개수는 같고 구성은 다르다"],
    ["scale", "소득 수준에 따라 관련성이 다를 수 있다", "사회경제적 수준에 따른 우울 위험 차이(Lorant et al., 2003), 자원 대체 관점(Ross & Mirowsky, 2006)"],
  ];
  pts.forEach(([ic, h, d], i) => {
    const y = 1.9 + i * 1.6;
    hline(s, M, y - 0.2, 7.5, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    iconDot(s, ic, M, y, 0.72, i === 2 ? ACC : INK);
    HD(s, h, { x: M + 1.05, y: y - 0.02, w: 6.4, h: 0.42, fontSize: 19 });
    T(s, d, { x: M + 1.05, y: y + 0.48, w: 6.4, h: 0.75, fontSize: 14, color: SUB });
  });
  photo(s, "intro_runner", 8.9, 1.7, 3.73, 5.0, "도심 횡단보도를 달리는 사람");
}
{
  const s = slide("01", "연구 문제",
    "연구 문제는 네 가지입니다. 핵심은 RQ2와 RQ3입니다. 신체활동 및 생활요인의 조합에 따라 우울 증상과의 관련성이 어떻게 달라지는지, 그 관련성이 경제적 여건에 따라 어떻게 달라지는지입니다. RQ1과 RQ4는 머신러닝을 활용한 보조 분석입니다.");
  const rq = [
    ["RQ1", "성인의 우울 증상과 관련된 생활 및 건강 영역은 무엇인가?", "보조 · 영역별 예측 기여", false],
    ["RQ2", "신체활동 및 생활요인의 조합에 따라 우울 증상과의 관련성은 어떻게 달라지는가?", "핵심 · 조합 분석", true],
    ["RQ3", "신체활동 및 생활요인과 우울 증상 간 관련성은 경제적 여건에 따라 어떻게 달라지는가?", "핵심 · 소득 비교, 역전점", true],
    ["RQ4", "생활 및 건강 정보는 우울 증상 예측에 어떻게 활용될 수 있는가?", "보조 · 머신러닝", false],
  ];
  let y = 1.85;
  rq.forEach(([k, q, t, core], i) => {
    const h = 1.12;
    hline(s, M, y, CW, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    if (core) rect(s, M, y + 0.06, CW, h - 0.12, ACC_T);
    T(s, k, { x: M + 0.25, y, w: 1.3, h, fontFace: NUM, fontSize: 20, color: core ? ACC : MID, valign: "middle" });
    T(s, q, { x: M + 1.75, y, w: CW - 1.75 - 3.0, h, fontSize: 17, bold: core, color: INK, valign: "middle", lineSpacingMultiple: 1.2 });
    tag(s, t, M + CW - 2.75, y + (h - 0.32) / 2, 2.5, core ? ACC : PAPER, core ? "FFFFFF" : SUB);
    y += h;
  });
  hline(s, M, y, CW);
}

// ================================================================ 02 이론적 배경
section("Ⅱ 이론적 배경", "02");
{
  const s = slide("02", "우울 증상의 측정과 신체활동",
    "우울 증상은 PHQ-9로 측정했습니다. Kroenke 등이 신뢰도와 타당도를 검증했고, Kim 등(2023)은 한국 일반 인구 6,022명에서 5점을 적정 절단점으로 제시했습니다. 그래서 경도 이상 우울 증상을 포괄하는 5점을 주 기준으로 썼습니다. 다만 이것은 임상 진단과는 다릅니다. 운동은 신체활동의 하위 개념이고, 지역사회건강조사 문항은 업무 중 활동도 포함하므로 '신체활동'이라는 용어를 썼습니다. 걷기, 유산소, 근력운동 모두 우울 증상 개선과 관련된 근거가 있고, WHO는 유산소 활동과 주 2일 이상 근력운동을 함께 권고합니다.");
  const w = (CW - 0.5) / 2;
  const col = (x, ic, head, items, foot, hot) => {
    hline(s, x, 1.8, w, INK, 1);
    iconDot(s, ic, x, 2.0, 0.62, hot ? ACC : INK);
    HD(s, head, { x: x + 0.8, y: 2.0, w: w - 0.8, h: 0.62, fontSize: 18, valign: "middle" });
    T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1, paraSpaceAfter: 8 } })),
      { x, y: 2.85, w, h: 2.7, fontSize: 14, color: BODY });
    T(s, `→ ${foot}`, { x, y: 5.6, w, h: 0.35, fontSize: 14, bold: true, color: ACC });
  };
  col(M, "check", "우울 증상의 측정: PHQ-9", [
    "최근 2주간 우울 관련 증상 9문항, 자기보고(Kroenke et al., 2001)",
    "한국 일반 인구 6,022명 타당화: 5점이 적정 절단점(Kim et al., 2023)",
    "임상적 우울장애 진단과는 구분",
  ], "주 기준 PHQ-9 5점 이상(경도 이상)", false);
  col(M + w + 0.5, "aerobic", "신체활동과 우울 증상", [
    "운동은 신체활동의 하위 개념(Caspersen et al., 1985). 조사 문항에 업무 중 활동 포함 → '신체활동'",
    "걷기·근력운동 등 여러 유형에서 우울 증상 개선(Noetel et al., 2024; Gordon et al., 2018)",
    "WHO(2020): 주 150~300분 중강도 유산소 + 주 2일 이상 근력운동",
  ], "신체활동 지표 4개", true);
}
{
  const s = slide("02", "일반 생활요인: 8개 영역에서 5개로",
    "신체활동과 함께 볼 생활요인은 선행연구와 국내 건강증진 정책을 바탕으로 정했습니다. Zhao 등의 우울 관련 생활 영역과 Health Plan 2030의 건강생활 실천 분야를 합쳐 여덟 개 영역을 검토했습니다. 신체활동은 따로 구분하고, 수면은 PHQ-9 문항과 겹쳐서, 좌식행동은 조사에 문항이 없어 뺐습니다. 남은 다섯 개 영역을 지역사회건강조사 문항에 대응시켰습니다. 국내에서도 정수연(2024)이 흡연, 폭음, 걷기, 아침 결식과 우울의 관련성을 보고했습니다.");
  // 1단계: 출처
  const c1 = M, c2 = 4.55, c3 = 8.35;
  T(s, "선정 틀", { x: c1, y: 1.8, w: 3.4, h: 0.3, fontSize: 12, bold: true, color: SUB });
  [["Zhao 등(2023)", "우울 관련 생활 영역(UK Biobank)"], ["Health Plan 2030", "건강생활 실천 분야"], ["정수연(2024)", "국내 성인 26,732명, 흡연·폭음·걷기·아침결식"]].forEach(([h, d], i) => {
    const y = 2.2 + i * 1.12;
    rect(s, c1, y, 3.4, 0.95, PAPER);
    T(s, h, { x: c1 + 0.2, y: y + 0.12, w: 3.0, h: 0.32, fontSize: 14, bold: true, color: INK });
    T(s, d, { x: c1 + 0.2, y: y + 0.47, w: 3.0, h: 0.4, fontSize: 11.5, color: SUB });
  });
  arrow(s, c1 + 3.5, 3.85, 0.45);
  // 2단계: 8개 영역 → 제외
  T(s, "검토한 8개 영역", { x: c2, y: 1.8, w: 3.4, h: 0.3, fontSize: 12, bold: true, color: SUB });
  const out = [["신체활동", "별도 구분(지표 4개)"], ["수면", "PHQ-9 수면 문항과 중복"], ["좌식행동", "2025 조사에 문항 없음"]];
  out.forEach(([h, d], i) => {
    const y = 2.2 + i * 0.75;
    rect(s, c2, y, 3.4, 0.62, "FFFFFF", { line: LINE });
    T(s, h, { x: c2 + 0.2, y, w: 1.2, h: 0.62, fontSize: 13, bold: true, color: SUB, valign: "middle" });
    T(s, d, { x: c2 + 1.4, y, w: 1.95, h: 0.62, fontSize: 11.5, color: SUB, valign: "middle" });
  });
  T(s, "제외 또는 별도", { x: c2, y: 4.5, w: 3.4, h: 0.3, fontSize: 11.5, color: SUB });
  HD(s, "남은 5개 영역", { x: c2, y: 4.95, w: 3.4, h: 0.4, fontSize: 18, color: ACC });
  T(s, "흡연·음주·식생활·사회적 관계·구강위생", { x: c2, y: 5.4, w: 3.4, h: 0.4, fontSize: 12.5, color: INK });
  arrow(s, c2 + 3.5, 3.85, 0.45);
  // 3단계: 5개 지표
  T(s, "조사 문항으로 만든 지표", { x: c3, y: 1.8, w: W - M - c3, h: 0.3, fontSize: 12, bold: true, color: SUB });
  LIVES.forEach((k, i) => {
    const y = 2.2 + i * 0.84;
    hline(s, c3, y, W - M - c3, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    iconDot(s, k, c3, y + 0.14, 0.56, ACC);
    T(s, LIFE[k], { x: c3 + 0.75, y, w: W - M - c3 - 0.75, h: 0.84, fontSize: 14.5, bold: true, color: INK, valign: "middle" });
  });
  hline(s, c3, 2.2 + 5 * 0.84, W - M - c3);
  T(s, "사회적 연결은 Zhao 등의 사회적 고립 지표를 참고, 구강위생은 국내 건강증진 정책의 일상적 건강관리 행동", { x: M, y: 6.45, w: CW, h: 0.3, fontSize: 11, color: SUB });
}
{
  const s = slide("02", "조합으로 보고, 소득 수준을 함께 본다",
    "두 요인의 결합 관련성을 보려면 따로 충족한 경우와 함께 충족한 경우를 구분해야 합니다(VanderWeele & Knol). 그래서 두 요인 조합을 썼고, 신체활동과의 조합을 일반 생활요인끼리의 조합과 비교했습니다. 소득에 관해서는 두 이론이 있습니다. 근본 원인 이론은 건강 격차를 자원의 차이로 설명하고, 자원 대체 관점은 자원이 부족한 집단에서 다른 자원의 이점이 더 크다고 봅니다. 그래서 소득 수준을 조절변수로 두고, 생활요인을 많이 충족하면 불리한 집단의 유병률이 유리한 집단보다 낮아지는 지점, 경제적 역전점을 정의했습니다.");
  const w = (CW - 0.8) / 3;
  const cols = [
    ["puzzle", "신체활동 및 생활요인의 조합", ["개별 충족과 동시 충족을 구분해야 결합 관련성을 볼 수 있다(VanderWeele & Knol, 2014)", "신체활동 + 일반 20개를 일반 + 일반 10개와 비교"], "두 요인 조합 30개", false],
    ["balance", "근본 원인 이론", ["사회경제적 건강 격차는 활용할 수 있는 자원의 차이(Link & Phelan, 1995)", "소득은 시간·비용·서비스 접근과 관련"], "격차가 남는지 확인", false],
    ["scale", "자원 대체 관점", ["특정 자원이 부족한 집단에서 다른 자원의 건강상 이점이 더 크다(Ross & Mirowsky, 2006)", "경제적 자원이 제한된 집단에서 조합의 관련성이 더 클 가능성"], "소득 조절효과·경제적 역전점", true],
  ];
  cols.forEach(([ic, h, items, foot, hot], i) => {
    const x = M + i * (w + 0.4);
    hline(s, x, 1.8, w, INK, 1);
    iconDot(s, ic, x, 2.0, 0.62, hot ? ACC : INK);
    HD(s, h, { x: x + 0.8, y: 2.0, w: w - 0.8, h: 0.62, fontSize: 17, valign: "middle" });
    T(s, items.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < items.length - 1, paraSpaceAfter: 8 } })),
      { x, y: 2.85, w, h: 2.1, fontSize: 13.5, color: BODY });
    T(s, `→ ${foot}`, { x, y: 5.0, w, h: 0.35, fontSize: 14, bold: true, color: ACC });
  });
  take(s, "같은 조합이라도 소득 수준에 따라 우울 증상과의 관련성이 다를 수 있다", 5.75);
}

// ================================================================ 03 연구 가설 및 모형
section("Ⅲ 연구 가설 및 모형", "03");
{
  const s = slide("03", null, "다음은 연구 가설과 연구 모형입니다. 핵심은 신체활동을 몇 개 하느냐가 아니라 무엇과 함께 하느냐입니다.", { dark: true });
  photo(s, "model_notes", PX, 0, W - PX, H, "유리벽에 붙임쪽지를 짝지어 붙이며 회의하는 사람들");
  rect(s, PX, 0, 0.09, H, ACC);
  T(s, "03", { x: M, y: 1.15, w: 5, h: 1.6, fontFace: NUM, fontSize: 110, color: ACC, valign: "bottom" });
  HD(s, "연구 가설 및 모형", { x: M, y: 3.2, w: 6.8, h: 0.7, fontSize: 32, color: "FFFFFF" });
  T(s, [{ text: "신체활동을 '몇 개' 하는가가 아니라", options: { breakLine: true } }, { text: "'무엇과 함께' 하는가", options: { bold: true, color: "FFFFFF" } }],
    { x: M, y: 4.1, w: 6.8, h: 0.9, fontSize: 17, color: LINE, lineSpacingMultiple: 1.35 });
  [["01", "연구 가설 H1~H4"], ["02", "연구 모형"], ["03", "왜 두 요인의 '조합'인가"]].forEach(([n, t], i) => {
    const y = 5.25 + i * 0.5;
    hline(s, M, y, 6.6, "3A3A3A");
    T(s, n, { x: M, y, w: 0.7, h: 0.5, fontFace: NUM, fontSize: 12, color: ACC, valign: "middle" });
    T(s, t, { x: M + 0.75, y, w: 5.8, h: 0.5, fontSize: 14, bold: true, color: "FFFFFF", valign: "middle" });
  });
}
{
  const s = slide("03", "연구 가설",
    "가설은 네 묶음입니다. H2와 H3가 중심입니다. H2a는 함께 충족한 집단의 유병률이 낮은지, H2b는 다른 생활요인과 결합할 때보다 신체활동과 결합할 때 개별 관련성의 합 이상의 차이가 큰 요인이 있는지를 묻습니다. H3a는 그 차이가 소득 하위층에서 더 큰지, H3b는 경제적 역전점이 있는지입니다. H1과 H4는 머신러닝 보조 분석입니다.");
  const Hs = [
    ["H1", "인구·경제·신체건강·건강행태·사회관계·생활환경·의료접근 영역은 각각 성인의 우울 증상과 관련될 것이다", false],
    ["H2a", "신체활동 요인과 일반 생활요인을 함께 충족한 집단은 둘 다 충족하지 않은 집단보다 우울 증상 유병률이 낮을 것이다", true],
    ["H2b", "다른 일반 생활요인과 결합할 때보다 신체활동과 결합할 때 개별 관련성의 합 이상의 유병률 차이가 큰 요인이 있을 것이다", true],
    ["H3a", "조합 충족에 따른 우울 증상 유병률 차이는 소득 상위층보다 하위층에서 클 것이다", true],
    ["H3b", "불리한 집단도 생활요인을 충분히 충족하면 충족 수준이 낮은 유리한 집단보다 유병률이 낮아지는 지점이 있을 것이다", true],
    ["H4a", "생활·건강 정보 예측모형은 PHQ-9 이외의 우울 지표에서도 무작위보다 높은 성능과 공통 기여 변수를 보일 것이다", false],
    ["H4b", "신체활동 및 생활요인 조합 정보를 강조하면 우울 증상 예측 성능이 향상될 것이다", false],
  ];
  Hs.forEach(([k, t, core], i) => {
    const y = 1.8 + i * 0.72;
    hline(s, M, y, CW, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    T(s, k, { x: M, y, w: 1.1, h: 0.72, fontFace: NUM, fontSize: 15, color: core ? ACC : MID, valign: "middle" });
    T(s, t, { x: M + 1.25, y, w: CW - 1.25, h: 0.72, fontSize: 14.5, bold: core, color: core ? INK : BODY, valign: "middle" });
  });
  hline(s, M, 1.8 + 7 * 0.72, CW);
}
{
  const s = slide("03", "연구 모형",
    "연구 모형입니다. 신체활동 지표 4개와 일반 생활요인 5개를 두 개씩 짝지어 30개 조합을 만들고, 조합과 우울 증상의 관련성을 봅니다(H2). 소득 하위 20%와 상위 20%에서 이 관련성의 크기가 다른지가 조절효과(H3)입니다. 인구사회·경제·신체건강 변수는 통제했습니다. 화살표는 관련성을 뜻하며 인과효과가 아닙니다. 영역별 예측(H1), 누적·역전점(H3b), 예측모형(H4)은 보조 분석이라 그림에서 뺐습니다.");
  img(s, FIG("fig_model_simple.png"), M, 1.75, 8.1, 4.9);
  const pts = [
    ["독립변수", "신체활동 4개 × 일반 생활요인 5개 → 두 요인 조합 30개", ACC],
    ["종속변수", `우울 증상: PHQ-9 5점 이상(${pct(y5.weighted_pct)})`, INK],
    ["조절변수", "소득 수준: 하위 20% vs 상위 20% (H3)", ACC],
    ["통제변수", "인구사회·경제·신체건강 18개", SUB],
  ];
  let y = 1.8;
  const x = 9.15, w = W - M - x;
  pts.forEach(([hd, d, c], i) => {
    hline(s, x, y, w, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    HD(s, hd, { x, y: y + 0.12, w, h: 0.36, fontSize: 16, color: c });
    T(s, d, { x, y: y + 0.52, w, h: 0.62, fontSize: 13.5, color: BODY });
    y += 1.26;
  });
}
{
  const s = slide("03", "왜 두 요인의 '조합'인가",
    "충족 개수로는 구성의 차이를 볼 수 없습니다. 두 요인을 짝지으면 네 집단이 생겨, 하나만 충족했을 때와 함께 충족했을 때를 나눠 비교할 수 있습니다. 둘 다 충족과 둘 다 미충족의 차이가 결합 유병률 차이, 각자의 몫을 더한 것보다 더 큰 차이가 가법 상호작용입니다. 조합마다 지표 수를 두 개로 맞춰 비교했고, 세 개 이상은 집단이 여덟 개로 잘게 나뉘고 조합도 84개로 늘어납니다. 신체활동 지표끼리의 6개 조합은 정의가 겹쳐 뺐습니다. 예를 들어 복합 신체활동 충족은 근력운동을 반드시 포함합니다.");
  rect(s, M, 1.8, 3.9, 2.0, PAPER);
  T(s, "충족 개수 분석", { x: M + 0.3, y: 1.95, w: 3.3, h: 0.3, fontSize: 13, bold: true, color: SUB });
  HD(s, "건강 생활요인을\n몇 개 충족하나?", { x: M + 0.3, y: 2.3, w: 3.3, h: 0.95, fontSize: 20, color: SUB });
  T(s, "같은 2개라도 구성은 다르다", { x: M + 0.3, y: 3.3, w: 3.3, h: 0.3, fontSize: 13, color: SUB });
  rect(s, M, 3.95, 3.9, 2.0, ACC_T);
  T(s, "본 연구", { x: M + 0.3, y: 4.1, w: 3.3, h: 0.3, fontSize: 13, bold: true, color: ACC });
  HD(s, "신체활동을 무엇과\n함께 충족하나?", { x: M + 0.3, y: 4.45, w: 3.3, h: 0.95, fontSize: 20, color: ACC });
  T(s, "두 지표의 1:1 조합 비교", { x: M + 0.3, y: 5.45, w: 3.3, h: 0.3, fontSize: 13, color: INK });
  const gx = 5.0, gy = 1.8, cw = 1.75, ch = 1.15;
  HD(s, "조합 하나 = 네 집단", { x: gx, y: gy, w: 3.7, h: 0.35, fontSize: 15 });
  [["00", "둘 다 미충족", PAPER, INK], ["10", "A(신체활동)만", PAPER, INK], ["01", "B(생활요인)만", PAPER, INK], ["11", "둘 다 충족", ACC, "FFFFFF"]].forEach(([c, l, fill, col], i) => {
    const x = gx + (i % 2) * (cw + 0.15), y = gy + 0.5 + Math.floor(i / 2) * (ch + 0.15);
    rect(s, x, y, cw, ch, fill);
    T(s, c, { x, y: y + 0.12, w: cw, h: 0.5, fontFace: NUM, fontSize: 22, color: col, align: "center", valign: "middle" });
    T(s, l, { x, y: y + 0.68, w: cw, h: 0.32, fontSize: 12, bold: true, color: col, align: "center" });
  });
  T(s, [{ text: "유병률 차이", options: { bold: true, color: ACC } }, { text: " = p11 − p00", options: { breakLine: true } },
    { text: "가법 상호작용", options: { bold: true, color: INK } }, { text: " = p11 − p10 − p01 + p00" }],
  { x: gx, y: 5.15, w: 3.9, h: 0.75, fontSize: 13.5, paraSpaceAfter: 4 });
  const rx = 9.15, rw = W - M - rx;
  hline(s, rx, 1.8, rw, INK, 1);
  HD(s, "왜 2개씩?", { x: rx, y: 1.95, w: rw, h: 0.35, fontSize: 15 });
  T(s, [
    { text: "따로와 함께를 네 집단으로 구분", options: { bullet: true, breakLine: true } },
    { text: "지표 수를 맞춰 조합끼리 비교", options: { bullet: true, breakLine: true } },
    { text: "3개씩이면 8집단·84개 조합", options: { bullet: true } },
  ], { x: rx, y: 2.4, w: rw, h: 1.5, fontSize: 13.5, paraSpaceAfter: 6 });
  hline(s, rx, 3.95, rw);
  HD(s, "왜 30개?", { x: rx, y: 4.1, w: rw, h: 0.35, fontSize: 15 });
  T(s, [
    { text: "신체활동 × 일반 4 × 5 = 20개", options: { bullet: true, breakLine: true } },
    { text: "일반 × 일반 10개(비교 기준)", options: { bullet: true, breakLine: true } },
    { text: "신체활동끼리 6개 제외(정의 중복)", options: { bullet: true } },
  ], { x: rx, y: 4.55, w: rw, h: 1.4, fontSize: 13.5, paraSpaceAfter: 6 });
  take(s, "'몇 개'가 아니라 '무엇과 함께'를 묻는 것이 이 연구의 차별점");
}

// ================================================================ 04 연구방법
section("Ⅳ 연구방법", "04");
{
  const s = slide("04", "연구자료 및 연구대상",
    `2025년 지역사회건강조사 원시자료를 이용한 횡단면 연구입니다. 만 19세 이상 중 PHQ-9 총점을 산출할 수 있는 ${n0(y5.n)}명을 분석했습니다. 층, 집락, 개인 가중치를 반영했고 STROBE 지침을 따랐습니다. 같은 가구는 같은 세트에 배정해 탐색 세트와 확인 세트로 나누었고, 탐색 세트에서 고른 조합과 소득 차이를 확인 세트에서 검정했습니다. 주 종속변수는 PHQ-9 5점 이상이고, 10점 이상과 최근 1년 우울감 경험도 함께 분석했습니다.`);
  iconDot(s, "database", M, 1.95, 0.7, INK);
  BIG(s, n0(y5.n), { x: M + 0.95, y: 1.8, w: 4.8, h: 0.9, fontSize: 40 });
  T(s, "분석 대상 성인(명) · 2025 지역사회건강조사", { x: M, y: 2.85, w: 5.6, h: 0.3, fontSize: 13, bold: true, color: INK });
  const bx = M, by = 3.75, bw = 5.6, tot = NEXP + NCONF;
  rect(s, bx, by, bw * NEXP / tot, 0.55, INK);
  rect(s, bx + bw * NEXP / tot, by, bw * NCONF / tot, 0.55, ACC);
  T(s, `탐색 세트 ${n0(NEXP)}명`, { x: bx, y: by + 0.68, w: 3.4, h: 0.3, fontSize: 13, bold: true, color: INK });
  T(s, `확인 세트 ${n0(NCONF)}명`, { x: bx + 3.4, y: by + 0.68, w: 2.2, h: 0.3, fontSize: 13, bold: true, color: ACC, align: "right" });
  T(s, "같은 가구는 같은 세트에 배정. 탐색 세트에서 고른 조합과 소득 차이를 확인 세트에서 검정", { x: bx, y: by + 1.15, w: bw, h: 0.6, fontSize: 13, color: SUB });
  const ox = 6.95, ow = W - M - ox;
  HD(s, "종속변수", { x: ox, y: 1.85, w: ow, h: 0.4, fontSize: 17 });
  [["주 결과", "PHQ-9 5점 이상", pct(y5.weighted_pct), ACC], ["보조", "PHQ-9 10점 이상", pct(y10.weighted_pct), INK], ["보조", "최근 1년 우울감 경험", pct(ym.weighted_pct), INK]].forEach(([r, t, v, c], i) => {
    const y = 2.4 + i * 1.0;
    hline(s, ox, y, ow, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    tag(s, r, ox, y + 0.34, 1.2, i === 0 ? ACC : PAPER, i === 0 ? "FFFFFF" : SUB);
    T(s, t, { x: ox + 1.45, y, w: 2.8, h: 1.0, fontSize: 15, bold: i === 0, color: INK, valign: "middle" });
    BIG(s, v, { x: ox + 3.9, y, w: ow - 3.9, h: 1.0, fontSize: 22, color: c, align: "right", valign: "middle" });
  });
  hline(s, ox, 5.4, ow);
  T(s, "층·집락(조사지점)·개인 가중치를 반영한 조사설계 분석(Lumley, 2004), 보고는 STROBE 지침", { x: ox, y: 5.6, w: ow, h: 0.6, fontSize: 13, color: SUB });
}
{
  const s = slide("04", "독립변수: 신체활동 4개와 일반 생활요인 5개",
    "독립변수는 충족하면 1, 아니면 0인 9개 지표입니다. 걷기와 중강도 이상 유산소는 지침서의 공식 지표, 근력운동은 주 2일 이상입니다. 복합 신체활동 충족은 별도 문항이 아니라 걷기 또는 유산소, 그리고 근력운동을 결합한 연구용 지표입니다. 일반 생활요인은 담배제품 미사용, 고위험음주 아님, 아침식사 주 5회 이상, 사회적 연결, 저녁 후 칫솔질입니다. 아침식사는 식생활의 대리 지표이고, 사회적 연결은 가구 형태도 반영하므로 모두 개인의 선택으로 해석하기는 어렵습니다.");
  const RULE_S = { ...RULE, aerobic: "고강도 주3일×20분 또는 중강도 주5일×30분", social: "1인 가구·연락 부족·경조사 비참여 중 0~1개", pa_guide: "(걷기 또는 유산소) 그리고 근력운동 · 연구용" };
  const hd = (t, al = "left") => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: INK }, align: al } });
  const rows = [[hd(""), hd("지표"), hd("충족 기준"), hd("전체 충족률", "center")]];
  const grp = (t) => [{ text: t, options: { colspan: 4, bold: true, color: ACC, fill: { color: "FFFFFF" }, fontSize: 11 } }];
  const icons = [];
  rows.push(grp("신체활동 4개"));
  SPORTS.forEach((k) => { icons.push([k, rows.length]); rows.push(null); });
  rows.push(grp("일반 생활요인 5개"));
  LIVES.forEach((k) => { icons.push([k, rows.length]); rows.push(null); });
  icons.forEach(([k, r]) => {
    const fill = { color: SPORTS.includes(k) ? PAPER : "FFFFFF" };
    rows[r] = [{ text: "", options: { fill } }, { text: { ...SPORT, ...LIFE }[k], options: { fill, bold: true } },
      { text: RULE_S[k], options: { fill, color: SUB, fontSize: 11 } }, { text: f(PV(k)["전체"], 1), options: { fill, align: "center" } }];
  });
  const ty = 1.75, rh = 0.4;
  s.addTable(rows, { x: M, y: ty, w: 9.05, colW: [0.5, 2.6, 4.65, 1.3], fontFace: SANS, fontSize: 12, color: INK,
    border: { type: "solid", pt: 0.5, color: LINE }, rowH: rh, valign: "middle", margin: [0.02, 0.08, 0.02, 0.08] });
  icons.forEach(([k, r]) => icon(s, k, M + 0.12, ty + r * rh + 0.07, 0.26, "ink"));
  T(s, "충족률(%, 가중). 아침식사는 식생활의 대리 지표, 사회적 연결은 사회적 고립 지표를 조사 문항으로 대응한 지표", { x: M, y: ty + rows.length * rh + 0.1, w: 9.05, h: 0.3, fontSize: 10.5, color: SUB });
  const rx = 10.0, rw = W - M - rx;
  rect(s, rx, 1.75, rw, 2.3, ACC_T);
  HD(s, "해석할 때 주의", { x: rx + 0.22, y: 1.9, w: rw - 0.44, h: 0.35, fontSize: 15, color: ACC });
  T(s, "조사 문항에 업무 중 활동이 포함되어 여가 운동만 분리할 수 없음. 근력운동은 빈도만 측정", { x: rx + 0.22, y: 2.3, w: rw - 0.44, h: 1.6, fontSize: 12.5, color: INK });
  rect(s, rx, 4.2, rw, 2.4, PAPER);
  HD(s, "측정 못 한 영역", { x: rx + 0.22, y: 4.35, w: rw - 0.44, h: 0.35, fontSize: 15, color: SUB });
  T(s, "좌식행동, 체육시설·동호회 이용(2025 조사에 문항 없음). 수면은 PHQ-9와 겹쳐 주 분석에서 제외, 민감도 분석에만 추가", { x: rx + 0.22, y: 4.75, w: rw - 0.44, h: 1.75, fontSize: 12.5, color: INK });
}
{
  const s = slide("04", "조절변수와 통제변수",
    "조절변수는 소득 수준입니다. 가구원 수를 고려한 균등화 소득의 가중 5분위를 구해 하위 20%와 상위 20%에서 같은 조합의 유병률 차이를 각각 추정하고, 두 값의 차이를 검정했습니다. 누적 충족 분석에서는 기초생활수급과 가구 식품 불안정을 보조 지표로 썼습니다. 통제변수는 인구, 경제, 신체건강 영역의 18개 변수입니다. 소득 집단별 분석에서는 집단 안에서 값이 같은 소득 분위를 빼고, 누적 충족과 역전점 분석에서는 인구와 신체건강만 조정했습니다.");
  rect(s, M, 1.8, 5.3, 4.75, ACC_T);
  iconDot(s, "scale", M + 0.3, 2.05, 0.62, ACC);
  HD(s, "조절변수: 소득 수준", { x: M + 1.1, y: 2.05, w: 4.0, h: 0.62, fontSize: 18, color: ACC, valign: "middle" });
  T(s, [
    { text: "균등화 소득 = 가구 연소득 ÷ √가구원 수", options: { bullet: true, breakLine: true } },
    { text: "가중 5분위: 하위 20% vs 상위 20%", options: { bullet: true, breakLine: true } },
    { text: "같은 조합의 유병률 차이를 집단별로 추정하고, 하위 − 상위 차이를 검정", options: { bullet: true, breakLine: true } },
    { text: "누적 충족 분석의 보조 지표: 기초생활수급, 가구 식품 불안정", options: { bullet: true } },
  ], { x: M + 0.3, y: 2.95, w: 4.7, h: 3.4, fontSize: 14, color: INK, paraSpaceAfter: 10 });
  const rx = 6.4, rw = W - M - rx;
  HD(s, "통제변수 18개", { x: rx, y: 1.8, w: rw, h: 0.4, fontSize: 18 });
  [["인구 5", "연령 · 성별 · 교육 · 혼인 · 세대유형"], ["경제 4", "소득 · 수급 · 식품안정성 · 직업"], ["신체건강 9", "BMI · 인지 체형 · 고혈압 · 당뇨 · 골다공증 · 구강건강 · 저작불편 · 낙상 · 사고"]].forEach(([h, d], i) => {
    const y = 2.35 + i * 0.8;
    hline(s, rx, y, rw, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    T(s, h, { x: rx, y, w: 1.5, h: 0.8, fontSize: 14, bold: true, color: INK, valign: "middle" });
    T(s, d, { x: rx + 1.55, y, w: rw - 1.55, h: 0.8, fontSize: 13, color: SUB, valign: "middle" });
  });
  hline(s, rx, 2.35 + 3 * 0.8, rw);
  HD(s, "분석별 조정", { x: rx, y: 4.95, w: rw, h: 0.35, fontSize: 15 });
  [["조합 분석(전체)", "인구 + 경제 + 신체건강"], ["소득 집단별 분석", "위와 같음, 소득 분위 항 제외"], ["누적 충족·역전점", "인구 + 신체건강(경제 영역 제외)"]].forEach(([h, d], i) => {
    const y = 5.35 + i * 0.4;
    T(s, h, { x: rx, y, w: 2.4, h: 0.38, fontSize: 12.5, bold: true, color: INK, valign: "middle" });
    T(s, d, { x: rx + 2.45, y, w: rw - 2.45, h: 0.38, fontSize: 12.5, color: SUB, valign: "middle" });
  });
}
{
  const s = slide("04", "분석방법",
    `조합마다 우울 증상을 A, B, A×B, 통제변수로 설명하는 조사설계 로지스틱 회귀를 적합했습니다. 공변량 분포를 유지한 채 네 집단의 조정 유병률을 구했고, 이것은 단순 유병률이 아니라 공변량을 표준화한 모형 추정치입니다. 탐색 세트에서는 ${n0(D.c1_n_specs)}개 대비를 모두 기록하고, 미리 정한 규칙을 통과한 후보 5개와 탐색 중 관찰한 패턴을 확인 세트에서 한 번 검정한 뒤, 가설군별로 Holm 보정했습니다. 30개 조합의 순위는 전체 표본의 탐색적 비교입니다. 누적 충족과 경제적 역전점, CatBoost와 SHAP을 쓴 머신러닝은 보조 분석입니다.`);
  const steps = [
    ["calc", "01", "조합별 조정 유병률", "조사설계 로지스틱 회귀\n우울 ~ A + B + A×B + 통제변수\n→ p00 · p10 · p01 · p11"],
    ["search", "02", "탐색 세트", `${n0(D.c1_n_specs)}개 대비 모두 기록\n사전 규칙 통과 후보 5개 + 관찰 패턴`],
    ["check", "03", "확인 세트", "후보와 패턴만 한 번 검정\n가설군별 Holm 보정"],
  ];
  const w = 3.65, gap = (CW - 3 * w) / 2;
  steps.forEach(([ic, n, h, d], i) => {
    const x = M + i * (w + gap), last = i === 2;
    rect(s, x, 1.8, w, 2.3, last ? ACC_T : PAPER);
    iconDot(s, ic, x + 0.25, 2.0, 0.6, last ? ACC : INK);
    T(s, n, { x: x + w - 1.0, y: 2.0, w: 0.75, h: 0.6, fontFace: NUM, fontSize: 18, color: last ? ACC : MID, align: "right", valign: "middle" });
    HD(s, h, { x: x + 0.25, y: 2.75, w: w - 0.5, h: 0.4, fontSize: 17, color: last ? ACC : INK });
    T(s, d, { x: x + 0.25, y: 3.2, w: w - 0.5, h: 0.85, fontSize: 12.5, color: BODY });
    if (i < 2) arrow(s, x + w + 0.08, 2.95, gap - 0.16);
  });
  const sub = [
    ["H3a 소득 수준", "하위·상위 20%에서 따로 적합해 유병률 차이의 차이를 비교"],
    ["H3b 누적 충족·역전점", "생활요인 개수(0~2·3·4·5·6개) × 경제 불리 지표 3개의 조정 유병률"],
    ["H1·H4 머신러닝(보조)", "CatBoost, 53개 변수(PHQ·증상근접 변수 제외), 시험셋 AP, SHAP"],
  ];
  sub.forEach(([h, d], i) => {
    const y = 4.5 + i * 0.68;
    hline(s, M, y, CW, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    HD(s, h, { x: M, y, w: 3.4, h: 0.68, fontSize: 15, valign: "middle" });
    T(s, d, { x: M + 3.5, y, w: CW - 3.5, h: 0.68, fontSize: 14, color: SUB, valign: "middle" });
  });
  hline(s, M, 4.5 + 3 * 0.68, CW);
}

// ================================================================ 05 연구 결과
section("Ⅴ 연구 결과", "05");
{
  const s = slide("05", null, "이제 결과를 논문 순서대로 말씀드리겠습니다. 대상자 특성, 조합, 소득 수준에 따른 차이, 누적 충족과 역전점, 머신러닝 보조 분석 순입니다.", { dark: true });
  T(s, "05", { x: M, y: 1.15, w: 5, h: 1.6, fontFace: NUM, fontSize: 110, color: ACC, valign: "bottom" });
  HD(s, "연구 결과", { x: M, y: 3.2, w: 5.5, h: 0.7, fontSize: 32, color: "FFFFFF" });
  T(s, "조합 → 소득 수준 → 누적 충족 → 머신러닝", { x: M, y: 4.1, w: 5.5, h: 0.4, fontSize: 14, color: LINE });
  const items = [["01", "연구대상자의 일반적 특성", "충족률과 소득 집단 차이"], ["02", "조합과 우울 증상(H2)", "함께 충족한 집단의 유병률"],
    ["03", "소득 수준에 따른 차이(H3a)", "하위 20% vs 상위 20%"], ["04", "누적 충족과 역전점(H3b)", "생활요인 개수와 경제 집단"], ["05", "머신러닝 보조 분석(H1·H4)", "영역별 기여, 교차 예측"]];
  const x = 6.6, w = W - M - x, rh = 1.05;
  items.forEach(([n, t, d], i) => {
    const y = 1.05 + i * rh;
    hline(s, x, y, w, "3A3A3A");
    T(s, n, { x, y: y + 0.22, w: 1.0, h: 0.4, fontFace: NUM, fontSize: 16, color: ACC });
    T(s, t, { x: x + 1.0, y: y + 0.18, w: w - 1.0, h: 0.4, fontSize: 16, bold: true, color: "FFFFFF" });
    T(s, d, { x: x + 1.0, y: y + 0.6, w: w - 1.0, h: 0.3, fontSize: 12, color: MID });
  });
  hline(s, x, 1.05 + 5 * rh, w, "3A3A3A");
}
{
  const s = slide("05", "소득 하위층은 걷기·사회적 연결 충족률이 낮다",
    "대상자의 일반적 특성입니다. 신체활동 지표 중에서는 걷기 실천율이 53.3%로 가장 높았습니다. 소득 하위 20%와 상위 20%를 비교하면 걷기와 사회적 연결, 그리고 다른 신체활동 지표의 충족률이 하위층에서 낮았습니다. 반대로 아침식사 주 5회 이상은 하위층이 74.5%로 더 높았습니다. 이것은 가중 분포이고, 뒤의 결과는 공변량을 조정한 유병률 비교입니다.", { sub: "일반적 특성" });
  const keys = [...SPORTS, ...LIVES];
  const lab = (k) => ({ ...SPORT, ...LIFE }[k]).replace("중강도 이상 ", "").replace(" 주 2일 이상", "").replace(" 주 5회 이상", "").replace("저녁 후·잠자기 전 ", "").replace("담배제품 ", "담배 ");
  s.addChart(pres.charts.BAR, [
    { name: "소득 하위 20%", labels: keys.map(lab), values: keys.map((k) => PV(k)["소득 하위 20%"]) },
    { name: "소득 상위 20%", labels: keys.map(lab), values: keys.map((k) => PV(k)["소득 상위 20%"]) },
  ], {
    x: M, y: 1.7, w: 8.6, h: 4.9, barDir: "col", barGrouping: "clustered", barGapWidthPct: 60,
    chartColors: [ACC, BLUE], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0", dataLabelFontSize: 9, dataLabelFontFace: "+mn-lt", dataLabelColor: INK,
    catAxisLabelFontSize: 10, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: INK, valAxisHidden: true, valAxisMaxVal: 100,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: true, legendPos: "t", legendFontSize: 11, legendFontFace: "+mn-lt",
    showTitle: true, title: "지표별 가중 충족률(%)", titleFontSize: 13, titleFontFace: "+mn-lt", titleColor: INK,
  });
  const rx = 9.75, rw = W - M - rx;
  [["걷기 실천", "walk", PV("walk")], ["사회적 연결", "social", PV("social")], ["아침식사 주 5회+", "breakfast", PV("breakfast")]].forEach(([h, k, p], i) => {
    const y = 1.8 + i * 1.6;
    hline(s, rx, y, rw, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    iconDot(s, k, rx, y + 0.18, 0.5, i === 2 ? INK : ACC);
    T(s, h, { x: rx + 0.65, y: y + 0.18, w: rw - 0.65, h: 0.5, fontSize: 14, bold: true, color: INK, valign: "middle" });
    T(s, [{ text: f(p["소득 하위 20%"], 1), options: { color: ACC } }, { text: "  vs  ", options: { color: SUB, fontFace: SANS } }, { text: f(p["소득 상위 20%"], 1), options: { color: BLUE } }],
      { x: rx, y: y + 0.78, w: rw, h: 0.55, fontFace: NUM, fontSize: 20, valign: "middle" });
  });
  T(s, "하위 vs 상위(%)", { x: rx, y: 6.55, w: rw, h: 0.25, fontSize: 10.5, color: SUB });
}
{
  const s = slide("05", "신체활동과 생활요인을 함께 충족하면 유병률이 낮다",
    `확인 세트에서 신체활동과 일반 생활요인 20개 조합 모두, 둘 다 충족한 집단의 조정 유병률이 둘 다 미충족보다 낮았고, 개별 신뢰구간이 모두 0 아래였으며 Holm 보정 후에도 모두 유의했습니다. 걷기와 사회적 연결을 함께 충족한 집단은 ${pct(ws.p11)}로, 둘 다 아닌 집단 ${pct(ws.p00)}보다 ${abs(ws.joint)}%p 낮았습니다. 우울감 경험과 PHQ-9 10점 기준에서도 방향이 같았습니다. 다만 이 비교에서는 두 조건이 동시에 달라지므로, 걷는 사람에게 교류를 더했을 때의 변화량으로 읽을 수는 없습니다.`, { sub: "H2a" });
  img(s, FIG("fig_v4_01_joint_heatmap.png"), M, 1.75, 7.6, 4.45);
  const bx = 8.75, bw = W - M - bx;
  iconDot(s, "walk", bx, 1.8, 0.5, INK);
  iconDot(s, "social", bx + 0.58, 1.8, 0.5, ACC);
  HD(s, "걷기 + 사회적 연결", { x: bx + 1.25, y: 1.8, w: bw - 1.25, h: 0.5, fontSize: 16, valign: "middle" });
  const base = 4.55, sc = 2.0 / 25;
  [[ws.p00, "둘 다 미충족", MID, SUB], [ws.p11, "둘 다 충족", ACC, ACC]].forEach(([v, l, c, tc], i) => {
    const x = bx + 0.35 + i * 1.85, h = v * sc;
    rect(s, x, base - h, 1.15, h, c);
    T(s, pct(v), { x: x - 0.25, y: base - h - 0.45, w: 1.65, h: 0.4, fontFace: NUM, fontSize: 15, color: tc, align: "center", valign: "bottom" });
    T(s, l, { x: x - 0.3, y: base + 0.08, w: 1.75, h: 0.3, fontSize: 12, bold: true, color: SUB, align: "center" });
  });
  hline(s, bx, base, bw, INK, 1);
  BIG(s, `${neg(ws.joint)}%p`, { x: bx, y: 4.95, w: bw, h: 0.6, fontSize: 26, align: "center" });
  verdict(s, `H2a 지지 · ${h2aNSig}/20 조합 유의`, bx + 0.3, 5.7, bw - 0.6);
  take(s, `20개 조합 모두 Holm 보정 후 유의(최대 p = ${f(h2aMaxP, 4)}). 동시 충족 ≠ 시너지의 근거`);
}
{
  const s = slide("05", "그러나 신체활동이 '가장 강한 짝'은 아니었다",
    `30개 조합을 유병률 차이로 줄 세우면 1위부터 ${nGenBefore}위까지는 모두 일반 생활요인끼리의 조합이었고, 신체활동이 포함된 조합은 최고 ${bestSportPair.rank_all}위였습니다. 일반 생활요인 하나를 기준으로 보아도 신체활동 짝은 4~5위였고, 1위 짝보다 3.1~5.0%p 작았습니다. 이 순위는 전체 표본의 탐색적 정렬입니다. 신체활동과 결합할 때만 커지는 가법 상호작용(H2b)은 확인 세트의 후보 5개 모두에서 신뢰구간이 0을 포함해 지지되지 않았습니다.`, { sub: "H2" });
  const top = RP.slice(0, 12);
  s.addChart(pres.charts.BAR, [{ name: "유병률 차이(%p)", labels: top.map((r) => `${r.rank_all}. ${L(r.a_label)} + ${r.b_label}`), values: top.map((r) => Math.abs(r.joint)) }], {
    x: M, y: 1.7, w: 7.9, h: 4.65, barDir: "bar", catAxisOrientation: "maxMin",
    chartColors: top.map((r) => (isPA(r) ? ACC : MID)), showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.0",
    dataLabelFontSize: 11, dataLabelFontFace: "+mn-lt", dataLabelColor: INK, catAxisLabelFontSize: 11, catAxisLabelFontFace: "+mn-lt", catAxisLabelColor: INK,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 45,
    showTitle: true, title: "유병률 차이 상위 12개 조합(%p, 전체 표본, 크기 기준)", titleFontSize: 13, titleFontFace: "+mn-lt", titleColor: INK,
  });
  T(s, "주황 = 신체활동 포함 조합, 회색 = 일반 생활요인끼리의 조합. 순위는 탐색적", { x: M, y: 6.4, w: 7.9, h: 0.3, fontSize: 10.5, color: SUB });
  const rx = 9.1, rw = W - M - rx;
  hline(s, rx, 1.8, rw, INK, 1);
  stat(s, `${bestSportPair.rank_all}위`, "신체활동 포함 조합의 최고 순위", rx, 1.95, rw, ACC, 44, `${L(bestSportPair.a_label)} + ${bestSportPair.b_label}`);
  hline(s, rx, 3.75, rw);
  T(s, [{ text: "생활요인별 짝 순위에서도 ", options: {} }, { text: "4~5위", options: { bold: true, color: ACC } }, { text: ", 1위 짝보다 3.1~5.0%p 작음", options: {} }],
    { x: rx, y: 3.85, w: rw, h: 0.65, fontSize: 13, color: BODY });
  rect(s, rx, 4.65, rw, 1.75, PAPER);
  HD(s, "H2b 신체활동 특이 상호작용", { x: rx + 0.25, y: 4.78, w: rw - 0.5, h: 0.35, fontSize: 14 });
  T(s, `확인 세트 후보 ${c5.length}개 모두 신뢰구간이 0을 포함`, { x: rx + 0.25, y: 5.15, w: rw - 0.5, h: 0.6, fontSize: 13, color: SUB });
  verdict(s, "H2b 기각", rx + 0.25, 5.85, 1.5, false);
}
{
  const s = slide("05", "걷기 + 사회적 연결은 소득 하위층에서 약 3배",
    `확인 세트에서 걷기와 사회적 연결의 유병률 차이는 소득 하위 20%에서 ${neg(p2w.value_1)}%p, 상위 20%에서 ${neg(p2w.value_2)}%p로, 두 값의 차이는 ${neg(p2w.contrast)}%p였고 Holm 보정 후에도 유의했습니다. PHQ-9 10점 기준에서도 유의했고, 우울감 경험에서는 방향은 같았지만 유의하지 않았습니다. 유산소, 근력운동, 복합 신체활동과 사회적 연결의 조합도 같은 방향이었지만 보정 후 유의하지 않아, H3a는 걷기와 사회적 연결 조합에 한해 지지되었습니다.`, { sub: "H3a" });
  img(s, FIG("fig_v4_03_income_link.png"), M, 1.75, 7.5, 4.6);
  const rx = 8.55, rw = W - M - rx;
  [["소득 하위 20%", p2w.value_1, ACC, ACC_T], ["소득 상위 20%", p2w.value_2, BLUE, BLUE_T]].forEach(([l, v, c, t], i) => {
    const y = 1.8 + i * 1.4;
    rect(s, rx, y, rw, 1.25, t);
    T(s, l, { x: rx + 0.25, y: y + 0.15, w: rw - 0.5, h: 0.3, fontSize: 14, bold: true, color: c });
    BIG(s, `${neg(v)}%p`, { x: rx + 0.25, y: y + 0.5, w: rw - 0.5, h: 0.62, fontSize: 28, color: c, valign: "middle" });
  });
  T(s, `차이 ${neg(p2w.contrast)}%p, Holm p ${pv(p2w.p_holm)}`, { x: rx, y: 4.65, w: rw, h: 0.4, fontSize: 16, bold: true, color: INK });
  T(s, `다른 신체활동 3개 + 사회적 연결: 같은 방향, 보정 후 비유의(${p2others.map((x) => neg(x.contrast)).join(", ")}%p)`, { x: rx, y: 5.1, w: rw, h: 0.7, fontSize: 12.5, color: SUB });
  verdict(s, "H3a 걷기 + 사회적 연결에 한해 지지", rx, 5.95, rw);
}
{
  const s = slide("05", "소득 간 차이의 크기는 '짝'에 따라 달랐다",
    `30개 조합을 소득 하위층과 상위층의 차이로 줄 세우면, 1위 아침식사와 사회적 연결 다음으로 걷기와 사회적 연결이 2위였고, 상위 7개 중 ${nSportTop7}개가 신체활동 조합이었습니다. 다만 신체활동 조합 20개의 평균 차이는 ${neg(gapPA)}%p로 일반 조합 10개의 ${neg(gapGen)}%p와 비슷했습니다. 차이를 가른 것은 함께한 생활요인이었습니다. 사회적 연결이나 아침식사를 포함한 조합은 소득 간 차이가 컸고, 담배 미사용, 칫솔질, 고위험음주 아님과의 조합은 작았습니다. 이 순위는 전체 표본의 탐색적 비교입니다.`, { sub: "H3a" });
  const hd = (t, i) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: INK }, align: i < 2 ? "left" : "center" } });
  const rows = [["순위", "조합", "하위 20%", "상위 20%", "차이"].map(hd)];
  RI.slice(0, 7).forEach((r) => {
    const sp = isPA(r), fill = { color: sp ? ACC_T : "FFFFFF" };
    rows.push([
      { text: `${r.rank_gap}`, options: { fill, bold: true } }, { text: L(r.pair), options: { fill, bold: sp } },
      { text: neg(r.low_joint), options: { fill, align: "center", color: ACC } }, { text: neg(r.high_joint), options: { fill, align: "center", color: BLUE } },
      { text: neg(r.gap), options: { fill, align: "center", bold: true, color: sp ? ACC : INK } },
    ]);
  });
  s.addTable(rows, { x: M, y: 1.8, w: 8.3, colW: [0.8, 4.0, 1.15, 1.15, 1.2], fontFace: SANS, fontSize: 14, color: INK,
    border: { type: "solid", pt: 0.5, color: LINE }, rowH: 0.5, valign: "middle", margin: [0.03, 0.1, 0.03, 0.1] });
  T(s, "값 = 유병률 차이(%p, 전체 표본). 주황 바탕 = 신체활동 포함 조합. 순위는 탐색적", { x: M, y: 5.9, w: 8.3, h: 0.3, fontSize: 10.5, color: SUB });
  const rx = 9.5, rw = W - M - rx;
  hline(s, rx, 1.8, rw, INK, 1);
  BIG(s, `${nSportTop7} / 7`, { x: rx, y: 1.95, w: rw, h: 0.9, fontSize: 44 });
  T(s, "상위 7개 중 신체활동 포함 조합", { x: rx, y: 2.95, w: rw, h: 0.3, fontSize: 13, bold: true, color: INK });
  hline(s, rx, 3.5, rw);
  T(s, "평균 차이", { x: rx, y: 3.62, w: rw, h: 0.3, fontSize: 13, bold: true, color: INK });
  [["신체활동 조합 20개", gapPA, ACC], ["일반 조합 10개", gapGen, INK]].forEach(([l, v, c], i) => {
    const y = 4.0 + i * 0.5;
    T(s, l, { x: rx, y, w: 2.0, h: 0.45, fontSize: 12.5, color: SUB, valign: "middle" });
    T(s, `${neg(v)}%p`, { x: rx + 1.9, y, w: rw - 1.9, h: 0.45, fontFace: NUM, fontSize: 15, color: c, align: "right", valign: "middle" });
  });
  T(s, "→ 비슷함", { x: rx, y: 5.05, w: rw, h: 0.3, fontSize: 12.5, bold: true, color: SUB });
  take(s, "사회적 연결·아침식사와 짝지은 조합에서 소득 간 차이가 컸다(탐색적 관찰)");
}
{
  const s = slide("05", "생활요인을 충분히 충족한 소득 하위층은 일부 상위층보다 낮았다",
    `생활요인 개수로 보면 소득 하위 20%의 조정 유병률은 0~2개 ${pct(lowA)}에서 6개 ${pct(lowZ)}로, 상위 20%(${pct(hiA)}에서 ${pct(hiZ)})보다 범주 간 차이가 컸습니다. 하위층은 5개부터 생활요인이 적은 상위층보다 낮았고(역전 ①), 6개에서는 상위층 평균보다도 낮았습니다(역전 ②). 기초생활수급과 식품 불안정은 역전 ①만 나타나 H3b는 부분 지지입니다. 다만 6개 충족끼리 비교하면 하위층이 여전히 높으므로, 5개라는 수를 개인에게 권할 기준으로 읽을 수는 없습니다. 생활요인 분포로 설명되는 격차는 23~29%였습니다.`, { sub: "H3b" });
  img(s, FIG("fig_v4_06_reversal_y5.png"), M, 1.7, CW, 3.5);
  const cards = [
    ["소득 하위 20%", `${pct(lowA, 0)} → ${pct(lowZ, 0)}`, "생활요인 0~2개 → 6개", ACC, ACC_T],
    ["소득 상위 20%", `${pct(hiA, 0)} → ${pct(hiZ, 0)}`, "생활요인 0~2개 → 6개", BLUE, BLUE_T],
    ["역전 ① / ②", `${inc.reversal_1} / ${inc.reversal_2}`, "수급·식품 불안정은 ②가 없음\n→ H3b 부분 지지", INK, PAPER],
    ["생활요인으로 설명되는 격차", `${shares.map((v) => f(v, 0)).join("·")}%`, "소득·수급·식품(연령 표준화 분해)\n나머지 격차는 남는다", INK, PAPER],
  ];
  const w = (CW - 0.9) / 4;
  cards.forEach(([h, v, d, c, fill], i) => {
    const x = M + i * (w + 0.3);
    rect(s, x, 5.3, w, 1.55, fill);
    T(s, h, { x: x + 0.2, y: 5.4, w: w - 0.4, h: 0.3, fontSize: 12.5, bold: true, color: c });
    BIG(s, v, { x: x + 0.2, y: 5.7, w: w - 0.4, h: 0.45, fontSize: 18, color: c, valign: "middle" });
    T(s, d, { x: x + 0.2, y: 6.18, w: w - 0.4, h: 0.62, fontSize: 10.5, color: SUB });
  });
}
{
  const s = slide("05", "보조 분석: 모든 생활 영역이 예측에 고유하게 기여한다",
    `머신러닝 보조 분석입니다. CatBoost 전체 모형의 시험셋 AP는 ${f(mlFull.AP)}로 유병률의 ${f(mlFull.AP_lift, 1)}배였고, 인구 정보만 쓴 모형(${f(mlBase.AP)})보다 높았습니다. 다른 영역을 모두 넣은 뒤에도 각 영역의 고유 기여 신뢰구간이 모두 0보다 커서 H1은 지지되었습니다. 가장 큰 영역은 ${mlUniq[0].domain_label}이었습니다. 여기서 독립적 기여는 예측 기여이며 인과적 효과가 아닙니다.`, { sub: "H1" });
  img(s, FIG("fig_v4_08_domains_y5.png"), M, 1.75, 8.3, 4.95);
  const rx = 9.5, rw = W - M - rx;
  hline(s, rx, 1.8, rw, INK, 1);
  stat(s, f(mlFull.AP), "전체 모형 AP", rx, 1.95, rw, ACC, 40, `유병률의 ${f(mlFull.AP_lift, 1)}배, 인구 정보만 ${f(mlBase.AP)}`);
  hline(s, rx, 3.75, rw);
  T(s, mlUniq[0].domain_label, { x: rx, y: 3.9, w: rw, h: 0.72, fontFace: HEAD, fontSize: 30, color: INK, valign: "bottom" });
  T(s, "고유 기여가 가장 큰 영역", { x: rx, y: 4.7, w: rw, h: 0.3, fontSize: 13, bold: true, color: INK });
  T(s, `ΔAP ${f(mlUniq[0].dAP)} · 예측 기여이며 인과 효과 아님`, { x: rx, y: 5.02, w: rw, h: 0.3, fontSize: 11, color: SUB });
  verdict(s, "H1 지지", rx, 5.85, 1.6);
}
{
  const s = slide("05", "보조 분석: 생활 정보로 다른 우울 지표도 예측된다",
    `우울감 경험으로 학습한 모델의 AP는 ${f(xBB.AP)}로 무작위 기준의 ${f(xBB.AP_lift, 1)}배였습니다. PHQ-9로 학습한 모델은 우울감 경험 전용 모델 성능의 ${f(xA.AP_retained_pct, 0)}%를, 반대 방향은 ${f(xB.AP_retained_pct, 0)}%를 회복했습니다. 하지만 전용 모델보다는 유의하게 낮았고, SHAP 상위 10개 중 ${so.top10_overlap}개가 겹친 것은 기술적 관찰이라 H4a는 탐색적 지지입니다. PHQ-9를 대체한다는 뜻은 아닙니다. 조합 정보를 추가하거나 강조해도 성능이 오르지 않아 H4b는 지지되지 않았습니다.`, { sub: "H4" });
  img(s, FIG("fig_v4_04_cross_outcome.png"), M, 1.75, 8.0, 3.6);
  [[`${f(xA.AP_retained_pct, 0)}~${f(xB.AP_retained_pct, 0)}%`, "교차 예측의 성능 회복률", "전용 모델 대비, 전용보다는 유의하게 낮음"], [`${so.top10_overlap} / 10`, "SHAP 상위 10개 공통 변수", "기술적 관찰"]].forEach(([v, l, d], i) => {
    const x = M + i * 3.9;
    hline(s, x, 5.5, 3.6, INK, 1);
    stat(s, v, l, x, 5.55, 3.6, ACC, 28, d);
  });
  const rx = 9.15, rw = W - M - rx;
  rect(s, rx, 1.8, rw, 2.15, ACC_T);
  HD(s, "H4a 다른 지표 예측", { x: rx + 0.25, y: 1.95, w: rw - 0.5, h: 0.35, fontSize: 15, color: ACC });
  T(s, "무작위보다 높지만 전용 모델보다 낮음. 사전 판정 기준이 없어 탐색적 판단", { x: rx + 0.25, y: 2.38, w: rw - 0.5, h: 0.8, fontSize: 12.5, color: INK });
  verdict(s, "탐색적 지지", rx + 0.25, 3.35, 1.6);
  rect(s, rx, 4.15, rw, 2.15, PAPER);
  HD(s, "H4b 조합 정보 강조", { x: rx + 0.25, y: 4.3, w: rw - 0.5, h: 0.35, fontSize: 15, color: SUB });
  T(s, `지시변수 추가 ΔAP ${neg(m2.dAP_vs_M1, 4)}\n특성 가중 ΔAP ${neg(m3.dAP_vs_M1, 4)}\n신뢰구간이 0을 포함`, { x: rx + 0.25, y: 4.72, w: rw - 0.5, h: 0.85, fontSize: 12.5, color: INK });
  verdict(s, "기각", rx + 0.25, 5.75, 1.0, false);
}
{
  const s = slide("05", "민감도 분석 및 가설 검증 결과",
    "걷기와 사회적 연결의 유병률 차이는 PHQ-9 10점 기준과 우울감 경험에서도 음의 방향이었습니다. 다만 소득 집단 간 차이는 PHQ-9 10점에서만 신뢰구간이 0을 포함하지 않았고, 우울감 경험에서는 0을 포함했습니다. 가설 검증 결과는 H1과 H2a 지지, H2b와 H4b 기각, H3a는 걷기와 사회적 연결 조합에 한해 지지, H3b 부분 지지, H4a 탐색적 지지입니다.", { sub: "요약" });
  const R = [
    ["H1", "영역별 예측 기여", "모든 영역 고유 ΔAP > 0", "지지", ACC],
    ["H2a", "함께 충족 시 유병률이 낮다", `확인 세트 20/20, 최대 Holm p = ${f(h2aMaxP, 4)}`, "지지", ACC],
    ["H2b", "신체활동과만 상호작용이 큰 요인", `확인 세트 후보 ${c5.length}개 모두 0 포함`, "기각", SUB],
    ["H3a", "하위층에서 차이가 더 크다", `걷기 + 사회적 연결 ${neg(p2w.contrast)}%p(Holm p ${pv(p2w.p_holm)}), 나머지 3개 비유의`, "조합 한정 지지", INK],
    ["H3b", "역전점이 있다", "역전 ① 세 지표 모두 5개, 역전 ② 소득만", "부분 지지", INK],
    ["H4a", "다른 우울 지표도 예측", "교차 AP > 무작위, 전용보다 낮음, SHAP 7/10(기술적)", "탐색적 지지", INK],
    ["H4b", "조합 정보 강조 시 성능 향상", "ΔAP 신뢰구간 0 포함", "기각", SUB],
  ];
  const head = ["가설", "내용", "근거", "결과"].map((t, i) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: INK }, align: i === 3 ? "center" : "left" } }));
  const rows = [head, ...R.map(([h, c, e, v, col]) => [
    { text: h, options: { bold: true, fontFace: NUM, fontSize: 12, color: col === SUB ? SUB : ACC } }, { text: c, options: { bold: true } }, { text: e, options: { color: SUB } },
    { text: v, options: { bold: true, color: col === ACC ? "FFFFFF" : col === SUB ? "FFFFFF" : col, fill: { color: col === ACC ? ACC : col === SUB ? SUB : "FFFFFF" }, align: "center" } }])];
  s.addTable(rows, { x: M, y: 1.75, w: CW, colW: [1.0, 3.5, 5.83, 1.6], fontFace: SANS, fontSize: 13.5, color: INK,
    border: { type: "solid", pt: 0.5, color: LINE }, rowH: 0.52, valign: "middle", margin: [0.03, 0.12, 0.03, 0.12] });
  T(s, [{ text: "민감도: ", options: { bold: true, color: INK } }, { text: "걷기 + 사회적 연결의 유병률 차이는 PHQ-9 10점·우울감 경험에서도 같은 방향. 소득 간 차이는 PHQ-9 10점에서만 신뢰구간이 0 제외" }],
    { x: M, y: 6.1, w: CW, h: 0.55, fontSize: 12.5, color: SUB });
}

// ================================================================ 06 논의
section("Ⅵ 논의", "06");
{
  const s = slide("06", "결과가 말하는 것",
    "논의입니다. 첫째, 전체 성인에서 차이가 큰 조합과 소득에 따라 차이가 두드러지는 조합은 달랐습니다. 또 동시 충족 집단의 낮은 유병률과 두 활동의 시너지는 구분해야 합니다. 둘째, 걷기와 사회적 연결의 차이가 하위층에서 컸던 것은 자원 대체 가설과 부합하지만, 하위층의 높은 기저 유병률이 절대 차이를 키웠을 가능성도 있습니다. 셋째, 생활요인을 많이 충족해도 수급·식품 불안정 집단은 평균에 이르지 못했고, 생활요인으로 설명되는 격차는 23~29%로 근본 원인 이론과 연결됩니다. 넷째, 머신러닝 결과는 탐색적이며 PHQ-9 대체나 임상적 선별을 뜻하지 않습니다.");
  const pts = [
    ["puzzle", "큰 조합 ≠ 소득 차이가 큰 조합", "전체 상위 7개는 모두 일반 조합, 소득 차이 상위 7개 중 6개는 신체활동 조합. 동시 충족의 낮은 유병률은 시너지의 근거가 아님", false],
    ["care", "자원 대체 가설과 부합", `걷기 + 사회적 연결: 하위층 ${neg(p2w.value_1)}%p vs 상위층 ${neg(p2w.value_2)}%p. 단, 높은 기저 유병률의 영향 가능, 다른 신체활동으로 확대 불가`, true],
    ["balance", "생활요인만으로는 격차가 남는다", `5개는 권고 기준이 아님. 수급·식품 불안정은 역전 ② 없음, 생활요인으로 설명되는 격차 ${f(Math.min(...shares), 0)}~${f(Math.max(...shares), 0)}%(근본 원인 이론)`, false],
    ["search", "머신러닝은 탐색적 결과", "교차 예측은 전용 모델보다 낮음. PHQ-9 대체나 임상적 선별을 확정하지 않음. 조합 정보의 추가 예측력 없음은 집단 차이와 양립", false],
  ];
  const w = (CW - 0.4) / 2, h = 2.25;
  pts.forEach(([ic, t, d, hot], i) => {
    const x = M + (i % 2) * (w + 0.4), y = 1.8 + Math.floor(i / 2) * (h + 0.3);
    rect(s, x, y, w, h, hot ? ACC_T : PAPER);
    iconDot(s, ic, x + 0.3, y + 0.3, 0.62, hot ? ACC : INK);
    T(s, `0${i + 1}`, { x: x + w - 1.0, y: y + 0.3, w: 0.7, h: 0.62, fontFace: NUM, fontSize: 18, color: hot ? ACC : MID, align: "right", valign: "middle" });
    HD(s, t, { x: x + 0.3, y: y + 1.05, w: w - 0.6, h: 0.42, fontSize: 18, color: hot ? ACC : INK });
    T(s, d, { x: x + 0.3, y: y + 1.5, w: w - 0.6, h: 0.7, fontSize: 12.5, color: BODY });
  });
}
{
  const s = slide("06", "연구의 의의와 한계",
    "학문적으로는 생활요인의 충족 개수와 구성을 구분했고, 같은 조합에 대해 전체 유병률 차이와 소득별 차이를 함께 제시했습니다. 일반 생활요인끼리의 조합을 비교 기준으로 두어, 동시 충족의 차이를 어디까지 신체활동과 연결해 해석할 수 있는지 밝혔습니다. 실무적으로는 생활체육 사업에서 활동량과 함께 사회적 연결과 참여 여건을 살펴볼 것을 제시합니다. 한계로는 횡단면 자료의 역인과, 자기보고 측정, 탐색적 순위의 불확실성, 기저 유병률 차이, 사회적 연결 측정의 한계, 예측모형의 내부 평가가 있습니다.");
  const lx = M, lw = 5.75;
  [["학문적 의의", "충족 개수와 구성을 구분하고, 같은 조합의 전체·소득별 유병률 차이를 함께 제시. 일반 조합을 비교 기준으로 신체활동 특이 상호작용을 따로 검토"],
    ["실무적 의의", "생활체육 사업에서 활동량과 함께 사회적 연결과 참여 여건을 살필 항목으로 제시. 걷기 빈도와 교류 기회를 구분해 수요 파악"]].forEach(([h, d], i) => {
    const y = 1.8 + i * 2.4;
    rect(s, lx, y, lw, 2.2, i === 0 ? PAPER : ACC_T);
    iconDot(s, i === 0 ? "search" : "handshake", lx + 0.3, y + 0.25, 0.6, i === 0 ? INK : ACC);
    HD(s, h, { x: lx + 1.1, y: y + 0.25, w: lw - 1.3, h: 0.6, fontSize: 18, color: i === 0 ? INK : ACC, valign: "middle" });
    T(s, d, { x: lx + 0.3, y: y + 1.0, w: lw - 0.6, h: 1.1, fontSize: 13, color: BODY });
  });
  const rx = 6.85, rw = W - M - rx;
  HD(s, "연구의 한계", { x: rx, y: 1.8, w: rw, h: 0.4, fontSize: 18, color: SUB });
  const lim = [
    ["hourglass", "횡단면 자료", "우울 증상 때문에 활동·교류가 줄었을 가능성"],
    ["comment", "자기보고 측정", "업무 중 활동과 여가 운동을 분리할 수 없음"],
    ["chart", "탐색적 순위", "인접 순위 차이로 프로그램 우선순위 확정 불가"],
    ["balance", "기저 유병률·공변량 분포", "소득 집단 간 절대 차이에 영향 가능"],
    ["hidden", "측정과 일반화", "사회적 연결은 관계의 질 미측정, 예측모형은 내부 평가"],
  ];
  lim.forEach(([ic, h, d], i) => {
    const y = 2.3 + i * 0.86;
    hline(s, rx, y, rw, i === 0 ? INK : LINE, i === 0 ? 1 : 0.75);
    icon(s, ic, rx + 0.05, y + 0.24, 0.38, "sub");
    T(s, h, { x: rx + 0.65, y, w: 2.3, h: 0.86, fontSize: 13, bold: true, color: INK, valign: "middle" });
    T(s, d, { x: rx + 2.95, y, w: rw - 2.95, h: 0.86, fontSize: 12, color: SUB, valign: "middle" });
  });
  hline(s, rx, 2.3 + 5 * 0.86, rw);
}

// ================================================================ 07 결론 및 제언
section("Ⅶ 결론 및 제언", "07");
{
  const s = slide("07", null, "결론입니다. 신체활동을 포함한 조합이 일반 생활요인 조합보다 일관되게 큰 관련성을 보인 것은 아니었습니다. 가장 분명한 결과는 걷기와 사회적 연결의 조합으로, 소득 하위층에서 유병률 차이가 8.3%p 더 컸습니다. 생활체육과 정신건강의 관련성을 볼 때 어떤 활동을 얼마나 하는지와 함께 사회적 관계와 경제적 여건을 고려해야 합니다. 횡단면 분석이므로 인과효과나 격차 축소 효과를 입증하지는 않습니다.", { dark: true });
  photo(s, "conclusion_group", PX, 0, W - PX, H, "야외에서 함께 운동하는 사람들");
  rect(s, PX, 0, 0.09, H, ACC);
  HD(s, [{ text: "얼마나 움직이는가와 함께,", options: { breakLine: true } }, { text: "누구와 어떤 여건에서", options: { color: ACC } }],
    { x: M, y: 1.3, w: 7, h: 1.7, fontSize: 34, color: "FFFFFF", lineSpacingMultiple: 1.2 });
  rect(s, M, 3.3, 0.9, 0.06, ACC);
  T(s, [
    { text: "신체활동 조합이 일반 생활요인 조합보다", options: { breakLine: true } },
    { text: "일관되게 큰 관련성을 보이지는 않았습니다.", options: { breakLine: true } },
  ], { x: M, y: 3.6, w: 7.0, h: 0.9, fontSize: 15, color: LINE, lineSpacingMultiple: 1.4 });
  T(s, [
    { text: `걷기 + 사회적 연결의 유병률 차이는 소득 하위층에서`, options: { breakLine: true } },
    { text: `${abs(p2w.contrast)}%p 더 컸습니다(${neg(p2w.value_1)}%p vs ${neg(p2w.value_2)}%p).`, options: { bold: true, color: "FFFFFF" } },
  ], { x: M, y: 4.65, w: 7.0, h: 0.9, fontSize: 15, color: LINE, lineSpacingMultiple: 1.4 });
  T(s, "횡단면 분석: 인과효과나 건강 격차 축소 효과를 입증하지 않음", { x: M, y: 5.9, w: 7.0, h: 0.3, fontSize: 12, color: MID });
}
{
  const s = slide("07", "실무적·정책적 제언",
    "제언은 세 가지입니다. 첫째, 지역 걷기 사업에서 혼자 걷기와 소규모 정기 모임을 주민이 선택하고 오갈 수 있게 합니다. 모임 참여가 실제 교류 증가로 이어지는지도 따로 확인해야 합니다. 둘째, 소득 하위층을 위해 비용과 이동 부담을 줄인 무료·근거리 프로그램을 우선 검토하고, 신규 참여율, 지속 참여율, 중도 이탈 사유로 평가합니다. 셋째, 보건소와 복지관 사업을 연계해 걷기 모임, 영양 상담, 정신건강 지원, 복지서비스로 이어지게 합니다. 후속 연구로는 반복 측정과 네 집단 비교 프로그램 평가를 제안합니다.");
  const rec = [
    ["walk", "선택형 걷기 사업", "같은 생활권 코스에 자율 걷기와 소규모 정기 모임을 함께 운영, 두 방식 사이를 자유롭게 이동. 모임이 실제 교류로 이어지는지 별도 확인"],
    ["care", "소득 하위층 참여 기회", "공원·공공체육시설에서 출발하는 무료·근거리 프로그램, 평일 저녁·주말 분산. 신규·지속 참여율과 중도 이탈 사유로 평가"],
    ["handshake", "보건소·복지관 연계", "복지관에서 걷기 모임 안내, 모임에서 영양 상담·정신건강 지원 창구 안내, 식품 불안정 등은 복지서비스로 연결"],
  ];
  const w = (CW - 0.6) / 3;
  rec.forEach(([ic, h, d], i) => {
    const x = M + i * (w + 0.3), hot = i < 2;
    rect(s, x, 1.8, w, 3.55, hot ? ACC_T : PAPER);
    iconDot(s, ic, x + 0.3, 2.05, 0.75, hot ? ACC : INK);
    T(s, `0${i + 1}`, { x: x + w - 1.0, y: 2.05, w: 0.7, h: 0.75, fontFace: NUM, fontSize: 18, color: hot ? ACC : MID, align: "right", valign: "middle" });
    HD(s, h, { x: x + 0.3, y: 3.0, w: w - 0.6, h: 0.45, fontSize: 18, color: hot ? ACC : INK });
    T(s, d, { x: x + 0.3, y: 3.55, w: w - 0.6, h: 1.7, fontSize: 13, color: BODY });
  });
  hline(s, M, 5.6, CW, INK, 1);
  HD(s, "후속 연구", { x: M, y: 5.75, w: 1.6, h: 0.4, fontSize: 16, color: ACC, valign: "middle" });
  T(s, [
    { text: "걷기·사회적 연결·우울 증상을 반복 측정해 시간적 순서 확인, 관계의 질과 실제 동반 참여 측정", options: { bullet: true, breakLine: true } },
    { text: "걷기 지원만 / 교류만 / 둘 다 / 통상 지원 비교, 소득 수준 차이를 주요 분석으로 사전 지정", options: { bullet: true } },
  ], { x: M + 1.7, y: 5.72, w: CW - 1.7, h: 0.95, fontSize: 12.5, color: BODY, paraSpaceAfter: 4 });
}
{
  const s = slide(null, null, "들어 주셔서 감사합니다. 질문 받겠습니다.", { dark: true });
  photo(s, "thanks_bonfire", PX, 0, W - PX, H, "노을 진 해변에서 모닥불을 둘러싼 사람들");
  rect(s, PX, 0, 0.09, H, ACC);
  T(s, LABEL, { x: M, y: 0.65, w: 5, h: 0.3, fontSize: 12, bold: true, color: "FFFFFF" });
  HD(s, "감사합니다", { x: M, y: 2.2, w: 7, h: 1.1, fontSize: 48, color: "FFFFFF" });
  T(s, "Q&A", { x: M, y: 3.4, w: 7, h: 0.7, fontFace: NUM, fontSize: 28, color: ACC });
  rect(s, M, 4.5, 0.9, 0.06, ACC);
  HD(s, "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈", { x: M, y: 4.8, w: 7, h: 0.45, fontSize: 20, color: "FFFFFF" });
  T(s, "스포츠융합산업프로젝트실습  |  담당 교수: 이승필 교수", { x: M, y: 5.45, w: 7, h: 0.35, fontSize: 12, color: LINE });
}

// ================================================================ 부록: 참고문헌(수정안 본문에서 인용한 문헌)
section("부록");
{
  const s = slide("", "참고문헌", null, { sub: "부록" });
  const refs = [
    "보건복지부. (2026). 제6차 국민건강증진종합계획(Health Plan 2030).",
    "정수연. (2024). Journal of Health Informatics and Statistics, 49(4), 325–331.",
    "질병관리청. (2025). 지역사회건강조사 2025년 원시자료 이용지침서.",
    "Caspersen, C. J., et al. (1985). Public Health Reports, 100(2), 126–131.",
    "Engel, G. L. (1977). Science, 196(4286), 129–136.",
    "Gordon, B. R., et al. (2018). JAMA Psychiatry, 75(6), 566–576.",
    "Kim, M., et al. (2023). Psychiatry Investigation, 20(9), 853–860.",
    "Kroenke, K., et al. (2001). J Gen Intern Med, 16(9), 606–613.",
    "Link, B. G., & Phelan, J. (1995). J Health Soc Behav, Extra Issue, 80–94.",
    "Lorant, V., et al. (2003). Am J Epidemiol, 157(2), 98–112.",
    "Lumley, T. (2004). J Stat Softw, 9(8), 1–19.",
    "Lundberg, S. M., et al. (2020). Nat Mach Intell, 2(1), 56–67.",
    "Noetel, M., et al. (2024). BMJ, 384, e075847.",
    "Pearce, M., et al. (2022). JAMA Psychiatry, 79(6), 550–559.",
    "Prokhorenkova, L., et al. (2018). NeurIPS 31.",
    "Ross, C. E., & Mirowsky, J. (2006). Soc Sci Med, 63(5), 1400–1413.",
    "Schuch, F. B., et al. (2018). Am J Psychiatry, 175(7), 631–648.",
    "van den Goorbergh, R., et al. (2022). JAMIA, 29(9), 1525–1534.",
    "VanderWeele, T. J., & Knol, M. J. (2014). Epidemiol Methods, 3(1), 33–72.",
    "von Elm, E., et al. (2007). PLoS Med, 4(10), e296.",
    "World Health Organization. (2020). WHO guidelines on physical activity and sedentary behaviour.",
    "Zhao, Y., et al. (2023). Nature Mental Health, 1(10), 736–750.",
  ];
  hline(s, M, 1.8, CW, INK, 1);
  const half = Math.ceil(refs.length / 2), cw = (CW - 0.4) / 2;
  [refs.slice(0, half), refs.slice(half)].forEach((col, j) => {
    T(s, col.map((r, i) => ({ text: r, options: { breakLine: i < col.length - 1, paraSpaceAfter: 5 } })), { x: M + j * (cw + 0.4), y: 1.95, w: cw, h: 4.9, fontSize: 11.5, color: BODY });
  });
}

// ================================================================ 목차 목록
{
  const s = contentsSlide;
  const items = [["01", "서론", "연구의 필요성, 목적, 연구 문제"], ["02", "이론적 배경", "우울 측정, 신체활동, 생활요인, 소득"], ["03", "연구 가설 및 모형", "H1~H4, 왜 두 요인의 조합인가"],
    ["04", "연구방법", "자료, 변수, 분석방법"], ["05", "연구 결과", "조합 → 소득 수준 → 역전점 → 머신러닝"], ["06", "논의", "결과의 의미, 의의와 한계"], ["07", "결론 및 제언", "실무적·정책적 제언, 후속 연구"]];
  const x = 6.3, w = W - M - x, rh = 0.72;
  let y = 1.2;
  items.forEach(([n, t, d], i) => {
    hline(s, x, y, w, i === 0 ? INK : LINE, i === 0 ? 1 : 0.5);
    T(s, n, { x, y, w: 1.0, h: rh, fontFace: NUM, fontSize: 20, color: ACC, valign: "middle" });
    HD(s, t, { x: x + 1.05, y: y + 0.1, w: 3.9, h: 0.32, fontSize: 15 });
    T(s, d, { x: x + 1.05, y: y + 0.42, w: 3.9, h: 0.25, fontSize: 10.5, color: SUB });
    T(s, `p.${String(START[n]).padStart(2, "0")}`, { x: x + w - 0.8, y, w: 0.8, h: rh, fontSize: 10.5, color: SUB, align: "right", valign: "middle" });
    y += rh;
  });
  hline(s, x, y, w, LINE, 0.5);
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  // 폴더 항목 없는 ZIP으로 다시 쓰기(Canva 등 업로드 호환): 순서·내용은 그대로
  const JSZip = require("jszip");
  const src = await JSZip.loadAsync(fs.readFileSync(OUT));
  const dst = new JSZip();
  for (const name of Object.keys(src.files)) if (!src.files[name].dir) dst.file(name, await src.files[name].async("nodebuffer"), { createFolders: false });
  fs.writeFileSync(OUT, await dst.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log(`생성: ${OUT} (${PAGE}쪽)`);
})();
