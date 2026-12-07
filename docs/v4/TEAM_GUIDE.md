# 팀원용 안내 — 최종 발표 전 피드백 반영 작업

저장소: https://github.com/202103116-stack/Depression_MultiDomain_Capstone (공개 저장소라 로그인 없이 받을 수 있음)

지금까지의 작업은 모두 GitHub에 올라가 있습니다. 최신 원고는 `paper/manuscript_v5_final.pdf`입니다.
교수님 피드백을 반영하기 전 상태는 태그 **`v5-final-before-feedback`**으로 보존해 두었습니다. 무엇을 고쳐도 이 시점으로 언제든 돌아올 수 있으니 마음껏 실험해도 됩니다.

---

## 0. 한눈에 보기

| 하고 싶은 일 | 필요한 것 | 바로 가기 |
|---|---|---|
| 원고 읽고 의견만 주기 | 없음 | GitHub에서 `paper/manuscript_v5_final.pdf` 열기 |
| **원고 문장·구조 고치기** | Git, Node.js (원자료 필요 없음) | 1 → 2-1 → 3-A |
| **분석 수정·추가** | Git, Python 3.11, **원자료** | 1 → 2-1, 2-2 → 3-B |
| 그림 고치기 | Python 3.11 (원자료 필요 없음) | 1 → 2-2 → 3-C |

---

## 1. 내 컴퓨터로 가져오기

### 처음 한 번만
1. **Git 설치**: https://git-scm.com 에서 설치합니다(설치 선택지는 모두 기본값).
2. **GitHub 초대 수락**: 저장소 주인이 보낸 협업자 초대 메일을 수락합니다. 수락해야 내 작업을 올릴(push) 수 있습니다. 초대를 못 받았다면 GitHub 아이디를 알려 주세요.
3. VS Code에서 `터미널 → 새 터미널`을 열고 한 줄씩 입력합니다.

```powershell
# 저장소 받기 — 기본 브랜치가 최신(v4-sport)이라 그대로 받으면 됩니다
git clone https://github.com/202103116-stack/Depression_MultiDomain_Capstone.git
cd Depression_MultiDomain_Capstone

# 내 작업용 브랜치 만들기 (이름-작업내용, 영문 권장)
git switch -c final-이름-작업내용
#   예: git switch -c final-minsu-discussion
```

### 브랜치란?
- `v4-sport`는 **원본**입니다. 직접 고치지 않습니다.
- 내 브랜치는 원본에서 갈라져 나온 **내 전용 작업 공간**입니다. 여기서 무엇을 해도 원본과 다른 팀원의 작업은 그대로입니다.
- 작업이 끝나면 Pull Request로 원본에 합칩니다(4번 참고).
- 지금 어느 브랜치에 있는지 보려면 `git branch`를 입력하세요. 별표 `*`가 현재 위치입니다.

> git이 어렵다면 GitHub 저장소 화면의 초록색 `Code → Download ZIP`으로 받아도 됩니다. 다만 ZIP으로 받은 폴더는 GitHub와 연결되지 않아서, 고친 파일을 팀원에게 직접 전달해야 합니다.

---

## 2. 환경 준비 (폴더마다 한 번)

### 2-1. 원고를 만들 때 — Node.js
1. https://nodejs.org 에서 LTS 버전을 설치합니다.
2. 원고용 패키지를 설치합니다.
```powershell
cd paper
npm install
cd ..
```
3. 원고 글꼴(HY견명조, HY신명조, 함초롬바탕)이 컴퓨터에 없으면 Word에서 다른 글꼴로 보입니다. 함초롬바탕은 한컴오피스나 한컴 글꼴 배포처에서 받을 수 있습니다.

### 2-2. 분석·그림을 다룰 때 — Python 3.11
1. https://www.python.org/downloads/ 에서 **3.11.x**를 설치합니다. 설치 첫 화면에서 "Add python.exe to PATH"를 체크하세요.
2. 가상환경을 만들고 패키지를 설치합니다.
```powershell
py -3.11 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
$env:PYTHONIOENCODING = "utf-8"     # 터미널을 새로 열 때마다 입력 (한글 출력 깨짐 방지)
```
3. **분석을 다시 돌릴 사람만**: 질병관리청에서 받은 2025 지역사회건강조사 원시자료 `chs25_all.sas7bdat`를 `data/raw/`에 넣고 분석표를 만듭니다(약 5분). 저장소에는 원자료가 없습니다(이용 규정).
```powershell
.venv\Scripts\python src\preprocess.py          # 1차 분석표(가구 분할 정보의 출처)
.venv\Scripts\python src\v2\preprocess_v2.py    # 연구 1·2가 쓰는 분석표
.venv\Scripts\python src\v4\outcomes_v4.py      # PHQ-9 ≥ 5·우울감 경험 결과변수
```

---

## 3. 무엇을 어디서 고치나

전체 흐름은 다음과 같습니다.

