"""v5 연구모형: H2 조합 분석과 H3a 소득에 따른 관련성 차이(인과 DAG 아님).

실행: python paper/make_model_figure_v5.py
산출: paper/figures/v5/fig_model.png (흑백, 400 dpi)
정의: src/v4/ranking_v4.py, combo_v4.py, combo_patterns_v4.py에 대응.
기존 fig_model.drawio는 이 스크립트가 생성하거나 갱신하지 않는다.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import FancyArrowPatch, Rectangle
from matplotlib.transforms import Bbox

OUT = Path(__file__).resolve().parent / "figures" / "v5"
INK = "#151515"


def configure_font():
    """원고용 글꼴 우선, macOS·Linux·Windows의 한글 글꼴도 지원."""
    available = {f.name for f in font_manager.fontManager.ttflist}
    for name in ("KoPubWorldDotum Medium", "KoPubWorldDotum Light",
                 "Apple SD Gothic Neo", "AppleGothic", "NanumGothic",
                 "Noto Sans CJK KR", "Malgun Gothic"):
        if name in available:
            plt.rcParams.update({"font.family": name, "axes.unicode_minus": False})
            return name
    raise RuntimeError("KoPubWorldDotum 또는 Noto Sans CJK KR 등의 한글 글꼴이 필요합니다.")


def main():
    font = configure_font()
    OUT.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(9.4, 9.0), dpi=150)
    fig.subplots_adjust(left=0.015, right=0.985, bottom=0.015, top=0.985)
    ax.set(xlim=(0, 100), ylim=(0, 100))
    ax.axis("off")
    labels = []
    arrows = []

    def text(x, y, value, size=13, bold=False, bounds=None):
        t = ax.text(x, y, value, fontsize=size, color=INK, ha="center", va="center",
                    fontweight="bold" if bold else "normal", linespacing=1.25)
        labels.append((t, bounds))

    def frame(x, y, w, h, dashed=False, shade=False):
        ax.add_patch(Rectangle((x, y), w, h, facecolor="#f4f4f4" if shade else "white",
                               edgecolor=INK, linewidth=1.15,
                               linestyle=(0, (5, 3)) if dashed else "-", zorder=0))
        return (x, y, x+w, y+h)

    def arrow(start, end, dashed=False):
        arrows.append((start, end))
        ax.add_patch(FancyArrowPatch(start, end, arrowstyle="-|>", mutation_scale=15,
                                     linewidth=1.35, color=INK, shrinkA=0, shrinkB=1,
                                     linestyle=(0, (4, 3)) if dashed else "-"))

    sport = frame(2, 75, 45, 23)
    life = frame(53, 75, 45, 23)
    text(24.5, 95, "운동 관련 지표 4개", 15, True, sport)
    text(24.5, 84, "걷기 실천\n중강도 이상 유산소 신체활동\n근력운동 주 2일 이상\n신체활동 권고 충족", bounds=sport)
    text(75.5, 95, "일반 생활요인 5개", 15, True, life)
    text(75.5, 84, "담배제품 미사용 / 고위험음주 아님\n아침식사 주 5회 이상\n사회적 연결\n저녁식사 후·잠자기 전 칫솔질", bounds=life)
    arrow((24.5, 75), (24.5, 70))
    arrow((75.5, 75), (75.5, 70))

    pairs = frame(10, 62, 80, 8, shade=True)
    text(50, 68, "주 분석: 두 지표 조합 30개", 15, True, pairs)
    text(50, 63.8, "운동 × 일반: 4 × 5 = 20개  +  일반 × 일반: 5개 중 2개 = 10개", 12.5, bounds=pairs)
    text(50, 59, "운동 × 운동: 4개 중 2개 = 6개 제외 (주 질문의 범위·일부 지표의 구조적 중복)", 11.8)
    arrow((14, 62), (14, 53))

    groups = frame(2, 30, 43, 23)
    text(23.5, 50, "각 조합(A, B)의 네 집단 비교", 14, True, groups)
    text(13, 44.5, "00\n모두 미충족", bounds=groups)
    text(34, 44.5, "10\nA만 충족", bounds=groups)
    text(13, 36.3, "01\nB만 충족", bounds=groups)
    text(34, 36.3, "11\n모두 충족", bounds=groups)
    arrow((45, 40.5), (78, 40.5))
    text(60.8, 36.5, "H2: 조합 관련성", 11.8)
    text(60.8, 31.3, "조정 유병률 차이\n가법 상호작용", 11.5)
    outcome = frame(78, 33, 20, 15)
    text(88, 45.5, "주요 결과변수", 13.5, True, outcome)
    text(88, 39, "우울 증상 여부\nPHQ-9 ≥ 5\n(예 / 아니오)", 12.5, bounds=outcome)
    moderator = frame(49, 48.5, 49, 8, shade=True)
    text(73.5, 54, "조절변수: 경제 수준", 14, True, moderator)
    text(73.5, 50.8, "균등화 소득 하위 20% vs 상위 20%", 12, bounds=moderator)
    arrow((66, 48.5), (66, 40.5), dashed=True)
    text(75, 44.5, "H3a", 12, True)

    controls = frame(2, 12, 96, 13.5, dashed=True)
    text(50, 23.2, "통제변수: 조합 회귀의 공변량 조정", 14, True, controls)
    text(50, 19.6, "인구: 연령·성별·교육·혼인·세대유형  |  경제: 소득·수급·식품안정성·직업", 11.5, bounds=controls)
    text(50, 16.5, "신체건강: BMI·인지 체형·고혈압·당뇨·골다공증·구강건강·저작불편·낙상·사고", 11.5, bounds=controls)
    text(50, 13.6, "조절: 소득 집단 간 관련성 차이  /  통제: 회귀모형의 공변량 조정", 11, bounds=controls)
    arrow((24, 25.5), (24, 30), dashed=True)
    text(28, 27.7, "조정", 10.5)

    auxiliary = frame(2, 3, 96, 7, shade=True)
    text(50, 6.5, "보조 분석: H1 영역별 예측 기여 / H3b 생활요인 개수와 경제적 역전점\nH4 우울 지표 간 예측 비교 및 운동 조합 정보의 추가 기여", 11.5, True, auxiliary)
    text(50, 0.8, "화살표: 분석 흐름과 관련성(인과효과 아님). 점선: 조절·조정 역할.", 10.5)

    # 실제 렌더링에서 잘림과 텍스트 간 겹침을 검사한다.
    fig.canvas.draw()
    renderer = fig.canvas.get_renderer()
    extents = []
    for label, bounds in labels:
        extent = label.get_window_extent(renderer)
        assert fig.bbox.contains(extent.x0, extent.y0) and fig.bbox.contains(extent.x1, extent.y1), label.get_text()
        if bounds:
            x0, y0, x1, y1 = bounds
            container = Bbox.from_extents(*ax.transData.transform((x0, y0)), *ax.transData.transform((x1, y1)))
            assert container.contains(extent.x0, extent.y0) and container.contains(extent.x1, extent.y1), (label.get_text(), bounds, ax.transData.inverted().transform_bbox(extent).bounds)
        for previous, previous_extent in extents:
            assert not extent.overlaps(previous_extent), (previous.get_text(), label.get_text(), previous_extent.bounds, extent.bounds)
        extents.append((label, extent))
    for start, end in arrows:
        a, b = ax.transData.transform(start), ax.transData.transform(end)
        line_bounds = Bbox.from_extents(min(a[0], b[0])-1, min(a[1], b[1])-1,
                                        max(a[0], b[0])+1, max(a[1], b[1])+1)
        for label, extent in extents:
            assert not line_bounds.overlaps(extent), ("화살표와 텍스트 겹침", label.get_text())
    target = OUT / "fig_model.png"
    fig.savefig(target, dpi=400, facecolor="white")
    plt.close(fig)
    print(f"저장: {target} (3760 × 3600 px, 400 dpi; 글꼴: {font})")
    print("검증: 텍스트의 그림·상자 경계와 텍스트·화살표 간 겹침 검사 통과")


if __name__ == "__main__":
    main()
