// Writes one small page for each entry, so that every entry has an address of its own
// and a shared link shows its own title, text and picture. Also writes the news page, its feed, and llms.txt for agents. Wrangler runs this before it publishes.
import fs from "node:fs";
const at=f=>new URL("public/"+f,import.meta.url);
const read=f=>fs.readFileSync(at(f),"utf8");
// What the studio committed: one file for each project in entries/. They go on top of projects.js, as entries.js.
{
  const dir=new URL("entries/",import.meta.url),list=[];
  for(const f of fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith(".json")).sort():[]){
    const e=JSON.parse(fs.readFileSync(new URL(f,dir),"utf8")),logs=Object.keys(e.proof).reverse();
    for(const k of ["repo","name","group","result","text"])if(typeof e[k]!=="string"||!e[k])throw new Error(`entries/${f} has no ${k}`);
    for(const l of logs){if(!/^[a-z0-9-]+\.txt$/.test(l))throw new Error(`entries/${f} names a log that can't be: ${l}`);fs.writeFileSync(at("proof/"+l),e.proof[l])}
    const {repo,name,group,result,text,added}=e,stars=Number.isInteger(e.stars)&&{stars:e.stars},entry={repo,name,group,result,text,...stars,...(added&&{added}),logs};
    entry.news={at:e.tried,line:`${(e.line||text).replace(/\.$/,"")}. ${{Works:"We tried it, and it works.",Partly:"We tried it, and it works in part.",Untried:"We could not try it ourselves.","Does not build":"It did not build for us."}[result]??""}`.trim(),issue:+(e.issue?.match(/\d+$/)?.[0]??0)};
    const id=name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),img=e.picture?.file;
    // The studio puts the picture into public/img before it commits the entry.
    if(img&&/^[a-z0-9-]+\.png$/.test(img)&&fs.existsSync(at("img/"+img))){
      const b=fs.readFileSync(at("img/"+img));
      entry.piece={id,...(added&&{added}),topics:"build",kind:"still",name,by:repo.split("/")[0],repo,img,ar:b.readUInt32BE(16)/b.readUInt32BE(20),alt:e.picture.alt,line:e.line||text,did:text}}
    list.push(entry)}
  fs.writeFileSync(at("entries.js"),`// Written by pages.mjs from entries/.
const SENT=[]; // their lines in the news; news.js puts them in order
for(const {piece,news,...e} of ${JSON.stringify(list)}){
  const had=PROJECTS.find(p=>p.repo.toLowerCase()===e.repo.toLowerCase());
  if(had)Object.assign(had,e,{repo:had.repo,added:had.added,logs:[...new Set([...e.logs,...had.logs])]});else PROJECTS.push({stars:null,...e}); // null: nobody counted them
  if(news.at)SENT.push({id:"sent-"+addressOf(e),at:had?news.at:e.added||news.at,to:addressOf(had||e),name:e.name+(had?", tried again":" comes in"),text:news.line,issue:news.issue});
  if(piece&&!PIECES.some(p=>p.repo.toLowerCase()===e.repo.toLowerCase()))PIECES.push(piece)}
`)}
const {PROJECTS,PIECES,NEWS,addressOf}=new Function(read("projects.js")+read("pieces.js")+read("entries.js")+read("news.js")+";return{PROJECTS,PIECES,NEWS,addressOf}")();
const home=read("index.html"),site="https://bloody.work/";
const safe=s=>s.replaceAll("\u00ad","").replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const put=(html,from,to)=>{if(html.split(from).length!==2)throw new Error("index.html should hold this once: "+from);return html.replace(from,()=>to)};
const tag=(html,key,value)=>{const m=html.match(new RegExp(`<meta (?:name|property)="${key}" content="[^"]*">`,"g"));if(m?.length!==1)throw new Error("index.html should hold one "+key);return put(html,m[0],m[0].replace(/content="[^"]*"/,()=>`content="${safe(value)}"`))};
const made=new Set();
function page(name,title,text,picture,alt){
  if(made.has(name)||!/^[a-z0-9-]+$/.test(name)||["index","404","news"].includes(name)||(fs.existsSync(at(name))))throw new Error("This address is taken or not usable: "+name);
  made.add(name);
  let h=put(home,home.match(/<title>.*<\/title>/)[0],`<title>${safe(title)}: Bloody Work</title>`);
  h=put(h,`<link rel="canonical" href="${site}">`,`<link rel="canonical" href="${site+name}">`);
  for(const [k,v] of [["description",text],["og:title",title],["og:description",text],["og:url",site+name]])h=tag(h,k,v);
  if(picture){h=tag(h,"og:image",site+picture);h=tag(h,"og:image:alt",alt)}
  fs.writeFileSync(at(name+".html"),h);
}
const DO={play:"Play it right here.",film:"Watch it here.",still:"See it here.",away:"See it here, play it at the source.",drawn:"We tried it."};
for(const p of PIECES){
  // Entries from the studio have no share picture of their own, so a link shows the picture itself.
  let picture=`img/share/${p.id}.jpg`;if(!fs.existsSync(at(picture))&&/\.png$/.test(p.img))picture="img/"+p.img;
  if(!fs.existsSync(at(picture)))throw new Error("No share picture: "+picture+" (see README.md)");
  page(p.id,p.name,`${p.line} ${DO[p.kind]}`,picture,p.alt);
}
for(const p of PROJECTS){const a=addressOf(p);if(!made.has(a))page(a,p.name,p.text)}

/* The news: a page by day, and a feed. */
{
  const ids=new Set(),piece=id=>{const p=PIECES.find(p=>p.id===id);if(!p)throw new Error("The news shows an unknown piece: "+id);return p};
  let before=Infinity;
  for(const n of NEWS){
    const t=Date.parse(n.at);
    if(!/^[a-z0-9-]+$/.test(n.id)||ids.has(n.id))throw new Error("This news needs an id of its own: "+n.id);
    if(!(t<=before))throw new Error("The news is not in order, or has no date: "+n.id);
    if(n.to&&!made.has(n.to))throw new Error("The news leads to an unknown page: "+n.to);
    ids.add(n.id);before=t}
  const pictures=n=>(n.show??(n.to&&PIECES.some(p=>p.id===n.to)?[n.to]:[])).map(piece);
  const img=(p,lazy)=>`<img src="img/${p.img}" alt="${safe(p.alt)}"${lazy?' loading="lazy"':""} decoding="async">`;
  const item=(n,i)=>{
    const pics=n.fix?[]:pictures(n),words=`<h3>${n.to?`<a href="/${n.to}">${safe(n.name)}</a>`:safe(n.name)}</h3><p>${safe(n.text)}</p>`;
    const kind=n.fix?"fix":pics.length>1?"many":!pics.length?"plain":n.big?"large":"small";
    if(kind==="many")return `<article class="${kind}" id="${n.id}">${words}<div class="strip">${pics.map(p=>`<a href="/${p.id}" aria-label="${safe(p.name)}">${img(p,i>1)}</a>`).join("")}</div></article>`;
    return `<article class="${kind}" id="${n.id}">${pics.length?img(pics[0],i>1):""}<div>${words}</div></article>`};
  const day=n=>n.at.slice(0,10),days=[...new Set(NEWS.map(day))];
  const say=(d,o)=>new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",...o}).format(new Date(d));
  const text="What came in, what we tried again, and what we got wrong.";
  let h=home.slice(0,home.indexOf("<body>"));
  h=put(h,h.match(/<title>.*<\/title>/)[0],"<title>Fresh blood: news from Bloody Work</title>");
  h=put(h,`<link rel="canonical" href="${site}">`,`<link rel="canonical" href="${site}news">`);
  for(const [k,v] of [["description",text],["theme-color","#f3c9c4"],["og:title","Fresh blood: news from Bloody Work"],["og:description",text],["og:url",site+"news"]])h=tag(h,k,v);
  fs.writeFileSync(at("news.html"),h+`<body class="news">
<header><a class="home" href="/">Bloody Work</a><h1>Fresh blood</h1><div><p>${text}</p><a href="/feed.xml">Follow by RSS</a></div></header>
<main>
${days.map(d=>`<section class="day"><h2><time datetime="${d}">${say(d,{day:"numeric",month:"long"})}</time> <small>${say(d,{weekday:"long"})}</small></h2><div class="items">
${NEWS.map((n,i)=>day(n)===d?item(n,i)+"\n":"").join("")}</div></section>`).join("\n")}
<p class="end">Built something in Blood? <a href="/#submit">Submit it</a>, and it turns up here.</p>
</main>
</body>
</html>
`);
  made.add("news");
  const link=n=>`${site}news#${n.id}`;
  fs.writeFileSync(at("feed.xml"),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Bloody Work: fresh blood</title><link>${site}news</link><description>${text}</description><language>en</language><lastBuildDate>${new Date(NEWS[0].at).toUTCString()}</lastBuildDate><atom:link href="${site}feed.xml" rel="self" type="application/rss+xml"/>
${NEWS.slice(0,40).map(n=>{const p=pictures(n)[0];return `<item><title>${safe(n.name)}</title><link>${link(n)}</link><guid>${link(n)}</guid><pubDate>${new Date(n.at).toUTCString()}</pubDate><description>${safe(`${p&&!n.fix?`<p><img src="${site}img/${p.img}" alt="${safe(p.alt)}"></p>`:""}<p>${safe(n.text)}${n.to?` <a href="${site+n.to}">See it</a>`:""}</p>`)}</description></item>`}).join("\n")}
</channel></rss>
`);
}

/* The whole site as plain text, for agents (llmstxt.org). */
{
  const plain=s=>s.replaceAll("\u00ad",""),count=r=>PROJECTS.filter(p=>p.result===r).length;
  const line=p=>{
    const mine=PIECES.filter(x=>x.repo===p.repo),logs=p.logs.map(f=>`[${f.split("--")[1].replace(/\.txt$/,"")}](${site}proof/${f})`);
    return `- [${plain(p.name)}](${site+addressOf(p)}): ${p.result}. ${plain(p.text)} Code: https://github.com/${p.repo}${mine.some(x=>x.kind==="play")?" Plays in the browser.":""}${logs.length?` Logs: ${logs.join(", ")}`:""}`};
  fs.writeFileSync(at("llms.txt"),`# Bloody Work

> A gallery of what people build in Blood, a new programming language (https://blood-lang.org). We tried ${PROJECTS.length} projects by hand and wrote down what happened, good or bad. We are not part of the Blood project.

What the results mean:

- Works (${count("Works")}): we ran it and it did its job, within the limits each entry names.
- Partly (${count("Partly")}): some of it worked. The entry says what did not.
- Opened (${count("Opened")}): we ran the author's own build in a browser and built nothing.
- Untried (${count("Untried")}): it builds, but we could not try it in our sandbox.
- Does not build (${count("Does not build")}): it did not build on our Mac.

Before you rely on a project: Blood changes quickly, and each project needs its own version of the compiler, so check its README. Our results hold for the day we tried it. Read its licence too, as some projects have none.

## News

${NEWS.slice(0,10).map(n=>`- ${n.at.slice(0,10)}: [${plain(n.name)}](${site}news#${n.id}). ${plain(n.text)}`).join("\n")}

${[...new Set(PROJECTS.map(p=>p.group))].map(g=>`## ${g}\n\n${PROJECTS.filter(p=>p.group===g).map(line).join("\n")}`).join("\n\n")}

## Send in a project

Only send in a project for a person who asked you to. Open an issue at https://github.com/moyn-dev/bloody-work/issues/new with the title "Project: NAME" and these lines:

- **Code:** the address of the repo
- **What it is:** one line, 80 characters at most
- **See it run:** a page or a film, or "nothing to open"
- **Made by the sender, who agrees to show it:** yes or no
- How to build it, with the version of the compiler

To have a project tried again, open an issue that says what changed.

## Optional

- [All news](${site}news): by day
- [News feed](${site}feed.xml): RSS
- [Code of this site](https://github.com/moyn-dev/bloody-work): with the lists as data, in public/projects.js and public/pieces.js
`);
}
for(const f of fs.readdirSync(at(".")))if(f.endsWith(".html")&&!["index.html","404.html"].includes(f)&&!made.has(f.slice(0,-5)))fs.unlinkSync(at(f));
// The votes count only for these names.
fs.writeFileSync(new URL("worker/known.js",import.meta.url),"export default "+JSON.stringify(PIECES.map(p=>p.id+"\n").join(""))+";\n");
console.log(`${made.size} pages`);
