let rosterSheets=[],rosterPending=[],rosterWorker=null,rosterTimer=null;
const numberHeader=v=>/^(번호|출석번호|출석부번호|학생번호|번|no\.?|number)$/i.test(String(v).replace(/\s/g,''));
const nameHeader=v=>/^(이름|성명|학생명|학생이름|name)$/i.test(String(v).replace(/\s/g,''));
function parseRosterRows(rows){
 let start=0,ni=0,hi=1,hasHeader=false;
 for(let i=0;i<Math.min(rows.length,30);i++){const n=rows[i].findIndex(numberHeader),h=rows[i].findIndex(nameHeader);if(n>=0&&h>=0){start=i+1;ni=n;hi=h;hasHeader=true;break}}
 const found=[];let skipped=0;
 for(const row of rows.slice(start)){if(!row.some(v=>String(v??'').trim()))continue;if(numberHeader(row[ni])&&nameHeader(row[hi]))continue;
  const raw=String(row[ni]??'').trim(),name=String(row[hi]??'').trim();
  if(!hasHeader&&!/^\d+\s*번?$/.test(raw)){skipped++;continue}
  found.push({number:raw.replace(/\s*번$/,''),name});
 }
 return {rows:found,skipped};
}
function parseRosterText(text){
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),rows=[];
 for(let i=0;i<lines.length;i++){
  if(/^\d+\s*번?$/.test(lines[i])&&i+1<lines.length){rows.push([lines[i],lines[++i]]);continue}
  const match=lines[i].match(/^(\d+\s*번?)[\s,;]+(.+)$/);if(match)rows.push([match[1],match[2]]);
 }
 return parseRosterRows(rows);
}
function readHwpx(xmls){
 const sheets=[];let tableNo=0;
 for(const xml of xmls){const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.querySelector('parsererror'))throw Error('손상된 HWPX 파일입니다.');
  const elements=(root,name)=>Array.from(root.getElementsByTagNameNS('*',name));
  for(const tbl of elements(doc,'tbl')){const rows=[];for(const tr of Array.from(tbl.children).filter(e=>e.localName==='tr')){const row=[];for(const tc of Array.from(tr.children).filter(e=>e.localName==='tc'))row.push(elements(tc,'t').map(t=>t.textContent).join(''));rows.push(row)}if(rows.length)sheets.push({name:'표 '+(++tableNo),rows})}
  if(!elements(doc,'tbl').length)sheets.push({name:'본문 '+(sheets.length+1),text:elements(doc,'p').map(p=>elements(p,'t').map(t=>t.textContent).join('')).join('\n')});
 }
 return sheets;
}
function rosterError(){
 if(!rosterPending.length)return '번호와 이름을 찾지 못했습니다. 번호 / 이름 두 열의 표를 사용해 주세요.';
 if(rosterPending.length>144)return '한 번에 최대 144명까지 불러올 수 있습니다.';
 const seen=new Set();for(const [i,row] of rosterPending.entries()){const n=Number(row.number);if(!/^\d+$/.test(String(row.number).trim())||!Number.isInteger(n)||n<1||n>999)return `${i+1}행의 번호를 1~999 사이 정수로 수정해 주세요.`;if(!row.name.trim()||row.name.trim().length>30)return `${i+1}행의 이름을 1~30자로 입력해 주세요.`;if(seen.has(n))return `${n}번이 중복됩니다. 번호를 수정하거나 중복 행을 삭제해 주세요.`;seen.add(n)}return '';
}
function refreshRosterStatus(){const error=rosterError();$('rosterApply').disabled=!!error;$('rosterMessage').textContent=error||`${rosterPending.length}명 확인 완료. 아래 내용을 확인하고 ‘이름 적용’을 눌러 주세요.`}
function renderRosterPreview(){
 $('rosterPreview').innerHTML=rosterPending.slice(0,145).map((r,i)=>`<tr><td><input type="number" min="1" max="999" value="${esc(r.number)}" data-roster-number="${i}" aria-label="명단 ${i+1}행 번호"></td><td><input maxlength="30" value="${esc(r.name)}" data-roster-name="${i}" aria-label="명단 ${i+1}행 이름"></td><td><button type="button" data-roster-remove="${i}" aria-label="명단 ${i+1}행 삭제">삭제</button></td></tr>`).join('');
 $('rosterReview').hidden=false;refreshRosterStatus();
}
function selectRosterSheet(){const sheet=rosterSheets[Number($('rosterSheet').value)];if(!sheet)return;const parsed=sheet.rows?parseRosterRows(sheet.rows):parseRosterText(sheet.text);rosterPending=parsed.rows;$('rosterSkipped').textContent=parsed.skipped?`표 머리글이 없어 ${parsed.skipped}행을 건너뛰었습니다. 번호·이름 열과 인원을 확인해 주세요.`:'';renderRosterPreview()}
function stopRosterRead(){if(rosterWorker)rosterWorker.terminate();rosterWorker=null;clearTimeout(rosterTimer);$('rosterFile').disabled=false}
function resetRosterImport(){stopRosterRead();rosterSheets=[];rosterPending=[];$('rosterFile').value='';$('rosterReview').hidden=true;$('rosterMessage').textContent='';$('rosterPreview').innerHTML='';$('rosterSheetLabel').hidden=true;$('rosterSkipped').textContent=''}
function renderNameEditor(){
 const numbers=[...new Set([...draft.all,...draft.cleanAll])].sort((a,b)=>a-b);
 $('studentNames').innerHTML=numbers.map(n=>`<label><span>${n}번</span><input data-student-name="${n}" value="${esc(draft.names?.[n]||'')}" maxlength="30" placeholder="이름" aria-label="${n}번 학생 이름"></label>`).join('');
 $('nameCount').textContent=`이름 등록 ${Object.values(draft.names||{}).filter(Boolean).length}명`;
}
const nameOriginalSettings=$('settings').onclick;
$('settings').onclick=()=>{resetRosterImport();nameOriginalSettings();draft.names??={};renderNameEditor()};
const nameOriginalChips=chips;
chips=function(){nameOriginalChips();if(draft)renderNameEditor()};
$('rosterFile').onchange=async()=>{
 const file=$('rosterFile').files[0];if(!file)return;stopRosterRead();$('rosterReview').hidden=true;rosterPending=[];$('rosterSheetLabel').hidden=true;$('rosterSkipped').textContent='';
 const extension=file.name.split('.').pop().toLowerCase();if(!['xlsx','xls','csv','hwp','hwpx'].includes(extension)){$('rosterMessage').textContent='엑셀(.xlsx, .xls, .csv) 또는 한글(.hwp, .hwpx) 파일을 선택해 주세요.';return}
 if(file.size>10*1024*1024){$('rosterMessage').textContent='10MB 이하의 명단 파일을 선택해 주세요.';return}
 $('rosterMessage').textContent='명단을 읽는 중입니다…';$('rosterFile').disabled=true;
 try{const buffer=await file.arrayBuffer();if(!$('dialog').open){stopRosterRead();return}rosterWorker=new Worker('roster-worker.js');
  rosterTimer=setTimeout(()=>{stopRosterRead();$('rosterMessage').textContent='읽는 시간이 너무 깁니다. 번호와 이름 표만 새 파일로 저장해 주세요.'},15000);
  rosterWorker.onerror=()=>{stopRosterRead();$('rosterMessage').textContent='파일을 읽지 못했습니다. 새로고침 후 다시 시도해 주세요.'};
  rosterWorker.onmessage=e=>{stopRosterRead();try{if(e.data.error)throw Error(e.data.error);rosterSheets=e.data.xml?readHwpx(e.data.xml):e.data.sheets;if(!rosterSheets?.length)throw Error('명단 표가 없습니다.');$('rosterSheet').innerHTML=rosterSheets.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join('');$('rosterSheetLabel').hidden=rosterSheets.length<2;selectRosterSheet()}catch(error){$('rosterMessage').textContent=error.message}};
  rosterWorker.postMessage({buffer,extension},[buffer]);
 }catch(error){stopRosterRead();$('rosterMessage').textContent='파일을 읽지 못했습니다. 다른 파일로 다시 시도해 주세요.'}
};
$('rosterSheet').onchange=selectRosterSheet;
$('rosterPreview').oninput=e=>{const i=e.target.dataset.rosterNumber??e.target.dataset.rosterName;if(i===undefined)return;rosterPending[Number(i)][e.target.hasAttribute('data-roster-number')?'number':'name']=e.target.value;refreshRosterStatus()};
$('rosterPreview').onclick=e=>{const b=e.target.closest('[data-roster-remove]');if(!b)return;rosterPending.splice(Number(b.dataset.rosterRemove),1);renderRosterPreview()};
$('rosterApply').onclick=()=>{
 const error=rosterError();if(error){$('rosterMessage').textContent=error;return}
 const ids=rosterPending.map(r=>Number(r.number));
 if($('rosterAddNumbers').checked&&['all','cleanAll'].some(k=>new Set([...draft[k],...ids]).size>144)){$('rosterMessage').textContent='기존 명단과 합치면 144명을 넘습니다. 번호 추가를 끄거나 기존 명단을 정리해 주세요.';return}
 draft.names??={};for(const r of rosterPending)draft.names[Number(r.number)]=r.name.trim();
 if($('rosterAddNumbers').checked){for(const [all,active] of [['all','students'],['cleanAll','clean']]){const fresh=ids.filter(n=>!draft[all].includes(n));draft[all]=[...new Set([...draft[all],...fresh])].sort((a,b)=>a-b);draft[active]=[...new Set([...draft[active],...fresh])].sort((a,b)=>a-b)}}
 chips();$('rosterReview').hidden=true;$('rosterMessage').textContent=`${ids.length}명의 이름을 적용했습니다. 아래 ‘설정 저장’을 눌러 완료하세요.`;
};
$('studentNames').oninput=e=>{const n=e.target.dataset.studentName;if(!n)return;draft.names??={};const value=e.target.value.trim();if(value)draft.names[n]=value;else delete draft.names[n];originalChips();if(zoneModel)renderZoneRows();$('nameCount').textContent=`이름 등록 ${Object.values(draft.names).filter(Boolean).length}명`};
$('rosterTemplate').onclick=()=>download(new Blob(['\ufeff번호,이름\r\n1,김하늘\r\n2,이바다\r\n'],{type:'text/csv;charset=utf-8'}),'학생명단-예시.csv');
$('dialog').addEventListener('close',stopRosterRead);
