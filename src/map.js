import {avatar} from "./avatars.js";
import {resultTools} from "./alerts.js";
import {search} from "./catalog.js";
import {sites,site,siteTarget} from "./campuses.js";
import {active,criteria,dropdown,filterPanel,route,tabs} from "./filters.js";
import {esc,icon,go,img,card,personCard,link,mark,page} from "./ui.js";
import {illinois} from "./illinois.js";

const mapUrl=(f,changes)=>route("/map",f,changes);
const total=(n,label)=>n+" "+(n===1?label.slice(0,-1):label);
const status=s=>s.pilot?"UIUC pilot":"Campus guide";
function atlas(f,selected){
  return `<div class="atlas ${selected?"detail at-"+selected.id:""}" ${selected?'aria-hidden="true"':'role="group" aria-label="Illinois campus locations"'}>
    <div class="map-board">${illinois}
      ${sites.map(s=>{
        const cls=`pin ${s.id} ${s.pilot?"pilot-pin":""}`;
        const dot='<i class="dot"></i>';
        if(selected)return s===selected?`<span class="${cls}">${dot}</span>`:"";
        const count=s.pilot?search({...f,campus:s.id}).length:0;
        return `<a class="${cls} ${s.pilot&&!count?"no-results":""}" href="${esc(mapUrl(f,{campus:s.id}))}"
          aria-label="${s.city}, ${status(s)}" data-place="${s.id}">${dot}<span>${s.city}${s.pilot?'<b>UIUC pilot</b>':""}</span></a>`;
      }).join("")}
    </div>
    ${selected?"":`<span class="north" aria-hidden="true">N<svg viewBox="0 0 24 32"><path d="M12 1L2 29L12 23L22 29Z" stroke="currentColor" fill="white"/><path d="M12 1L12 23L2 29Z" fill="currentColor"/></svg></span>
    <div class="map-key"><span>Research pilot</span><span>Campus guide</span></div>`}
  </div>`;
}
function controls(f){
  return `<form action="/map" role="search" class="map-search">
    ${["campus","tab","view","group"].filter(k=>f[k]).map(k=>`<input type="hidden" name="${k}" value="${esc(f[k])}">`).join("")}
    <div class="map-fields">
      <div class="map-query"><button aria-label="Run keyword search">${icon("Search")}</button><input aria-label="Search research or people" type="search" maxlength="100" name="q" value="${esc(f.q)}" placeholder="Search research or people"></div>
      ${dropdown(f,"subject","Subject","All subjects")}
      <button type="button" data-panel="refine" aria-expanded="false" aria-controls="refine">${icon("SlidersHorizontal")} Filters</button>
      <button class="primary">Search</button>
    </div>
    <div id="refine" class="filters" hidden>${filterPanel(f)}<button class="primary">Apply filters</button></div>
  </form>
  ${active(f,mapUrl({campus:f.campus,tab:f.tab,view:f.view}),true)}`;
}

function cards(items,f,state,context){
  const projects=f.tab==="projects";
  const render=(p,i)=>projects?card(p,state,context,i>2):personCard(p,state,context);
  const grid=()=>`<div class="grid">${items.map(render).join("")}</div>`;
  if(!projects || !f.campus || items.length<2)return grid();
  const options=[["","None"],["subject","Subject"],["department","Department"]];
  const nav=`<nav class="grouping" aria-label="Group projects">Group by
    ${options.map(([group,label])=>`<a href="${esc(mapUrl(f,{group}))}#matches" ${group===f.group?'aria-current="true"':""}>${label}</a>`).join("")}
    </nav>`;
  if(!f.group)return nav+grid();
  // Give each project one home, even if it matches several subject filters.
  const groups=Map.groupBy(items,p=>f.group==="department"?p.department:f.subject||p.subjects[0]);
  return nav+[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([label,rows])=>
    `<section class="research-group"><h2>${esc(label)} <span>${rows.length}</span></h2>
    <div class="grid rows">${rows.map(render).join("")}</div></section>`).join("");
}

function results(f,state){
  const items=search(f);
  const context="?from="+encodeURIComponent(mapUrl(f));
  const allTabs=tabs.map(tab=>`<a href="${esc(mapUrl(f,{tab}))}#matches" ${f.tab===tab?'aria-current="page"':""}>${tab}<span>${search({...f,tab}).length}</span></a>`);
  return `<section id="matches" class="matches" aria-label="Research results">
    <div class="toolbar"><nav class="tabs" aria-label="Result type">${allTabs.join("")}</nav>
    <div class="switch"><a href="${esc(mapUrl(f,{open:f.open?"":"1"}))}#matches" aria-pressed="${!!f.open}" role="button">${f.open?icon("Check"):""} Open roles</a>
    <a href="${esc(route("/explore",f,{view:"list"}))}">${icon("List")} List</a></div></div>
    ${resultTools(f,state,items.length,"/map")}
    ${items.length?cards(items,f,state,context):
    `<div class="empty"><h2>No matching ${f.tab}.</h2><p>Try a different subject or remove a filter.</p><div class="actions">
      ${link(mapUrl({campus:f.campus,view:f.view}),f.campus?"All projects on this campus":"All Illinois projects")}
      ${f.campus?link(mapUrl(f,{campus:"",department:""})+"#matches","Search across Illinois"):""}</div></div>`}
    <p class="muted">UIUC pilot preview · Sample projects and profiles</p></section>`;
}

