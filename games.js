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
   3. GDP 바구니 — catch what counts
   ========================================================= */
var GDPI=[
['🚗','국내 공장에서 만든 새 자동차',1,'국내에서 새로 생산된 최종 생산물'],['🍞','빵집이 손님에게 판 빵',1,'최종 생산물'],['🏢','올해 새로 지은 아파트',1,'올해 새로 생산된 최종 생산물'],
['🧹','가사 도우미 서비스',1,'시장에서 거래된 서비스'],['👷','외국인 근로자가 국내 공장에서 만든 TV',1,'GDP는 ‘국내’ 기준 — 국적 상관없음'],['🚒','정부의 소방 서비스',1,'시장 가격이 없어도 정부 서비스는 비용으로 포함'],
['💇','미용실의 커트 서비스',1,'시장에서 거래된 서비스'],['🎤','국내 콘서트 공연',1,'시장에서 거래된 서비스'],['🚢','국내 조선소가 만든 수출용 선박',1,'국내 생산 — 수출해도 포함'],
['🌾','빵집에 판 밀가루',0,'중간재는 최종재 가격에 이미 포함 — 중복 계산 X'],['👩‍🍳','부모님의 집안 가사 노동',0,'시장에서 거래되지 않음'],['🚙','중고차 판매 대금',0,'이미 과거에 생산된 것 — 새 생산 아님'],
['📈','주식 매입',0,'소유권 이전일 뿐, 생산이 아님'],['🏭','한국 기업의 베트남 공장 생산',0,'국외 생산 — 우리나라 GDP 아님(베트남 GDP)'],['🎰','불법 도박',0,'지하 경제는 통계에 잡히지 않음'],
['🤝','자원봉사 활동',0,'시장에서 거래되지 않음'],['🏠','10년 전에 지은 집 매매',0,'과거 생산물 — 새 생산 아님'],['🔩','자동차 회사가 산 부품',0,'중간재 — 중복 계산 X'],['💸','정부의 기초 연금 지급',0,'이전 지출 — 생산의 대가가 아님']];
INIT.g3=function(){
  var g=$('#g3'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover"><h3>GDP 바구니</h3><p>하늘에서 거래가 떨어져요. 바구니를 <b>좌우로 끌어서</b> GDP에 <b>포함되는 것만</b> 담으세요!<br>(키보드 ← → 도 OK) · 45초</p><button class="go" type="button">시작!</button></div>';
  $('.go',stage).onclick=start;
  function start(){
    stage.innerHTML='<div class="basket">🧺<small>GDP</small></div>';var bk=$('.basket',stage),bx=stage.clientWidth/2,items=[],score=0,alive=true,raf,t0=performance.now(),last=0,ls=0,caught=0,wrong=0;
    function setB(x){bx=Math.max(40,Math.min(stage.clientWidth-40,x));bk.style.left=bx+'px'}setB(bx);
    function mv(e){var r=stage.getBoundingClientRect();setB(e.clientX-r.left)}
    stage.addEventListener('pointerdown',mv);stage.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||e.buttons)mv(e)});
    function key(e){if(e.key==='ArrowLeft'){setB(bx-40);e.preventDefault()}if(e.key==='ArrowRight'){setB(bx+40);e.preventDefault()}}document.addEventListener('keydown',key);
    function spawn(){var it=GDPI[Math.random()*GDPI.length|0],d=document.createElement('div');d.className='gitem';d.innerHTML='<span>'+it[0]+'</span>'+it[1];var x=60+Math.random()*(stage.clientWidth-120);d.style.left=x+'px';stage.appendChild(d);items.push({el:d,x:x,y:-50,it:it,v:60+Math.random()*40})}
    function loop(t){if(!alive)return;var dt=Math.min(50,t-(last||t))/1000;last=t;var el=(t-t0)/1000,H=stage.clientHeight;
      if(el>45)return end();
      if(t-ls>Math.max(650,1300-el*14)){spawn();ls=t}
      items.slice().forEach(function(o){o.y+=o.v*(1+el/40)*dt;o.el.style.transform='translate(-50%,'+o.y+'px)';
        if(o.y>H-90&&o.y<H-40&&Math.abs(o.x-bx)<70){items.splice(items.indexOf(o),1);o.el.remove();
          if(o.it[2]){score+=10;caught++;toast(stage,'+10 '+o.it[3],'good')}else{score-=15;wrong++;toast(stage,'−15 '+o.it[1]+': '+o.it[3],'bad');bk.classList.add('shake');setTimeout(function(){bk.classList.remove('shake')},300)}}
        else if(o.y>H){items.splice(items.indexOf(o),1);o.el.remove()}});
      hud.innerHTML='<span>점수 <b>'+score+'</b></span><span>⏱ <b>'+Math.ceil(45-el)+'</b>초</span>';
      raf=requestAnimationFrame(loop)}
    function end(){alive=false;cancelAnimationFrame(raf);document.removeEventListener('keydown',key);items.forEach(function(o){o.el.remove()});var r=best('g3',score);
      var o=document.createElement('div');o.className='gover';o.innerHTML='<h3>시간 끝!</h3><p class="big">'+score+'점</p><p>잘 담은 것 '+caught+'개 · 잘못 담은 것 '+wrong+'개 · '+(r.nw?'🎉 새 최고 기록!':'최고 기록 '+r.b+'점')+'</p><p class="tip">💡 GDP = 일정 기간 동안 <b>한 나라 안</b>에서 <b>새로 생산</b>된 <b>최종</b> 생산물의 <b>시장 가치</b></p><button class="go" type="button">다시 하기</button>';stage.appendChild(o);$('.go',o).onclick=start;showBest()}
    raf=requestAnimationFrame(loop);RUN.g3=function(){alive=false;cancelAnimationFrame(raf);document.removeEventListener('keydown',key)};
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
