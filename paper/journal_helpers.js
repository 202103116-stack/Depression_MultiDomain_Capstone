/*
 * 국내 학술지형 원고 서식 도우미(v5) — 표지, 제목·초록 쪽(1단), 본문 2단, 넓은 표·그림은 1단으로 펼침.
 * 글꼴(예시 학회지와 같은 KoPub 한 가족): 본문·제목 KoPubWorld바탕, 머리글·표·그림 제목 KoPubWorld돋움.
 *   굵기마다 글꼴 이름이 따로 있으므로 굵게는 Bold 글꼴로 바꿔 쓴다(가짜 굵게 방지).
 * 장 Ⅰ.(가운데, 앞 2줄·뒤 1줄)/절 1./항 1), 표 제목은 표 위 왼쪽 "표 n.", 그림 제목은 그림 아래 "그림 n.", 세 줄 표,
 * 짝수 쪽 왼쪽·홀수 쪽 오른쪽 머리글, 아래 가운데 쪽 번호.
 * 쓰는 곳: paper/build_manuscript_v5.js
 */
const fs = require("fs");
const path = require("path");
const docx = require("docx");
const {
  Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, ImageRun, Header, Footer,
  PageNumber, VerticalAlign, TableLayoutType, SectionType, ShadingType,
} = docx;

// 글꼴 = { name: 보통 굵기 글꼴, boldName: 굵게일 때 쓸 글꼴 }
const BATANG = { name: "KoPubWorldBatang Light", boldName: "KoPubWorldBatang Bold" };
const BATANG_M = { name: "KoPubWorldBatang Medium", boldName: "KoPubWorldBatang Bold" };
const DOTUM = { name: "KoPubWorldDotum Light", boldName: "KoPubWorldDotum Medium" };
const DOTUM_M = { name: "KoPubWorldDotum Medium", boldName: "KoPubWorldDotum Bold" };
const BODY_FONT = BATANG, HEAD_FONT = BATANG, TITLE_FONT = BATANG, CAP_FONT = DOTUM;
const famOf = (f, bold) => {
  const n = bold ? f.boldName : f.name;
  return { ascii: n, hAnsi: n, eastAsia: n, cs: n };
};
const SZ = { title: 30, etitle: 21, author: 19, abs: 17, body: 19, h1: 27, h2: 21, h3: 19, cap: 17, table: 17, note: 15, ref: 16, head: 17 };
const LINE = 300; // 본문 줄 간격(1.25배)
const PAGE = { width: 11906, height: 16838, margin: { top: 1418, bottom: 1418, left: 1134, right: 1134, header: 709, footer: 709 } };
const FULL_W = PAGE.width - PAGE.margin.left - PAGE.margin.right; // 9638 DXA ≈ 6.69in
const COL_SPACE = 425;
const COL_W = (FULL_W - COL_SPACE) / 2;

