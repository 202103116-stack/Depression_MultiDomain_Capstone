"""논문 v5 연구 모형 그림 — 학술지 연구 모형(개념적 틀) 표준 양식: 흑백 직사각형, 실선 화살표, 가설 번호,
조절변수 화살표는 주 경로의 중간을 향함, 통제변수는 점선 상자.

실행: .venv\\Scripts\\python paper/make_model_figure_v5.py
산출: paper/figures/v5/fig_model.png (편집용 원본: paper/figures/v5/fig_model.drawio)
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle

OUT = Path(__file__).resolve().parent / "figures" / "v5"
plt.rcParams.update({"font.family": "KoPubWorldBatang Light", "axes.unicode_minus": False})
BOLD = "KoPubWorldBatang Bold"
K = "black"


def box(ax, x, y, w, h, role, lines, dashed=False):
    ax.add_patch(Rectangle((x, y), w, h, fill=False, ec=K, lw=1.1, ls=(0, (4, 2)) if dashed else "-"))
    ax.text(x + w / 2, y + h + 0.035, role, ha="center", va="bottom", fontsize=10.5, fontfamily=BOLD, color=K)
    ax.text(x + w / 2, y + h / 2, "\n".join(lines), ha="center", va="center", fontsize=9, color=K, linespacing=1.5)


def arrow(ax, a, b, lw=1.3, ls="-"):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=13, lw=lw, color=K, linestyle=ls, shrinkA=0, shrinkB=0))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(7.4, 4.3))
    ax.set_xlim(0, 3.0)
    ax.set_ylim(0, 1.75)
    ax.axis("off")
    # 독립변수(왼쪽), 종속변수(오른쪽), 조절변수(위), 통제변수(아래, 점선)
    box(ax, 0.02, 0.62, 1.0, 0.56, "독립변수", ["생활요인 2개 조합(1:1, 30쌍)", "운동 4개", "(걷기, 유산소, 근력운동, 권고 충족)",
                                                 "일반 생활요인 5개", "(담배 미사용, 절주, 아침식사,", "사회적 연결, 저녁 칫솔질)"])
    box(ax, 1.98, 0.72, 1.0, 0.36, "종속변수", ["우울 증상", "PHQ-9 ≥ 5"])
    box(ax, 1.0, 1.36, 1.0, 0.26, "조절변수", ["경제 수준(소득 하위 20% vs 상위 20%)"])
    box(ax, 1.0, 0.04, 1.0, 0.3, "통제변수", ["인구사회학적 특성, 경제 상태,", "신체건강 상태"], dashed=True)
    arrow(ax, (1.02, 0.90), (1.98, 0.90), lw=1.6)
    ax.text(1.5, 0.87, "H2", ha="center", va="top", fontsize=10, fontfamily=BOLD)
    arrow(ax, (1.5, 1.36), (1.5, 0.915))
    ax.text(1.53, 1.13, "H3", ha="left", va="center", fontsize=10, fontfamily=BOLD)
    arrow(ax, (2.0, 0.19), (2.48, 0.72), ls=(0, (4, 2)))
    fig.tight_layout()
    fig.savefig(OUT / "fig_model.png", dpi=300, bbox_inches="tight", facecolor="white")
    print("저장:", OUT / "fig_model.png")


if __name__ == "__main__":
    main()
