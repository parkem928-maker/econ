# 우상향 · 고등학교 경제 캠프

GitHub Pages로 올리는 정적 사이트예요. 별도 설치 없이 파일만 올리면 돼요.

## 새 사이트로 올리는 방법
1. GitHub에서 **New repository** → 이름 입력(예: `uptrend` 또는 `econ-camp`) → **Public** → Create.
2. 저장소 화면에서 **Add file → Upload files** → 이 폴더 안의 파일과 `img` 폴더를 **모두** 끌어다 놓고 Commit.
   (폴더째가 아니라, index.html이 저장소 맨 위에 오도록 올려 주세요.)
3. **Settings → Pages** → Source: `Deploy from a branch`, Branch: `main` / `(root)` → Save.
4. 1~2분 뒤 주소가 생겨요: `https://parkem928-maker.github.io/저장소이름/`

## 파일
- index.html : 홈 (소개 · 참여하는 법 · 네 개의 방)
- map.html : 안내도 (34개 소단원 전체, 학습 완료 표시)
- unit1~4.html : 네 개의 방 (차례 · KEY WORD · 소단원 · 확인 문제 · 생각 담벼락)
- games.html / games.js : 미니 게임 6종 (곡선을 움직여라, GDP 스피드 퀴즈, 사탕 한 개 더?, 윈윈 교역 찾기, 환율 롤러코스터, 개념 짝 맞추기)
- econ.css / econ.js : 디자인과 기능
- img/ : 그림
- .nojekyll : GitHub Pages가 파일을 그대로 쓰도록 하는 빈 파일 (지우지 마세요)

## 담벼락 링크 넣기
econ.js 맨 위의 `var WALL={I:'',II:'',III:'',IV:''};` 따옴표 안에
방마다 패들렛 등의 주소를 넣으면 ‘담벼락으로 가기’ 버튼이 연결돼요.
(GitHub에서 econ.js를 열고 연필 아이콘으로 바로 고칠 수 있어요.)

## 저장 방식
학습 완료·KEY WORD 체크는 학생 각자의 브라우저(localStorage)에만 저장돼요.