```
원자료 → [분석 코드 src/v4/] → 집계표 outputs/v4/reports/*.csv
                               → 그림 outputs/v4/figures/, paper/figures/v5/
       → [paper/build_paper_data_v4.py] → paper/paper_data_v4.json (원고에 들어가는 숫자)
       → [paper/build_manuscript_v5.js] → paper/manuscript_v5_final.docx
```

원고의 숫자는 손으로 쓰지 않고 `paper_data_v4.json`에서 자동으로 들어갑니다. 그래서 분석을 바꾸면 원고 숫자도 자동으로 따라옵니다.

### 3-A. 원고 문장·구조 고치기 (원자료 필요 없음)

- **고칠 파일**: `paper/build_manuscript_v5.js`. 원고의 모든 문장, 표, 장 구성이 이 파일 안에 있습니다. 문장은 `P("...")`, 장 제목은 `H1(...)`, 절 제목은 `H2(...)` 형태입니다.
  - 예: Ⅲ장 변수 설명 → 파일에서 `"2. 변수"`를 검색합니다.
  - 서식(글꼴, 표 모양, 머리글)은 `paper/journal_helpers.js`에 있습니다.
- **원고 다시 만들기**:
```powershell
node paper\build_manuscript_v5.js --final    # → paper/manuscript_v5_final.docx (제출본)
node paper\build_manuscript_v5.js --draft    # → paper/manuscript_v5_draft.docx (검토용 초안)
```
- **PDF**: 만든 docx를 Word로 열어 `다른 이름으로 저장 → PDF`로 저장합니다.
- **연구 모형 그림(그림 1)**: `paper/make_model_figure_v5.py`로 만듭니다. 손으로 편집하려면 draw.io에서 `paper/figures/v5/fig_model.drawio`를 엽니다.

> ⚠️ **docx를 Word에서 직접 고치지 마세요.** 다음에 누군가 스크립트로 원고를 다시 만들면 Word에서 고친 내용이 모두 사라집니다. 문장은 반드시 `build_manuscript_v5.js`에서 고칩니다.
> 꼭 Word로 의견을 주고 싶다면 "변경 내용 추적"이나 메모로 남겨 주세요. 담당자가 스크립트에 옮기면 됩니다.

### 3-B. 분석 수정·추가 (원자료 필요)

| 원고 내용 | 코드 | 결과 |
|---|---|---|
| 결과변수(PHQ-9 ≥ 5, 우울감 경험, ≥ 10) | `src/v4/outcomes_v4.py` | `a_*.csv` |
| 운동 × 생활요인 조합, 탐색·확인 (H2) | `src/v4/combo_v4.py`, `combo_patterns_v4.py` | `c1_*.csv` |
| 30쌍 순위, 소득 계층별 순위(형평성) | `src/v4/ranking_v4.py`, `ranking_income_v4.py`, `prevalence_v4.py` | `r_*.csv` |
| 교차 결과 ML (H4) | `src/v4/train_cross_v4.py` | `c2_*.csv` |
| 조합 가중 모델 | `src/v4/train_weighted_v4.py` | `c3_*.csv` |
| 생활요인 개수, 경제적 역전점 (H3b) | `src/v4/update_y5_v4.py` | `e1_*`, `e2_*.csv` |
| 영역별 ML (H1) | `src/v4/domain_ml_y5_v4.py` | `e1_ml_*.csv` |

- **통제변수 목록**은 `src/v2/survey_regression_v2.py`의 `SPEC`에 있습니다. 조합 분석은 인구·경제·신체건강 변수를 모두 쓰고(`COMBO_ADJUST`), 역전점 분석은 경제 변수를 뺍니다(`src/v3/common_v3.py`의 `ADJ`).
- 결과 파일은 모두 `outputs/v4/reports/`에 저장됩니다.
- **실행 순서와 시간**: 오래 걸리는 단계가 있으니 노트북 절전을 해제하세요.
```powershell
.venv\Scripts\python src\v4\combo_v4.py             # 약 40분 (--reuse-explore 로 확인 단계만 다시)
.venv\Scripts\python src\v4\combo_patterns_v4.py
.venv\Scripts\python src\v4\train_cross_v4.py       # 약 25분
.venv\Scripts\python src\v4\train_weighted_v4.py    # 약 35분
.venv\Scripts\python src\v4\update_y5_v4.py
.venv\Scripts\python src\v4\domain_ml_y5_v4.py      # 약 40분
.venv\Scripts\python src\v4\ranking_v4.py
.venv\Scripts\python src\v4\ranking_income_v4.py
.venv\Scripts\python src\v4\prevalence_v4.py
```
  바꾼 분석 한두 개만 다시 돌려도 됩니다.
- **원고에 반영**:
```powershell
.venv\Scripts\python paper\build_paper_data_v4.py   # 집계표 → paper_data_v4.json
node paper\build_manuscript_v5.js --final
```
  새 숫자를 원고에 넣으려면 `build_paper_data_v4.py`에 그 값을 추가하고, `build_manuscript_v5.js`에서 `D.이름`으로 불러 씁니다.

### 3-C. 그림 고치기 (원자료 필요 없음, 집계표만 사용)

