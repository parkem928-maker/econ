# 우상향 · 고등학교 경제

GitHub Pages로 올리는 정적 사이트예요. 별도 설치 없이 파일만 올리면 돼요.

## 올리는 방법 (처음)
1. GitHub에서 **New repository** → 이름 입력(예: `uptrend`) → **Public** → Create.
2. **Add file → Upload files** → 이 폴더 안의 파일과 `img` 폴더를 **모두** 끌어다 놓고 Commit.
   (index.html이 저장소 맨 위에 오도록 올려 주세요.)
3. **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1~2분 뒤 주소가 생겨요: `https://parkem928-maker.github.io/저장소이름/`

## 업데이트할 때
같은 저장소에 **Upload files**로 새 파일을 덮어 올리고, 이제 쓰지 않는 `map.html`은 저장소에서 지워 주세요.

## 파일
- index.html : 홈 (단원 → 중단원 → 소단원으로 바로 이동, 학습 진도 표시)
- unit1~4.html : 단원 페이지 (차례 · KEY WORD · 소단원 · 🖐 직접 움직여 보기 · 확인 문제 · 생각해 보기 모음)
- lab.js : 🖐 움직이는 그래프 11개 (생산 가능 곡선, 한계 편익, 수요·공급, 가격 규제·잉여, 후방 굴절 노동 공급, 명목·실질 GDP, 총수요·총공급, 교역 조건, 관세, 환율)
- games.html / games.js : 게임 5종 (무역의 시대, 뉴스 캐처, 균형점 사냥, GDP 바구니, 환율 트레이더)
- econ.css / econ.js : 디자인과 공통 기능
- img/ : 그림
- .nojekyll : GitHub Pages가 파일을 그대로 쓰도록 하는 빈 파일 (지우지 마세요)

## 저장 방식
학습 완료·KEY WORD 체크·게임 최고 기록은 학생 각자의 브라우저(localStorage)에만 저장돼요.
