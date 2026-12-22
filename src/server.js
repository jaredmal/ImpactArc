import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extname, resolve } from "node:path";
import {publication} from "./publication.js";
import {guides,guidePage} from "./features.js";
import { campusMap } from "./map.js";
import { home,explore } from "./discovery.js";
import { story,profile,journal,about } from "./stories.js";
import { requestPage,library } from "./participation.js";
import { project,person } from "./catalog.js";
import { layout,page,link } from "./ui.js";
import { openStore,Invalid } from "./store.js";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const types = {".css":"text/css",".js":"text/javascript",".webp":"image/webp",".png":"image/png",".ttf":"font/ttf",".txt":"text/plain"};
function render(url,state) {
  const path=url.pathname;
  const [,section,id]=path.split("/");
  if(path==="/")return home(url,state);
  if(path==="/explore"||path==="/people")return explore(url,state);
  if(path==="/map")return campusMap(url,state);
  if(path==="/request-campus")return requestPage("campus","",url);
  if(path==="/journal")return journal();
  if(path==="/about")return about();
  if(path==="/library")return library(url,state);
  if(path==="/nominate" && state.features.spotlight)return requestPage("nominate","");
  if(path==="/share")return requestPage("share","");
  if(path!=="/"+section+"/"+id)return;
  if(section==="guides"){
    const guide=guides.find(g=>g.id===id);
    return guide&&guidePage(guide);
  }
  if(section==="people"&&person(id))return profile(person(id),url,state);
  if(section==="projects"&&project(id))return story(project(id),url,state);
  if(section==="join"&&project(id)?.role)return requestPage(section,id);
  if(section==="support"&&(project(id)||id==="impactarc"))return requestPage(section,id);
}

export function makeServer(file,env=process.env) {
  // Server-only switches. Unset and unrecognized values leave both features off.
  const features={
    spotlight:env.RESEARCHER_OF_THE_WEEK==="1",
    lastPush:env.ONE_LAST_PUSH==="1"
  };
  const seo=publication();
  const store=openStore(file);
  const rates=new Map();
  const reset=setInterval(()=>rates.clear(),60000).unref();
  const server=createServer(async(req,res)=>{
    function send(status,content,type="text/plain; charset=utf-8"){
      res.writeHead(status,{"Content-Type":type});
      res.end(content);
    }
    const json=(status,value)=>send(status,JSON.stringify(value),"application/json");
    res.setHeader("Content-Security-Policy","default-src 'self'; frame-ancestors 'self'; form-action 'self'; base-uri 'none'; object-src 'none'");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Referrer-Policy","same-origin");
    res.setHeader("Cache-Control","private, no-store");
    try {
      const url=new URL(req.url,"http://localhost");
      const key=req.headers.cookie?.match(/(?:^|;\s*)ia=([a-f0-9]{64})(?:;|$)/)?.[1]||"";
      if(req.method==="POST"&&url.pathname==="/action") {
        if(req.headers["content-type"]!=="application/json" || req.headers["x-impactarc"]!=="1" ||
           req.headers["sec-fetch-site"]==="cross-site")return json(403,{error:"Please submit on ImpactArc."});
        let raw="";
        req.setEncoding("utf8");
        for await(const chunk of req){
          raw+=chunk;
          if(raw.length>16000)return json(413,{error:"Please shorten your message."});
        }
        const fields=JSON.parse(raw);
        if(!fields || typeof fields!=="object" || Object.values(fields).some(v=>typeof v!=="string"))throw new Invalid("Invalid form.");
        if(fields.kind?.trim()==="nominate" && !features.spotlight)
          return json(404,{error:"Nominations are currently closed."});
        const auth=["login","register"].includes(fields.kind);
        const ip=req.socket.remoteAddress+":"+auth;
        rates.set(ip,(rates.get(ip)||0)+1);
        if(rates.get(ip)>(auth?10:100))return json(429,{error:"Pause a minute and try again."});
        const result=await store.act(key,fields);
        if(result.key!==undefined)res.setHeader("Set-Cookie",`ia=${result.key}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${result.key?2592000:0}${process.env.COOKIE_SECURE==="1"?"; Secure":""}`);
        return json(200,{message:result.message});
      }
      if(url.pathname==="/action"||!["GET","HEAD"].includes(req.method))return send(405,"Method not allowed");
      if(/^\/(?:assets\/[\w.-]+|styles\.css|client\.js)$/.test(url.pathname)){
        const type=types[extname(url.pathname)];
        if(!type)return send(404,"Missing file");
        const data=await readFile(resolve(root,url.pathname.slice(1)));
        res.setHeader("Cache-Control","public, no-cache");
        return send(200,data,type);
      }
      if(url.pathname==="/robots.txt")return send(200,seo.robots);
      if(url.pathname==="/sitemap.xml")return send(200,seo.sitemap,"application/xml; charset=utf-8");
      const state=store.state(key);
      state.features=features;
      if(url.pathname==="/")state.popular=store.rising();
      const result=render(url,state);
      send(result?200:404,layout(result||page("Not found",`<section class="empty"><h1>Page not found.</h1>${link("/explore","Explore projects")}</section>`),seo.metadata(url,result),state.matches.length),"text/html; charset=utf-8");
    }catch(error){
      if(error instanceof Invalid)return json(400,{error:error.message});
      if(error instanceof SyntaxError)return json(400,{error:"Invalid input."});
      if(error.code==="ENOENT")return send(404,"Missing file");
      console.error("ImpactArc request failed",error.code||error.name);
      json(500,{error:"Couldn’t complete that request. Try again."});
    }
  });
  server.on("close",()=>{clearInterval(reset);store.db.close();});
  return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const arg=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null;
  const port=Number(arg("--port")||process.env.PORT||4173);
  const host=arg("--host")||process.env.HOST||"127.0.0.1";
  makeServer().listen(port,host,()=>console.log(`ImpactArc running at http://${host}:${port}`));
}
