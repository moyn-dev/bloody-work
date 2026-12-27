const $=id=>document.getElementById(id);
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const gh=repo=>"https://github.com/"+repo;
const calm=matchMedia("(prefers-reduced-motion: reduce)");
// A game that needs a keyboard shows its film where there is none.
if(matchMedia("(pointer:coarse)").matches)for(const p of PIECES)if(p.keys)p.kind="film";

/* The stream: Blood moves the cells, this only draws them. */
(async()=>{
  const canvas=$("stream"),ctx=canvas.getContext("2d"),head=document.querySelector(".plasma"),title=head.querySelector("h1"),hold=$("hold");
  const F=3,S=8,SPEED=74;
  let e;
  try{
    const bytes=Uint8Array.from(atob(STREAM_WASM),c=>c.charCodeAt(0));
    e=(await WebAssembly.instantiate(bytes,{})).instance.exports;e.__wasm_call_ctors?.();
  }catch(err){console.error("The stream could not start:",err);hold.parentElement.hidden=true;return}
  await document.fonts.load("100px Bagel");
  const room=(n,had)=>{if(had&&had.n>=n)return had;const at=e.blood_alloc(n,16)>>>0;if(!at)throw new Error("No memory for the stream");return{at,n}};
  let mask,field,cells,w=0,h=0,unit=8,W=0,H=0,count=0,dpr=1,sprites=[],mouse={x:0,y:0,on:false},raf=0,last=0,seen=true,paused=calm.matches;

  // One red cell: a disc with a dent in the middle, at three depths.
  const sprite=(r,rim,face,dent)=>{const c=document.createElement("canvas"),s=Math.ceil(r*2.3*dpr);c.width=c.height=s;const g=c.getContext("2d");g.translate(s/2,s/2);g.scale(dpr,dpr);
    g.beginPath();g.arc(0,0,r,0,7);const a=g.createRadialGradient(-r*.25,-r*.3,r*.2,0,0,r);a.addColorStop(0,face);a.addColorStop(.72,face);a.addColorStop(1,rim);g.fillStyle=a;g.fill();
    const d=g.createRadialGradient(r*.08,r*.1,0,0,0,r*.56);d.addColorStop(0,dent);d.addColorStop(.6,dent);d.addColorStop(1,dent+"00");g.fillStyle=d;g.beginPath();g.arc(0,0,r*.56,0,7);g.fill();return c};

  /* On a phone the cells drift to the low side, and a shake stirs them.
     Left and right count from upright. Up and down count from how the phone is usually held,
     which this learns slowly, or every cell would lie at the bottom. */
  const pull={x:0,y:0},want={x:0,y:0};let stir=0,rest=null,turned=0,at=0;
  const lean=ev=>{
    if(ev.beta===null||ev.gamma===null)return;
    const b=ev.beta*Math.PI/180,g=ev.gamma*Math.PI/180,dx=Math.cos(b)*Math.sin(g),dy=-Math.sin(b);
    const a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180,right=dx*Math.cos(a)-dy*Math.sin(a),down=-dy*Math.cos(a)-dx*Math.sin(a);
    const now=performance.now(),dt=Math.min((now-at)/1000,1);at=now;
    if(rest===null){rest=down;$("push").textContent="Push it, or tilt your phone.";$("tilt").textContent="Tilt is on";$("tilt").disabled=true;setTimeout(()=>$("tilt").hidden=true,2500)}
    if(turned!==a){turned=a;rest=down}
    rest+=(down-rest)*Math.min(dt/9,1);
    const px=v=>Math.max(-160,Math.min(160,(Math.abs(v)<.04?0:v-Math.sign(v)*.04)*260));
    want.x=px(right);want.y=px(down-rest)};
  const shake=ev=>{const a=ev.acceleration;if(!a||a.x===null)return;const hit=Math.hypot(a.x,a.y,a.z);if(hit>11)stir=Math.max(stir,Math.min(1,(hit-7)/18))};
  const settle=dt=>{const k=Math.min(dt*6,1);pull.x+=(want.x-pull.x)*k;pull.y+=(want.y-pull.y)*k;stir=stir<.02?0:stir*Math.exp(-dt*3.5)};
  const feel=()=>{for(const [k,f] of [["deviceorientation",lean],["devicemotion",shake]]){removeEventListener(k,f);addEventListener(k,f)}};
  if(matchMedia("(pointer:coarse)").matches&&window.DeviceOrientationEvent){
    // Most phones share their motion at once. Where none arrives, as on an iPhone, it takes a tap and a yes.
    feel();
    const b=$("tilt"),note=text=>{b.hidden=true;$("push").textContent=text;$("push").className="note"},ask=async x=>!x?.requestPermission||await x.requestPermission()==="granted";
    if(window.DeviceOrientationEvent.requestPermission){if(/^Apple/.test(navigator.vendor))b.hidden=false;else setTimeout(()=>b.hidden=rest!==null,1000)}
    b.onclick=async()=>{
      let ok=false;try{ok=await ask(window.DeviceOrientationEvent)&&await ask(window.DeviceMotionEvent)}catch(err){console.warn("No motion:",err)}
      if(!ok){note("Your phone said no to motion. Close this tab and open the page again to be asked once more.");return}
      feel();if(paused)hold.click();b.textContent="Now tilt your phone";
      setTimeout(()=>{if(rest===null){note("Your phone said yes to motion but sends none.")}},3000)};
  }

  function setup(){
    const hb=head.getBoundingClientRect(),tb=title.getBoundingClientRect();
    W=hb.width;H=Math.min(hb.height,tb.bottom-hb.top+Math.max(14,Math.min(30,tb.height*.05)));
    dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);canvas.style.height=H+"px";
    unit=Math.max(4,W/240);w=Math.ceil(W/unit);h=Math.ceil(H/unit);
    // Draw the letters small, in the very places the page shows them.
    const m=document.createElement("canvas");m.width=w;m.height=h;const g=m.getContext("2d",{willReadFrequently:true}),cs=getComputedStyle(title),px=parseFloat(cs.fontSize);
    g.scale(1/unit,1/unit);g.font=`${px}px Bagel`;g.letterSpacing=cs.letterSpacing;g.textBaseline="alphabetic";
    for(const s of title.querySelectorAll("span")){const b=s.getBoundingClientRect(),t=g.measureText(s.textContent),mid=(t.fontBoundingBoxAscent-t.fontBoundingBoxDescent)/2;g.fillText(s.textContent,b.left-hb.left,b.top-hb.top+b.height/2+mid)}
    const px4=g.getImageData(0,0,w,h).data;
    mask=room(w*h,mask);field=room(w*h*F*4,field);
    const bits=new Uint8Array(e.memory.buffer,mask.at,w*h);for(let i=0;i<w*h;i++)bits[i]=px4[i*4+3]>110?1:0;
    e.stream_solve(mask.at,w*h,field.at,w*h*F,w,h,260);
    const r=Math.max(6.5,Math.min(15,W/105));count=Math.min(1500,Math.round(W*H*.36/(Math.PI*r*r)));
    cells=room(count*S*4,cells);e.stream_scatter(cells.at,count*S,field.at,w*h*F,w,h,unit,r);
    sprites=[sprite(20,"#a30b20","#d3122a","#a80d22"),sprite(20,"#b30e24","#e2293a","#bb1329"),sprite(20,"#8c0819","#bd0f25","#920a1c")];
    for(let i=0;i<150;i++)step(1/60,1,false);
    draw();
  }
  function step(dt,beat,on){e.stream_step(cells.at,count*S,field.at,w*h*F,w,h,unit,dt,SPEED*beat*(W<700?.7:1),mouse.x,mouse.y,on?Math.max(70,W*.085):0,pull.x,pull.y,stir)}
  function draw(){
    const c=new Float32Array(e.memory.buffer,cells.at,count*S);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<count;i++){const o=i*S,r=c[o+6]*1.15*dpr,sq=.8+.2*Math.sin(c[o+7]),a=c[o+4],s=Math.sin(a),k=Math.cos(a);
      ctx.setTransform(k,s,-s*sq,k*sq,c[o]*dpr,c[o+1]*dpr);ctx.drawImage(sprites[i%3],-r,-r,r*2,r*2)}
  }
  // Two beats close together, then a rest: about 56 a minute.
  const heart=t=>{const p=(t/1070)%1,b=(at,wide)=>Math.exp(-(((p-at)/wide)**2));return .62+1.5*b(.12,.07)+.8*b(.34,.08)};
  function tick(t){raf=0;const dt=Math.min((t-last)/1000||0,1/30);last=t;settle(dt);step(dt,heart(t),mouse.on);draw();run()}
  function run(){if(!raf&&!paused&&seen&&!document.hidden&&!$("viewer").open)raf=requestAnimationFrame(tick)}
  window.wakeStream=run;
  const label=()=>{hold.textContent=paused?"Start the stream":"Pause the stream"};
  hold.removeAttribute("aria-pressed");hold.onclick=()=>{paused=!paused;label();run()};label();
  head.addEventListener("pointermove",ev=>{const b=head.getBoundingClientRect();mouse={x:ev.clientX-b.left,y:ev.clientY-b.top,on:true}});
  for(const k of ["pointerleave","pointercancel"])head.addEventListener(k,()=>mouse.on=false);
  head.addEventListener("pointerup",ev=>{if(ev.pointerType==="touch")mouse.on=false});
  new IntersectionObserver(([x])=>{seen=x.isIntersecting;run()}).observe(canvas);
  document.addEventListener("visibilitychange",run);
  let was=head.clientWidth,later;
  const again=wait=>{clearTimeout(later);later=setTimeout(()=>{was=head.clientWidth;setup();run()},wait)};
  addEventListener("resize",()=>{if(head.clientWidth!==was)again(160)});
  setup();run();
  // The title moves when the text below grows, or when Safari settles its bars after loading. The stream goes with it.
  let foot=title.offsetTop;const follow=new ResizeObserver(()=>{if(Math.abs(title.offsetTop-foot)>1){foot=title.offsetTop;again(60)}});follow.observe(head);follow.observe(head.querySelector(".intro"));
})();

