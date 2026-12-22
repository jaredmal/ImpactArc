import {avatar} from "./avatars.js";
import {project,projects,person,issue} from "./catalog.js";
import {link,img,mark,card,update,go,page,share,byline} from "./ui.js";

// Handpicked, fictional preview stories. Publish real features only after team review.
const spotlights=[
  {id:"elena",work:"music",peer:"simone",why:"From the timing of two notes to the light from two stars, tiny differences can carry a lot of information."},
  {id:"simone",work:"space",peer:"james",why:"The same habit of looking closely at two images helps another team trace the branches of a nerve cell."},
  {id:"james",work:"hand",peer:"maya",why:"A sensor in a fingertip and a filter in a lab both have to catch a change we might never notice."},
  {id:"maya",work:"algae",peer:"elena",why:"A photograph tells only part of a lake’s story. A music researcher has a similar problem with recordings."}
];
export const spotlightFor=id=>spotlights.find(s=>s.id===id);
export function weekly(now=Date.now()){
  const week=Math.floor((now-Date.UTC(2026,11,21))/604800000);
  return spotlights[(week%spotlights.length+spotlights.length)%spotlights.length];
}
export function spotlight(state,compact=false){
  const pick=weekly(),a=person(pick.id),p=project(pick.work);
  const href="/people/"+a.id;
  return `<section class="spotlight ${compact?"short":"band"}" aria-label="Featured researcher">
    <a href="${href}" class="portrait" aria-label="Meet ${a.name}">${avatar(a,"art")}${compact?"":img(p,"inset",true)}</a>
    <div><small>Researcher of the week · UIUC</small>
    <h2><a href="${href}">“${a.question.replace(a.accent,`<em>${a.accent}</em>`)}”</a></h2>
    <h3>${a.name}</h3><p>${a.field}</p>
    ${compact?"":`<p>${a.bio}</p>`}
    <div class="actions">${link(href,"Meet "+a.name)}${mark(state,a.id)}</div>
    ${compact?"":link("/projects/"+p.id,p.title)}</div>
  </section>`;
}
export function peerIntro(a){
  const pick=spotlightFor(a.id);
  if(!pick)return "";
  const peer=person(pick.peer);
  return `<section class="band pair handoff"><div><small>Across disciplines</small><h2>Another perspective</h2><p>${pick.why}</p></div>
    <a class="row" href="/people/${peer.id}">${avatar(peer,"thumb")}<div><small>${peer.field}</small><h3>${peer.question}</h3><p>${peer.name}</p></div>${go}</a></section>`;
}

// This fixture is never a payable campaign. No donation destination exists in the preview.
const example={id:"farm",goal:5000,raised:4400,unit:"dollars",purpose:"soil probes"};
export function progress(c){
  if(!c || !["dollars","donors"].includes(c.unit) || !Number.isSafeInteger(c.goal) ||
    !Number.isSafeInteger(c.raised) || c.goal<=0 || c.raised<0)return null;
  const amount=n=>(c.unit==="dollars"?"$":"")+n.toLocaleString("en-US")+(c.unit==="donors"?(n===1?" donor":" donors"):"");
  const remaining=Math.max(0,c.goal-c.raised);
  return {remaining,percentage:Math.floor(100*c.raised/c.goal),
    title:remaining?amount(remaining)+" left":"Goal reached",
    detail:amount(c.raised)+" of "+amount(c.goal)};
}
export function campaign(p,home=false){
  if(p.id!==example.id)return "";
  const status=progress(example);
  return `<div class="campaign ${home?"front":""}">
    ${home?`<a href="/projects/${p.id}#support">${img(p,"",true)}</a>`:""}
    <div><small>${status.remaining?"One last push":"Milestone"} · Campaign example</small>
    <h2>${status.remaining?status.title+" for "+example.purpose:status.title}</h2>
    <p>${p.title} · ${p.department}</p>
    <progress aria-label="Illustrative funding progress" value="${example.raised}" max="${example.goal}"></progress>
    <strong>${status.detail} · ${status.percentage}%</strong>
    <p class="muted">Sample figures only. No donations are being collected.</p>
    <div class="actions">${home?link("/projects/"+p.id+"#support","See what the team needs"):link("/support/"+p.id,"Ask about project support")}${share("/projects/"+p.id,p.title)}</div></div>
    </div>`;
}


