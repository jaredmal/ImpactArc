import {avatar} from "./avatars.js";
import {peerIntro,campaign,guideList} from "./features.js";
import {issue,campus,project,workBy,person} from "./catalog.js";
import {esc,icon,go,img,page,link,mark,byline,date,share} from "./ui.js";

function back(url,people=false){
  const from=url.searchParams.get("from");
  const profile=from?.match(/^\/people\/([a-z]+)$/);
  if(profile&&person(profile[1]))return link(from,"Back to "+person(profile[1]).name);
  if(from==="/library?view=alerts")return link(from,"Back to alerts");
  const map = from==="/map" || from?.startsWith("/map?");
  const valid=map || from==="/explore" || from?.startsWith("/explore?");
  const q=map?"Back to map":valid?new URLSearchParams(from.slice(9)).get("q"):"";
  return `<a class="back" data-back href="${valid?esc(from):people?"/people":"/explore"}">${icon("ArrowLeft")} ${esc(q||(people?"People":"Explore"))}</a>`;
}
function selected(p,author){
  return `<a href="/projects/${p.id}${author?"?from=%2Fpeople%2F"+author.id:""}" class="selected">${img(p)}<h3>${p.title} ${go}</h3></a>`;
}

export function story(p,url,state) {
  const words=p.title.split(" ");
  const accent=words.pop();
  const related=project(p.related);
  return page(p.title,`<article>
    <section class="split project">
    <div class="lead">${back(url)}<small>${p.area} &nbsp; / &nbsp; ${p.topic}</small>
    <h1>${words.join(" ")} <em>${accent}</em></h1><p>${p.intro}</p>
    ${byline(p.team[0])}
    <div class="actions">${p.role?`<a class="primary" href="/join/${p.id}">Ask to join ${go}</a>`:""}${mark(state,p.id)}${share("/projects/"+p.id,p.title)}</div>
    <div class="muted">Pilot example · ${p.role?p.time+" · "+p.mode:"No open roles"}</div>
    <a class="link needs" href="#support">What this team needs ${go}</a></div>
    ${img(p,"cover")}</section>
    <nav class="chapters">${["Story","Team","Updates","Support"].map(ch=>`<a href="#${ch.toLowerCase()}">${ch}</a>`).join("")}${mark(state,p.id,"save")}</nav>
    <section class="reading" id="story"><h2>${p.question}</h2><p>${p.story}</p><h3>What we’re testing</h3><p>${p.method}</p></section>
    <section class="band" id="team"><h2>Meet the team</h2>
    <div class="pair">${p.team.map(byline).join("")}</div>
    ${p.role?`<div class="reading"><small>Open role · ${p.time} · ${p.mode} · UIUC</small><h3>${p.role}</h3><p>${p.task}</p>${link("/join/"+p.id,"Ask to join")}</div>`:
    "<p>This team has no current openings. Follow the project for future updates.</p>"}</section>
    <section id="updates" class="band reading"><small>Team update · ${date(p.date)}</small><h2>${p.update}</h2><p>${p.note}</p>${mark(state,p.id)}</section>
    <section id="support" class="band reading"><h2>Support this project</h2><p>${p.need} would help the team take the next step.</p>${(state.features?.lastPush&&campaign(p))||link("/support/"+p.id,"Ask about project support")}</section>
    <section class="band"><small>Another question</small><div class="heading"><h2>${related.question}</h2></div>${selected(related)}</section></article>`,"Explore",p.intro);
}

export function profile(a,url,state){
  const work=workBy(a.id);
  return page(a.name,`<section class="split profile">
    ${avatar(a,"cover")}<div class="lead">${url.searchParams.get("from")?.startsWith("/map")?back(url,true):""}<small>${a.role} &nbsp; / &nbsp; UIUC</small><h1>${a.name}</h1>
    <p>${a.field}<br>${campus}</p><blockquote>“${a.question.replace(a.accent,`<em>${a.accent}</em>`)}”</blockquote>
    <div class="actions">${mark(state,a.id)} ${share("/people/"+a.id,a.name)}<span class="muted">Illustrative profile</span></div></div></section>
    <section class="band"><h2>Selected projects</h2><div class="pair">${work.map(p=>selected(p,a)).join("")}</div></section>
    <section class="band reading"><h2>About me</h2><p>${a.bio}</p>${back(url,true)}</section>${peerIntro(a)}`,"People",a.question);
}

