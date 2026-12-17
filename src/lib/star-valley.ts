import { ARCADE_GAMES, createArcadeQuestions } from "./arcade";
import { bookSets } from "./decodable-books";
import { readingBand } from "./reading-placement";
import type { Journal } from "./explorer";
import type { Level } from "./types";

export const places = {
  math: { title:"Math Kingdom", short:"Math", gift:"Star rug", rounds:3 },
  reading: { title:"Reading Library", short:"Library", gift:"Bookcase", rounds:2 },
  science: { title:"Science Lab", short:"Lab", gift:"Telescope", rounds:2 },
  arcade: { title:"Adventure Arcade", short:"Arcade", gift:"Rocket chair", rounds:3 },
} as const;
export type Stop = keyof typeof places;
export const stops=Object.keys(places) as Stop[];
export const decor=[...stops,"sky"] as const;
export type Decor=typeof decor[number];
export const giftName=(item:Decor)=>item==="sky"?"Starlight ceiling":places[item].gift;

const levels=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
export function validValley(parts:string[],value:string) {
  if(parts[0]==="cabin")return parts.length===3 && decor.some(id=>id===parts[2]) &&
    (parts[1]==="gift"?value==="earned":parts[1]==="show" && ["yes","no"].includes(value));
  const [,day,id,variant,step]=parts;
  if(!["valley","valleyhint","crown"].includes(parts[0]) ||
    !/^\d{4}-\d\d-\d\d$/.test(day) || !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0,10)!==day)return false;
  if(parts[0]==="crown")return parts.length===3 && levels.includes(id) && ["solo","helped"].includes(value);
  if(parts.length!==5 || !Object.hasOwn(places,id))return false;
  return (levels.includes(variant) || (id==="reading" && ["vowels","teams","stories"].includes(variant))) &&
    /^[012]$/.test(step) && Number(step)<places[id as Stop].rounds && (parts[0]==="valleyhint"?value==="seen":["solo","helped"].includes(value));
}

export function valleyProgress(entries:Journal,day:string,level:Level){
  const route=stops.map(id=>{
    const band=readingBand(entries);
    const variant=id==="reading" && band!=="auto"?band:level;
    const prefix=["valley",day,id,variant,""].join("/");
    const {rounds}=places[id];
    let step=0;
    while(step<rounds && entries[prefix+step])step++;
    return {id,prefix,step,rounds,done:step===rounds};
  });
  const count=route.filter(stop=>stop.done).length;
  const next=route.find(stop=>!stop.done && stop.step>0)??route.find(stop=>!stop.done);
  return {route,count,next};
}
export type Visit=ReturnType<typeof valleyProgress>["route"][number];

export function earned(entries:Journal,item:Decor) {
  return entries["cabin/gift/"+item]?.value==="earned";
}
export function hintKey(visit:Visit,index:number){
  return visit.prefix.replace("valley/","valleyhint/")+index;
}
export function visitUpdates(entries:Journal,visit:Visit,index:number,helped:boolean,count:number) {
  const writes:[string,string][]=[];
  if(index!==visit.step || visit.done)return writes;
  writes.push([visit.prefix+index,helped || entries[hintKey(visit,index)]?"helped":"solo"]);
  if(index+1===visit.rounds){
    if(!earned(entries,visit.id))writes.push(["cabin/gift/"+visit.id,"earned"]);
    if(count===stops.length-1 && !earned(entries,"sky"))writes.push(["cabin/gift/sky","earned"]);
  }
  return writes;
}

// Device calendar day keeps the same story and game available after a restart.
export function dayNumber(day:string) {
  return Math.floor(Date.parse(day+"T12:00:00Z")/86400000);
}
export function storyFor(day:string,level:Level,entries:Journal){
  const band=readingBand(entries);
  const group=band==="auto"?levels.indexOf(level)<2?"vowels":levels.indexOf(level)<4?"teams":"stories":band;
  const pool=(group==="vowels"?bookSets.slice(0,5):group==="teams"?bookSets.slice(5,8):bookSets.slice(8)).flatMap(s=>s.books);
  const n=dayNumber(day);
  const book=pool[n%pool.length];
  const offset=n%book.choices.length;
  return {...book,options:book.choices.slice(offset).concat(book.choices.slice(0,offset))};
}
export function arcadeFor(day:string,level:Level){
  const n=dayNumber(day);
  let state=n;
  const rng=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const game=ARCADE_GAMES[n%ARCADE_GAMES.length];
  const questions=createArcadeQuestions(game.key,level,5,rng).slice(0,places.arcade.rounds);
  return {game,questions};
}

export const labs=[
  {title:"Chase a shadow",controls:["Low sun","High sun"],results:["6 tiles","2 tiles"],
    questions:["Which sun makes a longer shadow?","How much shorter is the shadow under the high sun?"],
    options:[["Low sun","High sun","Same length"],["2 tiles","4 tiles","6 tiles"]],
    answers:[0,1],clue:"Count the shaded tiles next to the post.",
    explanations:["A low sun casts a longer shadow.","6 − 2 = 4. The shadow shrank by four tiles."]},
  {title:"Roll down a ramp",controls:["Low ramp","High ramp"],results:["3 tiles","7 tiles"],
    questions:["Which ramp sent the same ball farther?","How much farther did the ball roll from the high ramp?"],
    options:[["Same distance","High ramp","Low ramp"],["4 tiles","7 tiles","3 tiles"]],
    answers:[1,0],clue:"Look where the ball stopped on each run.",
    explanations:["The ball rolled farther from the higher ramp.","7 − 3 = 4. The ball rolled four tiles farther."]},
] as const;
export function labFor(day:string){return labs[dayNumber(day)%labs.length];}
