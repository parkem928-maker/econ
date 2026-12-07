/* 우상향 · games (real-time & negotiation). Vanilla JS, touch friendly. */
(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var S={get:function(k){try{return localStorage.getItem('econ:'+k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem('econ:'+k,v)}catch(e){}}};
function best(k,v){var b=+(S.get('best-'+k)||0);if(v>b){S.set('best-'+k,v);return {b:v,nw:true}}return {b:b,nw:false}}
function showBest(){$$('[data-best]').forEach(function(e){var b=S.get('best-'+e.dataset.best);e.textContent=b?'최고 '+(+b).toLocaleString():'기록 없음'})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function toast(stage,html,cls){var t=document.createElement('div');t.className='gtoast '+(cls||'');t.innerHTML=html;stage.appendChild(t);setTimeout(function(){t.classList.add('out')},1700);setTimeout(function(){t.remove()},2200)}
var RUN={},INIT={};function stopAll(){Object.keys(RUN).forEach(function(k){RUN[k]&&RUN[k]()});RUN={}}

/* ---------- picker ---------- */
function open(id,noScroll){stopAll();$$('.game').forEach(function(g){g.hidden=g.id!==id});$$('.gpick [data-g]').forEach(function(b){b.classList.toggle('on',b.dataset.g===id)});var g=$('#'+id);if(g){INIT[id]();if(!noScroll)g.scrollIntoView({behavior:'smooth',block:'start'})}}
$$('.gpick [data-g]').forEach(function(b){b.addEventListener('click',function(){open(b.dataset.g)})});

/* =========================================================
   1. 뉴스 캐처 — falling headlines, sort into 4 bins
   ========================================================= */
var NEWS=[
['커피','원두 가격 급등','S-','생산 비용 ↑ → 공급 감소'],['커피','“하루 두 잔, 건강에 좋다” 연구 발표','D+','선호 ↑ → 수요 증가'],['커피','대체재인 녹차 가격 하락','D-','대체재 가격 ↓ → 수요 감소'],
['아이스크림','기록적인 폭염','D+','선호 ↑ → 수요 증가'],['아이스크림','제조 기술 혁신','S+','기술 발전 → 공급 증가'],['아이스크림','원료 우유 가격 상승','S-','생산 비용 ↑ → 공급 감소'],
['전기차','정부 구매 보조금 확대','D+','소비자가 사기 쉬워짐 → 수요 증가'],['전기차','배터리 가격 하락','S+','생산 비용 ↓ → 공급 증가'],['휘발유차','전기차 가격 대폭 하락','D-','대체재 가격 ↓ → 수요 감소'],
['스마트폰','반도체 부품 가격 상승','S-','생산 비용 ↑ → 공급 감소'],['딸기','딸기 재배 농가 증가','S+','공급자 수 ↑ → 공급 증가'],['딸기','냉해로 수확량 급감','S-','자연재해 → 공급 감소'],
['버터','대체재 마가린 가격 상승','D+','대체재 가격 ↑ → 수요 증가'],['핫도그 빵','보완재 소시지 가격 급등','D-','보완재 가격 ↑ → 수요 감소'],['테니스 라켓','테니스 열풍','D+','선호 ↑ → 수요 증가'],
['마스크','미세먼지 심해짐','D+','필요 ↑ → 수요 증가'],['쌀','벼 재배 기술 발달','S+','기술 발전 → 공급 증가'],['영화관 팝콘','영화관 관객 급감','D-','보완재(영화) 소비 ↓ → 수요 감소'],
['택시','택시 기사 수 감소','S-','공급자 수 ↓ → 공급 감소'],['비행기 표','항공유 가격 하락','S+','생산 비용 ↓ → 공급 증가'],['우산','장마 시작','D+','필요 ↑ → 수요 증가'],
['자전거','공유 자전거 확산','D-','대체재 등장 → 수요 감소'],['소고기','국민 소득 증가','D+','정상재 → 소득 ↑ 수요 증가'],['빵','밀가루 가격 하락','S+','원료 가격 ↓ → 공급 증가'],
['노트북','“다음 달 가격 인하” 소문','D-','가격 하락 예상 → 지금 수요 감소'],['금','“금값 더 오른다” 전망','D+','가격 상승 예상 → 지금 수요 증가'],['생수','생산 공장 화재','S-','생산 차질 → 공급 감소'],
['도넛','생산 자동화 로봇 도입','S+','기술 발전 → 공급 증가'],['휘발유','산유국 원유 감산','S-','원료 가격 ↑ → 공급 감소'],['아파트','대출 금리 인상','D-','구매 부담 ↑ → 수요 감소'],
['배추','정부 생산 보조금 지급','S+','생산 비용 ↓ → 공급 증가'],['담배','생산자에게 세금 부과','S-','생산 비용 ↑ → 공급 감소'],['캠핑 용품','캠핑 예능 프로그램 인기','D+','선호 ↑ → 수요 증가'],
['원두','커피 전문점 수 급감','D-','원두를 사는 곳 ↓ → 수요 감소'],['한우','사육 두수 증가','S+','공급자 ↑ → 공급 증가']];
var BIN={'D+':'수요 증가','D-':'수요 감소','S+':'공급 증가','S-':'공급 감소'};

INIT.g1=function(){
  var g=$('#g1'),stage=$('.stage',g),hud=$('.hud',g);stage.innerHTML='<div class="gover"><h3>뉴스 캐처</h3><p>헤드라인이 떨어져요! 바닥에 닿기 전에 <b>맨 아래 카드</b>가 어떤 변화인지 아래 버튼을 눌러 분류하세요.<br>연속으로 맞히면 콤보 점수 · 목숨 3개</p><button class="go" type="button">시작!</button></div>';
  hud.innerHTML='';$$('.bins button',g).forEach(function(b){b.disabled=true});
  $('.go',stage).onclick=start;
  function start(){
    stage.innerHTML='';var cards=[],score=0,life=3,combo=0,t0=performance.now(),last=0,spawnGap=2600,speed=38,deck=shuffle(NEWS),di=0,alive=true,raf;
    $$('.bins button',g).forEach(function(b){b.disabled=false;b.onclick=function(){pick(b.dataset.k)}});
    function hudr(){hud.innerHTML='<span>점수 <b>'+score+'</b></span><span>콤보 <b>'+combo+'</b></span><span>'+'❤️'.repeat(life)+'🤍'.repeat(3-life)+'</span>'}
    function spawn(){if(di>=deck.length){deck=shuffle(NEWS);di=0}var n=deck[di++],c=document.createElement('div');c.className='ncard';c.innerHTML='<small>['+n[0]+' 시장]</small>'+n[1];
      var w=stage.clientWidth;c.style.left=(8+Math.random()*Math.max(1,w-200))+'px';stage.appendChild(c);cards.push({el:c,y:-60,n:n})}
    function front(){var f=null;cards.forEach(function(c){if(!f||c.y>f.y)f=c});cards.forEach(function(c){c.el.classList.toggle('front',c===f)});return f}
    function pick(k){var f=front();if(!f||!alive)return;cards.splice(cards.indexOf(f),1);
      if(k===f.n[2]){combo++;var add=10*Math.min(combo,5);score+=add;f.el.classList.add('hit');toast(stage,'+'+add+' '+f.n[3],'good')}
      else{combo=0;life--;f.el.classList.add('miss');toast(stage,'정답: <b>'+BIN[f.n[2]]+'</b> — '+f.n[3],'bad')}
      setTimeout(function(){f.el.remove()},400);hudr();if(life<=0)end()}
    function loop(t){if(!alive)return;var dt=Math.min(50,t-(last||t))/1000;last=t;var H=stage.clientHeight;
      var el=(t-t0)/1000;speed=38+el*1.6;spawnGap=Math.max(1100,2600-el*28);
      if(!cards.length||t-loop.ls>spawnGap){spawn();loop.ls=t}
      cards.slice().forEach(function(c){c.y+=speed*dt;c.el.style.transform='translateY('+c.y+'px)';if(c.y>H-56){cards.splice(cards.indexOf(c),1);c.el.classList.add('miss');setTimeout(function(){c.el.remove()},400);combo=0;life--;toast(stage,'놓쳤어요! 정답: <b>'+BIN[c.n[2]]+'</b> — '+c.n[3],'bad');hudr();if(life<=0)end()}});
      front();if(alive)raf=requestAnimationFrame(loop)}
    loop.ls=0;
    function end(){alive=false;cancelAnimationFrame(raf);$$('.bins button',g).forEach(function(b){b.disabled=true});var r=best('g1',score);
      var o=document.createElement('div');o.className='gover';o.innerHTML='<h3>게임 끝!</h3><p class="big">'+score+'점</p><p>'+(r.nw?'🎉 새 최고 기록!':'최고 기록 '+r.b+'점')+'</p><p class="tip">💡 상품 <b>자체의 가격</b>이 변하면 곡선 위를 이동(수요량·공급량 변화)! 다른 요인이 변해야 곡선 자체가 이동해요.</p><button class="go" type="button">다시 하기</button>';stage.appendChild(o);$('.go',o).onclick=start;showBest()}
    hudr();raf=requestAnimationFrame(loop);
    RUN.g1=function(){alive=false;cancelAnimationFrame(raf)};
  }
};

/* =========================================================
   2. 균형점 사냥 — tap the intersection
   ========================================================= */
INIT.g2=function(){
  var g=$('#g2'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover"><h3>균형점 사냥</h3><p>수요 곡선과 공급 곡선이 나타나면 <b>균형점</b>을 재빨리 콕! 가까울수록, 빠를수록 고득점.<br>후반에는 곡선이 <b>이동</b>해요 — 새 균형점을 찾으세요!</p><button class="go" type="button">시작!</button></div>';
  $('.go',stage).onclick=start;
  var NS='http://www.w3.org/2000/svg';
  function start(){
    var round=0,score=0,timer,alive=true,t0,LIM=6000;
    RUN.g2=function(){alive=false;clearInterval(timer)};
    next();
    function next(){if(!alive)return;round++;if(round>8)return end();
      var W=340,H=260,L=40,B=230,T=14,R=328;
      // D: p = a - s1 q ; S: p = b + s2 q   in domain 0..10
      var s1=.5+Math.random()*1.2,s2=.5+Math.random()*1.2,qe=3+Math.random()*4,pe=3+Math.random()*4,a=pe+s1*qe,b=pe-s2*qe,shift=null,a1=a,b1=b;
      if(round>4){var k=['D+','D-','S+','S-'][Math.random()*4|0],d=1.2+Math.random()*1.2;shift=k;if(k==='D+')a1=a+d;if(k==='D-')a1=a-d;if(k==='S+')b1=b-d;if(k==='S-')b1=b+d}
      var X=function(q){return L+q/10*(R-L)},Y=function(p){return B-p/10*(B-T)};
      function line(aa,ss,sign){var pts=[];for(var q=0;q<=10;q+=.05){var p=aa+sign*ss*q;if(p>=0&&p<=10)pts.push(X(q).toFixed(1)+','+Y(p).toFixed(1))}return pts.length>1?'M'+pts[0]+' L'+pts[pts.length-1]:''}
      var svg='<svg viewBox="0 0 '+W+' '+H+'" class="g2svg"><path d="M'+L+' 8 V'+B+' H334" fill="none" stroke="#1B2230" stroke-width="1.4"/><text x="'+(L-4)+'" y="12" font-size="11" text-anchor="end" fill="#5E6577">가격</text><text x="334" y="248" font-size="11" text-anchor="end" fill="#5E6577">수량</text>';
      if(shift){svg+='<path d="'+line(a,s1,-1)+'" stroke="#2F7FC8" stroke-width="2" stroke-dasharray="5 4" opacity=".35"/><path d="'+line(b,s2,1)+'" stroke="#E4683F" stroke-width="2" stroke-dasharray="5 4" opacity=".35"/>'}
      svg+='<path d="'+line(a1,s1,-1)+'" stroke="#2F7FC8" stroke-width="3.2"/><path d="'+line(b1,s2,1)+'" stroke="#E4683F" stroke-width="3.2"/></svg>';
      var q1=(a1-b1)/(s1+s2),p1=b1+s2*q1;
      stage.innerHTML='<div class="g2q">'+(shift?'<b class="shift">'+BIN[shift]+'!</b> 새 균형점을 찍으세요':'균형점을 찍으세요')+'<span class="tbar"><i></i></span></div>'+svg;
      hud.innerHTML='<span>라운드 <b>'+round+'/8</b></span><span>점수 <b>'+score+'</b></span>';
      var sv=$('svg',stage),bar=$('.tbar i',stage),done=false;t0=performance.now();
      clearInterval(timer);timer=setInterval(function(){var e=performance.now()-t0;bar.style.width=Math.max(0,100-e/LIM*100)+'%';if(e>LIM&&!done){done=true;clearInterval(timer);reveal(null)}},50);
      sv.addEventListener('pointerdown',function(ev){if(done)return;done=true;clearInterval(timer);var r=sv.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width*W,py=(ev.clientY-r.top)/r.height*H;reveal({x:px,y:py})});
      function reveal(p){var ex=X(q1),ey=Y(p1),pts=0,msg;
        var c=document.createElementNS(NS,'circle');c.setAttribute('cx',ex);c.setAttribute('cy',ey);c.setAttribute('r',7);c.setAttribute('fill','#DCE83A');c.setAttribute('stroke','#1B2230');c.setAttribute('stroke-width','1.6');sv.appendChild(c);
        if(p){var m=document.createElementNS(NS,'circle');m.setAttribute('cx',p.x);m.setAttribute('cy',p.y);m.setAttribute('r',6);m.setAttribute('fill','none');m.setAttribute('stroke','#1B2230');m.setAttribute('stroke-width','2');sv.appendChild(m);
          var d=Math.hypot(p.x-ex,p.y-ey),sp=Math.max(0,1-(performance.now()-t0)/LIM);pts=Math.max(0,Math.round((100-d*2.5)*(0.6+0.4*sp)));msg=d<10?'🎯 명중!':d<25?'아깝다!':'빗나감'}
        else msg='⏰ 시간 초과';
        score+=pts;var info=shift?(shift[0]==='D'?'수요':'공급')+' 곡선이 '+(shift[1]==='+'?'오른쪽':'왼쪽')+'으로 → 가격 '+(p1>(b+s2*((a-b)/(s1+s2)))?'상승':'하락')+', 거래량 '+(q1>(a-b)/(s1+s2)?'증가':'감소'):'수요량 = 공급량';
        var o=document.createElement('div');o.className='g2res';o.innerHTML='<b>'+msg+' +'+pts+'</b> <small>'+info+'</small>';stage.appendChild(o);
        hud.innerHTML='<span>라운드 <b>'+round+'/8</b></span><span>점수 <b>'+score+'</b></span>';
        setTimeout(next,1500)}
    }
    function end(){var r=best('g2',score);stage.innerHTML='<div class="gover"><h3>사냥 끝!</h3><p class="big">'+score+'점 <small>/ 800</small></p><p>'+(r.nw?'🎉 새 최고 기록!':'최고 기록 '+r.b+'점')+'</p><button class="go" type="button">다시 하기</button></div>';$('.go',stage).onclick=start;showBest()}
  }
};

/* =========================================================
   3. GDP 타이쿤 — isometric village builder (canvas)
   ========================================================= */
var BLD={
 road:   {n:'도로',     ic:'🛣️',cost:300,  d:'건물은 도로와 맞닿아야 일할 수 있어요 · 정부 투자'},
 house:  {n:'주택',     ic:'🏠',cost:3000, d:'일꾼 +2명이 살아요 · 주거 투자'},
 farm:   {n:'밀 농장',  ic:'🌾',cost:5000, t:1.6,out:'wheat', d:'밀 생산 · 중간재',w:'🧑‍🌾'},
 mill:   {n:'제분소',   ic:'🏭',cost:8000, t:2.4,inp:{wheat:2},out:'flour',d:'밀 2 → 밀가루 1 · 중간재',w:'👷'},
 bakery: {n:'빵집',     ic:'🥐',cost:10000,t:2.0,inp:{flour:1},out:'bread',d:'밀가루 1 → 빵 · 최종재 9,000원',w:'🧑‍🍳'},
 cafe:   {n:'카페',     ic:'☕',cost:6000, t:3.2,out:'coffee',d:'커피 · 서비스 1,500원',w:'🧑‍💼'},
 factory:{n:'기계 공장',ic:'⚙️',cost:22000,t:9.0,out:'machine',d:'기계 · 투자재 → 생산성 +8%',w:'🧑‍🔧'},
 abroad: {n:'해외 공장',ic:'🚢',cost:15000,t:3.0,out:'abroad', d:'강가(항구)에만 · 국외 생산 GDP ✗',w:'🧑‍💼'}};
var P0={bread:9000,coffee:1500,machine:20000,abroad:5000};
var TIPS={wheat:'🌾 밀은 <b>중간재</b>! 빵값에 이미 들어가니까 GDP에 따로 세지 않아요.',flour:'밀가루도 <b>중간재</b>예요. 최종 생산물인 빵이 팔릴 때 GDP에 들어가요.',
 bread:'🥐 빵(최종 생산물) 판매 → <b>GDP ↑</b>', coffee:'☕ 서비스도 시장에서 거래되면 <b>GDP</b>에 포함!',
 machine:'⚙️ 새로 만든 기계는 <b>투자</b>로 GDP에 포함되고, 앞으로의 생산성도 높여요.',abroad:'🚢 해외 공장 소득은 돈은 벌지만 <b>국외 생산이라 우리 GDP ✗</b> (GNI에는 포함)',
 build:'🏗️ 새 건물·도로를 짓는 것도 <b>건설 투자</b>라서 GDP에 포함돼요.',noroad:'🛣️ 도로와 맞닿지 않은 건물은 일꾼이 출근할 수 없어요!'};
INIT.g3=function(){
  var g=$('#g3'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover ty"><h3>GDP 타이쿤</h3><p>강가의 작은 마을을 맡았어요. <b>도로를 깔고 건물을 지어</b> 5년 동안 마을의 GDP를 우상향시켜 보세요!<br>아래 도구 막대에서 건물을 고르고 땅을 누르면 지어져요. 건물을 누르면 일꾼을 배치할 수 있고, 톡톡 누르면 더 열심히 일해요.<br><small>1년 = 40초 · 해마다 GDP 결산 · 무엇이 GDP에 들어가고 안 들어갈까?</small></p><button class="go" type="button">마을 세우기 🏘️</button></div>';
  $('.go',stage).onclick=start;
  var raf;RUN.g3=function(){cancelAnimationFrame(raf)};
  function start(){
    cancelAnimationFrame(raf);
    var N=14,TW=64,TH=32,YEAR=40;
    // ---------- world ----------
    var map=[],B=[],walkers=[],floats=[],smoke=[];
    var R=(function(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}})(7);
    for(var i=0;i<N;i++){map[i]=[];for(var j=0;j<N;j++){map[i][j]={t:(i>=12)?'water':'grass',tree:false,sh:R()*.12,b:null}}}
    map[11][3].t='water';map[11][4].t='water';map[11][10].t='water';
    for(i=0;i<=10;i++)map[i][6].t='road';for(j=2;j<=12;j++)map[5][j].t='road';
    for(i=0;i<N;i++)for(j=0;j<N;j++){var c=map[i][j];if(c.t==='grass'&&R()<.22&&!(Math.abs(i-5)<=1||Math.abs(j-6)<=1))c.tree=true;else if(c.t==='grass'&&R()<.16)c.fl=['#E4683F','#F2D14B','#FFFFFF','#C8A2E8'][R()*4|0]}
    var st={money:12000,pop:0,inv:{wheat:0,flour:0},mach:0,pm:1,year:1,t:YEAR,chores:0,seen:{},Y:[],tool:'sel',sel:null,pause:false},cur;
    function newYear(){cur={bread:0,coffee:0,machine:0,build:0,help:0,abroad:0,wheat:0,flour:0,used:0,chores:st.chores,pm:st.pm}}
    newYear();
    function place(k,i,j,free){var b={k:k,i:i,j:j,w:0,p:0,bob:0,id:Math.random()};map[i][j].b=b;map[i][j].tree=false;B.push(b);if(k==='house')st.pop+=2;return b}
    place('house',6,5,true);place('house',4,5,true);var f0=place('farm',4,7,true);f0.w=2;
    // ---------- helpers ----------
    function won(v){return Math.round(v).toLocaleString()+'원'}
    function used(){return B.reduce(function(a,b){return a+(b.w||0)},0)}
    function idle(){return st.pop-st.chores-used()}
    function fac(){return 1+.08*st.mach}
    function nb(i,j){return [[i+1,j],[i-1,j],[i,j+1],[i,j-1]].filter(function(p){return p[0]>=0&&p[1]>=0&&p[0]<N&&p[1]<N})}
    function roadOK(b){return nb(b.i,b.j).some(function(p){return map[p[0]][p[1]].t==='road'})}
    function waterOK(i,j){return nb(i,j).some(function(p){return map[p[0]][p[1]].t==='water'})}
    function nom(y){return y.bread*P0.bread*y.pm+y.coffee*P0.coffee*y.pm+y.machine*P0.machine*y.pm+y.build+y.help}
    function real(y){return y.bread*P0.bread+y.coffee*P0.coffee+y.machine*P0.machine+(y.build+y.help)/y.pm}
    function tip(k){if(!st.seen[k]){st.seen[k]=1;toast(stage,TIPS[k],(k==='abroad'||k==='wheat'||k==='flour'||k==='noroad')?'bad':'good')}}
    // ---------- DOM ----------
    stage.innerHTML='<canvas class="tyc"></canvas><div class="ty-inv"><span>🌾 밀 <b class="iw">0</b></span><span>🥣 밀가루 <b class="if">0</b></span><small>중간재 창고</small><span class="ty-pr">🛠 ×<b class="pf"></b></span></div>'+
      '<div class="ty-zoom"><button type="button" data-z="1.2">＋</button><button type="button" data-z="0.83">－</button></div>'+
      '<div class="ty-panel" hidden></div><div class="ty-bar">'+['sel','road','house','farm','mill','bakery','cafe','factory','abroad','bull'].map(function(k){var b=BLD[k];
        var ic=k==='sel'?'👆':k==='bull'?'🪓':b.ic,nm=k==='sel'?'선택':k==='bull'?'철거':b.n,c=b?'<em>'+(b.cost/1000)+'천</em>':'';return '<button type="button" data-t="'+k+'"'+(k==='sel'?' class="on"':'')+'><span>'+ic+'</span><b>'+nm+'</b>'+c+'</button>'}).join('')+'</div>';
    var cv=$('canvas',stage),ctx=cv.getContext('2d'),panel=$('.ty-panel',stage),dpr=Math.min(2,window.devicePixelRatio||1);
    var cam={x:0,y:0,s:1};
    function resize(){var r=stage.getBoundingClientRect();cv.width=r.width*dpr;cv.height=r.height*dpr;cv.style.width=r.width+'px';cv.style.height=r.height+'px';
      var fit=Math.min(r.width/(N*TW*0.98),(r.height-90)/(N*TH*1.05));cam.s=Math.max(.8,Math.min(1.6,fit*1.7));cam.x=r.width/2+TW*cam.s*.3;cam.y=(r.height-80)/2-11*TH/2*cam.s}
    resize();addEventListener('resize',resize);
    $$('.ty-bar button',stage).forEach(function(b){b.onclick=function(){st.tool=b.dataset.t;$$('.ty-bar button',stage).forEach(function(x){x.classList.toggle('on',x===b)});if(st.tool!=='sel'){st.sel=null;panel.hidden=true}
      var bb=BLD[st.tool];if(bb)toast(stage,bb.ic+' <b>'+bb.n+'</b> ('+won(bb.cost*st.pm)+') — '+bb.d+'<br>지을 땅을 누르세요','good')}});
    $$('.ty-zoom button',stage).forEach(function(b){b.onclick=function(){cam.s=Math.max(.45,Math.min(2.2,cam.s*+b.dataset.z))}});
    // ---------- projection ----------
    function P(i,j){return {x:cam.x+(i-j)*TW/2*cam.s,y:cam.y+(i+j)*TH/2*cam.s}}
    function pick(sx,sy){var wx=(sx-cam.x)/cam.s,wy=(sy-cam.y)/cam.s,a=wy/(TH/2),b=wx/(TW/2);return {i:Math.round((a+b)/2),j:Math.round((a-b)/2)}}
    // ---------- input ----------
    var down=null;
    cv.addEventListener('pointerdown',function(e){var r=cv.getBoundingClientRect();down={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,rx:e.clientX-r.left,ry:e.clientY-r.top};cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.abs(dx)+Math.abs(dy)>7)down.moved=true;if(down.moved){cam.x=down.cx+dx;cam.y=down.cy+dy}});
    cv.addEventListener('pointerup',function(){if(down&&!down.moved)tap(down.rx,down.ry);down=null});
    cv.addEventListener('wheel',function(e){e.preventDefault();cam.s=Math.max(.45,Math.min(2.2,cam.s*(e.deltaY<0?1.1:.91)))},{passive:false});
    function tap(sx,sy){if(st.pause)return;var t=pick(sx,sy);if(t.i<0||t.j<0||t.i>=N||t.j>=N)return;var c=map[t.i][t.j],tool=st.tool;
      if(tool==='sel'){if(c.b){st.sel=c.b;showPanel();if(c.b.w>0&&BLD[c.b.k].t){c.b.p+=.34;c.b.bob=1;var q=P(t.i,t.j);floats.push({x:q.x,y:q.y-40*cam.s,wx:t.i,wy:t.j,t:'💦',l:0,c:'#2F7FC8'})}}else{st.sel=null;panel.hidden=true}return}
      if(tool==='bull'){if(c.b){var bb=c.b;if(bb.k==='house'){if(idle()<2){toast(stage,'그 집에 사는 일꾼이 일하는 중이에요. 먼저 일꾼을 빼 주세요.','bad');return}st.pop-=2}B.splice(B.indexOf(bb),1);c.b=null;if(st.sel===bb){st.sel=null;panel.hidden=true}}else if(c.t==='road'){c.t='grass'}return}
      var bd=BLD[tool],cost=Math.round(bd.cost*st.pm);
      if(c.t==='water'){toast(stage,'물 위에는 지을 수 없어요','bad');return}
      if(c.b||(tool==='road'&&c.t==='road'))return;
      if(tool==='abroad'&&!waterOK(t.i,t.j)){toast(stage,'🚢 해외 공장은 강가(물과 맞닿은 땅)에 지어야 배로 갈 수 있어요','bad');return}
      if(st.money<cost){toast(stage,'💰 돈이 부족해요 ('+won(cost)+' 필요)','bad');return}
      st.money-=cost;cur.build+=cost;tip('build');
      if(tool==='road'){c.t='road';c.tree=false}else{var nbb=place(tool,t.i,t.j);if(!roadOK(nbb))tip('noroad');st.sel=nbb;showPanel()}
      var q=P(t.i,t.j);floats.push({wx:t.i,wy:t.j,t:'건설 투자 +'+won(cost),l:0,c:'#3E7B33'});
    }
    function showPanel(){var b=st.sel;if(!b){panel.hidden=true;return}var d=BLD[b.k];panel.hidden=false;
      if(b.k==='house'){panel.innerHTML='<b>'+d.ic+' 주택</b><p>일꾼 2명이 살아요. 마을 인구 '+st.pop+'명</p><button type="button" class="x">닫기</button>';$('.x',panel).onclick=function(){st.sel=null;panel.hidden=true};return}
      panel.innerHTML='<b>'+d.ic+' '+d.n+'</b><p>'+d.d+'</p><div class="pw"><button type="button" class="m">−</button><span>'+(d.w||'👷')+' <b class="wc">'+b.w+'</b>명</span><button type="button" class="p">＋</button></div><div class="pbar"><i></i></div><p class="pst"></p><small>건물을 톡톡 누르면 생산이 빨라져요</small><button type="button" class="x">닫기</button>';
      $('.m',panel).onclick=function(){if(b.w>0)b.w--;$('.wc',panel).textContent=b.w};
      $('.p',panel).onclick=function(){if(idle()>0){b.w++;$('.wc',panel).textContent=b.w}else toast(stage,'쉬는 일꾼이 없어요. 🏠 주택을 지으면 일꾼이 늘어요!','bad')};
      $('.x',panel).onclick=function(){st.sel=null;panel.hidden=true}}
    // ---------- production ----------
    function produce(b){var d=BLD[b.k],o=d.out;
      if(d.inp){for(var k in d.inp)if(st.inv[k]<d.inp[k]){b.p=1;b.lack=k;return false}for(k in d.inp)st.inv[k]-=d.inp[k]}
      b.lack=null;b.p-=1;b.bob=1;var txt,col;
      if(o==='wheat'||o==='flour'){st.inv[o]++;cur[o]++;txt='+1 '+(o==='wheat'?'밀':'밀가루')+' (중간재)';col='#8A7A50'}
      else if(o==='abroad'){var v=P0.abroad*st.pm;st.money+=v;cur.abroad+=v;txt='+'+won(v)+' GDP✗';col='#B9701E'}
      else if(o==='machine'){cur.machine++;st.mach++;txt='기계 설치! GDP +'+won(P0.machine*st.pm);col='#3E7B33'}
      else{var pr=P0[o]*st.pm;st.money+=pr;cur[o]++;txt='+'+won(pr)+' GDP↑';col='#3E7B33'}
      floats.push({wx:b.i,wy:b.j,t:txt,l:0,c:col});tip(o);return true}
    // ---------- walkers ----------
    var roads=function(){var r=[];for(var i=0;i<N;i++)for(var j=0;j<N;j++)if(map[i][j].t==='road')r.push([i,j]);return r};
    function syncWalkers(){var want=Math.min(60,used()+Math.max(0,idle())+st.pop*2+4),rs=roads();if(!rs.length)return;
      while(walkers.length<want){var s=rs[Math.random()*rs.length|0];walkers.push({i:s[0],j:s[1],ti:s[0],tj:s[1],u:1,col:['#C8281E','#2F7FC8','#E4B33F','#3E9B5B','#8A4FBF','#E4683F'][Math.random()*6|0],sp:.7+Math.random()*.6})}
      if(walkers.length>want)walkers.length=want}
    function stepWalker(w,dt){w.u+=dt*w.sp;if(w.u>=1){w.i=w.ti;w.j=w.tj;w.u=0;var opts=nb(w.i,w.j).filter(function(p){return map[p[0]][p[1]].t==='road'});
        if(!opts.length||map[w.i][w.j].t!=='road'){var rs=roads();if(rs.length){var s=rs[Math.random()*rs.length|0];w.i=w.ti=s[0];w.j=w.tj=s[1]}return}
        nb(w.i,w.j).forEach(function(p){var bb=map[p[0]][p[1]].b;if(bb&&(bb.k==='cafe'||bb.k==='bakery')&&bb.w>0&&Math.random()<.06)floats.push({wx:p[0],wy:p[1],t:bb.k==='cafe'?'☕ 맛있다!':'🥐 냠냠',l:.3,c:'#5A4632'})});var back=opts.filter(function(p){return !(p[0]===w.pi&&p[1]===w.pj)});var n=(back.length?back:opts)[Math.random()*(back.length?back.length:opts.length)|0];w.pi=w.i;w.pj=w.j;w.ti=n[0];w.tj=n[1]}}
    // ---------- drawing ----------
    function dia(x,y,s,fill,stroke){ctx.beginPath();ctx.moveTo(x,y-TH/2*s);ctx.lineTo(x+TW/2*s,y);ctx.lineTo(x,y+TH/2*s);ctx.lineTo(x-TW/2*s,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
    function shade(hex,f){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;r=Math.max(0,Math.min(255,r*f));g=Math.max(0,Math.min(255,g*f));b=Math.max(0,Math.min(255,b*f));return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
    function box(x,y,sz,h,col,top){sz=Math.min(.96,sz*1.22);h*=1.3;var s=cam.s,w=TW/2*sz*s,hh=TH/2*sz*s,H=h*s;
      ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x,y+hh);ctx.lineTo(x,y+hh-H);ctx.lineTo(x-w,y-H);ctx.closePath();ctx.fillStyle=shade(col,.82);ctx.fill();
      ctx.beginPath();ctx.moveTo(x,y+hh);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y-H);ctx.lineTo(x,y+hh-H);ctx.closePath();ctx.fillStyle=shade(col,.66);ctx.fill();
      ctx.beginPath();ctx.moveTo(x,y-hh-H);ctx.lineTo(x+w,y-H);ctx.lineTo(x,y+hh-H);ctx.lineTo(x-w,y-H);ctx.closePath();ctx.fillStyle=top||shade(col,1.08);ctx.fill();return {w:w,hh:hh,H:H}}
    function roof(x,y,sz,h,rh,col){sz=Math.min(.96,sz*1.22);h*=1.3;rh*=1.3;var s=cam.s,w=TW/2*sz*s,hh=TH/2*sz*s,H=h*s,R=rh*s;
      ctx.beginPath();ctx.moveTo(x-w,y-H);ctx.lineTo(x,y+hh-H);ctx.lineTo(x,y-H-R);ctx.closePath();ctx.fillStyle=shade(col,.95);ctx.fill();
      ctx.beginPath();ctx.moveTo(x,y+hh-H);ctx.lineTo(x+w,y-H);ctx.lineTo(x,y-H-R);ctx.closePath();ctx.fillStyle=shade(col,.72);ctx.fill()}
    function windows(x,y,sz,h,s,col){ctx.fillStyle=col||'#FFF3C4';for(var k=0;k<2;k++){var fx=x-TW/2*sz*s*(.35+.3*k),fy=y+TH/2*sz*s*(.35+.3*k)-h*s*.55;ctx.fillRect(fx-2*s,fy-3*s,4*s,5*s)}}
    function person(x,y,col,s,bob){var b=bob?Math.abs(Math.sin(bob))*3*s:0;ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x,y,3*s,1.4*s,0,0,7);ctx.fill();
      ctx.fillStyle=col;ctx.fillRect(x-1.8*s,y-8*s-b,3.6*s,6*s);ctx.fillStyle='#F2C9A0';ctx.beginPath();ctx.arc(x,y-10*s-b,2.1*s,0,7);ctx.fill()}
    function tree(x,y,s,t){ctx.fillStyle='#6B4A2B';ctx.fillRect(x-1.5*s,y-8*s,3*s,8*s);var sw=Math.sin(t*1.5+x)*.8*s;
      ctx.fillStyle='#2F6B32';ctx.beginPath();ctx.moveTo(x-9*s,y-6*s);ctx.lineTo(x+sw,y-30*s);ctx.lineTo(x+9*s,y-6*s);ctx.fill();ctx.fillStyle='#3E8A3F';ctx.beginPath();ctx.moveTo(x-7*s,y-14*s);ctx.lineTo(x+sw,y-36*s);ctx.lineTo(x+7*s,y-14*s);ctx.fill()}
    function drawBuilding(b,x,y,t){var s=cam.s*1.3,k=b.k,bob=b.bob>0?Math.sin(b.bob*Math.PI)*3*s:0,i;
      if(k==='farm'){dia(x,y,s*.96,'#C9B458');ctx.strokeStyle='#A58F3A';ctx.lineWidth=1.2*s;for(i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(x+i*5*s-12*s,y+i*2.5*s-6*s+ (i*0));ctx.lineTo(x+i*5*s+12*s,y+i*2.5*s+6*s);ctx.stroke()}
        ctx.strokeStyle='#7FA34A';for(i=-3;i<=3;i++){var sx=x+i*6*s,sy=y+i*1*s;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy-6*s-Math.sin(t*2+i)*1.5*s);ctx.stroke()}
        box(x+14*s,y-6*s,.32,16,'#B5452F');roof(x+14*s,y-6*s,.32,16,9,'#7A2E1F')}
      else if(k==='house'){box(x,y,.62,20,'#E9DCC4');roof(x,y,.62,20,16,'#C0392B');windows(x,y,.62,20,s)}
      else if(k==='mill'){box(x,y,.55,30,'#D9CFB8');roof(x,y,.55,30,12,'#6E5A44');var cx=x,cy=y-40*s,a=t*(b.w>0?3:0.3);ctx.strokeStyle='#3A3127';ctx.lineWidth=2.6*s;for(i=0;i<4;i++){ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a+i*Math.PI/2)*16*s,cy+Math.sin(a+i*Math.PI/2)*16*s);ctx.stroke()}}
      else if(k==='bakery'){box(x,y,.66,22,'#F1D9B5');roof(x,y,.66,22,10,'#D9822B');windows(x,y,.66,22,s,'#FFD58A');ctx.font=(14*s|0)+'px sans-serif';ctx.textAlign='center';ctx.fillText('🥐',x,y-38*s-bob)}
      else if(k==='cafe'){box(x,y,.62,20,'#FAF6EE','#5B3A29');var w=TW/2*.58*s;for(i=0;i<5;i++){ctx.fillStyle=i%2?'#fff':'#C8281E';ctx.beginPath();var u=i/5,v=(i+1)/5;ctx.moveTo(x-w+w*u,y-20*s+TH/2*.62*s*u);ctx.lineTo(x-w+w*v,y-20*s+TH/2*.62*s*v);ctx.lineTo(x-w+w*v,y-13*s+TH/2*.62*s*v);ctx.lineTo(x-w+w*u,y-13*s+TH/2*.62*s*u);ctx.fill()}ctx.font=(13*s|0)+'px sans-serif';ctx.textAlign='center';ctx.fillText('☕',x,y-30*s-bob)}
      else if(k==='factory'){box(x,y,.8,24,'#9AA3AE','#6F7782');box(x+10*s,y-14*s,.14,44,'#7A6A5A');if(b.w>0&&Math.random()<.08)smoke.push({x:x+10*s,y:y-60*s,l:0});ctx.font=(13*s|0)+'px sans-serif';ctx.textAlign='center';ctx.fillText('⚙️',x-8*s,y-30*s-bob)}
      else if(k==='abroad'){dia(x,y,s*.9,'#8B7355');box(x-6*s,y+2*s,.3,10,'#C8281E');box(x+6*s,y-4*s,.3,10,'#2F7FC8');box(x,y+6*s,.3,10,'#E4B33F');ctx.font=(16*s|0)+'px sans-serif';ctx.textAlign='center';ctx.fillText('🚢',x+18*s,y+4*s+Math.sin(t*2)*2*s)}
      // workers standing in front
      if(BLD[k].t&&b.w>0){for(i=0;i<Math.min(b.w,5);i++)person(x-14*s+i*7*s,y+12*s,'#3A5BA0',s,b.w?t*6+i:0)}
      // status icons
      ctx.textAlign='center';
      if(BLD[k].t&&!roadOK(b)){ctx.font=(14*s|0)+'px sans-serif';ctx.fillText('🚧',x,y-52*s)}
      else if(BLD[k].t&&b.w===0){ctx.font=(13*s|0)+'px sans-serif';ctx.fillText('💤',x+14*s,y-46*s)}
      else if(b.lack){ctx.font=(13*s|0)+'px sans-serif';ctx.fillText(b.lack==='wheat'?'🌾❓':'🥣❓',x,y-52*s)}
      if(BLD[k].t&&b.w>0&&roadOK(b)){var bw=26*s;ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-bw/2,y+18*s,bw,3*s);ctx.fillStyle='#DCE83A';ctx.fillRect(x-bw/2,y+18*s,bw*Math.min(1,b.p),3*s)}
      if(st.sel===b){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([4,3]);dia(x,y,s*1.02,'rgba(255,255,255,.08)','#fff');ctx.setLineDash([])}}
    var hover=null;cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();hover=pick(e.clientX-r.left,e.clientY-r.top)});cv.addEventListener('pointerleave',function(){hover=null});
    function draw(t){var W=cv.width/dpr,H=cv.height/dpr,s=cam.s;ctx.setTransform(dpr,0,0,dpr,0,0);
      var gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#BFD9E8');gr.addColorStop(1,'#E8F0DA');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
      for(var d=0;d<2*N-1;d++)for(var i=0;i<N;i++){var j=d-i;if(j<0||j>=N)continue;var c=map[i][j],q=P(i,j);
        if(c.t==='water'){dia(q.x,q.y,s,'#3E8FB8');ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.beginPath();var o=Math.sin(t*1.6+i+j)*4*s;ctx.moveTo(q.x-10*s+o,q.y);ctx.lineTo(q.x+2*s+o,q.y);ctx.stroke()}
        else if(c.t==='road'){dia(q.x,q.y,s,'#B9AE9C','#A39883');ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(q.x-1*s,q.y-1*s,2*s,2*s)}
        else{var gc=c.sh;dia(q.x,q.y,s,'rgb('+(110+gc*120|0)+','+(160+gc*80|0)+','+(80+gc*60|0)+')','rgba(0,0,0,.06)')}
        if(c.fl&&!c.b&&!c.tree&&c.t==='grass'){ctx.fillStyle=c.fl;for(var fk=0;fk<4;fk++){ctx.beginPath();ctx.arc(q.x+((fk*13+i*7)%22-11)*s,q.y+((fk*7+j*5)%10-5)*s,1.6*s,0,7);ctx.fill()}}
        // edge depth for border tiles
        if(i===N-1||j===N-1){ctx.fillStyle=c.t==='water'?'#2C6E91':'#7A5A3A';ctx.beginPath();if(i===N-1){ctx.moveTo(q.x,q.y+TH/2*s);ctx.lineTo(q.x+TW/2*s,q.y);ctx.lineTo(q.x+TW/2*s,q.y+10*s);ctx.lineTo(q.x,q.y+TH/2*s+10*s)}else{ctx.moveTo(q.x-TW/2*s,q.y);ctx.lineTo(q.x,q.y+TH/2*s);ctx.lineTo(q.x,q.y+TH/2*s+10*s);ctx.lineTo(q.x-TW/2*s,q.y+10*s)}ctx.fill()}
        if(hover&&hover.i===i&&hover.j===j&&st.tool!=='sel'){var ok=c.t!=='water'&&!c.b&&!(st.tool==='abroad'&&!waterOK(i,j));if(st.tool==='bull')ok=!!c.b||c.t==='road';dia(q.x,q.y,s,ok?'rgba(220,232,58,.45)':'rgba(200,40,30,.35)')}
      }
      // objects (trees, buildings, walkers) sorted by depth
      var objs=[];for(i=0;i<N;i++)for(j=0;j<N;j++){var c2=map[i][j];if(c2.tree&&!c2.b)objs.push({d:i+j,f:function(i,j){return function(){var q=P(i,j);tree(q.x,q.y,cam.s,t)}}(i,j)});if(c2.b)objs.push({d:i+j+.1,f:function(b){return function(){var q=P(b.i,b.j);drawBuilding(b,q.x,q.y,t)}}(c2.b)})}
      walkers.forEach(function(w){var fi=w.i+(w.ti-w.i)*w.u,fj=w.j+(w.tj-w.j)*w.u;objs.push({d:fi+fj+.05,f:function(){var q=P(fi,fj);person(q.x+((w.col.charCodeAt(2)%5)-2)*2*s,q.y,w.col,s*.9,t*10)}})});
      objs.sort(function(a,b){return a.d-b.d});objs.forEach(function(o){o.f()});
      smoke=smoke.filter(function(p){p.l+=.016;ctx.fillStyle='rgba(120,120,120,'+(0.45-p.l*.35)+')';ctx.beginPath();ctx.arc(p.x+p.l*10*s,p.y-p.l*30*s,(4+p.l*8)*s,0,7);ctx.fill();return p.l<1.2});
      floats=floats.filter(function(f){f.l+=.012;var q=P(f.wx,f.wy);ctx.globalAlpha=Math.max(0,1-f.l);ctx.font='700 '+Math.max(11,13*s)+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fff';var yy=q.y-58*s-f.l*36;ctx.strokeText(f.t,q.x,yy);ctx.fillStyle=f.c;ctx.fillText(f.t,q.x,yy);ctx.globalAlpha=1;return f.l<1})}
    // ---------- loop ----------
    var last=performance.now(),hudT=0;
    function hudr(){hud.innerHTML='<span>📅 <b>'+st.year+'</b>/5년 <i class="tb"><i style="width:'+(st.t/YEAR*100)+'%"></i></i></span><span>💰 <b>'+won(st.money)+'</b></span><span>👷 쉬는 일꾼 <b>'+Math.max(0,idle())+'</b>/'+st.pop+'</span><span>📈 올해 GDP <b>'+won(nom(cur))+'</b></span>';
      $('.iw',stage).textContent=st.inv.wheat;$('.if',stage).textContent=st.inv.flour;$('.pf',stage).textContent=fac().toFixed(2);
      if(st.sel&&!panel.hidden&&BLD[st.sel.k].t){var pb=$('.pbar i',panel);if(pb)pb.style.width=Math.min(100,st.sel.p*100)+'%';var ps=$('.pst',panel);if(ps)ps.textContent=!roadOK(st.sel)?'🚧 도로와 맞닿아야 일할 수 있어요':st.sel.w===0?'💤 일꾼을 배치하세요':st.sel.lack?'⏳ 재료 부족: '+(st.sel.lack==='wheat'?'밀':'밀가루'):'⚒️ 열심히 생산 중'}}
    function loop(now){var dt=Math.min(.1,(now-last)/1000);last=now;var t=now/1000;
      if(!st.pause){st.t-=dt;
        B.forEach(function(b){var d=BLD[b.k];if(b.bob>0)b.bob=Math.max(0,b.bob-dt*3);if(!d.t||b.w<1||!roadOK(b))return;b.p+=dt*b.w*fac()/d.t;var g=0;while(b.p>=1&&g++<4){if(!produce(b))break}});
        walkers.forEach(function(w){stepWalker(w,dt)});syncWalkers();
        hudT+=dt;if(hudT>.25){hudT=0;hudr()}
        if(st.t<=0){st.pause=true;hudr();yearEnd()}}
      draw(t);raf=requestAnimationFrame(loop)}
    // ---------- year end (report + events) ----------
    var EV=[
      {h:'🧹 집안일이 밀렸어요',p:'누군가는 집안일을 해야 해요. 어떻게 할까요?',o:[
        {t:'일꾼 1명이 집안일 하기',s:'무료 · 그 일꾼은 1년 동안 생산 못 해요',f:function(){st.chores=1},why:'집안일(가사 노동)은 시장에서 거래되지 않아 <b>GDP에 포함되지 않아요</b>.'},
        {t:'가사 도우미 고용 (8,000원)',s:'돈이 들지만 모두가 일할 수 있어요',c:8000,f:function(){st.money-=8000*st.pm;st.chores=0;st.helpNext=8000*st.pm},why:'가사 도우미 <b>서비스는 시장 거래</b> → GDP에 포함!'}]},
      {h:'🚚 중고 기계 시장',p:'이웃 마을이 쓰던 기계를 싸게 판대요.',o:[
        {t:'중고 기계 사기 (12,000원)',s:'생산성 +8%',c:12000,f:function(){st.money-=12000*st.pm;st.mach++;st.usedNext=12000*st.pm},why:'중고품은 이미 과거에 생산된 것 → <b>올해 GDP ✗</b>. 생산성은 올라요!'},
        {t:'사지 않기',s:'기계는 우리 공장에서 새로 만들래요',f:function(){},why:'새로 만든 기계는 투자로 GDP에 포함돼요.'}]},
      {h:'🧳 외국인 근로자가 왔어요',p:'외국인 근로자 2명이 우리 마을에서 일하고 싶대요.',o:[
        {t:'함께 일하기 (+2명)',s:'일꾼이 늘어요',f:function(){st.pop+=2},why:'GDP는 <b>국적이 아니라 ‘국내’</b> 기준! 외국인이 국내에서 생산해도 포함돼요.'}]},
      {h:'📈 물가가 20% 올랐어요',p:'모든 가격이 1.2배가 돼요. 생산량이 그대로면 GDP는 어떻게 될까요?',o:[
        {t:'확인했어요',s:'다음 해 결산에서 명목·실질 GDP를 비교해 보세요',f:function(){st.pm=1.2},why:'가격만 오르면 <b>명목 GDP</b>는 커지지만 <b>실질 GDP</b>(기준 연도 가격)는 그대로예요.'}]}];
    function chart(){var mx=Math.max.apply(0,st.Y.map(function(y){return Math.max(real(y),nom(y))}))||1,W=300,H=120,bw=36;
      var s='<svg viewBox="0 0 '+W+' '+(H+22)+'" class="tychart">',pts=[];
      st.Y.forEach(function(y,i){var x=20+i*56,hr=real(y)/mx*H,hn=nom(y)/mx*H;s+='<rect x="'+x+'" y="'+(H-hn)+'" width="'+bw+'" height="'+hn+'" fill="#E7DCC4" rx="4"/><rect x="'+(x+6)+'" y="'+(H-hr)+'" width="'+(bw-12)+'" height="'+hr+'" fill="#56603A" rx="3"/><text x="'+(x+bw/2)+'" y="'+(H+16)+'" text-anchor="middle" font-size="11" fill="#555">'+(i+1)+'년</text>';pts.push((x+bw/2)+','+(H-hr))});
      if(pts.length>1)s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#C8281E" stroke-width="2.5"/>';
      return s+'</svg><div class="tyleg"><i style="background:#56603A"></i>실질 GDP <i style="background:#E7DCC4"></i>명목 GDP <i style="background:#C8281E;height:3px"></i>추세</div>'}
    function yearEnd(){var y=cur;st.Y.push(y);var r=real(y),n=nom(y),prev=st.Y.length>1?real(st.Y[st.Y.length-2]):0,gr=prev?((r-prev)/prev*100):0;
      var rows=[['🥐 빵',y.bread+'개 × '+won(P0.bread*y.pm),y.bread*P0.bread*y.pm],['☕ 커피',y.coffee+'잔 × '+won(P0.coffee*y.pm),y.coffee*P0.coffee*y.pm],['⚙️ 기계 (투자)',y.machine+'대 × '+won(P0.machine*y.pm),y.machine*P0.machine*y.pm],['🏗️ 건물·도로 건설 (투자)','',y.build],['🧹 가사 도우미 서비스','',y.help]].filter(function(r){return r[2]>0});
      var ex=[];if(y.wheat||y.flour)ex.push('🌾 밀 '+y.wheat+' · 밀가루 '+y.flour+' — 중간재 (빵값에 이미 포함)');if(y.abroad)ex.push('🚢 해외 공장 소득 '+won(y.abroad)+' — 국외 생산');if(y.used)ex.push('🚚 중고 기계 '+won(y.used)+' — 과거 생산물');if(y.chores)ex.push('🧹 일꾼의 집안일 — 시장 거래 아님');
      var lastY=st.year>=5,ev=EV[st.year-1];
      var h='<div class="gover ty sum"><h3>'+st.year+'년차 GDP 결산</h3><div class="sumg"><div><table class="tyt"><tr><th colspan="2">GDP에 포함 ✅</th><th>금액</th></tr>'+(rows.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+won(r[2])+'</td></tr>'}).join('')||'<tr><td colspan="3">생산이 없어요 😢</td></tr>')+
        '<tr class="tot"><td colspan="2">명목 GDP</td><td>'+won(n)+'</td></tr><tr class="tot"><td colspan="2">실질 GDP <small>(1년차 가격 기준)</small></td><td>'+won(r)+'</td></tr>'+(prev?'<tr><td colspan="2">경제 성장률 (실질)</td><td class="'+(gr>=0?'up':'dn')+'">'+(gr>=0?'▲ ':'▼ ')+gr.toFixed(1)+'%</td></tr>':'')+'</table>'+
        (ex.length?'<p class="exl"><b>GDP에 포함 ❌</b><br>'+ex.join('<br>')+'</p>':'')+'</div><div>'+chart()+'</div></div>';
      if(!lastY&&ev){h+='<div class="evc"><b>'+ev.h+'</b><p>'+ev.p+'</p><div class="evo">'+ev.o.map(function(o,i){var dis=o.c&&st.money<o.c*st.pm;return '<button type="button" data-o="'+i+'"'+(dis?' disabled':'')+'><b>'+o.t+'</b><small>'+o.s+(dis?' · 돈 부족':'')+'</small></button>'}).join('')+'</div><p class="why"></p></div>'}
      else h+='<button class="go fin" type="button">최종 결과 보기</button>';
      h+='</div>';stage.insertAdjacentHTML('beforeend',h);var ov=stage.lastElementChild;
      if(!lastY&&ev)$$('.evo button',ov).forEach(function(b){b.onclick=function(){var o=ev.o[+b.dataset.o];o.f();$$('.evo button',ov).forEach(function(x){x.disabled=true});b.classList.add('pick');$('.why',ov).innerHTML='💡 '+o.why+'<br><button class="go nx" type="button">'+(st.year+1)+'년차 시작 →</button>';$('.nx',ov).onclick=function(){ov.remove();next()}}});
      else $('.fin',ov).onclick=end}
    function next(){st.year++;st.t=YEAR;st.pop+=1;newYear();if(st.helpNext){cur.help=st.helpNext;st.helpNext=0}if(st.usedNext){cur.used=st.usedNext;st.usedNext=0}cur.chores=st.chores;cur.pm=st.pm;
      while(idle()<0){var bb=B.filter(function(b){return b.w>0}).pop();if(!bb)break;bb.w--}
      st.pause=false;last=performance.now();showPanel();toast(stage,'📅 '+st.year+'년차 시작! 인구가 늘어 일꾼 +1명','good')}
    function end(){cancelAnimationFrame(raf);var tot=Math.round(st.Y.reduce(function(a,y){return a+real(y)},0)),g1=real(st.Y[0])||1,g5=real(st.Y[4]),x=g5/g1,r=best('g3',tot),
      grade=x>=4?'🏆 우상향의 신':x>=2.5?'🥇 성장 엔진 촌장':x>=1.5?'🥈 꾸준한 성장':'🌱 다음엔 더 위로!';
      stage.innerHTML='<div class="gover ty sum"><h3>5년 통치 끝! '+grade+'</h3>'+chart()+'<p class="big">'+tot.toLocaleString()+'<small>원 · 5년 실질 GDP 합계</small></p><p>1년차 대비 5년차 실질 GDP <b>'+x.toFixed(1)+'배</b> · '+(r.nw?'🎉 새 최고 기록!':'최고 '+r.b.toLocaleString())+'</p><p class="tip">💡 GDP = 일정 기간 동안 <b>한 나라 안</b>에서 <b>새로 생산</b>된 <b>최종</b> 생산물의 <b>시장 가치</b><br>중간재 ✗ · 해외 생산 ✗ · 중고품 ✗ · 가사 노동 ✗ · 투자(기계·건물·도로) ✅ · 외국인의 국내 생산 ✅</p><button class="go" type="button">다시 하기</button></div>';
      $('.go',stage).onclick=start;showBest()}
    syncWalkers();hudr();raf=requestAnimationFrame(loop);RUN.g3=function(){cancelAnimationFrame(raf)};
    toast(stage,'🌾 농장을 눌러 보세요! 아래 도구로 ☕카페나 🏠주택을 지어 마을을 키워요','good');
  }
};

