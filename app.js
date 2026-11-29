const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nums=n=>Array.from({length:n},(_,i)=>i+1), initial={name:'우리 반',cols:6,rows:5,frontRows:1,off:[],students:nums(30),all:nums(30),front:[],clean:nums(30),cleanAll:nums(30),fixed:'',zones:'교실: 10\n복도: 10\n특별실: 10',equal:true,names:{},history:{}};
let s=structuredClone(initial),tab='seat',draft,teacher=false;
try{const v=JSON.parse(localStorage.getItem('classroom-v1'));if(v&&v.history)s=validateState({...s,...v})}catch{}
let month=new Date().toLocaleDateString('sv-SE').slice(0,7);$('month').value=month;
function save(){try{localStorage.setItem('classroom-v1',JSON.stringify(s))}catch{$('status').textContent='저장 공간이 부족합니다. 백업 파일을 저장하세요.'}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const b=new Uint32Array(1);crypto.getRandomValues(b);const j=Math.floor(b[0]/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function parse(text,fixed){return text.split('\n').filter(x=>x.trim()).map(line=>{const k=line.lastIndexOf(':');if(k<1)throw Error('구역 이름 뒤에 : 를 넣어 주세요.');const name=line.slice(0,k).trim(),value=line.slice(k+1).trim();if(fixed){const a=value.split(/[,\s]+/).filter(Boolean).map(Number);if(!a.length||a.some(n=>!Number.isInteger(n)||n<1))throw Error('고정구역의 학생 번호를 확인해 주세요.');return {name,members:a,fixed:true}}const count=Number(value);if(!s.equal&&(!Number.isInteger(count)||count<0))throw Error('구역 인원은 0 이상의 정수여야 합니다.');return {name,count}})}
function studentLabel(n,state=s){return n+'번'+(state.names?.[n]?' '+state.names[n]:'')}
function studentSeat(n){return s.names?.[n]?'<span class="student-number">'+n+'번</span><strong class="student-name">'+esc(s.names[n])+'</strong>':n+'번'}
function chipLabel(n){return n+(draft.names?.[n]?'<span class="chip-name">'+esc(draft.names[n])+'</span>':'')}
function record(){return s.history[month]?.[tab]}
function render(){document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));$('title').textContent=tab==='seat'?'자리뽑기':'청소구역';const r=record();$('classTitle').textContent=(r?.name||s.name)+' · '+month;$('summary').textContent=r?'저장된 월별 배치':'아직 뽑지 않은 달입니다';$('view').hidden=tab!=='seat';if(tab==='seat'){const c=r||s,arr=r?.items||Array(c.cols*c.rows).fill(null);let indices=nums(arr.length).map(n=>n-1);if(teacher)indices.reverse();const grid='<div class="grid" style="--cols:'+c.cols+';--rows:'+c.rows+';grid-template-columns:repeat('+c.cols+',1fr)">'+indices.map(i=>'<div class="seat '+(c.off.includes(i)?'off':arr[i]?(c.front.includes(arr[i])?'front':''):'empty')+'">'+(c.off.includes(i)?'×':arr[i]?studentSeat(arr[i]):'빈자리')+'</div>').join('')+'</div>';const board='<div class="chalk">칠 판</div>';$('result').innerHTML=teacher?grid+board:board+grid}else{$('result').innerHTML=r?'<div class="zones">'+r.items.map(z=>'<article class="zone '+(z.fixed?'fixed':'')+'"><small>'+(z.fixed?'고정 담당':'이번 달 담당')+'</small><h3>'+esc(z.name)+'</h3><div class="members">'+z.members.map(n=>'<span class="member-name">'+esc(studentLabel(n))+'</span>').join(' · ')+'</div></article>').join('')+'</div>':'<div class="chalk">이번 달 청소구역은?</div><p style="text-align:center;padding:60px 0">설정에서 구역을 정하고 뽑기를 시작하세요.</p>'}}
function draw(){try{let r={name:s.name};if(tab==='seat'){const available=nums(s.cols*s.rows).map(n=>n-1).filter(i=>!s.off.includes(i));if(s.students.length>available.length)throw Error('학생 수보다 자리가 부족합니다. 설정에서 자리를 늘려 주세요.');if(!s.students.length)throw Error('학생을 한 명 이상 추가해 주세요.');const front=shuffle(available.filter(i=>i<s.cols*s.frontRows));if(s.front.length>front.length)throw Error('앞자리 학생 수보다 앞쪽 좌석이 부족합니다.');const items=Array(s.cols*s.rows).fill(null);shuffle(s.front).forEach((n,i)=>items[front[i]]=n);const rest=shuffle(available.filter(i=>items[i]===null));shuffle(s.students.filter(n=>!s.front.includes(n))).forEach((n,i)=>items[rest[i]]=n);r={...r,items,cols:s.cols,rows:s.rows,off:[...s.off],front:[...s.front]}}else{const fixed=parse(s.fixed,true),assigned=fixed.flatMap(z=>z.members);if(new Set(assigned).size!==assigned.length)throw Error('고정구역에 중복된 학생이 있습니다.');if(assigned.some(n=>!s.clean.includes(n)))throw Error('고정 담당자 중 청소 명단에 없는 번호가 있습니다.');let rest=shuffle(s.clean.filter(n=>!assigned.includes(n))),zones=parse(s.zones,false);if(rest.length&&!zones.length)throw Error('가변구역을 입력해 주세요.');if(s.equal)zones.forEach((z,i)=>z.count=Math.floor(rest.length/zones.length)+(i<rest.length%zones.length?1:0));if(zones.reduce((a,z)=>a+z.count,0)!==rest.length)throw Error('가변구역 인원 합계와 남은 학생 수가 다릅니다. 균등 배분을 이용해 보세요.');r.items=[...fixed,...zones.map(z=>({name:z.name,members:rest.splice(0,z.count),fixed:false}))]}s.history[month]??={};s.history[month][tab]=r;save();render();$('status').textContent='새 배치를 뽑고 저장했습니다.'}catch(e){$('status').textContent=e.message;if(document.body.classList.contains('presentation')){exit();$('status').focus()}}}
function chips(){const key=tab==='seat'?'students':'clean',all=tab==='seat'?'all':'cleanAll';$('numbers').innerHTML=draft[all].map(n=>'<button type="button" class="chip '+(draft[key].includes(n)?'selected':'excluded')+'" data-number="'+n+'">'+chipLabel(n)+'</button>').join('');$('frontNumbers').innerHTML=draft.students.map(n=>'<button type="button" class="chip '+(draft.front.includes(n)?'front':'')+'" data-front="'+n+'">'+chipLabel(n)+'</button>').join('')}
function editor(){draft.cols=+$('cols').value;draft.rows=+$('rows').value;if(draft.cols<1||draft.cols>12||draft.rows<1||draft.rows>12)return;$('editor').innerHTML='<div class="grid" style="--cols:'+draft.cols+';grid-template-columns:repeat('+draft.cols+',1fr)">'+nums(draft.cols*draft.rows).map((n,i)=>'<button type="button" class="seat '+(draft.off.includes(i)?'off':'')+'" data-seat="'+i+'">'+(draft.off.includes(i)?'×':n)+'</button>').join('')+'</div>'}
$('settings').onclick=()=>{draft=structuredClone(s);for(const id of ['name','cols','rows','frontRows','fixed','zones'])$(id).value=draft[id];$('equal').checked=draft.equal;$('seatSettings').hidden=$('frontSettings').hidden=tab!=='seat';$('cleanSettings').hidden=tab!=='clean';$('error').textContent='';chips();editor();$('dialog').showModal()};$('cancel').onclick=()=>$('dialog').close();$('cols').oninput=$('rows').oninput=editor;
function toggle(a,n){return a.includes(n)?a.filter(x=>x!==n):[...a,n].sort((a,b)=>a-b)}
$('dialog').onclick=e=>{let b=e.target.closest('button')||e.target;if(b.dataset.number){const k=tab==='seat'?'students':'clean',n=+b.dataset.number;draft[k]=toggle(draft[k],n);draft.front=draft.front.filter(n=>draft.students.includes(n));chips()}if(b.dataset.front){draft.front=toggle(draft.front,+b.dataset.front);chips()}if(b.dataset.seat!==undefined){draft.off=toggle(draft.off,+b.dataset.seat);editor()}};
$('generate').onclick=()=>{const n=+$('count').value;if(!Number.isInteger(n)||n<1||n>144)return;draft[tab==='seat'?'students':'clean']=nums(n);draft[tab==='seat'?'all':'cleanAll']=nums(n);draft.front=draft.front.filter(x=>draft.students.includes(x));chips()};$('add').onclick=()=>{let n=+$('newNumber').value;if(!Number.isInteger(n)||n<1||n>999)return;for(const k of tab==='seat'?['students','all']:['clean','cleanAll'])draft[k]=[...new Set([...draft[k],n])].sort((a,b)=>a-b);chips();$('newNumber').value=''};$('copy').onclick=()=>{draft.clean=[...draft.students];draft.cleanAll=[...draft.all];chips()};
$('form').onsubmit=e=>{e.preventDefault();draft.name=$('name').value.trim()||'우리 반';draft.frontRows=+$('frontRows').value;if(draft.frontRows>draft.rows){$('error').textContent='앞자리 범위는 전체 행 수 이하여야 합니다.';return}draft.off=draft.off.filter(i=>i<draft.cols*draft.rows);draft.fixed=$('fixed').value;draft.zones=$('zones').value;draft.equal=$('equal').checked;try{validateState(draft)}catch(err){$('error').textContent=err.message;return}s=draft;save();$('dialog').close();render();$('status').textContent='설정이 저장되었습니다. 새 설정은 다음 뽑기부터 적용됩니다.'};
$('draw').onclick=draw;document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});$('month').onchange=()=>{if($('month').value){month=$('month').value;render()}};$('next').onclick=()=>{let [y,m]=month.split('-').map(Number);m++;if(m===13){m=1;y++}month=y+'-'+String(m).padStart(2,'0');$('month').value=month;render()};$('view').onchange=()=>{teacher=$('view').value==='teacher';render()};$('present').onclick=()=>{document.body.classList.add('presentation');$('exit').hidden=false};function exit(){document.body.classList.remove('presentation');$('exit').hidden=true}$('exit').onclick=exit;document.addEventListener('keydown',e=>{if(e.key==='Escape')exit()});$('pdf').onclick=()=>{if(!record())return $('status').textContent='먼저 배치를 뽑아 주세요.';window.print()};
let exportUrl;
function download(blob,name){
 if(!blob){$('status').textContent='파일을 만들지 못했습니다. 다시 시도해 주세요.';return}
 if(exportUrl)URL.revokeObjectURL(exportUrl);
 exportUrl=URL.createObjectURL(blob);
 $('exportLink').href=exportUrl;$('exportLink').download=name;
 $('exportName').textContent=name;
 const isImage=blob.type.startsWith('image/');
 $('exportImage').hidden=!isImage;
 if(isImage)$('exportImage').src=exportUrl;else $('exportImage').removeAttribute('src');
 $('exportDialog').showModal();
}
$('exportClose').onclick=()=>$('exportDialog').close();
$('backup').onclick=()=>download(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}),'우리반-백업.json');$('restore').onclick=()=>$('file').click();$('file').onchange=async()=>{try{const v=JSON.parse(await $('file').files[0].text());if(!v.history||!Array.isArray(v.students)||!Array.isArray(v.clean)||!Number.isInteger(v.cols)||v.cols<1||v.cols>12||!Number.isInteger(v.rows)||v.rows<1||v.rows>12)throw Error();if(!confirm('백업의 설정과 기록으로 현재 데이터를 교체할까요?'))return;s=validateState({...structuredClone(initial),...v});save();render();$('status').textContent='백업을 불러왔습니다.'}catch{$('status').textContent='올바른 백업 파일을 선택해 주세요.'}$('file').value=''};
$('png').onclick=()=>{
 const r=record();if(!r)return $('status').textContent='먼저 배치를 뽑아 주세요.';
 const c=document.createElement('canvas');c.width=1800;
 const x=c.getContext('2d');
 const wrap=(text,width)=>{const lines=[];let line='';for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&x.measureText(next).width>width){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines};
 let cleanLines=[];if(tab==='clean'){x.font='bold 38px sans-serif';cleanLines=r.items.map(z=>wrap(z.members.map(n=>studentLabel(n)).join(' · '),1620))}
 c.height=tab==='seat'?330+r.rows*170:180+cleanLines.reduce((a,lines)=>a+120+Math.max(1,lines.length)*54,0);
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#111';x.font='bold 48px sans-serif';
 x.fillText(r.name+' · '+month+' '+(tab==='seat'?(teacher?'교사 시점':'학생 시점'):'청소구역'),70,90,1660);
 x.strokeStyle='#111';x.lineWidth=3;x.beginPath();x.moveTo(70,120);x.lineTo(1730,120);x.stroke();
 if(tab==='seat'){
  const w=1660/r.cols;x.textAlign='center';x.font='bold 30px sans-serif';x.fillText('칠 판',900,teacher?c.height-35:178);
  for(let j=0;j<r.items.length;j++){
   const i=teacher?r.items.length-1-j:j,px=70+(j%r.cols)*w,py=220+Math.floor(j/r.cols)*170,off=r.off.includes(i),front=r.front.includes(r.items[i]);
   x.fillStyle=front?'#ffe24a':'#fff';x.fillRect(px,py,w-16,138);x.strokeStyle='#111';x.lineWidth=front?5:3;x.setLineDash(off?[8,7]:[]);x.strokeRect(px,py,w-16,138);x.setLineDash([]);
   x.fillStyle='#111';x.font='bold '+Math.min(58,Math.floor(w*.26))+'px sans-serif';x.fillText(off?'×':r.items[i]?studentLabel(r.items[i]):'빈자리',px+(w-16)/2,py+88,w-24);
   if(front){x.font='bold 19px sans-serif';x.fillText('앞자리',px+(w-16)/2,py+27)}
  }
 }else{let y=155;r.items.forEach((z,i)=>{const height=95+Math.max(1,cleanLines[i].length)*54;x.strokeStyle='#111';x.lineWidth=3;x.strokeRect(70,y,1660,height);x.fillStyle='#111';x.font='bold 38px sans-serif';x.fillText(z.name+(z.fixed?' (고정)':''),95,y+48,1600);cleanLines[i].forEach((line,k)=>x.fillText(line,95,y+105+k*54));y+=height+25})}
 c.toBlob(b=>download(b,month+'-'+(tab==='seat'?(teacher?'교사':'학생')+'-자리배치':'청소구역')+'.png'))
};render();
function validateState(v){
 if(v.names===undefined)v.names={};
 if(!v.names||typeof v.names!=='object'||Array.isArray(v.names)||Object.entries(v.names).some(([n,name])=>!/^\d+$/.test(n)||Number(n)<1||Number(n)>999||typeof name!=='string'||name.length>30))throw Error('학생 이름 정보를 확인해 주세요.');
 const list=a=>Array.isArray(a)&&a.length<=144&&new Set(a).size===a.length&&a.every(n=>Number.isInteger(n)&&n>0&&n<=999);
 if(!v||typeof v.name!=='string'||v.name.length>80||!Number.isInteger(v.cols)||v.cols<1||v.cols>12||!Number.isInteger(v.rows)||v.rows<1||v.rows>12||!Number.isInteger(v.frontRows)||v.frontRows<1||v.frontRows>v.rows)throw Error('좌석 크기와 앞자리 범위를 확인해 주세요.');
 for(const k of ['students','all','clean','cleanAll','front'])if(!list(v[k]))throw Error('학생 번호를 확인해 주세요.');
 if(v.front.some(n=>!v.students.includes(n))||v.students.some(n=>!v.all.includes(n))||v.clean.some(n=>!v.cleanAll.includes(n)))throw Error('학생 명단이 일치하지 않습니다.');
 if(!Array.isArray(v.off)||v.off.some(i=>!Number.isInteger(i)||i<0||i>=v.cols*v.rows))throw Error('제외 좌석을 확인해 주세요.');
 if(typeof v.fixed!=='string'||typeof v.zones!=='string'||typeof v.equal!=='boolean'||!v.history||typeof v.history!=='object'||Array.isArray(v.history))throw Error('백업 형식이 올바르지 않습니다.');
 for(const [m,h] of Object.entries(v.history)){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)||!h||typeof h!=='object')throw Error('월별 기록이 올바르지 않습니다.');for(const [t,r] of Object.entries(h)){if(!['seat','clean'].includes(t)||!r||typeof r.name!=='string'||!Array.isArray(r.items))throw Error('기록 형식 오류');if(t==='seat'){if(!Number.isInteger(r.cols)||r.cols<1||r.cols>12||!Number.isInteger(r.rows)||r.rows<1||r.rows>12||r.items.length!==r.cols*r.rows||!Array.isArray(r.off)||!Array.isArray(r.front)||r.items.some(n=>n!==null&&(!Number.isInteger(n)||n<1||n>999)))throw Error('좌석 기록 오류')}else if(r.items.some(z=>!z||typeof z.name!=='string'||!list(z.members)||typeof z.fixed!=='boolean'))throw Error('청소 기록 오류')}}
 return v;
}


