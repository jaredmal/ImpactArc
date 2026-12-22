import {avatar} from "./avatars.js";
import {alertList} from "./alerts.js";
import {sites,site,roles,followedSite,siteTarget,affiliationLabel} from "./campuses.js";
import {project,person,projects} from "./catalog.js";
import {esc,icon,go,card,page,link,mark,update} from "./ui.js";

export function requestPage(kind,target,url){
  const request=kind==="campus",nominate=kind==="nominate";
  const location=site(url?.searchParams.get("campus"));
  const p=project(target);
  const platform=target==="impactarc";
  const share=kind==="share",join=kind==="join";
  const title=nominate?"Nominate a researcher":request?"Request a campus":share?"Submit a project":join?"Ask to join":platform?"Support ImpactArc":"Support this project";
  const label=nominate?"What question are they investigating, and why should we feature their work?":request?"Subject of interest (optional)":share?"What question are you exploring and who could help?":join?"What interests you about this role?":"How would you like to help?";
  const notice=nominate?"Suggest a researcher, student or collaborator for a spotlight. Nominations stay private. A team member would need to approve a story before publication.":request?"Tell us where you’d like to see ImpactArc next. We use these requests to plan campus outreach.":share?"Describe the research in everyday language. Submissions stay private until reviewed.":join?
    p.role+" · "+p.time+". "+p.task:platform?
    "Ask about a partnership, sponsorship or design session with the ImpactArc team. This is separate from university giving.":
    "The team is interested in support for "+p.need.toLowerCase()+". This inquiry concerns the project only.";
  return page(title,`<section class="form-page"><div>
    <small>${nominate?"Researcher spotlight":request?"Campus map":share?"Research teams":platform?"ImpactArc team":"UIUC · Sample project"}</small>
    <h1>${title}</h1>${p?`<h3>${p.title}</h3>`:""}<p>${notice}</p>
    <p class="muted">Preview only. Use test details. Submissions are stored for review. No email is sent and no money is collected.</p>
    ${request?link("/map","Back to Illinois"):p?link("/projects/"+p.id,"Back to project"):link("/about","How it works")}</div>
    <form data-action="${kind}" data-review="yes">
    <input type="hidden" name="target" value="${target}">
    <div class="fields">${nominate?'<label>Researcher and field<input name="title" required maxlength="120"></label>':""}${request?`<label>University or campus<input name="title" required maxlength="120" value="${esc(location?.name)}"></label>`:""}${share?'<label>Project title<input name="title" required maxlength="120"></label>':""}
    <label>Contact email<input type="email" name="email" placeholder="you@example.org" maxlength="254" required></label>
    <label>${label}<textarea name="message" rows="${request?2:6}" ${request?"":"required"} maxlength="2000"></textarea></label>
    <button class="primary">Review ${icon("ArrowRight")}</button></div>
    <div class="review" hidden><small>Recipient · ImpactArc pilot review team</small><h3>${title}</h3><p></p>
    <div class="actions"><button class="primary">Submit for review ${go}</button><button type="button" data-edit>Edit</button></div></div>
    <p role="status"></p><div class="receipt" hidden>${link("/library?view=requests","View requests")}</div></form></section>`);
}

const authForm = (login,selected) => `<form data-campus="${selected?.id||""}" data-action="${login?"login":"register"}">
  <label>Username<input required name="handle" pattern="[A-Za-z][A-Za-z0-9_]{2,23}" maxlength="24" autocomplete="username"></label>
  <label>Password<input required type="password" name="password" autocomplete="${login?"current":"new"}-password" minlength="12" maxlength="128"></label>
  <p class="muted">Use 3–24 letters, numbers or underscores for your username and at least 12 characters for your password. Use a unique test password.</p>
  <button class="primary">${login?"Sign in":"Create account"}</button><p role="status"></p></form>`;

