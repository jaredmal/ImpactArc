const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
// Failed or withdrawn local portraits reveal the original initials underneath.
for(const photo of $$(".avatar > img")){
  photo.addEventListener("error",()=>photo.remove(),{once:true});
  if(photo.complete&&!photo.naturalWidth)photo.remove();
}
const menu = $("#menu");
function toggle(button,panel){
  const open=button.getAttribute("aria-expanded")!=="true";
  button.setAttribute("aria-expanded",String(open));
  panel.classList.toggle("open",open);
  return open;
}
menu.onclick=()=>toggle(menu,$("#navigation"));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){
    const open=$("button[aria-expanded=true]");
    if(open){open.click();open.focus();}
  }
});
for(const b of $$("[data-panel]")){
  const panel=document.getElementById(b.dataset.panel);
  b.onclick=()=>{panel.hidden=!toggle(b,panel);};
}

// Keep one real set of links in the DOM so focus and the selected print survive rotation.
function carousel(){
  const stage=$(".stage");
  const slides=$$(".print");
  const half=Math.floor(slides.length/2);
  let index=slides.findIndex(s=>s.dataset.offset==="0");
  function choose(n){
    index=(n+slides.length)%slides.length;
    const selected=slides[index];
    slides.forEach((slide,i)=>{
      const offset=(i-index+slides.length+half)%slides.length-half;
      slide.dataset.offset=offset;
      slide.inert=Math.abs(offset)>2;
      slide.hidden=slide.inert;
    });
    $(".caption h2").textContent=selected.dataset.title;
    $(".caption small").textContent=selected.dataset.label;
    $(".caption a").href=selected.href;
    const url=new URL(location.href);
    url.searchParams.set("feature",selected.dataset.id);
    $("#list-link").href="/?view=list&feature="+selected.dataset.id;
    history.replaceState(null,"",url);
  }
  $("#next").onclick=()=>choose(index+1);
  $("#previous").onclick=()=>choose(index-1);
  $("#carousel").onkeydown=e=>{
    if(!["ArrowRight","ArrowLeft"].includes(e.key))return;
    e.preventDefault();
    choose(index+(e.key==="ArrowRight"?1:-1));
    if(e.target.closest(".print"))slides[index].focus({preventScroll:true});
  };
  let start,swiped=false;
  stage.addEventListener("touchstart",e=>{start=e.touches[0];swiped=false;},{passive:true});
  stage.addEventListener("touchend",e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    swiped=Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5;
    if(swiped)choose(index+(dx>0?-1:1));
    start=null;
  });
  for(const [i,slide] of slides.entries())slide.onclick=e=>{
    if(swiped&&e.detail){e.preventDefault();swiped=false;return;}
    if(i!==index){e.preventDefault();choose(i);}
  };
}
if($("#carousel"))carousel();
if($("[data-back]") && document.referrer){
  const prev=new URL(document.referrer);
  if(prev.origin===location.origin && ["/explore","/people","/","/map"].includes(prev.pathname)){
    $("[data-back]").onclick=e=>{
      if(history.length>1&&!e.metaKey&&!e.ctrlKey){e.preventDefault();history.back();}
    };
  }
}
if($("#guess")){
  function reveal(answer){
    $("#guess").hidden=true;
    $("#answer h3").textContent=(answer===$("#guess").dataset.correct?"Exactly! ":"Answer · ")+$("#guess label:nth-of-type("+(Number($("#guess").dataset.correct)+1)+")").textContent;
    $("#answer").hidden=false;
    $(".clue").classList.add("revealed");
    $("#answer").focus();
  }
  $("#guess").onsubmit=e=>{e.preventDefault();reveal(new FormData(e.target).get("answer"));};
  $("#skip").onclick=()=>reveal(null);
}

// Scale longer text in the large editorial search box without moving the results.
const queryField=$(".query input");
if(queryField){
  const fitQuery=()=>{
    const length=queryField.value.length;
    queryField.classList.toggle("medium",length>16 && length<=25);
    queryField.classList.toggle("long",length>25);
  };
  queryField.addEventListener("input",fitQuery);
  fitQuery();
}
const shareDialog=$("#share");
for(const button of $$("[data-copy]")){
  button.onclick=()=>{
    shareDialog.querySelector("h3").textContent=button.getAttribute("aria-label");
    shareDialog.querySelector("input").value=new URL(button.dataset.copy,location.origin).href;
    shareDialog.querySelector("[role=status]").textContent="";
    shareDialog.showModal();
  };
}
$("#copy-link").onclick=async()=>{
  const field=shareDialog.querySelector("input");
  const message=shareDialog.querySelector("[role=status]");
  try{
    await navigator.clipboard.writeText(field.value);
    message.textContent="Link copied.";
  }catch{
    field.focus();field.select();
    message.textContent="Link selected. Use your device’s copy command.";
  }
};

