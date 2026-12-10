/*
 * 논문 v5 원고 생성 — 국내 학술지형 2단 양식(첫 쪽 1단 제목·저자·초록, 본문 2단, 넓은 표·그림 1단).
 * 실행: node paper/build_manuscript_v5.js --draft   → paper/manuscript_v5_draft.docx (교수님 중간점검용: 검토 요청 사항, 초안 표시, 생성형 AI 고지)
 *       node paper/build_manuscript_v5.js --final   → paper/manuscript_v5_final.docx (제출본 서식: 위 세 가지 없음)
 * 수치는 paper_data_v4.json(v4 분석 결과)에서만 읽는다. v4 대비 바뀐 것: 양식, Ⅱ장(이론적 배경·가설) 신설, 변수 표·연구 모형,
 * 2개 조합 설계 근거, 생각2(다른 결과변수 모델링) 서술 정정, 가설 검증 요약표, 저자·소속.
 */
const fs = require("fs");
const path = require("path");
const J = require("./journal_helpers.js");
const { docx, P, center, H1, H2, H3, item, HL, table, figure, refPara, para, HEAD_FONT, TITLE_FONT, SZ } = J;
const { Document, Packer, AlignmentType, Paragraph, TextRun } = docx;

const MODE = process.argv.includes("--final") ? "final" : "draft";
const DRAFT = MODE === "draft";
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "paper_data_v4.json"), "utf-8"));

// ---------------------------------------------------------------- 숫자 형식·값 찾기 (v4와 같은 정의)
const n0 = (x) => Number(x).toLocaleString("en-US");
const f = (x, d = 3) => Number(x).toFixed(d);
const pct = (x, d = 1) => `${Number(x).toFixed(d)}%`;
const ci = (lo, hi, d = 3) => `[${f(lo, d)}, ${f(hi, d)}]`;
const abs = (x, d = 1) => Math.abs(x).toFixed(d);
const neg = (x, d = 1) => `${x < 0 ? "−" : ""}${Math.abs(x).toFixed(d)}`;
const cpp = (lo, hi, d = 1) => `[${neg(lo, d)}, ${neg(hi, d)}]`;
const pv = (p) => (p < 0.001 ? "< .001" : `= ${p.toFixed(3).replace(/^0/, "")}`);
const one = (arr, pred, what) => { const x = arr.find(pred); if (!x) throw new Error(`없음: ${what}`); return x; };
const out = (k) => one(D.outcomes, (o) => o.outcome === k, k);
const y5 = out("y5"), ym = out("y_mood"), y10 = out("y10");
const rank = (a, b, st = "전체", y = "y5") => one(D.c1_rank, (r) => r.outcome === y && r.stratum === st && r.a === a && r.b === b, `${a}|${b}|${st}|${y}`);
const pat = (h, s, y = "y5") => one(D.c1_patterns, (r) => r.hypothesis.startsWith(h) && r.outcome === y && r.sport === s, `${h}|${s}|${y}`);
const conf = (y) => D.c1_confirm.filter((r) => r.outcome === y);
const inter = (ind) => one(D.e2_inter, (r) => r.indicator === ind && r.spec.startsWith("주"), ind);
const cell = (ind, g, b) => one(D.e2_cells, (r) => r.indicator === ind && r.spec.startsWith("주") && r.group === g && r.bin === b, `${ind}|${g}|${b}`);
const rev = (ind, b, comp) => one(D.e2_reversal, (r) => r.indicator === ind && r.spec.startsWith("주") && r.dis_bin === b && r.compare_to === comp, `${ind}|${b}`);
const dec = (ind) => one(D.e2_dec, (r) => r.indicator === ind && r.spec.startsWith("주") && r.method === "연령 표준화 분포", ind);
const orF = (name, level) => one(D.e1_or, (r) => r.name === name && r.level === level, `${name}=${level}`);
const orT = (o) => `OR ${f(o.OR, 2)}, 95% CI ${ci(o.OR_low, o.OR_high, 2)}`;
const cross = (tr, ev) => one(D.c2_cross, (r) => r.train_target === tr && r.eval_target === ev, `${tr}>${ev}`);
const imb = (t, m) => one(D.c2_imbalance, (r) => r.target === t && r.method === m, `${t}|${m}`);
const cnt5 = one(D.e1_count_summary, (r) => r.score === "주 분석", "count");
const SPORT = { walk: "걷기 실천", aerobic: "중강도 이상 유산소 신체활동", strength: "근력운동 주 2일 이상", pa_guide: "신체활동 권고 충족" };
const LIFE = { tobacco: "담배제품 미사용", alcohol: "고위험음주 아님", breakfast: "아침식사 주 5회 이상", social: "사회적 연결", brushing: "저녁 후·잠자기 전 칫솔질" };
const SPORTS = Object.keys(SPORT), LIVES = Object.keys(LIFE);
const NM = { walk: "걷기", pa_guide: "권고 충족", strength: "근력", aerobic: "유산소", tobacco: "담배 미사용", alcohol: "고위험음주 아님", breakfast: "아침식사", social: "사회적 연결", brushing: "칫솔질" };

// H2a: 저장된 확인 세트 y5·전체 층의 개별 양측 p값 20개에만 추가 Holm 보정.
// 입력 JSON과 원래 결과 파일은 변경하지 않는다. 계산 내역: docs/v4/hypothesis_review_v5.md.
const h2a = D.c1_rank.filter((r) => r.outcome === "y5" && r.stratum === "전체" && SPORTS.includes(r.a) && LIVES.includes(r.b));
if (h2a.length !== 20 || new Set(h2a.map((r) => `${r.a}|${r.b}`)).size !== 20 || h2a.some((r) => !Number.isFinite(r.joint_p) || r.joint_p < 0 || r.joint_p > 1)) throw new Error("H2a 확인 세트 p값 20개 확인 필요");
let h2aRunning = 0;
const h2aHolm = [...h2a].sort((a, b) => a.joint_p - b.joint_p).map((r, i) => {
  h2aRunning = Math.max(h2aRunning, Math.min(1, (h2a.length - i) * r.joint_p));
  return { ...r, p_holm: h2aRunning };
});
const h2aNSig = h2aHolm.filter((r) => r.joint < 0 && r.p_holm < 0.05).length;
const h2aMaxP = Math.max(...h2aHolm.map((r) => r.p_holm));
if (h2aNSig !== 20) throw new Error("H2a 판정 재검토 필요");
const ws = rank("walk", "social");
const wsMood = rank("walk", "social", "전체", "y_mood"), ws10 = rank("walk", "social", "전체", "y10");
const p2w = pat("P2", "walk"), p2w10 = pat("P2", "walk", "y10"), p2wm = pat("P2", "walk", "y_mood");
const p2others = ["aerobic", "strength", "pa_guide"].map((s) => pat("P2", s));
const p1 = SPORTS.map((s) => pat("P1", s));
const c5 = conf("y5"), bestC = [...c5].sort((a, b) => a.p - b.p)[0];
const inc = inter("income"), liv = inter("livelihood"), foo = inter("food");
const xA = cross("y5", "y_mood"), xB = cross("y_mood", "y5"), xAA = cross("y5", "y5"), xBB = cross("y_mood", "y_mood");
const xDeltaMood = one(D.c2_cross_delta, (r) => r.eval_target === "y_mood", "cross delta mood");
const xDelta5 = one(D.c2_cross_delta, (r) => r.eval_target === "y5", "cross delta y5");
const so = D.c2_shap_overlap;
const walkRank = LIVES.map((x) => rank("walk", x)).sort((a, b) => a.joint - b.joint);
const RP = D.r_pairs.filter((r) => r.outcome === "y5").sort((a, b) => a.rank_all - b.rank_all);
const bestSportPair = RP.find((r) => r.kind === "운동+일반");
const nGenBefore = RP.filter((r) => r.rank_all < bestSportPair.rank_all).length;
const RBF = D.r_by_factor.filter((r) => r.outcome === "y5" && r.rank_in_x != null);
const RBFm = D.r_by_factor.filter((r) => r.outcome === "y_mood" && r.rank_in_x != null);
const sportBest = (rows, x) => Math.min(...rows.filter((r) => r.x === x && r.partner_is_sport).map((r) => r.rank_in_x));
const sportBestRanks = LIVES.map((x) => sportBest(RBF, x)), sportBestRanksM = LIVES.map((x) => sportBest(RBFm, x));
const bfTest = (x) => one(D.r_by_factor, (r) => r.outcome === "y5" && r.x === x && r.rank_in_x == null && String(r.partner_label).startsWith("운동 최고"), x);
const bfDiffs = LIVES.map((x) => bfTest(x).joint);
const walkTie = one(D.r_by_factor, (r) => r.outcome === "y5" && r.x === "walk" && String(r.partner_label).includes("2위"), "walk tie");
const RI = D.r_income.filter((r) => r.outcome === "y5").sort((a, b) => a.gap - b.gap);
const RIm = D.r_income.filter((r) => r.outcome === "y_mood").sort((a, b) => a.gap - b.gap);
const nSportTop7 = RI.slice(0, 7).filter((r) => r.kind === "운동+일반").length;
const nSportTop7m = RIm.slice(0, 7).filter((r) => r.kind === "운동+일반").length;
const wsI = one(RI, (r) => r.a === "walk" && r.b === "social", "walk+social income");
const topLow = [...RI].sort((a, b) => a.low_joint - b.low_joint)[0];
const tGap = one(D.r_income_tests, (t) => t.outcome === "y5" && t.measure.startsWith("소득") && t.other === wsI.pair, "gap test");
const tLow = one(D.r_income_tests, (t) => t.outcome === "y5" && t.measure.startsWith("하위") && t.other === wsI.pair, "low test");
const meanBy = (rows, kind, col) => { const q = rows.filter((r) => r.kind === kind); return q.reduce((a, r) => a + r[col], 0) / q.length; };
const PV = (k) => one(D.r_prev, (r) => r.factor === k, k);
const SPORTKEYS = ["walk", "aerobic", "strength", "pa_guide"];
const avg = (q, col) => q.reduce((a, r) => a + r[col], 0) / q.length;
const socP = RI.filter((r) => r.a === "social" || r.b === "social").map((r) => ({ ...r, partner: r.a === "social" ? r.b : r.a })).sort((a, b) => a.gap - b.gap);
const gapSportSoc = avg(socP.filter((r) => SPORTKEYS.includes(r.partner)), "gap"), gapGenSoc = avg(socP.filter((r) => !SPORTKEYS.includes(r.partner)), "gap");
const ML = D.e1_ml_domains;
const mlFull = ML.find((m) => m.kind === "전체"), mlBase = ML.find((m) => m.kind === "기준");
const mlSolo = ML.filter((m) => m.kind === "단독").sort((a, b) => b.dAP - a.dAP), mlUniq = ML.filter((m) => m.kind === "고유").sort((a, b) => b.dAP - a.dAP);
const C3 = D.c3_models;
const m1 = C3.find((m) => m.model.startsWith("M1")), m2 = C3.find((m) => m.model.startsWith("M2")), m3 = C3.find((m) => m.model.startsWith("M3"));
const vt = D.e1_variable_tests;