```powershell
.venv\Scripts\python src\v4\figures_v4.py           # 발표용 → outputs/v4/figures/
$env:PAPER_FIG = "1"
.venv\Scripts\python src\v4\figures_v4.py           # 논문용(그림 속 제목 없음) → paper/figures/v5/
Remove-Item Env:PAPER_FIG
```

---

## 4. 작업 저장하고 올리기, 합치기

```powershell
# 작업 저장 (자주 하세요)
git add -A
git commit -m "무엇을 했는지 한 줄 (예: 논의 3절에 스포츠 정책 시사점 추가)"

# GitHub에 올리기 — 처음 한 번은 -u origin 브랜치이름
git push -u origin final-이름-작업내용
# 두 번째부터는
git push
```

**원본에 합치기 (Pull Request)**
1. 올린 뒤 GitHub 저장소 화면에 뜨는 `Compare & pull request`를 누릅니다.
2. base가 **`v4-sport`**인지 확인하고, 무엇을 왜 바꿨는지 적어 만듭니다.
3. 다른 팀원 한 명이 확인한 뒤 `Merge`합니다.

**다른 팀원이 합친 최신 내용 받아오기**
```powershell
git switch v4-sport
git pull
git switch final-이름-작업내용
git merge v4-sport          # 내 브랜치에 최신 원본 반영
```

### 충돌을 줄이는 팀 규칙
- **`build_manuscript_v5.js`는 한 파일이라 여럿이 동시에 고치면 충돌이 납니다.** 장별로 담당을 나누세요(예: Ⅰ·Ⅱ장 / Ⅲ장 / Ⅳ장 결과 / Ⅴ장 논의). 그리고 자기 장 부분만 고칩니다.
- 생성된 `manuscript_v5_*.docx/pdf`는 충돌이 나도 합칠 수 없는 파일입니다. Pull Request에는 `.js` 수정만 넣고, 원고 파일은 합친 뒤 한 사람이 다시 만들어 올리는 것을 권합니다.
- 무엇을 왜 바꿨는지 `docs/v4/WORKFLOW_v4.md` 맨 아래에 짧게 기록하세요(날짜, 요청, 바꾼 내용). 판단 근거가 필요한 결정은 `docs/decision_log.md`에 남깁니다.

---

## 5. 꼭 지킬 것

- **원자료와 개인 단위 결과는 절대 올리거나 공유하지 않습니다**(지역사회건강조사 이용 규정). `data/` 폴더는 GitHub에 올라가지 않도록 설정되어 있으니, 원자료나 개인별 표를 `data/` 밖으로 옮기지 마세요. 공유는 집계 결과(표, 그림)만 합니다.
- **이 저장소는 공개입니다.** 다른 사람이 쓴 논문 원문(PDF)은 올리지 말고 `docs/reference/`에 두세요. 이 폴더는 올라가지 않도록 설정되어 있습니다.
- `v4-sport`에 직접 push하지 말고 내 브랜치에서 Pull Request로 합칩니다.

---

## 6. 문제가 생겼을 때

| 상황 | 해결 |
|---|---|
| 내 브랜치에서 고친 것을 마지막 저장 시점으로 되돌리고 싶다 | `git restore 파일경로` (주의: 저장 안 한 수정은 사라짐) |
| 피드백 반영 전 원본을 보고 싶다 | `git switch -c 보기용 v5-final-before-feedback` 또는 GitHub의 Tags에서 `v5-final-before-feedback` |
| push가 거부된다 | 협업자 초대를 수락했는지 확인하세요. 원본에 새 내용이 있으면 위의 "최신 내용 받아오기"를 먼저 합니다 |
| 한글이 깨져 나온다 | `$env:PYTHONIOENCODING = "utf-8"` 입력 후 다시 실행 |
| `node` 실행 시 `Cannot find module 'docx'` | `cd paper; npm install; cd ..` |
| scikit-learn 설치 오류 (Windows) | `requirements.txt`의 버전을 그대로 쓰세요(이유는 `docs/decision_log.md` D-01) |

---

## 7. 어디를 보면 되나

| 알고 싶은 것 | 파일 |
|---|---|
| 최신 원고 | `paper/manuscript_v5_final.pdf` |
| 피드백 반영 계획, 분석 결과, 원고 변경 기록 | `docs/v4/REQUEST_v4.md`, `docs/v4/WORKFLOW_v4.md` |
| 왜 그렇게 정했는지(변수, 기준, 방법) | `docs/decision_log.md` |
| 변수 정의(지침서 대조) | `docs/v2/data_dictionary_v2.md` |
| 이전 단계 연구 1(다차원 요인), 연구 2(경제적 역전점) | `docs/v2/WORKFLOW_v2.md`, `docs/v3/WORKFLOW_v3.md` |

**보존 시점(태그)**: `midterm-2026-10`(중간발표), `v4-sport-feedback`(중간 피드백 반영 분석), **`v5-final-before-feedback`(최종 원고, 이번 작업의 출발점)**
