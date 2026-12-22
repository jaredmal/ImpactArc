import {paths} from "./icons.js";
import {person, campus} from "./catalog.js";

export const esc = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;")
  .replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
export const go = icon("ArrowUpRight");
export const img = (item,cls="",lazy=false) => `<img class="${cls}" src="/assets/${item.id}.webp" alt="${esc(item.alt||item.name)}" width="620" height="620" ${lazy?'loading="lazy"':""}>`;
export const link = (href,label) => `<a class="link" href="${esc(href)}">${esc(label)} ${go}</a>`;
export const page = (title,body,section="",description="Discover university projects, student opportunities and the people behind research at Illinois.") => ({title,body,section,description});
export const date = iso => new Date(iso+"T12:00:00Z").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
export function mark(state,target,kind="follow",compact=false){
  const save=kind==="save", on=(save?state.saved:state.following).includes(target);
  const name=save?(on?"Saved":"Save"):(on?"Following":"Follow");
  return `<button type="button" class="mark ${compact?'compact':''}" data-kind="${kind}" data-id="${target}" aria-label="${name}" aria-pressed="${on}">${save?icon("Bookmark"):icon("Plus")+icon("Check")}<span>${name}</span></button>`;
}
export function card(p,state,context="",lazy=false){
  return `<article class="card">
  <a href="/projects/${p.id}${esc(context)}">${img(p,"art",lazy)}
  <div class="card-info"><small>${p.topic}</small><h3>${p.title}</h3>
  <div class="meta">UIUC${p.role?" · Open role":""}</div>
  <p class="summary">${p.intro} ${p.role?p.role+" · "+p.time:""}</p></div></a>
  ${mark(state,p.id,"save",true)}</article>`;
}
export const personCard = (p,state,context="") => `<article class="card"><a href="/people/${p.id}${esc(context)}">${img(p,"art")}<div class="card-info"><small>${p.role}</small><h3>${p.name}</h3><div class="meta">${p.field}</div><p class="summary">${p.question}</p></div></a>${mark(state,p.id,"follow",true)}</article>`;
export function byline(id){
  const a=person(id);
  return `<a class="byline" href="/people/${a.id}">${img(a)}<span><strong>${a.name} ${go}</strong><br>${campus}</span></a>`;
}
export const update = p => `<a class="row" href="/projects/${p.id}#updates">${img(p,"thumb",true)}<div><small>${date(p.date)}</small><h3>${p.update}</h3><p>${p.title}</p></div>${go}</a>`;
const brand = `<a href="/" class="brand"><img src="/assets/mark.png" alt="" width="84" height="53">ImpactArc</a>`;
export function layout({title,body,section,description}){
  const nav = [["/explore","Explore"],["/people","People"],["/journal","Journal"],["/about","About"]]
    .map(([path,name])=>`<a ${section===name?'aria-current="page"':""} href="${path}">${name}</a>`).join("");
  return `<!doctype html><html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · ImpactArc</title><meta name="description" content="${esc(description)}">
  <meta name="robots" content="noindex,nofollow">
  <link rel="icon" href="/assets/mark.png"><link rel="preload" href="/assets/DMSans_700Bold.ttf" as="font" type="font/ttf" crossorigin>
  <link href="/styles.css?v=2" rel="stylesheet"><script defer src="/client.js?v=2"></script></head>
  <body><a href="#main" class="skip">Skip to content</a>
  <header><nav class="top">${brand}
  <div class="links" id="navigation">${nav}<a class="mobile" href="/share">Share a project ${go}</a></div>
  <div class="tools"><a href="/explore?focus=1" aria-label="Search">${icon("Search")}</a>
  <a href="/library" aria-label="My library" title="My library">${icon("UserRound")}</a>
  <a class="share" href="/share">Share a project ${go}</a>
  <button id="menu" class="mobile" aria-expanded="false" aria-controls="navigation" aria-label="Menu">${icon("Menu")}</button></div></nav></header>
  <main id="main">${body}</main>
  <footer><div>${brand}<p>UIUC pilot preview. Projects, imagery, openings and featured profiles are illustrative.</p></div>
  <div><a href="/explore">Explore projects</a><a href="/people">Meet people</a><a href="/library">My library</a></div>
  <div><a href="/share">Share a project</a><a href="/journal">The Next Question</a><a href="/support/impactarc">Support ImpactArc</a></div>
  <div><a href="/about">About the pilot</a><a href="/about#privacy">Privacy</a></div></footer>
  <div id="toast" role="status"></div></body></html>`;
}