// ---------------------------------------------------------------- 참고문헌 (APA 7, 국문 먼저; 미확인 판본·서지 세부사항은 확인 필요로 표시)
const REFS_KO = [
  "보건복지부. (2026). 제6차 국민건강증진종합계획(Health Plan 2030, 2026~2030) [계획 원문 표제지의 발행주체·판본 확인 필요]. 수립·발표 확인 자료: https://eiec.kdi.re.kr/policy/materialView.do?num=278601",
  "질병관리청. (2025). 지역사회건강조사 2025년 원시자료 이용지침서 [발행연도·원문 판본 확인 필요]. 질병관리청.",
];
const REFS_EN = [
  "Engel, G. L. (1977). The need for a new medical model: A challenge for biomedicine. Science, 196(4286), 129–136. https://doi.org/10.1126/science.847460",
  "Gordon, B. R., McDowell, C. P., Hallgren, M., Meyer, J. D., Lyons, M., & Herring, M. P. (2018). Association of efficacy of resistance exercise training with depressive symptoms: Meta-analysis and meta-regression analysis of randomized clinical trials. JAMA Psychiatry, 75(6), 566–576. https://doi.org/10.1001/jamapsychiatry.2018.0572",
  "Holtermann, A., Krause, N., van der Beek, A. J., & Straker, L. (2018). The physical activity paradox: Six reasons why occupational physical activity (OPA) does not confer the cardiovascular health benefits that leisure time physical activity does. British Journal of Sports Medicine, 52(3), 149–150. https://doi.org/10.1136/bjsports-2017-097965",
  "Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. Journal of General Internal Medicine, 16(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x",
  "Link, B. G., & Phelan, J. (1995). Social conditions as fundamental causes of disease. Journal of Health and Social Behavior, (Extra Issue), 80–94. https://doi.org/10.2307/2626958",
  "Lorant, V., Deliège, D., Eaton, W., Robert, A., Philippot, P., & Ansseau, M. (2003). Socioeconomic inequalities in depression: A meta-analysis. American Journal of Epidemiology, 157(2), 98–112. https://doi.org/10.1093/aje/kwf182",
  "Lumley, T. (2004). Analysis of complex survey samples. Journal of Statistical Software, 9(8), 1–19. https://doi.org/10.18637/jss.v009.i08",
  "Lundberg, S. M., Erion, G., Chen, H., DeGrave, A., Prutkin, J. M., Nair, B., Katz, R., Himmelfarb, J., Bansal, N., & Lee, S.-I. (2020). From local explanations to global understanding with explainable AI for trees. Nature Machine Intelligence, 2(1), 56–67. https://doi.org/10.1038/s42256-019-0138-9",
  "Noetel, M., Sanders, T., Gallardo-Gómez, D., Taylor, P., del Pozo Cruz, B., van den Hoek, D., Smith, J. J., Mahoney, J., Spathis, J., Moresi, M., Pagano, R., Pagano, L., Vasconcellos, R., Arnott, H., Varley, B., Parker, P., Biddle, S., & Lonsdale, C. (2024). Effect of exercise for depression: Systematic review and network meta-analysis of randomised controlled trials. BMJ, 384, e075847. https://doi.org/10.1136/bmj-2023-075847",
  "Pearce, M., Garcia, L., Abbas, A., Strain, T., Schuch, F. B., Golubic, R., Kelly, P., Khan, S., Utukuri, M., Laird, Y., Mok, A., Smith, A., Tainio, M., Brage, S., & Woodcock, J. (2022). Association between physical activity and risk of depression: A systematic review and meta-analysis. JAMA Psychiatry, 79(6), 550–559. https://doi.org/10.1001/jamapsychiatry.2022.0609",
  "Prokhorenkova, L., Gusev, G., Vorobev, A., Dorogush, A. V., & Gulin, A. (2018). CatBoost: Unbiased boosting with categorical features. In Advances in Neural Information Processing Systems 31 (pp. 6638–6648) [쪽수 확인 필요]. https://proceedings.neurips.cc/paper_files/paper/2018/hash/14491b756b3a51daac41c24863285549-Abstract.html",
  "Ross, C. E., & Mirowsky, J. (2006). Sex differences in the effect of education on depression: Resource multiplication or resource substitution? Social Science & Medicine, 63(5), 1400–1413. https://doi.org/10.1016/j.socscimed.2006.03.013",
  "Schuch, F. B., Vancampfort, D., Firth, J., Rosenbaum, S., Ward, P. B., Silva, E. S., Hallgren, M., Ponce De Leon, A., Dunn, A. L., Deslandes, A. C., Fleck, M. P., Carvalho, A. F., & Stubbs, B. (2018). Physical activity and incident depression: A meta-analysis of prospective cohort studies. American Journal of Psychiatry, 175(7), 631–648. https://doi.org/10.1176/appi.ajp.2018.17111194",
  "van den Goorbergh, R., van Smeden, M., Timmerman, D., & Van Calster, B. (2022). The harm of class imbalance corrections for risk prediction models: Illustration and simulation using logistic regression. Journal of the American Medical Informatics Association, 29(9), 1525–1534. https://doi.org/10.1093/jamia/ocac093",
  "VanderWeele, T. J., & Knol, M. J. (2014). A tutorial on interaction. Epidemiologic Methods, 3(1), 33–72. https://doi.org/10.1515/em-2013-0005",
  "von Elm, E., Altman, D. G., Egger, M., Pocock, S. J., Gøtzsche, P. C., Vandenbroucke, J. P., & STROBE Initiative. (2007). The Strengthening the Reporting of Observational Studies in Epidemiology (STROBE) statement: Guidelines for reporting observational studies. PLoS Medicine, 4(10), e296. https://doi.org/10.1371/journal.pmed.0040296",
  "World Health Organization. (2020). WHO guidelines on physical activity and sedentary behaviour. World Health Organization. https://www.who.int/publications/i/item/9789240015128",
  "Zhang, Y.-B., Chen, C., Pan, X.-F., Guo, J., Li, Y., Franco, O. H., Liu, G., & Pan, A. (2021). Associations of healthy lifestyle and socioeconomic status with mortality and incident cardiovascular disease: Two prospective cohort studies. BMJ, 373, n604. https://doi.org/10.1136/bmj.n604",
  "Zhao, Y., Yang, L., Sahakian, B. J., Langley, C., Zhang, W., Kuo, K., Li, Z., Gan, Y., Li, Y., Zhao, Y., Yu, J., Feng, J., & Cheng, W. (2023). The brain structure, immunometabolic and genetic mechanisms underlying the association between lifestyle and depression. Nature Mental Health, 1(10), 736–750. https://doi.org/10.1038/s44220-023-00120-1",
];

// ---------------------------------------------------------------- 블록 쌓기: col2(...)는 2단 본문, col1(...)은 1단(표·그림·첫 쪽)
const BLOCKS = [];
const push = (cols, items, newPage = false, plain = false) => {
  const last = BLOCKS[BLOCKS.length - 1];
  if (last && last.cols === cols && !newPage && !!last.plain === plain) last.children.push(...items);
  else BLOCKS.push({ cols, newPage, plain, children: [...items] });
};
const col2 = (...items) => push(2, items.flat());
const col1 = (...items) => push(1, items.flat());
const onePage = (...items) => push(1, items.flat(), true);
const plainPage = (...items) => push(1, items.flat(), true, true); // 표지·검토 요청: 머리글·쪽 번호 없음
const col2New = (...items) => push(2, items.flat(), true); // 본문 첫 쪽(제목·초록 쪽 다음 쪽부터)

const TITLE = "운동 및 생활요인 조합과 성인 우울 증상의 관련성: 소득 계층 간 차이와 경제적 역전점";
const SUB = "— 2025년 지역사회건강조사 자료를 이용하여 —";
const ETITLE = "Exercise–Lifestyle Combinations and Depressive Symptoms Among Korean Adults: Differences by Income Level and Economic Reversal Points";
const AUTHORS = "김대영 · 이예람 · 정승엽 · 채연지 · 최재훈";
const AFFIL = "한국외국어대학교 글로벌스포츠산업학부";
const RUNNING_ODD = "운동 및 생활요인 조합과 성인 우울 증상의 관련성";
const RUNNING_EVEN = "한국외국어대학교 글로벌스포츠산업학부. 2026, 스포츠융합산업프로젝트실습 최종 연구논문";

// ================================================================ 표지(머리글·쪽 번호 없음)
plainPage(
  para([""], { before: 2600 }),
  center([{ t: "운동 및 생활요인 조합과", b: true, font: TITLE_FONT, size: 40 }], { line: 300, after: 60 }),
  center([{ t: "성인 우울 증상의 관련성", b: true, font: TITLE_FONT, size: 40 }], { line: 300, after: 200 }),
  center([{ t: "소득 계층 간 차이와 경제적 역전점", font: TITLE_FONT, size: 28 }], { after: 120 }),
  center([{ t: SUB, font: HEAD_FONT, size: 22 }], { after: 360 }),
  center([{ t: ETITLE, i: true, size: 20 }], { after: 2400, line: 280 }),
  center([{ t: "스포츠융합산업프로젝트실습", font: HEAD_FONT, size: 22 }], { after: 80 }),
  center([{ t: "담당 교수: 이승필 교수", font: HEAD_FONT, size: 22 }], { after: 600 }),
  center([{ t: AFFIL, font: HEAD_FONT, size: 22 }], { after: 120 }),
  center([{ t: AUTHORS, b: true, font: HEAD_FONT, size: 24 }], { after: 0 }),
);

// ================================================================ 검토 요청 사항(초안 전용)
if (DRAFT) {
  plainPage(
    center([{ t: "검토 요청 사항", b: true, font: HEAD_FONT, size: 30 }], { after: 80 }),
    center([{ t: "스포츠융합산업프로젝트실습 · 최종 발표 전 검토용 초안", font: HEAD_FONT, size: 18, color: "404040" }], { after: 200 }),
    P([{ t: "이 원고는 중간 프로포절(2026년 10월 29일) 피드백(스포츠 관련성 강화, PHQ-9 5점 기준)을 반영한 원고에, 12월 3일 회의에서 주신 피드백을 반영한 수정본입니다. 항목별로 반영한 내용과 원고의 위치를 정리하였습니다." }], { after: 120 }),
    H2("12월 3일 피드백 반영 사항"),
    item("1.", [{ t: "제목 수정", b: true }, " → ", HL("[수정 제목 확정 후 기재]"), " 현재 제목: 운동 및 생활요인 조합과 성인 우울 증상의 관련성: 소득 계층 간 차이와 경제적 역전점."]),
    item("2.", [{ t: "장 구성 순서", b: true }, " → 연구모형을 독립된 장으로 분리하여 Ⅰ 서론 → Ⅱ 이론적 배경 및 연구 가설 → Ⅲ 연구모형 → Ⅳ 연구방법(자료·대상, 변수, 분석 방법) → Ⅴ 연구결과 → Ⅵ 논의 → Ⅶ 결론 및 제언 순으로 바꾸었습니다."]),
    item("3.", [{ t: "연구모형을 설득력 있게 제시", b: true }, " → 9개 지표에서 30개 조합을 만들고, 조합마다 네 집단(00·10·01·11)을 비교해 우울 증상과의 관련을 보는 분석 흐름이 그림 하나로 보이도록 다시 그렸습니다. 조절변수(H3a), 통제변수, 보조 분석(H1·H3b·H4)의 위치도 표시하였습니다(Ⅲ장, 〈그림 1〉)."]),
    item("4.", [{ t: "경제 수준을 조절변수로 둔 설계", b: true }, ` → 그대로 유지하였습니다. 균등화 소득 하위 20%와 상위 20%를 비교하였고, 걷기 + 사회적 연결의 관련은 하위 20%에서 ${abs(p2w.contrast)}%p 더 컸습니다(Holm p ${pv(p2w.p_holm)}). 나머지 세 운동 + 사회적 연결 조합은 보정 후 유의하지 않아 H3a는 이 조합에 한해 지지로 판정하였습니다(Ⅴ장 3절).`]),
    item("5.", [{ t: "통제변수 제외 검토(조절변수와 중복)", b: true }, " → 검토 결과 유지하였습니다. 통제변수를 빼면 연령·질병·경제 상황의 차이가 조합의 관련으로 섞여 결과를 해석하기 어렵기 때문입니다. 대신 조절변수와 겹치지 않게 하였습니다. 소득 집단별 분석(H3a)에서는 집단 안에서 소득이 일정하여 소득 항이 빠지고, 경제적 역전점 분석(H3b)에서는 경제 변수를 조정하지 않았습니다(Ⅳ장 3절)."]),
    item("6.", [{ t: "독립변수를 조합으로 만든 이유(연구 핵심)", b: true }, " → 두 지표씩 짝지은 이유(네 집단으로 단독 충족과 함께 충족을 구분, 세 지표 이상은 집단이 잘게 나뉘고 비교 수가 크게 늘어남), 30개 조합의 구성(운동 + 일반 20개, 일반 + 일반 10개), 운동끼리 6개 조합을 뺀 이유를 설명하였습니다(Ⅳ장 3절 1))."]),
    item("7.", [{ t: "기존 연구의 조합 사용 여부", b: true }, " → 선행 결합 연구는 충족한 생활요인의 개수를 합산하는 방식이었고(Zhao et al., 2023), 어떤 요인끼리 짝지을 때 관련이 큰지는 비교하지 않았습니다. 본 연구는 두 노출의 네 집단 비교 틀(VanderWeele & Knol, 2014)을 운동과 생활요인의 짝에 적용하였습니다(Ⅱ장 2절)."]),
    item("8.", [{ t: "운동 4개·생활요인 5개의 선정 근거", b: true }, " → 운동 지표는 신체활동·운동 종류별 우울 연구와 WHO 권고(Ⅱ장 1절), 생활요인은 우울 관련 생활 영역(Zhao et al., 2023)과 국민건강증진종합계획의 건강생활 실천 분야에 근거하였습니다(Ⅱ장 2절). 지표별 정의와 충족률은 〈표 1〉에 정리하였습니다."]),
    item("9.", [{ t: "이상적 모형과 제한된 자료", b: true }, " → 이론상 포함할 영역(좌식행동, 체육시설 이용 등) 가운데 지역사회건강조사에 문항이 없는 것은 측정하지 못했음을 밝혔습니다. 그리고 이 자료에서 측정할 수 있는 지표를 추출해 가설을 검증한 과정을 제시하였습니다(Ⅳ장 2절, Ⅵ장 한계)."], { after: 160 }),
    H2("추가로 의견을 부탁드리는 부분"),
    item("①", [{ t: "가설 판정", b: true }, ": H1~H4의 지지·기각 판정(〈표 5〉)이 결과에 비추어 적절한지."]),
    item("②", [{ t: "예측 모델(H4)의 위치", b: true }, ": 본문에 둘지, 부록으로 옮겨 조합·형평성 분석에 집중할지."], { after: 200 }),
    P([{ t: "원고의 수치는 모두 분석 코드에서 자동으로 옮겨 적었으며, 원자료와 개인 단위 결과는 이용 규정에 따라 공개하지 않습니다.", size: SZ.note, color: "404040" }], { noIndent: true }),
  );
}

