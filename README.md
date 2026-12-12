# 우상향 · 고등학교 경제

GitHub Pages로 올리는 정적 사이트예요. 별도 설치 없이 파일만 올리면 돼요.

## 올리는 방법 (처음)
1. GitHub에서 **New repository** → 이름 입력(예: `uptrend`) → **Public** → Create.
2. **Add file → Upload files** → 이 폴더 안의 파일과 `img` 폴더를 **모두** 끌어다 놓고 Commit.
   (index.html이 저장소 맨 위에 오도록 올려 주세요.)
3. **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1~2분 뒤 주소가 생겨요: `https://parkem928-maker.github.io/저장소이름/`

## 업데이트할 때
같은 저장소에 **Upload files**로 새 파일을 덮어 올리고, 이제 쓰지 않는 `map.html`이 남아 있다면 지워 주세요. `img/scene` 폴더도 꼭 함께 올려 주세요.

## 파일
- index.html : 홈 (산등성이 장면 · 단원 바로 가기 · 전체 차례 · 놀이터 배너)
- unit1~4.html : 단원 페이지 (차례 · KEY WORD · 소단원 · 🖐 직접 움직여 보기 · ✍️ 직접 적는 칸 · 확인 문제 · 나의 답 노트)
- economists.html : 경제학자 더 알아보기(애덤 스미스·마르크스·케인스) + 심화 탐구(경제학의 10가지 원리, 노동 경제학)
- games.html / games.js : 게임 5종 (무역의 시대, CEO의 촉, 시장 경매사, GDP 타이쿤, 환율 트레이더)
- lab.js : 움직이는 그래프 11개
- motion.js : 글자 등장, 스크롤하면 구름 속으로 내려가는 효과, 스크롤 등장 효과
- econ.css / econ.js : 디자인과 공통 기능
- img/scene/ : 산등성이 그림 (뒤 배경 jpg + 앞 산 webp 두 겹, 그 사이에 큰 글자가 들어가요)
- img/ : 교재 그림
- .nojekyll : 지우지 마세요

## 저장 방식
학습 완료·KEY WORD 체크·✍️ 직접 적은 답·게임 최고 기록은 학생 각자의 브라우저(localStorage)에만 저장돼요.
적은 답은 각 단원 맨 아래 **나의 답 노트**에서 [📋 내 답 복사] 또는 [⬇ 텍스트 파일로 저장]으로 모아 제출할 수 있어요(학번·이름 칸 포함).
