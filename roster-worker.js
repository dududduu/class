/* Files are parsed locally in an isolated worker; no uploads or network requests. */
importScripts('vendor/xlsx.full.min.js','vendor/fflate.js');
const LIMIT=20*1024*1024;
function hwpText(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let text='';
 for(let i=0;i+1<bytes.length;i+=2){const c=v.getUint16(i,true);if(c>=32)text+=String.fromCharCode(c);else if(c===10||c===13)text+=' ';else if(c>=1&&c<=23){if(c===9)text+='\t';i+=14}}
 return text.trim();
}
function hwpSheets(bytes){
 const file=XLSX.CFB.read(bytes,{type:'array'}),head=XLSX.CFB.find(file,'FileHeader')?.content;
 if(!head||head.length<40||new TextDecoder().decode(head.slice(0,17))!=='HWP Document File')throw Error('한글 5.0 형식의 HWP 파일 또는 HWPX 파일을 선택해 주세요.');
 const flags=new DataView(Uint8Array.from(head).buffer).getUint32(36,true);
 if(flags&(2|4|16|256|1024))throw Error('암호·배포용·보안 문서는 읽을 수 없습니다. 보호되지 않은 명단 사본을 선택해 주세요.');
 const sections=file.FullPaths.map((path,i)=>({path,entry:file.FileIndex[i]})).filter(x=>/\/BodyText\/Section\d+$/.test(x.path)).sort((a,b)=>a.path.localeCompare(b.path,undefined,{numeric:true}));
 const tables=[],paragraphs=[];let total=0;
 for(const {entry} of sections){
  let data=Uint8Array.from(entry.content);
  if(flags&1){let chunks=[],size=0;const inflater=new fflate.Inflate(chunk=>{size+=chunk.length;if(size>LIMIT)throw Error('문서가 너무 큽니다. 명단 표만 별도 파일로 저장해 주세요.');chunks.push(chunk)});inflater.push(data,true);data=new Uint8Array(size);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length}}
  total+=data.length;if(total>LIMIT)throw Error('문서가 너무 큽니다. 명단 표만 별도 파일로 저장해 주세요.');
  const v=new DataView(data.buffer,data.byteOffset,data.length);let at=0,table=null,cell=null;
  while(at+4<=data.length){const h=v.getUint32(at,true);at+=4;const tag=h&1023,level=(h>>>10)&1023;let len=h>>>20;if(len===4095){if(at+4>data.length)throw Error('손상된 한글 파일입니다.');len=v.getUint32(at,true);at+=4}if(at+len>data.length)throw Error('손상된 한글 파일입니다.');const b=data.subarray(at,at+len);at+=len;
   if(table&&level<=table.level){table=null;cell=null}
   if(tag===71&&len>=4&&new DataView(b.buffer,b.byteOffset,b.length).getUint32(0,true)===0x74626c20){table={level,rows:[]};tables.push(table);cell=null}
   else if(table&&tag===72&&len>=30){const offset=len===30?6:8,cv=new DataView(b.buffer,b.byteOffset,b.length),col=cv.getUint16(offset,true),row=cv.getUint16(offset+2,true);if(row>1000||col>100)throw Error('명단 표의 크기가 너무 큽니다.');table.rows[row]??=[];table.rows[row][col]='';cell={row,col}}
   else if(tag===67){const text=hwpText(b);if(text){paragraphs.push(text);if(table&&cell)table.rows[cell.row][cell.col]+=(table.rows[cell.row][cell.col]?' ':'')+text}}
  }
 }
 if(!sections.length)throw Error('한글 문서 본문을 찾을 수 없습니다. HWPX로 저장 후 다시 선택해 주세요.');
 const result=tables.filter(t=>t.rows.length).map((t,i)=>({name:'표 '+(i+1),rows:Array.from(t.rows,r=>r||[])}));
 if(!result.length)result.push({name:'본문',text:paragraphs.join('\n')});return result;
}
self.onmessage=e=>{try{
 const {buffer,extension}=e.data,bytes=new Uint8Array(buffer);let sheets;
 if(extension==='hwp')sheets=hwpSheets(bytes);
 else if(extension==='hwpx'){
  let total=0;const files=fflate.unzipSync(bytes,{filter:file=>{if(!/^Contents\/section\d+\.xml$/i.test(file.name))return false;total+=file.originalSize;if(total>LIMIT)throw Error('문서가 너무 큽니다. 명단 표만 별도 파일로 저장해 주세요.');return true}});
  const xml=Object.keys(files).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(k=>new TextDecoder().decode(files[k]));if(!xml.length)throw Error('HWPX 본문을 찾을 수 없습니다.');self.postMessage({xml});return;
 }else{
  let input=bytes,options={type:'array',dense:true,sheetRows:1001};
  if(extension==='csv'){let text=new TextDecoder('utf-8').decode(bytes);if(text.includes('\ufffd'))text=new TextDecoder('euc-kr').decode(bytes);input=text;options.type='string'}
  const book=XLSX.read(input,options);sheets=book.SheetNames.map(name=>({name,rows:XLSX.utils.sheet_to_json(book.Sheets[name],{header:1,defval:'',raw:false,blankrows:false})}));
 }
 self.postMessage({sheets});
}catch(error){self.postMessage({error:error.message||'파일을 읽지 못했습니다. 번호와 이름이 있는 명단 파일인지 확인해 주세요.'})}};
