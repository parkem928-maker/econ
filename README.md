# 우상향 · 고등학교 경제 캠프 (econ 폴더)

GitHub Pages(Bookcamp 저장소)에 그대로 올리는 정적 사이트예요.

## 올리는 방법
1. 이 `econ` 폴더를 Bookcamp 저장소 맨 위(index.html이 있는 곳)에 통째로 올린다.
2. 주소: https://parkem928-maker.github.io/Bookcamp/econ/
3. 기존 홈(index.html)에서 연결하려면 원하는 곳에 아래 한 줄을 넣는다.
   `<a href="econ/">우상향 · 경제 캠프 →</a>`

## 파일
- index.html : 홈 (소개 · 참여하는 법 · 네 개의 방)
- map.html : 안내도 (34개 소단원 전체, 학습 완료 표시)
- unit1~4.html : 네 개의 방 (차례 · KEY WORD · 소단원 · 확인 문제 · 생각 담벼락)
- econ.css / econ.js : 디자인과 기능
- img/ : 그림

## 담벼락 링크 넣기
econ.js 맨 위의 `var WALL={I:'',II:'',III:'',IV:''};` 따옴표 안에
방마다 패들렛 등의 주소를 넣으면 ‘담벼락으로 가기’ 버튼이 연결돼요.

## 저장 방식
체크(학습 완료, KEY WORD)는 학생 각자의 브라우저(localStorage)에만 저장돼요.
서버나 선생님에게 전송되지 않아요.
