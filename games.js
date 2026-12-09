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

/* =========================================================
   1. CEO의 촉 — read the news, predict the market, invest
   ========================================================= */
var FIRM={'커피':'☕ 커피 전문점 체인','아이스크림':'🍦 아이스크림 회사','전기차':'🚙 전기차 제조사','휘발유차':'🚗 자동차 회사','스마트폰':'📱 스마트폰 제조사','딸기':'🍓 딸기 농업 법인','버터':'🧈 유제품 회사','핫도그 빵':'🌭 제빵 회사','테니스 라켓':'🎾 스포츠용품 회사','마스크':'😷 마스크 제조사','쌀':'🌾 쌀 유통 회사','영화관 팝콘':'🍿 팝콘 납품 회사','택시':'🚕 택시 회사','비행기 표':'✈️ 항공사','우산':'☂️ 우산 회사','자전거':'🚲 자전거 회사','소고기':'🥩 정육 유통 회사','빵':'🥖 베이커리 체인','노트북':'💻 노트북 제조사','금':'🥇 금 거래소','생수':'💧 생수 회사','도넛':'🍩 도넛 체인','휘발유':'⛽ 정유 회사','아파트':'🏢 건설 회사','배추':'🥬 배추 유통 회사','담배':'🚬 담배 회사','캠핑 용품':'🏕️ 캠핑 용품 회사','원두':'🫘 원두 수입 회사','한우':'🐂 한우 농장'};
var EFF={'D+':[1,1],'D-':[-1,-1],'S+':[-1,1],'S-':[1,-1]};
INIT.g1=function(){
  var g=$('#g1'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover ceo"><h3>CEO의 촉</h3><p>당신은 투자금 <b>1억 원</b>을 받은 신임 CEO! 분기마다 여러 회사의 경영을 맡아요.<br>뉴스를 보고 <b>가격</b>과 <b>판매량(거래량)</b>이 어떻게 변할지 예측해 <b>가격 전략</b>과 <b>생산 계획</b>을 세우고, 얼마나 걸지 정하세요.<br>예측이 맞으면 수익, 틀리면 손실! 8분기 뒤 회사 가치를 <b>우상향</b>시켜 보세요.</p><button class="go" type="button">취임하기 💼</button></div>';
  $('.go',stage).onclick=start;
  function start(){
    var cash=10000,hist=[10000],q=0,TOT=8,deck=shuffle(NEWS),di=0,streak=0;
    // double-news pairs: same market, different curve
    var byM={};NEWS.forEach(function(n){(byM[n[0]]=byM[n[0]]||[]).push(n)});
    var pairs=[];Object.keys(byM).forEach(function(m){var a=byM[m];for(var i=0;i<a.length;i++)for(var j=i+1;j<a.length;j++)if(a[i][2][0]!==a[j][2][0])pairs.push([a[i],a[j]])});
    pairs=shuffle(pairs);var dbl=[3,5,7];
    function won(v){return (v/10000).toFixed(2).replace(/\.?0+$/,'')+'억 원'}
    function chart(){var W=300,H=90,mn=Math.min.apply(0,hist)*.92,mx=Math.max.apply(0,hist)*1.05,n=Math.max(TOT,hist.length-1);
      var pts=hist.map(function(v,i){return (8+i/n*(W-16)).toFixed(1)+','+(H-8-(v-mn)/(mx-mn||1)*(H-16)).toFixed(1)}).join(' ');
      return '<svg viewBox="0 0 '+W+' '+H+'" class="ceoc"><polyline points="'+pts+'" fill="none" stroke="#56603A" stroke-width="3" stroke-linejoin="round"/>'+hist.map(function(v,i){return '<circle cx="'+(8+i/n*(W-16))+'" cy="'+(H-8-(v-mn)/(mx-mn||1)*(H-16))+'" r="3.5" fill="#fff" stroke="#56603A" stroke-width="2"/>'}).join('')+'</svg>'}
    function hudr(){hud.innerHTML='<span>📅 <b>'+Math.min(q+1,TOT)+'</b>/'+TOT+'분기</span><span>🏦 회사 가치 <b>'+won(cash)+'</b></span><span>🔥 연속 적중 <b>'+streak+'</b></span>'}
    function mini(sh,anim){// D & S lines; sh = list of shifts
      var dD=0,dS=0;sh.forEach(function(k){if(k==='D+')dD+=1.6;if(k==='D-')dD-=1.6;if(k==='S+')dS+=1.6;if(k==='S-')dS-=1.6});
      var L=function(a,b,c,d,col,w,da,cls){return '<line class="'+(cls||'')+'" x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+col+'" stroke-width="'+w+'" '+(da?'stroke-dasharray="'+da+'"':'')+'/>'};
      var X=function(x){return 24+x*17},Y=function(y){return 150-y*14};
      var s='<svg viewBox="0 0 210 170" class="ceom"><path d="M24 6 V150 H204" fill="none" stroke="#1B2230" stroke-width="1.3"/><text x="28" y="12" font-size="10" fill="#5E6577">가격</text><text x="204" y="164" font-size="10" text-anchor="end" fill="#5E6577">수량</text>';
      s+=L(X(1),Y(9),X(9),Y(1),'#2F7FC8',2.2,anim?'4 3':'')+L(X(1),Y(1),X(9),Y(9),'#E4683F',2.2,anim?'4 3':'');
      if(anim){var o=dD/1.414,p=-dS/1.414;s+='<g class="shiftD" style="--dx:'+(o*17)+'px">'+L(X(1),Y(9),X(9),Y(1),'#2F7FC8',3)+'</g><g class="shiftS" style="--dx:'+(p*17*-1)+'px">'+L(X(1),Y(1),X(9),Y(9),'#E4683F',3)+'</g>';}
      return s+'</svg>'}
    function round(){if(q>=TOT)return end();hudr();
      var isD=dbl.indexOf(q)>=0&&pairs.length,items;
      if(isD)items=pairs.pop();else{if(di>=deck.length){deck=shuffle(NEWS);di=0}items=[deck[di++]]}
      var mkt=items[0][0],firm=FIRM[mkt]||('🏢 '+mkt+' 회사'),sh=items.map(function(n){return n[2]});
      var dp=0,dq=0;sh.forEach(function(k){dp+=EFF[k][0];dq+=EFF[k][1]});var ansP=dp>0?1:dp<0?-1:0,ansQ=dq>0?1:dq<0?-1:0;
      var pick={p:null,q:null,bet:.3};
      stage.innerHTML='<div class="ceow"><div class="ceol"><div class="firm"><small>'+(q+1)+'분기 · 당신이 경영할 회사</small><b>'+firm+'</b></div>'+
        '<div class="paper">'+items.map(function(n){return '<small>속보 📰</small><b>'+n[1]+'</b>'}).join('<hr>')+'</div>'+mini(sh,false)+'</div>'+
        '<div class="ceor"><h4>① 가격 전략 <small>시장 가격은 어떻게 될까?</small></h4><div class="opts" data-k="p"><button type="button" data-v="1">📈 가격 인상</button><button type="button" data-v="-1">📉 가격 인하</button>'+(isD?'<button type="button" data-v="0">🤔 판단 보류</button>':'')+'</div>'+
        '<h4>② 생산 계획 <small>판매량(거래량)은?</small></h4><div class="opts" data-k="q"><button type="button" data-v="1">🏭 생산 확대</button><button type="button" data-v="-1">📦 생산 축소</button>'+(isD?'<button type="button" data-v="0">🤔 판단 보류</button>':'')+'</div>'+
        '<h4>③ 투자 규모 <small>확신할수록 크게!</small></h4><div class="opts bet"><button type="button" data-b=".1">10%</button><button type="button" data-b=".3" class="on">30%</button><button type="button" data-b=".6">60%</button></div>'+
        '<button type="button" class="go dec" disabled>결재하기 ✍️</button>'+(isD?'<p class="hint2">⚠️ 이번 분기는 뉴스가 2개! 두 변화의 방향이 반대인 쪽은 크기를 몰라 <b>판단 보류</b>가 정답일 수 있어요.</p>':'')+'</div></div>';
      $$('.opts[data-k] button',stage).forEach(function(b){b.onclick=function(){var k=b.parentNode.dataset.k;pick[k]=+b.dataset.v;$$('button',b.parentNode).forEach(function(x){x.classList.toggle('on',x===b)});$('.dec',stage).disabled=pick.p===null||pick.q===null}});
      $$('.bet button',stage).forEach(function(b){b.onclick=function(){pick.bet=+b.dataset.b;$$('.bet button',stage).forEach(function(x){x.classList.toggle('on',x===b)})}});
      $('.dec',stage).onclick=function(){
        var okP=pick.p===ansP,okQ=pick.q===ansQ,bet=Math.round(cash*pick.bet),r=okP&&okQ?1:(okP||okQ)?.15:-.6,gain=Math.round(bet*r);
        if(okP&&okQ){streak++;if(streak>=3)gain=Math.round(gain*1.2)}else streak=0;cash=Math.max(500,cash+gain);hist.push(cash);q++;
        var lab=function(v,a,b){return v===1?a:v===-1?b:'알 수 없음'};
        stage.innerHTML='<div class="ceow"><div class="ceol"><div class="firm"><small>시장 결과</small><b>'+firm+'</b></div>'+mini(sh,true)+
          '<p class="why">'+items.map(function(n){return '📰 '+n[1]+' → <b>'+BIN[n[2]]+'</b> ('+n[3]+')'}).join('<br>')+'<br>➡️ 가격 <b>'+lab(ansP,'상승','하락')+'</b>, 거래량 <b>'+lab(ansQ,'증가','감소')+'</b></p></div>'+
          '<div class="ceor"><div class="res '+(r>0?'good':'bad')+'"><span>'+(okP&&okQ?'🎯 완벽한 예측!':okP||okQ?'🙂 절반 적중':'💥 예측 실패')+'</span><b>'+(gain>=0?'+':'')+won(gain)+'</b><small>가격 '+(okP?'✅':'❌')+' · 생산 '+(okQ?'✅':'❌')+(streak>=3&&okP&&okQ?' · 🔥 연속 적중 보너스 +20%':'')+'</small></div>'+
          '<h4>회사 가치 추이</h4>'+chart()+'<button type="button" class="go nx">'+(q<TOT?'다음 분기 →':'최종 결과')+'</button></div></div>';
        hudr();$('.nx',stage).onclick=round};
    }
    function end(){var p=Math.round((cash-10000)),r=best('g1',Math.max(0,cash));
      var grade=cash>=30000?'🏆 전설의 CEO':cash>=18000?'🥇 우상향 경영인':cash>=11000?'🥈 무난한 경영':'📉 다음엔 촉을 더 세워 봐요';
      stage.innerHTML='<div class="gover ceo"><h3>임기 종료! '+grade+'</h3>'+chart()+'<p class="big">'+won(cash)+'</p><p>투자금 1억 원 → '+won(cash)+' ('+(p>=0?'+':'')+Math.round(p/100)+'%) · '+(r.nw?'🎉 새 최고 기록!':'최고 '+won(r.b))+'</p><p class="tip">💡 수요 증가 → 가격↑ 거래량↑ · 수요 감소 → 가격↓ 거래량↓<br>공급 증가 → 가격↓ 거래량↑ · 공급 감소 → 가격↑ 거래량↓<br>두 곡선이 함께 움직이면 하나는 <b>알 수 없어요</b>(두 변화의 크기에 달림).</p><button class="go" type="button">다시 취임하기</button></div>';
      $('.go',stage).onclick=start;showBest()}
    round();RUN.g1=function(){};
  }
};

/* =========================================================
   2. 시장 경매사 — set the price so that buyers and sellers meet
   ========================================================= */
INIT.g2=function(){
  var g=$('#g2'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover auc"><h3>시장 경매사</h3><p>오늘 당신은 시장의 <b>경매사</b>! 사려는 사람(왼쪽)은 각자 <b>낼 수 있는 최고 가격</b>을, 팔려는 사람(오른쪽)은 <b>받아야 하는 최저 가격</b>을 들고 왔어요.<br>가격 손잡이를 움직여 <b>가장 많은 거래</b>가 이루어지는 가격을 찾고 ‘땅땅!’을 누르세요.<br>남는 사람이 생기면 손님들이 화를 내요. 6라운드!</p><button class="go" type="button">경매 시작 🔨</button></div>';
  $('.go',stage).onclick=start;
  var timer;RUN.g2=function(){clearInterval(timer)};
  function start(){
    var r=0,score=0,TOT=6,ITEMS=[['🍦','아이스크림'],['📱','중고폰'],['🎫','콘서트 표'],['🍓','딸기 한 상자'],['👟','한정판 운동화'],['🥖','빵']];
    var EV=[null,null,null,{t:'🌡️ 폭염 소식! 사려는 사람들의 지불 의사가 모두 +2만 원',d:2,s:0},{t:'⛽ 원료비 상승! 파는 사람들의 최저 가격이 모두 +2만 원',d:0,s:2},{t:'📣 입소문 + 🏭 새 공장! 지불 의사 +1, 최저 가격 −1',d:1,s:-1}];
    function next(){r++;if(r>TOT)return end();
      var it=ITEMS[(r-1)%ITEMS.length],ev=EV[r-1],n=5+Math.min(2,(r/3|0));
      var base=shuffle([3,4,5,6,7,8,9,10,11,12]).slice(0,n).sort(function(a,b){return b-a});
      var B=base.map(function(v){return v+(ev?ev.d:0)}),S=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,n).sort(function(a,b){return a-b}).map(function(v){return Math.max(1,v+(ev?ev.s:0))});
      // best: maximize trades then surplus
      var bestQ=0,bestSur=0;for(var p=0;p<=16;p+=.5){var qd=B.filter(function(v){return v>=p}).length,qs=S.filter(function(v){return v<=p}).length,qq=Math.min(qd,qs),su=0;for(var k=0;k<qq;k++)su+=B[k]-S[k];if(qq>bestQ||(qq===bestQ&&su>bestSur)){bestQ=qq;bestSur=su}}
      var P=8,left=15,done=false;
      stage.innerHTML='<div class="aucw"><div class="auct"><span class="it">'+it[0]+' '+it[1]+' 경매</span><span class="rd">라운드 '+r+'/'+TOT+'</span><span class="tm"><i></i></span></div>'+(ev?'<div class="ev">'+ev.t+'</div>':'')+
        '<div class="aucb"><div class="side buy"><h4>🙋 사려는 사람 <small>최고 지불 의사</small></h4>'+B.map(function(v,i){return '<div class="pp" data-v="'+v+'"><span class="fc">🧑</span><b>'+v+'만</b><em></em></div>'}).join('')+'</div>'+
        '<div class="mid"><div class="pricebox"><small>시장 가격</small><b class="pv"></b></div><input type="range" class="pr" min="1" max="15" step="0.5" value="8" orient="vertical"><div class="cnt"><span class="cd"></span><span class="cs"></span></div><button type="button" class="go hammer">🔨 땅땅!</button></div>'+
        '<div class="side sell"><h4>🙋 팔려는 사람 <small>최저 판매 가격</small></h4>'+S.map(function(v){return '<div class="pp" data-v="'+v+'"><span class="fc">🧑‍🌾</span><b>'+v+'만</b><em></em></div>'}).join('')+'</div></div><div class="aucres"></div></div>';
      var pr=$('.pr',stage);
      function upd(){P=+pr.value;$('.pv',stage).textContent=P+'만 원';var qd=0,qs=0;
        $$('.buy .pp',stage).forEach(function(e){var ok=+e.dataset.v>=P;e.classList.toggle('in',ok);$('em',e).textContent=ok?'살래요!':'비싸요';if(ok)qd++});
        $$('.sell .pp',stage).forEach(function(e){var ok=+e.dataset.v<=P;e.classList.toggle('in',ok);$('em',e).textContent=ok?'팔래요!':'싸요';if(ok)qs++});
        $('.cd',stage).innerHTML='수요량 <b>'+qd+'</b>';$('.cs',stage).innerHTML='공급량 <b>'+qs+'</b>';
        $('.cnt',stage).className='cnt '+(qd>qs?'exd':qs>qd?'exs':'eq')}
      pr.oninput=upd;upd();
      hud.innerHTML='<span>🔨 라운드 <b>'+r+'</b>/'+TOT+'</span><span>⭐ 점수 <b>'+score+'</b></span>';
      clearInterval(timer);timer=setInterval(function(){left-=.1;var t=$('.tm i',stage);if(t)t.style.width=Math.max(0,left/15*100)+'%';if(left<=0&&!done){hammer()}},100);
      $('.hammer',stage).onclick=hammer;
      function hammer(){if(done)return;done=true;clearInterval(timer);pr.disabled=true;$('.hammer',stage).disabled=true;
        var qd=B.filter(function(v){return v>=P}).length,qs=S.filter(function(v){return v<=P}).length,qq=Math.min(qd,qs),cs=0,ps=0;
        for(var k=0;k<qq;k++){cs+=B[k]-P;ps+=P-S[k]}
        $$('.buy .pp',stage).forEach(function(e,i){if(i<qq){e.classList.add('deal');$('em',e).textContent='🤝 거래!'}else if(e.classList.contains('in')){e.classList.add('angry');$('em',e).textContent='😠 못 샀어요';$('.fc',e).textContent='😠'}});
        $$('.sell .pp',stage).forEach(function(e,i){if(i<qq){e.classList.add('deal');$('em',e).textContent='🤝 거래!'}else if(e.classList.contains('in')){e.classList.add('angry');$('em',e).textContent='😠 못 팔았어요';$('.fc',e).textContent='😠'}});
        var pts=Math.round(qq*20+(cs+ps)*3+(qq===bestQ?30:0)+(qd===qs?20:0)+left*2);score+=pts;
        var msg=qd===qs?'<b class="ok">🎯 수요량 = 공급량! 시장이 깨끗하게 정리됐어요(균형).</b>':qd>qs?'<b>초과 수요 '+(qd-qs)+'명</b> — 사려는 사람이 남았어요. 가격을 <b>올리면</b> 더 맞출 수 있어요.':'<b>초과 공급 '+(qs-qd)+'명</b> — 팔려는 사람이 남았어요. 가격을 <b>내리면</b> 더 맞출 수 있어요.';
        $('.aucres',stage).innerHTML='<div>'+msg+'<br>거래 <b>'+qq+'건</b>(최대 '+bestQ+'건) · 소비자 잉여 <b>'+cs+'</b> + 생산자 잉여 <b>'+ps+'</b> = 총잉여 <b>'+(cs+ps)+'</b>만 원 · <b>+'+pts+'점</b></div>'+stepg(B,S,P)+'<button type="button" class="go nx">'+(r<TOT?'다음 경매 →':'결과 보기')+'</button>';
        hud.innerHTML='<span>🔨 라운드 <b>'+r+'</b>/'+TOT+'</span><span>⭐ 점수 <b>'+score+'</b></span>';$('.nx',stage).onclick=next}
    }
    function stepg(B,S,P){// step demand & supply curves
      var W=260,H=130,X=function(q){return 28+q*(W-40)/8},Y=function(p){return H-16-p*(H-26)/16};
      var d='M'+X(0)+' '+Y(B[0]),s='M'+X(0)+' '+Y(S[0]);B.forEach(function(v,i){d+=' H'+X(i+1)+(i+1<B.length?' V'+Y(B[i+1]):'')});S.forEach(function(v,i){s+=' H'+X(i+1)+(i+1<S.length?' V'+Y(S[i+1]):'')});
      return '<svg viewBox="0 0 '+W+' '+H+'" class="aucg"><path d="M28 4 V'+(H-16)+' H'+(W-6)+'" fill="none" stroke="#1B2230"/><path d="'+d+'" fill="none" stroke="#2F7FC8" stroke-width="2.5"/><path d="'+s+'" fill="none" stroke="#E4683F" stroke-width="2.5"/><line x1="28" x2="'+(W-6)+'" y1="'+Y(P)+'" y2="'+Y(P)+'" stroke="#3E9B5B" stroke-width="2" stroke-dasharray="4 3"/><text x="'+(W-8)+'" y="'+(Y(P)-4)+'" font-size="10" text-anchor="end" fill="#3E9B5B">정한 가격</text><text x="32" y="12" font-size="10" fill="#2F7FC8">수요(계단)</text><text x="32" y="24" font-size="10" fill="#E4683F">공급(계단)</text><text x="'+(W-6)+'" y="'+(H-3)+'" font-size="10" text-anchor="end" fill="#5E6577">수량</text></svg>'}
    function end(){clearInterval(timer);var rb=best('g2',score);stage.innerHTML='<div class="gover auc"><h3>경매 끝!</h3><p class="big">'+score+'점</p><p>'+(rb.nw?'🎉 새 최고 기록!':'최고 기록 '+rb.b+'점')+'</p><p class="tip">💡 <b>수요량 = 공급량</b>이 되는 가격(균형 가격)에서 거래가 가장 많이 일어나고, 사회 전체의 잉여도 가장 커요. 가격이 너무 높으면 초과 공급, 너무 낮으면 초과 수요!</p><button class="go" type="button">다시 하기</button></div>';$('.go',stage).onclick=start;showBest()}
    next();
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
   5. 무역의 시대 — Civilization-style: produce, explore, trade, expand
   ========================================================= */
var GD={r:{n:'쌀',ic:'🌾'},c:{n:'옷',ic:'👕'},i:{n:'철',ic:'⛏️'}};
var NATS=[
 {id:'eul',name:'을국',who:'상인 하산',col:'#3E9B5B',hat:'#E4B33F',c:{r:1,c:3,i:3},stock:{r:22},wants:['c','i'],greed:.55,pat:3,known:true,pos:[6,1],
  line:{hi:'어서 오시오! 우리 을국은 쌀이 넘치지만 옷과 철은 귀하오.',ok:'좋소, 거래 성사요!',cnt:'흠… 그건 우리가 손해요. 이건 어떻소?',bad:'날강도 같은 제안이군!'}},
 {id:'jung',name:'정국',who:'상인 아냐',col:'#2F7FC8',hat:'#6B7A8F',c:{r:2,c:1,i:3},stock:{c:20},wants:['r','i'],greed:.5,pat:3,known:true,pos:[5,7],
  line:{hi:'안녕하세요! 우리도 옷을 잘 만들어요. 그래도 이야기는 해 봐요.',ok:'거래 성사!',cnt:'우리도 기회비용이 같아서… 이 정도가 최선이에요.',bad:'그건 우리가 손해예요.'}},
 {id:'byung',name:'병국',who:'상인 마르코',col:'#8A4FBF',hat:'#C9483B',c:{r:3,c:3,i:1},stock:{i:22},wants:['c','r'],greed:.62,pat:2,known:false,pos:[11,3],
  line:{hi:'먼 바다를 건너왔군! 우리 병국은 철광산의 나라. 옷과 쌀은 값을 잘 쳐 주지.',ok:'좋아, 이번엔 양보하지!',cnt:'그 정도로는 안 되지. 내 조건은 이거요.',bad:'시간 낭비군!'}},
 {id:'mu',name:'무국',who:'상인 소피아',col:'#C8281E',hat:'#2C3A24',c:{r:1.5,c:2.5,i:2},stock:{r:10,i:10},wants:['c'],greed:.5,pat:3,known:false,pos:[12,7],
  line:{hi:'반가워요, 탐험가님! 우리는 옷이 부족해요. 쌀이나 철과 바꿔요.',ok:'멋진 거래예요!',cnt:'조금만 더 양보해 주세요. 이건 어때요?',bad:'그건 곤란해요.'}}];
INIT.g5=function(){
  var g=$('#g5'),stage=$('.stage',g),hud=$('.hud',g);hud.innerHTML='';
  stage.innerHTML='<div class="gover civ"><h3>무역의 시대</h3><p>당신은 작은 섬나라 <b>우리나라</b>의 지도자! 4년 동안 나라를 키워 보세요.<br>매년 <b>① 생산</b> → <b>② 무역</b>(여러 나라 상인과 협상) → <b>③ 발전</b>(도시 건설·기술·탐험) → <b>④ 결산</b>.<br>백성은 🌾쌀·👕옷·⛏️철이 <b>모두</b> 있어야 행복해요. 바다 건너 새 나라를 발견하고 무역로를 넓혀 보세요!</p><button class="go" type="button">왕좌에 앉기 👑</button></div>';
  $('.go',stage).onclick=start;
  function face(n,mood){var mouth=mood>1?'M-9 9 Q0 16 9 9':mood>0?'M-8 11 H8':'M-9 13 Q0 6 9 13';
    return '<svg viewBox="-50 -60 100 120" class="mface"><path d="M-40 60 Q-38 20 0 18 Q38 20 40 60Z" fill="'+n.col+'"/><circle r="26" cy="-4" fill="#F2C9A0"/><path d="M-30 -18 Q0 -52 30 -18 Q0 -26 -30 -18Z" fill="'+n.hat+'"/><rect x="-34" y="-21" width="68" height="6" rx="3" fill="'+n.hat+'"/><circle cx="-9" cy="-2" r="3" fill="#1B2230"/><circle cx="9" cy="-2" r="3" fill="#1B2230"/><path d="'+mouth+'" fill="none" stroke="#1B2230" stroke-width="2.4" stroke-linecap="round"/></svg>'}
  function start(){
    var N=NATS.map(function(n){return {d:n,known:n.known,stock:JSON.parse(JSON.stringify(n.stock)),rel:0,deals:0,pat:n.pat,greed:n.greed}});
    var st={year:1,phase:'prod',cities:0,tech:{r:1,c:1,i:1},inv:{r:0,c:0,i:0},score:0,log:[],routes:[],done:{city:false,tech:false,ship:false},U:[]};
    function L(){return 30+8*st.cities}
    function pc(k){return {r:2,c:1,i:3}[k]/st.tech[k]}
    function fmt(v){return Math.round(v*10)/10}
    function U(r,c,i){return Math.round(10*Math.cbrt(Math.max(0,r)*Math.max(0,c)*Math.max(0,i)))}
    function autarky(){var b=0,l=L();for(var a=0;a<=l;a++)for(var bb=0;a+bb<=l;bb++){var u=U(a/pc('r'),bb/pc('c'),(l-a-bb)/pc('i'));if(u>b)b=u}return b}
    // ---------- map ----------
    var R=15,Wd=Math.sqrt(3)*R,COLS=15,ROWS=9;
    function hx(c,r){return {x:Wd*(c+.5*(r&1))+Wd*.6,y:1.5*R*r+R+2}}
    function hd(a,b){function cube(c,r){var x=c-(r-(r&1))/2,z=r;return [x,-x-z,z]}var p=cube(a[0],a[1]),q=cube(b[0],b[1]);return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]))}
    var HOME=[2,4];
    function owner(c,r){if(hd([c,r],HOME)<=1+(st.cities>0?1:0)+(st.cities>2?1:0))return 'me';for(var k=0;k<N.length;k++)if(hd([c,r],N[k].d.pos)<=1)return k;return null}
    function map(){var s='<svg viewBox="0 0 '+(Wd*(COLS+1)+4)+' '+(1.5*R*ROWS+R+6)+'" class="civmap"><defs><pattern id="wv" width="14" height="8" patternUnits="userSpaceOnUse"><path d="M0 5 q3.5 -3 7 0 t7 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="1"/></pattern></defs>';
      for(var r=0;r<ROWS;r++)for(var c=0;c<COLS;c++){var p=hx(c,r),o=owner(c,r),pts='';for(var k=0;k<6;k++){var a=Math.PI/180*(60*k-30);pts+=(p.x+R*Math.cos(a)).toFixed(1)+','+(p.y+R*Math.sin(a)).toFixed(1)+' '}
        var fill='#3A7CA5',op=1,cls='';if(o==='me'){fill='#E9D8A6';cls='me'}else if(o!==null){fill=N[o].known?'#D9E4C2':'#2E5F80';cls=N[o].known?'land':'fog'}
        s+='<polygon points="'+pts+'" fill="'+fill+'" stroke="'+(o===null?'#356F94':'#B9A97A')+'" stroke-width=".8" class="'+cls+'"/>';
        if(o===null)s+='<polygon points="'+pts+'" fill="url(#wv)"/>';
        if(o!==null&&o!=='me'&&N[o].known)s+='<polygon points="'+pts+'" fill="'+N[o].d.col+'" opacity=".28"/>'}
      // routes
      st.routes.forEach(function(k,ix){var a=hx(HOME[0],HOME[1]),b=hx(N[k].d.pos[0],N[k].d.pos[1]),mx=(a.x+b.x)/2,my=(a.y+b.y)/2-30;
        s+='<path id="rt'+ix+'" d="M'+a.x+' '+a.y+' Q'+mx+' '+my+' '+b.x+' '+b.y+'" fill="none" stroke="#FFF6B0" stroke-width="2" stroke-dasharray="5 4"/><text font-size="13"><textPath href="#rt'+ix+'" startOffset="0%">⛵<animate attributeName="startOffset" from="0%" to="92%" dur="'+(3+ix)+'s" repeatCount="indefinite"/></textPath></text>'});
      // capital + cities
      var h=hx(HOME[0],HOME[1]);s+='<text x="'+h.x+'" y="'+(h.y+5)+'" font-size="16" text-anchor="middle">🏰</text><text x="'+h.x+'" y="'+(h.y+R+12)+'" font-size="10" font-weight="700" text-anchor="middle" fill="#3A2A10">우리나라</text>';
      [[3,3],[1,5],[3,5]].slice(0,st.cities).forEach(function(cc){var q=hx(cc[0],cc[1]);s+='<text x="'+q.x+'" y="'+(q.y+5)+'" font-size="14" text-anchor="middle">🏘️</text>'});
      N.forEach(function(n,k){var q=hx(n.d.pos[0],n.d.pos[1]);if(n.known)s+='<g class="nat" data-k="'+k+'"><circle cx="'+q.x+'" cy="'+q.y+'" r="13" fill="'+n.d.col+'" stroke="#fff" stroke-width="2"/><text x="'+q.x+'" y="'+(q.y+4)+'" font-size="12" text-anchor="middle">🏛️</text><text x="'+q.x+'" y="'+(q.y+R+13)+'" font-size="10" font-weight="700" text-anchor="middle" fill="#13324A" stroke="#fff" stroke-width="2.5" paint-order="stroke">'+n.d.name+'</text></g>';
        else s+='<text x="'+q.x+'" y="'+(q.y+5)+'" font-size="15" text-anchor="middle" fill="#fff" opacity=".7">?</text>'});
      return s+'</svg>'}
    function hudr(){var ph={prod:'① 생산',trade:'② 무역',dev:'③ 발전',sum:'④ 결산'}[st.phase];
      hud.innerHTML='<span>📜 <b>'+st.year+'</b>/4년 · '+ph+'</span><span>👥 노동력 <b>'+L()+'</b></span><span>🌾 <b>'+fmt(st.inv.r)+'</b> 👕 <b>'+fmt(st.inv.c)+'</b> ⛏️ <b>'+fmt(st.inv.i)+'</b></span><span>⭐ <b>'+st.score+'</b>점</span>'}
    function frame(panel){stage.innerHTML='<div class="civ2"><div class="mapw">'+map()+'</div><div class="cpanel">'+panel+'</div></div>';hudr();
      $$('.nat',stage).forEach(function(e){e.addEventListener('click',function(){if(st.phase==='trade')talk(+e.dataset.k)})})}
    // ---------- 1. production ----------
    function prod(){st.phase='prod';var l=L(),a={r:Math.round(l/3),c:Math.round(l/3)},rows=N.filter(function(n){return n.known});
      frame('<div class="yr">📜 '+st.year+'년차 · ① 생산</div><p>노동력 <b>'+l+'</b>명을 세 산업에 나누세요. 숫자는 1단위를 만드는 데 필요한 노동력이에요.</p>'+
        ['r','c'].map(function(k){return '<label class="lsl">'+GD[k].ic+' '+GD[k].n+' 담당 <b class="v'+k+'"></b><input type="range" class="s'+k+'" min="0" max="'+l+'" step="1" value="'+a[k]+'"></label>'}).join('')+
        '<div class="pmix3"></div><table class="octb"><tr><th>1단위에 드는 노동</th>'+['r','c','i'].map(function(k){return '<th>'+GD[k].ic+'</th>'}).join('')+'</tr><tr class="me"><td>우리나라</td>'+['r','c','i'].map(function(k){return '<td>'+fmt(pc(k))+'</td>'}).join('')+'</tr>'+
        rows.map(function(n){return '<tr><td>'+n.d.name+'</td>'+['r','c','i'].map(function(k){return '<td>'+n.d.c[k]+'</td>'}).join('')+'</tr>'}).join('')+'</table><p class="small">💡 다른 나라보다 <b>상대적으로</b> 적게 드는(기회비용이 낮은) 재화에 집중하면 무역으로 더 많이 얻을 수 있어요.</p><button class="go nx" type="button">이대로 생산 →</button>');
      var sr=$('.sr',stage),sc=$('.sc',stage);
      function u(){var lr=+sr.value,lc=Math.min(+sc.value,l-lr);sc.value=lc;var li=l-lr-lc,o={r:lr/pc('r'),c:lc/pc('c'),i:li/pc('i')};
        $('.vr',stage).textContent=lr+'명';$('.vc',stage).textContent=lc+'명';$('.pmix3',stage).innerHTML='⛏️ 철 담당 <b>'+li+'명</b> (나머지)<br>생산 예상: 🌾 <b>'+fmt(o.r)+'</b> · 👕 <b>'+fmt(o.c)+'</b> · ⛏️ <b>'+fmt(o.i)+'</b><br><small>자급자족이라면 행복도 '+U(o.r,o.c,o.i)+'</small>';return o}
      sr.oninput=u;sc.oninput=u;u();
      $('.nx',stage).onclick=function(){var o=u();st.inv.r+=Math.floor(o.r*2)/2;st.inv.c+=Math.floor(o.c*2)/2;st.inv.i+=Math.floor(o.i*2)/2;trade()}}
    // ---------- 2. trade ----------
    function trade(msg){st.phase='trade';frame('<div class="yr">📜 '+st.year+'년차 · ② 무역</div><p>지도에서 <b>나라를 눌러</b> 상인과 협상하세요. 나라마다 1년에 2번까지 거래할 수 있어요.</p>'+(msg?'<p class="okdeal">'+msg+'</p>':'')+
      '<div class="natl">'+N.map(function(n,k){return n.known?'<button type="button" class="nb" data-k="'+k+'"><i style="background:'+n.d.col+'"></i><b>'+n.d.name+'</b><small>가진 것: '+Object.keys(n.stock).map(function(g){return GD[g].ic+n.stock[g]}).join(' ')+' · 원하는 것: '+n.d.wants.map(function(g){return GD[g].ic}).join('')+'</small><em>'+(n.deals>=2?'✅ 거래 끝':n.pat<=0?'😠 떠남':'협상하기 →')+'</em></button>':'<div class="nb unk">❓ 미지의 바다 — ③ 발전에서 탐험선을 보내 보세요</div>'}).join('')+'</div><button class="go nx" type="button">무역 마치기 → 발전</button>');
      $$('.nb[data-k]',stage).forEach(function(b){b.onclick=function(){talk(+b.dataset.k)}});$('.nx',stage).onclick=dev}
    function talk(k){var n=N[k];if(n.deals>=2||n.pat<=0)return;var mood=1,said=n.d.line.hi,counter=null;
      var give=n.d.wants.filter(function(x){return st.inv[x]>0})[0]||n.d.wants[0],get=Object.keys(n.stock)[0],X=Math.min(6,Math.floor(st.inv[give])),Y=X;
      function gains(X,Y){var Gp=X*n.d.c[give]-Y*n.d.c[get],Gu=Y*pc(get)-X*pc(give);return [Gp,Gu]}
      function fair(X){var g=n.greed;return Math.floor(X*(n.d.c[give]*(1-g)+g*pc(give))/(n.d.c[get]*(1-g)+g*pc(get))*2)/2}
      function rd(){stage.querySelector('.cpanel').innerHTML='<div class="yr">🤝 '+n.d.name+' · '+n.d.who+' <small>인내심 '+'●'.repeat(Math.max(0,n.pat))+'</small></div><div class="dtop">'+face(n.d,mood)+'<div class="bub"><p>'+said+'</p></div></div>'+
        '<div class="table"><div class="side"><h4>우리가 줄 것</h4><select class="sg">'+n.d.wants.map(function(x){return '<option value="'+x+'"'+(x===give?' selected':'')+'>'+GD[x].ic+' '+GD[x].n+'</option>'}).join('')+'</select><div class="it"><button type="button" data-d="x-">−</button><b>'+X+'</b><button type="button" data-d="x+">+</button></div><small>창고 '+fmt(st.inv[give])+'</small></div>'+
        '<div class="swap">⇄</div><div class="side"><h4>받을 것</h4><select class="sb">'+Object.keys(n.stock).map(function(x){return '<option value="'+x+'"'+(x===get?' selected':'')+'>'+GD[x].ic+' '+GD[x].n+'</option>'}).join('')+'</select><div class="it"><button type="button" data-d="y-">−</button><b>'+Y+'</b><button type="button" data-d="y+">+</button></div><small>상대 창고 '+n.stock[get]+'</small></div></div>'+
        '<div class="dbtn">'+(counter?'<button type="button" class="go acc">제안 수락 ('+GD[give].ic+counter[0]+' ⇄ '+GD[get].ic+counter[1]+')</button>':'')+'<button type="button" class="go prop">제안하기</button><button type="button" class="ask">“얼마면 되겠소?”</button><button type="button" class="leave">돌아가기</button></div>'+
        '<p class="small">💡 우리 기준 가치: '+GD[give].ic+'1 = 노동 '+fmt(pc(give))+' · '+GD[get].ic+'1 = 노동 '+fmt(pc(get))+' → '+GD[give].ic+X+'개를 직접 만들 노동으로 '+GD[get].ic+' <b>'+fmt(X*pc(give)/pc(get))+'</b>개를 만들 수 있어요. 그보다 많이 받으면 이득!</p>';
        $('.sg',stage).onchange=function(){give=this.value;X=Math.min(X,Math.floor(st.inv[give]));counter=null;rd()};$('.sb',stage).onchange=function(){get=this.value;counter=null;rd()};
        $$('[data-d]',stage).forEach(function(b){b.onclick=function(){var d=b.dataset.d;if(d==='x-')X=Math.max(1,X-1);if(d==='x+')X=Math.min(Math.floor(st.inv[give]),X+1);if(d==='y-')Y=Math.max(0,Y-1);if(d==='y+')Y=Y+1;rd()}});
        $('.prop',stage).onclick=function(){propose(X,Y)};$('.leave',stage).onclick=function(){trade()};
        $('.ask',stage).onclick=function(){var y=Math.min(n.stock[get],fair(X)),gg=gains(X,y);if(gg[0]+gg[1]<=0.01){said=n.d.line.cnt+' '+GD[give].ic+X+' → '+GD[get].ic+Math.max(0,y)+' <i>(우리와 기회비용이 같아서 서로 얻을 게 없어요!)</i>'}else said='음… '+GD[give].ic+X+'개라면 '+GD[get].ic+' '+y+'개 주겠소.';counter=[X,y];rd()};
        if(counter&&$('.acc',stage))$('.acc',stage).onclick=function(){deal(counter[0],counter[1])}}
      function propose(X,Y){if(X<1||X>st.inv[give]){said='창고에 그만큼 없어요.';rd();return}if(Y>n.stock[get]){said='우리 창고에 그만큼은 없소.';rd();return}
        var gg=gains(X,Y),tot=gg[0]+gg[1];
        if(tot<=0.01){if(gg[0]>0){deal(X,Y,true);return}n.pat--;mood=0;said=n.d.line.bad+' <i>(기회비용이 같은 나라와는 서로 이득을 보기 어려워요)</i>'}
        else if(gg[0]>=n.greed*tot-1e-9){deal(X,Y);return}
        else if(gg[0]>0){n.greed=Math.max(.25,n.greed-.1);var y=Math.min(n.stock[get],fair(X));counter=[X,y];mood=1;said=n.d.line.cnt+' '+GD[give].ic+X+' → '+GD[get].ic+y}
        else{n.pat--;mood=0;said=n.d.line.bad}
        if(n.pat<=0){said='더 할 말 없소. 올해는 돌아가겠소!';rd();$('.dbtn',stage).innerHTML='<button type="button" class="go">돌아가기</button>';$('.dbtn .go',stage).onclick=function(){trade()};return}rd()}
      function deal(X,Y,bad){st.inv[give]-=X;st.inv[get]+=Y;n.stock[get]-=Y;n.deals++;var gg=gains(X,Y);if(gg[1]>0&&gg[0]>0)n.rel++;
        if(st.routes.indexOf(k)<0)st.routes.push(k);st.log.push(st.year+'년: '+n.d.name+'에 '+GD[give].ic+X+' → '+GD[get].ic+Y);
        trade(bad?'⚠️ '+n.d.name+'와 거래했지만 우리 기준으로는 <b>손해</b>였어요(직접 만드는 편이 나았어요).':'✅ '+n.d.name+'와 거래 성사! '+GD[give].ic+X+' ⇄ '+GD[get].ic+Y+(gg[1]>0?' · 직접 만들 때보다 노동 '+fmt(gg[1])+'명분 이득!':''))}
      rd()}
    // ---------- 3. development ----------
    function dev(){st.phase='dev';var unk=N.filter(function(n){return !n.known});
      var O=[{k:'city',ic:'🏙️',t:'새 도시 건설',cost:{r:8,i:4},d:'내년부터 노동력 +8명, 영토 확장',ok:st.cities<3},
             {k:'tech',ic:'🔬',t:'기술 개발',cost:{c:6,i:5},d:'고른 재화의 생산성 +25%',ok:true},
             {k:'ship',ic:'⛵',t:'탐험선 출항',cost:{c:5},d:unk.length?'미지의 바다에서 새 나라 발견':'더 발견할 나라가 없어요',ok:unk.length>0}];
      function can(o){return o.ok&&!st.done[o.k]&&Object.keys(o.cost).every(function(g){return st.inv[g]>=o.cost[g]})}
      frame('<div class="yr">📜 '+st.year+'년차 · ③ 발전</div><p>남은 재화로 나라를 키울 수 있어요(각각 1년에 한 번). 쓰지 않은 재화는 결산 때 백성이 소비해요.</p><div class="devl">'+O.map(function(o){return '<button type="button" class="dv" data-k="'+o.k+'"'+(can(o)?'':' disabled')+'><span>'+o.ic+'</span><b>'+o.t+'</b><small>'+o.d+'</small><em>'+Object.keys(o.cost).map(function(g){return GD[g].ic+o.cost[g]}).join(' ')+(st.done[o.k]?' · 완료':'')+'</em></button>'}).join('')+'</div><div class="techp" hidden>어느 재화의 기술을 개발할까요? '+['r','c','i'].map(function(g){return '<button type="button" data-g="'+g+'">'+GD[g].ic+' '+GD[g].n+'</button>'}).join('')+'</div><button class="go nx" type="button">결산하기 →</button>');
      $$('.dv',stage).forEach(function(b){b.onclick=function(){var o=O.filter(function(x){return x.k===b.dataset.k})[0];if(!can(o))return;
        if(o.k==='tech'){$('.techp',stage).hidden=false;$$('.techp button',stage).forEach(function(t){t.onclick=function(){pay(o);st.tech[t.dataset.g]*=1.25;st.done.tech=true;toast(stage,'🔬 '+GD[t.dataset.g].n+' 생산성 +25%! 1단위에 드는 노동이 줄었어요','good');dev()}});return}
        pay(o);st.done[o.k]=true;
        if(o.k==='city'){st.cities++;toast(stage,'🏙️ 새 도시 건설! 영토가 넓어지고 내년 노동력이 늘어요','good')}
        if(o.k==='ship'){var n=unk[0];n.known=true;toast(stage,'⛵ 탐험 성공! <b>'+n.d.name+'</b>을(를) 발견했어요. '+n.d.line.hi,'good')}
        dev()}});
      $('.nx',stage).onclick=sum}
    function pay(o){Object.keys(o.cost).forEach(function(g){st.inv[g]-=o.cost[g]})}
    // ---------- 4. settlement ----------
    function sum(){st.phase='sum';var u=U(st.inv.r,st.inv.c,st.inv.i),a=autarky();st.score+=u;st.U.push(u);
      var miss=['r','c','i'].filter(function(g){return st.inv[g]<=0});
      frame('<div class="yr">📜 '+st.year+'년차 · ④ 결산</div><p class="big">😊 행복도 '+u+'</p><p>백성이 소비한 것: 🌾 '+fmt(st.inv.r)+' · 👕 '+fmt(st.inv.c)+' · ⛏️ '+fmt(st.inv.i)+'</p>'+
        (miss.length?'<p class="okdeal" style="color:#C8281E">😢 '+miss.map(function(g){return GD[g].n}).join(', ')+'이(가) 없어 백성이 불행해요! 세 재화가 모두 있어야 해요.</p>':'')+
        '<p>같은 노동력으로 <b>자급자족</b>했다면 최고 행복도는 <b>'+a+'</b> → '+(u>a?'무역 덕분에 <b class="ok">+'+(u-a)+'</b>!':'아직 무역의 이익을 충분히 얻지 못했어요.')+'</p>'+
        '<button class="go nx" type="button">'+(st.year<4?(st.year+1)+'년차로 →':'최종 결과')+'</button>');
      $('.nx',stage).onclick=function(){if(st.year>=4)return end();st.year++;st.inv={r:0,c:0,i:0};st.done={city:false,tech:false,ship:false};
        N.forEach(function(n){n.deals=0;n.pat=n.d.pat;n.greed=Math.max(.3,n.d.greed-.05*n.rel);Object.keys(n.d.stock).forEach(function(g){n.stock[g]=Math.round(n.d.stock[g]*(1+.1*(st.year-1)))})});prod()}}
    function end(){var r=best('g5',st.score),known=N.filter(function(n){return n.known}).length,
      grade=st.score>=420?'👑 위대한 무역 제국':st.score>=330?'🥇 번영하는 해양 국가':st.score>=250?'🥈 성장하는 나라':'🌱 다음엔 더 넓은 바다로';
      stage.innerHTML='<div class="gover civ sum"><h3>4년의 통치 끝! '+grade+'</h3><div class="mapw small">'+map()+'</div><p class="big">'+st.score+'점</p><p>연도별 행복도 '+st.U.join(' → ')+' · 도시 '+st.cities+'개 · 교류한 나라 '+st.routes.length+'/'+known+' · '+(r.nw?'🎉 새 최고 기록!':'최고 '+r.b+'점')+'</p><ul class="log">'+(st.log.map(function(l){return '<li>'+l+'</li>'}).join('')||'<li>거래 없음</li>')+'</ul>'+
      '<p class="tip">💡 우리나라는 👕옷의 기회비용이 가장 낮아요. 쌀이 싼 <b>을국</b>, 철이 싼 <b>병국</b>처럼 <b>나라마다 비교 우위가 다르기 때문에</b> 여러 나라와 거래할수록 이익이 커져요. 기회비용이 같은 <b>정국</b>과는 얻을 게 없어요. 교역 조건이 두 나라 기회비용 <b>사이</b>일 때 양쪽 모두 이득!</p><button class="go" type="button">다시 통치하기</button></div>';
      $('.go',stage).onclick=start;showBest()}
    prod();RUN.g5=function(){};
  }
};

showBest();
var h=(location.hash||'').slice(1);open(INIT[h]?h:'g5',!INIT[h]);
})();