export function journal(){
  const lead=project(issue.lead), opening=project(issue.opening), quiz=issue.challenge;
  return page("The Next Question",`<section class="issue">
    <small>${issue.edition}</small><h1>The Next <em>Question.</em></h1>
    <div class="pair"><div><h2>${lead.question}</h2>
    <p>${lead.story}</p>
    ${link("/projects/"+lead.id,"Read the story")}<p>Open role in ${opening.topic} · ${opening.role} · ${opening.time}</p>${link("/projects/"+opening.id+"#team","Explore the role")}</div>
    ${img(lead)}</div></section>
    <section class="band pair" id="challenge"><div class="clue">${img(project(quiz.id))}</div><div><small>One minute challenge</small>
    <h2>What am I seeing?</h2><p>${quiz.prompt}</p>
    <form id="guess" data-correct="${quiz.answer}"><fieldset><legend class="sr">Choose an answer</legend>${quiz.options.map((s,i)=>`<label class="check"><input type="radio" name="answer" value="${i}" required>${s}</label>`).join("")}</fieldset>
    <button class="primary">Reveal the answer</button> <button type="button" id="skip">Skip</button></form>
    <div id="answer" hidden tabindex="-1"><h3></h3><p>${quiz.explanation}</p>${link("/projects/"+quiz.id,"See the project")} ${link("/explore?topic="+project(quiz.id).topic,"Find more in "+project(quiz.id).topic)}</div></div></section>
    ${guideList()}
    <section class="band reading" id="subscribe"><h2>Stay curious.</h2><p>Join the monthly newsletter list. One team update, one opportunity and a field challenge. Email delivery begins after the pilot is configured.</p>
    <form data-action="newsletter"><label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label><button class="primary">Join the list ${go}</button><p role="status"></p></form></section>`,"Journal");
}

export function about(){
  return page("About the pilot",`<section class="issue"><small>About ImpactArc</small>
    <h1>Research is <em>for everyone.</em></h1>
    <div class="pair"><div><h2>Starting at Illinois.</h2>
    <p>ImpactArc helps researchers tell the story behind their work, students find ways to contribute and supporters understand what a project needs.</p>
    <p>We’re piloting at the ${campus}. ImpactArc grew through UIDEA, the University of Illinois Foundation’s startup accelerator.</p>
    ${link("/map","Explore Illinois campuses")}</div>${img(project("farm"))}</div></section>
    <section class="band reading"><h2>How it works</h2><p>Search for a topic in your own words. Save a project for later or follow the team to see its updates in your library. Both actions are separate from the newsletter.</p>
    <p>Have work to share? Describe your question and what your team needs. The pilot team reviews submissions before anything becomes public.</p>${link("/share","Share a project")}</section>
    <section class="band reading"><h2>Meet ImpactArc</h2><p>Help test the site, sponsor a collection or talk with the platform team about partnerships. Support for ImpactArc is separate from giving to a university project.</p>${link("/support/impactarc","Contact the team")}</section>
    <section class="band reading" id="privacy"><h2>Preview and privacy</h2>
    <p>All featured profiles, project stories, openings and photos are examples. Requests go into this preview’s review queue. They do not contact university staff, initiate a donation or enroll anyone in a study. Use test details only.</p>
    <p>A private session cookie connects your library to this browser for 30 days. Create an account to sign in elsewhere. Your bookmarks and follows stay private. Listing a community profile is optional and shares your username, introduction and any campus affiliations you choose to display. Campus tags are self-reported. Following a campus is private. Search alerts store your filters privately in My library. You can pause or remove them there. No alert emails are sent. Projects that gain interest may be featured using aggregate activity.</p>
    <p>Requests and newsletter signups are stored on this server for review. You can withdraw pending requests in your library. No advertising trackers or third-party embeds are used.</p></section>`,"About");
}
