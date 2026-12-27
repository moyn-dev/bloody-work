// Writes one small page for each entry, so that every entry has an address of its own
// and a shared link shows its own title, text and picture. Wrangler runs this before it publishes.
import fs from "node:fs";
const at=f=>new URL("public/"+f,import.meta.url);
const read=f=>fs.readFileSync(at(f),"utf8");
const {PROJECTS,PIECES,addressOf}=new Function(read("projects.js")+read("pieces.js")+";return{PROJECTS,PIECES,addressOf}")();
const home=read("index.html"),site="https://bloody.work/";
const safe=s=>s.replaceAll("\u00ad","").replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const put=(html,from,to)=>{if(html.split(from).length!==2)throw new Error("index.html should hold this once: "+from);return html.replace(from,()=>to)};
const tag=(html,key,value)=>{const m=html.match(new RegExp(`<meta (?:name|property)="${key}" content="[^"]*">`,"g"));if(m?.length!==1)throw new Error("index.html should hold one "+key);return put(html,m[0],m[0].replace(/content="[^"]*"/,()=>`content="${safe(value)}"`))};
const made=new Set();
function page(name,title,text,picture,alt){
  if(made.has(name)||!/^[a-z0-9-]+$/.test(name)||["index","404"].includes(name)||(fs.existsSync(at(name))))throw new Error("This address is taken or not usable: "+name);
  made.add(name);
  let h=put(home,home.match(/<title>.*<\/title>/)[0],`<title>${safe(title)}: Bloody Work</title>`);
  h=put(h,`<link rel="canonical" href="${site}">`,`<link rel="canonical" href="${site+name}">`);
  for(const [k,v] of [["description",text],["og:title",title],["og:description",text],["og:url",site+name]])h=tag(h,k,v);
  if(picture){h=tag(h,"og:image",site+picture);h=tag(h,"og:image:alt",alt)}
  fs.writeFileSync(at(name+".html"),h);
}
const DO={play:"Play it right here.",film:"Watch it here.",still:"See it here.",away:"See it here, play it at the source.",drawn:"We tried it."};
for(const p of PIECES){
  const picture=`img/share/${p.id}.jpg`;if(!fs.existsSync(at(picture)))throw new Error("No share picture: "+picture+" (see README.md)");
  page(p.id,p.name,`${p.line} ${DO[p.kind]}`,picture,p.alt);
}
for(const p of PROJECTS){const a=addressOf(p);if(!made.has(a))page(a,p.name,p.text)}
for(const f of fs.readdirSync(at(".")))if(f.endsWith(".html")&&!["index.html","404.html"].includes(f)&&!made.has(f.slice(0,-5)))fs.unlinkSync(at(f));
// The votes count only for these names.
fs.writeFileSync(new URL("worker/known.js",import.meta.url),"export default "+JSON.stringify(PIECES.map(p=>p.id+"\n").join(""))+";\n");
console.log(`${made.size} pages`);
