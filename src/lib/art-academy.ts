import type { Journal } from "./explorer";
import type { Level } from "./types";

export const palette=[
  ["Cherry","#ed4459"],["Sunset","#ff8b30"],["Lemon","#ffd339"],["Leaf","#76c445"],
  ["Lagoon","#0cb59b"],["Sky","#40b9f4"],["Ocean","#3365db"],["Plum","#9758d9"],
  ["Rose","#ff83b2"],["Cocoa","#985631"],["Ink","#203354"],["Snow","#ffffff"]
] as const;
export const studios=[
  {title:"Drawing studio",skill:"Lines and shapes",tip:"Find a shape in your picture. Can you make it larger or smaller?"},
  {title:"Paint by number",skill:"Matching numbers and colors",tip:"Choose one area to repaint. How does the new color change the picture?"},
  {title:"Connect the dots",skill:"Number sequences",tip:"Trace the outline together. Try counting backward from the last dot."},
  {title:"Pattern quilts",skill:"Repeating units",tip:"Clap the pattern. What is the shortest part that keeps repeating?"}
] as const;

export type Point=[number,number];
export type Region=[name:string,path:string,x:number,y:number,ink:number];
export type Project={id:string;studio:0|1|2|3;title:string;prompt:string;regions?:Region[];dots?:Point[];unit?:number[]};
export const projects:Project[]=[
  {id:"sketch",studio:0,title:"Free draw",prompt:"Start with a line or stamp a shape. Where will it take you?"},
  {id:"garden",studio:0,title:"Rainbow garden",prompt:"Draw a garden with three colors besides white. Can you make a flower from circles?"},
  {id:"skyline",studio:0,title:"Shape city",prompt:"Stamp a square and a triangle to build a town. Add windows and a winding road."},
  {id:"wings",studio:1,title:"Butterfly garden",prompt:"Give this butterfly matching wings.",regions:[
    ["Left upper wing","M302 185C265 75 81 -12 64 95Q49 207 279 221Z",160,122,1],
    ["Right upper wing","M298 185C335 75 519 -12 536 95Q551 207 321 221Z",440,122,1],
    ["Left lower wing","M290 218Q133 173 112 273C84 416 268 366 295 251Z",228,259,8],
    ["Right lower wing","M310 218Q467 173 488 273C516 416 332 366 305 251Z",372,259,8],
    ["Left sun spot","M206 141a32 32 0 1 0 64 0a32 32 0 1 0 -64 0",238,141,2],
    ["Right sun spot","M330 141a32 32 0 1 0 64 0a32 32 0 1 0 -64 0",362,141,2],
    ["Left moon spot","M135 289a32 32 0 1 0 64 0a32 32 0 1 0 -64 0",167,289,7],
    ["Right moon spot","M401 289a32 32 0 1 0 64 0a32 32 0 1 0 -64 0",433,289,7],
    ["Body","M300 134C347 134 326 308 300 321C274 308 253 134 300 134Z",300,213,7]
  ]},
  {id:"boat",studio:1,title:"Sail away",prompt:"Fill the sails and catch a breeze.",regions:[
    ["Sun","M72 89a46 46 0 1 0 92 0a46 46 0 1 0 -92 0",118,89,2],
    ["Big sail","M287 30L287 240H96Z",222,178,5],
    ["Small sail","M308 85V240H490Z",366,188,2],
    ["Flag","M308 23V83L433 53Z",349,53,0],
    ["Hull","M63 259H537L446 348H154Z",300,295,0],
    ["Water","M4 349Q54 315 103 349T202 349T301 349T400 349T499 349T596 349V396H4Z",250,371,6]
  ]},
  {id:"cottage",studio:1,title:"Cozy cottage",prompt:"Make a sunny little home from shapes.",regions:[
    ["Sky","M4 4H596V396H4Z",82,185,5],
    ["Sun","M40 74a44 44 0 1 0 88 0a44 44 0 1 0 -88 0",84,74,2],
    ["Grass","M4 303Q146 247 280 298T596 279V396H4Z",300,368,3],
    ["House","M144 165H456V329H144Z",300,199,1],
    ["Roof","M98 169L300 22L502 169Z",300,116,0],
    ["Door","M260 234H340V329H260Z",300,280,0],
    ["Left window","M168 209H236V277H168Z",202,243,2],
    ["Right window","M364 209H432V277H364Z",398,243,2]
  ]},
  {id:"star",studio:2,title:"Lucky star",prompt:"Follow the numbers around a star.",dots:[[300,40],[373,147],[495,156],[404,246],[425,364],[300,308],[175,364],[196,246],[105,156],[227,147]]},
  {id:"rocket",studio:2,title:"Rocket ride",prompt:"Launch a rocket by joining the dots.",dots:[[300,35],[362,104],[380,178],[458,258],[462,340],[366,302],[337,359],[263,359],[234,302],[138,340],[142,258],[220,178],[238,104]]},
  {id:"fish",studio:2,title:"Reef fish",prompt:"Find a fish hiding in the stars.",dots:[[57,193],[131,121],[220,99],[184,38],[295,49],[352,118],[418,157],[528,72],[504,201],[528,330],[418,245],[318,296],[249,365],[225,303],[129,269]]},
  {id:"stripes",studio:3,title:"Candy stripes",prompt:"Alternate the two patches across each row.",unit:[0,1]},
  {id:"sunrise",studio:3,title:"Sunrise",prompt:"Repeat two suns and a heart in every row.",unit:[1,1,0]},
  {id:"festival",studio:3,title:"Festival",prompt:"Follow the four-patch pattern on each row.",unit:[2,0,1,0]}
];
export const patterns=[
  {name:"Heart",ink:0},{name:"Sun",ink:1},{name:"Star",ink:7},{name:"Leaf",ink:4}
];
export type Tool="brush"|"erase"|"circle"|"square"|"triangle"|"star";
export type Mark={tool:Tool;color:number;size:number;points:Point[]};
export type Piece={id:string;marks:Mark[];fills:number[];step:number;free:boolean};
export const blank=(p:Project):Piece=>({
  id:p.id,marks:[],step:0,free:false,fills:p.unit?Array.from({length:24},(_,i)=>seed(p,i)?tile(p,i):-1):
    Array(p.regions?.length??0).fill(-1)
});
export function seed(p:Project,i:number){
  return !!p.unit && i%8<p.unit.length;
}
export function tile(p:Project,i:number){
  return p.unit?.[(i%8)%p.unit.length]??-1;
}
export const guide=(p:Project)=>[...new Set(p.regions?.map(r=>r[4]))];
export function numberFor(p:Project,i:number){
  return guide(p).indexOf(p.regions![i][4])+1;
}
export function fill(piece:Piece,i:number,ink:number){
  if(piece.fills[i]===undefined || piece.fills[i]===ink)return piece;
  return {...piece,fills:piece.fills.map((v,j)=>i===j?ink:v)};
}
export function repeatPatch(p:Project,piece:Piece,i:number,ink:number){
  if(!p.unit || !piece.free || i<0 || i>=24 || !patterns[ink])return piece;
  const span=p.unit.length;
  return {...piece,fills:piece.fills.map((v,j)=>
    Math.floor(i/8)===Math.floor(j/8) && i%8%span===j%8%span?ink:v)};
}
export function join(p:Project,piece:Piece,i:number){
  return p.dots && i===piece.step && i<p.dots.length?{...piece,step:i+1}:piece;
}
export function completed(p:Project,piece:Piece){
  if(p.regions)return piece.fills.length===p.regions.length && piece.fills.every((c,i)=>piece.free?c>=0:c===p.regions![i][4]);
  if(p.dots)return piece.step===p.dots.length;
  if(p.unit){
    if(!piece.free)return piece.fills.length===24 && piece.fills.every((c,i)=>c===tile(p,i));
    const span=p.unit.length;
    return piece.fills.length===24 && piece.fills.every((c,i)=>!!patterns[c] && c===piece.fills[i-i%8+i%8%span]);
  }
  if(p.id==="garden")return colorsUsed(piece)>=3;
  if(p.id==="skyline")return ["square","triangle"].every(t=>piece.marks.some(m=>m.tool===t));
  return piece.marks.some(m=>m.tool!=="erase" && m.color!==11);
}
function colorsUsed(piece:Piece){
  return new Set(piece.marks.filter(m=>m.tool!=="erase" && m.color!==11).map(m=>m.color)).size;
}
export function progress(p:Project,piece:Piece){
  if(p.id==="garden")return Math.min(3,colorsUsed(piece))+" of 3 colors";
  if(p.id==="skyline")return ["square","triangle"].filter(t=>piece.marks.some(m=>m.tool===t)).length+" of 2 shapes";
  if(p.regions)return piece.fills.filter((c,i)=>piece.free?c>=0:c===p.regions![i][4]).length+" of "+p.regions.length+" painted";
  if(p.dots)return piece.step+" of "+p.dots.length+" joined";
  if(p.unit && piece.free)return piece.fills.filter(c=>c>=0).length+" of 24 patches";
  if(p.unit)return piece.fills.filter((c,i)=>!seed(p,i) && c===tile(p,i)).length+" of "+(24-3*p.unit.length)+" patches";
  return "My sketchbook";
}
export type History={past:Piece[];now:Piece;future:Piece[]};
export function revise(h:History,edit:Piece|"undo"|"redo"):History{
  if(edit==="undo")return h.past.length?{past:h.past.slice(0,-1),now:h.past.at(-1)!,future:[h.now,...h.future]}:h;
  if(edit==="redo")return h.future.length?{past:[...h.past,h.now],now:h.future[0],future:h.future.slice(1)}:h;
  return edit===h.now?h:{past:[...h.past.slice(-39),h.now],now:edit,future:[]};
}
export const artKey=(p:Project)=>"arts/"+p.id;
export function validArt(parts:string[],value:string){
  return parts.length===2 && parts[0]==="arts" && value==="made" && projects.some(p=>p.id===parts[1]);
}
export function artTrail(entries:Journal,level:Level){
  const band=level==="kindergarten"||level==="preschool"?0:level==="grade1"||level==="grade2"?1:2;
  const route=projects.map((_,i)=>projects[((i%4+1)%4)*3+(Math.floor(i/4)+band)%3]);
  const made=projects.filter(p=>entries[artKey(p)]?.value==="made");
  return {made,next:route.find(p=>!made.includes(p)),badges:studios.map((_,i)=>made.filter(p=>p.studio===i).length)};
}