export function selections(current,featured,popular=[],campaignId){
  const used=new Set([current.id,featured?.work,campaignId,issue.challenge.id]);
  const take=(items,n)=>items.filter(p=>!used.has(p.id)).slice(0,n).map(p=>{used.add(p.id);return p;});
  const interest=take(popular.map(project).filter(Boolean),2);
  const roles=take(projects.filter(p=>p.role),3);
  const notes=take([...projects].sort((a,b)=>b.date.localeCompare(a.date)),2);
  return {interest,roles,notes};
}
export function frontPage(state,current){
  const {spotlight:showResearcher,lastPush}=state.features||{};
  const {interest,roles,notes}=selections(current,showResearcher?weekly():null,state.popular,lastPush?example.id:null);
  return `${showResearcher?spotlight(state):""}
    <section class="band"><small>University of Illinois Urbana-Champaign</small>
      <div class="heading"><h2>Open roles</h2>${link("/explore?open=1","See all roles")}</div>
      <div class="grid">${roles.map(p=>card(p,state,"",true)).join("")}</div></section>
    ${lastPush?`<section class="band">${campaign(project(example.id),true)}</section>`:""}
    ${interest.length?`<section class="band"><small>More members saved or followed these projects in the past seven days than in the previous seven</small><h2>Gaining traction</h2>${interest.map(update).join("")}</section>`:""}
    <section class="band"><div class="heading"><h2>From the field</h2>${link("/people","Meet the teams")}</div>${notes.map(update).join("")}</section>`;
}

export const guides=[
  {id:"getting-started",work:"history",title:"How can I join a research team at UIUC?",intro:"Start with the work you would enjoy doing for two hours on a Tuesday.",
    steps:[["Choose a task","If you like listening to people, a history project could use your ear for detail. If you enjoy patterns, a music team might need help comparing two recordings. Read the task before ruling out a department."],
    ["Check the commitment","Use Open roles to see who needs help. Compare weekly hours, location and format. Ask about supervision, experience, pay or course credit and the application deadline before you commit."],
    ["Write to the team","Mention one question from the project, a skill you want to practice and when you can help. The pilot’s inquiry form is for practice. For real opportunities, visit the university’s listings."]],
    url:"https://researchops.web.illinois.edu/research-opportunities",cta:"University opportunity listings",query:"open=1"},
  {id:"soil-after-rain",work:"farm",title:"What happens to soil after rain?",intro:"Two neighboring fields get the same rain. One stays damp for days. How would you compare them?",
    steps:[["Choose a fair comparison","The team compares plots across one season. Readings taken at different depths can tell different stories, so each record needs a location, time and depth."],
    ["Find the gaps","A dry reading and a missing reading mean different things. A student checks the sensor log against the rainfall record and flags gaps before anyone draws a curve."],
    ["Follow the next storm","Would you expect the same result after a week of dry weather? That question gives the team a reason to repeat the comparison. Follow the project to see its next field note."]],query:"subject=Agriculture"},
  {id:"hidden-stars",work:"space",title:"How do astronomers see through dust?",intro:"A dark patch in a star field could be empty space. It could also hide a young star.",
    steps:[["Compare two views","Look at images of the same patch of sky taken at different wavelengths. Dust can obscure a source in one view while another view shows a bright point."],
    ["Check the alignment","The team lines up familiar objects before looking for differences. A small shift between images can make a single star seem to have moved."],
    ["Flag a candidate","An image assistant marks unusual pairs for a second look. Finding a difference is the start of a discussion about what else could explain it."]],query:"topic=Astronomy"}
];
export const guideList=()=>`<section class="band" id="guides"><small>Field guides</small><div class="heading"><h2>Go a little deeper</h2></div>
  ${guides.map(g=>`<a class="row" href="/guides/${g.id}">${img(project(g.work),"thumb",true)}<div><small>${project(g.work).topic}</small><h3>${g.title}</h3></div>${go}</a>`).join("")}</section>`;
export function guidePage(g){
  const p=project(g.work);
  return page(g.title,`<article class="guide"><div class="split"><div class="lead">
    ${link("/journal#guides","Field guides")}<h1>${g.title}</h1><p>${g.intro}</p></div>${img(p,"cover")}</div>
    <section class="reading"><small>ImpactArc · Pilot example</small>
    ${g.steps.map(([title,body])=>`<h2>${title}</h2><p>${body}</p>`).join("")}
    <div class="actions">${g.url?link(g.url,g.cta):""}${share("/guides/"+g.id,g.title)}</div></section>
    <section class="band pair"><div><small>Meet the team</small>${byline(p.team[0])}</div>
    <div><h3>${p.title}</h3><p>${p.intro}</p>${link("/projects/"+p.id,"See the project")}<p>${link("/explore?"+g.query,"Find related opportunities")}</p></div></section></article>`,"Journal",g.intro);
}