/* The news between the stream and the work. The full list is at /news (pages.mjs). */
$("fresh").append(...NEWS.filter(n=>n.to&&!n.fix&&PIECES.some(p=>p.id===n.to)).slice(0,3).map(n=>{
  const a=el("a",{href:"/"+n.to},el("img",{src:"img/"+PIECES.find(p=>p.id===n.to).img,alt:"",decoding:"async"}),el("span",{textContent:n.name}));a.dataset.open=n.to;return el("li",{},a)}));

/* The wall: rows of one height, so no picture is cropped to fit. */
const VERBS={play:"Play",film:"Watch",still:"Look",away:"See",drawn:"Illustration"};
// What the row above the wall offers. The last ones have no pictures, so they lead to the full list.
const TOPICS={"":"Everything",...(PIECES.some(isNew)&&{new:"New"}),play:"Play here",games:"Games",nature:"Nature",physics:"Physics",three:"3D and light",art:"Art and music",build:"For builders"};
const JUMPS=["Agents","Servers"];
let kind="",shown=PIECES,loves={};
const wall=$("wall");
const onPhone=()=>matchMedia("(pointer:coarse)").matches&&Math.min(innerWidth,innerHeight)<620;
function layWall(){
  const narrow=innerWidth<620,mid=innerWidth<1000;
  const goals=narrow?[1.2]:mid?[2.6,1.7]:[3.05,4,1.95+1.2,4.3];
  shown=PIECES.filter(p=>!kind||(kind==="new"&&isNew(p))||p.kind===kind||p.topics.split(" ").includes(kind));
  // On a phone, what plays well under a thumb comes first, and what needs room comes last.
  if(kind==="loved")shown=PIECES.filter(p=>loves[p.id]).sort((a,b)=>loves[b.id]-loves[a.id]);
  const small=onPhone(),rank=p=>p.lead?-1:p.big?2:p.kind==="play"?0:1;
  if(small&&kind!=="loved")shown.sort((a,b)=>rank(a)-rank(b));
  const lines=[];let line=[],sum=0;
  for(const p of shown){line.push(p);sum+=p.ar;if(sum>=goals[lines.length%goals.length]){lines.push(line);line=[];sum=0}}
  if(line.length)lines.push(line);
  wall.replaceChildren(...lines.map((l,i)=>{
    const row=el("div",{className:"line"});
    for(const p of l){
      const img=el("img",{src:"img/"+p.img,alt:p.alt,loading:i>1?"lazy":"eager",decoding:"async"}),pic=el("span",{className:"pic"},img,el("span",{className:"verb "+p.kind,textContent:VERBS[p.kind]}));
      pic.style.aspectRatio=p.ar;if(isNew(p))pic.append(el("span",{className:"new",textContent:"New"}));
      const b=el("button",{type:"button",className:"piece"},pic,el("b",{textContent:p.name}),el("span",{className:"what",textContent:p.line}));
      if(kind==="loved")b.append(el("span",{className:"big-screen",textContent:`Loved by ${loves[p.id]}`}));
      if(small&&p.big)b.append(el("span",{className:"big-screen",textContent:"Better on a big screen"}));
      b.dataset.open=p.id;b.style.flex=`${p.ar} 1 0`;row.append(b)}
    // A short last row keeps the size of the others.
    const have=l.reduce((a,p)=>a+p.ar,0),need=goals[i%goals.length];
    if(!narrow&&have<need*.8){const gap=el("span");gap.style.flex=`${need-have} 1 0`;row.append(gap)}
    return row}));
}
const kinds=document.querySelector(".kinds");
const chip=(k,name)=>{
  const b=el("button",{type:"button",textContent:name});b.setAttribute("aria-pressed",k===kind);
  b.onclick=()=>{kind=k;kinds.querySelectorAll("[aria-pressed]").forEach(x=>x.setAttribute("aria-pressed",x===b));layWall();
    kinds.scrollTo({left:b.offsetLeft-kinds.clientWidth/2+b.offsetWidth/2,behavior:calm.matches?"auto":"smooth"})};return b};