function runs(parts, base = {}) {
  // parts: 문자열 또는 {t, b, i, hl, sup, size, font}
  return [].concat(parts).map((p) => {
    const o = typeof p === "string" ? { t: p } : p;
    return new TextRun({
      text: o.t, font: famOf(o.font || base.font || BODY_FONT, !!(o.b || base.bold)), size: o.size || base.size || SZ.body,
      italics: o.i || base.italics, highlight: o.hl ? "yellow" : undefined, superScript: o.sup, color: o.color || base.color,
    });
  });
}
const para = (parts, opt = {}) => new Paragraph({
  children: runs(parts, opt), alignment: opt.align || AlignmentType.JUSTIFIED,
  spacing: { line: opt.line || LINE, before: opt.before || 0, after: opt.after ?? 0 },
  indent: opt.noIndent ? (opt.indent || undefined) : { firstLine: opt.firstLine ?? 190, ...(opt.indent || {}) },
  keepNext: opt.keepNext, keepLines: opt.keepLines,
  wordWrap: true, // 한글 단어 잘림 허용: 양쪽 정렬에서 영문·숫자가 섞인 줄의 넓은 빈칸을 줄인다
});
const P = (parts, opt = {}) => para(parts, opt);
const center = (parts, opt = {}) => para(parts, { ...opt, align: AlignmentType.CENTER, noIndent: true });
const H1 = (t) => para([{ t, b: true }], { font: HEAD_FONT, size: SZ.h1, noIndent: true, align: AlignmentType.CENTER, before: 560, after: 280, keepNext: true });
const H2 = (t) => para([{ t, b: true }], { font: HEAD_FONT, size: SZ.h2, noIndent: true, align: AlignmentType.LEFT, before: 280, after: 120, keepNext: true });
const H3 = (t) => para([{ t, b: true }], { font: HEAD_FONT, size: SZ.h3, noIndent: true, align: AlignmentType.LEFT, before: 140, after: 60, keepNext: true });
const item = (label, parts, opt = {}) => {
  const hang = Math.max(300, 95 * label.length + 140); // 라벨 너비에 맞춘 내어쓰기("H2a." 등)
  return para([{ t: label + "	", b: opt.boldLabel }, ...[].concat(parts)],
    { noIndent: true, indent: { left: hang, hanging: hang }, align: AlignmentType.JUSTIFIED, ...opt });
};
const HL = (t) => ({ t, hl: true });

// ---------------------------------------------------------------- 표(세 줄 표, 제목 위)
const THICK = { style: BorderStyle.SINGLE, size: 10, color: "000000" };
const THIN = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
let tableNo = 0, figNo = 0;

function table({ title, head, rows, widths, note, full = true, label }) {
  const num = label || `표 ${++tableNo}.`;
  const W0 = full ? FULL_W : COL_W;
  const tot = widths.reduce((a, b) => a + b, 0);
  const W = widths.map((w) => Math.round((w / tot) * W0));
  const cell = (txt, i, kind, opts = {}) => new TableCell({
    width: { size: W[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 30, bottom: 30, left: 70, right: 70 },
    borders: { top: kind === "head" ? THICK : NONE, bottom: kind === "head" ? THIN : kind === "last" ? THICK : NONE, left: NONE, right: NONE },
    children: [new Paragraph({
      spacing: { line: 240, before: 0, after: 0 }, keepNext: kind !== "last", // 표가 쪽을 넘어 갈라지지 않게
      keepLines: true,
      alignment: i === 0 || opts.left ? AlignmentType.LEFT : AlignmentType.CENTER,
      children: runs([].concat(txt), { size: SZ.table, font: CAP_FONT, bold: kind === "head" || opts.bold }),
    })],
  });
  const body = rows.map((r, ri) => {
    const cells = r.cells || r;
    const kind = ri === rows.length - 1 ? "last" : "body";
    return new TableRow({ cantSplit: true, children: cells.map((c, i) => cell(c, i, kind, { bold: r.bold, left: r.left })) });
  });
  const out = [
    para([{ t: `${num} `, b: true, font: CAP_FONT }, { t: title, font: CAP_FONT }], { size: SZ.cap, align: AlignmentType.LEFT, noIndent: true, before: 200, after: 80, keepNext: true, line: 260 }),
    new Table({ width: { size: W0, type: WidthType.DXA }, columnWidths: W, layout: TableLayoutType.FIXED, alignment: AlignmentType.CENTER,
      rows: [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, i, "head")) }), ...body] }),
  ];
  out.push(para([{ t: note ? `주: ${note}` : "", font: CAP_FONT }], { size: SZ.note, noIndent: true, align: AlignmentType.LEFT, before: 50, after: 160, line: 240 }));
  return out;
}

