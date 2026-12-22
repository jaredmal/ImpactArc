// Fictional pilot content only. Never imply enrollment, appointments or gifts are confirmed.
import {site} from "./campuses.js";
export const campus = site("uiuc").name;
export const people = [
  {
    sites:["uiuc"],
    id:"elena",name:"Dr. Elena Vargas",role:"Researcher",field:"Music Performance",
    question:"What makes two notes swing?",accent:"swing",
    bio:"I listen to the way improvisers make a melody their own. My work brings performance, timing and local music history together."
  },
  {
    sites:["uiuc"],
    id:"theo",name:"Theo Park",role:"Student",field:"History",
    question:"What can a photograph leave out?",accent:"leave out",
    bio:"I work with oral histories and neighborhood archives. I’m learning how to pair a memory with an image without losing the voice behind it."
  },
  {
    sites:["uiuc"],
    id:"simone",name:"Dr. Simone Gray",role:"Researcher",field:"Astronomy",
    question:"Where do new stars begin?",accent:"new stars",
    bio:"I compare telescope images across wavelengths to see what dust can hide. I like helping students spot the clues that deserve another look."
  },
  {
    sites:["uiuc"],
    id:"leo",name:"Leo Hart",role:"Student",field:"Urban Planning",
    question:"Who sets the pace of a city?",accent:"pace",
    bio:"I walk neighborhood routes to document barriers to everyday movement. I want to learn how street design can reflect more people’s needs."
  },
  {
    sites:["uiuc"],
    id: "maya", name: "Dr. Maya Chen", role: "Researcher", field: "Environmental Engineering",
    question: "How do we catch what we can’t see in water?", accent: "can’t see",
    bio: "I study how water moves through thin membranes. My favorite part is taking a question from the river back to the lab."
  },
  {
    sites:["uiuc"],
    id: "james", name: "Dr. James Ellis", role: "Researcher", field: "Bioengineering",
    question: "How does a hand know how hard to hold on?", accent: "hold on",
    bio: "I build tools to study how nerves and hands communicate. I work with students who like to take machines apart and put them back together."
  },
  {
    sites:["uiuc"],
    id: "nia", name: "Nia Brooks", role: "Student", field: "Natural Resources & Environmental Sciences",
    question: "What can a field tell us about a river?", accent: "a river",
    bio: "I compare stream surveys with changes in the landscape. I’m learning how to read aerial images and collect consistent field notes."
  },
  {
    sites:["uiuc"],
    id: "ravi", name: "Ravi Patel", role: "Student", field: "Computer Engineering",
    question: "Can we build a sense of touch?", accent: "touch",
    bio: "I work on sensors, image annotation and small experiments. I want to learn how our lab prototypes behave outside a controlled setting."
  }
];

