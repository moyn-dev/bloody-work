/* On a phone, a stack of cards: right for love, left for not. It uses what site.js set up.
   A pick is kept on the phone first and then sent, so a vote made without a connection is not lost. */
if(onPhone()){
  const TEN=10,KEY="bloody-work";
  const deck=$("deck"),pile=$("d-pile"),ask=$("d-ask"),acts=$("d-acts"),say=$("d-say"),undo=$("d-undo"),end=$("d-end");
  const fresh=()=>({phone:crypto.randomUUID(),picks:{},unsent:{},told:false});
  let me;try{me=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(!me?.phone||!me.picks||!me.unsent)me=fresh();
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(me))}catch{}};

  /* Votes. One at a time and in order; what the server did not take stays for later. */
  let sending=null,again;
  async function sendAll(){
    for(const id of Object.keys(me.unsent)){
      const word=me.unsent[id];let r;
      try{r=await fetch("/api/vote",{method:"POST",body:`${me.phone} ${id} ${word}`})}catch{return}
      // A vote the rules refuse will not get better by waiting.
      if(!r.ok&&r.status!==400){clearTimeout(again);again=setTimeout(send,65000);return}
      if(me.unsent[id]===word)delete me.unsent[id];
      keep()}
    if(say.textContent.startsWith("Not counted"))say.textContent="Counted now."
  }
  const send=()=>sending=(sending??Promise.resolve()).then(sendAll);
  const vote=(id,word)=>{if(word==="undo")delete me.picks[id];else me.picks[id]=word;me.unsent[id]=word;keep();return send()};
  addEventListener("online",send);if(Object.keys(me.unsent).length)send();

  /* The leading piece first, then a mix, and what needs a big screen last. */
  const rank=p=>p.lead?-1:p.big?1:0;
  let left=PIECES.filter(p=>!me.picks[p.id]).map(p=>[rank(p),Math.random(),p]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  let done=[],round=0,top=null,busy=false,seen=false,played=null;
  const thrifty=calm.matches||navigator.connection?.saveData;

  function card(p){
    const pic=el("span",{className:"pic"},el("img",{src:"img/"+p.img,alt:p.alt,draggable:false,decoding:"async"}),el("span",{className:"verb "+p.kind,textContent:VERBS[p.kind]}));
    const c=el("button",{type:"button",className:"card"},pic,el("b",{textContent:p.name}),el("span",{className:"what",textContent:p.line+(p.big?" Better on a big screen.":"")}),
      el("span",{className:"word love",ariaHidden:"true",textContent:"Love it"}),el("span",{className:"word pass",ariaHidden:"true",textContent:"Not for me"}));
    c.dataset.open=p.id;return c}
  const wide=()=>pile.clientWidth||320;
  // How far the card is pulled decides how much of the word shows.
  function pull(c,x,y=0){
    const far=Math.min(Math.abs(x)/(wide()*.28),1);
    c.style.transform=x||y?`translate(${x}px,${y}px) rotate(${x/24}deg)`:"";
    for(const [w,on] of [[".love",x>0],[".pass",x<0]]){const s=c.querySelector(w).style;s.opacity=on?Math.min(far*1.6,1):0;s.transform=`scale(${.55+.45*far})`}
    c.classList.toggle("sure",far===1)}
  function film(){
    const p=left[0];if(!top||!p?.video||thrifty)return;
    let v=top.querySelector("video");
    if(!seen||viewer.open){v?.pause();return}
    if(!v){v=el("video",{src:"img/"+p.video,muted:true,loop:true,playsInline:true});v.setAttribute("aria-hidden","true");if(p.bars)v.style.transform=`scale(${p.bars})`;v.onplaying=()=>v.classList.add("on");top.querySelector("img").after(v)}
    v.play().catch(()=>{})}
  function lay(){
    const on=round<TEN&&left.length>0;
    pile.hidden=acts.hidden=!on;end.hidden=on;
    ask.textContent=on?"What do you like?":left.length?"Ten down":"That was all of them";
    if(!on){top=null;pile.replaceChildren();results();return}
    top=card(left[0]);const under=left[1]&&round<TEN-1?card(left[1]):null;
    if(under){under.classList.add("under");under.inert=true}
    pile.replaceChildren(...(under?[under,top]:[top]));
    if(left[2])new Image().src="img/"+left[2].img;
    film()}

  async function swipe(word,from=0){
    if(busy||!top)return;busy=true;stopHint();
    const p=left[0],c=top,way=word==="like"?1:-1;
    if(!calm.matches){
      pull(c,from||way*wide()*.3);const at=c.style.transform;
      await c.animate([{transform:at},{transform:`translate(${way*(innerWidth+80)}px,30px) rotate(${way*20}deg)`}],{duration:from?200:340,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{})}
    left.shift();done.push(p);round++;busy=false;
    undo.hidden=false;say.textContent="";
    const sent=vote(p.id,word);lay();await sent;
    if(done.at(-1)!==p||me.picks[p.id]!==word)return;
    if(me.unsent[p.id])say.textContent="Not counted yet. We will send it later.";
    else if(!me.told){me.told=true;keep();say.textContent="Counted. It helps others find the good ones."}}
  $("d-love").onclick=()=>swipe("like");$("d-pass").onclick=()=>swipe("pass");
  undo.onclick=()=>{
    if(busy||!done.length)return;
    const p=done.pop(),way=me.picks[p.id]==="like"?1:-1;left.unshift(p);round=Math.max(0,round-1);
    undo.hidden=!done.length;say.textContent="";vote(p.id,"undo");lay();
    if(!calm.matches)top.animate([{transform:`translate(${way*innerWidth}px,30px) rotate(${way*20}deg)`},{transform:"none"}],{duration:320,easing:"cubic-bezier(.2,.8,.3,1)"})};

  /* The finger */
  let grip=null,dragged=false;
  pile.addEventListener("pointerdown",ev=>{
    dragged=false;if(busy||!top||!ev.isPrimary||ev.button||!top.contains(ev.target))return;
    stopHint();grip={id:ev.pointerId,x:ev.clientX,y:ev.clientY,on:false,dx:0,v:0,at:ev.timeStamp}});
  pile.addEventListener("pointermove",ev=>{
    if(!grip||ev.pointerId!==grip.id)return;
    const dx=ev.clientX-grip.x,dy=ev.clientY-grip.y;
    if(!grip.on){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;grip.on=dragged=true;top.classList.add("held");try{pile.setPointerCapture(grip.id)}catch{}}
    const dt=Math.max(ev.timeStamp-grip.at,1);grip.v=grip.v*.6+(dx-grip.dx)/dt*.4;grip.dx=dx;grip.at=ev.timeStamp;
    pull(top,dx,Math.max(-40,Math.min(40,dy*.3)))});
  const drop=ev=>{
    if(!grip||ev.pointerId!==grip.id)return;const g=grip;grip=null;if(!g.on)return;
    top.classList.remove("held");
    const v=ev.timeStamp-g.at>90?0:g.v,far=Math.abs(g.dx)>wide()*.28,flick=Math.abs(v)>.55&&Math.abs(g.dx)>36&&v*g.dx>0;
    if(ev.type==="pointerup"&&(far||flick))swipe(g.dx>0?"like":"pass",g.dx);else pull(top,0)};
  pile.addEventListener("pointerup",drop);pile.addEventListener("pointercancel",drop);
  // The click at the end of a pull must not open the piece.
  pile.addEventListener("click",ev=>{if(dragged||busy){ev.stopPropagation();ev.preventDefault();dragged=false}else played=left[0]?.id},true);
  pile.addEventListener("dragstart",ev=>ev.preventDefault());

  /* Back from a piece, the question is about that piece. */
  new MutationObserver(()=>{
    film();if(viewer.open||!played)return;
    if(played===left[0]?.id&&top){ask.textContent="Did you like it?";setTimeout(()=>top?.focus({preventScroll:true}))}
    played=null}).observe(viewer,{attributes:true,attributeFilter:["open"]});

  /* Until the first swipe, the first card shows the way: it leans right, then left. */
  let hint=0,hinted=calm.matches||Object.keys(me.picks).length>0;
  function stopHint(){hinted=true;if(!hint)return;cancelAnimationFrame(hint);hint=0;if(top){top.classList.remove("held");pull(top,0)}}
  function showHint(){
    if(hinted||!top)return;hinted=true;const from=performance.now()+500,c=top;c.classList.add("held");
    const lean=t=>t<=0||t>=1?0:Math.sin(Math.PI*Math.min(t/.3,1,(1-t)/.3)/2)**2;
    const go=now=>{const t=(now-from)/1000;if(t>3){stopHint();return}pull(c,wide()*.27*(lean(t/1.4)-lean((t-1.5)/1.4)));hint=requestAnimationFrame(go)};
    hint=requestAnimationFrame(go)}
  new IntersectionObserver(([x])=>{seen=x.isIntersecting;film();if(x.intersectionRatio>.75)showHint();else if(hint&&!seen)stopHint()},{threshold:[0,.76]}).observe(pile);

  /* After ten: what you loved, and what others did. */
  const row=(name,list,note)=>el("div",{},el("h3",{textContent:name}),el("div",{className:"few"},...list.map(p=>{
    const b=el("button",{type:"button"},el("img",{src:"img/"+p.img,alt:"",loading:"lazy"}),el("span",{textContent:p.name}));
    if(note)b.append(el("small",{textContent:note(p)}));b.dataset.open=p.id;return b})));
  async function results(){
    const mine=PIECES.filter(p=>me.picks[p.id]==="like"),last=done.filter(p=>me.picks[p.id]==="like").slice(-round||undefined),show=(last.length?last:mine).slice(-6);
    const yours=show.length?row("You loved these",show):el("p",{textContent:"None of them won you over so far."});
    const box=$("d-found");box.replaceChildren(yours);
    $("d-more").hidden=!left.length;$("d-more").textContent=left.length<TEN?`The last ${left.length}`:"Ten more";
    const all=await getLoves();if(end.hidden||!all||box.firstChild!==yours)return;
    const others=p=>(all[p.id]||0)-(me.picks[p.id]==="like"?1:0);
    const best=PIECES.filter(p=>others(p)>0).sort((a,b)=>others(b)-others(a)).slice(0,3);
    box.append(best.length?row("Others loved these",best,p=>`${others(p)} ${others(p)===1?"person":"people"}`):el("p",{textContent:"You are among the first to vote."}))}
  $("d-more").onclick=()=>{round=0;lay();deck.scrollIntoView({behavior:calm.matches?"auto":"smooth"})};
  $("d-all").onclick=()=>$("work").scrollIntoView({behavior:calm.matches?"auto":"smooth"});

  deck.hidden=false;if(!left.length)round=TEN;lay();
}