for(const [k,name] of Object.entries(TOPICS))kinds.append(chip(k,name));
for(const g of JUMPS){
  const b=el("button",{type:"button",className:"jump",textContent:g});b.setAttribute("aria-label",g+", in the full list");
  b.onclick=()=>{$("q").value="";$("g").value=g;list();$("all").scrollIntoView();$("g").focus({preventScroll:true})};kinds.append(b)}
layWall();
// The aquarium takes its time to fill on a phone, so there the big button starts the leading piece.
if(onPhone()){const p=PIECES.find(p=>p.lead),b=document.querySelector(".big[data-open]");b.dataset.open=p.id;b.textContent="Play "+p.name}
/* The votes come from phones (deck.js). Everybody can sort by them once there are enough to mean something. */
async function getLoves(){try{const r=await fetch("/api/loves");if(!r.ok)throw new Error(r.status);return await r.json()}catch(err){console.warn("No votes:",err);return null}}
getLoves().then(all=>{
  if(!all)return;loves=all;const n=PIECES.map(p=>all[p.id]||0);
  if(n.reduce((a,b)=>a+b,0)>=30&&n.filter(Boolean).length>=5)kinds.firstChild.after(chip("loved","Most loved"))});
let width=innerWidth;addEventListener("resize",()=>{if(innerWidth!==width){width=innerWidth;layWall()}});

