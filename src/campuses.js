// Locations identify public sites. A university can operate more than one site.
export const sites = [
  {
    id:"uiuc", city:"Urbana-Champaign", short:"UIUC", pilot:true,
    name:"University of Illinois Urbana-Champaign",
    resource:"https://undergradresearch.illinois.edu/", action:"Office of Undergraduate Research"
  },
  {
    id:"chicago", city:"Chicago", short:"UIC", name:"University of Illinois Chicago",
    about:"Looking for a faculty mentor? The Undergraduate Research Experience connects UIC students with faculty projects across disciplines.",
    resource:"https://ure.uic.edu/", action:"Explore UIC’s research hub"
  },
  {
    id:"peoria", city:"Peoria", short:"UIC", name:"University of Illinois College of Medicine Peoria",
    about:"This regional campus of University of Illinois Chicago brings basic science, clinical research and public health together. Research Services helps medical students find a mentor.",
    resource:"https://peoria.medicine.uic.edu/uicomp-research/support-for-student-research/", action:"Find research support in Peoria",
    extra:"https://healtheng.illinois.edu/jumparches/about", more:"Meet the Jump ARCHES collaborators"
  },
  {
    id:"rockford", city:"Rockford", short:"UIC", name:"University of Illinois College of Medicine Rockford",
    about:"On the UIC Health Sciences Campus in Rockford, the Office of Research helps students connect with researchers, find mentors and plan studies.",
    resource:"https://rockford.medicine.uic.edu/comp-research/", action:"Visit Rockford’s Office of Research"
  },
  {
    id:"springfield", city:"Springfield", short:"UIS", name:"University of Illinois Springfield",
    about:"Explore student research, get help finding a mentor or learn about the Student Technology, Arts, and Research Symposium at UIS.",
    resource:"https://uis.edu/research/student-research-support/undergraduate-students", action:"Find UIS student opportunities"
  }
];
export const site = id => sites.find(s=>s.id===id);
export const roles = ["Student","Researcher","Faculty","Staff","Alum"];
export const siteTarget = s => "campus-"+s.id;
export const followedSite = target => sites.find(s=>siteTarget(s)===target);
export const affiliationLabel = a => `${a.role} · ${site(a.site).short} · ${site(a.site).city}`;
