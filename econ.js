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

  // ---- writable answer fields ----
  function grow(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'}
  var WR=[].slice.call(document.querySelectorAll('textarea.wr'));
  WR.forEach(function(t){
    t.value=S.get(t.dataset.key)||''; if(t.value)grow(t);
    var tm;
    t.addEventListener('input',function(){
      grow(t);
      WR.forEach(function(o){if(o!==t&&o.dataset.key===t.dataset.key){o.value=t.value;grow(o)}});
      clearTimeout(tm);
      tm=setTimeout(function(){
        S.set(t.dataset.key,t.value.trim()?t.value:null);
        WR.forEach(function(o){if(o.dataset.key!==t.dataset.key)return;var w=o.parentNode.querySelector('.wrs');if(w){w.textContent='저장됨 ✓';w.classList.add('on');clearTimeout(w._t);w._t=setTimeout(function(){w.classList.remove('on')},1400)}});
      },350);
    });
  });
  window.addEventListener('load',function(){WR.forEach(function(t){if(t.value)grow(t)})});
  document.querySelectorAll('input.wrname').forEach(function(n){
    n.value=S.get(n.dataset.key)||'';
    n.addEventListener('input',function(){S.set(n.dataset.key,n.value.trim()?n.value:null)});
  });
  function collect(){
    var seen={},out=[],name=S.get('wr-name')||'';
    var title=(document.querySelector('.uhero h2')||document.querySelector('title')).textContent.replace(/\s+/g,' ').trim();
    out.push('[우상향] '+title+' · 나의 답');
    if(name)out.push('이름: '+name);
    out.push('');
    var n=0;
    WR.forEach(function(t){
      if(seen[t.dataset.key])return; seen[t.dataset.key]=1;
      var v=(S.get(t.dataset.key)||'').trim(); if(!v)return; n++;
      out.push('Q. '+t.dataset.q); out.push('A. '+v.replace(/\n/g,'\n   ')); out.push('');
    });
    return {text:out.join('\n'),n:n,title:title,name:name};
  }
  function toast(b,msg){var o=b.textContent;b.textContent=msg;setTimeout(function(){b.textContent=o},1600)}
  document.querySelectorAll('[data-wr]').forEach(function(b){
    b.addEventListener('click',function(){
      var c=collect(); if(!c.n){toast(b,'아직 적은 답이 없어요');return}
      if(b.dataset.wr==='copy'){
        var done=function(){toast(b,'복사했어요 ✓')};
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c.text).then(done,function(){fallback(c.text);done()});
        else{fallback(c.text);done()}
      }else{
        var a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob(['﻿'+c.text],{type:'text/plain;charset=utf-8'}));
        a.download=('우상향_'+c.title+(c.name?'_'+c.name:'')).replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'_')+'.txt';
        document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
        toast(b,'저장했어요 ✓');
      }
    });
  });
  function fallback(txt){var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
  refresh();
})();