/* One piece, full size. The address keeps its name, so it can be shared.
   Opening one adds a step to the history, so going back closes it. The next and the previous one take over that step. */
const viewer=$("viewer"),stage=$("v-stage");
let open=null,timer;
const tuck=on=>{viewer.classList.toggle("tucked",on);$("v-about").setAttribute("aria-expanded",!on)};
$("v-about").onclick=()=>tuck(!viewer.classList.contains("tucked"));
const HOME="Bloody Work: what people build in Blood",inPiece=()=>PIECES.some(p=>"/"+p.id===location.pathname);
const titleHere=()=>{const p=PROJECTS.find(p=>"/"+addressOf(p)===location.pathname);return p?p.name+": Bloody Work":HOME};
function show(id){
  const p=PIECES.find(x=>x.id===id);if(!p)return;if(leaving){wanted=id;return}open=p;clearTimeout(timer);viewer.classList.toggle("game",p.kind==="play");tuck(false);
  stage.className="v-stage";stage.replaceChildren();
  if(p.kind==="play"){
    const f=el("iframe",{title:p.name,src:`play/${p.id}/index.html${p.start||""}`,allow:"fullscreen; autoplay; gamepad"});f.setAttribute("sandbox","allow-scripts allow-pointer-lock");
    f.onload=()=>{timer=setTimeout(()=>{stage.classList.add("ready");f.focus();tuck(true)},p.slow?24000:1600)};
    stage.append(el("img",{className:"poster",src:"img/"+p.img,alt:""}),f,el("p",{className:"wait",textContent:p.slow?"Growing. The first time, this one takes about half a minute.":`Starting ${p.name}…`}));
  }else if(p.video){stage.append(el("video",{src:"img/"+p.video,poster:"img/"+p.img,controls:true,loop:true,muted:true,playsInline:true,autoplay:!calm.matches}))}
  else stage.append(el("img",{src:"img/"+p.img,alt:p.alt}));
  $("v-name").textContent=p.name;$("v-text").textContent=p.line;$("v-how").textContent=(matchMedia("(pointer:coarse)").matches&&p.touch)||p.how||"";$("v-how").hidden=!p.how;$("v-did").textContent=p.did+(p.kind==="drawn"?" The picture is an illustration, made with Nano Banana 3. It does not show the program.":"");
  const links=[el("a",{href:gh(p.repo),textContent:p.kind==="away"?`Get it from ${p.by} on GitHub`:p.by==="moyn-dev"?"See the code":`See the code by ${p.by}`})];
  if(p.more)links.unshift(...p.more.map(([textContent,href])=>el("a",{href,textContent})));
  if(p.kind==="play")links.push(el("a",{href:`play/${p.id}/LICENSE`,textContent:(p.licence||"MIT")+" licence"}));
  $("v-links").replaceChildren(...links);
  $("v-full").hidden=["away","drawn"].includes(p.kind)||!document.fullscreenEnabled;
  if(!viewer.open)viewer.showModal();
  viewer.querySelector(".v-side").scrollTop=$("v-info").scrollTop=0;
  if(location.pathname!=="/"+id||location.hash){if(inPiece()||location.hash)history.replaceState(history.state,"","/"+id);else history.pushState({opened:true},"","/"+id)}
  document.title=p.name.replaceAll("\u00ad","")+": Bloody Work";
}
function near(by){const list=shown.includes(open)?shown:PIECES;show(list[(list.indexOf(open)+by+list.length)%list.length].id)}
$("v-prev").onclick=()=>near(-1);$("v-next").onclick=()=>near(1);$("v-close").onclick=()=>leave();
// A phone opens its share sheet. Elsewhere the link is copied.
const share=$("v-share"),sheet=matchMedia("(pointer:coarse)").matches&&!!navigator.share,shareName=sheet?"Share":"Copy link";share.textContent=shareName;
share.onclick=async()=>{
  const url=location.origin+"/"+open.id;
  if(sheet){try{await navigator.share({title:open.name.replaceAll("\u00ad",""),url})}catch(err){if(err.name!=="AbortError")console.warn("Not shared:",err)}return}
  try{await navigator.clipboard.writeText(url);share.textContent="Copied"}catch{share.textContent="Not copied"}
  setTimeout(()=>share.textContent=shareName,1800)};
