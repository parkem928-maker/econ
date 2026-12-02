(function(){
  var LESSONS={"I": ["L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08", "L09"], "II": ["L10", "L11", "L12", "L13", "L14", "L15", "L16", "L17", "L18"], "III": ["L19", "L20", "L21", "L22", "L23", "L24", "L25", "L26", "L27"], "IV": ["L28", "L29", "L30", "L31", "L32", "L33", "L34"]};
  // 생각 담벼락 링크: 선생님이 원하는 패들렛 등 주소를 넣어 주세요.
  var WALL={I:'',II:'',III:'',IV:''};
  var S={get:function(k){try{return localStorage.getItem('econ:'+k)}catch(e){return null}},
         set:function(k,v){try{v===null?localStorage.removeItem('econ:'+k):localStorage.setItem('econ:'+k,v)}catch(e){}}};
  function refresh(){
    document.querySelectorAll('.done-dot').forEach(function(d){d.classList.toggle('on',S.get('done-'+d.dataset.id)==='1')});
    Object.keys(LESSONS).forEach(function(u){
      var ids=LESSONS[u],n=ids.filter(function(id){return S.get('done-'+id)==='1'}).length,p=Math.round(n/ids.length*100);
      document.querySelectorAll('.bar i[data-unit="'+u+'"]').forEach(function(b){b.style.width=p+'%'});
      document.querySelectorAll('.pt[data-unit="'+u+'"]').forEach(function(t){t.textContent='학습 완료 '+n+' / '+ids.length});
    });
  }
  document.querySelectorAll('input.kw,input.done').forEach(function(c){
    c.checked=S.get(c.dataset.key)==='1';
    c.addEventListener('change',function(){S.set(c.dataset.key,c.checked?'1':null);refresh()});
  });
  document.querySelectorAll('.qz').forEach(function(q){
    q.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        var ok=b.dataset.v===q.dataset.a;
        q.querySelectorAll('button').forEach(function(x){x.classList.remove('pick','ok','no')});
        b.classList.add('pick',ok?'ok':'no');
        var e=q.querySelector('.qe');e.hidden=false;
        e.querySelector('b').textContent=(ok?'정답! ':'다시 생각해 봐요. ')+'정답은 '+(q.dataset.a==='O'?'○':'×');
      });
    });
  });
  document.querySelectorAll('[data-wall]').forEach(function(a){
    var url=WALL[a.dataset.wall];
    if(url){a.href=url;a.target='_blank';a.rel='noopener';a.nextElementSibling&&a.nextElementSibling.remove();}
    else a.addEventListener('click',function(e){e.preventDefault()});
  });
  refresh();
})();