// ================================================================ 첫 쪽(1단): 제목·저자·초록
onePage(
  center([{ t: "운동 및 생활요인 조합과 성인 우울 증상의 관련성:", b: true, font: TITLE_FONT, size: SZ.title }], { before: 400, after: 40, line: 320 }),
  center([{ t: "소득 계층 간 차이와 경제적 역전점", b: true, font: TITLE_FONT, size: SZ.title }], { after: 80, line: 320 }),
  center([{ t: SUB, font: HEAD_FONT, size: SZ.etitle }], { after: 120 }),
  center([{ t: ETITLE, i: true, size: SZ.etitle }], { after: 200, line: 280 }),
  center([{ t: AUTHORS, b: true, size: SZ.author }], { after: 40 }),
  center([{ t: AFFIL, size: 18 }], { after: 240 }),
);
const absPara = (label, parts) => para([{ t: label, b: true, font: HEAD_FONT, size: SZ.abs }, ...[].concat(parts).map((p) => (typeof p === "string" ? { t: p, size: SZ.abs } : { ...p, size: SZ.abs }))],
  { noIndent: true, indent: { left: 400, right: 400 }, line: 270, after: 60 });
col1(
  center([{ t: "국문초록", b: true, font: HEAD_FONT, size: 20 }], { after: 80 }),
  absPara("목적: ", "운동은 우울 증상과 관련된 대표적인 생활요인이지만 실제로는 다른 생활습관과 함께 실천된다. 이 연구는 운동을 어떤 생활요인과 함께할 때 우울 증상 유병률이 낮은지, 그 관련이 경제적으로 불리한 집단에서 더 큰지를 검토하였다."),
  absPara("방법: ", `2025년 지역사회건강조사 성인 ${n0(y5.n)}명을 분석한 횡단면 연구이다. 주 결과는 PHQ-9 5점 이상(가중 ${pct(y5.weighted_pct)})이다. 운동 요인 4개와 일반 생활요인 5개로 만든 1:1 조합마다 조사설계 로지스틱 회귀로 조정 유병률을 추정하였다. 가구 단위로 나눈 탐색 세트에서 후보와 패턴을 찾고 확인 세트에서 검정하였다. H2a의 기존 양측 p값 20개에 추가 Holm 보정을 적용하고, H2b 후보와 H3a 소득 차이는 별도 검정군으로 보정하였다.`),
  absPara("결과: ", `확인 세트의 운동·일반 생활요인 20개 조합 모두 추가 Holm 보정 후 유의하였다(최대 p = ${f(h2aMaxP, 6)}). 걷기와 사회적 연결을 함께 충족한 집단의 조정 유병률은 ${pct(ws.p11)}로 둘 다 충족하지 않은 집단(${pct(ws.p00)})보다 ${abs(ws.joint)}%p 낮았고, 이 차이는 소득 하위 20%에서 ${abs(p2w.value_1)}%p, 상위 20%에서 ${abs(p2w.value_2)}%p였다(차이 ${neg(p2w.contrast)}%p, Holm p ${pv(p2w.p_holm)}). 운동이 포함된 조합은 전체 표본의 조정 유병률 차이에 따른 탐색적 순위로는 30개 중 최고 ${bestSportPair.rank_all}위였으나, 소득 계층 간 차이로는 상위 7개 중 ${nSportTop7}개를 차지하였다. 생활요인을 5개 이상 충족한 소득 하위 집단은 생활요인이 적은 상위 집단보다 유병률이 낮았다(역전). H3a는 탐색에서 발견해 확인한 걷기+사회적 연결 조합에 한해 지지되었다. 교차 예측 AP는 무작위 기준보다 높고 해당 결과 전용 모델보다 유의하게 낮았으며, SHAP 상위 10개 중 7개 중복은 기술적 관찰로서 H4a를 탐색적으로 지지하였다.`),
  absPara("결론: ", "운동을 포함한 조합의 전체 표본 순위는 탐색적 비교이며, 운동 특이적 시너지는 확인되지 않았다. 걷기와 사회적 연결 조합의 조정 유병률 차이는 소득 하위층에서 더 컸다. 이는 취약계층을 고려한 프로그램의 연구 필요성을 시사하지만, 운동 추가의 인과효과나 건강 격차 축소 효과를 입증하지는 않는다."),
  absPara("주요어: ", "우울 증상, 운동, 걷기, 사회적 연결, 건강 형평성, 지역사회건강조사"),
);

// ================================================================ Ⅰ. 서론 (제목·초록 쪽 다음 쪽부터 2단)
col2New(
  H1("Ⅰ. 서론"),
  P("우울은 단일 원인보다 신체·심리·사회·경제적 조건이 함께 관련되는 복합 현상이다(Engel, 1977). 신체활동은 그중 바꿀 수 있는 대표 요인으로, 우울 발생 위험 감소와 일관되게 관련되며(Schuch et al., 2018), 활동이 거의 없는 상태에서 조금 늘릴 때 위험 감소가 가장 크다(Pearce et al., 2022)."),
  P("그러나 운동은 혼자 실천되지 않는다. 사람들은 흡연·음주·식생활·사회적 관계 같은 다른 생활습관과 함께 운동을 하거나 하지 않는다. 건강 생활요인을 많이 실천할수록 우울 위험이 낮다는 결합 연구(Zhao et al., 2023)는 있으나, 운동을 어떤 생활요인과 함께할 때 우울 증상과의 관련이 큰지를 직접 비교한 연구는 드물다."),
  P("또한 사회경제적 지위가 낮을수록 우울이 흔하다(Lorant et al., 2003). 같은 생활요인의 조합이라도 그 관련이 경제 수준에 따라 다르다면, 스포츠 프로그램과 공중보건 정책의 우선 대상에 관한 연구에 참고할 수 있다. 이 연구는 한국 성인 대표 표본을 이용해 다음 네 가지 연구 질문에 답하고자 한다."),
  item("RQ1.", "어느 생활 영역이 우울 증상과 관련되는가?"),
  item("RQ2.", "운동은 어떤 생활요인과 함께할 때 우울 증상과의 관련이 큰가?"),
  item("RQ3.", "운동 및 생활요인 조합의 관련은 경제적으로 불리한 집단에서 더 큰가? 생활요인을 충분히 실천하면 불리 집단의 유병률이 유리 집단보다 낮아지는가?"),
  item("RQ4.", "생활 정보로 학습한 예측 모델은 PHQ-9가 아닌 우울 지표에도 적용되며, 운동 조합 정보를 강조하면 예측이 나아지는가?", { after: 80 }),
);

