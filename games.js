(function(){
var S={get:function(k){try{return localStorage.getItem('econ:'+k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem('econ:'+k,v)}catch(e){}}};
function $(id){return document.getElementById(id)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function best(key,val,higher){var b=S.get(key);b=b===null?null:+b;if(val!==undefined&&(b===null||(higher?val>b:val<b))){S.set(key,val);b=val}return b}
// tabs
document.querySelectorAll('.gtabs button').forEach(function(b){b.addEventListener('click',function(){
 document.querySelectorAll('.gtabs button').forEach(function(x){x.classList.toggle('on',x===b)});
 document.querySelectorAll('.game').forEach(function(g){g.hidden=g.id!==b.dataset.g});
 try{history.replaceState(null,'','#'+b.dataset.g)}catch(e){}
})});
if(location.hash&&document.querySelector('.gtabs button[data-g="'+location.hash.slice(1)+'"]'))document.querySelector('.gtabs button[data-g="'+location.hash.slice(1)+'"]').click();

/* ---------- G1 curve shift ---------- */
var G1=[
['무더위가 계속되자 아이스크림을 찾는 사람이 크게 늘었다. (아이스크림 시장)','D+','소비자 선호 증가'],
['원두 가격이 크게 올라 카페의 생산 비용이 늘었다. (커피 시장)','S-','생산 요소 가격 상승'],
['새로운 기술로 반도체를 더 싸게 만들 수 있게 되었다. (반도체 시장)','S+','생산 기술 발전'],
['버스 요금이 크게 내렸다. (택시 시장)','D-','대체재 가격 하락'],
['프린터 가격이 크게 내렸다. (프린터 잉크 시장)','D+','보완재 가격 하락'],
['태풍으로 배추 산지가 큰 피해를 입었다. (배추 시장)','S-','생산 여건 악화'],
['딸기를 재배하는 농가가 크게 늘었다. (딸기 시장)','S+','공급자 수 증가'],
['설탕 음료가 건강에 해롭다는 연구 결과가 발표되었다. (설탕 음료 시장)','D-','소비자 선호 감소'],
['국민들의 소득이 늘었다. (외식 시장, 외식은 정상재)','D+','소득 증가(정상재)'],
['스마트폰 가격이 크게 올랐다. (스마트폰 케이스 시장)','D-','보완재 가격 상승'],
['앞으로 아파트값이 오를 것이라는 예상이 퍼졌다. (아파트 구매자)','D+','미래 가격 상승 기대(수요자)'],
['인건비가 크게 올랐다. (편의점 도시락 시장)','S-','생산 비용 증가']];
var g1o,g1i,g1s,g1done;
function g1start(){g1o=shuffle(G1).slice(0,8);g1i=0;g1s=0;g1show()}
function setLine(el,x1,y1,x2,y2,op){el.setAttribute('x1',x1);el.setAttribute('y1',y1);el.setAttribute('x2',x2);el.setAttribute('y2',y2);el.style.opacity=op}
function g1show(){
 g1done=false;var q=g1o[g1i];$('g1-n').textContent=(g1i+1)+' / '+g1o.length;$('g1-s').textContent='점수 '+g1s;
 var b=best('g1');$('g1-b').textContent='최고 '+(b===null?'-':b);
 $('g1-q').textContent=q[0];$('g1-fb').textContent='';$('g1-next').hidden=true;
 document.querySelectorAll('.g1-btns button').forEach(function(x){x.disabled=false;x.className=''});
 setLine($('g1-d1'),45,25,175,140,0);setLine($('g1-s1'),45,140,175,25,0);$('g1-e1').style.opacity=0;
}
var RES={'D+':'가격↑ · 거래량↑','D-':'가격↓ · 거래량↓','S+':'가격↓ · 거래량↑','S-':'가격↑ · 거래량↓'};
document.querySelectorAll('.g1-btns button').forEach(function(b){b.addEventListener('click',function(){
 if(g1done)return;g1done=true;var q=g1o[g1i],a=q[1],ok=b.dataset.a===a;if(ok)g1s++;
 document.querySelectorAll('.g1-btns button').forEach(function(x){x.disabled=true;if(x.dataset.a===a)x.className='ok';else if(x===b)x.className='no'});
 var d=28,dx=a[1]==='+'?d:-d;
 if(a[0]==='D'){setLine($('g1-d1'),45+dx,25,175+dx,140,1)}else{setLine($('g1-s1'),45+dx,140,175+dx,25,1)}
 // new equilibrium: lines slopes -115/130 and +115/130 symmetric
 var ex=110+dx/2,ey=a[0]==='D'?82.5-dx/2*115/130:82.5+dx/2*115/130;
 var e1=$('g1-e1');e1.setAttribute('cx',ex);e1.setAttribute('cy',ey);e1.style.opacity=1;
 $('g1-fb').innerHTML=(ok?'<b class="g">정답!</b> ':'<b class="r">아쉬워요.</b> ')+'이유: '+q[2]+' → '+(a[0]==='D'?'수요':'공급')+(a[1]==='+'?' 증가':' 감소')+' → <b>'+RES[a]+'</b>';
 $('g1-s').textContent='점수 '+g1s;
 if(g1i<g1o.length-1)$('g1-next').hidden=false;else{var bb=best('g1',g1s,true);$('g1-b').textContent='최고 '+bb;$('g1-fb').innerHTML+='<br>끝! '+g1o.length+'문제 중 <b>'+g1s+'</b>개 정답.'}
})});
$('g1-next').addEventListener('click',function(){g1i++;g1show()});$('g1-re').addEventListener('click',g1start);g1start();

/* ---------- G2 GDP speed quiz ---------- */
var G2=[
['올해 국내 공장에서 새로 만든 자동차','O','올해 국내에서 새로 생산된 최종 생산물'],
['10년 된 중고차를 친구에게 판 금액','X','이미 과거에 생산되어 GDP에 포함된 물건의 거래'],
['중고차 매매상이 받은 중개 수수료','O','중개라는 새로운 서비스의 생산'],
['엄마가 집에서 한 가사 노동','X','시장에서 거래되지 않는 활동'],
['돈을 받고 일하는 가사 도우미의 서비스','O','시장에서 거래된 서비스'],
['한국 기업의 미국 공장에서 만든 TV','X','GDP는 ‘국내’에서 생산된 것만 (GNI에는 포함)'],
['외국 기업의 한국 공장에서 만든 TV','O','국적과 상관없이 국내에서 생산'],
['빵 공장에서 빵을 만드는 데 쓴 밀가루','X','중간재는 최종 생산물에 이미 포함'],
['주식 가격이 올라 생긴 이익','X','새로 생산된 것이 아닌 자산 가격 변화'],
['올해 새로 지은 아파트','O','새로 생산된 최종 생산물(투자)'],
['20년 된 아파트를 사고판 거래','X','기존 자산의 소유권 이전'],
['불법 도박장의 수입','X','공식 통계로 잡히지 않는 지하 경제'],
['주말에 한 자원봉사 활동','X','시장 가격이 매겨지지 않는 활동'],
['정부가 지급한 실업 급여','X','생산 없이 소득만 옮겨지는 이전 지출'],
['올해 만들었지만 팔리지 않고 창고에 남은 상품','O','재고 투자로 생산 시점의 GDP에 포함'],
['공무원이 제공한 치안·행정 서비스','O','정부도 서비스를 생산 (비용으로 평가)'],
['국내 미용실의 헤어 컷 서비스','O','서비스도 최종 생산물']];
var g2q,g2i,g2s,g2t,g2timer,g2wrong;
function g2next(){if(g2i>=g2q.length){g2q=g2q.concat(shuffle(G2))}var q=g2q[g2i];$('g2-q').textContent=q[0]}
function g2end(){clearInterval(g2timer);document.querySelectorAll('#g2 .ox').forEach(function(b){b.disabled=true});
 var b=best('g2',g2s,true);$('g2-b').textContent='최고 '+b;$('g2-q').textContent='끝! 점수 '+g2s+'점';$('g2-start').hidden=false;$('g2-start').textContent='다시 하기';
 var ul=$('g2-wrong');ul.innerHTML=g2wrong.map(function(q){return '<li><b>'+q[0]+'</b> → '+(q[1]==='O'?'포함':'불포함')+': '+q[2]+'</li>'}).join('')||'<li>모두 맞혔어요!</li>';$('g2-rev').hidden=false}
$('g2-start').addEventListener('click',function(){g2q=shuffle(G2);g2i=0;g2s=0;g2t=45;g2wrong=[];$('g2-s').textContent='점수 0';$('g2-t').textContent='45초';$('g2-fb').textContent='';$('g2-rev').hidden=true;
 this.hidden=true;document.querySelectorAll('#g2 .ox').forEach(function(b){b.disabled=false});g2next();
 g2timer=setInterval(function(){g2t--;$('g2-t').textContent=g2t+'초';if(g2t<=0)g2end()},1000)});
document.querySelectorAll('#g2 .ox').forEach(function(b){b.addEventListener('click',function(){
 var q=g2q[g2i],ok=b.dataset.v===q[1];if(ok){g2s++}else g2wrong.push(q);
 $('g2-fb').innerHTML=(ok?'<b class="g">○ 정답</b> ':'<b class="r">× 오답</b> ')+q[2];$('g2-s').textContent='점수 '+g2s;g2i++;g2next()})});
(function(){var b=best('g2');$('g2-b').textContent='최고 '+(b===null?'-':b)})();

/* ---------- G3 marginal candy ---------- */
var g3round=0,g3score=0,g3p,g3mb,g3c,g3over;
function g3new(){g3round++;g3c=0;g3over=false;
 g3p=[1500,2000,2500,3000][Math.floor(Math.random()*4)];
 var start=[5000,5500,6000][Math.floor(Math.random()*3)],step=[500,1000][Math.floor(Math.random()*2)];
 g3mb=[];for(var v=start;v>0&&g3mb.length<8;v-=step)g3mb.push(v);
 $('g3-r').textContent='라운드 '+g3round+' / 5';$('g3-s').textContent='성공 '+g3score;var b=best('g3');$('g3-b').textContent='최고 '+(b===null?'-':b+'/5');
 $('g3-p').textContent=g3p.toLocaleString();$('g3-c').textContent=0;$('g3-candy').textContent='';$('g3-fb').textContent='';$('g3-tab').hidden=true;$('g3-next').hidden=true;
 $('g3-buy').disabled=false;$('g3-stop').disabled=false;g3hint()}
function g3hint(){$('g3-mb').textContent=g3c<g3mb.length?g3mb[g3c].toLocaleString():'0'}
function g3finish(){g3over=true;$('g3-buy').disabled=true;$('g3-stop').disabled=true;
 var opt=0,net=0,bestNet=0,cum=0,rows='<tr><th>개수</th><th>한계 편익</th><th>가격</th><th>순편익(누적)</th></tr>';
 for(var i=0;i<g3mb.length;i++){cum+=g3mb[i]-g3p;rows+='<tr'+(i+1===g3c?' class="me"':'')+'><td>'+(i+1)+'</td><td>'+g3mb[i].toLocaleString()+'</td><td>'+g3p.toLocaleString()+'</td><td>'+cum.toLocaleString()+'</td></tr>';if(cum>bestNet){bestNet=cum;opt=i+1}}
 var mine=0;for(var k=0;k<g3c;k++)mine+=g3mb[k]-g3p;
 var ok=mine===bestNet;if(ok)g3score++;
 $('g3-tab').innerHTML=rows;$('g3-tab').hidden=false;
 $('g3-fb').innerHTML=(ok?'<b class="g">완벽!</b> ':'<b class="r">아쉬워요.</b> ')+'내 순편익 '+mine.toLocaleString()+'원, 최대 순편익 '+bestNet.toLocaleString()+'원('+opt+'개). 한계 편익 ≥ 가격인 동안만 사면 돼요!';
 $('g3-s').textContent='성공 '+g3score;
 if(g3round<5)$('g3-next').hidden=false;else{var b=best('g3',g3score,true);$('g3-b').textContent='최고 '+b+'/5';$('g3-fb').innerHTML+='<br>게임 끝! 5라운드 중 <b>'+g3score+'</b>번 성공. <button class="ghost" id="g3-again">다시 하기</button>';$('g3-again').onclick=function(){g3round=0;g3score=0;g3new()}}}
$('g3-buy').addEventListener('click',function(){if(g3over)return;g3c++;$('g3-c').textContent=g3c;$('g3-candy').textContent='🍬'.repeat(g3c);if(g3c>=g3mb.length)g3finish();else g3hint()});
$('g3-stop').addEventListener('click',function(){if(!g3over)g3finish()});
$('g3-next').addEventListener('click',g3new);g3new();

/* ---------- G4 win-win trade ---------- */
function bar(label,v,base,max){var w=Math.max(0,v)/max*100,bw=base/max*100,c=v>base?'up':(v<base?'dn':'eq');
 return '<div class="tb"><span class="l">'+label+'</span><span class="track"><i class="'+c+'" style="width:'+w+'%"></i><em style="left:'+bw+'%"></em></span><span class="v">'+(Math.round(v*10)/10)+'</span></div>'}
function g4(){var r=+$('g4-r').value,x=+$('g4-x').value;$('g4-rv').textContent=r.toFixed(2).replace(/0$/,'');$('g4-xv').textContent=x;
 var ax=30-x,ay=r*x,bx=x,by=25-r*x;
 $('g4-a').innerHTML=bar('옷',ax,10,30)+bar('쌀',ay,10,30);$('g4-b').innerHTML=bar('옷',bx,10,30)+bar('쌀',by,10,30);
 var aOk=ax>=10&&ay>=10&&(ax>10||ay>10),bOk=bx>=10&&by>=10&&(bx>10||by>10);
 var msg;if(by<0){msg='<b class="r">을국이 가진 쌀(25가마)보다 많이 줄 수 없어요!</b>'}
 else if(aOk&&bOk){msg='<b class="g">🎉 윈윈!</b> 두 나라 모두 자급자족(10·10)보다 더 많이 소비해요. 갑국 +옷 '+(Math.round((ax-10)*10)/10)+'·쌀 '+(Math.round((ay-10)*10)/10)+', 을국 +옷 '+(bx-10)+'·쌀 '+(Math.round((by-10)*10)/10);S.set('g4','1')}
 else{var who=[];if(!aOk)who.push('갑국');if(!bOk)who.push('을국');msg='<b class="r">'+who.join('·')+'</b>이(가) 자급자족보다 손해예요. 회색 선(10)을 넘도록 조절해 보세요.'+(r<=0.5||r>=1.5?' 교환 비율이 기회비용 범위(1/2 ~ 3/2) 밖이에요!':'')}
 $('g4-fb').innerHTML=msg}
$('g4-r').addEventListener('input',g4);$('g4-x').addEventListener('input',g4);g4();

/* ---------- G5 exchange rate ---------- */
var G5=[
['외국인 관광객이 크게 늘어 명동이 붐빈다.','down','외국인이 달러를 원화로 바꿈 → 달러 공급↑'],
['한국 반도체 수출이 사상 최대를 기록했다.','down','수출 대금(달러) 유입 → 달러 공급↑'],
['여름 방학 해외여행객이 급증했다.','up','원화를 달러로 바꿈 → 달러 수요↑'],
['국제 유가가 올라 원유 수입액이 크게 늘었다.','up','수입 대금 지급 → 달러 수요↑'],
['외국인 투자자들이 한국 주식을 대거 사들였다.','down','외국 자본 유입 → 달러 공급↑'],
['미국 금리가 올라 국내 투자자들이 미국 채권을 산다.','up','해외 투자 → 달러 수요↑'],
['미국으로 유학 가는 학생이 크게 늘었다.','up','유학비 송금 → 달러 수요↑'],
['K-드라마 해외 판권 판매가 크게 늘었다.','down','서비스 수출 → 달러 공급↑'],
['해외에서 일하는 근로자들의 국내 송금이 늘었다.','down','달러 유입 → 달러 공급↑'],
['국내 기업이 해외 공장을 짓기 위해 투자를 늘렸다.','up','해외 직접 투자 → 달러 수요↑']];
var g5o,g5i,g5s,g5r,g5done;
function g5start(){g5o=shuffle(G5).slice(0,8);g5i=0;g5s=0;g5r=1350;g5show()}
function g5show(){g5done=false;var q=g5o[g5i];$('g5-n').textContent=(g5i+1)+' / '+g5o.length;$('g5-s').textContent='점수 '+g5s;var b=best('g5');$('g5-b').textContent='최고 '+(b===null?'-':b);
 $('g5-q').textContent='📰 '+q[0];$('g5-fb').textContent='';$('g5-next').hidden=true;$('g5-rate').textContent=g5r.toLocaleString();$('g5-arrow').textContent='';
 document.querySelectorAll('#g5 .ox').forEach(function(x){x.disabled=false;x.classList.remove('ok','no')})}
document.querySelectorAll('#g5 .ox').forEach(function(b){b.addEventListener('click',function(){
 if(g5done)return;g5done=true;var q=g5o[g5i],ok=b.dataset.v===q[1];if(ok)g5s++;
 document.querySelectorAll('#g5 .ox').forEach(function(x){x.disabled=true;if(x.dataset.v===q[1])x.classList.add('ok');else if(x===b)x.classList.add('no')});
 g5r+=q[1]==='up'?20:-20;$('g5-rate').textContent=g5r.toLocaleString();$('g5-arrow').textContent=q[1]==='up'?'▲ 20':'▼ 20';$('g5-arrow').className=q[1];
 var who=q[1]==='up'?'유리: 수출 기업, 달러 예금 보유자 / 불리: 해외여행객, 수입 기업':'유리: 해외여행객, 수입 기업 / 불리: 수출 기업, 달러 예금 보유자';
 $('g5-fb').innerHTML=(ok?'<b class="g">정답!</b> ':'<b class="r">아쉬워요.</b> ')+q[2]+' → 환율 '+(q[1]==='up'?'상승':'하락')+'<br><small>'+who+'</small>';$('g5-s').textContent='점수 '+g5s;
 if(g5i<g5o.length-1)$('g5-next').hidden=false;else{var bb=best('g5',g5s,true);$('g5-b').textContent='최고 '+bb;$('g5-fb').innerHTML+='<br>끝! '+g5o.length+'문제 중 <b>'+g5s+'</b>개 정답.'}
})});
$('g5-next').addEventListener('click',function(){g5i++;g5show()});$('g5-re').addEventListener('click',g5start);g5start();

/* ---------- G6 matching ---------- */
var G6=[['희소성','인간의 욕구에 비해 자원이 상대적으로 부족한 상태'],['기회비용','선택으로 포기한 대안 중 가장 가치가 큰 것'],['매몰 비용','이미 지출하여 회수할 수 없는 비용'],['한계 편익','한 단위를 더 소비할 때 추가로 얻는 편익'],
['공공재','비경합성과 비배제성을 함께 가진 재화'],['외부 효과','제3자에게 의도치 않은 이익·손해를 주고도 대가를 주고받지 않는 것'],['정보의 비대칭성','거래 당사자 사이에 정보의 차이가 있는 상황'],['정부 실패','정부의 시장 개입이 오히려 비효율을 낳는 것'],
['인플레이션','물가 수준이 지속적으로 상승하는 현상'],['실질 GDP','기준 연도 가격으로 계산한 국내 총생산'],['구조적 실업','산업 구조 변화로 기술이 맞지 않아 생기는 실업'],['스태그플레이션','경기 침체와 물가 상승이 함께 나타나는 현상'],
['비교 우위','상대적으로 더 낮은 기회비용으로 생산하는 능력'],['관세','수입품에 부과하는 세금'],['환율','외국 화폐와 자국 화폐의 교환 비율'],['교역 조건','두 상품이 교환되는 비율']];
var g6set,g6pick,g6miss,g6done;
function g6start(){g6set=shuffle(G6).slice(0,8);g6pick=null;g6miss=0;g6done=0;
 $('g6-l').innerHTML=shuffle(g6set).map(function(p){return '<button data-k="'+p[0]+'">'+p[0]+'</button>'}).join('');
 $('g6-r').innerHTML=shuffle(g6set).map(function(p){return '<button data-k="'+p[0]+'">'+p[1]+'</button>'}).join('');
 $('g6-m').textContent='실수 0';$('g6-d').textContent='0 / 8';$('g6-fb').textContent='';var b=best('g6');$('g6-b').textContent='최소 실수 '+(b===null?'-':b);
 $('g6-l').querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.disabled)return;$('g6-l').querySelectorAll('button').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');g6pick=b}});
 $('g6-r').querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.disabled||!g6pick)return;
  if(b.dataset.k===g6pick.dataset.k){b.disabled=true;g6pick.disabled=true;b.classList.add('ok');g6pick.classList.add('ok');g6pick.classList.remove('sel');g6pick=null;g6done++;$('g6-d').textContent=g6done+' / 8';
   if(g6done===8){var bb=best('g6',g6miss,false);$('g6-b').textContent='최소 실수 '+bb;$('g6-fb').innerHTML='<b class="g">완성!</b> 실수 '+g6miss+'번.'}}
  else{g6miss++;$('g6-m').textContent='실수 '+g6miss;b.classList.add('no');setTimeout(function(){b.classList.remove('no')},450)}}});
}
$('g6-re').addEventListener('click',g6start);g6start();
})();
