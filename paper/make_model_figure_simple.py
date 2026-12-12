"""간단한 연구모형(그림 1): 12/3 피드백 이후 '너무 복잡하다'는 의견에 맞춰 다시 그린 판.

v5-final-before-feedback 태그의 단순 모형(독립 → 종속, 조절 위, 통제 아래) 틀을 유지하고,
12/3 피드백 중 모형에 필요한 것만 반영한다.
  - 독립변수: 신체활동 4개와 일반 생활요인 5개를 나눠 보이고, 두 요인 조합 30개(20 + 10)를 명시
  - 조절변수: 소득 수준(균등화 소득 하위 20% vs 상위 20%)
  - 화살표는 관련성(인과효과 아님), 보조 분석(H1·H3b·H4)은 그림에서 빼고 각주로만 표시

실행: python paper/make_model_figure_simple.py
산출: paper/figures/v5/fig_model_simple.png (흑백, 400 dpi, KoPubWorld바탕)
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import FancyArrowPatch, Rectangle

OUT = Path(__file__).resolve().parent / "figures" / "v5"
INK = "#151515"
REG, BOLD = "KoPubWorldBatang Light", "KoPubWorldBatang Bold"


def configure_font():
    available = {f.name for f in font_manager.fontManager.ttflist}
    missing = [n for n in (REG, BOLD) if n not in available]
    if missing:
        raise RuntimeError(f"글꼴 설치 필요: {missing}")
    plt.rcParams.update({"font.family": REG, "axes.unicode_minus": False})


def main():
    configure_font()
    OUT.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(10.0, 5.9), dpi=150)
    fig.subplots_adjust(left=0.01, right=0.99, bottom=0.01, top=0.99)
    ax.set(xlim=(0, 100), ylim=(0, 59))
    ax.axis("off")

    def text(x, y, s, size=12, bold=False, ha="center"):
        ax.text(x, y, s, fontsize=size, color=INK, ha=ha, va="center",
                fontfamily=BOLD if bold else REG, linespacing=1.45)

    def frame(x, y, w, h, dashed=False, lw=1.2):
        ax.add_patch(Rectangle((x, y), w, h, facecolor="white", edgecolor=INK, linewidth=lw,
                               linestyle=(0, (5, 3)) if dashed else "-", zorder=0))

    def arrow(a, b, dashed=False):
        ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=16, linewidth=1.4,
                                     color=INK, shrinkA=0, shrinkB=0,
                                     linestyle=(0, (4, 3)) if dashed else "-"))

    # 독립변수 ------------------------------------------------------------
    text(22, 56.2, "독립변수", 14, bold=True)
    frame(1, 13.5, 42, 40.5)
    frame(3, 31, 18.5, 20.5, lw=0.9)
    text(12.25, 48.6, "신체활동 4개", 12, bold=True)
    text(12.25, 39.6, "걷기 실천\n중강도 이상 유산소\n근력운동 주 2일 이상\n복합 신체활동 충족", 10.5)
    frame(22.5, 31, 18.5, 20.5, lw=0.9)
    text(31.75, 48.6, "일반 생활요인 5개", 12, bold=True)
    text(31.75, 39.6, "담배제품 미사용\n고위험음주 아님\n아침식사 주 5회 이상\n사회적 연결\n저녁 칫솔질", 10.5)
    text(22, 27.6, "▼  두 요인씩 짝지음", 10.5)
    text(22, 22.6, "두 요인 조합 30개", 13, bold=True)
    text(22, 17.4, "신체활동 × 일반 4×5 = 20개  +  일반 × 일반 10개", 10.5)

    # 종속변수 ------------------------------------------------------------
    text(84, 41.2, "종속변수", 14, bold=True)
    frame(71, 24, 26, 14.5)
    text(84, 31.2, "우울 증상\nPHQ-9 ≥ 5점", 13)

    # 조절변수 ------------------------------------------------------------
    text(57, 56.2, "조절변수", 14, bold=True)
    frame(47.5, 45.5, 19, 8.5)
    text(57, 49.75, "소득 수준\n하위 20% vs 상위 20%", 11)

    # 경로 ----------------------------------------------------------------
    arrow((43, 31.2), (71, 31.2))
    arrow((57, 45.5), (57, 31.6))
    text(57, 27.8, "H2", 13, bold=True)
    text(59.6, 38.5, "H3", 13, bold=True, ha="left")

    # 통제변수 ------------------------------------------------------------
    text(57, 16.2, "통제변수", 14, bold=True)
    frame(46.5, 3, 21, 10.5, dashed=True)
    text(57, 8.25, "인구사회학적 특성\n경제 상태 · 신체건강 상태", 11)
    arrow((67.5, 13.5), (77, 24), dashed=True)

    text(1, 7.5, "주. 화살표는 관련성이며 인과효과가 아님.\n"
                 "     보조 분석(H1·H3b·H4)은 생략함.", 9.5, ha="left")

    path = OUT / "fig_model_simple.png"
    fig.savefig(path, dpi=400, facecolor="white")
    print(path)


if __name__ == "__main__":
    main()
