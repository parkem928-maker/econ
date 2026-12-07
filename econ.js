(function(){
  var LESSONS={"I": ["L01", "L02", "L03", "L04", "L05", "L06", "L07", "L08", "L09"], "II": ["L10", "L11", "L12", "L13", "L14", "L15", "L16", "L17", "L18", "L19"], "III": ["L20", "L21", "L22", "L23", "L24", "L25", "L26", "L27", "L28"], "IV": ["L29", "L30", "L31", "L32", "L33", "L34", "L35"]};
  var S={get:function(k){try{return localStorage.getItem('econ:'+k)}catch(e){return null}},
         set:function(k,v){try{v===null?localStorage.removeItem('econ:'+k):localStorage.setItem('econ:'+k,v)}catch(e){}}};
  function refresh(){
    document.querySelectorAll('.done-dot').forEach(function(d){d.classList.toggle('on',S.get('done-'+d.dataset.id)==='1')});
    Object.keys(LESSONS).forEach(function(u){
      var ids=LESSONS[u],n=ids.filter(function(id){return S.get('done-'+id)==='1'}).length,p=Math.round(n/ids.length*100);
      document.querySelectorAll('.bar i[data-unit="'+u+'"]').forEach(function(b){b.style.width=p+'%'});
      document.querySelectorAll('.pt[data-unit="'+u+'"]').forEach(function(t){t.textContent='학습 완료 '+n+' / '+ids.length});
      document.querySelectorAll('.stairs[data-unit="'+u+'"]').forEach(function(st){
        if(!st.children.length){ids.forEach(function(id,i){var b=document.createElement('i');b.style.height=(5+i*(30/ids.length)).toFixed(1)+'px';b.title=id;st.appendChild(b)})}
        [].forEach.call(st.children,function(b,i){var on=S.get('done-'+ids[i])==='1';b.className=on?'on':'';});
        var nx=ids.findIndex(function(id){return S.get('done-'+id)!=='1'});if(nx>=0)st.children[nx].className='next';
      });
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
  refresh();
})();