// ================================================================ Ⅱ. 이론적 배경
col2(
  H1("Ⅱ. 이론적 배경 및 연구 가설"),
  H2("1. 운동·신체활동과 우울"),
  P("전향적 코호트 연구를 종합한 메타분석에서 신체활동은 연령과 지역에 관계없이 우울 발생 위험 감소와 관련되었다(Schuch et al., 2018). 신체활동량과 우울 위험의 관계는 곡선형으로, 권고량의 절반 수준만 실천해도 위험 감소의 상당 부분이 나타났다(Pearce et al., 2022). 운동 종류별로는 걷기·조깅·요가·근력운동이 우울 증상을 줄였고(Noetel et al., 2024), 근력운동만 모은 메타분석에서도 중간 크기의 감소가 있었다(Gordon et al., 2018). 세계보건기구는 성인에게 주 150~300분의 중강도 유산소 활동과 주 2일 이상의 근력운동을 권고한다(World Health Organization, 2020)."),
  P("본 연구는 신체활동과 우울의 관련성, 운동 종류별 근거 및 유산소 활동과 근력운동을 함께 권고하는 틀을 바탕으로 걷기·중강도 이상 유산소·근력운동을 구분하였다. 걷기는 걷기·조깅을 포함한 운동의 근거(Noetel et al., 2024), 유산소 신체활동은 활동량과 우울 위험의 관련성(Schuch et al., 2018; Pearce et al., 2022), 근력운동은 저항성 운동의 독자적인 연구 근거(Gordon et al., 2018)에 대응한다. 다만 선행연구는 영역 선정의 근거이며, 본 연구의 이분형 충족 기준 자체를 우울 예방의 임계값으로 입증하는 것은 아니다. 네 번째 지표인 신체활동 권고 충족은 유산소성 활동과 근력운동을 함께 보는 연구용 파생 지표이다. 별개의 운동 종류를 뜻하지 않으며, 구체적인 산출식과 측정 한계는 Ⅳ장 2절에 제시하였다."),
  H2("2. 건강 생활요인의 결합"),
  P("우울과 관련된 생활요인은 신체활동 외에도 흡연, 음주, 식생활, 수면, 좌식행동, 사회적 연결이 있다. Zhao 등(2023)은 이들 7개 생활요인의 건강 기준 충족 여부를 합산한 0~7점 점수와 우울 발생의 관련성을 분석하였다. 이 연구는 여러 생활 영역을 함께 살펴보고 누적 충족 정도를 분석하는 근거로 사용한다. 그러나 확인한 원문의 합산 점수 분석은 특정 운동 지표와 개별 생활요인을 두 개씩 짝지어 비교하는 설계와 다르므로, 본 연구의 1:1 조합 설계를 그대로 적용한 선행연구로 인용하지 않는다."),
  P("본 연구의 조합 분석은 ‘몇 개를 충족하는가’와 구분하여 ‘운동과 어떤 생활요인이 함께 충족될 때 우울 증상 유병률이 낮은가’를 묻는다. 두 요인의 동시 충족과 낮은 유병률의 관련성은 각 요인의 관련성이 더해진 결과일 수 있으므로, 결합 감소와 시너지를 구분해야 한다. VanderWeele와 Knol(2014)은 두 이진 노출의 네 집단을 이용하여 결합 관련성과 가법·승법 척도의 상호작용을 구분하는 방법을 설명한다. 본 연구에서는 이를 가법 척도에서 단독 충족 대비의 합을 넘는 추가 차이를 평가하는 방법론적 근거로 사용한다. 이 방법론이 운동과 생활요인의 특정 조합에 시너지가 있음을 실증한 근거이거나, 생활요인을 반드시 두 개만 분석해야 한다는 근거는 아니다. 두 요인 설계는 본 연구의 짝 비교 목적과 해석·추정상의 고려에 따른 선택이다."),
  P("일반 생활요인의 선정 틀은 Zhao 등(2023)의 우울 관련 7개 생활 영역과 국민건강증진종합계획(HP2030)의 건강생활 실천 5개 분야를 합친 8개 영역이다(보건복지부, 2026). 흡연·음주·식생활·사회적 연결은 선행연구의 영역에 대응하고, 구강위생은 HP2030의 구강건강 분야를 반영해 추가하였다. 이때 구강위생의 포함 근거는 건강증진 분야의 포괄성이며, 현재 검토한 문헌만으로 칫솔질의 독립적인 우울 예방 효과가 입증되었다고 보지는 않는다."),
  P("본 연구는 선행연구의 생활 영역을 지역사회건강조사에서 관찰할 수 있는 지표로 대응시켰으며, 원 연구의 문항과 충족 기준을 모두 그대로 재현한 것은 아니다. 구체적인 선정 조건, 조작적 정의 및 제외 영역은 Ⅳ장 2절에 제시하였다."),
  H2("3. 사회경제적 불리와 생활요인: 자원 대체와 근본 원인"),
  P("자원 대체 가설은 다른 자원이 부족한 집단에서 하나의 자원이 건강에 주는 이점이 더 크다고 본다(Ross & Mirowsky, 2006). 이에 따르면 건강한 생활습관의 이점은 경제적으로 불리한 집단에서 더 클 수 있다. 반면 근본 원인 이론은 사회경제적 조건이 개별 위험요인을 바꾸어도 건강 격차를 재생산한다고 보아(Link & Phelan, 1995), 생활습관만으로는 격차가 해소되지 않을 가능성을 시사한다. 영국과 미국의 코호트에서는 사회경제적 지위와 건강 생활습관이 사망·심혈관질환과 각각 관련되었으나 생활습관이 격차를 일부만 설명하였다(Zhang et al., 2021)."),
  H2("4. 연구 가설"),
  P("이상의 논의를 바탕으로 다음 가설을 설정하였다. H2b는 운동의 특이성을 묻는 탐색적 가설이며, H3a의 구체적 조합(걷기 + 사회적 연결)은 탐색 세트에서 정하고 확인 세트에서 검정하였다(Ⅳ장 3절)."),
  item("H1.", "인구·경제·신체건강·건강행태·사회관계·생활환경·의료접근 영역은 각각 다른 영역과 독립적으로 우울 증상과 관련될 것이다."),
  item("H2a.", "운동 요인과 일반 생활요인을 함께 충족한 집단은 둘 다 충족하지 않은 집단보다 우울 증상 유병률이 낮을 것이다."),
  item("H2b.", "일반 생활요인 가운데 운동과 결합할 때 다른 생활요인과 결합할 때보다 시너지가 큰 요인이 있을 것이다."),
  item("H3a.", "운동 및 생활요인 조합의 우울 증상 감소는 경제적으로 불리한 집단에서 더 클 것이다(자원 대체)."),
  item("H3b.", "불리 집단도 건강 생활요인을 충분히 실천하면 생활요인이 적은 유리 집단보다 우울 증상 유병률이 낮아지는 역전점이 있을 것이다."),
  item("H4a.", "생활 정보로 학습한 예측 모델은 PHQ-9가 아닌 우울 지표도 무작위보다 잘 예측하고, 두 지표에서 비슷한 예측 기여 변수를 사용할 것이다."),
  item("H4b.", "운동 조합 정보를 강조하면 예측 성능이 향상될 것이다.", { after: 80 }),
);

// ================================================================ Ⅲ. 연구모형
// 핵심 모형은 전폭 별도 쪽에 배치한다. 그림의 가로·세로 비율은 figure()가 유지한다.
onePage(
  H1("Ⅲ. 연구모형"),
  P("연구모형은 〈그림 1〉과 같다. 운동 관련 지표 4개와 일반 생활요인 5개에서 운동+일반 20개와 일반+일반 10개, 총 30개 조합을 구성하고 운동끼리의 6개 조합은 제외하였다. 각 조합은 00(모두 미충족), 10(A만 충족), 01(B만 충족), 11(모두 충족)의 네 집단으로 비교한다. 운동+일반 조합에서는 A가 운동 지표이고 B가 일반 생활요인이다.", { line: 260 }),
  P("H2a는 11과 00의 조정 유병률 차이, H2b는 운동과 특정 생활요인의 가법 상호작용에서 그 생활요인과 다른 일반 생활요인들의 평균 가법 상호작용을 뺀 운동 특이적 대비를 검정한다. H3a는 균등화 소득 하위·상위 20%에서 조합 관련성이 다른지를 비교하며 공변량 조정과 구분된다. H1 영역별 예측 기여, H3b 생활요인 개수와 경제적 역전점, H4 우울 지표 간 예측 비교 및 운동 조합 정보의 추가 기여는 별도 분석이다. 그림의 화살표는 인과효과를 뜻하지 않는다.", { line: 260 }),
  ...figure({ file: "v5/fig_model.png", title: "연구모형", widthIn: 6.6 }),
);

