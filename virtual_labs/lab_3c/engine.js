/* A small query engine. It really reads the WHERE part, so the learner's own text decides the result. */
(function(x){
const USERS=[{id:1,name:'Thomas Kurian',email:'owner@nilabasket.example',password:'Kochi#1988',role:'owner'},{id:2,name:'Anjali Menon',email:'anjali.menon@nilabasket.example',password:'mango123',role:'staff'},{id:3,name:'Fathima K',email:'fathima@nilabasket.example',password:'rice&dal',role:'staff'},{id:4,name:'Practice Customer',email:'student@shop.example',password:'learn2026',role:'customer'}];
class E extends Error{}
function lex(s){const t=[];let i=0;while(i<s.length){const c=s[i];if(/\s/.test(c)){i++;continue}if(s.startsWith('--',i)||c==='#')break;if(s.startsWith('/*',i)){const e=s.indexOf('*/',i);if(e<0)break;i=e+2;continue}
 if(c==="'"){let v='';i++;for(;;){if(i>=s.length)throw new E('a quote (\') was opened but never closed');if(s[i]==="'"){if(s[i+1]==="'"){v+="'";i+=2;continue}i++;break}v+=s[i++]}t.push({k:'v',v});continue}
 const n=/^\d+(\.\d+)?/.exec(s.slice(i));if(n){t.push({k:'v',v:+n[0]});i+=n[0].length;continue}
 const w=/^[a-z_]\w*/i.exec(s.slice(i));if(w){t.push({k:'w',v:w[0].toUpperCase(),r:w[0]});i+=w[0].length;continue}
 const o=/^(<>|!=|<=|>=|\|\||[=<>();,*?])/.exec(s.slice(i));if(o){t.push({k:'o',v:o[0]});i+=o[0].length;continue}throw new E('unexpected sign '+c)}return t}
function run(sql,params){const t=lex(sql);let p=0,q=0;const pk=()=>t[p]||{k:'end',v:'end of query'},is=v=>pk().k!=='v'&&pk().v===v,eat=v=>{if(!is(v))throw new E('near "'+(pk().r||pk().v)+'"');p++};
 ['SELECT','*','FROM','USERS','WHERE'].forEach(eat);
 const val=()=>{const a=pk();if(a.k==='v'){p++;return()=>a.v}if(is('?')){p++;const v=params[q++];return()=>v}if(is('TRUE')||is('FALSE')){p++;return()=>a.v==='TRUE'}if(a.k==='w'&&['ID','NAME','EMAIL','PASSWORD','ROLE'].includes(a.v)){p++;return r=>r[a.v.toLowerCase()]}throw new E('near "'+(a.r||a.v)+'"')};
 const cmp=()=>{if(is('(')){p++;const e=or();eat(')');return e}if(is('NOT')){p++;const e=cmp();return r=>!e(r)}const l=val(),o=pk();const eq=(a,b)=>typeof a===typeof b?a===b:String(a)===String(b);
  if(o.k==='o'&&['=','<>','!=','<','>','<=','>='].includes(o.v)){p++;const r=val();return{'=':x=>eq(l(x),r(x)),'<>':x=>!eq(l(x),r(x)),'!=':x=>!eq(l(x),r(x)),'<':x=>l(x)<r(x),'>':x=>l(x)>r(x),'<=':x=>l(x)<=r(x),'>=':x=>l(x)>=r(x)}[o.v]}
  if(is('LIKE')){p++;const r=val();return x=>new RegExp('^'+String(r(x)).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*').replace(/_/g,'.')+'$','i').test(String(l(x)))}return x=>{const v=l(x);return typeof v==='string'?parseFloat(v)>0:!!v}};
 const and=()=>{let l=cmp();while(is('AND')){p++;const a=l,r=cmp();l=x=>a(x)&&r(x)}return l},or=()=>{let l=and();while(is('OR')||is('||')){p++;const a=l,r=and();l=x=>a(x)||r(x)}return l};
 const c=or();if(is(';')){p++;if(pk().k!=='end')throw new E('only one statement is allowed at a time')}if(pk().k!=='end')throw new E('near "'+(pk().r||pk().v)+'"');return USERS.filter(c)}
const FIX={none:{},hide:{},block:{},length:{},param:{}};
function login(fix,email,pw){const T="SELECT * FROM users WHERE email = ";if(fix==='block'&&/\bor\b/i.test(email+' '+pw))return{sql:null,rows:[],msg:'Blocked: the word OR is not allowed.'};
 if(fix==='length'&&(email.length>40||pw.length>40))return{sql:null,rows:[],msg:'Blocked: text is longer than 40 letters.'};
 try{if(fix==='param'){const sql=T+'? AND password = ?';return{sql,params:[email,pw],rows:run(sql,[email,pw])}}
  const sql=T+"'"+email+"' AND password = '"+pw+"'";try{return{sql,rows:run(sql,[])}}catch(e){if(!(e instanceof E))throw e;return{sql,rows:[],err:e.message,msg:fix==='hide'?'Something went wrong.':'Database error: '+e.message}}}catch(e){return{sql:null,rows:[],msg:'The practice engine could not read that.'}}}
x.SHOP={USERS,run,login};
})(typeof window==='undefined'?globalThis:window);
