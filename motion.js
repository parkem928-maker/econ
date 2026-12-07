/* 우상향 · motion: letter entrance, layered scroll descent, reveal-on-scroll, "where am I" card */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready(){document.body.classList.add('ready')}
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){requestAnimationFrame(ready)});setTimeout(ready,1500)}else setTimeout(ready,200);
  // scroll-linked scenes
  var scenes=[].slice.call(document.querySelectorAll('[data-scene]')),tick=false;
  function upd(){tick=false;var vh=innerHeight;
    document.body.classList.toggle('scrolled',scrollY>40);
    if(reduce)return;
    scenes.forEach(function(s){var r=s.getBoundingClientRect(),p;
      if(s.classList.contains('small')){p=(vh-r.top)/(vh+r.height);p=(p-.5)*1.1}   // -.55..+.55 around center
      else{var span=r.height-vh;p=span>0?-r.top/span:0}
      p=Math.max(s.classList.contains('small')?-.4:0,Math.min(1,p));
      s.style.setProperty('--p',p.toFixed(4));});
  }
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',upd);upd();
  // reveal
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});rv.forEach(function(e){io.observe(e)})}
  else rv.forEach(function(e){e.classList.add('in')});
  // "지금 나의 위치" — first lesson not yet completed
  var here=document.querySelector('.here');
  if(here){
    var items=[].slice.call(document.querySelectorAll('.dcol li')),done=0,next=null;
    items.forEach(function(li){var d=li.querySelector('.done-dot');var k=d&&d.dataset.id;var on=false;try{on=localStorage.getItem('econ:done-'+k)==='1'}catch(e){}
      if(on)done++;else if(!next)next=li});
    if(next){var a=next.querySelector('a'),col=next.closest('.dcol'),u=col.querySelector('.dh span').textContent;
      here.querySelector('.here-t').textContent=u+' · '+a.textContent.replace('🖐','').trim().replace(/^(\d\d)/,'$1 ');here.href=a.getAttribute('href')}
    else{here.querySelector('.here-t').textContent='모든 소단원 완료! 정상에 올랐어요 🚩';}
    here.querySelector('.here-p').textContent='학습 완료 '+done+' / '+items.length;
  }
})();
