import test from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {makeServer} from "../src/server.js";
import {explore} from "../src/discovery.js";
import {campusMap} from "../src/map.js";
import {openStore} from "../src/store.js";
import {projects,people,project,person,gallery,search,featureIndex,issue} from "../src/catalog.js";

test("every field is reachable and the selected opening composition is stable",()=>{
  assert.deepEqual([...gallery].sort(),projects.map(p=>p.id).sort());
  assert.deepEqual(gallery.slice(featureIndex(null)-2,featureIndex(null)+3),["wing","brain","water","farm","hand"]);
  assert.equal(gallery[featureIndex("unknown")],"water");
  assert.equal(gallery[featureIndex("music")],"music");
  for(const p of projects){
    assert.ok(project(p.related));
    assert.ok(p.team.every(person));
    assert.ok(search({q:p.topic}).includes(p));
  }
  assert.ok(project(issue.opening).role);
  assert.equal(new Set([issue.lead,issue.opening,issue.challenge.id]).size,3);
});

test("topics, keywords, roles and connected people",()=>{
  for(const [q,id] of Object.entries({jazz:"music",physics:"space",walkability:"streets",imaging:"brain",history:"history",membrane:"water",farming:"farm",prosthetics:"hand"}))
    assert.ok(search({q}).some(p=>p.id===id));
  assert.ok(search({q:"jazz",tab:"students"}).some(p=>p.id==="theo"));
  assert.ok(search({q:"stars",tab:"researchers"}).some(p=>p.id==="simone"));
  assert.equal(search({open:true,topic:"Neuroscience"}).length,0);
  assert.equal(search({q:"no match here"}).length,0);
});

test("campus filters narrow the projects and their teams together",()=>{
  const f={campus:"uiuc",subject:"Agriculture",open:true,mode:"Hybrid"};
  assert.deepEqual(search(f).map(p=>p.id),["farm"]);
  for(const tab of ["researchers","students"]){
    const result=search({...f,tab});
    assert.equal(result.length,1);
    assert.ok(project("farm").team.includes(result[0].id));
    assert.deepEqual(search({...f,tab,campus:"peoria"}),[]);
  }
  assert.deepEqual(search({q:"ai"}).map(p=>p.id),["space"]);
  assert.deepEqual(search({q:"bio"}),search({subject:"Biology"}));
  assert.equal(search({department:"Natural resources"}).length,3);
  assert.deepEqual(search({...f,mode:"Remote"}),[]);
});