// ================================================================ Ⅳ. 연구방법
col2New(
  H1("Ⅳ. 연구방법"),
  H2("1. 연구 자료와 대상"),
  P(`2025년 지역사회건강조사 원시자료(질병관리청, 2025)에서 PHQ-9 총점을 산출할 수 있는 만 19세 이상 성인 ${n0(y5.n)}명을 분석하였다. 조사설계 회귀분석에 층, 집락(조사지점), 개인 가중치를 반영하였다(Lumley, 2004). 표본은 가구 단위로 탐색 세트(184,762명)와 확인 세트(46,528명)로 나누었으며, 보고는 STROBE 지침(von Elm et al., 2007)을 따랐다.`),
  H2("2. 변수"),
  P(`종속변수는 PHQ-9 총점 5점 이상(경도 이상 우울 증상; Kroenke et al., 2001)이다. 결과의 견고성을 보기 위해 PHQ-9와 다른 문항인 최근 1년 우울감 경험과, 기존 기준인 PHQ-9 10점 이상을 확인용 결과로 썼다. 세 지표의 가중 유병률은 ${pct(y5.weighted_pct)}, ${pct(ym.weighted_pct)}, ${pct(y10.weighted_pct)}였다.`),
  P("조합 분석의 독립변수는 충족 여부를 0과 1로 나타낸 운동 관련 지표 4개와 일반 생활요인 5개이다(〈표 1〉). 일반 생활요인은 건강행동과 사회적 관계를 포괄한다. 선정 기록에서는 개인 행동의 수정 가능성을 기준으로 삼았으나, 실제 사회적 연결 지표에는 연락·참여 행동뿐 아니라 1인 가구 여부라는 사회적 관계 및 생활환경적 특성도 포함된다. 따라서 다섯 지표를 모두 개인이 선택하거나 바꿀 수 있는 행동으로 해석하지 않는다. Ⅱ장에서 정한 생활 영역에 지침서 지표·공중보건 권고 또는 선행연구의 구성 규칙을 대응시켰다. 또한 영역당 대표 지표 1개를 선정하고, PHQ-9와 개념이 겹치는 증상근접 변수는 주 분석에서 분리하였다. 대표 지표 1개는 원시 문항 1개만을 뜻하지 않으며, 사회적 연결처럼 복수 문항으로 구성할 수 있다."),
  P("운동 관련 지표 중 걷기는 걷기 일수·시간(phb_01z1, phb_02z1, phb_03z1)에 지침서의 걷기 실천 기준(ph_b0200)을 적용하였다. 중강도 이상 유산소는 고강도·중강도 활동의 일수·시간(pha_04z1~pha_09z1)에 지침서 기준(ph_a0500)을 적용하였다(질병관리청, 2025). 근력운동은 pha_19z1의 일수 코드로 주 2일 이상을 판정하였다. 이는 WHO의 빈도 권고를 참고한 것이며, 강도와 주요 근육군의 사용 여부까지 측정하지는 못한다. 걷기·유산소 지표는 일수만으로 미충족을 판정할 수 있는 경우 시간을 요구하지 않고, 충분한 일수인데 시간이 무효이면 결측으로 두었다. 논리합은 한 지표가 충족이면 다른 지표가 결측이어도 충족으로 판정할 수 있으며, 권고 충족은 유산소성 활동의 판정과 근력운동 판정이 모두 유효할 때만 산출하였다. 신체활동 권고 충족은 별도 조사 문항이나 공식 지표가 아니라, 앞의 지표로 계산한 ‘(걷기 실천 또는 중강도 이상 유산소 실천) 그리고 근력운동 주 2일 이상’이다. 걷기 강도와 주간 총 활동량에 따른 WHO 권고를 그대로 판정한 지표는 아니며, 지역사회건강조사 문항은 업무 중 활동을 포함하므로 여가 운동만을 분리할 수도 없다."),
  P("흡연 영역은 현재 행동의 수정 가능성을 반영하기 위해 Zhao 등(2023)의 평생 비흡연 대신 담배제품 현재 미사용을 사용하였다. 궐련 현재흡연과 궐련형·액상형 전자담배 사용을 지침서 정의로 판정한 뒤, 두 분류 모두 현재 사용에 해당하지 않으면 충족으로 보았다. 궐련 현재흡연 분류는 평생 5갑 이상이라는 조건을 포함하므로, 이 지표를 모든 담배 사용의 완전한 부재와 동일시하지 않는다. 궐련·전자담배 분류 중 하나라도 결측이면 이 지표도 결측으로 두었다. 음주 영역은 지침서의 고위험음주(dr_a0500: 주 2회 이상이면서 1회 남성 7잔·여성 5잔 이상)에 해당하지 않는 경우이다. 이 지표에는 비음주자와 고위험음주 기준 미해당 음주자가 함께 포함되며, 음주량을 줄이는 행동이나 절주 실천 자체를 측정하지 않는다. 또한 원 연구의 음주량 기준을 그대로 재현한 것이 아니다. 아침식사 문항의 유효 응답 중 주 5~7회는 충족, 나머지 빈도는 미충족이며 무효 응답은 결측으로 두었다. 식생활 영역은 식품군 섭취 문항이 없어 아침식사 빈도(nua_01z2)의 주 5회 이상을 대리 지표로 사용하였다. 따라서 식사의 질이나 건강한 식생활 전반을 충족한다는 의미로 해석하지 않는다."),
  P("사회적 연결은 Zhao 등(2023)의 사회적 고립 지수에 대응시켜 구성하였다. 1인 가구(fma_19z3), 친척·친구 모두 월 1회 이하 연락(enb_01z1, enb_03z1), 이웃 경조사 비참여(ena_01b1)를 각각 1점으로 합산하고, 고립 지수 0~1점이면 연결로 분류하였다. 친척과 친구의 연락 빈도는 둘 다 유효할 때 코드의 최댓값이 2 이하(각각 월 1회 이하)이면 1점, 어느 한쪽이라도 월 1회보다 잦으면 0점으로 판정하였다. 둘 중 하나라도 결측이면 연락 부족 항목을 결측으로 두었다. 경조사 참여는 ‘예’(1)를 0점, ‘아니오’(2)와 ‘모름’(9)을 1점으로 처리하고, 응답거부(7) 등 유효하지 않은 응답은 결측으로 두었다. 세 구성항목 중 하나라도 결측이면 고립 지수와 사회적 연결 지표도 결측 처리하였다. 원 연구의 여가·사회활동 항목을 이웃 경조사 참여로 대응한 것이므로 측정 내용이 동일하지 않다."),
  P("구강위생은 HP2030 구강건강 분야와 지침서의 실천 지표에 근거해 저녁식사 후 또는 잠자기 전 칫솔질(ord_01f3)을 사용하였다. ‘어제 저녁식사 또는 잠을 자지 않음’은 미실천이 아닌 해당 없음으로 결측 처리하였다."),
  P("수면은 PHQ-9 수면 문항과 개념이 겹치는 증상근접 변수이므로 주 분석에서 제외하였다. 생활요인 개수 점수에서는 주중 수면시간(mtc_17z1) 7~9시간(양 끝 포함)을 충족 지표로 추가한 민감도 분석을 수행하였다. 수면시간 결측은 미충족이 아닌 결측으로 유지하였다. 이 분석은 신체활동 권고 충족과 일반 생활요인 5개에 수면을 더한 0~7점 분석이며, 경제적 역전점 분석에서 사용한 이전 정의 7개 요인의 민감도 분석과는 구분된다. 좌식행동은 이론적 선정 틀에는 포함되지만 2025년 조사에 해당 문항이 없어 측정하지 못하였다. 같은 이유로 체육시설·동호회 이용을 별도 운동 지표로 구성하지 못하였다. 이웃 신뢰와 동네 안전은 개인 생활행동이 아닌 사회·환경 맥락으로 분류하여 일반 생활요인 조합에서 제외하였다. 따라서 다섯 생활요인은 우울 관련 생활 영역 전체를 빠짐없이 측정한 집합은 아니다."),
  P("조절변수는 경제 수준으로, 가구원 수를 반영한 균등화 소득의 가중 5분위에서 하위 20%와 상위 20%를 비교하였다(보조 지표: 기초생활수급, 가구 식품 불안정). 통제변수는 인구(연령, 성별, 교육, 혼인, 세대유형), 경제(소득, 수급, 식품안정성, 직업), 신체건강(BMI, 인지 체형, 고혈압, 당뇨, 골다공증, 구강건강, 저작불편, 낙상, 사고) 변수이다."),
);
col1(table({
  title: "독립변수(충족 지표 9개)의 정의",
  head: ["구분", "지표", "충족 기준", "충족률(전체 / 소득 하위 / 상위)"],
  rows: [...SPORTS.map((k) => ["운동", SPORT[k], {
    walk: "주 5일 이상, 1일 30분 이상 걷기", aerobic: "고강도 주 3일×20분 이상 또는 중강도 주 5일×30분 이상",
    strength: "근력운동 주 2일 이상", pa_guide: "(걷기 또는 중강도 이상 유산소) 그리고 근력운동" }[k],
    `${f(PV(k)["전체"], 1)} / ${f(PV(k)["소득 하위 20%"], 1)} / ${f(PV(k)["소득 상위 20%"], 1)}`]),
  ...LIVES.map((k) => ["일반 생활요인", LIFE[k], {
    tobacco: "지침서상 궐련 현재흡연·전자담배 현재 사용 모두 해당하지 않음", alcohol: "지침서 고위험음주 기준에 해당하지 않음", breakfast: "아침식사 주 5회 이상",
    social: "1인 가구, 친척·친구 모두 월 1회 이하 연락, 이웃 경조사 비참여(모름 포함) 중 0~1개", brushing: "저녁식사 후 또는 잠자기 전 칫솔질" }[k],
    `${f(PV(k)["전체"], 1)} / ${f(PV(k)["소득 하위 20%"], 1)} / ${f(PV(k)["소득 상위 20%"], 1)}`])],
  widths: [1.3, 2.4, 4.2, 2.3],
  note: "충족률은 가중 비율(%). 소득은 균등화 소득의 가중 5분위. 걷기·중강도 이상 유산소는 지침서 공식 지표이며, 신체활동 권고 충족은 세 운동 지표를 결합한 연구용 파생 지표이다. 사회적 연결은 고립 지수를 KCHS 문항으로 대응한 지표, 아침식사는 식생활의 대리 지표이다. 생활요인 개수는 운동을 중복 합산하지 않고 신체활동 권고 충족과 일반 생활요인 5개만 센다(0~6개).",
}));
col2(
  H2("3. 분석 방법"),
  H3("1) 조합 분석(H2)"),
  P("조합은 두 지표씩 짝지은 1:1 비교로 구성하였다. 연구 목적은 생활요인 전체의 최적 묶음을 찾는 것이 아니라, 운동과 함께 볼 일반 생활요인의 짝을 비교하고 운동이 포함되지 않은 조합과도 비교하는 것이다. 두 이진 지표는 네 집단으로 표현할 수 있어, 어느 한쪽만 충족했을 때와 함께 충족했을 때의 관련성을 구분하고 두 단독 대비의 합을 넘는 차이가 있는지 해석하기 쉽다. 세 지표 이상도 분석할 수 있으나, 여러 단독·상호작용 항을 함께 해석해야 하므로 본 연구의 주 비교에서는 다루지 않았다."),
  P("통계적 비교에서는 조합마다 지표 수를 두 개로 맞추고 동일한 조정변수 체계와 유병률 차이(%p)를 사용하였다. 이는 두 지표 조합과 세 지표 조합을 섞어 비교할 때 생기는 충족 지표 수의 차이를 줄이기 위한 것이다. 다만 두 지표로 구성했다는 사실만으로 집단 특성이나 실천 부담까지 같아지는 것은 아니다. 특히 신체활동 권고 충족과 사회적 연결은 복수 항목을 결합한 지표이므로, 1:1은 실제 행동 두 가지만을 뜻하지 않는다. 건강 생활요인을 얼마나 많이 충족하는가에 대한 관련성은 별도의 개수 분석(신체활동 권고 충족과 일반 생활요인 5개, 0~6개)으로 평가하였다."),
  P("표본 크기 측면에서도 두 이진 지표의 네 집단은 세 이진 지표의 여덟 집단보다 세분화가 적다. 특히 탐색·확인 세트와 소득 등 하위집단으로 나누면 전체 표본이 크더라도 일부 충족 조합의 관측치와 우울 증상 사례가 적어질 수 있다. 세 지표 이상으로 확장하면 이런 희소 집단과 추정 불확실성의 위험뿐 아니라 비교할 조합 수도 늘어난다. 예를 들어 9개 지표에서 제외 규칙 없이 세 개씩 고르면 84개 조합이다. 따라서 두 지표 설계는 집단 세분화와 다중비교의 부담을 제한하기 위한 선택이며, 모든 집단의 표본 크기나 검정력이 충분하다는 보장을 뜻하지 않는다."),
  P("주 비교는 운동 관련 지표 4개와 일반 생활요인 5개를 교차한 20개 조합과, 일반 생활요인 5개에서 서로 다른 두 개를 고른 10개 조합으로 총 30개이다. 앞의 20개는 운동의 짝에 따른 결합 감소 차이를, 뒤의 10개는 운동이 없는 조합에서도 비슷하거나 더 큰 관련성이 나타나는지를 비교하기 위한 것이다. 전체 순위에서는 결합 감소를 비교하고, 운동에 특이적인 시너지(H2b)는 특정 일반 생활요인 X와 운동 지표의 가법 상호작용에서 X와 다른 일반 생활요인 4개의 평균 가법 상호작용을 뺀 대비로 평가하였다. 따라서 결합 감소 순위가 높다는 사실과 운동에 특이적인 시너지가 있다는 주장은 구분된다."),
  P("운동 관련 지표끼리의 6개 쌍은 주 비교에서 제외하였다. 본 연구의 주 질문이 운동 지표 간 결합보다 운동과 일반 생활요인의 짝 비교에 있기 때문이다. 또한 운동 지표 중 신체활동 권고 충족은 ‘(걷기 또는 중강도 이상 유산소) 그리고 근력운동’으로 정의되어 다른 운동 지표와 구조적으로 중복된다. 예를 들어 근력운동 미충족이면서 권고 충족인 집단은 정의상 존재할 수 없어 네 집단을 모두 비교할 수 없다. 이는 운동 지표끼리의 모든 쌍이 계산 불가능하다는 뜻은 아니며, 주 질문의 범위와 일부 지표의 정의상 중복을 고려하여 운동 간 조합 전체를 주 비교에서 제외한 것이다."),
  P("두 지표 A, B의 조합마다 우울 증상 ~ A + B + A×B + 통제변수의 조사설계 로지스틱 회귀를 적합하였다. H3a는 소득 하위·상위 20% 집단별로 회귀를 적합한 뒤 결합 관련성의 차이를 비교하였다. 하위집단에서 상수인 공변량은 설계행렬에서 제외하므로, 소득 집단별 회귀에서는 해당 집단 내 소득 분위 항을 따로 추정하지 않았다. 각 분석 대상의 공변량 분포를 유지하면서 A, B를 각각 00, 10, 01, 11로 설정한 예측 주변값을 구하고, 이에 대응하는 조정 유병률을 p00, p10, p01, p11로 표기하였다. 이 값은 네 관측 집단의 단순 유병률이 아니라 공변량을 표준화한 모형 추정치이다."),
  P("p를 0~1의 비율로 나타낼 때 결합 감소는 100×(p11−p00)이며, 음수이면 두 지표를 모두 충족한 경우가 모두 미충족한 경우보다 유병률이 낮다는 뜻이다. 이는 횡단면 자료에서 추정한 조정 유병률 차이로, 시간에 따른 우울 증상의 감소량이나 중재 효과를 뜻하지 않으며 시너지의 증거 자체도 아니다. 가법 상호작용은 100×(p11−p10−p01+p00) = 100×[(p11−p00)−{(p10−p00)+(p01−p00)}]로, 단위는 %p이다. 0이면 두 단독 충족 대비의 합과 결합 대비가 같고, 음수이면 그 합보다 추가로 낮은 유병률을 나타내므로 본 연구에서는 감소 방향의 시너지로 해석한다. 양수이면 단독 대비의 합보다 감소가 작거나 유병률이 더 높은 방향의 가법 이탈이다. 시너지의 통계적 근거는 신뢰구간과 해당 검정으로 평가하며, 로지스틱 회귀의 곱항 계수 자체와 동일시하지 않는다. 횡단면 자료에서의 이 대비는 조정된 관련성의 척도이며, 인과적·생물학적 상승작용을 직접 입증하지 않는다."),
  H3("2) 탐색과 확인"),
  P(`다수 비교의 우연 양성을 줄이기 위해 탐색 세트에서는 운동 정의 7개, 생활요인 8개, 층 9개(전체, 성별, 연령대, 소득 집단), 결과 2개를 조합한 ${n0(D.c1_n_specs)}개 대비를 모두 계산해 기록하였다. 미리 정한 규칙(PHQ-9 5점 대비가 음수이고 p < .05이며 우울감 경험에서도 같은 방향)을 통과한 상위 5개 후보와, 탐색 중 관찰한 패턴(운동 + 사회적 연결의 소득 집단 차이)을 확인 세트에서 한 번 검정하고 Holm 보정하였다. H2b의 주 결과(PHQ-9 5점 이상)는 확인 후보 5개의 p값을 하나의 검정군으로 묶어 Holm 보정하였다. 우울감 경험과 PHQ-9 10점 이상은 재현 분석이며 이 후보 검정군의 Holm 보정에 포함하지 않았다. H2a는 확인 세트의 전체 층에서 PHQ-9 5점 이상을 결과로 한 운동·일반 생활요인 20개 조합의 기존 개별 양측 p값을 하나의 검정군으로 묶어 추가로 Holm 보정하였다. 이는 저장된 p값에 대한 사후 보정이며 모형을 다시 적합하지 않았다. H2a 20개, H2b 후보 5개, H3a의 운동 4개와 사회적 연결의 소득 차이 4개는 서로 별도의 검정군으로 유지하였다. 제시한 95% 신뢰구간은 다중비교를 보정한 동시 신뢰구간이 아닌 개별 구간이다. 소득 집단 차이 등 별도 패턴 검정은 H2b 후보 5개와 합치지 않고 가설군별로 보정하였다.`),
  P("H2b 확인 후보의 서로 다른 조합 모형 추정치를 독립으로 가정하지 않았다. 각 추정량의 회귀 점수와 기울기로 선형화 영향함수를 구해 동일한 조사 집락(PSU) 단위로 합산하고, 대비 가중치(운동과 X의 상호작용에 +1, X와 다른 일반 생활요인 4개의 상호작용에 각각 −1/4)로 결합한 뒤 층 내 중심화 분산을 계산하였다. 이에 따라 같은 응답자·집락을 공유하는 모형 추정치 사이의 공분산이 대비 분산에 포함된다. 검정과 개별 95% 신뢰구간에는 PSU 수에서 층 수를 뺀 자유도의 t 분포를 사용하였다. 이 운동 특이 대비가 음수라는 것은 일반 생활요인과의 평균 상호작용보다 낮다는 뜻이며, 운동과 X 자체의 가법 상호작용이 음수라는 주장과도 구분된다."),
  P("30개 조합의 전체 순위와 소득 계층 간 차이 순위는 탐색·확인 세트를 합친 전체 표본의 점추정치를 정렬한 탐색적 비교이다. 순위의 모든 쌍별 차이를 검정하거나 다중비교를 보정한 것은 아니다. 일부 순위 차이의 별도 대비 검정도 전체 순위의 확정적 우열을 보장하지 않는다. 따라서 순위가 앞선다는 사실만으로 조합 간 차이가 통계적으로 확인되었다고 해석하지 않으며, 확인 세트에서 별도 검정한 가설과 구분하였다."),
  H3("3) 경제적 역전점(H3b)"),
  P("경제 불리 지표 3개와 생활요인 개수(신체활동 권고 + 일반 생활요인 5개, 0~2/3/4/5/6개)의 교차 칸 조정 유병률을 구하였다. 이 개수·역전점 분석은 인구·신체건강 영역을 조정하고 경제영역 공변량은 제외하여, 인구·경제·신체건강을 조정하는 두 지표 조합 분석과 구분하였다. 역전 ①은 불리 집단이 생활요인 0~2개인 유리 집단보다 유의하게 낮아지는 첫 단계, 역전 ②는 유리 집단 전체 평균보다 유의하게 낮아지는 첫 단계이다."),
  H3("4) 예측 모델(H1, H4)"),
  P(`CatBoost(Prokhorenkova et al., 2018)를 고정 하이퍼파라미터로 53개 변수에 학습하였다. 입력에는 PHQ 문항과 증상근접 변수(스트레스, 수면, 주관적 건강 등)가 없다. 예측 모형의 학습·성능 평가는 조사 가중치를 적용하지 않았으며, 성능과 차이의 신뢰구간은 시험셋의 가구 단위 부트스트랩으로 구하였다. 따라서 예측 평가의 유병률·AP 기준은 전체 모집단의 가중 유병률과 구분된다. H1은 인구 정보에 각 영역을 더하거나 전체에서 빼서 시험셋 average precision(AP)의 변화를 보았다. 여기서 독립적 기여는 다른 영역을 포함한 모형에서의 조건부 예측 기여이며 인과적 독립 효과가 아니다. 결과를 PHQ-9로 정의하면 9문항을 직접 묻는 것으로 충분하다는 문제가 있으므로, H4a에서는 PHQ-9와 다른 문항인 우울감 경험을 결과로 하는 모델을 따로 학습하였다. 원자료에는 우울증 진단 문항이 없어 진단을 결과로 쓸 수는 없었다. 우울감 경험은 양성 비율이 ${pct(ym.weighted_pct)}로 불균형하므로 보정 없음, 클래스 가중치, SMOTE-NC 오버샘플링을 학습셋에만 적용해 비교하였다(van den Goorbergh et al., 2022). H4b는 탐색 세트에서 결합 감소가 큰 운동 조합 두 개를 선택하고, 기본 모형(M0)에 해당 조합의 구성 지표를 추가한 M1을 비교 기준으로 삼았다. M1에 조합 지시변수를 더한 M2와 구성 특성을 가중한 M3의 성능 차이를 평가했으며, 특성 가중치는 학습셋의 3-fold 가구 단위 교차검증으로 선택하였다. 변수 기여는 SHAP으로 보았다(Lundberg et al., 2020). H4a는 양방향 교차 예측 AP와 무작위 기준(평가 결과의 시험셋 양성 비율)을 비교하고, 해당 결과 전용 모델 대비 AP 차이의 가구 단위 부트스트랩 신뢰구간과 SHAP 상위 10개 변수의 중복을 살펴보았다. 사전 지지 판정 기준은 연구 기록에서 확인되지 않아 탐색적으로 해석하며, 무작위 기준 대비 직접 검정이나 성능 동등성·비열등성 검정, SHAP 중복의 우연 수준 대비 검정은 수행하지 않았다.`),
);

