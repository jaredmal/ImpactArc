import {portrait} from "./avatars.js";
import {esc} from "./ui.js";
import {project,person,projects,people,issue} from "./catalog.js";
import {guides} from "./features.js";

const routes=new Set(["/","/about","/journal","/people","/explore","/map",
  ...projects.map(p=>"/projects/"+p.id),...people.map(p=>"/people/"+p.id),...guides.map(g=>"/guides/"+g.id)]);
const preview='<meta name="robots" content="noindex,nofollow">';

// Never trust the incoming Host header for absolute URLs. The pilot is closed by default.
export function publication(origin=process.env.PUBLIC_ORIGIN,approved=process.env.REVIEWED_PATHS||""){
  const configured=origin?new URL(origin):null;
  if(configured && (configured.protocol!=="https:" || configured.href!==configured.origin+"/"))throw Error("Set PUBLIC_ORIGIN to an HTTPS origin without a path.");
  const base=configured?.origin||"http://127.0.0.1:4173";
  const allowed=new Set(configured?approved.split(",").map(p=>p.trim()).filter(p=>routes.has(p)):[]);
  function metadata(url,result){
    const path=url.pathname;
    if(!result||!routes.has(path))return preview;
    // Keep search terms, filtered result pages and private account data out of metadata.
    if(url.search && ["/explore","/people","/map"].includes(path))return preview;
    const [,section,id]=path.split("/");
    const g=section==="guides"&&guides.find(item=>item.id===id);
    const a=section==="people"&&person(id);
    const p=section==="projects"&&project(id);
    const image=a||p||project(g?.work||({"/journal":issue.lead,"/about":"farm","/people":"music","/map":"streets","/":"space"})[path]||"hand");
    const photo=a&&portrait(a);
    const src=base+(a?photo||"/assets/people-preview.png":"/assets/"+image.id+".webp");
    const alt=a&&!photo?"ImpactArc people · Research patterns":image.alt||image.name;
    const canonical=base+path;
    const title=result.title+" · ImpactArc";
    const type=a?"profile":g?"article":"website";
    const schema={"@context":"https://schema.org","@type":a?"ProfilePage":g?"Article":"WebPage",
      name:result.title,url:canonical,description:result.description,...(a&&!photo?{}:{image:src})};
    if(a)schema.mainEntity={"@type":"Person",name:a.name,url:canonical,...(photo?{image:src}:{})};
    if(g)Object.assign(schema,{headline:g.title,author:{"@type":"Organization",name:"ImpactArc",url:base+"/about"}});
    return `${allowed.has(path)?'<meta name="robots" content="index,follow,max-image-preview:large">':preview}
      <link rel="canonical" href="${esc(canonical)}">
      <meta property="og:site_name" content="ImpactArc">
      <meta property="og:title" content="${esc(title)}">
      <meta property="og:description" content="${esc(result.description)}">
      <meta property="og:type" content="${type}">
      <meta property="og:url" content="${esc(canonical)}">
      <meta property="og:image" content="${esc(src)}">
      <meta property="og:image:alt" content="${esc(alt)}">
      <meta name="twitter:card" content="summary_large_image">
      <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<","\\u003c")}</script>`;
  }
  const robots="User-agent: *\nAllow: /\n"+(allowed.size?"Sitemap: "+base+"/sitemap.xml\n":"");
  const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...allowed].sort().map(path=>`<url><loc>${esc(base+path)}</loc></url>`).join("\n")}
</urlset>`;
  return {robots,sitemap,metadata};
}
