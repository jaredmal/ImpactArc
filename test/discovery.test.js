import {test} from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {openStore} from "../src/store.js";
import {search,suggestion,projects,project,people,issue} from "../src/catalog.js";
import {alertKey} from "../src/alerts.js";
import {publication} from "../src/publication.js";
import {weekly,selections,progress} from "../src/features.js";
import {makeServer} from "../src/server.js";

function database(t){
  const s=openStore(":memory:");
  t.after(()=>s.db.close());
  return s;
}
test("each topic paired with research retains the right results",()=>{
  for(const p of projects){
    const expected=search({q:p.topic});
    assert.ok(expected.includes(p));
    assert.deepEqual(search({q:p.topic+" research"}),expected);
  }
  const ids=q=>search({q}).map(p=>p.id);
  assert.deepEqual(ids("urban studies research"),["streets"]);
  assert.deepEqual(ids("urban"),["streets"]);
  assert.deepEqual(ids("remote"),["music","space","shells"]);
  assert.deepEqual(ids("remote sensing"),["algae"]);
  assert.deepEqual(ids("remote astronomy research at UIUC"),["space"]);
  assert.deepEqual(ids("astronmy"),[]);
  assert.equal(suggestion({q:"astronmy research"}),"astronomy research");
  assert.deepEqual(ids("arts"),["music","history"]);
  assert.deepEqual(ids("agriculture research"),["farm"]);
  assert.deepEqual(ids("paid research"),[]);
  assert.deepEqual(search({q:"remote",mode:"Hybrid"}),[]);
  assert.deepEqual(search({q:"student research opportunities"}),search({open:true}));
  assert.ok(search({tab:"researchers",q:"Music research"}).some(a=>a.id==="elena"));
});

test("alerts ignore existing records and edits, deduplicate launches and recognize reopened roles",async t=>{
  const {state,act}=database(t);
  const query=alertKey({q:" Astronomy research ",campus:"uiuc",mode:"Remote"});
  const {key}=await act("",{kind:"alert",query});
  await act(key,{kind:"alert",query});
  assert.equal(state(key).alerts.length,1);
  await act(key,{kind:"alert",query:"subject=Computing"});
  assert.equal(state(key).matches.length,0);
  const p={...project("space"),id:"new-sky",roleId:"one"};
  projects.push(p);
  t.after(()=>projects.splice(projects.indexOf(p),1));
  assert.equal(state(key).matches.length,1);
  assert.equal(state(key).matches[0].reasons.length,2);
  assert.equal(state(key).matches[0].kind,"New project");
  assert.equal(state("").matches.length,0);
  await act(key,{kind:"alert-read"});
  p.title="Edited title";
  assert.equal(state(key).matches.length,0);
  p.roleId="two";
  assert.equal(state(key).matches[0].kind,"New role");
  p.role="";
  assert.equal(state(key).matches.length,0);
  p.role="Observer";
  p.mode="In person";
  assert.equal(state(key).matches[0].reasons.length,1);
});

test("zero-match searches, pause, resume, removal and guest transfer are private",async t=>{
  const {state,act,db}=database(t);
  const {key}=await act("",{kind:"alert",query:"q=paleontology"});
  assert.equal(state(key).alerts[0].count,0);
  const id=String(state(key).alerts[0].id);
  const b=await act("",{kind:"alert",query:""});
  await assert.rejects(act(b.key,{kind:"alert-remove",id}));
  await assert.rejects(act("",{kind:"alert",query:"campus=invalid"}));
  await assert.rejects(act("",{kind:"alert",query:"mode=Nonexistent"}));
  const creds={handle:"user_alerts",password:"test-only-placeholder"};
  await act(key,{kind:"alert-pause",id});
  assert.ok(state(key).alerts[0].paused);
  const p={...project("space"),id:"fossil",tags:"paleontology"};
  projects.push(p);
  t.after(()=>projects.splice(projects.indexOf(p),1));
  assert.deepEqual(state(key).matches,[]);
  await act(key,{kind:"alert-resume",id});
  assert.deepEqual(state(key).matches,[]);
  const account=await act(key,{kind:"register",...creds});
  assert.equal(state(account.key).alerts.length,1);
  await act(account.key,{kind:"logout"});
  const signedIn=await act(b.key,{kind:"login",...creds});
  assert.equal(state(signedIn.key).alerts.length,2);
  assert.equal(state(b.key).alerts.length,0);
  await act(signedIn.key,{kind:"alert-remove",id});
  assert.equal(state(signedIn.key).alerts.length,1);
  assert.equal(db.prepare("SELECT count(*) AS total FROM newsletter").get().total,0);
});

test("only distinct members with increasing interest can trigger a trend",t=>{
  const {db,rising}=database(t);
  const add=db.prepare("INSERT INTO users(handle) VALUES(?)");
  const mark=db.prepare("INSERT INTO marks VALUES(?,?,?,unixepoch()-?)");
  for(let i=0;i<20;i++){
    const {lastInsertRowid:id}=add.run("reader"+i);
    for(const kind of ["save","follow"])mark.run(id,kind,"music",i<10?8*86400:300);
  }
  assert.deepEqual(rising(),[]);
  mark.run(add.run("another").lastInsertRowid,"follow","music",100);
  assert.deepEqual(rising(),["music"]);
});