export const projects = [
  {
    sites:["uiuc"], department:"Music", mode:"Remote", subjects:["Arts & humanities"],
    id:"music",topic:"Music",area:"Arts",title:"What makes a jazz solo swing?",
    alt:"Gold saxophone keys against a vivid blue background",team:["elena","theo"],
    tags:"art rhythm music performance sound improvisation jazz culture listening humanities audio",
    intro:"We’re listening for the tiny timing choices that give a performance its feel.",
    question:"How much space is there between two notes?",
    story:"Two musicians can read the same phrase and make it sound entirely different. One might linger on the first note while the other plays just behind the beat.",
    method:"We mark phrases in recordings, then ask performers how they hear them. Their descriptions sit alongside our timing measurements, so a graph never gets the last word.",
    role:"Listening session assistant",time:"2 hours a week",task:"Organize clips and annotate phrases alongside student musicians.",
    date:"2026-12-18",update:"Listening to the same solo twice",note:"We’re comparing how musicians describe a phrase before and after they see the timing marks.",
    need:"Recording sessions and artist stipends",related:"history"
  },
  {
    sites:["uiuc"], department:"Urban planning", mode:"In person", subjects:["Society & policy"],
    id:"streets",topic:"Urban studies",area:"Social sciences",title:"Who has time to cross?",
    alt:"People crossing broad white stripes in low afternoon sunlight",team:["leo","theo"],
    tags:"urban planning cities walkability accessibility public policy social science mobility community transportation economics",
    intro:"We’re studying how crossing times shape the routes people choose on foot.",
    question:"What makes a short walk feel long?",
    story:"A few seconds can change how a crossing feels. Someone carrying groceries might avoid a direct route if the signal turns too quickly.",
    method:"We record signal lengths and walking distances at public crossings. The team compares street designs without recording individual identities.",
    role:"Neighborhood survey assistant",time:"2 hours a week",task:"Document curb cuts and signal timing on walking routes with a partner.",
    date:"2026-12-20",update:"A closer look at the walk to campus",note:"We’re adding curb ramps and waiting areas to the next route survey.",
    need:"Accessible route surveys and community workshops",related:"history"
  },
  {
    sites:["uiuc"], department:"Astronomy", mode:"Remote", subjects:["Space & physics", "Computing"],
    id:"space",topic:"Astronomy",area:"Physical sciences",title:"Finding the birthplaces of stars",
    alt:"A bright red and violet nebula against a star field",team:["simone","ravi"],
    tags:"physics mathematics astronomy data science telescope computer science astrophysics space stars galaxies machine learning ai artificial intelligence",
    intro:"We’re comparing images of gas and dust to find regions where stars might be forming.",
    question:"What hides behind a cloud of dust?",
    story:"A dark patch in a sky survey might be a gap, or it might be dust blocking the light behind it. Looking at the same region in different wavelengths can change the picture.",
    method:"We align images of the same sky region, then look for objects visible in one band but faint in another. The team checks unusual matches by hand.",
    role:"Image analysis assistant",time:"3 hours a week",task:"Compare image pairs and flag regions for follow-up with the observing team.",
    date:"2026-12-14",update:"One cloud, two views",note:"We’ve lined up the first image pairs and are checking for shifts between surveys.",
    need:"Observing time and student analysis workshops",related:"brain"
  },
  {
    sites:["uiuc"], department:"History", mode:"Hybrid", subjects:["Arts & humanities", "Society & policy"],
    id:"history",topic:"Public history",area:"Humanities",title:"Main Street, in living memory",
    alt:"A historic street photograph aligned with the present-day view",team:["theo","elena"],
    tags:"history humanities neighborhood migration community language oral histories storytelling archive photography literature memory public art",
    intro:"We’re pairing old street photographs with stories about the places that have changed.",
    question:"Who gets to tell the story of a street?",
    story:"An old storefront photo tells us where a shop stood. A neighbor’s memory might tell us what played on its radio, or why people gathered outside.",
    method:"We match each image to a location and invite contributors to describe the sounds and routines they remember. Contributors decide what can be shared.",
    role:"Archive assistant",time:"3 hours a week",task:"Catalog images, check captions and help prepare transcripts for review.",
    date:"2026-12-16",update:"A streetcar route in photographs",note:"A group of photographs prompted a new question about how the end of a streetcar line changed local businesses.",
    need:"Archiving materials and transcription support",related:"streets"
  },
  {
    sites:["uiuc"], department:"Environmental engineering", mode:"In person", subjects:["Engineering", "Environment"],
    id: "water", topic: "Water quality", area: "Environment", title: "A better filter for clean water",
    alt: "Sunlight through a flask of water held in a blue glove", team: ["maya","ravi"],
    tags: "drinking water membrane filtration pollutants clean water chemistry lab",
    intro: "We’re testing how thin membranes can keep pollutants out of drinking water.",
    question: "What does a filter miss?",
    story: "Imagine a screen so fine that water can pass through while some particles stay behind. A membrane can work that way, but size is only part of the picture. The surface of the material can change what sticks to it.",
    method: "We run the same sample through different membranes, then compare what gets through and how quickly the water flows. Our next question is whether a filter that works on day one will still work after repeated use.",
    role: "Student research assistant", time: "3 hours a week", task: "Label water samples and help log changes in flow during supervised bench tests.",
    date: "2026-12-17", update: "A second filter goes into testing", note: "Our first comparison raised a new question about flow rate. We’re adding a second membrane to the next round of tests.",
    need: "Additional filter samples and water quality testing supplies", related: "algae"
  },
  {
    sites:["uiuc"], department:"Natural resources", mode:"", subjects:["Environment", "Biology"],
    id: "algae", topic: "Ecology", area: "Environment", title: "Tracking algae from above",
    alt: "Lime green ribbons on a lake seen from above", team: ["maya","nia"],
    tags: "clean water water quality lake satellite remote sensing field algae blooms",
    intro: "We compare aerial photographs with samples collected along the shore.",
    question: "Can a photograph tell us when a lake is changing?",
    story: "Green ribbons on a lake can be a sign of algae. A camera sees color, but it can’t tell us on its own what made the water look green.",
    method: "We pair each flight with observations at the water’s edge. By keeping a record of light, wind and location, we can compare the same cove across different days.",
    date: "2026-12-10", update: "How we photograph an algae bloom", note: "An overhead view puts a single sample in context. We’ve mapped the shoreline views we want to repeat next season.",
    need: "Field sampling kits and access to aerial imagery", related: "shells"
  },
  {
    sites:["uiuc"], department:"Natural resources", mode:"Remote", subjects:["Biology", "Environment"],
    id: "shells", topic: "River health", area: "Environment", title: "What mussels can tell us",
    alt: "Brown freshwater mussel shells with iridescent interiors", team: ["maya","nia"],
    tags: "clean water freshwater rivers biology ecology field stream monitoring",
    intro: "We’re looking for patterns in freshwater mussel surveys across Illinois streams.",
    question: "What changes when a river gets quieter?",
    story: "Freshwater mussels spend much of their lives in one patch of riverbed. A survey of where different species live can offer clues about the habitats around them.",
    method: "We compare photographs and field records, noting where observations are missing. A blank on a map might simply mean that nobody looked there.",
    role: "Field records volunteer", time: "2 hours a week", task: "Organize shell photographs and transcribe notes from survey teams.",
    date: "2026-12-06", update: "The first survey notebooks are digitized", note: "We’re checking place names across surveys before comparing the records.",
    need: "Archival scanning and field documentation", related: "water"
  },
  {
    sites:["uiuc"], department:"Crop sciences", mode:"Hybrid", subjects:["Agriculture", "Environment"],
    id: "farm", topic: "Agriculture", area: "Food systems", title: "A soil that holds on to rain",
    alt: "Green research plots and farm buildings in the Illinois landscape", team: ["nia","maya"],
    tags: "food sustainability climate soil agriculture drought farming crops rainfall",
    intro: "We’re measuring how long different field plots stay damp after a storm.",
    question: "How long does rain stay in the soil?",
    story: "Two fields can receive the same rain and dry at different speeds. A patch of cover crops might change how water enters the ground and how fast it leaves.",
    method: "We match soil readings to weather records and compare fields across the growing season. The team is checking whether differences persist at several depths.",
    role: "Data assistant", time: "4 hours a week", task: "Compare moisture sensor logs with rainfall records and flag missing readings.",
    date: "2026-12-02", update: "A season of sensor readings", note: "We’ve paired the field logs with a local rainfall record for the first comparison.",
    need: "Soil probes and sensor maintenance", related: "wing"
  },
  {
    sites:["uiuc"], department:"Bioengineering", mode:"In person", subjects:["Engineering", "Health", "Computing"],
    id: "hand", topic: "Robotics", area: "Engineering", title: "A gentler robotic grip",
    alt: "A jointed robotic hand against bright yellow", team: ["james","ravi"],
    tags: "robotics engineering grip touch sensor feedback design computing prosthetics",
    intro: "We’re designing a robotic hand that adjusts its grip as an object starts to slip.",
    question: "Can a robot hold a paper cup without crushing it?",
    story: "A cup changes shape as a hand closes. Picking it up means finding a grip firm enough to lift it and gentle enough to keep it intact.",
    method: "Pressure sensors in the fingertips give us a record of each attempt. We vary one setting at a time and compare the results across materials.",
    role: "Prototype tester", time: "3 hours a week", task: "Help prepare test objects and compare sensor readings across trials.",
    date: "2026-11-26", update: "A softer fingertip", note: "The next prototype uses a flexible contact surface. We’ll repeat the paper cup trials.",
    need: "Replacement sensors and prototyping materials", related: "brain"
  },
  {
    sites:["uiuc"], department:"Natural resources", mode:"", subjects:["Biology", "Environment"],
    id: "wing", topic: "Biodiversity", area: "Environment", title: "Rest stops for monarchs",
    alt: "The orange scales and black veins of a monarch wing", team: ["nia"],
    tags: "butterfly insects monarch pollinators migration prairie ecology biology",
    intro: "We’re tracing the patches of flowering plants that migrating monarchs visit.",
    question: "Where does a butterfly stop on a long journey?",
    story: "A patch of flowers beside a field can be a place to refuel. To understand which places matter, our team records both visiting butterflies and the flowers in bloom.",
    method: "Student observers repeat short walks along fixed routes. We compare the time of day and weather before comparing sightings.",
    date: "2026-11-19", update: "A new set of prairie walks", note: "This season’s observations are ready to compare with the bloom calendar.",
    need: "Prairie monitoring supplies", related: "farm"
  },
  {
    sites:["uiuc"], department:"Bioengineering", mode:"", subjects:["Biology", "Health"],
    id: "brain", topic: "Neuroscience", area: "Health", title: "How neurons share a signal",
    alt: "Illustration of bright branching neurons on a deep blue background", team: ["james","ravi"],
    tags: "brain neuroscience neural networks signal biology imaging cells nerves",
    intro: "We use images of branching nerve cells to study how signals travel.",
    question: "How do tiny branches carry a message?",
    story: "A nerve cell receives signals through branching structures. We’re curious about how the arrangement of those branches shapes a cell’s response.",
    method: "We trace the branches in images, compare the traces and use simple models to test how different shapes might change a signal.",
    date: "2026-11-15", update: "Comparing two tracing methods", note: "We’re reviewing the places where two independent outlines disagree.",
    need: "Imaging time and student training", related: "hand"
  }
];

