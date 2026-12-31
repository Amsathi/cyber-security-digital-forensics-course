/* SCORM 1.2 link. Loaded only by scorm.html, which stays open while pages change inside its frame. */
(function(){let A=null;const find=w=>{for(let i=0;i<10&&w;i++){try{if(w.API)return w.API}catch(e){return null}if(w===w.parent)break;w=w.parent}return null};
try{A=find(window)||(window.opener&&find(window.opener))}catch(e){}
let ok=false,t0=Date.now(),fin=false;const KEY='csdf.v1';
if(A){ok=String(A.LMSInitialize(''))==='true';if(ok){const sd=A.LMSGetValue('cmi.suspend_data');try{localStorage.setItem(KEY,sd&&sd[0]==='{'?sd:'{}')}catch(e){}
 const st=A.LMSGetValue('cmi.core.lesson_status');if(!st||st==='not attempted')A.LMSSetValue('cmi.core.lesson_status','incomplete')}}
window.COURSE_LMS=ok?{user:String(A.LMSGetValue('cmi.core.student_id')||''),save(s,score,done){const d=JSON.stringify(s);if(d.length<=4096)A.LMSSetValue('cmi.suspend_data',d);A.LMSSetValue('cmi.core.score.min','0');A.LMSSetValue('cmi.core.score.max','100');A.LMSSetValue('cmi.core.score.raw',String(score));A.LMSSetValue('cmi.core.lesson_status',done?(score>=60?'passed':'completed'):'incomplete');A.LMSCommit('')}}:null;
const end=()=>{if(!ok||fin)return;fin=true;const s=Math.floor((Date.now()-t0)/1000),p=n=>String(n).padStart(2,'0');A.LMSSetValue('cmi.core.session_time',p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(s%60));A.LMSSetValue('cmi.core.exit','suspend');A.LMSCommit('');A.LMSFinish('')};
window.addEventListener('pagehide',end);window.addEventListener('beforeunload',end);
document.addEventListener('DOMContentLoaded',()=>{document.getElementById('f').src='index.html'})})();