/* =========================================================
   4. 환율 트레이더 — read the news, buy/sell dollars
   ========================================================= */
var FXN=[
['외국인 관광객 사상 최대 기록 예상',-1,'관광객이 달러를 원화로 바꿈 → 달러 공급 ↑ → 환율 하락'],['반도체 수출 역대 최고 전망',-1,'수출 대금(달러) 유입 → 달러 공급 ↑ → 환율 하락'],
['여름 휴가철, 해외여행 출국자 급증',1,'여행 경비로 달러 구입 → 달러 수요 ↑ → 환율 상승'],['외국인 투자자, 국내 주식 대량 매도 후 본국 송금',1,'원화를 팔고 달러 구입 → 달러 수요 ↑ → 환율 상승'],
['국제 원유 가격 급등',1,'원유 수입 대금 증가 → 달러 수요 ↑ → 환율 상승'],['글로벌 기업, 국내에 대규모 공장 설립',-1,'외국인 직접 투자 → 달러 공급 ↑ → 환율 하락'],
['해외 유학생 크게 증가',1,'유학 비용 송금 → 달러 수요 ↑ → 환율 상승'],['K-팝 해외 공연 수익 대거 국내 송금',-1,'달러가 들어와 원화로 환전 → 달러 공급 ↑ → 환율 하락'],
['미국 금리 인상, 자금이 미국으로',1,'더 높은 이자를 찾아 자본 유출 → 달러 수요 ↑ → 환율 상승'],['외국인의 한국 국채 투자 급증',-1,'달러 유입 → 달러 공급 ↑ → 환율 하락'],
['수입 자동차 판매 급증',1,'수입 대금 지급 → 달러 수요 ↑ → 환율 상승'],['한국 조선사, 초대형 선박 수주 대금 입금',-1,'수출 대금 유입 → 달러 공급 ↑ → 환율 하락']];
INIT.g4=function(){
  var g=$('#g4'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover"><h3>환율 트레이더</h3><p>원화 1,000만 원으로 시작! 매일 아침 <b>내일 뉴스</b>를 보고 달러를 <b>살지, 팔지</b> 결정하세요.<br>환율이 오를 것 같으면 달러를 사 두고, 내릴 것 같으면 팔아요. 8일 뒤 총자산은?</p><button class="go" type="button">시작!</button></div>';
  $('.go',stage).onclick=start;
  function start(){
    var won=10000000,usd=0,rate=1350,day=0,hist=[1350],deck=shuffle(FXN).slice(0,8);
    function total(){return Math.round(won+usd*rate)}
    function chart(){var mn=Math.min.apply(0,hist)-30,mx=Math.max.apply(0,hist)+30,W=320,H=120;var pts=hist.map(function(v,i){return (10+i/8*(W-20)).toFixed(1)+','+(H-10-(v-mn)/(mx-mn)*(H-20)).toFixed(1)}).join(' ');
      return '<svg viewBox="0 0 '+W+' '+H+'" class="fxc"><polyline points="'+pts+'" fill="none" stroke="#2F7FC8" stroke-width="3" stroke-linejoin="round"/>'+hist.map(function(v,i){return '<circle cx="'+(10+i/8*(W-20))+'" cy="'+(H-10-(v-mn)/(mx-mn)*(H-20))+'" r="3.5" fill="#fff" stroke="#1C4F8E" stroke-width="1.5"/>'}).join('')+'<text x="'+(W-6)+'" y="14" text-anchor="end" font-size="12" font-weight="700" fill="#1B2230">'+rate.toLocaleString()+'원/$</text></svg>'}
    function render(msg){
      hud.innerHTML='<span>Day <b>'+Math.min(day+1,8)+'/8</b></span><span>원화 <b>'+Math.round(won).toLocaleString()+'</b></span><span>달러 <b>$'+usd.toLocaleString()+'</b></span><span>총자산 <b>'+total().toLocaleString()+'원</b></span>';
      if(day>=8)return end();
      var n=deck[day];
      stage.innerHTML='<div class="fxwrap">'+chart()+'<div class="paper"><small>내일 신문 헤드라인 📰</small><b>'+n[0]+'</b></div>'+(msg?'<p class="fxmsg">'+msg+'</p>':'')+
        '<div class="fxbtn"><button type="button" data-a="buyall">달러 전부 사기</button><button type="button" data-a="buy">절반만 사기</button><button type="button" data-a="hold">그대로</button><button type="button" data-a="sell">절반만 팔기</button><button type="button" data-a="sellall">달러 전부 팔기</button></div></div>';
      $$('.fxbtn button',stage).forEach(function(b){b.onclick=function(){act(b.dataset.a)}});
    }
    function act(a){var n=deck[day];
      if(a==='buyall'||a==='buy'){var spend=a==='buyall'?won:won/2,d=Math.floor(spend/rate);usd+=d;won-=d*rate}
      if(a==='sellall'||a==='sell'){var s=a==='sellall'?usd:Math.floor(usd/2);won+=s*rate;usd-=s}
      var mv=n[1]*(25+Math.random()*35)+(Math.random()-.5)*12,old=rate;rate=Math.round(rate+mv);hist.push(rate);day++;
      var good=(n[1]>0&&usd>0)||(n[1]<0&&usd===0);
      render('<b>'+(rate>old?'📈 환율 상승':'📉 환율 하락')+' '+old.toLocaleString()+' → '+rate.toLocaleString()+'</b><br>'+n[2]+(good?' <span class="ok">👍 좋은 판단!</span>':''));
    }
    function end(){var p=total()-10000000,r=best('g4',Math.max(0,p));stage.innerHTML='<div class="gover"><h3>8일 거래 끝!</h3>'+chart()+'<p class="big">'+(p>=0?'+':'')+p.toLocaleString()+'원</p><p>총자산 '+total().toLocaleString()+'원 · '+(r.nw?'🎉 새 최고 수익!':'최고 수익 '+r.b.toLocaleString()+'원')+'</p><p class="tip">💡 달러 수요 ↑ (수입·해외여행·유학·자본 유출) → 환율 상승 / 달러 공급 ↑ (수출·외국인 관광·투자 유입) → 환율 하락</p><button class="go" type="button">다시 하기</button></div>';$('.go',stage).onclick=start;showBest()}
    render();RUN.g4=function(){};
  }
};

/* =========================================================
   5. 무역의 시대 — negotiate with AI merchants (diplomacy screen)
   ========================================================= */
// our nation: 30 workers; 1 cloth = 1 worker, 1 rice = 2 workers  (opp. cost: cloth = 1/2 rice)
// merchant oc = how many rice they think one cloth is worth (their own opportunity cost)
var MER=[
 {id:'eul',name:'을국 상인 하산',nation:'을국',col:'#3E9B5B',hat:'#E4B33F',oc:1.5,stock:25,greed:.6,pat:3,
  lines:{hi:'어서 오시오, 먼 나라의 친구여! 우리 을국은 쌀이 넘쳐나지만 옷 만드는 솜씨는 영 서툴지요.',ok:'좋소! 거래 성사요. 우리 백성들이 따뜻한 옷을 입게 되겠군.',cnt:'흠… 그 조건이면 우리가 너무 손해요. 이렇게 하면 어떻소?',bad:'허허, 그건 날강도 아니오? 우리가 직접 옷을 만드는 게 낫겠소!',bye:'오늘은 이만 돌아가겠소. 다음 해에 다시 봅시다.',want:'우리는 옷이 필요하오. 쌀이라면 넉넉히 드릴 수 있소.',lack:'우리 창고에 쌀이 그만큼은 없소.'}},
 {id:'jung',name:'정국 상인 마르코',nation:'정국',col:'#8A4FBF',hat:'#C9483B',oc:2,stock:18,greed:.75,pat:2,
  lines:{hi:'흥, 바쁜 몸이니 빨리 끝냅시다. 우리 정국은 옷이 귀해서 값을 잘 쳐 주긴 하지.',ok:'좋아, 이번엔 내가 양보하지. 거래 성사!',cnt:'그 정도로는 안 되지. 내 조건은 이거요.',bad:'날 바보로 아는 거요? 시간 낭비군!',bye:'더 할 말 없소. 난 떠나겠소!',want:'옷을 가져오면 쌀을 주지. 단, 싸게는 안 돼.',lack:'내 배에 실린 쌀이 그만큼은 없소.'}},
 {id:'byung',name:'병국 상인 아냐',nation:'병국',col:'#2F7FC8',hat:'#6B7A8F',oc:.5,stock:15,greed:.5,pat:3,
  lines:{hi:'안녕하세요! 우리 병국도 옷은 잘 만들고 쌀은 어려워요. 그래도 이야기는 해 봐요.',ok:'거래 성사! 고마워요.',cnt:'우리에겐 옷 1벌이 쌀 1/2가마 정도의 가치예요. 이 이상은 어려워요.',bad:'그 조건이면 우리가 직접 옷을 만들래요.',bye:'우리끼리는 서로 얻을 게 별로 없나 봐요. 안녕히!',want:'옷이요? 우리도 옷은 싸게 만들어요…',lack:'쌀이 그만큼은 없어요.'}}];
INIT.g5=function(){
  var g=$('#g5'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover civ"><h3>무역의 시대</h3><p>당신은 <b>우리나라</b>의 지도자! 백성 30명이 일해요. 옷 1벌에 1명, 쌀 1가마에 2명이 필요해요.<br>4년 동안 매년 <b>① 생산</b>을 정하고 <b>② 이웃 나라 상인들과 협상</b>해, 백성이 옷과 쌀을 <b>둘 다 10 이상</b> 넉넉히 누리게 하세요.<br><small>혼자 다 만들면(자급자족) 옷 10·쌀 10 → 매년 20점</small></p><button class="go" type="button">왕좌에 앉기 👑</button></div>';
  $('.go',stage).onclick=start;
  function face(m,mood){var mouth=mood>1?'M-9 9 Q0 16 9 9':mood>0?'M-8 11 H8':'M-9 13 Q0 6 9 13',brow=mood>0?'':'<path d="M-15 -10 L-5 -6 M15 -10 L5 -6" stroke="#1B2230" stroke-width="2.4"/>';
    return '<svg viewBox="-50 -60 100 120" class="mface"><path d="M-40 60 Q-38 20 0 18 Q38 20 40 60Z" fill="'+m.col+'"/><path d="M-12 22 L0 40 L12 22" fill="#fff" opacity=".7"/><circle r="26" cy="-4" fill="#F2C9A0"/><path d="M-30 -18 Q0 -52 30 -18 Q0 -26 -30 -18Z" fill="'+m.hat+'"/><rect x="-34" y="-21" width="68" height="6" rx="3" fill="'+m.hat+'"/>'+brow+'<circle cx="-9" cy="-2" r="3" fill="#1B2230"/><circle cx="9" cy="-2" r="3" fill="#1B2230"/><path d="'+mouth+'" fill="none" stroke="#1B2230" stroke-width="2.4" stroke-linecap="round"/></svg>'}
  function start(){
    var year=1,total=0,log=[],rel={eul:0,jung:0,byung:0},st;
    function prod(){var cl=10;
      stage.innerHTML='<div class="civwrap"><div class="yr">📜 '+year+'년차 · ① 생산</div><div class="throne"><p>백성 30명을 어디에 배치할까요? <small>옷 1벌 = 1명 · 쌀 1가마 = 2명</small></p>'+
        '<input type="range" class="labr" min="0" max="30" step="2" value="10"><div class="pmix"><div><span>👕 옷 담당</span><b class="pc"></b></div><div><span>🌾 쌀 담당</span><b class="pr"></b></div></div>'+
        '<div class="octab"><b>기회비용 메모</b><br>우리나라: 옷 1벌 = 쌀 <b>1/2</b>가마 포기<br>'+MER.map(function(m){return m.nation+' 상인 소문: 옷 1벌을 쌀 '+(m.oc===.5?'1/2':m.oc)+'가마쯤으로 여긴대'}).join('<br>')+'</div>'+
        '<button class="go" type="button">이대로 생산!</button></div></div>';
      var r=$('.labr',stage);function u(){var c=+r.value;$('.pc',stage).textContent=c+'명 → 옷 '+c+'벌';$('.pr',stage).textContent=(30-c)+'명 → 쌀 '+(30-c)/2+'가마'}r.oninput=u;u();
      $('.go',stage).onclick=function(){var c=+r.value;st={cl:c,ri:(30-c)/2,deals:0,met:{}};market()};
      bar();
    }
    function bar(){hud.innerHTML='<span>📜 <b>'+year+'/4</b>년</span>'+(st?'<span>👕 <b>'+st.cl+'</b></span><span>🌾 <b>'+st.ri+'</b></span>':'')+'<span>⭐ <b>'+total+'</b>점</span>'}
    function market(){bar();
      stage.innerHTML='<div class="civwrap"><div class="yr">📜 '+year+'년차 · ② 항구의 상인들 <small>(올해 최대 2번 거래)</small></div><div class="port">'+MER.map(function(m){var gone=st.met[m.id]==='gone',done=st.met[m.id]==='deal';
        return '<button type="button" class="mcard'+(gone||done?' off':'')+'" data-m="'+m.id+'"'+(gone||done||st.deals>=2?' disabled':'')+'>'+face(m,rel[m.id]>0||m.id!=='jung'?2:1)+'<b>'+m.name+'</b><small>'+(done?'✅ 거래 완료':gone?'⛵ 떠남':m.lines.want)+'</small></button>'}).join('')+
        '</div><div class="store">우리 창고 · 👕 옷 <b>'+st.cl+'</b> · 🌾 쌀 <b>'+st.ri+'</b></div><button type="button" class="go endyr">이번 해 마치기 →</button></div>';
      $$('.mcard',stage).forEach(function(b){b.onclick=function(){talk(MER.filter(function(m){return m.id===b.dataset.m})[0])}});
      $('.endyr',stage).onclick=settle;
    }
    function talk(m){
      var pat=m.pat,greed=Math.max(.3,m.greed-rel[m.id]*.1),mood=1+(rel[m.id]>0?1:0),give=Math.min(10,st.cl),get=Math.round(give*.8),said=m.lines.hi,counter=null;
      function rd(){
        stage.innerHTML='<div class="civwrap dip"><div class="yr">🤝 '+m.nation+'과의 협상 <small>인내심 '+'●'.repeat(pat)+'○'.repeat(Math.max(0,m.pat-pat))+'</small></div>'+
        '<div class="dtop">'+face(m,mood)+'<div class="bub"><b>'+m.name+'</b><p>'+said+'</p></div></div>'+
        '<div class="table"><div class="side"><h4>우리가 줄 것</h4><div class="it">👕 옷 <button type="button" data-d="g-">−</button><b>'+give+'</b><button type="button" data-d="g+">+</button></div><small>창고: 옷 '+st.cl+'</small></div>'+
        '<div class="swap">⇄<small>옷 1벌 =<br>쌀 '+(give?Math.round(get/give*100)/100:'-')+'</small></div>'+
        '<div class="side"><h4>상대가 줄 것</h4><div class="it">🌾 쌀 <button type="button" data-d="r-">−</button><b>'+get+'</b><button type="button" data-d="r+">+</button></div><small>상대 창고: 쌀 '+m.stock+'</small></div></div>'+
        '<div class="dbtn">'+(counter?'<button type="button" class="go acc">상대 제안 수락 (옷 '+counter[0]+' ⇄ 쌀 '+counter[1]+')</button>':'')+'<button type="button" class="go prop">이 조건으로 제안</button><button type="button" class="ask">“얼마면 되겠소?”</button><button type="button" class="leave">협상 끝내기</button></div>'+
        '<p class="after">거래하면 우리 창고 → 👕 '+(st.cl-give)+' · 🌾 '+(st.ri+get)+'</p></div>';
        $$('[data-d]',stage).forEach(function(b){b.onclick=function(){var d=b.dataset.d;if(d==='g-')give=Math.max(1,give-1);if(d==='g+')give=Math.min(st.cl,give+1);if(d==='r-')get=Math.max(0,get-1);if(d==='r+')get=get+1;rd()}});
        $('.prop',stage).onclick=function(){propose(give,get)};
        $('.ask',stage).onclick=function(){var y=Math.floor(give*(m.oc-greed*(m.oc-.5))*2)/2;y=Math.min(y,m.stock);if(m.oc<=.5){said='솔직히 말하면, 옷 '+give+'벌이면 쌀 '+Math.floor(give*.4*2)/2+'가마가 최선이에요. 우리도 옷 만드는 기회비용이 낮거든요.';counter=[give,Math.floor(give*.4*2)/2]}else{said='옷 '+give+'벌이라면… 쌀 '+y+'가마 주겠소.';counter=[give,y]}rd()};
        $('.leave',stage).onclick=market;
        if(counter&&$('.acc',stage))$('.acc',stage).onclick=function(){deal(counter[0],counter[1])};
      }
      function propose(x,y){if(x<=0)return;
        if(y>m.stock){said=m.lines.lack;rd();return}
        var r=y/x,thr=m.oc-greed*(m.oc-.5);
        if(m.oc<=.5&&r>.45){pat--;mood=0;said=m.lines.cnt+' <i>(이 상인과는 기회비용이 같아 서로 얻을 게 없어요!)</i>';counter=[x,Math.floor(x*.4*2)/2]}
        else if(r<=thr+1e-9){deal(x,y);return}
        else if(r>=m.oc){pat--;mood=0;said=m.lines.bad;counter=null}
        else{mood=1;greed=Math.max(.25,greed-.12);var cy=Math.min(m.stock,Math.floor(x*(m.oc-greed*(m.oc-.5))*2)/2);counter=[x,cy];said=m.lines.cnt+' 옷 '+x+'벌에 쌀 '+cy+'가마!';}
        if(pat<=0){said=m.lines.bye;st.met[m.id]='gone';rel[m.id]--;rd();$('.dbtn',stage).innerHTML='<button type="button" class="go" >항구로 돌아가기</button>';$('.dbtn .go',stage).onclick=market;return}
        rd()}
      function deal(x,y){st.cl-=x;st.ri+=y;m.stock-=y;st.deals++;st.met[m.id]='deal';var fair=y/x;if(fair<=m.oc&&fair>=.5)rel[m.id]=Math.min(2,rel[m.id]+1);mood=2;said=m.lines.ok;
        log.push(year+'년: '+m.nation+'에 옷 '+x+' → 쌀 '+y+' (옷 1벌 = 쌀 '+Math.round(fair*100)/100+')');
        rd();$('.dbtn',stage).innerHTML='<p class="okdeal">✅ 거래 성사! 옷 '+x+'벌 ⇄ 쌀 '+y+'가마 '+(fair>.5?'· 우리 기회비용(1/2)보다 유리한 교역 조건!':'· 음… 직접 만드는 것보다 불리했어요.')+'</p><button type="button" class="go">항구로 돌아가기</button>';$('.dbtn .go',stage).onclick=market;$('.after',stage).remove();bar()}
      rd();
    }
    function settle(){var c=st.cl,r=st.ri,ok=c>=10&&r>=10,pts=ok?c+r:Math.round((c+r)/2);total+=pts;
      stage.innerHTML='<div class="civwrap"><div class="yr">📜 '+year+'년차 결산</div><div class="throne"><p class="big">👕 '+c+' · 🌾 '+r+'</p><p>'+(ok?(c+r>20?'🎉 백성들이 기뻐해요! 자급자족(20)보다 <b>'+(c+r-20)+'</b>만큼 더 풍요로워졌어요.':'자급자족과 같은 수준이에요. 무역으로 더 나아질 수 있을까요?'):'😠 '+(c<10?'옷':'쌀')+'이 부족해 백성들이 불만이에요! (점수 절반)')+'</p><p>올해 '+pts+'점 · 누적 '+total+'점</p><button class="go" type="button">'+(year<4?'다음 해로 →':'최종 결과 보기')+'</button></div></div>';
      MER.forEach(function(m){m.stock={eul:25,jung:18,byung:15}[m.id]});
      $('.go',stage).onclick=function(){if(year<4){year++;st=null;prod()}else end()};bar()}
    function end(){var rb=best('g5',total),grade=total>=110?'전설의 무역왕 👑':total>=96?'유능한 지도자':total>=80?'자급자족형 지도자':'백성이 떠나는 중…';
      stage.innerHTML='<div class="gover civ"><h3>4년의 통치 끝</h3><p class="big">'+total+'점 <small>(자급자족만 하면 80점)</small></p><p><b>'+grade+'</b> · '+(rb.nw?'🎉 새 최고 기록!':'최고 '+rb.b+'점')+'</p><ul class="log">'+(log.map(function(l){return '<li>'+l+'</li>'}).join('')||'<li>거래 없음</li>')+'</ul>'+
      '<p class="tip">💡 우리나라는 옷의 기회비용(쌀 1/2)이 낮으니 <b>옷에 특화</b>하고, 옷을 비싸게 쳐 주는(기회비용이 큰) 을국·정국과 거래하면 이익! 교역 조건이 두 나라 기회비용 <b>사이</b>일 때 양쪽 모두 이득이에요. 병국처럼 기회비용이 같은 나라와는 얻을 게 없어요.</p><button class="go" type="button">다시 통치하기</button></div>';
      $('.go',stage).onclick=start;showBest()}
    MER.forEach(function(m){m.stock={eul:25,jung:18,byung:15}[m.id]});
    st=null;prod();RUN.g5=function(){};
  }
};

showBest();
var h=(location.hash||'').slice(1);open(INIT[h]?h:'g5',!INIT[h]);
})();