function overview(f,state){
  const list=f.view==="list";
  const directory = sites.map(s=>{
    const items=s.pilot?search({...f,campus:s.id}):[];
    return `<a href="${esc(mapUrl(f,{campus:s.id}))}" class="place ${s.pilot?"is-pilot":""}" data-place="${s.id}">
      <div><h2>${s.city} ${go}</h2>
      <p>${s.pilot?`UIUC pilot · ${total(items.length,f.tab)} · Preview`:`${s.short} · Campus guide`}</p></div>
      ${s.pilot?`<div class="mini-prints" aria-hidden="true">${items.slice(0,3).map(p=>f.tab==="projects"?img(p):avatar(p)).join("")}</div>`:""}
      </a>`;
  });
  return page("Explore Illinois",`<section class="map-page">
    <div class="map-title"><h1>Explore <em>Illinois.</em></h1>
    <nav class="switch" aria-label="Campus views">${["map","list"].map(v=>`<a href="${esc(mapUrl(f,{view:v==="list"?v:""}))}" ${list===(v==="list")?'aria-current="page"':""}>${icon(v==="list"?"List":"Map")} ${v==="list"?"List":"Map"}</a>`).join("")}</nav></div>
    ${controls(f)}
    <div class="atlas-layout ${list?"directory-only":""}">
      ${list?"":atlas(f)}
      <section class="directory" aria-label="Campus directory">${directory.join("")}
      <div class="map-help"><span>Guides link to university resources.</span>${link("/request-campus","Request a campus")}</div></section>
    </div>
    <div class="heading"><h2>Across Illinois</h2>${link("#matches","Browse results")}</div>
    ${results(f,state)}
    <p class="map-credit">City locations adapted from <a href="https://www.geonames.org/">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
  </section>`,"Map");
}

function campusPage(s,f,state){
  const back=mapUrl(f,{campus:"",department:"",group:""});
  const hasTag=state.affiliations.some(a=>a.site===s.id);
  return page(s.city+" · "+status(s),`<section class="map-page campus-page">
    <a class="back" href="${esc(back)}">${icon("ArrowLeft")} Back to Illinois</a>
    <div class="campus-head">${atlas(f,s)}<div>
      <small>${s.pilot?"UIUC pilot · Sample research":"Campus guide · "+s.short}</small>
      <h1>${s.city}<em>.</em></h1><p>${s.name}</p>
      <div class="actions">${mark(state,siteTarget(s))} ${link("/library?view=account&campus="+s.id,hasTag?"Edit affiliation":"Add to my profile")} ${s.pilot?link("#team","Meet ImpactArc"):""}</div>
    </div></div>
    ${s.pilot?`${controls(f)}${results(f,state)}
      <div class="map-team" id="team"><img src="/assets/mark.png" alt=""><div><h2>Meet ImpactArc</h2>
      <p>We’re piloting at UIUC. Help shape the platform or support the team behind it.</p>
      <div class="actions">${link("/about","Our mission")} ${link("/support/impactarc","Support ImpactArc")}</div></div></div>
      ${link(s.resource,s.action)}`:
    `<div class="guide-body"><div><h2>Research in ${s.city}</h2><p>${s.about}</p>
      ${link(s.resource,s.action)} ${s.extra?link(s.extra,s.more):""}</div>
      <div><h3>No projects listed here yet.</h3><p>This campus guide is for reference. ImpactArc’s pilot is at Urbana-Champaign.</p>
      ${link(back+"#matches","Search across Illinois")} ${link("/request-campus?campus="+s.id,"Request this campus")}</div></div>`}
  </section>`,"Map");
}

export function campusMap(url,state){
  const f=criteria(url);
  const group=url.searchParams.get("group");
  f.group=f.campus&&["subject","department"].includes(group)?group:"";
  if(f.tab==="members")f.tab="projects";
  if(url.searchParams.get("view")==="list")f.view="list";
  if(url.searchParams.get("campus")&&!f.campus)return;
  return f.campus?campusPage(site(f.campus),f,state):overview(f,state);
}
