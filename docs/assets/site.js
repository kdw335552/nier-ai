document.querySelectorAll('pre').forEach(function(pre){
  var b=document.createElement('button');b.className='copy';b.type='button';b.textContent='복사';
  b.onclick=function(){var t=pre.querySelector('code')?pre.querySelector('code').innerText:pre.innerText;
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent='복사됨';setTimeout(function(){b.textContent='복사'},1200)},
    function(){b.textContent='직접 선택해 복사'})};
  pre.appendChild(b)});
(function(){
  var tools=document.querySelector('.ws-tools'); if(!tools) return;
  var art=document.querySelector('article'); var page=location.pathname.split('/').pop()||'ws';
  var KEY='nier-ws:'+page, state=tools.querySelector('.ws-state');
  var fields=[].slice.call(art.querySelectorAll('[data-k]'));
  function grow(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'}
  function read(){var d={};fields.forEach(function(f){d[f.dataset.k]=f.type==='checkbox'?f.checked:f.value});return d}
  function write(d){fields.forEach(function(f){if(!(f.dataset.k in d))return;if(f.type==='checkbox')f.checked=!!d[f.dataset.k];else f.value=d[f.dataset.k];if(f.tagName==='TEXTAREA')grow(f)})}
  function save(){try{localStorage.setItem(KEY,JSON.stringify({saved:new Date().toISOString(),data:read()}));state.textContent='자동 저장됨 '+new Date().toLocaleTimeString()+' (이 브라우저에만 — 다른 PC로 옮기려면 「백업 저장」)'}catch(e){state.textContent='이 브라우저는 자동 저장을 막고 있습니다 — 「백업 저장」으로 파일을 받아 두세요'}}
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.data){write(s.data);state.textContent='이전에 입력한 내용을 불러왔습니다 ('+new Date(s.saved).toLocaleString()+')'}}catch(e){}
  var timer; art.addEventListener('input',function(e){if(e.target.tagName==='TEXTAREA')grow(e.target);clearTimeout(timer);timer=setTimeout(save,400)});
  art.addEventListener('change',save);
  fields.forEach(function(f){if(f.tagName==='TEXTAREA')grow(f)});
  function val(node){ // 입력 칸을 글자로 바꾼 복사본
    var c=node.cloneNode(true);
    c.querySelectorAll('input[type=checkbox]').forEach(function(i){var o=fields.filter(function(f){return f.dataset.k===i.dataset.k})[0];i.replaceWith(document.createTextNode(o&&o.checked?'☑':'☐'))});
    c.querySelectorAll('input.wi,textarea').forEach(function(i){var o=fields.filter(function(f){return f.dataset.k===i.dataset.k})[0];var v=o?o.value.trim():'';i.replaceWith(document.createTextNode(v||(i.tagName==='TEXTAREA'?' ':'____')))});
    c.querySelectorAll('.copy,.ws-tools,.toc').forEach(function(x){x.remove()});
    return c}
  function cell(td){return (td.innerText||td.textContent).trim().replace(/\|/g,'\\|').replace(/\n+/g,'<br>')}
  function toMd(root){var out=[];
    [].forEach.call(root.children,function(el){var t=el.tagName;
      if(/^H[1-6]$/.test(t)) out.push('#'.repeat(+t[1])+' '+el.textContent.trim());
      else if(t==='P') out.push(el.innerText.trim());
      else if(t==='BLOCKQUOTE') out.push(el.innerText.trim().split('\n').map(function(l){return '> '+l}).join('\n'));
      else if(t==='UL'||t==='OL') out.push([].map.call(el.children,function(li,i){return (t==='OL'?(i+1)+'. ':'- ')+li.innerText.trim()}).join('\n'));
      else if(t==='HR') out.push('---');
      else if(t==='PRE') out.push('```\n'+el.innerText.trim()+'\n```');
      else if(el.querySelector&&el.querySelector('table')){var rows=[].slice.call(el.querySelectorAll('tr'));var md=rows.map(function(r){return '| '+[].map.call(r.children,cell).join(' | ')+' |'});
        if(md.length){var n=rows[0].children.length;md.splice(1,0,'|'+Array(n+1).join('---|'))}out.push(md.join('\n'))}
      else if(el.innerText&&el.innerText.trim()) out.push(el.innerText.trim());
    });return out.join('\n\n')+'\n'}
  function fname(ext){var d=read();var who=[d.k1,d.k2].filter(Boolean).join('_').replace(/[\\/:*?"<>|\s]+/g,'');
    var title=(document.querySelector('h1')||{}).textContent||'워크시트';title=title.split('—')[0].trim().replace(/\s+/g,'_');
    return title+(who?'_'+who:'')+'_'+new Date().toISOString().slice(0,10)+ext}
  function dl(text,type,name){var b=new Blob([text],{type:type});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
  tools.addEventListener('click',function(e){var act=e.target.dataset&&e.target.dataset.act;if(!act)return;
    if(act==='print'){fields.forEach(function(f){if(f.tagName==='TEXTAREA')grow(f)});window.print()}
    if(act==='md'){dl('﻿'+toMd(val(art)),'text/markdown;charset=utf-8',fname('.md'))}
    if(act==='doc'){var h='<html><head><meta charset="utf-8"><style>body{font-family:"Malgun Gothic",sans-serif}table{border-collapse:collapse}td,th{border:1px solid #888;padding:4px 8px}</style></head><body>'+val(art).innerHTML+'</body></html>';dl('﻿'+h,'application/msword',fname('.doc'))}
    if(act==='json'){dl(JSON.stringify({page:page,saved:new Date().toISOString(),data:read()},null,1),'application/json',fname('.json'))}
    if(act==='clear'&&confirm('이 워크시트에 적은 내용을 모두 지울까요? (되돌릴 수 없습니다 — 필요하면 먼저 「백업 저장」)')){fields.forEach(function(f){if(f.type==='checkbox')f.checked=false;else{f.value='';if(f.tagName==='TEXTAREA')grow(f)}});save()}
  });
  tools.querySelector('input[type=file]').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){try{var o=JSON.parse(r.result);if(o.page&&o.page!==page&&!confirm('다른 워크시트('+o.page+')의 백업입니다. 그래도 불러올까요?'))return;write(o.data||{});save();state.textContent='백업을 불러왔습니다 ('+f.name+')'}catch(err){alert('백업 파일을 읽지 못했습니다: '+err.message)}};r.readAsText(f);e.target.value=''});
})();
document.querySelectorAll('.side a').forEach(function(a){a.addEventListener('click',function(){document.body.classList.remove('nav-open')})});
