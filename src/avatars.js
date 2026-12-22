// Artwork uses a 300-unit square, leaving the lower left clear for letters.
// Build once, independent of project order, searches and private affiliations.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
const paths=(n,draw)=>`<path d="${repeat(n,draw)}"/>`;
const rings=(x,y,size)=>repeat(14,i=>
  `<circle cx="${(x+i*.6).toFixed(1)}" cy="${(y+i*.8).toFixed(1)}" r="${Math.round(size*(.16+.063*i))}"/>`);

const art={
  sound:paths(33,i=>`M-5 ${40+5*i}C107 ${258-6*i} 165 ${-175+5*i} 310 ${61+7.5*i}`),
  orbits:`<g transform="translate(242 55) rotate(-38)">${repeat(13,i=>
    `<ellipse rx="${121+i*11}" ry="${24+i*7}"/>`)}</g>
    <path d="M82 99h12m-6-6v12M217 45h18m-9-9v18M252 212h8m-4-4v8"/>
    <g fill="white" stroke="none">${repeat(44,i=>{
      const x=(i*71+29)%300,y=(i*i*17+11*i+43)%301;
      return x<176 && y>153?"":`<circle cx="${x}" cy="${y}" r="${1+i%3*.4}"/>`;
    })}</g>`,
  cells:rings(70,-27,115)+rings(287,115,119)+rings(161,64,34)+rings(247,273,30),
  fields:paths(39,i=>`M-8 ${13+4*i}C115 ${158-4*i} 199 ${-134+6*i} ${223+9*i} 315`),
  waves:paths(30,i=>`M-3 ${-24+5*i}c`+`25 -42 30 42 54 ${2+i*.5} `.repeat(6)),
  pages:paths(21,i=>`M-3 ${14+i*5}L${59+6*i} ${-19+i*5} ${284-3*i} ${60+i*5} 320 ${34+i*7}`),
  blocks:[[20,-120],[108,-40],[211,50],[213,184],[-67,52]].map(([x,y])=>
    `<g transform="translate(${x} ${y}) rotate(34)">${paths(20,i=>`M${i%5*26} ${Math.floor(i/5)*32}h20v25h-20Z`)}</g>`).join(""),
  circuits:paths(20,i=>`M${23+i*10} -3V${30+i*2}L${92+i*10} ${90+i*7}H308`),
  neutral:paths(20,i=>`M-5 ${135-i*5}Q200 ${-115+i*7} 310 ${120+i*6}`)
};
const fields=new Map([
  ["Agriculture","fields"],["Biology","cells"],["Neuroscience","cells"],
  ["Music Performance","sound"],["Astronomy","orbits"],["Bioengineering","cells"],
  ["Environmental Engineering","waves"],["Natural Resources & Environmental Sciences","fields"],
  ["History","pages"],["Urban Planning","blocks"],["Computer Engineering","circuits"]
]);

const segments=new Intl.Segmenter(undefined,{granularity:"grapheme"});
function first(value){
  return segments.segment(value).containing(0)?.segment||"";
}
export function initials({name,handle,initials:preferred}){
  const words=(name||handle||"").trim().replace(/^(?:dr|prof|mr|ms|mrs)\.?\s+/i,"").split(/\s+/);
  const label=preferred?.trim() || first(words[0])+(words.length>1?first(words.at(-1)):"");
  return Array.from(segments.segment(label.toUpperCase()),s=>s.segment).slice(0,2).join("")||"?";
}

// Only explicitly provided local portraits are eligible. Never guess a filename from an ID.
export function portrait(person){
  return /^[a-z0-9_-]+\.(?:png|webp)$/i.test(person.photo||"")?"/assets/"+person.photo:null;
}

export function avatar(person,cls=""){
  const theme=fields.get(person.field)||"neutral";
  const compact=!cls;
  const photo=portrait(person);
  const letters=initials(person).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  return `<span class="avatar ${compact?"badge":cls} ${theme}" aria-hidden="true">
    ${compact?"":`<svg viewBox="0 0 300 300" preserveAspectRatio="none" fill="none" focusable="false">${art[theme]}</svg>`}
    <b dir="auto">${letters}</b>
    ${photo?`<img alt="" src="${photo}" decoding="async">`:""}
  </span>`;
}
