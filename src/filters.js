import {subjects,departments,modes,projects} from "./catalog.js";
import {esc,icon} from "./ui.js";
import {site} from "./campuses.js";

export const tabs = ["projects","researchers","students"];
const options = {
  subject:subjects, topic:projects.map(p=>p.topic).sort(),
  department:departments, mode:modes
};
export function criteria(url){
  const params=url.searchParams;
  const tab=params.get("tab") || (url.pathname==="/people"?"researchers":"projects");
  const selected = {q:(params.get("q")||"").slice(0,100).trim(),
    tab:[...tabs,"members"].includes(tab)?tab:"projects",open:params.get("open")==="1"?"1":"",
    campus:site(params.get("campus"))?.id || ""};
  for(const [k,choices] of Object.entries(options)){
    const value=params.get(k);
    selected[k]=choices.includes(value)?value:"";
  }
  return selected;
}

export function route(path,filters,changes={}){
  const params = new URLSearchParams();
  const all = {...filters,...changes};
  for(const [k,v] of Object.entries(all)){
    if(all.tab==="members" && !["q","tab"].includes(k))continue;
    if(v && !(k==="tab" && v==="projects"))params.set(k,v);
  }
  return path+(params.size?"?"+params:"");
}

export function dropdown(f,key,label,empty){
  return `<label>${label}<select name="${key}">
    <option value="">${empty}</option>
    ${options[key].map(v=>`<option${v===f[key]?" selected":""}>${esc(v)}</option>`).join("")}
    </select></label>`;
}

export const filterPanel = f => `
  ${dropdown(f,"topic","Topic","All topics")}
  ${dropdown(f,"department","Department","All departments")}
  ${dropdown(f,"mode","Participation","Any format")}
  <label class="check"><input type="checkbox" name="open" value="1" ${f.open?"checked":""}>Open roles only</label>`;
export function active(f,reset,withQuery=false){
  const labels=[withQuery&&f.q&&"“"+f.q+"”",f.subject,f.topic,f.department,f.mode,f.open&&"Open roles"].filter(Boolean);
  return labels.length?`<div class="active-filter">${labels.map(esc).join(" · ")} <a href="${esc(reset)}">Clear filters ${icon("X")}</a></div>`:"";
}