test("map directory, campus guides, grouped results and return links",t=>{
  const {state,db}=openStore(":memory:");
  t.after(()=>db.close());
  const map=query=>campusMap(new URL("http://localhost/map?"+query),state("")).body;
  const overview=map("subject=Agriculture");
  assert.equal(overview.match(/data-place=/g).length,10);
  assert.match(overview,/1 project · Preview/);
  assert.match(overview,/campus=uiuc&amp;subject=Agriculture/);
  assert.equal(map("view=list").match(/data-place=/g).length,5);
  const pilot=map("campus=uiuc&subject=Agriculture");
  assert.match(pilot,/href="\/map\?subject=Agriculture"/);
  assert.match(pilot,/\/projects\/farm\?from=%2Fmap%3Fcampus%3Duiuc%26subject%3DAgriculture/);
  assert.equal(pilot.match(/class="card"/g).length,1);
  for(const group of ["subject","department"]){
    const grouped=map("campus=uiuc&group="+group);
    assert.match(grouped,/class="research-group"/);
    const ids=[...grouped.matchAll(/href="\/projects\/([a-z]+)\?/g)].map(m=>m[1]);
    assert.deepEqual(ids.sort(),projects.map(p=>p.id).sort());
  }
  for(const campus of ["peoria","chicago","rockford","springfield"]){
    const guide=map("campus="+campus);
    assert.match(guide,/No projects listed here yet/);
    assert.ok(guide.includes("/request-campus?campus="+campus));
    assert.doesNotMatch(guide,/class="card"/);
  }
  assert.match(map("campus=peoria"),/University of Illinois College of Medicine Peoria/);
});

test("following, requesting and displaying a campus have separate privacy controls",async t=>{
  const {state,act,db}=openStore(":memory:");
  t.after(()=>db.close());
  const target="campus-uiuc";
  const a={kind:"affiliation",target:"peoria",role:"Student"};
  await assert.rejects(act("",a));
  await assert.rejects(act("",{kind:"save",target,on:"yes"}));
  await assert.rejects(act("",{kind:"follow",target:"campus-invalid",on:"yes"}));
  const guest=await act("",{kind:"follow",target,on:"yes"});
  assert.deepEqual(state(guest.key).affiliations,[]);
  await act(guest.key,{kind:"campus",title:"UI College of Medicine Peoria",email:"test@example.org"});
  assert.equal(state("").requests.length,0);
  const {key}=await act(guest.key,{kind:"register",handle:"maptester",password:"only-for-local-testing"});
  assert.deepEqual(state(key).following,[target]);
  assert.equal(state(key).requests[0].kind,"campus");
  await assert.rejects(act(key,{...a,visible:"on"}));
  await assert.rejects(act(key,{...a,role:"Verified"}));
  await act(key,a);
  assert.equal(state(key).affiliations[0].visible,0);
  const listed={kind:"profile",listed:"on",about:"Music"};
  await act(key,listed);
  const members=()=>explore(new URL("http://localhost/explore?tab=members"),state("")).body;
  assert.doesNotMatch(members(),/Peoria/);
  await act(key,{...a,visible:"on"});
  assert.match(members(),/Student · UIC · Peoria · Self-reported/);
  await act(key,{kind:"profile"});
  await act(key,listed);
  assert.doesNotMatch(members(),/Peoria/);
  await act(key,{...a,kind:"remove-affiliation"});
  assert.deepEqual(state(key).affiliations,[]);
  await act(key,{kind:"follow",target,on:"no"});
  assert.deepEqual(state(key).following,[]);
});

test("library privacy, opt-in discovery, account transfer and unfollow",async t=>{
  const store=openStore(":memory:");
  t.after(()=>store.db.close());
  const {act,state}=store;
  const {key}=await act("",{kind:"save",target:"music",on:"yes"});
  assert.deepEqual(state(key).saved,["music"]);
  assert.deepEqual(state("").saved,[]);
  const creds={handle:"testone",password:"testing-only-do-not-reuse"};
  const a=await act(key,{kind:"register",...creds});
  assert.deepEqual(state(key).saved,[]);
  assert.equal(state("").members.length,0);
  await act(a.key,{kind:"profile",listed:"on",about:"Art history"});
  const target="member-"+state("").members[0].id;
  const b=await act("",{kind:"follow",target,on:"yes"});
  assert.deepEqual(state(b.key).following,[target]);
  await act(a.key,{kind:"profile"});
  assert.deepEqual(state(b.key).following,[]);
  await assert.rejects(act(b.key,{kind:"follow",target,on:"yes"}));
  await act(a.key,{kind:"logout"});
  assert.equal(state(a.key).user,undefined);
  await assert.rejects(act("",{kind:"login",...creds,password:"incorrect password"}));
  const c=await act("",{kind:"login",...creds});
  assert.deepEqual(state(c.key).saved,["music"]);
  await act(c.key,{kind:"save",target:"music",on:"no"});
  assert.deepEqual(state(c.key).saved,[]);
});

test("requests are private, distinct and withdrawable",async t=>{
  const {act,state,db}=openStore(":memory:");
  t.after(()=>db.close());
  const data={email:"test@example.org",message:"Tell me more"};
  await assert.rejects(act("",{...data,kind:"join",target:"brain"}));
  await assert.rejects(act("",{...data,kind:"share",title:""}));
  const {key}=await act("",{...data,kind:"join",target:"history"});
  await act(key,{kind:"support",target:"music",...data});
  await act(key,{kind:"support",target:"impactarc",...data});
  await act(key,{kind:"share",title:"Community art",...data});
  assert.deepEqual(state(key).requests.map(r=>r.target),["","impactarc","music","history"]);
  assert.equal(state("").requests.length,0);
  await assert.rejects(act("",{kind:"withdraw",id:"1"}));
  await act(key,{kind:"withdraw",id:"1"});
  assert.equal(state(key).requests.length,3);
  assert.equal(db.prepare("SELECT * FROM newsletter").all().length,0);
  for(let i=0;i<2;i++)await act(key,{kind:"newsletter",email:data.email});
  assert.equal(db.prepare("SELECT * FROM newsletter").all().length,1);
});

test("public pages, assets and internal links return successful responses",async t=>{
  const server=makeServer(":memory:").listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const base="http://127.0.0.1:"+server.address().port;
  const get=path=>fetch(base+path);
  const urls=new Set(["/","/map","/map?view=list","/map?campus=uiuc","/map?campus=peoria","/request-campus","/explore","/people","/journal","/library","/about","/share","/support/impactarc","/explore?view=list","/?view=list",...projects.map(p=>"/projects/"+p.id),...people.map(p=>"/people/"+p.id)]);
  for(const path of [...urls]){
    const r=await get(path);
    assert.equal(r.status,200,path);
    const html=await r.text();
    assert.ok(html.includes('href="/map'));
    for(const match of html.matchAll(/(?:href|src)="(\/[^"]+)"/g))urls.add(match[1].replaceAll("&amp;","&"));
  }
  for(const path of urls){
    const r=await get(path);
    await r.arrayBuffer();
    assert.equal(r.status,200,path);
  }
  for(const path of ["/map?campus=missing","/join/brain","/about/missing","/data/impactarc.sqlite","/src/store.js"])assert.equal((await get(path)).status,404);
  assert.ok(!(await (await get("/explore?q=%22%3E%3Cscript%3E")).text()).includes('"><script>'));
  const payload={method:"POST",body:JSON.stringify({kind:"follow",target:"elena",on:"yes"})};
  assert.equal((await get("/action")).status,405);
  assert.equal((await fetch(base+"/action",payload)).status,403);
  const post=await fetch(base+"/action",{...payload,headers:{"content-type":"application/json","x-impactarc":"1"}});
  assert.equal(post.status,200);
  const cookie=post.headers.get("set-cookie").split(";")[0];
  assert.match(await (await fetch(base+"/library",{headers:{cookie}})).text(),/Listening to the same solo twice/);
  assert.doesNotMatch(await (await get("/library")).text(),/Listening to the same solo twice/);
});