function account(state,login,selected){
  const user=state.user;
  const suffix=selected?"&campus="+selected.id:"";
  if(!user?.handle)return `<div class="form-page"><div><h2>${login?"Welcome back.":"Keep your library."}</h2>
    ${selected?`<p>Add ${selected.city} to your profile after signing in.</p>`:""}
    <p>Connect your saved projects, follows and requests across devices. This browser’s activity will be added to the account.</p>
    ${link((login?"/library?view=account":"/library?view=account&login=1")+suffix,login?"Create an account":"Already registered? Sign in")}</div>${authForm(login,selected)}</div>`;
  return `${selected?affiliations(state,selected):""}<div class="form-page"><div><h2 class="identity">${avatar(user)}<span>@${esc(user.handle)}</span></h2>
    <p>Choose whether other visitors can find and follow you. People shows your username, introduction and any campus tags you make public.</p>
    <form data-action="logout"><button class="link">Sign out</button><p role="status"></p></form></div>
    <form data-action="profile"><label class="check"><input type="checkbox" name="listed" ${user.listed?"checked":""}>List my community profile publicly</label>
    <label>What would you like to explore?<textarea name="about" maxlength="200" rows="4">${esc(user.about)}</textarea></label>
    <p class="muted">Unlisting clears your public introduction and removes your followers. Campus tags become private.</p>
    <button class="primary">Save profile</button><p role="status"></p></form></div>${selected?"":affiliations(state)}`;
}
function affiliations(state,selected){
  const entries=state.affiliations;
  const current=entries.find(a=>a.site===selected?.id);
  return `<section class="band tag-editor" id="campuses"><h2>My campuses</h2>
    <p>Choose your connection to each campus. You can follow any campus without adding it here.</p>
    ${entries.map(a=>`<div class="row"><div><strong>${affiliationLabel(a)}</strong>
      <p>Self-reported · ${a.visible?"Public":"Private"}</p></div>
      ${link("/library?view=account&campus="+a.site+"#campuses","Edit")}
      <form data-action="remove-affiliation"><input type="hidden" name="target" value="${a.site}">
      <button>Remove</button><p role="status"></p></form></div>`).join("")}
    <form data-action="affiliation" id="affiliation">
      <label>Campus<select name="target" required>
        <option disabled value="" ${selected?"":"selected"}>Select a campus</option>
        ${sites.map(s=>{const saved=entries.find(a=>a.site===s.id);return `<option value="${s.id}" data-role="${esc(saved?.role)}" data-public="${saved?.visible||0}" ${selected===s?"selected":""}>${s.short} · ${s.city}</option>`;}).join("")}
      </select></label>
      <label>Relationship<select name="role" required>
        <option value="" disabled ${current?"":"selected"}>Select your relationship</option>
        ${roles.map(r=>`<option ${r===current?.role?"selected":""}>${r}</option>`).join("")}
      </select></label>
      <p class="muted" id="tag-preview" aria-live="polite"></p>
      ${state.user.listed?`<label class="check"><input type="checkbox" name="visible" ${current?.visible?"checked":""}>Show this affiliation on my public profile</label>`:
      '<p class="muted">Private. To display a campus, list your profile and then opt in here.</p>'}
      <button class="primary">Save affiliation</button><p role="status"></p>
    </form></section>`;
}

function following(state){
  const targets=state.following;
  const feed=projects.filter(p=>p.sites.some(id=>targets.includes(siteTarget(site(id))))||targets.includes(p.id)||p.team.some(id=>targets.includes(id))).sort((a,b)=>b.date.localeCompare(a.date));
  return `<div class="feed">${feed.map(update).join("")}</div>
    <section class="band"><h2>Following</h2>${targets.map(id=>{
      const campus=followedSite(id);
      if(campus)return `<div class="row"><a href="/map?campus=${campus.id}">${campus.city} · ${campus.short}${campus.pilot?"":" · Guide"}</a>${mark(state,id)}</div>`;
      const p=project(id)||person(id);
      const m=state.members.find(member=>id==="member-"+member.id);
      if(!p&&!m)return "";
      return `<div class="row">${p?`<a class="identity" href="/${p.name?"people":"projects"}/${p.id}">${p.name?avatar(p):""}${esc(p.title||p.name)}</a>`:`<div class="identity">${avatar(m)}<div>@${esc(m.handle)}<p>${esc(m.about)}</p></div></div>`}${mark(state,id)}</div>`;
    }).join("")}</section>`;
}

export function library(url,state){
  const view=url.searchParams.get("view")||"following";
  let body;
  if(view==="account")body=account(state,url.searchParams.has("login"),site(url.searchParams.get("campus")));
  if(view==="alerts")body=alertList(state);
  if(view==="saved"&&state.saved.length)body=`<div class="grid">${state.saved.map(project).filter(Boolean).map(p=>card(p,state)).join("")}</div>`;
  if(view==="following"&&state.following.length)body=following(state);
  if(view==="requests"&&state.requests.length)body=state.requests.map(r=>`<div class="row"><div><small>${esc(r.kind)} · ${esc(r.status)}</small><h3>${esc(r.title)}</h3><p>${r.created.slice(0,10)}</p></div>
    ${r.status==="Pending review"?`<form data-action="withdraw"><input type="hidden" name="id" value="${r.id}"><button>Withdraw</button><p role="status"></p></form>`:""}</div>`).join("");
  const empty=view==="saved"?"Bookmark a project to read it later.":view==="requests"?"New requests will appear here.":"Follow a campus, person or project to see updates here.";
  return page("My library",`<section class="issue library"><small>${state.user?.handle?"@"+esc(state.user.handle):"Private to this browser · 30 days"}</small>
    <h1>My <em>library.</em></h1><nav class="tabs">${["following","saved","alerts","requests","account"].map(k=>`<a ${view===k?'aria-current="page"':""} href="/library?view=${k}">${k}${k==="alerts"&&state.matches.length?" ("+state.matches.length+")":""}</a>`).join("")}</nav>
    ${body||`<div class="empty"><h2>${empty}</h2>${link("/explore","Find a project")}</div>`}</section>`);
}
