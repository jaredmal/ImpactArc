import test from "node:test";
import assert from "node:assert/strict";
import {once} from "node:events";
import {avatar,initials,portrait} from "../src/avatars.js";
import {people} from "../src/catalog.js";
import {makeServer} from "../src/server.js";

test("initials use public names or handles and preserve user-selected letters",()=>{
  assert.equal(initials({name:"Dr. Elena Vargas"}),"EV");
  assert.equal(initials({name:"  Éva de la Cruz  "}),"ÉC");
  assert.equal(initials({name:"王"}),"王");
  assert.equal(initials({handle:"student_22",email:"private@example.org"}),"S");
  assert.equal(initials({name:"Avery Smith",initials:"AJ"}),"AJ");
  assert.equal(initials({email:"private@example.org"}),"?");
  assert.match(avatar({handle:"artist",affiliations:[{site:"uiuc"}]}),/badge neutral/);
  assert.doesNotMatch(avatar({initials:"<i"}),/<I/);
});

test("only explicitly selected local portraits can overlay the original letters",()=>{
  for(const photo of ["../x.png","https://example.org/a.png","x.webp\"","a.js",undefined])
    assert.equal(portrait({photo}),null);
  const html=avatar({name:"Sam Lee",photo:"approved.webp"},"art");
  assert.match(html,/>SL<\/b>/);
  assert.match(html,/src="\/assets\/approved.webp"/);
});

test("people use matching artwork across the catalog and no demo portrait is served or shared",async t=>{
  const server=makeServer(":memory:",{}).listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const get=path=>fetch("http://127.0.0.1:"+server.address().port+path);
  const preview=await get("/assets/people-preview.png");
  assert.equal(preview.status,200);
  assert.equal(preview.headers.get("content-type"),"image/png");
  for(const tab of ["researchers","students"]){
    const grid=await (await get("/explore?tab="+tab)).text();
    const map=await (await get("/map?tab="+tab)).text();
    const group=people.filter(a=>a.role.toLowerCase()+"s"===tab);
    assert.ok(group.length);
    for(const a of group){
      assert.ok(grid.includes(avatar(a,"art")) && map.includes(avatar(a,"art")));
      const html=await (await get("/people/"+a.id)).text();
      assert.ok(html.includes(avatar(a,"cover")));
      assert.ok(!html.includes("/assets/"+a.id+".webp"));
      assert.match(html,/property="og:image" content="[^"]+\/assets\/people-preview.png"/);
      const schema=JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
      assert.equal(schema.mainEntity.image,undefined);
      assert.equal((await get("/assets/"+a.id+".webp")).status,404);
    }
    assert.ok(map.includes(avatar(group[0])));
  }
  const story=await (await get("/projects/music")).text();
  assert.match(story,/badge sound/);
  assert.match(story,/src="\/assets\/music.webp"/);
});