// ================================================================ Ⅴ. 연구결과
col2(
  H1("Ⅴ. 연구결과"),
  H2("1. 생활 영역별 관련(H1)"),
  P(`CatBoost 전체 모형의 시험셋 AP는 ${f(mlFull.AP)}(유병률 ${f(mlFull.prevalence)}의 ${f(mlFull.AP_lift, 1)}배)로 인구 정보만 쓴 모형(${f(mlBase.AP)})보다 높았다. 단독 기여는 ${mlSolo[0].domain_label}(ΔAP ${f(mlSolo[0].dAP)}), ${mlSolo[1].domain_label}(${f(mlSolo[1].dAP)}) 순이었고, 고유 기여도 ${mlUniq[0].domain_label}(${f(mlUniq[0].dAP)})이 가장 컸다. ${mlUniq.every((u) => u.dAP_lo > 0) ? "모든 영역의 고유 기여 신뢰구간이 0보다 커서 H1은 지지되었다(〈그림 2〉)." : "일부 영역은 고유 기여 신뢰구간이 0을 포함하였다."} 조사설계 회귀에서 바꿀 수 있는 요인 중에서는 저작불편 "매우 불편"(${orT(orF("저작불편", "매우 불편"))}), 미충족 의료(${orT(orF("미충족 의료", "있음"))}), 식품 "자주 부족"(${orT(orF("식품안정성", "자주 부족"))})의 관련이 컸다.`),
);
col1(figure({ file: "v5/fig_v4_08_domains_y5.png", title: "영역별 예측 기여(PHQ-9 5점 이상)", widthIn: 5.4,
  note: "단독 = (인구 + 영역) − 인구, 고유 = 전체 − (전체 − 영역). 시험셋 가구 부트스트랩 95% CI." }));
col2(
  H2("2. 운동과 생활요인 조합의 관련성(H2)"),
  P(`확인 세트의 운동·일반 생활요인 20개 조합 모두 결합 조정 유병률 차이가 음수였고, 개별 95% 신뢰구간도 모두 0 아래였다. 기존 개별 양측 p값 20개에 대한 추가 Holm 보정 후에도 ${h2aNSig}개 모두 유의하여 H2a는 지지되었다(최대 보정 p = ${f(h2aMaxP, 6)}; 〈그림 3〉). 확인 세트에서 걷기와 짝을 이룬 생활요인의 결합 감소는 ${walkRank.map((r) => `${NM[r.b]} ${neg(r.joint)}%p`).join(", ")} 순이었다. 걷기와 사회적 연결을 함께 충족한 집단(${pct(ws.both_pct, 0)})의 조정 유병률은 ${pct(ws.p11)}로 둘 다 아닌 집단(${pct(ws.p00)})보다 ${abs(ws.joint)}%p 낮았으며, 우울감 경험(${neg(wsMood.joint)}%p)과 PHQ-9 10점 기준(${neg(ws10.joint)}%p)에서도 같았다. 전체 표본의 탐색적 비교에서 별도로 구한 걷기 짝 1위와 2위의 차이는 ${neg(walkTie.joint)}%p(p ${pv(walkTie.p)})로 유의하지 않았으므로, 이 결과만으로 걷기의 최고 짝을 확정하거나 두 조합이 동등하다고 판단할 수는 없다. 확인 세트에서 걷기 조합의 시너지는 모두 0 근처였다.`),
  P(`1:1 조합 30개 전체에서 1~${nGenBefore}위는 모두 일반 생활요인끼리의 조합이었고, 운동이 포함된 조합의 최고 순위는 ${bestSportPair.rank_all}위(${bestSportPair.a_label} + ${bestSportPair.b_label}, ${neg(bestSportPair.joint)}%p)였다. 일반 생활요인 하나를 기준으로 8개 짝을 비교하면 운동 짝의 최고 순위는 ${Math.min(...sportBestRanks)}~${Math.max(...sportBestRanks)}위였고 1위 짝보다 결합 감소가 ${f(Math.min(...bfDiffs), 1)}~${f(Math.max(...bfDiffs), 1)}%p 작았다(〈표 2〉). 운동 지표의 결합 감소 추정치를 기술적으로 비교하면 신체활동 권고 충족, 근력운동, 걷기, 중강도 이상 유산소 순이었으나, 이 순서 자체가 지표 간 통계적으로 확정된 우열을 뜻하지는 않는다.`),
  P(`운동과 짝지을 때만 특히 커지는 생활요인(H2b)은 탐색 세트의 PHQ-9 5점 대비 ${n0(D.c1_n_specs_y5)}개 중 ${n0(D.c1_n_rule_pass)}개가 후보 규칙을 통과했으나, 상위 후보 5개 모두 확인 세트에서 신뢰구간이 0을 포함하였다(가장 강한 후보 ${bestC.stratum} 층 ${NM[bestC.sport] || bestC.sport_label} + ${NM[bestC.x] || bestC.x_label}: ${neg(bestC.contrast)}%p, ${cpp(bestC.lo, bestC.hi)}, Holm p ${pv(bestC.p_holm)}; 부록 〈그림 S1〉). 따라서 H2b는 기각되었다.`),
);
col1(figure({ file: "v5/fig_v4_01_joint_heatmap.png", title: "운동 × 생활요인을 함께 충족할 때의 우울 증상 감소(확인 세트)", widthIn: 5.6,
  note: "칸 값 = 둘 다 충족과 둘 다 미충족의 조정 유병률 차이(%p). 통제변수를 조정하였다." }));
