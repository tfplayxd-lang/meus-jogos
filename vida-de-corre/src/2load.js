// ===== CARREGAMENTO DOS QUARTEIROES (em segundo plano) =====
const CH=new Map();
function install(m){const k=m.j*NN+m.i;if(CH.has(k))return;m.c=cell(m.i,m.j);m.cg=m.cg instanceof Set?m.cg:new Set(m.cg);for(const o of m.cols){o.ch=m.c;const r=o.r;for(let a=(o.x-r)>>4;a<=(o.x+r)>>4;a++)for(let b=(o.z-r)>>4;b<=(o.z+r)>>4;b++){const q=a*4096+b;let l=COL.get(q);if(!l)COL.set(q,l=[]);l.push(o)}}Object.assign(m,upMesh(m.buf,m.n));m.buf=null;m.done=0;CH.set(k,m)}
let WK=null,pend=new Set(),inbox=[];try{const src=document.getElementById('core').textContent+';onmessage=e=>{const[i,j]=e.data,m=build(i,j);m.cg=[...m.cg];postMessage(m,[m.buf.buffer])}';WK=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));WK.onmessage=e=>inbox.push(e.data);WK.onerror=()=>{WK=null;pend.clear()}}catch(e){WK=null}
function stream(x,z,now){const I=floor(x/CS),J=floor(z/CS);if(inbox.length&&!now){const m=inbox.shift();pend.delete(m.j*NN+m.i);if(abs(m.i-I)<4&&abs(m.j-J)<4)install(m)}
 let best=null,bd=1e9;for(let j=J-2;j<=J+2;j++)for(let i=I-2;i<=I+2;i++){if(i<0||j<0||i>=NC||j>=NC)continue;const k=j*NN+i;if(CH.has(k)||!now&&pend.has(k))continue;const c=cell(i,j),d=hypot(c.cx-x,c.cz-z);if(d<bd){bd=d;best=k}}
 if(best!==null){const i=best%NN,j=floor(best/NN);if(!WK||now||bd<75)install(build(i,j));else if(pend.size<3){pend.add(best);WK.postMessage([i,j])}}
 for(const[k,m]of CH)if(abs(m.i-I)>3||abs(m.j-J)>3){gl.deleteBuffer(m.bf);gl.deleteVertexArray(m.vao);for(const q of m.cg){const l=(COL.get(q)||[]).filter(o=>o.ch!=m.c);l.length?COL.set(q,l):COL.delete(q)}CH.delete(k)}}
