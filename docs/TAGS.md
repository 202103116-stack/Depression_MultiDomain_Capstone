# 보존 지점(태그) 정리

태그는 "그 시점의 저장소 전체를 찍어 둔 사진"입니다. 나중에 파일이 바뀌거나 지워져도 태그 이름으로 그때 상태를 꺼낼 수 있습니다.
아래는 오래된 것부터 최신 순입니다. (마지막 정리: 2026-12-13)

| 태그 | 커밋 | 날짜 | 어떤 시점인가 | 그 시점의 대표 파일 |
|---|---|---|---|---|
| `v1-activity-network` | 89e247d | 2026-10-15 | 1차 연구 방향: 걷기·근력운동 조합 × 연락 빈도 → 우울 증상 분석 완료 | `outputs/figures/` (논문·발표자료 없음) |
| `v2-multidomain-final` | fd3b2a8 | 2026-10-16 | 2차 방향(다차원 생활 영역) 논문 초안 완성 | `paper/manuscript_v2.docx` |
| `midterm-2026-10` | 2bcf710 | 2026-11-12 | **중간발표** 통합본(연구 1 다차원 요인 + 연구 2 경제적 역전점) | `presentation/midterm_integrated.pptx`, `paper/manuscript_v2.1.docx` |
| `v4-sport-feedback` | 829b3f6 | 2026-11-12 | 중간발표 피드백 후 스포츠(운동 조합) 방향 v4 | `paper/manuscript_v4.docx` |
| `v5-final-before-feedback` | eb1408d | 2026-12-07 | v5 최종 원고, **12/3 교수님 피드백 반영 전**. 간단한 옛 연구모형이 들어 있는 시점 | `paper/manuscript_v5_final.docx`, `paper/figures/v5/fig_model.png`(옛 간단 모형) |
| `v5-before-writing-revision` | d617acb | 2026-12-10 | 12/3 피드백 반영(표지 담당 교수, 복잡한 연구모형) 후, **글쓰기 팀 수정본 반영 전** | `paper/manuscript_v5_final.docx`, `paper/figures/v5/fig_model.png`(복잡한 모형) |

태그 없이 이후 상태는 브랜치 `paper-v5-revision-2`의 최신 커밋입니다.
- 0ec484f (2026-12-13): 글쓰기 팀 수정본 `졸업논문_수정.docx` 보관, 간단한 연구모형(`fig_model_simple.png`)을 넣은 `졸업논문_수정_연구모형.docx`, 발표자료 v6 생성 스크립트.

## 흐름 한눈에

```
v1(10/15) → v2(10/16) → 중간발표(11/12) → v4 스포츠(11/12)
  → v5 최종·피드백 전(12/07) → 12/3 피드백 반영·글쓰기 수정 전(12/10) → 글쓰기 팀 수정본 반영(12/13, 태그 없음)
```

## 꺼내는 법

파일 하나만 꺼내기(현재 작업은 그대로 둠):

```bash
git show v5-before-writing-revision:paper/manuscript_v5_final.docx > 복원_v5_final.docx
```

그 시점 전체를 둘러보기(새 브랜치로, 원래 브랜치는 안 건드림):

```bash
git switch -c 살펴보기 v5-final-before-feedback
# 다 보고 나서
git switch paper-v5-revision-2
```

GitHub에서는 저장소 화면의 브랜치 선택 버튼 → Tags 탭에서 태그 이름을 누르면 그 시점 파일을 볼 수 있습니다.

## 참고

- 사진과 사진이 들어간 발표자료(`*_photo.pptx/pdf`)는 출처를 확인하지 못해 저장소에 올리지 않았습니다. 어떤 태그에도 없으니 로컬 파일로 따로 보관하세요.
- 원시자료(`data/`)는 이용 규정상 어떤 태그에도 들어 있지 않습니다.
