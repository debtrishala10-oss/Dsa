const NAMES={1:"Urgent",2:"High",3:"Medium",4:"Low"};
let heap=[],seq=0;

/* Min-heap: lower number = more urgent; ties go to the older task. */
const before=(a,b)=>a.p<b.p||(a.p===b.p&&a.s<b.s);
function up(i){while(i>0){const q=(i-1)>>1;if(before(heap[i],heap[q])){[heap[i],heap[q]]=[heap[q],heap[i]];i=q}else break}}
function down(i){const n=heap.length;for(;;){let m=i,l=2*i+1,r=l+1;
  if(l<n&&before(heap[l],heap[m]))m=l;if(r<n&&before(heap[r],heap[m]))m=r;
  if(m===i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}
function enqueue(t){heap.push(t);up(heap.length-1)}
function dequeue(){if(!heap.length)return null;const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;down(0)}return top}
function removeTask(id){heap=heap.filter(t=>t.id!==id);for(let i=(heap.length>>1)-1;i>=0;i--)down(i)}

function save(){try{localStorage.setItem("urgent-first-v4",JSON.stringify({heap,seq}))}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem("urgent-first-v4")||"null");if(d&&Array.isArray(d.heap)){heap=d.heap;seq=d.seq||0}}catch(e){}}

const $=id=>document.getElementById(id);
const NS="http://www.w3.org/2000/svg";

function drawTree(){
  const svg=$("tree");svg.textContent="";
  const n=Math.min(heap.length,15);
  if(!n){svg.setAttribute("viewBox","0 0 560 40");return}
  const lv=Math.floor(Math.log2(n))+1,W=560,gap=66,r=19;
  svg.setAttribute("viewBox","0 0 "+W+" "+((lv-1)*gap+r*2+6));
  const pos=i=>{const l=Math.floor(Math.log2(i+1)),k=i-(2**l-1);return[(k+.5)/2**l*W,l*gap+r+3]};
  for(let i=1;i<n;i++){const[x1,y1]=pos((i-1)>>1),[x2,y2]=pos(i),ln=document.createElementNS(NS,"line");
    [["x1",x1],["y1",y1],["x2",x2],["y2",y2]].forEach(([a,v])=>ln.setAttribute(a,v));svg.appendChild(ln)}
  for(let i=0;i<n;i++){const[x,y]=pos(i),g=document.createElementNS(NS,"g");g.setAttribute("class","k"+heap[i].p);
    const c=document.createElementNS(NS,"circle");c.setAttribute("cx",x);c.setAttribute("cy",y);c.setAttribute("r",r);if(i===0)c.setAttribute("class","root");
    const t=document.createElementNS(NS,"text");t.setAttribute("x",x);t.setAttribute("y",y);t.textContent=heap[i].p;
    const ti=document.createElementNS(NS,"title");ti.textContent=heap[i].title;g.append(ti,c,t);svg.appendChild(g)}
}

function render(animate){
  const top=heap[0],next=$("next"),meta=$("meta");
  next.className="next"+(top?"":" empty");
  next.textContent=top?top.title:"All clear";
  meta.textContent="";
  if(top){
    const p=document.createElement("span");p.className="pill k"+top.p;p.textContent=NAMES[top.p]+" priority";
    const rest=heap.length-1,s=document.createElement("span");
    s.textContent=rest?rest+(rest===1?" more task":" more tasks")+" waiting":"Nothing else waiting";
    meta.append(p,s);
  } else meta.textContent="Add a task below to get started.";
  $("done").disabled=!top;
  if(animate){next.classList.remove("swap");void next.offsetWidth;next.classList.add("swap")}

  const sorted=[...heap].sort((a,b)=>before(a,b)?-1:1);
  $("count").textContent=heap.length?"In the order they come out":"";
  const ul=$("list");ul.textContent="";
  if(!sorted.length){const li=document.createElement("li");li.className="none";li.textContent="Your queue is empty.";ul.appendChild(li)}
  sorted.forEach(t=>{
    const li=document.createElement("li");li.className="k"+t.p;
    const d=document.createElement("span");d.className="dot";
    const n=document.createElement("span");n.className="name";n.textContent=t.title;
    const p=document.createElement("span");p.className="pri";p.textContent=NAMES[t.p];
    const x=document.createElement("button");x.className="x";x.textContent="✕";x.setAttribute("aria-label","Remove "+t.title);
    x.onclick=()=>{removeTask(t.id);save();render(true)};
    li.append(d,n,p,x);ul.appendChild(li);
  });
  drawTree();
}

function setView(v){
  const q=v==="q";$("paneQ").hidden=!q;$("paneH").hidden=q;
  $("tq").setAttribute("aria-selected",q);$("th").setAttribute("aria-selected",!q);
  $("title2").textContent=q?"Queue":"Heap";
}
$("tq").onclick=()=>setView("q");$("th").onclick=()=>setView("h");

$("form").addEventListener("submit",e=>{
  e.preventDefault();const title=$("title").value.trim();if(!title)return;
  enqueue({id:Date.now()+"-"+seq,title,p:+document.querySelector('input[name="p"]:checked').value,s:seq++});
  $("title").value="";save();render(true);$("title").focus();
});
$("done").onclick=()=>{dequeue();save();render(true)};
$("theme").onclick=()=>{const r=document.documentElement,
  dark=r.dataset.theme?r.dataset.theme==="dark":!matchMedia("(prefers-color-scheme:light)").matches;
  r.dataset.theme=dark?"light":"dark"};

/* Gentle spatial tilt toward the pointer on large screens. */
if(matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches){
  const st=$("stage");
  addEventListener("pointermove",e=>{
    const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
    st.style.setProperty("--ry",(x*5).toFixed(2)+"deg");st.style.setProperty("--rx",(-y*4).toFixed(2)+"deg");
  });
}

load();
if(!heap.length){[["Send the roadmap to the team",1],["Review design handoff",2],["Reply to investor email",2],["Book team offsite",3],["Tidy the backlog",4]].forEach(([t,p])=>enqueue({id:"d"+seq,title:t,p,s:seq++}))}
render(false);
