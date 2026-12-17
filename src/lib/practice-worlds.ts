import type { Journal } from "./explorer";
import type { Level } from "./types";

export const worlds = {
  grove:{title:"Firefly Grove", sticker:"Moonlit lantern", icon:"🏮", action:"Light a lantern"},
  sky:{title:"Sky Harbor", sticker:"Sunrise balloon", icon:"🎈", action:"Fly one jump"},
} as const;
export type World = keyof typeof worlds;
const grades:Level[]=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
export const paceNames=["Small steps","Steady","Stretch"];
export interface WorldProgress {
  solved:number;
  pace:number;
  streak:number;
  help:boolean;
  recent:string;
}
export function worldKey(level:Level,world:World) {
  return "world/"+level+"/"+world;
}
export function encodeWorld({solved,pace,streak,help,recent}:WorldProgress) {
  return [solved,pace,streak,Number(help),recent].join("|");
}
function parseWorld(value:string):WorldProgress | undefined {
  if(!/^(0|[1-9]\d{0,7})\|[012]\|[01]\|[01]\|[SH]{0,3}$/.test(value))return;
  const [solved,pace,streak,help,recent]=value.split("|");
  const expected=Number(solved)===0?0:(Number(solved)-1)%3+1;
  if(recent.length!==expected || (streak==="1" && !recent.endsWith("S")))return;
  return {solved:Number(solved),pace:Number(pace),streak:Number(streak),help:help==="1",recent};
}
export function validWorld(parts:string[],value:string) {
  return parts.length===3 && grades.includes(parts[1] as Level) && Object.hasOwn(worlds,parts[2]) && !!parseWorld(value);
}
export function worldProgress(entries:Journal,level:Level,world:World):WorldProgress {
  return parseWorld(entries[worldKey(level,world)]?.value??"")??{solved:0,pace:1,streak:0,help:false,recent:""};
}

// Only the next problem changes. Extra support never takes away progress or a reward.
export function advanceWorld(state:WorldProgress):WorldProgress {
  const {pace,help,streak,solved}=state;
  return {
    solved:solved+1, help:false,
    pace:help?Math.max(0,pace-1):Math.min(2,pace+streak),
    streak:help?0:1-streak,
    recent:(solved%3===0?"":state.recent)+(help?"H":"S"),
  };
}

export interface WorldTask {
  world:World;
  steps:number;
  group:number;
  values:string[];
  answer:string;
  choices:string[];
  prompt:string;
  explanation:string;
  hint:string;
  skill:string;
  division:boolean;
  jump:string;
}

// Avoid showing a learner their current puzzle as a worked example. Prefer
// a different problem from either possible follow-up, even after a pace change.
export function worldTask(world:World,level:Level,state:WorldProgress,demo=false):WorldTask {
  const make=(progress:WorldProgress)=>makeTask(world,level,progress.pace,progress.solved);
  const current=make(state);
  if(!demo)return current;
  const same=(a:WorldTask,b:WorldTask)=>a.steps===b.steps && a.group===b.group && a.values[0]===b.values[0];
  const next=[true,false].map(help=>make(advanceWorld({...state,help})));
  let fallback:WorldTask|undefined;
  for(let offset=2;offset<=14;offset++){
    const example=makeTask(world,level,state.pace,state.solved+offset);
    if(same(example,current))continue;
    fallback??=example;
    if(next.every(p=>!same(p,example)) && example.answer!==current.answer)return example;
  }
  return fallback!;
}

// Keep decimal arithmetic in tenths until display.
function makeTask(world:World,level:Level,band:number,seed:number):WorldTask {
  const grade=grades.indexOf(level);
  const pick=(values:number[])=>values[(seed+Math.floor(seed/5))%values.length];
  const grove=world==="grove";
  const division=grove && grade===5;
  const decimal=!grove && grade===5;
  const scale=decimal?10:1;
  const show=(n:number)=>decimal?(n/scale).toFixed(1):String(n);
  let steps=2+((seed+Math.floor(seed/4))%3);
  let group=1;
  let start=0;
  if(grove){
    if(grade===0)steps=2+seed%(2+band);
    if(grade===1)group=band===0?1:band===2 && steps<4?3:2;
    if(grade===2)group=2+band+seed%2;
    if(grade===3)group=[[2,3,2],[5,2,4],[5,6,4]][band][seed%3];
    if(grade>=4){
      steps=3+seed%(2+band);
      group=2+band*2+pick([1,0,2,3]);
    }
  }else{
    const backwards=grade>=2 && (seed+band)%2===0;
    const distances=[
      [1,1,1],[1,1,1],[1,2,3],[2,5,10],[5,10,25],[1,2,5]
    ];
    group=distances[grade][band]*(backwards?-1:1);
    const base=[
      (seed+band)%2, 1+(seed*3+band)%(4+band*4), 2+(seed*3)%7,
      10+seed*7%40, 60+seed*13%170, 3+(seed*3)%21,
    ][grade];
    start=base+(backwards?steps*Math.abs(group):0);
  }
  const total=steps*group;
  const values=Array.from({length:steps+1},(_,i)=>show(start+i*group));
  const result=division?group:start+total;
  const offset=Math.abs(group);
  const jump=(group<0?"−":"+")+show(offset);
  const skill=grove?(division?"Equal sharing":grade===0?"Counting lights":grade<3?"Adding equal groups":"Multiplying groups")
    :decimal?"Jumps in tenths":group<0?"Counting back":"Counting on";
  const prompt=grove?division?"Share "+total+" lights equally among "+steps+" lanterns. How many in each?"
    :group===1?"How many lanterns are hanging in the grove?":steps+" lanterns have "+group+" lights each. How many lights in all?"
    :"Start at "+show(start)+". Jump "+(group<0?"back":"forward")+" by "+show(offset)+", "+steps+" times. Where will you land?";
  const explanation=grove?division?total+" ÷ "+steps+" = "+group+". Each lantern gets "+group+" lights."
    :group===1?"Count each lantern once. There are "+total+".":Array(steps).fill(group).join(" + ")+" = "+total+"."
    :"Count "+(group<0?"back":"on")+" by "+show(offset)+". "+values.join(", ")+". You land on "+show(result)+".";
  const hint=grove?division?"Light the lanterns. Count the dots in just one.":"Light one lantern at a time. Count every glowing dot once."
    :"Each jump changes the number by "+show(offset)+". Follow the numbers from the start.";
  const gap=division?1:offset;
  // Vary whether the right answer is smallest, middle, or largest.
  const lower=Math.min((seed*2+grade+band)%3,Math.floor(result/gap));
  const numbers=[result,...[-2,-1,1,2].filter(i=>i>=-lower && i<=2-lower).map(i=>result+i*gap)];
  const shift=(seed+band+Number(grove)+Math.floor(seed/3))%3;
  const choices=numbers.slice(shift).concat(numbers.slice(0,shift)).map(show);
  return {world,steps,group,values,prompt,answer:show(result),choices,explanation,hint,skill,division,jump};
}