async function post(fields){
  const response=await fetch("/action",{method:"POST",headers:{"Content-Type":"application/json","X-ImpactArc":"1"},body:JSON.stringify(fields)});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||"Please try again.");
  return data.message;
}
let timeout;
function toast(text){
  clearTimeout(timeout);
  $("#toast").textContent=text;
  timeout=setTimeout(()=>$("#toast").textContent="",3200);
}
for(const b of $$(".mark")){
  b.onclick=async()=>{
    const {kind,id}=b.dataset;
    const on=b.getAttribute("aria-pressed")!=="true";
    const controls=$$(`button[data-kind="${kind}"][data-id="${id}"]`);
    controls.forEach(button=>button.disabled=true);
    try {
      const message=await post({kind,target:id,on:on?"yes":"no"});
      if(location.pathname==="/library"){location.reload();return;}
      for(const item of controls){
        const name=kind==="save"?(on?"Saved":"Save"):(on?"Following":"Follow")+(id.startsWith("campus-")?" campus":"");
        item.setAttribute("aria-pressed",String(on));
        item.setAttribute("aria-label",(name+" "+item.dataset.object).trim());
        item.querySelector("span").textContent=name;
      }
      toast(message);
    }catch(error){toast(error.message);}
    finally{controls.forEach(button=>button.disabled=false);}
  };
}
for(const form of $$("form[data-action]")){
  const kind=form.dataset.action;
  const status=form.querySelector("[role=status]");
  const review=form.querySelector(".review");
  const fields=form.querySelector(".fields");
  if(review)form.querySelector("[data-edit]").onclick=()=>{
    review.hidden=true; fields.hidden=false;
    fields.querySelector("input").focus();
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const body=Object.fromEntries(new FormData(form));
    if(review&&review.hidden){
      review.querySelector("p").textContent=[body.title,body.email,body.message].filter(Boolean).join("\n\n");
      fields.hidden=true;review.hidden=false;
      review.querySelector("button").focus();return;
    }
    const buttons=form.querySelectorAll("button");
    buttons.forEach(b=>b.disabled=true);
    status.textContent="Saving…";
    try{
      status.textContent=await post({...body,kind});
      if(review){
        review.hidden=true;
        form.querySelector(".receipt").hidden=false;
      }else if(kind==="newsletter"){
        form.reset();
        form.querySelector("button").hidden=true;
        form.querySelector("label").hidden=true;
      }else{
        const next=new URL("/library",location.origin);
        next.searchParams.set("view",kind.startsWith("alert")?"alerts":kind==="withdraw"?"requests":"account");
        if(["login","register"].includes(kind)&&form.dataset.campus)next.searchParams.set("campus",form.dataset.campus);
        if(next.searchParams.has("campus")||["affiliation","remove-affiliation"].includes(kind))next.hash="campuses";
        location.replace(next);
      }
    }catch(error){status.textContent=error.message;}
    finally{buttons.forEach(b=>b.disabled=false);}
  };
}
window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});

// Let a keyboard or pointer selection in either surface highlight the same place.
for(const target of $$("[data-place]")){
  const matches=$$("[data-place]").filter(node=>node.dataset.place===target.dataset.place);
  const highlight=()=>matches.forEach(el=>el.classList.toggle("highlight",
    matches.some(m=>m.matches(":hover,:focus-visible"))));
  for(const event of ["pointerenter","pointerleave","focus","blur"])target.addEventListener(event,highlight);
}
const affiliation=$("#affiliation");
if(affiliation){
  const preview=()=>{
    const {role,target}=affiliation.elements;
    $("#tag-preview").textContent=!role.value||!target.value?"":role.value+" · "+target.selectedOptions[0].text+" · Self-reported";
  };
  affiliation.elements.target.onchange=()=>{
    const {role,target,visible}=affiliation.elements;
    const selected=target.selectedOptions[0].dataset;
    role.value=selected.role||"";
    if(visible)visible.checked=selected.public==="1";
  };
  affiliation.onchange=preview;
  preview();
}