col1(table({
  title: "일반 생활요인별 짝 순위(1:1 조합, 결합 감소 기준)",
  head: ["기준 생활요인", "1위 짝", "2위", "3위", "4위", "운동 짝 최고 순위", "1위 대비 차이"],
  rows: LIVES.map((x) => {
    const r = RBF.filter((q) => q.x === x).sort((a, b) => a.rank_in_x - b.rank_in_x);
    const nm = (q) => `${q.partner_label}${q.partner_is_sport ? "*" : ""} ${neg(q.joint)}`;
    const t = bfTest(x);
    return [LIFE[x], nm(r[0]), nm(r[1]), nm(r[2]), nm(r[3]), `${sportBest(RBF, x)}위`, `${neg(t.joint)} ${cpp(t.joint_lo, t.joint_hi)}`];
  }),
  widths: [2.1, 1.9, 1.9, 1.9, 1.9, 1.2, 1.8],
  note: "* = 운동 요인. 값은 결합 감소(%p, 전체 표본). 순위는 점추정치의 탐색적 정렬이다. 1위 대비 차이 = 운동 짝 최고 − 1위 짝(양수 = 운동 짝의 감소가 작음). 해당 구간은 개별 95% 신뢰구간이며, 전체 순위 차이에 대한 다중비교 보정은 하지 않았다.",
}));
col2(
  H2("3. 경제적 불리와 운동 조합(H3a)"),
  P(`탐색 세트에서 발견한 운동·사회적 연결의 소득 차이 패턴을 확인 세트에서 검증하였다. 걷기와 사회적 연결의 결합 감소는 소득 하위 20%에서 ${abs(p2w.value_1)}%p, 상위 20%에서 ${abs(p2w.value_2)}%p로 하위 집단에서 ${abs(p2w.contrast)}%p 더 컸다(95% CI ${cpp(p2w.lo, p2w.hi)}, Holm p ${pv(p2w.p_holm)}; 〈그림 4〉). PHQ-9 10점 기준의 재현 분석에서도 개별 검정에서 유의하였고(${neg(p2w10.contrast)}%p, ${cpp(p2w10.lo, p2w10.hi)}), 우울감 경험에서는 같은 방향이었으나 유의하지 않았다(${neg(p2wm.contrast)}%p, ${cpp(p2wm.lo, p2wm.hi)}). 유산소, 근력운동, 권고 충족과 사회적 연결의 조합도 같은 방향이었다(차이 ${p2others.map((x) => neg(x.contrast)).join(", ")}%p). 그러나 나머지 세 조합은 4개 소득 대비에 대한 Holm 보정 후 유의하지 않았다(각 보정 p = ${f(p2others[0].p_holm, 3)}). 따라서 H3a는 걷기+사회적 연결 조합에 한해 지지되었으며, 이를 운동·일반 생활요인 20개 조합 전체로 확대하지 않는다.`),
  P(`30개 조합을 소득 하위·상위 20%에서 각각 추정해 소득 간 차이로 순위를 매기면(전체 표본, 탐색적; 〈표 3〉, 〈그림 5〉), 1위 ${RI[0].pair}(${neg(RI[0].gap)}%p) 다음으로 걷기 + 사회적 연결이 ${wsI.rank_gap}위(${neg(wsI.gap)}%p; 1위와 차이 p ${pv(tGap.p)})였고 상위 7개 중 ${nSportTop7}개가 운동 조합이었다. 이 운동 조합들은 소득 상위층에서 −3%p 안팎이었으나 하위층에서는 −11%p 안팎이었다. 다만 운동 조합 20개의 평균 차이(${neg(meanBy(RI, "운동+일반", "gap"))}%p)는 일반 조합 10개(${neg(meanBy(RI, "일반+일반", "gap"))}%p)와 비슷하였다. 차이를 만든 것은 짝이었다. 사회적 연결·아침식사를 포함한 조합은 소득 간 차이가 컸고 담배 미사용·칫솔질·고위험음주 아님과의 조합은 작았다. 사회적 연결의 짝을 소득 간 차이 순으로 보면 ${socP.map((r) => `${NM[r.partner]} ${neg(r.gap)}`).join(", ")}로, 운동은 아침식사 다음으로 큰 차이를 보이는 짝이었다. 소득 하위층은 운동과 사회적 연결의 실천율도 낮았다(〈표 1〉).`),
);
col1(figure({ file: "v5/fig_v4_03_income_link.png", title: "운동 + 사회적 연결의 결합 감소: 소득 하위 20% 대 상위 20%(확인 세트)", widthIn: 5.6 }));
col1(table({
  title: "소득 하위·상위 20%의 감소 폭 차이가 큰 조합(상위 10개)",
  head: ["순위", "조합", "유형", "하위 20%", "상위 20%", "차이(하위 − 상위) [95% CI]"],
  rows: RI.slice(0, 10).map((r) => ({ bold: r.a === "walk" && r.b === "social",
    cells: [String(r.rank_gap), r.pair, r.kind === "운동+일반" ? "운동" : "일반", neg(r.low_joint), neg(r.high_joint), `${neg(r.gap)} ${cpp(r.gap_lo, r.gap_hi)}`] })),
  widths: [0.7, 3.4, 0.9, 1.2, 1.2, 2.6],
  note: `결합 감소(%p, 전체 표본, 탐색적). 굵은 행은 확인 세트에서 별도로 검증되었다(Holm p ${pv(p2w.p_holm)}). 운동 조합 20개의 평균 차이는 ${neg(meanBy(RI, "운동+일반", "gap"))}%p, 일반 조합 10개는 ${neg(meanBy(RI, "일반+일반", "gap"))}%p.`,
}));
col1(figure({ file: "v5/fig_v4_09_pair_ranks.png", title: "1:1 조합 30개의 전체 감소 순위(a)와 소득 계층 간 차이 순위(b)", widthIn: 6.4,
  note: "주황 = 운동 포함 조합, 파랑 = 일반 생활요인끼리의 조합. (b) 채운 점 = 소득 하위 20%, 빈 점 = 상위 20%." }));
col2(
  H2("4. 경제적 역전점(H3b)"),
  P(`생활요인 개수로 보면 소득 하위 20%의 조정 유병률은 0~2개 ${pct(100 * cell("income", "하위(1분위)", "0~2개").adj_prev)}에서 6개 ${pct(100 * cell("income", "하위(1분위)", "6개").adj_prev)}로, 상위 20%(${pct(100 * cell("income", "상위(5분위)", "0~2개").adj_prev)} → ${pct(100 * cell("income", "상위(5분위)", "6개").adj_prev)})보다 개수 범주 간 유병률 차이가 컸다(가법 상호작용 ${neg(inc.additive_pp)}%p, ${cpp(inc.additive_low, inc.additive_high)}). 하위 집단은 5개부터 생활요인이 적은 상위 집단보다 낮았고(역전 ①, ${neg(rev("income", "5개", "유리 집단 0~2개").diff_pp)}%p), 6개에서는 상위 집단 평균보다도 낮았다(역전 ②). 기초생활수급과 식품 불안정도 5개부터 역전 ①이 나타났으나 역전 ②는 없어 H3b는 부분 지지되었다(〈표 4〉, 〈그림 6〉). 생활요인 분포를 같게 두는 통계적 분해에서 설명되는 격차의 비율은 ${f(100 * dec("livelihood").share_explained, 0) === "" ? "" : `소득 ${f(100 * dec("income").share_explained, 0)}%, 수급 ${f(100 * dec("livelihood").share_explained, 0)}%, 식품 ${f(100 * dec("food").share_explained, 0)}%`}였다.`),
);
col1(table({
  title: "경제 불리 지표별 역전점과 가법 상호작용",
  head: ["지표", "역전 ①", "역전 ②", "감소 폭 불리 / 유리(%p)", "가법 상호작용 [95% CI]", "생활요인 몫"],
  rows: [["균등화 소득 하위 vs 상위 20%", inc], ["기초생활수급", liv], ["가구 식품 불안정", foo]].map(([n, r]) => [n, r.reversal_1, r.reversal_2,
    `${neg(r.drop_dis_pp)} / ${neg(r.drop_adv_pp)}`, `${neg(r.additive_pp)} ${cpp(r.additive_low, r.additive_high)}`, `${f(100 * dec(r.indicator).share_explained, 0)}%`]),
  widths: [3, 1, 1, 2, 2.4, 1.2],
  note: "생활요인 = 신체활동 권고 + 일반 생활요인 5개(0~6). 감소 폭은 생활요인 0~2개 집단과 6개 집단 사이의 조정 유병률 차이이며 시간에 따른 변화가 아님. 생활요인 몫은 연령 표준화 격차 분해.",
}));
col1(figure({ file: "v5/fig_v4_06_reversal_y5.png", title: "경제 집단별 건강 생활요인 개수와 우울 증상 조정 유병률", widthIn: 6.4 }));
col2(
  H2("5. 예측 모델(H4)"),
  P(`우울감 경험을 결과로 학습한 모델의 시험셋 AP는 ${f(xBB.AP)}로 무작위 기준(${f(xBB.prevalence)})의 ${f(xBB.AP_lift, 1)}배였다. 이 시험셋에서는 불균형 보정에 따른 AP 향상이 확인되지 않았다. SMOTE-NC는 AP를 낮추었고(${f(imb("y_mood", "smotenc").dAP_vs_none, 3)}), 클래스 가중치도 AP가 낮았고 예측 확률을 과대 추정하였다(관측/예측 비 ${f(imb("y_mood", "balanced").OE, 2)}; 부록 〈그림 S2〉). PHQ-9 5점으로 학습한 모델은 우울감 경험을 AP ${f(xA.AP)}로 예측해 우울감 경험 모델의 ${f(xA.AP_retained_pct, 0)}%를, 반대 방향은 ${f(xB.AP_retained_pct, 0)}%를 회복하였다(〈그림 7〉). 양방향 교차 예측 AP는 각각 무작위 기준(${f(xA.prevalence)}, ${f(xB.prevalence)})보다 높았지만, 해당 결과 전용 모델보다는 유의하게 낮았다(우울감 경험 ΔAP ${f(xDeltaMood.dAP_vs_M0, 4)}, 95% CI ${ci(xDeltaMood.dAP_CI_low, xDeltaMood.dAP_CI_high, 4)}; PHQ-9 5점 이상 ΔAP ${f(xDelta5.dAP_vs_M0, 4)}, 95% CI ${ci(xDelta5.dAP_CI_low, xDelta5.dAP_CI_high, 4)}). 두 모델의 SHAP 상위 10개 예측 기여 변수 중 ${so.top10_overlap}개가 겹친 것은 기술적 관찰이다. 사전 지지 판정 기준이 확인되지 않았으므로 H4a는 탐색적 지지로 판단하며, 성능 동등성이나 공통 인과요인이 검증된 것으로 해석하지 않는다. 운동 조합을 지시변수로 추가하거나(ΔAP ${f(m2.dAP_vs_M1, 4)}) 특성 가중치로 강조해도(${f(m3.dAP_vs_M1, 4)}) 신뢰구간이 0을 포함해 H4b는 기각되었다(부록 〈그림 S3〉). 이는 성능 향상을 확인하지 못한 결과이며, 성능의 동등성이나 조합 정보의 가치 부재를 입증하지 않는다.`),
);
col1(figure({ file: "v5/fig_v4_04_cross_outcome.png", title: "교차 결과 예측: 학습 결과 × 평가 결과", widthIn: 5.8 }));
col2(
  H2("6. 가설 검증 요약"),
  P("가설 검증 결과는 〈표 5〉와 같다."),
);
col1(table({
  title: "가설 검증 요약",
  head: ["가설", "내용", "근거", "결과"],
  rows: [
    ["H1", "각 영역의 독립적 관련", "모든 영역 고유 ΔAP > 0", "지지"],
    ["H2a", "함께 충족 시 유병률이 낮다", `확인 세트 20/20개 음수·개별 CI 0 제외, 최대 Holm p = ${f(h2aMaxP, 6)}`, "지지"],
    ["H2b", "운동과만 시너지가 큰 생활요인", "확인 세트 후보 5개 모두 0 포함", "기각"],
    ["H3a", "불리 집단에서 감소가 더 크다", `걷기 + 사회적 연결 차이 ${neg(p2w.contrast)}%p, Holm p ${pv(p2w.p_holm)}; 나머지 3개 비유의`, "걷기+사회적 연결 조합에 한해 지지"],
    ["H3b", "역전점이 있다", "역전 ① 세 지표 모두 5개, 역전 ② 소득만", "부분 지지"],
    ["H4a", "다른 우울 지표도 예측", `교차 AP > 무작위 기준, 전용 모델보다 낮음; SHAP 7/10 공통(기술적)`, "탐색적 지지"],
    ["H4b", "운동 조합 강조 시 성능 향상", "ΔAP 신뢰구간 0 포함", "기각"],
  ],
  widths: [0.8, 2.6, 4.4, 1.8],
}));