$("v-full").onclick=()=>stage.requestFullscreen();
/* Every way out ends here: the button, Escape and going back. It runs once for each opening, as a second step back would leave the site. */
let leaving=false,wanted=null;
function leave(){
  if(viewer.open)viewer.close();
  if(!open)return;
  const id=open.id;open=null;clearTimeout(timer);stage.replaceChildren();
  if(inPiece()){if(history.state?.opened){leaving=true;history.back()}else history.replaceState(null,"","/")}
  if(!leaving)document.title=titleHere();
  wall.querySelector(`[data-open="${id}"]`)?.focus({preventScroll:true});window.wakeStream?.()}
viewer.addEventListener("close",()=>{if(!viewer.open)leave()});
addEventListener("popstate",()=>{
  leaving=false;
  if(wanted){const id=wanted;wanted=null;show(id)}
  else if(inPiece())show(location.pathname.slice(1));
  else{leave();document.title=titleHere()}});
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-open]");if(!b||(b.href&&(ev.metaKey||ev.ctrlKey||ev.shiftKey)))return;if(b.href)ev.preventDefault();show(b.dataset.open)});
// Links once had the form /#name. They still open.
const byName=id=>{if(PIECES.some(p=>p.id===id))show(id)};
addEventListener("hashchange",()=>byName(location.hash.slice(1)));byName(location.hash.slice(1)||location.pathname.slice(1));