// ---------------------------------------------------------------- 그림(제목 아래)
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
function figure({ file, title, note, widthIn = 6.4, label }) {
  const num = label || `그림 ${++figNo}.`;
  const full = path.join(__dirname, "figures", file);
  const { w, h } = pngSize(full);
  const width = Math.round(widthIn * 96);
  const height = Math.round((width * h) / w);
  const out = [
    new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 160, after: 60 },
      children: [new ImageRun({ type: "png", data: fs.readFileSync(full), transformation: { width, height } })] }),
    para([{ t: `${num} `, b: true, font: CAP_FONT }, { t: title, font: CAP_FONT }], { size: SZ.cap, align: AlignmentType.CENTER, noIndent: true, after: note ? 40 : 240, line: 260 }),
  ];
  if (note) out.push(para([{ t: `주: ${note}`, font: CAP_FONT }], { size: SZ.note, noIndent: true, align: AlignmentType.LEFT, after: 200, line: 240 }));
  return out;
}

const refPara = (t) => para([t], { size: SZ.ref, noIndent: true, indent: { left: 400, hanging: 400 }, align: AlignmentType.LEFT, line: 260, after: 40 });

// ---------------------------------------------------------------- 머리글·쪽 번호와 단 구성
// 학술지식 좌우 대칭 머리글: 짝수 쪽은 왼쪽에 게재 정보(evenText), 홀수 쪽은 오른쪽에 논문 제목(oddText)
function headerFooter(evenText, oddText, draftMark) {
  const mk = (text, align) => new Header({ children: [new Paragraph({ alignment: align,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 4 } },
    children: [
      ...(draftMark && align === AlignmentType.RIGHT ? [new TextRun({ text: `${draftMark}   `, font: famOf(DOTUM_M, true), size: SZ.head, color: "C00000" })] : []),
      new TextRun({ text, font: famOf(DOTUM_M, false), size: SZ.head }),
      ...(draftMark && align === AlignmentType.LEFT ? [new TextRun({ text: `   ${draftMark}`, font: famOf(DOTUM_M, true), size: SZ.head, color: "C00000" })] : []),
    ] })] });
  const footer = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: ["- ", PageNumber.CURRENT, " -"], font: famOf(BATANG_M, false), size: SZ.head })] })] });
  const blankH = () => new Header({ children: [new Paragraph({ children: [] })] });
  const blankF = () => new Footer({ children: [new Paragraph({ children: [] })] });
  return {
    headers: { default: mk(oddText, AlignmentType.RIGHT), even: mk(evenText, AlignmentType.LEFT) },
    footers: { default: footer(), even: footer() },
    plainHeaders: { default: blankH(), even: blankH() }, plainFooters: { default: blankF(), even: blankF() },
  };
}

/*
 * blocks: [{ cols: 1 | 2, newPage?: bool, plain?: bool(머리글·쪽 번호 없음: 표지·검토 요청), children: [...] }] → docx sections.
 * 앞 블록과 이어지면 CONTINUOUS(같은 쪽에서 단 수만 바뀜), newPage면 NEXT_PAGE.
 */
function sections(blocks, hf) {
  return blocks.filter((b) => b.children.length).map((b, i) => ({
    properties: {
      type: i === 0 ? undefined : (b.newPage ? SectionType.NEXT_PAGE : SectionType.CONTINUOUS),
      page: { size: { width: PAGE.width, height: PAGE.height }, margin: PAGE.margin },
      column: b.cols === 2 ? { count: 2, space: COL_SPACE, equalWidth: true } : { count: 1 },
    },
    headers: b.plain ? hf.plainHeaders : hf.headers, footers: b.plain ? hf.plainFooters : hf.footers,
    children: b.children,
  }));
}

const counts = () => ({ tables: tableNo, figures: figNo });

module.exports = {
  docx, BODY_FONT, HEAD_FONT, TITLE_FONT, CAP_FONT, famOf, SZ, LINE, FULL_W, COL_W, runs, para, P, center, H1, H2, H3, item, HL, table, figure, refPara,
  headerFooter, sections, counts,
};
