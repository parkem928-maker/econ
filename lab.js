/* 우상향 · interactive labs (drag / tap / slider). No dependencies. */
(function(){
var NS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function txt(parent,x,y,s,attrs){attrs=attrs||{};attrs.x=x;attrs.y=y;var t=el('text',attrs,parent);t.textContent=s;return t}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function r1(v){return Math.round(v*10)/10}
var C={blue:'#2F7FC8',deep:'#1C4F8E',org:'#E4683F',ink:'#1B2230',sub:'#5E6577',grid:'#E3E8F0',lime:'#DCE83A',grn:'#3E9B5B',cs:'rgba(47,127,200,.22)',ps:'rgba(228,104,63,.22)',dwl:'rgba(120,128,140,.35)',rev:'rgba(62,155,91,.28)'};
// plot frame: domain x 0..XM, y 0..YM into viewBox 340x250
function frame(svg,o){
  var L=46,R=322,T=18,B=218;o=o||{};var XM=o.xm||10,YM=o.ym||10;
  var f={X:function(x){return L+x/XM*(R-L)},Y:function(y){return B-y/YM*(B-T)},iX:function(px){return (px-L)/(R-L)*XM},iY:function(py){return (B-py)/(B-T)*YM},L:L,R:R,T:T,B:B};
  for(var i=1;i<10;i++){el('line',{x1:f.X(i*XM/10),y1:T,x2:f.X(i*XM/10),y2:B,stroke:C.grid,'stroke-width':.6},svg);el('line',{x1:L,y1:f.Y(i*YM/10),x2:R,y2:f.Y(i*YM/10),stroke:C.grid,'stroke-width':.6},svg)}
  el('path',{d:'M'+L+' '+(T-6)+' V'+B+' H'+(R+8),fill:'none',stroke:C.ink,'stroke-width':1.4},svg);
  txt(svg,L+6,T-5,o.yl||'가격',{'font-size':11,'text-anchor':'start',fill:C.sub});
  txt(svg,R+8,B+16,o.xl||'수량',{'font-size':11,'text-anchor':'end',fill:C.sub});
  txt(svg,L-8,B+14,'0',{'font-size':10,'text-anchor':'end',fill:C.sub});
  return f;
}
function svgPoint(svg,ev){var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;return {x:(ev.clientX-r.left)/r.width*vb.width,y:(ev.clientY-r.top)/r.height*vb.height}}
function draggable(svg,handle,onMove){
  var drag=false;
  handle.style.cursor='grab';handle.style.touchAction='none';
  handle.addEventListener('pointerdown',function(e){drag=true;handle.setPointerCapture(e.pointerId);handle.style.cursor='grabbing';e.preventDefault()});
  handle.addEventListener('pointermove',function(e){if(!drag)return;onMove(svgPoint(svg,e))});
  function up(){drag=false;handle.style.cursor='grab'}
  handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
}
function shell(root,title,hint){
  root.innerHTML='<div class="labh"><span class="lt">🖐 직접 움직여 보기</span><b>'+title+'</b></div><p class="lhint">'+hint+'</p><div class="lbody"><svg viewBox="0 0 340 250" class="lsvg"></svg><div class="lside"></div></div>';
  return {svg:root.querySelector('svg'),side:root.querySelector('.lside')};
}
function poly(svg,pts,fill){return el('polygon',{points:pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' '),fill:fill},svg)}

/* ===== 1. supply-demand (also AD-AS, FX) ===== */
var SDCFG={
 sd:{title:'수요·공급 곡선을 끌어 보세요',hint:'파란 손잡이(수요)와 주황 손잡이(공급)를 좌우로 끌면 균형 가격과 거래량이 바뀌어요. 원래 가격(P₀)에서 생기는 초과 수요·공급도 확인!',xl:'수량',yl:'가격',D:'수요',S:'공급',P:'가격',Q:'거래량',fmtP:function(p){return r1(p)+'만 원'},fmtQ:function(q){return r1(q)+'개'}},
 adas:{title:'총수요·총공급 곡선을 끌어 보세요',hint:'총수요(파랑), 총공급(주황) 손잡이를 끌어 물가와 실질 GDP의 변화를 보세요. 총공급을 왼쪽으로 끌면?',xl:'실질 GDP',yl:'물가',D:'총수요',S:'총공급',P:'물가 수준',Q:'실질 GDP',fmtP:function(p){return Math.round(80+p*5)},fmtQ:function(q){return Math.round(q*100)+'조 원'}},
 fx:{title:'달러 수요·공급을 끌어 보세요',hint:'달러 수요(파랑)·공급(주황) 손잡이를 끌면 원/달러 환율이 움직여요. 환율이 오르면 원화 가치는?',xl:'달러 거래량',yl:'원/달러',D:'달러 수요',S:'달러 공급',P:'환율',Q:'거래량',fmtP:function(p){return (1000+Math.round(p*50)).toLocaleString()+'원'},fmtQ:function(q){return r1(q)+'억 달러'}}
};
function labSD(root,kind){
  var cfg=SDCFG[kind],s=shell(root,cfg.title,cfg.hint),svg=s.svg,f=frame(svg,{xl:cfg.xl,yl:cfg.yl});
  var a0=10,b0=0,a=10,b=0; // D: p=a-q ; S: p=b+q
  var gOld=el('g',{},svg),gEx=el('g',{},svg),gNew=el('g',{},svg);
  var dLine=el('line',{stroke:C.blue,'stroke-width':3},svg),sLine=el('line',{stroke:C.org,'stroke-width':3},svg);
  var dLab=txt(svg,0,0,cfg.D,{'font-size':11,fill:C.blue,'font-weight':700}),sLab=txt(svg,0,0,cfg.S,{'font-size':11,fill:C.org,'font-weight':700});
  var eq=el('circle',{r:5,fill:C.lime,stroke:C.ink,'stroke-width':1.4},svg);
  var hD=el('circle',{r:11,fill:C.blue,stroke:'#fff','stroke-width':2.5,opacity:.95},svg),hS=el('circle',{r:11,fill:C.org,stroke:'#fff','stroke-width':2.5,opacity:.95},svg);
  // old guides
  var e0q=(a0-b0)/2,e0p=(a0+b0)/2;
  el('line',{x1:f.X(a0-10),y1:f.Y(10),x2:f.X(a0),y2:f.Y(0),stroke:C.blue,'stroke-width':1.5,'stroke-dasharray':'4 3',opacity:.45},gOld);
  el('line',{x1:f.X(0),y1:f.Y(b0),x2:f.X(10-b0),y2:f.Y(10),stroke:C.org,'stroke-width':1.5,'stroke-dasharray':'4 3',opacity:.45},gOld);
  el('circle',{cx:f.X(e0q),cy:f.Y(e0p),r:4,fill:'#fff',stroke:C.ink,'stroke-width':1.2},gOld);
  el('line',{x1:f.L,y1:f.Y(e0p),x2:f.R,y2:f.Y(e0p),stroke:'#9AA3B2','stroke-width':1,'stroke-dasharray':'3 3'},gOld);
  txt(gOld,f.L-4,f.Y(e0p)+4,'P₀',{'font-size':10,'text-anchor':'end',fill:C.sub});
  s.side.innerHTML='<div class="readout"><div><span>'+cfg.P+'</span><b class="rp"></b><i class="dp"></i></div><div><span>'+cfg.Q+'</span><b class="rq"></b><i class="dq"></i></div></div><p class="lmsg"></p><button type="button" class="lreset">처음으로</button>';
  function draw(){
    var x1=Math.max(0,a-10),y1=a-x1,x2=Math.min(10,a),y2=a-x2;
    dLine.setAttribute('x1',f.X(x1));dLine.setAttribute('y1',f.Y(y1));dLine.setAttribute('x2',f.X(x2));dLine.setAttribute('y2',f.Y(y2));
    var sx1=Math.max(0,-b),sy1=b+sx1,sx2=Math.min(10,10-b),sy2=b+sx2;
    sLine.setAttribute('x1',f.X(sx1));sLine.setAttribute('y1',f.Y(sy1));sLine.setAttribute('x2',f.X(sx2));sLine.setAttribute('y2',f.Y(sy2));
    var lq=clamp(a-1.2,1,9.3);dLab.setAttribute('x',f.X(lq)-8);dLab.setAttribute('y',f.Y(a-lq)+4);dLab.setAttribute('text-anchor','end');
    var ls=clamp(1.6-b,0.6,9);sLab.setAttribute('x',f.X(ls)+8);sLab.setAttribute('y',f.Y(b+ls)+12);sLab.setAttribute('text-anchor','start');
    var hq=clamp(a-8.3,0.3,9.7);hD.setAttribute('cx',f.X(hq));hD.setAttribute('cy',f.Y(a-hq));
    var hsq=clamp(8.3-b,0.3,9.7);hS.setAttribute('cx',f.X(hsq));hS.setAttribute('cy',f.Y(b+hsq));
    var q=(a-b)/2,p=(a+b)/2;eq.setAttribute('cx',f.X(q));eq.setAttribute('cy',f.Y(p));
    // excess at old price
    gEx.innerHTML='';
    var qd=a-e0p,qs=e0p-b,moved=Math.abs(a-a0)>.15||Math.abs(b-b0)>.15;
    var exd=qd>qs;txt(gEx,f.X(e0q)+(exd?-7:7),f.Y(e0p)+(exd?-7:15),'E₀',{'font-size':10,fill:C.sub,'text-anchor':exd?'end':'start'});
    if(moved&&Math.abs(qd-qs)>.2){
      var lo=Math.min(qd,qs),hi=Math.max(qd,qs);
      el('line',{x1:f.X(clamp(lo,0,10)),y1:f.Y(e0p),x2:f.X(clamp(hi,0,10)),y2:f.Y(e0p),stroke:'#E09A3A','stroke-width':4,'stroke-linecap':'round'},gEx);
      txt(gEx,f.X(clamp((lo+hi)/2,0.5,9.5)),f.Y(e0p)+(qd>qs?16:-8),'P₀에서 '+(qd>qs?'초과 수요':'초과 공급'),{'font-size':10.5,'text-anchor':'middle',fill:'#B9701E','font-weight':700});
    }
    gNew.innerHTML='';
    el('line',{x1:f.X(q),y1:f.Y(p),x2:f.X(q),y2:f.B,stroke:C.ink,'stroke-width':1,'stroke-dasharray':'3 3'},gNew);
    el('line',{x1:f.L,y1:f.Y(p),x2:f.X(q),y2:f.Y(p),stroke:C.ink,'stroke-width':1,'stroke-dasharray':'3 3'},gNew);
    var dp=p-e0p,dq=q-e0q,ar=function(v){return Math.abs(v)<.05?'–':(v>0?'▲':'▼')};
    s.side.querySelector('.rp').textContent=cfg.fmtP(p);s.side.querySelector('.rq').textContent=cfg.fmtQ(q);
    var dpe=s.side.querySelector('.dp'),dqe=s.side.querySelector('.dq');dpe.textContent=ar(dp);dqe.textContent=ar(dq);dpe.className='dp '+(dp>.05?'up':dp<-.05?'dn':'');dqe.className='dq '+(dq>.05?'up':dq<-.05?'dn':'');
    var m='';
    var dD=a-a0,dS=b0-b; // dS>0: supply increased (moved right)
    var dn=function(v,pos,neg){return Math.abs(v)<.15?'':(v>0?pos:neg)};
    var parts=[dn(dD,cfg.D+' 증가',cfg.D+' 감소'),dn(dS,cfg.S+' 증가',cfg.S+' 감소')].filter(Boolean);
    if(!parts.length)m='손잡이를 끌어 곡선을 움직여 보세요.';
    else{m='<b>'+parts.join(' + ')+'</b> → '+cfg.P+' '+(Math.abs(dp)<.05?'변화 없음':dp>0?'상승':'하락')+', '+cfg.Q+' '+(Math.abs(dq)<.05?'변화 없음':dq>0?'증가':'감소');
      if(kind==='adas'&&dS<-.15&&dp>.05&&dq<-.05)m+='<br>⚠️ 물가는 오르고 생산은 줄어드는 <b>스태그플레이션</b>!';
      if(kind==='adas'&&dD>.15&&Math.abs(dS)<.15)m+='<br>경기 과열 → 긴축 정책이 필요할 수 있어요.';
      if(kind==='fx'&&Math.abs(dp)>.05)m+='<br>환율 '+(dp>0?'상승 = 원화 가치 하락 → 수출에 유리, 해외여행·수입에 불리':'하락 = 원화 가치 상승 → 해외여행·수입에 유리, 수출에 불리');
    }
    s.side.querySelector('.lmsg').innerHTML=m;
  }
  draggable(svg,hD,function(pt){var q=f.iX(pt.x),p=f.iY(pt.y);a=clamp(q+p,5,15);draw()});
  draggable(svg,hS,function(pt){var q=f.iX(pt.x),p=f.iY(pt.y);b=clamp(p-q,-5,5);draw()});
  s.side.querySelector('.lreset').onclick=function(){a=a0;b=b0;draw()};
  draw();
}

/* ===== 2. PPF ===== */
function labPPF(root){
  var s=shell(root,'생산 가능 곡선 위의 점을 옮겨 보세요','노란 점을 끌어 곡선 위·안·밖으로 옮겨 보세요. ‘기술 진보’ 버튼을 누르면 곡선이 어떻게 될까요?'),svg=s.svg,f=frame(svg,{xl:'스마트폰(만 대)',yl:'자동차(만 대)'});
  var R=8,pt={x:5.2,y:5.2},curve=el('path',{fill:'rgba(47,127,200,.08)',stroke:C.blue,'stroke-width':3},svg);
  var guide=el('g',{},svg),p=el('circle',{r:12,fill:C.lime,stroke:C.ink,'stroke-width':2},svg);
  s.side.innerHTML='<div class="readout"><div><span>스마트폰</span><b class="rx"></b></div><div><span>자동차</span><b class="ry"></b></div></div><p class="lmsg"></p><button type="button" class="ltech">기술 진보 ↗</button> <button type="button" class="lreset">처음으로</button>';
  function draw(){
    var d='M'+f.X(0)+' '+f.B;var dd='';for(var t=0;t<=40;t++){var an=t/40*Math.PI/2;dd+=(t?' L':'M')+f.X(R*Math.sin(an)).toFixed(1)+' '+f.Y(R*Math.cos(an)).toFixed(1)}
    curve.setAttribute('d',dd+' L'+f.X(0)+' '+f.B+' Z');
    p.setAttribute('cx',f.X(pt.x));p.setAttribute('cy',f.Y(pt.y));
    guide.innerHTML='';el('line',{x1:f.X(pt.x),y1:f.Y(pt.y),x2:f.X(pt.x),y2:f.B,stroke:C.ink,'stroke-dasharray':'3 3'},guide);el('line',{x1:f.L,y1:f.Y(pt.y),x2:f.X(pt.x),y2:f.Y(pt.y),stroke:C.ink,'stroke-dasharray':'3 3'},guide);
    var r=Math.hypot(pt.x,pt.y),m;
    if(Math.abs(r-R)<0.35){var oc=pt.x/Math.max(pt.y,.01);m='<b>곡선 위 = 효율적 생산</b><br>자원을 남김없이 쓰고 있어요. 스마트폰을 1만 대 더 만들려면 자동차를 약 <b>'+r1(oc)+'만 대</b> 포기해야 해요(기회비용). 오른쪽으로 갈수록 기회비용이 커져요!'}
    else if(r<R){m='<b>곡선 안쪽 = 비효율적 생산</b><br>실업이나 놀고 있는 공장이 있는 상태예요. 무엇도 포기하지 않고 둘 다 더 만들 수 있어요.'}
    else{m='<b>곡선 밖 = 현재 기술·자원으로는 생산 불가능</b><br>자원이 늘거나 기술이 발전해야 도달할 수 있어요.'}
    s.side.querySelector('.rx').textContent=r1(pt.x)+'만 대';s.side.querySelector('.ry').textContent=r1(pt.y)+'만 대';s.side.querySelector('.lmsg').innerHTML=m;
  }
  draggable(svg,p,function(q){pt.x=clamp(f.iX(q.x),0,10);pt.y=clamp(f.iY(q.y),0,10);var r=Math.hypot(pt.x,pt.y);if(Math.abs(r-R)<0.35){pt.x*=R/r;pt.y*=R/r}draw()});
  s.side.querySelector('.ltech').onclick=function(){if(R<9.6){R=Math.min(9.6,R+0.8)}draw()};
  s.side.querySelector('.lreset').onclick=function(){R=8;pt={x:5.2,y:5.2};draw()};
  draw();
}

/* ===== 3. marginal benefit ===== */
function labMB(root){
  var s=shell(root,'몇 개를 먹어야 가장 이득일까?','사탕 가격 슬라이더를 움직이고, 막대를 눌러 몇 개 살지 정해 보세요. 한계 편익(파랑)이 가격(주황 선)보다 높은 동안만!'),svg=s.svg,f=frame(svg,{xl:'사탕(개)',yl:'원',xm:7,ym:6000});
  var MB=[5000,4000,3000,2000,1000,500],n=3,price=2500;
  var bars=el('g',{},svg),pl=el('line',{stroke:C.org,'stroke-width':3},svg),plab=txt(svg,0,0,'',{'font-size':11,fill:C.org,'font-weight':700});
  for(var v=1000;v<=5000;v+=1000)txt(svg,f.L-5,f.Y(v)+4,v.toLocaleString(),{'font-size':9,'text-anchor':'end',fill:C.sub});
  s.side.innerHTML='<label class="lsl">사탕 가격 <b class="pv"></b><input type="range" min="500" max="4500" step="500" value="2500"></label><div class="readout"><div><span>산 개수</span><b class="rn"></b></div><div><span>순편익</span><b class="rnet"></b></div></div><p class="lmsg"></p>';
  var inp=s.side.querySelector('input');inp.oninput=function(){price=+inp.value;draw()};
  function draw(){
    bars.innerHTML='';var net=0,best=0,bestN=0,cum=0;
    MB.forEach(function(v,i){cum+=v-price;if(cum>best){best=cum;bestN=i+1}});
    MB.forEach(function(v,i){var x=f.X(i+1)-14,on=i<n;var r=el('rect',{x:x,y:f.Y(v),width:28,height:f.B-f.Y(v),rx:4,fill:on?C.blue:'#C9D7EA'},bars);r.style.cursor='pointer';
      r.addEventListener('click',function(){n=i+1;draw()});txt(bars,f.X(i+1),f.B+14,(i+1)+'',{'font-size':10,'text-anchor':'middle',fill:C.sub});if(on)net+=v-price});
    var z=el('rect',{x:f.L,y:f.B,width:20,height:20,fill:'transparent'},bars);
    pl.setAttribute('x1',f.L);pl.setAttribute('x2',f.R);pl.setAttribute('y1',f.Y(price));pl.setAttribute('y2',f.Y(price));
    plab.setAttribute('x',f.R-2);plab.setAttribute('y',f.Y(price)-6);plab.setAttribute('text-anchor','end');plab.textContent='가격 '+price.toLocaleString()+'원';
    s.side.querySelector('.pv').textContent=price.toLocaleString()+'원';s.side.querySelector('.rn').textContent=n+'개';s.side.querySelector('.rnet').textContent=net.toLocaleString()+'원';
    s.side.querySelector('.lmsg').innerHTML=n===bestN?'<b class="ok">최고의 선택!</b> 한계 편익 ≥ 가격인 사탕만 샀어요.':'최대 순편익은 <b>'+bestN+'개</b>일 때 '+best.toLocaleString()+'원이에요. '+(n>bestN?'마지막 몇 개는 가격보다 만족이 작았어요.':'아직 가격보다 만족이 큰 사탕이 남았어요.');
  }
  draw();
}

/* ===== 4. price control & surplus ===== */
function labCtrl(root,mode){
  var s=shell(root,mode==='surplus'?'가격을 움직이면 잉여는?':'가격 상한제·하한제를 직접 걸어 보세요','초록 손잡이를 위아래로 끌어 가격을 정해 보세요. 균형(5)보다 낮으면 가격 상한제, 높으면 가격 하한제 효과가 나타나요. 색칠된 넓이가 잉여예요.'),svg=s.svg,f=frame(svg);
  var P=5,areas=el('g',{},svg);
  el('line',{x1:f.X(0),y1:f.Y(10),x2:f.X(10),y2:f.Y(0),stroke:C.blue,'stroke-width':3},svg);el('line',{x1:f.X(0),y1:f.Y(0),x2:f.X(10),y2:f.Y(10),stroke:C.org,'stroke-width':3},svg);
  txt(svg,f.X(9.6),f.Y(.4)-6,'수요',{'font-size':11,fill:C.blue,'font-weight':700,'text-anchor':'end'});txt(svg,f.X(9.4),f.Y(9.4)+14,'공급',{'font-size':11,fill:C.org,'font-weight':700,'text-anchor':'end'});
  var marks=el('g',{},svg),pline=el('line',{stroke:C.grn,'stroke-width':3},svg),h=el('circle',{r:11,fill:C.grn,stroke:'#fff','stroke-width':2.5},svg);
  s.side.innerHTML='<div class="readout"><div><span>소비자 잉여</span><b class="cs"></b></div><div><span>생산자 잉여</span><b class="ps"></b></div><div><span>사회적 손실</span><b class="dw"></b></div></div><p class="lmsg"></p><div class="legend"><i style="background:'+C.cs+'"></i>소비자 잉여 <i style="background:'+C.ps+'"></i>생산자 잉여 <i style="background:'+C.dwl+'"></i>손실</div>';
  function X(q){return f.X(q)}function Y(p){return f.Y(p)}
  function draw(){
    areas.innerHTML='';marks.innerHTML='';var Q=Math.min(10-P,P),cs,ps,dw;
    if(P<=5){ // ceiling: Q=P (supply)
      poly(areas,[[X(0),Y(10)],[X(0),Y(P)],[X(Q),Y(P)],[X(Q),Y(10-Q)]],C.cs); poly(areas,[[X(0),Y(P)],[X(0),Y(0)],[X(Q),Y(Q)]],C.ps);
      poly(areas,[[X(Q),Y(10-Q)],[X(Q),Y(Q)],[X(5),Y(5)]],C.dwl);
      cs=(10-P+10-Q-P)/2*Q+0; cs=((10-P)+(10-Q-P))/2*Q; ps=P*Q/2; dw=(10-2*Q)*(5-Q)/2;
      if(P<4.9){el('line',{x1:X(P),y1:Y(P),x2:X(10-P),y2:Y(P),stroke:'#E09A3A','stroke-width':4},marks);txt(marks,X(5),Y(P)+16,'초과 수요 '+r1(10-2*P),{'font-size':10.5,fill:'#B9701E','font-weight':700,'text-anchor':'middle'})}
    }else{
      poly(areas,[[X(0),Y(10)],[X(0),Y(P)],[X(Q),Y(P)]],C.cs); poly(areas,[[X(0),Y(P)],[X(0),Y(0)],[X(Q),Y(Q)],[X(Q),Y(P)]],C.ps);
      poly(areas,[[X(Q),Y(10-Q)],[X(Q),Y(Q)],[X(5),Y(5)]],C.dwl);
      cs=(10-P)*Q/2; ps=(P+P-Q)/2*Q; dw=(10-2*Q)*(5-Q)/2;
      if(P>5.1){el('line',{x1:X(10-P),y1:Y(P),x2:X(P),y2:Y(P),stroke:'#E09A3A','stroke-width':4},marks);txt(marks,X(5),Y(P)-8,'초과 공급 '+r1(2*P-10),{'font-size':10.5,fill:'#B9701E','font-weight':700,'text-anchor':'middle'})}
    }
    pline.setAttribute('x1',f.L);pline.setAttribute('x2',f.R);pline.setAttribute('y1',Y(P));pline.setAttribute('y2',Y(P));h.setAttribute('cx',f.R-14);h.setAttribute('cy',Y(P));
    s.side.querySelector('.cs').textContent=r1(cs);s.side.querySelector('.ps').textContent=r1(ps);s.side.querySelector('.dw').textContent=r1(dw);
    var m=Math.abs(P-5)<.1?'<b>시장 균형</b>: 총잉여 25로 가장 커요. 손실 0!':(P<5?'<b>가격 상한제</b>(최고 가격제): 거래량이 '+r1(Q)+'로 줄고 <b>초과 수요</b>가 생겨요. 소비자를 위한 정책이지만 사회 전체 잉여는 줄어요.':'<b>가격 하한제</b>(최저 가격제): 거래량이 '+r1(Q)+'로 줄고 <b>초과 공급</b>이 생겨요. 최저 임금이라면 → 실업!');
    s.side.querySelector('.lmsg').innerHTML=m;
  }
  draggable(svg,h,function(pt){P=clamp(Math.round(f.iY(pt.y)*10)/10,1,9);draw()});
  draw();
}

/* ===== 5. tariff ===== */
function labTariff(root){
  var s=shell(root,'관세를 매겨 보세요','슬라이더로 관세를 올려 보세요. 국제 가격 3달러에서 국내 가격, 수입량, 잉여가 어떻게 바뀔까요?'),svg=s.svg,f=frame(svg,{yl:'가격(달러)',xl:'수량(만 개)'});
  var t=0,areas=el('g',{},svg);
  el('line',{x1:f.X(0),y1:f.Y(10),x2:f.X(10),y2:f.Y(0),stroke:C.blue,'stroke-width':3},svg);el('line',{x1:f.X(0),y1:f.Y(0),x2:f.X(10),y2:f.Y(10),stroke:C.org,'stroke-width':3},svg);
  txt(svg,f.X(9.6),f.Y(.4)-6,'국내 수요',{'font-size':11,fill:C.blue,'font-weight':700,'text-anchor':'end'});txt(svg,f.X(9.6),f.Y(9.6)+14,'국내 공급',{'font-size':11,fill:C.org,'font-weight':700,'text-anchor':'end'});
  var lines=el('g',{},svg);
  s.side.innerHTML='<label class="lsl">관세 <b class="tv"></b><input type="range" min="0" max="2" step="0.25" value="0"></label><div class="readout"><div><span>국내 가격</span><b class="dp"></b></div><div><span>수입량</span><b class="im"></b></div><div><span>관세 수입</span><b class="rv"></b></div><div><span>사회적 손실</span><b class="dw"></b></div></div><p class="lmsg"></p><div class="legend"><i style="background:'+C.cs+'"></i>소비자 잉여 <i style="background:'+C.ps+'"></i>생산자 잉여 <i style="background:'+C.rev+'"></i>관세 수입 <i style="background:'+C.dwl+'"></i>손실</div>';
  var inp=s.side.querySelector('input');inp.oninput=function(){t=+inp.value;draw()};
  function X(q){return f.X(q)}function Y(p){return f.Y(p)}
  function draw(){
    var W=3,P=W+t,qs=P,qd=10-P;areas.innerHTML='';lines.innerHTML='';
    poly(areas,[[X(0),Y(10)],[X(0),Y(P)],[X(qd),Y(P)]],C.cs);poly(areas,[[X(0),Y(P)],[X(0),Y(0)],[X(qs),Y(P)]],C.ps);
    if(t>0){poly(areas,[[X(qs),Y(P)],[X(qd),Y(P)],[X(qd),Y(W)],[X(qs),Y(W)]],C.rev);poly(areas,[[X(W),Y(W)],[X(qs),Y(P)],[X(qs),Y(W)]],C.dwl);poly(areas,[[X(qd),Y(P)],[X(qd),Y(W)],[X(10-W),Y(W)]],C.dwl)}
    el('line',{x1:f.L,y1:Y(W),x2:f.R,y2:Y(W),stroke:C.ink,'stroke-width':1.5,'stroke-dasharray':'5 3'},lines);txt(lines,f.R,Y(W)+13,'국제 가격 3',{'font-size':10,'text-anchor':'end',fill:C.ink});
    if(t>0){el('line',{x1:f.L,y1:Y(P),x2:f.R,y2:Y(P),stroke:C.grn,'stroke-width':2.2},lines);txt(lines,f.R,Y(P)-5,'국제 가격+관세 '+r1(P),{'font-size':10,'text-anchor':'end',fill:C.grn,'font-weight':700})}
    el('line',{x1:X(qs),y1:Y(P)-10,x2:X(qd),y2:Y(P)-10,stroke:'#E09A3A','stroke-width':3},lines);txt(lines,X((qs+qd)/2),Y(P)-15,'수입 '+r1(qd-qs),{'font-size':10,'text-anchor':'middle',fill:'#B9701E','font-weight':700});
    s.side.querySelector('.tv').textContent=t+'달러';s.side.querySelector('.dp').textContent=r1(P)+'달러';s.side.querySelector('.im').textContent=r1(qd-qs)+'만 개';s.side.querySelector('.rv').textContent=r1(t*(qd-qs));s.side.querySelector('.dw').textContent=r1(t*t);
    s.side.querySelector('.lmsg').innerHTML=t===0?'<b>자유 무역</b>: 국내 가격 = 국제 가격. 소비자 잉여가 가장 커요.':'관세 '+t+'달러 → 국내 가격 ↑, 국내 생산 ↑, 수입 ↓. 정부는 관세 수입을 얻지만 <b>회색 넓이만큼 사회 전체가 손해</b>예요.';
  }
  draw();
}

/* ===== 6. backward-bending labor supply ===== */
function labLabor(root){
  var s=shell(root,'시급을 올려 보세요','슬라이더로 시급을 올리면 노동 시간이 어떻게 변할까요? 굴절점을 지나면 무슨 일이?'),svg=s.svg,f=frame(svg,{xl:'노동 시간',yl:'임금(만 원)',xm:14,ym:4});
  var pts=[[8,1],[10.2,1.5],[11,2],[10.75,2.5],[10,3],[8.6,3.6]];
  function hAt(w){for(var i=0;i<pts.length-1;i++){if(w<=pts[i+1][1]){var u=(w-pts[i][1])/(pts[i+1][1]-pts[i][1]);return pts[i][0]+(pts[i+1][0]-pts[i][0])*u}}return pts[pts.length-1][0]}
  el('rect',{x:f.L,y:f.Y(4),width:f.R-f.L,height:f.Y(2)-f.Y(4),fill:'#FDEEE6'},svg);el('rect',{x:f.L,y:f.Y(2),width:f.R-f.L,height:f.B-f.Y(2),fill:'#E9F1FA'},svg);
  var d='';for(var w=1;w<=3.6;w+=0.05)d+=(d?' L':'M')+f.X(hAt(w)).toFixed(1)+' '+f.Y(w).toFixed(1);
  el('path',{d:d,fill:'none',stroke:C.blue,'stroke-width':3},svg);
  txt(svg,f.L+8,f.Y(3.7),'소득 효과 > 대체 효과',{'font-size':10.5,'text-anchor':'start',fill:C.org,'font-weight':700});txt(svg,f.L+8,f.Y(1.7),'대체 효과 > 소득 효과',{'font-size':10.5,'text-anchor':'start',fill:C.blue,'font-weight':700});
  var g=el('g',{},svg),dot=el('circle',{r:7,fill:C.lime,stroke:C.ink,'stroke-width':1.6},svg);
  s.side.innerHTML='<label class="lsl">시급 <b class="wv"></b><input type="range" min="1" max="3.6" step="0.05" value="1"></label><div class="readout"><div><span>노동 시간</span><b class="hv"></b></div><div><span>여가</span><b class="lv"></b></div><div><span>하루 소득</span><b class="iv"></b></div></div><p class="lmsg"></p>';
  var inp=s.side.querySelector('input');inp.oninput=function(){draw(+inp.value)};
  function draw(w){var h=hAt(w);dot.setAttribute('cx',f.X(h));dot.setAttribute('cy',f.Y(w));g.innerHTML='';el('line',{x1:f.X(h),y1:f.Y(w),x2:f.X(h),y2:f.B,stroke:C.ink,'stroke-dasharray':'3 3'},g);el('line',{x1:f.L,y1:f.Y(w),x2:f.X(h),y2:f.Y(w),stroke:C.ink,'stroke-dasharray':'3 3'},g);
    s.side.querySelector('.wv').textContent=r1(w*10)/10+'만 원';s.side.querySelector('.hv').textContent=r1(h)+'시간';s.side.querySelector('.lv').textContent=r1(24-h)+'시간';s.side.querySelector('.iv').textContent=r1(w*h)+'만 원';
    s.side.querySelector('.lmsg').innerHTML=w<1.95?'<b>“1시간 쉬면 손해야, 더 일하자!”</b> 대체 효과가 커서 시급이 오를수록 더 일해요.':w<=2.05?'<b>굴절점</b>: 두 효과의 크기가 같아요. 노동 시간이 가장 길어요.':'<b>“이 정도면 충분해, 좀 쉬자!”</b> 소득 효과가 커서 시급이 올라도 덜 일해요. 곡선이 뒤로 꺾여요.'}
  draw(1);
}

/* ===== 7. nominal vs real GDP calculator ===== */
function labGDP(root){
  root.innerHTML='<div class="labh"><span class="lt">🖐 직접 움직여 보기</span><b>명목 GDP vs 실질 GDP 계산기</b></div><p class="lhint">2024년(기준 연도)은 빵 100개 × 2천 원. 2025년의 <b>가격</b>과 <b>생산량</b>을 바꿔 보세요. 가격만 올리면 어떤 GDP가 커질까요?</p>'+
  '<div class="gdpbox"><label class="lsl">2025년 빵 가격 <b class="pv"></b><input class="ip" type="range" min="1" max="4" step="0.5" value="2"></label><label class="lsl">2025년 빵 생산량 <b class="qv"></b><input class="iq" type="range" min="60" max="160" step="10" value="100"></label>'+
  '<div class="gbars"></div><p class="lmsg"></p></div>';
  var ip=root.querySelector('.ip'),iq=root.querySelector('.iq');
  function bar(l,v,max,c){return '<div class="gb"><span>'+l+'</span><i style="width:'+(v/max*100)+'%;background:'+c+'"></i><b>'+v.toLocaleString()+'만 원</b></div>'}
  function draw(){var p=+ip.value,q=+iq.value,n0=200,nom=p*q,real=2*q,def=Math.round(nom/real*100),g=Math.round((real-n0)/n0*1000)/10;
    root.querySelector('.pv').textContent=p+'천 원';root.querySelector('.qv').textContent=q+'개';
    root.querySelector('.gbars').innerHTML=bar('2024 명목 = 실질',n0,640,'#9DB6D6')+bar('2025 명목 GDP',nom/1*1,640,C.org)+bar('2025 실질 GDP',real,640,C.blue);
    root.querySelector('.lmsg').innerHTML='명목 GDP <b>'+nom+'만 원</b> (그 해 가격 × 그 해 생산량) · 실질 GDP <b>'+real+'만 원</b> (기준 연도 가격 × 그 해 생산량)<br>GDP 디플레이터 <b>'+def+'</b> · 경제 성장률 <b>'+g+'%</b>'+
      (q===100&&p!==2?'<br>👉 생산량은 그대로인데 명목 GDP만 '+(p>2?'커졌어요':'작아졌어요')+'. 물가 때문이죠! 그래서 <b>시간에 따른 실제 성장</b>은 실질 GDP로 봐요.':'')}
  ip.oninput=draw;iq.oninput=draw;draw();
}

/* ===== 8. comparative advantage: terms of trade ===== */
function labTrade(root){
  root.innerHTML='<div class="labh"><span class="lt">🖐 직접 움직여 보기</span><b>교역 조건과 교환량을 정해 보세요</b></div><p class="lhint">갑국은 옷 30벌, 을국은 쌀 25가마를 생산했어요(완전 특화). 갑국이 옷을 주고 쌀을 받아요. <b>교역 조건</b>과 <b>교환량</b>을 움직여 두 나라가 모두 자급자족(옷 10·쌀 10)보다 나아지는 구간을 찾아보세요.</p>'+
  '<div class="trbox"><label class="lsl">교역 조건: 옷 1벌 = 쌀 <b class="rv"></b>가마<input class="ir" type="range" min="0.25" max="2" step="0.05" value="1"></label>'+
  '<svg viewBox="0 0 340 46" class="trscale"></svg>'+
  '<label class="lsl">갑국이 주는 옷 <b class="xv"></b>벌<input class="ix" type="range" min="0" max="30" step="1" value="12"></label>'+
  '<div class="trc"><div class="trn"><h4>갑국</h4><div class="tb t1"></div></div><div class="trn"><h4>을국</h4><div class="tb t2"></div></div></div><p class="lmsg"></p></div>';
  var ir=root.querySelector('.ir'),ix=root.querySelector('.ix'),sc=root.querySelector('.trscale');
  // scale
  function SX(r){return 20+(r-0.25)/1.75*300}
  el('rect',{x:SX(0.5),y:14,width:SX(1.5)-SX(0.5),height:14,rx:7,fill:'rgba(62,155,91,.25)'},sc);
  el('line',{x1:20,y1:21,x2:320,y2:21,stroke:C.sub,'stroke-width':1},sc);
  txt(sc,SX(0.5),42,'1/2 (갑국 기회비용)',{'font-size':9,'text-anchor':'middle',fill:C.sub});txt(sc,SX(1.5),42,'3/2 (을국 기회비용)',{'font-size':9,'text-anchor':'middle',fill:C.sub});
  txt(sc,SX(1),11,'둘 다 이익인 구간',{'font-size':9,'text-anchor':'middle',fill:C.grn,'font-weight':700});
  var mk=el('circle',{cy:21,r:7,fill:C.lime,stroke:C.ink,'stroke-width':1.5},sc);
  function bars(c,r){var mx=30;return ['옷','쌀'].map(function(g,i){var v=c[i],ok=v>=10;return '<div class="gb"><span>'+g+'</span><i style="width:'+Math.max(0,v)/mx*100+'%;background:'+(ok?(v>10?C.grn:'#9DB6D6'):C.org)+'"></i><b>'+r1(v)+'</b><em class="base" style="left:calc(48px + '+(10/mx*100)+'% * .62)"></em></div>'}).join('')}
  function draw(){var r=+ir.value,x=+ix.value,y=r*x;root.querySelector('.rv').textContent=r1(r*100)/100;root.querySelector('.xv').textContent=x;
    mk.setAttribute('cx',SX(r));
    var A=[30-x,y],B=[x,25-y];
    root.querySelector('.t1').innerHTML=bars(A);root.querySelector('.t2').innerHTML=bars(B);
    var okA=A[0]>=10&&A[1]>=10,okB=B[0]>=10&&B[1]>=10,m;
    if(B[1]<0)m='을국은 쌀을 25가마만 가지고 있어요. 그만큼 줄 수 없어요!';
    else if(okA&&okB)m='<b class="ok">윈윈!</b> 갑국 +옷 '+r1(A[0]-10)+' · +쌀 '+r1(A[1]-10)+' / 을국 +옷 '+r1(B[0]-10)+' · +쌀 '+r1(B[1]-10);
    else if(r<=0.5)m='쌀을 너무 적게 줘요. 갑국은 직접 쌀을 만드는 편(옷 1벌 → 쌀 1/2)이 나아서 <b>거래를 거절</b>해요.';
    else if(r>=1.5)m='쌀을 너무 많이 줘요. 을국은 직접 옷을 만드는 편(옷 1벌 = 쌀 3/2)이 나아서 <b>거래를 거절</b>해요.';
    else m='교역 조건은 괜찮지만, 교환량 때문에 '+(okA?'을국':'갑국')+'이 자급자족보다 덜 소비하는 재화가 생겨요(주황 막대). 교환량을 조절해 보세요.';
    root.querySelector('.lmsg').innerHTML=m}
  ir.oninput=draw;ix.oninput=draw;draw();
}

/* tap-the-equilibrium challenge for the sd lab */
function addPredict(root){
  var b=document.createElement('button');b.type='button';b.className='lpred';b.textContent='🎯 균형점 찍기 도전';
  root.querySelector('.lside').appendChild(b);
  var svg=root.querySelector('svg');
  b.onclick=function(){
    var host=document.createElement('div');host.className='lchal';
    var a=7+Math.random()*6,bb=-3+Math.random()*5; // D p=a-q, S p=bb+q (book coords)
    var L=46,R=322,T=18,B=218,X=function(x){return L+x/10*(R-L)},Y=function(y){return B-y/10*(B-T)};
    var s='<svg viewBox="0 0 340 250" class="lsvg"><path d="M46 12 V218 H330" fill="none" stroke="#1B2230" stroke-width="1.4"/>';
    var dx1=Math.max(0,a-10),dx2=Math.min(10,a),sx1=Math.max(0,-bb),sx2=Math.min(10,10-bb);
    s+='<line x1="'+X(dx1)+'" y1="'+Y(a-dx1)+'" x2="'+X(dx2)+'" y2="'+Y(a-dx2)+'" stroke="'+C.blue+'" stroke-width="3"/><line x1="'+X(sx1)+'" y1="'+Y(bb+sx1)+'" x2="'+X(sx2)+'" y2="'+Y(bb+sx2)+'" stroke="'+C.org+'" stroke-width="3"/></svg>';
    host.innerHTML='<p><b>새 그래프의 균형점을 손가락(마우스)으로 찍어 보세요!</b></p>'+s+'<p class="lmsg"></p>';
    var old=root.querySelector('.lchal');if(old)old.remove();
    root.appendChild(host);var sv=host.querySelector('svg'),done=false;
    sv.style.cursor='crosshair';
    sv.addEventListener('pointerdown',function(e){if(done)return;done=true;var p=svgPoint(sv,e),q=(a-bb)/2,pp=(a+bb)/2,ex=X(q),ey=Y(pp),d=Math.hypot(p.x-ex,p.y-ey);
      el('circle',{cx:p.x,cy:p.y,r:6,fill:'none',stroke:C.ink,'stroke-width':2},sv);el('circle',{cx:ex,cy:ey,r:6,fill:C.lime,stroke:C.ink,'stroke-width':1.5},sv);
      el('line',{x1:p.x,y1:p.y,x2:ex,y2:ey,stroke:C.sub,'stroke-dasharray':'3 3'},sv);
      host.querySelector('.lmsg').innerHTML=(d<10?'<b class="ok">정확해요! 🎯</b>':d<25?'<b>아깝다!</b>':'<b>다시 도전!</b>')+' 균형점은 두 곡선이 만나는 곳 — 수요량 = 공급량인 지점이에요. <button type="button" class="lagain">한 번 더</button>';
      host.querySelector('.lagain').onclick=b.onclick;
    });
    host.scrollIntoView({block:'nearest',behavior:'smooth'});
  };
}

var MAP={trade:labTrade,sd:function(r){labSD(r,'sd');addPredict(r)},adas:function(r){labSD(r,'adas')},fx:function(r){labSD(r,'fx')},ppf:labPPF,mb:labMB,ctrl:function(r){labCtrl(r,'ctrl')},surplus:function(r){labCtrl(r,'surplus')},tariff:labTariff,labor:labLabor,gdp:labGDP};
document.querySelectorAll('[data-lab]').forEach(function(r){var k=r.dataset.lab;if(MAP[k])MAP[k](r)});
})();