/* Tools */
TOOLS.forEach((t,i)=>{
  const pre=el("pre",{textContent:t.out,tabIndex:0});
  const d=el("details",{open:i===0},el("summary",{},el("b",{textContent:t.name}),el("span",{textContent:t.line})),
    el("div",{className:"in"},el("div",{},el("p",{textContent:t.text}),el("p",{className:"limit",textContent:t.limit}),el("p",{},el("a",{href:gh(t.repo),textContent:"See the code"}))),pre));
  $("tools").append(d)});

/* Every project */
const n=r=>PROJECTS.filter(p=>p.result===r).length;
document.querySelectorAll("[data-count=all]").forEach(x=>x.textContent=PROJECTS.length);
$("tally").textContent=`${n("Works")} worked, ${n("Partly")} worked in part, ${n("Does not build")} did not build, and ${n("Untried")} built but could not be tried here. ${n("Opened")} we only opened.`;
const groups=[...new Set(PROJECTS.map(p=>p.group))];
$("g").append(el("option",{value:"",textContent:"All kinds"}),...(PROJECTS.some(isNew)?[el("option",{value:"new",textContent:"New"})]:[]),...groups.map(g=>el("option",{value:g,textContent:g})),el("option",{value:"!",textContent:"Had trouble"}));
function list(){
  const q=$("q").value.trim().toLowerCase(),g=$("g").value;
  const hits=PROJECTS.filter(p=>(!g||(g==="new"?isNew(p):g==="!"?!["Works","Opened"].includes(p.result):p.group===g))&&(!q||`${p.name} ${p.repo} ${p.text} ${p.group}`.toLowerCase().includes(q)));
  $("found").textContent=hits.length?`${hits.length} ${hits.length===1?"project":"projects"}`:"No project matches. Try a shorter word, or choose All kinds.";
  $("rows").replaceChildren(...hits.map(p=>{
    const t=el("div",{className:"t"},el("p",{textContent:p.text}));
    if(p.logs.length)t.append(el("p",{className:"logs"},"Our logs: ",...p.logs.map(f=>el("a",{href:"proof/"+f,textContent:f.split("--")[1].replace(/\.txt$/,"")}))));
    const to=addressOf(p),copy=el("a",{className:"copy",href:"/"+to,textContent:"Copy link"});copy.setAttribute("aria-label","Copy the link to "+p.name);
    copy.onclick=async ev=>{if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return;ev.preventDefault();try{await navigator.clipboard.writeText(copy.href);copy.textContent="Copied";setTimeout(()=>copy.textContent="Copy link",1800)}catch{location.href=copy.href}};
    return el("li",{id:"at-"+to},el("div",{},el("a",{className:"n",href:gh(p.repo),textContent:p.name}),...(isNew(p)?[el("span",{className:"new",textContent:"New"})]:[]),el("small",{textContent:`by ${p.repo.split("/")[0]}${p.stars===null?"":`, ${p.stars.toLocaleString("en")} ${p.stars===1?"star":"stars"}`}`}),copy),
      el("span",{className:"r"+(p.result==="Works"?" good":""),textContent:p.result}),t)}));
}
$("q").oninput=list;$("g").onchange=list;list();
// An address like /temporal-mini leads to its row.
{const row=!open&&!location.hash&&$("at-"+location.pathname.slice(1));if(row){row.classList.add("here");document.fonts.ready.then(()=>row.scrollIntoView({block:"center",behavior:"instant"}))}}

