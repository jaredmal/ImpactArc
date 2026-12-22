import {projects,search,suggestion,interpret} from "./catalog.js";
import {site} from "./campuses.js";
import {criteria,route} from "./filters.js";
import {esc,icon,link,img} from "./ui.js";

const keys=["q","campus","subject","topic","department","mode","open"];
export function alertKey(f){
  return new URLSearchParams(keys.filter(k=>f[k]).map(k=>[k,k==="q"?f[k].trim().replace(/\s+/g," ").toLowerCase():f[k]])).toString();
}
export function readAlert(query){
  const url=new URL("/explore?"+query,"https://local.invalid");
  const f=criteria(url);
  if(f.tab!=="projects"||alertKey(f)!==query)return null;
  return f;
}
function label(f){
  return [f.q&&"“"+f.q+"”",site(f.campus)?.city,f.subject,f.topic,f.department,f.mode,f.open&&"Open roles"].filter(Boolean).join(" · ")||"All research";
}

// Baseline the whole catalog so a spelling change or retag never looks like a launch.
// Assign a fresh roleId when reopening a previously closed opportunity.
function events(p){
  return {project:"project:"+p.id,role:p.role?"role:"+p.id+":"+(p.roleId||"initial"):null};
}
export function baseline(){
  return JSON.stringify(projects.flatMap(p=>Object.values(events(p))).filter(Boolean));
}
export function inbox(rows){
  const matches=new Map();
  const alerts=rows.map(row=>{
    const f=readAlert(row.query);
    if(!f)return {...row,title:"Filters unavailable",inactive:true};
    const title=label(f);
    const seen=new Set(JSON.parse(row.seen));
    const items=search(f);
    if(!row.paused)for(const p of items){
      const event=events(p);
      const roleOnly=f.open||interpret(f.q).open;
      const kind=!roleOnly&&!seen.has(event.project)?"New project":
        event.role&&!seen.has(event.role)?"New role":null;
      if(!kind)continue;
      if(!matches.has(p.id))matches.set(p.id,{p,kind,reasons:[]});
      matches.get(p.id).reasons.push(title);
    }
    return {...row,title,count:items.length};
  });
  return {alerts,matches:[...matches.values()]};
}

export function resultTools(f,state,count,path="/explore"){
  const suggested=!count&&f.q?suggestion(f):"";
  const query=alertKey(f);
  const saved=state.alerts.find(a=>a.query===query);
  const intent=interpret(f.q);
  const info=intent.mode?intent.mode+" roles":intent.open?"Open roles":"";
  const fix=suggested?link(route(path,f,{q:suggested}),"Did you mean “"+suggested+"”?"):"";
  const word=count===1?f.tab.slice(0,-1):f.tab;
  return `<div class="result-tools"><div><span role="status">${count} ${word}${info?" · "+info:""}</span> ${fix}</div>
    ${f.tab!=="projects"?"":saved?link("/library?view=alerts#alert-"+saved.id,saved.paused?"Alert paused":"Manage alert"):
    `<details class="notify"><summary>${icon("Bell")} Notify me</summary>
      <form data-action="alert">
        <strong>${esc(label(f))}</strong>
        <p>${f.open||intent.open?"See new openings":"See new projects and openings"} that match this search in My library. ${state.user?.handle?"":"Guest alerts stay in this browser for 30 days. "}No emails.</p>
        <input type="hidden" name="query" value="${esc(query)}">
        <button class="primary">Create alert</button><span role="status"></span>
      </form></details>`}
    </div>`;
}
function action(kind,text,id=""){
  return `<form data-action="${kind}"><input type="hidden" name="id" value="${id}"><button>${text}</button><span role="status"></span></form>`;
}
export function alertList(state){
  const {alerts,matches}=state;
  return `<section class="alert-list"><small>Private · In this library only</small>
  <div class="heading"><h2>${matches.length?"New matches":"Your alerts"}</h2>${matches.length?action("alert-read","Mark all as read"):link("/explore","Find projects")}</div>
  ${matches.map(({p,kind,reasons})=>`<a class="row" href="/projects/${p.id}?from=%2Flibrary%3Fview%3Dalerts">${img(p,"thumb",true)}
    <div><small>${kind}</small><h3>${p.title}</h3><p>Matched ${esc(reasons.join(" and "))}</p></div>${icon("ArrowUpRight")}</a>`).join("")}
  ${!alerts.length?'<p>Search for a topic or choose filters in Explore, then select Notify me. You can save a search even when nothing matches yet.</p>':
    matches.length?"<h3>Saved searches</h3>":"<p>You’re caught up. New matches will appear here when you return.</p>"}
  ${alerts.map(a=>`<article id="alert-${a.id}"><div><h3>${esc(a.title)}</h3>
    <p>${a.inactive?"Recreate this search with current filters.":(a.paused?"Paused":"Active")+" · "+a.count+" current "+(a.count===1?"match":"matches")}</p></div>
    <div class="actions">${a.inactive?"":link("/explore"+(a.query?"?"+a.query:""),"View results")+action(a.paused?"alert-resume":"alert-pause",a.paused?"Resume":"Pause",a.id)}
    ${action("alert-remove","Remove",a.id)}</div></article>`).join("")}</section>`;
}
