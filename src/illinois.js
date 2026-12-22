// City-level illustration. Boundary and city point sources are in README.md.
// Map coordinates use a 680 × 570 artboard. The waves are decorative, not elevation data.
const outline = "243.5,48.0 369.4,49.4 436.4,49.4 434.2,66.3 444.6,86.1 455.4,118.4 455.0,326.1 447.6,342.0 456.1,360.8 457.3,376.2 448.7,388.7 446.5,400.3 434.2,419.1 426.3,420.6 428.2,431.6 423.0,436.0 418.9,456.7 421.1,462.5 412.2,475.0 418.5,490.4 390.6,498.6 388.0,507.8 394.3,519.4 385.8,526.6 360.8,513.1 353.0,514.1 342.5,529.5 345.9,534.3 335.1,533.3 319.8,508.3 325.4,502.5 319.8,485.6 319.8,472.1 297.9,453.3 290.4,455.3 283.0,443.7 262.8,425.9 263.2,411.9 274.8,389.2 272.9,381.0 279.6,370.4 269.9,364.2 255.0,360.3 247.2,368.5 242.0,363.2 237.5,334.3 214.8,315.5 193.9,292.8 185.4,265.8 184.6,248.0 190.6,235.5 191.7,219.6 210.7,209.9 212.6,196.4 221.5,187.8 222.6,172.3 211.5,159.8 215.9,144.4 242.4,140.1 263.6,129.0 265.8,115.5 274.8,109.7 277.4,92.8 275.5,81.7 260.2,73.1 258.4,63.9 243.5,48.0";

export const illinois = `<svg aria-hidden="true" viewBox="0 0 680 570" class="terrain">
  <defs>
    <linearGradient id="ice" x1="0" y1="0" x2=".38" y2="1">
      <stop stop-color="#d0eaff"/><stop offset=".5" stop-color="#91beff"/><stop offset="1" stop-color="#5865ff"/>
    </linearGradient>
    <polygon points="${outline}" id="border"/>
    <clipPath id="inside"><use href="#border"/></clipPath>
  </defs>
  <use href="#border" transform="translate(0 7)" fill="#3047da" opacity=".8"/>
  <use href="#border" fill="url(#ice)" stroke="#4259ea" stroke-width="1.4"/>
  <g clip-path="url(#inside)" stroke="white" stroke-width=".9" opacity=".62" fill="none">
    ${Array.from({length:112},(_,i)=>{
      const y=i*6-80;
      const offset=Math.round(Math.sin(i/19)*80);
      return `<path d="M120 ${y} C${250+offset} ${y-96} ${293-offset} ${y+105} 510 ${y-33}"/>`;
    }).join("")}
  </g>
</svg>`;
