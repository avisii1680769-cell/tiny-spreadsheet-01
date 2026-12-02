// Tiny spreadsheet evaluator.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const EC=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'],E=i=>({e:EC[i]});
const ie=v=>v&&v.e,nN=v=>typeof v==='number',nS=v=>typeof v==='string',nB=v=>typeof v==='boolean';
const fi=x=>isFinite(x)?x:E(5),mn=Math.min,mx=Math.max;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>{if(nN(v))return v;if(v===null)return 0;if(ie(v))return v;if(nB(v))return v?1:0;const m=NT.exec(v);return m===null?E(1):m[2]==='%'?+m[1]/100:+m[1];};
const tt=v=>nS(v)?v:v===null?'':ie(v)?v:nB(v)?v?'TRUE':'FALSE':''+(+v.toPrecision(15));
const tb=v=>{if(nB(v))return v;if(ie(v))return v;if(v===null)return false;if(nN(v))return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:E(1);};
const rk=v=>nN(v)?0:nS(v)?1:2;
const BL=(v,w)=>v===null?(nN(w)?0:nS(w)?'':false):v;
const od=(a,b)=>{a=BL(a,b);b=BL(b,a);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return a<b?-1:a>b?1:0;};
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const CO=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const PF=s=>{
const T=[];
let m;
TR.lastIndex=0;
while(TR.lastIndex<s.length&&(m=TR.exec(s)))T.push([...m]);
let i=0;
const op=v=>T[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(o.includes(T[i]?.[5])){const p=T[i++][5];a=[7,p,a,n()];}return a;};
const prim=()=>{
const t=T[i++];
if(t[1])return[0,+t[1]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const q=t[3].replaceAll('$','').split(':'),a=CO(q[0]),b=CO(q[1]||q[0]);return[2,{c1:mn(a[0],b[0]),r1:mn(a[1],b[1]),c2:mx(a[0],b[0]),r2:mx(a[1],b[1])},!q[1]];}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){i++;const A=[];for(;!op(')');op(',')&&i++)A.push(cmp());i++;return[4,w,A];}if(w==='TRUE'||w==='FALSE')return[0,w==='TRUE'];return[3,w];}
const e=cmp();
i++;
return e;
};
const un=()=>op('-')||op('+')?[5,T[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=[6,a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
};
const EP=Date.UTC(1899,11,30);
const CF=s=>s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
const fm=v=>ie(v)?v.e:nB(v)?v?'TRUE':'FALSE':nS(v)?JSON.stringify(v):''+v;
const WB=text=>{
const at={},ord=[],bs=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=CO(ref),x={ref,c,r,f:s[0]==='='};
if(x.f){x.a=PF(s.slice(1));ord.push(x);}
else x.v=CF(s);
at[r*32+c]=x;
}
const SR=(n,x)=>!n?false:n[0]===2?x.c>=n[1].c1&&x.c<=n[1].c2&&x.r>=n[1].r1&&x.r<=n[1].r2:n[0]===4?n[2].some(a=>SR(a,x)):n[0]===5?SR(n[2],x):n[0]===6?SR(n[1],x):n[0]===7?SR(n[2],x)||SR(n[3],x):false;
const vl=(c,r)=>{const x=at[r*32+c];if(!x)return null;if(!x.f)return x.v;if(x.v!==undefined)return x.v;if(SR(x.a,x))return x.v=E(6);if(bs.includes(x))return E(6);bs.push(x);const v=ev(x.a);bs.pop();x.v=v===null?0:v;return x.v;};
const rc=n=>n&&n[0]===2?n[1]:null;
const cs=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(vl(c,r));return o;};
const ns=A=>{const o=[];for(const a of A){const q=rc(a);if(q!==null){for(const v of cs(q)){if(ie(v))return v;if(nN(v))o.push(v);}}else{const v=tn(ev(a));if(ie(v))return v;o.push(v);}}return o;};
const lk=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||v===null||ie(x)||ie(v)||rk(x)!==rk(v))continue;const o=od(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const W=a=>{const v=tn(ev(a));return ie(v)?v:Math.trunc(v);};
const FN={
SUM:a=>{const x=ns(a);return ie(x)?x:fi(x.reduce((s,y)=>s+y,0));},
AVERAGE:a=>{const x=ns(a);return ie(x)?x:x.length===0?E(0):fi(x.reduce((s,y)=>s+y,0)/x.length);},
MIN:a=>{const x=ns(a);return ie(x)?x:x.reduce((m,y)=>y<m?y:m,x.length?x[0]:0);},
MAX:a=>{const x=ns(a);return ie(x)?x:x.reduce((m,y)=>y>m?y:m,x.length?x[0]:0);},
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q!==null){for(const v of cs(q))if(nN(v))n++;continue;}const v=ev(x);if(nN(v))n++;else if(nB(v)||nS(v)&&!ie(tn(v)))n++;}return n;},
IF:a=>{const c=tb(ev(a[0]));return ie(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const v=ev(a[0]);if(ie(v))return v;if(v===null)return E(4);const q=rc(a[1]);if(q===null)return E(1);const col=W(a[2]);if(ie(col))return col;const ap=a.length===4?tb(ev(a[3])):true;if(ie(ap))return ap;if(col<1)return E(1);if(col>q.c2-q.c1+1)return E(2);const k=lk(v,cs({...q,c2:q.c1}),ap?1:0);if(k<0)return E(4);return vl(q.c1+col-1,q.r1+k);},
INDEX:a=>{const q=rc(a[0]);if(q===null)return E(1);let row=W(a[1]);if(ie(row))return row;let col=1;if(a.length===3){col=W(a[2]);if(ie(col))return col;}else if(q.r1===q.r2&&q.c2>q.c1){col=row;row=1;}if(row<1||col<1)return E(1);if(row>q.r2-q.r1+1||col>q.c2-q.c1+1)return E(2);return vl(q.c1+col-1,q.r1+row-1);},
MATCH:a=>{const v=ev(a[0]);if(ie(v))return v;if(v===null)return E(4);const q=rc(a[1]);if(q===null)return E(1);let t=1;if(a.length===3){t=W(a[2]);if(ie(t))return t;t=Math.sign(t);}if(q.r1!==q.r2&&q.c1!==q.c2)return E(4);const k=lk(v,cs(q),t);return k<0?E(4):k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q!==null?cs(q):[ev(x)]){const t=tt(v);if(ie(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,true),
RIGHT:a=>sd(a,false),
LEN:a=>{const t=tt(ev(a[0]));return ie(t)?t:t.length;},
DATE:a=>{const p=a.map(W);for(const v of p)if(ie(v))return v;const[y,m,d]=p;if(y<1900||y>9999)return E(5);const mo=y*12+(m-1),yy=Math.floor(mo/12),t=new Date(0);t.setUTCFullYear(yy,mo-yy*12,d);const s=(t.getTime()-EP)/864e5;if(!(s>=61&&s<=2958465))return E(5);return s;},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function sd(a,l){const t=tt(ev(a[0]));if(ie(t))return t;const n=a.length===2?W(a[1]):1;if(ie(n))return n;if(n<0)return E(1);return l?t.slice(0,n):n===0?'':t.slice(-n);}
function pt(a,k){let n=tn(ev(a[0]));if(ie(n))return n;n=Math.floor(n);if(n<61||n>2958465)return E(5);const t=new Date(EP+n*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];}
function ev(n){
if(!n)return E(1);
switch(n[0]){
case 0:return n[1];
case 2:return n[2]?vl(n[1].c1,n[1].r1):E(1);
case 3:return E(3);
case 5:{const v=ev(n[2]),x=tn(v);return n[1]==='+'?v:ie(x)?x:x===0?0:-x;}
case 6:{const x=tn(ev(n[1]));return ie(x)?x:x/100;}
case 4:return n[1] in FN?FN[n[1]](n[2]):E(3);
case 7:return bn(n[1],ev(n[2]),ev(n[3]));
}
}
function bn(o,a,b){
if(o==='&'){const s=tt(a),t=tt(b);return ie(s)?s:ie(t)?t:s+t;}
if('<=>'.includes(o[0])){if(ie(a))return a;if(ie(b))return b;const r=od(a,b);return o==='='?r===0:o==='<>'?r!==0:o[1]==='='?(o[0]==='<'?r<=0:r>=0):o[0]==='<'?r<0:r>0;}
const x=tn(a);
if(ie(x))return x;
const y=tn(b);
if(ie(y))return y;
if(o==='+')return fi(x+y);
if(o==='-')return fi(x-y);
if(o==='*')return fi(x*y);
if(o==='/')return y===0?E(0):fi(x/y);
if(x===0&&y===0)return E(5);
const p=Math.pow(x,y);
return p!==p?E(5):fi(p);
}
return ord.map(x=>x.ref+'\t'+fm(vl(x.c,x.r))+'\n').join('');
};
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of readdirSync(I)){const p=O+'/'+id;mkdirSync(p,{recursive:true});writeFileSync(p+'/values.txt',WB(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
