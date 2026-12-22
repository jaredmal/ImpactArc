import {active,criteria,dropdown,filterPanel,route as buildRoute} from "./filters.js";
import {site,affiliationLabel} from "./campuses.js";
import {gallery,featureIndex,issue,projects,project,search} from "./catalog.js";
import {esc,icon,go,img,card,personCard,page,link,mark,update} from "./ui.js";

export function home(url,state){
  const start = featureIndex(url.searchParams.get("feature"));
  const current = project(gallery[start]);
  const list = url.searchParams.get("view")==="list";
  const half=Math.floor(gallery.length/2);
  const slides = gallery.map((id,i)=>{
    const p=project(id);
    const offset = (i-start+gallery.length+half)%gallery.length-half;
    return `<a class="print" href="/projects/${p.id}" data-id="${p.id}" data-offset="${offset}"
      data-label="${p.area}   /   ${p.topic}" data-title="${p.title}" aria-label="${p.title}"
      ${Math.abs(offset)>2?'inert hidden':''}>${img(p)}</a>`;
  });
  return page("Research you can join",`
    <section class="hero">
    <h1>Research <em>you can join.</em></h1>
    <div class="subhead"><p>From art to astronomy, meet research teams, join a project or support their work.</p>
    <div class="switch"><a aria-pressed="${!list}" role="button" href="/?feature=${current.id}" id="gallery-link">${icon("Images")} Gallery</a>
    <a aria-pressed="${list}" role="button" href="/?view=list&amp;feature=${current.id}" id="list-link">${icon("List")} List</a></div></div>
    ${list?`<div class="grid rows">${projects.map(p=>card(p,state)).join("")}</div>`:`
    <div id="carousel" role="region" aria-label="Featured projects" aria-roledescription="carousel">
      <div class="stage">${slides.join("")}</div>
      <div class="caption"><button class="circle" id="previous" aria-label="Previous project">${icon("ArrowLeft")}</button>
      <div aria-live="polite" aria-atomic="true"><small>${current.area} &nbsp; / &nbsp; ${current.topic}</small>
      <h2>${current.title}</h2><a class="link" href="/projects/${current.id}">View project ${go}</a></div>
      <button class="circle" id="next" aria-label="Next project">${icon("ArrowRight")}</button></div>
    </div>`}
    </section>
    <div class="pilot"><span>UIUC pilot preview · Sample projects</span>${link("/map","Explore the campus map")}${link("/about","About the pilot")}</div>
    <section class="band"><small>University of Illinois Urbana-Champaign</small>
    <div class="heading"><h2>Open roles</h2>${link("/explore?open=1","See all roles")}</div>
    <div class="grid">${projects.filter(p=>p.role).slice(0,3).map(p=>card(p,state,"",true)).join("")}</div></section>
    <section class="band"><div class="heading"><h2>From the field</h2>${link("/people","Meet the teams")}</div>${[...projects].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2).map(update).join("")}</section>
    <section class="band feature"><div><small>Monthly journal</small><h2>The Next<br><em>Question.</em></h2>${link("/journal","Read the issue")}</div>
    <a href="/journal#challenge">${img(project(issue.challenge.id),"",true)}<h3>What am I seeing? ${go}</h3></a></section>`);
}
export function explore(url,state) {
  const opts=url.searchParams;
  const f=criteria(url);
  const {q,tab,topic,open}=f;
  const list=opts.get("view")==="list";
  const members=tab==="members";
  const results=members?state.members.filter(m=>[m.handle,m.about,...m.affiliations.map(affiliationLabel)].join(" ").toLowerCase().includes(q.toLowerCase())):search(f);
  const route=changes=>buildRoute("/explore",{...f,view:list?"list":""},changes);
  const reset=buildRoute("/explore",{q,tab,view:list?"list":""});
  const count=[topic,open,f.subject,f.department,f.mode,f.campus].filter(Boolean).length;
  const context="?from="+encodeURIComponent(route({}));
  const tabs=["projects","researchers","students",...(state.members.length?["members"]:[])];
  const filters=`<div class="filters" id="filters" hidden>
    <label>Campus<select name="campus"><option value="">All pilot campuses</option><option value="uiuc" ${f.campus==="uiuc"?"selected":""}>Urbana-Champaign (UIUC)</option></select></label>
    ${dropdown(f,"subject","Subject","All subjects")}${filterPanel(f)}
    <button class="primary">Apply</button>${link(reset,"Reset")}</div>`;
  return page(q||"Explore research",`<section class="results">
    <form action="/explore" role="search"><div class="query">
    <button aria-label="Search">${icon("Search")}</button><input name="q" maxlength="100" autocomplete="off"
    placeholder="${tab==="projects"?"Search projects":"Search people"}" value="${esc(q)}" aria-label="Search projects, students or researchers" ${opts.has("focus")?"autofocus":""}>
    ${q?`<a href="${esc(route({q:""}))}" aria-label="Clear search">${icon("X")}</a>`:""}</div>
    <input type="hidden" value="${esc(tab)}" name="tab">${list?'<input type="hidden" name="view" value="list">':""}
    <div class="toolbar"><div class="tabs">${tabs.map(k=>`<a href="${esc(route({tab:k}))}" ${tab===k?'aria-current="page"':""}>${k}</a>`).join("")}</div>
    ${members?"":`<div class="switch"><button type="button" data-panel="filters" aria-expanded="false" aria-controls="filters">Filters${count?" ("+count+")":""} ${icon("SlidersHorizontal")}</button>
    ${["grid","list"].map(view=>`<a aria-label="${view} view" aria-pressed="${view==="list"?list:!list}" role="button" href="${esc(route({view}))}">${icon(view==="grid"?"LayoutGrid":"List")}</a>`).join("")}<a href="${esc(buildRoute("/map",f))}" aria-label="Map view">${icon("Map")} Map</a></div>`}</div>
    ${members?"":filters}</form>
    ${members?"":active({...f,subject:[site(f.campus)?.short,f.subject].filter(Boolean).join(" · ")},reset)}
    ${results.length?`<div class="grid ${list||members?"rows":""}">${results.map((p,i)=>{
      if(members)return `<article class="row"><div><small>Community member</small><h3>@${esc(p.handle)}</h3><p>${esc(p.about)}</p>
        ${p.affiliations.map(a=>`<p class="muted">${esc(affiliationLabel(a))} · Self-reported</p>`).join("")}</div>${p.id===state.user?.id?"":mark(state,"member-"+p.id)}</article>`;
      return tab==="projects"?card(p,state,context,i>2):personCard(p,state,context);
    }).join("")}</div>`:`<div class="empty"><h2>No matches yet.</h2><p>Try a broader phrase or remove a filter.</p>${link("/explore","Explore all projects")}</div>`}
    <p class="muted">${members?"Community profiles are self-described and unverified.":"UIUC pilot preview · Illustrative projects and profiles"}</p>
    </section>`,tab==="projects"?"Explore":"People");
}