export const gallery = ["wing","brain","water","farm","hand","music","history","algae","space","streets","shells"];
export const project = id => projects.find(p => p.id === id);
export const person = id => people.find(p => p.id === id);
export const workBy = id => projects.filter(p => p.team.includes(id));

export const subjects = [...new Set(projects.flatMap(p=>p.subjects))].sort();
export const departments = [...new Set(projects.map(p=>p.department))].sort();
export const modes = [...new Set(projects.map(p=>p.mode).filter(Boolean))].sort();

// Resolve work arrangements separately from words such as "remote sensing".
const normalize = value => value.normalize("NFKD").toLowerCase()
  .replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const aliases = new Map([["bio","biology"],["ag","agriculture"],["astro","astronomy"],
  ["agricultural","agriculture"],["arts","art"],["musical","music"],
  ["neural","neuro"],["robots","robotics"],["robot","robotics"]]);
export function interpret(q){
  let query=normalize(q);
  const work=query.match(/\b(remote(?! sensing\b)|hybrid|in person|on site|online)\b/);
  if(work)query=query.replace(work[0]," ");
  const mode=work?({remote:"Remote",online:"Remote",hybrid:"Hybrid","in person":"In person","on site":"In person"})[work[0]]:"";
  const student=/\b(?:undergrads?|undergraduates?|students?)\b/;
  const studentIntent=student.test(query);
  if(studentIntent)query=query.replace(student," ");
  const availability=/\b(?:open(?:ings?| positions?| roles?)?|positions?|roles?|opportunit(?:y|ies)|jobs?|internships?)\b/g;
  const open=availability.test(query)||!!mode||studentIntent;
  const tokens=query.replace(availability," ").split(/\s+/)
    .filter(w=>w&&!/^(?:research|projects?|the|a|an|about|in|for|at|on|and|of|with|find|me|show|please)$/.test(w));
  const words=tokens.map(w=>aliases.get(w)||w);
  return {mode,open,words,invalid:!!q.trim()&&(!normalize(q)||(!words.length&&!open&&!/\b(research|projects?|studies|study)\b/.test(query)))};
}
export function search({q="",tab="projects",topic="",open=false,campus="",subject="",department="",mode=""} = {}) {
  const intent=interpret(q);
  if(intent.invalid || (mode && intent.mode && mode!==intent.mode))return [];
  const matches = values => {
    const tokens = normalize(values.join(" ")).split(" ");
    return intent.words.every(w=>tokens.some(t=>t===w || (w.length>=4 && t.startsWith(w) && !(w==="urban"&&t==="urbana"))));
  };
  const format=mode||intent.mode;
  const eligible = projects.filter(p => (!(open||intent.open) || p.role) && (!topic || topic===p.topic)
    && (!campus || p.sites.includes(campus)) && (!subject || p.subjects.includes(subject))
    && (!department || department===p.department) && (!format || format===p.mode));
  const terms = p => [p.title,p.tags,p.area,p.topic,p.intro,p.role,p.task,p.department,...p.subjects,
    ...p.sites.flatMap(id=>[site(id).short,site(id).name,site(id).city])];
  if(tab==="projects")return eligible.filter(p=>matches([...terms(p),...p.team.map(id=>person(id).name)]));
  return people.filter(a=>tab===a.role.toLowerCase()+"s" && (!campus || a.sites.includes(campus))
    && eligible.some(p=>p.team.includes(a.id) && matches([a.name,a.field,a.question,a.bio,...terms(p)])));
}

