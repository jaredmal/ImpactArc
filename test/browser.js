import {chromium} from "playwright";
import {strict as assert} from "node:assert";
import {once} from "node:events";
import {mkdir} from "node:fs/promises";
import {makeServer} from "../src/server.js";
import {projects,people} from "../src/catalog.js";

await mkdir("test-results",{recursive:true});
const server=makeServer(":memory:").listen(0,"127.0.0.1");
await once(server,"listening");
const base="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
  const p=await browser.newPage({reducedMotion:"reduce"});
  const errors=[];
  p.setDefaultTimeout(5000);
  p.on("pageerror",err=>errors.push(err.message));
  p.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
  const open=async path=>{
    const response=await p.goto(base+path);
    assert.equal(response.status(),200);
    await p.evaluate(()=>document.fonts.ready);
  };
  const checks=["/","/explore?q=Clean+water","/projects/water?from=%2Fexplore%3Fq%3DClean%2Bwater","/people/maya","/journal","/explore","/people","/library","/about","/share","/support/impactarc","/join/history","/explore?view=list","/library?view=account","/map","/map?campus=uiuc","/map?campus=peoria","/map?campus=uiuc&group=department","/request-campus","/guides/hidden-stars","/guides/getting-started","/library?view=alerts","/explore?q=remote+astronomy+research",...projects.map(p=>"/projects/"+p.id),...people.map(a=>"/people/"+a.id),"/map?tab=researchers","/explore?tab=students","/people?view=list"];
  for(const width of [1488,390,320,768,1024,1366]){
    await p.setViewportSize({width,height:width===1488?1058:844});
    for(const [i,path] of checks.entries()){
      await open(path);
      const bounds=await p.evaluate(()=>({
        width:document.documentElement.scrollWidth,
        broken:[...document.images].some(im=>im.complete&&im.naturalWidth===0),
        clipped:[...document.querySelectorAll(".avatar b")].some(el=>{
          if(!el.getClientRects().length)return false;
          const box=el.parentElement.getBoundingClientRect();
          const text=el.getBoundingClientRect();
          return !text.width||!box.width||el.scrollWidth>el.clientWidth+1||text.left<box.left-1||text.right>box.right+1||
            text.top<box.top-1||text.bottom>box.bottom+1;
        }),
        hero:document.querySelector(".hero h1")?.scrollWidth
      }));
      if(bounds.width>width+1||bounds.broken||bounds.clipped)errors.push({width,path,bounds});
      if((width===1488||width===390)&&(i<8||path==="/map?tab=researchers"||path==="/explore?tab=students")){
        await p.screenshot({path:`test-results/${width}-${i}.png`});
      }
    }
  }
  // Only the outer previews should bleed. Each step away from center must drop lower.
  const checkGallery=async width=>{
    const layout=await p.locator(".stage").evaluate(stage=>{
      const bounds=stage.getBoundingClientRect();
      const frames=[...stage.querySelectorAll(".print:not([hidden])")]
        .filter(el=>getComputedStyle(el).visibility==="visible")
        .sort((a,b)=>a.dataset.offset-b.dataset.offset);
      return frames.map(el=>{
        const img=el.querySelector("img");
        const rect=img.getBoundingClientRect();
        const visible=Math.min(rect.right,bounds.right)-Math.max(rect.left,bounds.left);
        return {id:el.dataset.id,width:rect.width/bounds.width,visible:visible/bounds.width,
          left:rect.left,right:rect.right,top:rect.top,mid:rect.top+rect.height/2,
          bottom:rect.bottom,position:getComputedStyle(img).objectPosition};
      });
    });
    const mobile=width<=660;
    assert.equal(layout.length,mobile?3:5);
    const middle=Math.floor(layout.length/2);
    const active=layout[middle];
    assert.ok(active.width>=(mobile ? .65 : .31) && active.visible===active.width);
    if(active.id==="water")assert.equal(active.position,"50% 0%");
    for(const [i,frame] of layout.entries()){
      if(i===middle)continue;
      const inner=layout[i+(i<middle?1:-1)];
      assert.ok(frame.top>inner.top && frame.mid>inner.mid && frame.bottom<=active.bottom+1);
      assert.ok(i<middle?frame.right<inner.left:frame.left>inner.right);
      if(i===0||i===layout.length-1)assert.ok(frame.visible>.10 && frame.visible<frame.width);
      else assert.equal(frame.visible,frame.width);
    }
    return active.id;
  };
  for(const [width,height] of [[320,640],[390,844],[660,800],[661,800],[1024,582],[1440,818],[2048,1164],[1920,800]]){
    await p.setViewportSize({width,height});
    await open("/");
    assert.equal(await checkGallery(width),"water");
    if(width===1440)await p.screenshot({path:"test-results/gallery-laptop.png"});
    if(width===1440||width===390){
      const seen=new Set();
      for(let i=0;i<projects.length;i++){
        await p.click("#next");
        const id=await checkGallery(width);
        seen.add(id);
        if(width===1440&&id==="farm")await p.screenshot({path:"test-results/gallery-farm.png"});
      }
      assert.equal(seen.size,projects.length);
    }
  }
  await p.setViewportSize({width:1366,height:844});
  await open("/");
  assert.equal(await p.locator(".spotlight,.campaign").count(),0);
  await open("/people");
  assert.equal(await p.locator(".spotlight,.nomination").count(),0);
  await open("/projects/farm");
  assert.equal(await p.locator(".campaign").count(),0);
  assert.equal(await p.locator('a[href="/support/farm"]').count(),1);
  await open("/?feature=music");
  const initial=await p.locator(".caption h2").textContent();
  await p.click("#next");
  assert.notEqual(await p.locator(".caption h2").textContent(),initial);
  await p.click("#previous");
  assert.equal(await p.locator(".caption h2").textContent(),initial);
  await p.click("#list-link");
  assert.equal(await p.locator(".rows .card").count(),projects.length);
  await p.click("#gallery-link");
  await p.click(".caption a");
  await p.click(".lead [data-kind=follow]");
  await p.waitForSelector(".lead [aria-pressed=true]");
  await p.click(".byline");
  assert.match(p.url(),/people\/elena/);
  await p.click("a[aria-label=Search]");
  await p.fill("input[name=q]","photograph");
  await p.press("input[name=q]","Enter");
  await p.click("[data-panel]");
  await p.check("[name=open]");
  await p.click("#filters button");
  assert.ok(await p.locator(".card").count()>0);
  await p.click(".card .mark >> nth=0");
  await p.waitForSelector(".card [aria-pressed=true]");
  await p.click(".card a >> nth=0");
  await p.click("[data-back]");
  await p.waitForURL(/explore.*open=1/);
  await open("/journal");
  await p.check("#guess input[value='1']");
  await p.click("#guess .primary");
  assert.match(await p.locator("#answer h3").innerText(),/Exactly/);
  await open("/join/music");
  await p.fill("[name=email]","test@example.org");
  await p.fill("[name=message]","I can help annotate clips.");
  await p.click(".fields button");
  await p.click(".review .primary");
  await p.click(".receipt a");
  await p.click("[data-action=withdraw] button");
  await p.waitForSelector(".empty");
  await p.setViewportSize({width:390,height:844});
  await open("/");
  await p.click("#menu");
  await p.click("#navigation a[href='/people']");
  await p.waitForURL("**/people");
  await open("/map");
  await p.click(".pin.peoria");
  await p.waitForSelector(".guide-body");
  await p.click(".back");
  await p.selectOption("[name=subject]","Agriculture");
  await p.click(".map-fields .primary");
  await p.waitForURL(/subject=Agriculture/);
  await p.click(".pin.uiuc");
  await p.waitForSelector(".campus-page");
  assert.equal(await p.locator(".card").count(),1);
  await p.click(".card a");
  await p.click("[data-back]");
  await p.waitForURL(/campus=uiuc.*subject=Agriculture/);
  await p.click(".active-filter a");
  await p.click(".grouping a:has-text('Department')");
  await p.waitForSelector(".research-group");
  assert.equal(await p.locator(".research-group .card").count(),projects.length);
  await open("/explore?q=astronmy");
  await p.getByRole("link",{name:/Did you mean/}).click();
  await p.waitForSelector(".card");
  await p.click(".notify summary");
  await p.click(".notify .primary");
  await p.waitForURL("**/library?view=alerts");
  await p.click("[data-action=alert-pause] button");
  await p.waitForSelector("[data-action=alert-resume]");
  await p.click("[data-action=alert-resume] button");
  await p.waitForSelector("[data-action=alert-pause]");
  await p.click("[data-action=alert-remove] button");
  await p.waitForSelector(".alert-list > p");
  await p.waitForFunction(()=>!document.querySelector("[data-action=alert-remove]"));
  await open("/map?campus=uiuc&subject=Agriculture&mode=Remote");
  await p.click(".notify summary");
  await p.click(".notify .primary");
  await p.waitForSelector(".alert-list article");
  assert.match(await p.locator(".alert-list article").innerText(),/0 current matches/);
  await open("/people/simone");
  await p.click(".selected");
  await p.click(".lead [data-copy]");
  assert.equal(await p.inputValue("dialog input"),base+"/projects/space");
  await p.press("dialog button","Escape");
  await p.click("a:has-text('Back to Dr. Simone Gray')");
  await p.waitForURL("**/people/simone");
  console.log("Browser issues",errors);
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
  server.close();
}