/* Submit: the page fills in a GitHub issue, and the sender posts it there.
   SUBMIT_TO is the public repo that takes the issues, as "owner/name". While it is empty,
   the page hands the sender their entry as text instead. */
const SUBMIT_TO="moyn-dev/bloody-work";
{
  const form=$("give"),f=form.elements,say=$("s-say"),box=$("s-text");
  $("s-go").textContent=SUBMIT_TO?"Continue on GitHub":"Write my entry";
  const link=v=>{v=v.trim();if(!v)return null;if(/^[\w-]+\/[\w.-]+$/.test(v)&&!/^[\w-]+\.\w/.test(v))v="github.com/"+v;if(!/^[a-z]+:/i.test(v))v="https://"+v;
    try{const u=new URL(v);return /^https?:$/.test(u.protocol)&&u.hostname.includes(".")&&!u.username?u:null}catch{return null}};
  const code=()=>{const u=link(f.repo.value);if(!u)return null;const path=u.pathname.split("/").filter(Boolean);if(path.length<2)return null;
    const [owner,name]=[path[0],path[1].replace(/\.git$/,"")];return{url:`https://${u.host}/${owner}/${name}`,slug:`${owner}/${name}`,name}};
  const mark=(id,text)=>{$(id+"-e").textContent=text;$(id).setAttribute("aria-invalid",text?"true":"false");return !text};
  const checkRepo=()=>{const c=code();if(!c)return mark("s-repo","Give the address of the repo, like github.com/you/project.");
    const had=PROJECTS.find(p=>p.repo.toLowerCase()===c.slug.toLowerCase());return mark("s-repo",had?`${had.name} is already here. Find it under “Every project we tried”.`:"")};
  const checkLine=()=>mark("s-line",f.line.value.trim()?"":"Say what it is, in a few words.");
  const checkSee=()=>mark("s-see",!f.see.value.trim()||link(f.see.value)?"":"This address does not work. Fix it or leave it empty.");
  f.repo.onblur=()=>{if(f.repo.value.trim())checkRepo()};f.see.onblur=checkSee;
  form.oninput=ev=>{
    $("p-name").textContent=code()?.name||"Your project";$("p-line").textContent=f.line.value.trim()||"Your line goes here.";$("p-verb").textContent=f.kind.value;
    const id=ev.target.id;if(id&&$(id).getAttribute("aria-invalid")==="true")({"s-repo":checkRepo,"s-line":checkLine,"s-see":checkSee})[id]?.();
    say.textContent="";box.hidden=true};
  form.onsubmit=async ev=>{
    ev.preventDefault();const ok=[checkRepo(),checkLine(),checkSee()];
    if(ok.includes(false)){form.querySelector("[aria-invalid=true]").focus();return}
    const c=code(),title=`Project: ${c.name}`,see=link(f.see.value);
    const body=[`**Code:** ${c.url}`,`**What it is:** ${f.line.value.trim()}`,`**See it run:** ${see?see.href:"nothing to open"}`,`**People can:** ${form.querySelector("[name=kind]:checked").parentElement.textContent.trim().toLowerCase()}`,`**Made by the sender, who agrees to show it:** ${f.mine.checked?"yes":"no"}`,"","Anything we should know to build it, such as the compiler version?",""].join("\n");
    if(!SUBMIT_TO){box.value=title+"\n\n"+body;box.hidden=false;box.select();
      let copied=false;try{await navigator.clipboard.writeText(box.value);copied=true}catch{}
      say.textContent=copied?"Your entry is copied. This page cannot take it yet, so keep it until submissions open.":"Here is your entry. This page cannot take it yet, so keep it until submissions open.";return}
    const to=`https://github.com/${SUBMIT_TO}/issues/new?${new URLSearchParams({title,body})}`;
    window.open(to,"_blank","noopener");
    say.replaceChildren("Your entry is waiting in a new tab. Press Create there to send it. No tab? ",el("a",{href:to,target:"_blank",rel:"noopener",textContent:"Open it on GitHub"}));
  };
}
