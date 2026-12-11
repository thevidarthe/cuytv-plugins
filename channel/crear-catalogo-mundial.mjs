import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {isIP} from "node:net";

const [sources, channel] = process.argv.slice(2);
if (fs.existsSync(path.join(channel,"android-community-v5.source.json"))) throw Error("Genera la propuesta en un directorio de preparación con el índice v4. El canal v5 ya existe.");
const read = f => JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""));
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const index = read(path.join(channel,"android-community-v4.source.json"));
index.revision = 1;
const names = new Intl.DisplayNames(["es"],{type:"region"});
const groups = new Map();
function pack(country) {
    if (!groups.has(country)) groups.set(country,new Map());
    return groups.get(country);
}
function address(value) {
    try {
        const u=new URL(value);
        if (u.protocol!=="https:" || u.username || u.password || u.hash || isIP(u.hostname) || !u.hostname.includes(".") ||
            /(^|\.)(localhost|local|test|internal)$/.test(u.hostname) || Array.from(u.searchParams.keys()).some(k=>/token|auth|pass|key|sign|expir/i.test(k))) return null;
        return u.href;
    } catch { return null; }
}
function add(cc, title, kind, url) {
    if(!/^[A-Z]{2}$/.test(cc)||!title?.trim()||!url) return;
    const g=pack(cc);
    const id=hash(kind+"|"+url).slice(0,24);
    if(!g.has(id)) g.set(id,{id,title:title.trim().slice(0,116),kind,videoUrl:url,credit:title.trim().slice(0,116),genres:[names.of(cc)+(kind==="channel"?" · TV":" · Radio")]});
}
const channels=new Map(read(path.join(sources,"channels.json")).map(c=>[c.id,c]));
for(const s of read(path.join(sources,"streams.json"))){
    const c=channels.get(s.channel), url=address(s.url);
    if(!c || c.closed || c.is_nsfw || s.user_agent || s.referrer || !url || !new URL(url).pathname.toLowerCase().endsWith(".m3u8"))continue;
    add(c.country,c.name,"channel",url);
}
const radioFiles=fs.readdirSync(sources).filter(f=>/^radio-[A-Z]{2}\.json$/.test(f));
for(const file of radioFiles){
    for(const s of read(path.join(sources,file))){
        if(s.lastcheckok===1 && !s.ssl_error && ["MP3","AAC","AAC+","OGG","VORBIS","OPUS","FLAC"].includes(s.codec))add(s.countrycode,s.name,"radio",address(s.url_resolved));
    }
}
function catalog(plugin,items){
    const file=path.join(channel,"catalogs",plugin.id,plugin.version+".json");
    const bytes=JSON.stringify({items})+"\n";
    fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);
    index.plugins.push({...plugin,catalogSha256:hash(bytes)});
}
const movies=new Map();
for(const f of ["movie","popular"]){
 for(const row of read(path.join(sources,f+".json")).rows){
    for(const item of row.items){
        const url=item.ref?.split("|")[1];
        if(!url?.startsWith("https://verpelis.gratis/peliculas/")||movies.has(url))continue;
        movies.set(url,{id:hash(url).slice(0,24),title:item.title,kind:"movie",credit:"VerPelis",genres:[row.title],videoUrl:url});
    }
 }
}
catalog({id:"cuytv-plugin-verpelis",kind:"verpelis",name:"VerPelis",description:"Películas del catálogo de Xuper. Elige un título y un servidor para reproducirlo con el resolver.",version:"0.1.0",aliases:["Xuper","Películas"]},[...movies.values()].slice(0,18));
let tv=0,radios=0;
for(const [cc,map] of [...groups].sort(([a],[b])=>names.of(a).localeCompare(names.of(b),"es"))){
 const items=[...map.values()];tv+=items.filter(i=>i.kind==="channel").length;radios+=items.filter(i=>i.kind==="radio").length;
 for(let i=0;i<items.length;i+=450){
    const chunk=items.slice(i,i+450),part=1+i/450;
    catalog({id:"cuytv-plugin-mundo-"+cc.toLowerCase()+(part===1?"":"-"+part),kind:"worldBroadcast",name:names.of(cc)+(items.length>450?" · "+part:""),version:"0.1.0",aliases:[cc,"TV","Radio","Internacional"],description:chunk.filter(x=>x.kind==="channel").length+" señales de TV y "+chunk.filter(x=>x.kind==="radio").length+" emisoras de "+names.of(cc)+"."},chunk);
 }
}
fs.writeFileSync(path.join(channel,"android-community-v5.source.json"),JSON.stringify(index,null,2)+"\n");
console.log({territorios:groups.size,tv,radios,peliculas:movies.size,paquetes:index.plugins.length});