// ================================================================ Ⅵ. 논의
col2(
  H1("Ⅵ. 논의"),
  P("이 연구의 결과는 네 가지로 요약된다. 첫째, 전체 표본에서 두 지표 조합의 점추정치를 정렬했을 때 운동이 포함된 조합은 일반 생활요인끼리의 일부 조합보다 조정 유병률 차이가 작았다. 이 순위는 탐색적 비교이며, 순서만으로 확정적 우열을 뜻하지 않는다. 확인 후보에서는 운동 특이적 가법 상호작용 대비가 유의하지 않았다. 이는 운동과 결합할 때만 추가적인 시너지가 있다는 근거를 확보하지 못했다는 뜻이며, 시너지의 완전한 부재나 모든 조합의 가법성을 입증한 것은 아니다."),
  P("둘째, 운동과 일반 생활요인을 함께 충족한 집단은 둘 다 미충족한 집단보다 조정 유병률이 낮았다. 확인 세트의 20개 조합 모두 별도 검정군의 추가 Holm 보정 후에도 유의하였다. 그러나 이 비교는 같은 사람에게 운동을 추가했을 때의 변화를 추적한 것이 아니며, 운동의 독립적인 추가 효과를 추정한 것도 아니다. 운동 지표 중 신체활동 권고 충족은 걷기 또는 중강도 이상 유산소와 근력운동을 결합한 연구용 지표이므로, 그 조합 순위를 별도의 운동 종류의 효과로 해석하지 않는다. 성인의 약 5명 중 1명만 이 지표를 충족하였다."),
  P("셋째, 걷기와 사회적 연결 조합에서 둘 다 충족과 둘 다 미충족 사이의 조정 유병률 차이는 소득 하위층에서 상위층의 약 3배였고, 그 집단 간 차이는 탐색에서 발견한 패턴을 확인 세트에서 검증한 결과이다. H3a의 지지는 걷기+사회적 연결 조합에 한정되며, 나머지 세 운동·사회적 연결 조합은 Holm 보정 후 유의하지 않았다. 운동과 사회적 연결·아침식사 조합이 전체 표본의 소득 차이 순위 상위권에 나타난 것은 탐색적 관찰이다. 이 결과를 자원 대체 가설(Ross & Mirowsky, 2006)의 관점에서 해석할 수 있으나, 교육과 성별을 다룬 원 연구의 개념을 생활요인과 소득에 적용한 이론적 해석이며 기전을 직접 검증한 것은 아니다. 운동이 다른 생활요인의 효과를 증폭했다고 결론내릴 수는 없다. 기초생활수급·식품 불안정 집단에서 일부 격차가 남고 생활요인 분포의 통계적 분해로 설명되는 몫이 제한적이라는 관찰은 근본 원인 이론(Link & Phelan, 1995)과 연결해 논의할 수 있으나, 해당 이론이나 격차의 원인을 직접 입증하지 않는다."),
  P("넷째, PHQ-9와 우울감 경험을 각각 결과로 학습한 모형은 서로 다른 결과에도 무작위 기준보다 높은 AP를 보였고, SHAP 상위 변수의 일부가 겹쳤다. 교차 예측 AP는 해당 결과 전용 모델보다 유의하게 낮았고, SHAP 중복은 예측 기여 변수의 일부가 공통적이라는 기술적 관찰이다. 사전 판정 기준이 확인되지 않아 H4a는 탐색적 지지이며, 두 결과의 동일성이나 성능 동등성, 공통 인과요인의 검증을 뜻하지 않는다. 교차 예측의 판별 성능과 확률 보정은 구분해야 하며, 다른 결과로의 적용 가능성이 곧 보정된 위험 확률의 타당성을 보장하지 않는다. 이 분석만으로 PHQ-9 대체나 실제 위험군 선별의 임상적 유용성을 확정할 수는 없다."),
  P("이 연구의 한계는 다음과 같다. 횡단면 자료이므로 우울하지 않은 사람이 운동과 사회 활동을 더 잘 실천하는 역인과를 배제할 수 없다. 모든 변수가 자기보고이며, 신체활동 문항은 업무 중 활동을 포함해 여가 운동을 분리할 수 없다. 업무와 여가의 활동 맥락을 구분할 필요성은 Holtermann 등(2018)의 논의와 관련되지만, 이 문헌이 본 자료의 우울 관련성을 직접 입증하는 것은 아니다. 소득 간 차이는 가법 척도의 비교이므로 기저 유병률이 높은 하위층에서 커지는 부분이 있다. 같은 하위층에서도 담배 미사용·칫솔질 조합은 차이가 작게 관찰되었다. 다만 이 관찰만으로 기저 유병률의 기여와 다른 기전을 분리할 수는 없다. 30개 조합의 순위는 탐색적 분석이며, 확인 세트에서 검증된 것은 걷기 + 사회적 연결의 소득 차이이다."),
);

// ================================================================ Ⅶ. 결론 및 제언
col2(
  H1("Ⅶ. 결론 및 제언"),
  P("걷기와 사회적 연결을 함께 충족한 집단의 낮은 조정 유병률과 소득 하위층에서 더 큰 집단 간 차이가 관찰되었다. 운동이 포함된 조합의 전체 표본 순위는 탐색적이며, 운동 특이적 시너지는 확인되지 않았다. 이 결과는 취약계층의 생활요인 조합을 고려한 프로그램을 연구할 필요성을 시사한다. 운동 추가의 인과효과나 실제 건강 격차 축소 효과는 본 횡단면 연구에서 확인하지 않았으며, 다음 제언은 중재 연구에서 검증할 정책적 가능성이다."),
  item("첫째,", "지자체 건강 걷기 사업과 생활체육 프로그램에서 모임·동행 요소(걷기 동호회, 이웃 걷기 모임)를 결합하는 방안을 검토할 수 있다."),
  item("둘째,", "소득 하위층의 운동·사회적 연결 충족률과 조정 유병률 차이를 고려해, 저소득층·수급 가구의 접근성을 높이는 무료·근거리 프로그램의 우선 지원 가능성을 검토할 수 있다."),
  item("셋째,", "운동 프로그램에 식사·담배제품 사용·구강 관리 안내를 함께 제공하는 방안을 검토할 수 있으나, 복합 프로그램의 효과는 별도로 평가해야 한다."),
  item("넷째,", "걷기와 근력운동을 결합한 프로그램을 검토할 수 있으나, 이 연구는 운동을 추가하는 순서나 단계적 구성의 우월성을 검증하지 않았다.", { after: 80 }),
  P("후속 연구에서는 종단 자료로 시간적 선후관계와 역인과 가능성을 검토하고, 함께 걷기 프로그램을 취약계층에 적용한 중재 연구로 효과를 검증할 필요가 있다."),
  ...(DRAFT ? [H3("생성형 AI 활용 고지"),
    P([{ t: "분석 코드 작성과 원고 초안 작성에 생성형 AI(Anthropic Claude)를 활용하였으며, 저자들이 모든 분석 결과와 문장을 검토·수정하였다.", size: SZ.note }, HL(" [수업 규정 확인 후 최종본 포함 여부 결정]")])] : []),
);

// ================================================================ 참고문헌·Abstract·부록
col2(
  H1("참고문헌"),
  ...REFS_KO.map(refPara),
  ...REFS_EN.map(refPara),
);
onePage(
  center([{ t: "ABSTRACT", b: true, font: HEAD_FONT, size: 22 }], { after: 80 }),
  center([{ t: ETITLE, b: true, size: 19 }], { after: 80, line: 280 }),
  center([DRAFT ? HL("[Author names in English]") : { t: "Kim, Daeyoung · Lee, Yeram · Jeong, Seungyeop · Chae, Yeonji · Choi, Jaehoon" }], { after: 40 }),
  center([{ t: "Division of Global Sport Industry, Hankuk University of Foreign Studies", i: true, size: 17 }], { after: 160 }),
  para([{ t: `This study examined which healthy habits, when combined with exercise, are associated with lower depressive-symptom prevalence and whether these associations are larger among economically disadvantaged adults. We analyzed cross-sectional data from ${n0(y5.n)} adults in the 2025 Korea Community Health Survey; the primary outcome was PHQ-9 ≥ 5 (weighted ${pct(y5.weighted_pct)}). For 30 one-to-one combinations of four exercise and five lifestyle factors, survey-weighted logistic models gave adjusted prevalences; candidates and patterns were identified in an exploration set and tested in a household-separated confirmation set. Additional Holm correction of the 20 existing two-sided p-values for exercise–lifestyle pairs supported H2a (maximum adjusted p = ${f(h2aMaxP, 6)}); the H2b candidate and H3a income-contrast families remained separate. Meeting both walking and social-connection criteria was associated with ${abs(ws.joint)} percentage points lower prevalence, a difference of ${abs(p2w.value_1)} points in the lowest income quintile versus ${abs(p2w.value_2)} in the highest (Holm p ${pv(p2w.p_holm)}). In an exploratory ranking of full-sample adjusted prevalence differences, exercise-containing pairs ranked no higher than ${bestSportPair.rank_all}th and no exercise-specific synergy was confirmed, yet ${nSportTop7} of the 7 pairs with the largest income difference contained exercise, paired with social connection or regular breakfast. Disadvantaged adults meeting five or more healthy factors had lower prevalence than advantaged adults meeting few. H3a was supported only for the walking–social-connection pair identified in exploration and evaluated in confirmation; the other three exercise–social-connection contrasts were not significant after Holm correction. Cross-prediction AP exceeded the random baseline but was significantly lower than outcome-specific model AP. Seven shared top-ten SHAP contributors were a descriptive observation. With no documented prespecified support criterion, H4a received exploratory support, establishing neither performance equivalence nor shared causal factors. These findings identify an income-related difference in the walking–social-connection association, without establishing an independent added effect of exercise, exercise-specific synergy, or a reduction in health inequalities. Programs combining walking and social connection for disadvantaged communities warrant intervention studies to assess their effects.`, size: SZ.abs }],
    { noIndent: true, indent: { left: 400, right: 400 }, line: 270, after: 80 }),
  para([{ t: "Keywords: ", b: true, size: SZ.abs }, { t: "depressive symptoms, exercise, walking, social connection, health equity, Korea Community Health Survey", size: SZ.abs }],
    { noIndent: true, indent: { left: 400, right: 400 }, after: 200 }),
);
col1(
  center([{ t: "부록", b: true, font: HEAD_FONT, size: 22 }], { before: 200, after: 80 }),
  ...table({
    label: "표 S1.", title: "탐색 세트 후보와 확인 세트 결과(운동 특이 시너지 대비)",
    head: ["층", "운동", "생활요인", "탐색 대비", "확인 대비 [95% CI]", "Holm p"],
    rows: c5.map((r) => {
      const e = D.c1_candidates.find((x) => x.stratum === r.stratum && x.sport === r.sport && x.x === r.x);
      return [r.stratum, r.sport_label, r.x_label, neg(e.contrast, 2), `${neg(r.contrast, 2)} ${cpp(r.lo, r.hi, 2)}`, pv(r.p_holm).replace("= ", "")];
    }),
    widths: [1.2, 2.2, 1.8, 1.2, 2.4, 1],
    note: `탐색 세트에서 시도한 대비 ${n0(D.c1_n_specs)}개는 모두 기록하였다(outputs/v4/reports/c1_specs.csv).`,
  }),
  ...figure({ label: "그림 S1.", file: "v5/fig_v4_02_spec_curve.png", title: "운동 특이 시너지 대비의 명세 곡선(탐색)과 후보의 확인 세트 추정", widthIn: 6.4,
    note: "(a) 탐색 세트에서 시도한 대비 전체(파랑 = 95% CI가 0을 포함하지 않음, 주황 = 후보). (b) 후보 5개의 확인 세트 추정." }),
  ...figure({ label: "그림 S2.", file: "v5/fig_v4_05_imbalance.png", title: "불균형 처리 방법별 시험셋 AP와 보정", widthIn: 5.8 }),
  ...figure({ label: "그림 S3.", file: "v5/fig_v4_07_weighted_models.png", title: "운동 조합을 강조한 예측 모델의 시험셋 AP", widthIn: 5.8 }),
);

// ================================================================ 문서
const hf = J.headerFooter(RUNNING_EVEN, RUNNING_ODD, DRAFT ? "[검토용 초안]" : "");
const doc = new Document({
  creator: "Depression_ActivityNetwork_Capstone", title: TITLE, evenAndOddHeaderAndFooters: true,
  styles: { default: { document: { run: { font: J.famOf(J.BODY_FONT, false), size: SZ.body } } } },
  sections: J.sections(BLOCKS, hf),
});
const file = path.join(__dirname, `manuscript_v5_${MODE}.docx`);
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(file, buf);
  const c = J.counts();
  console.log(`생성: ${path.relative(process.cwd(), file)} (표 ${c.tables}개, 그림 ${c.figures}개, 참고문헌 ${REFS_KO.length + REFS_EN.length}편)`);
});