test("weekly spotlights rotate and role picks, previews and updates use distinct projects",()=>{
  const ids=new Set();
  for(let i=0;i<4;i++){
    const s=weekly(Date.UTC(2026,11,21+7*i));
    ids.add(s.id);
    assert.ok(people.find(p=>p.id===s.id));
    const {roles,notes,interest}=selections(project("water"),s,["hand","music"],"farm");
    const picks=[...roles,...notes,...interest].map(p=>p.id);
    assert.equal(picks.length,new Set(picks).size);
    for(const id of [s.work,"farm","water",issue.challenge.id])assert.ok(!picks.includes(id));
  }
  assert.equal(ids.size,4);
  assert.equal(progress({goal:100,raised:99,unit:"donors"}).title,"1 donor left");
  assert.equal(progress({goal:100,raised:110,unit:"dollars"}).title,"Goal reached");
  assert.equal(progress({goal:0,raised:44,unit:"dollars"}),null);
});

test("search previews, nominations, attribution and metadata respect release boundaries",async t=>{
  const {act,state}=database(t);
  const {key}=await act("",{kind:"nominate",title:"A researcher",email:"test@example.org",message:"Helpful field guide"});
  assert.equal(state(key).requests[0].kind,"nominate");
  assert.equal(state("").requests.length,0);
  const seo=publication("https://example.org","/guides/hidden-stars,/library,/requests,/projects/space,/people/simone");
  assert.doesNotMatch(seo.sitemap,/library|requests/);
  assert.match(seo.sitemap,/hidden-stars/);
  assert.match(seo.metadata(new URL("https://example.org/projects/space"),{title:"Sky",description:"Stars"}),/content="index,follow/);
  const server=makeServer(":memory:").listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const get=async path=>(await fetch("http://127.0.0.1:"+server.address().port+path)).text();
  assert.doesNotMatch(await get("/sitemap.xml"),/<loc>/);
  assert.match(await get("/robots.txt"),/Allow: \//);
  const html=await get("/projects/space?from=%2Fpeople%2Fsimone");
  assert.match(html,/Back to Dr. Simone Gray/);
  assert.match(html,/data-copy="\/projects\/space"/);
  assert.match(html,/content="noindex,nofollow"/);
  assert.match(html,/rel="canonical" href="http:\/\/127.0.0.1:4173\/projects\/space"/);
  assert.match(html,/og:image/);
  assert.match(await get("/guides/hidden-stars"),/"@type":"Article"/);
  assert.match(await get("/people/simone"),/"@type":"ProfilePage"/);
  assert.match(await get("/explore?q=astronmy"),/Did you mean/);
  for(const path of ["/library","/nominate","/explore?q=private","/map?q=private","/support/impactarc"]){
    assert.doesNotMatch(await get(path),/og:image|rel="canonical"/);
  }
});

test("weekly features default to off and can launch independently",async t=>{
  for(const env of [{},{RESEARCHER_OF_THE_WEEK:"1"},{ONE_LAST_PUSH:"1"},
    {RESEARCHER_OF_THE_WEEK:"1",ONE_LAST_PUSH:"1"},{RESEARCHER_OF_THE_WEEK:"false",ONE_LAST_PUSH:"0"}]){
    const spotlight=env.RESEARCHER_OF_THE_WEEK==="1", push=env.ONE_LAST_PUSH==="1";
    const server=makeServer(":memory:",env).listen(0,"127.0.0.1");
    t.after(()=>server.close());
    await once(server,"listening");
    const get=(path,opts)=>fetch("http://127.0.0.1:"+server.address().port+path,opts);
    const home=await (await get("/?spotlight=1&lastPush=1")).text();
    assert.equal(home.includes("Researcher of the week"),spotlight);
    assert.equal(home.includes("One last push"),push);
    assert.match(home,/Open roles/);
    for(const path of ["/people","/explore?tab=researchers"]){
      const html=await (await get(path)).text();
      assert.equal(html.includes("Featured researcher"),spotlight);
      assert.equal(html.includes('href="/nominate"'),spotlight);
      assert.match(html,/Dr. Elena Vargas/);
    }
    const farm=await (await get("/projects/farm")).text();
    assert.equal(farm.includes("Campaign example"),push);
    assert.equal(farm.includes("<progress"),push);
    assert.match(farm,/Ask about project support/);
    assert.equal((await get("/nominate")).status,spotlight?200:404);
    const request=await get("/action",{method:"POST",headers:{"content-type":"application/json","x-impactarc":"1"},
      body:JSON.stringify({kind:" nominate ",title:"Example",email:"test@example.org",message:"Field guide"})});
    assert.equal(request.status,spotlight?200:404);
  }
  const picks=selections(project("water"),null,["farm","music"]);
  assert.deepEqual(picks.interest.map(p=>p.id),["farm","music"]);
});