// Offer one spelling correction explicitly. Never use it for automatic alerts.
export function suggestion(f){
  const words=normalize(f.q).split(" ");
  const vocabulary=new Set(normalize([...subjects,...departments,...projects.map(p=>p.topic),...people.map(p=>p.name)].join(" ")).split(" "));
  for(const [i,w] of words.entries()){
    if(w.length<5 || vocabulary.has(w))continue;
    for(const term of vocabulary){
      if(Math.abs(term.length-w.length)>1)continue;
      let row=Array.from({length:w.length+1},(_,j)=>j);
      for(const c of term){
        const next=[row[0]+1];
        for(let j=1;j<=w.length;j++)next.push(Math.min(next[j-1]+1,row[j]+1,row[j-1]+Number(c!==w[j-1])));
        row=next;
      }
      const q=words.with(i,term).join(" ");
      if(row.at(-1)===1 && search({...f,q}).length)return q;
    }
  }
  return "";
}

// Artwork for the opening composition. Visitors can always select a different print.
export const openingFeature = "water";
export function featureIndex(id){
  const selected = gallery.indexOf(id);
  return selected >= 0 ? selected : Math.max(0, gallery.indexOf(openingFeature));
}

export const issue = {
  edition:"December 2026 · Preview issue 01", lead:"history", opening:"music",
  challenge:{
    id:"space",prompt:"A bright cloud glows among distant points of light. What could this be?",
    options:["A patch of lichen","A nebula","A stained cell"],answer:1,
    explanation:"This illustration depicts gas and dust in space. Comparing the same region at different wavelengths helps researchers look for young stars."
  }
};
