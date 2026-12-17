import type { Journal } from "./explorer";
import type { Level } from "./types";
import { isLevel, planFor } from "./skill-compass";
import { question } from "./compass-questions";
import { readBoard } from "./workshop";

export const chapters=[
  {
    name:"Maple Harbor",guide:"Pip",pin:"Golden Anchor",puzzle:"Cargo order",
    story:"A gust blew the lanterns out! The boats need a trail of light to find home. Will you sail with me?",
    brief:"Let’s open the supply chest.",second:"One more lock on the chest!",last:"Load the lantern crates.",
    ending:"The harbor glows again! A paper bird from Luma points us toward the windmill."
  },
  {
    name:"Windmill Hill",guide:"Luma",pin:"Wind Spinner",puzzle:"Signal flags",
    story:"Pip, the mill has stopped! Its sails power our lanterns. Help me put the signal flags back in order.",
    brief:"Find the key to the mill.",second:"Let’s turn the gears.",last:"Finish the mill’s flag pattern.",
    ending:"The sails spin and the lanterns glow. A violet sparkle flickers across the water. Follow it!"
  },
  {
    name:"Crystal Cove",guide:"Pip",pin:"Violet Prism",puzzle:"Crystal power",
    story:"There’s a rainbow inside this cave! We need crystals to shine a beam all the way to the lighthouse.",
    brief:"Find the secret door.",second:"Unlock the crystal box.",last:"Charge the prism.",
    ending:"A ribbon of light streaks toward the tower. Luma is waiting with the last lantern!"
  },
  {
    name:"Beacon Point",guide:"Luma",pin:"Guiding Light",puzzle:"Beacon trail",
    story:"The harbor lanterns are ready. Now guide our boat past the buoys so we can light the great beacon together.",
    brief:"Read the tide chart.",second:"Set our compass.",last:"Steer us to the lighthouse.",
    ending:"You lit the beacon! Every boat made it home for Lantern Night. Pip and I name you Keeper of the Light."
  }
];
export type Voyage={skill:number;tier:number;marks:string;help:boolean;trail:string};
export const voyageKey=(level:Level,chapter:number)=>"voyage/"+level+"/"+chapter;
const difficulty:Record<Level,number>={preschool:0,kindergarten:1,grade1:2,grade2:3,grade3:4,grade4:5};

export function puzzle(level:Level,chapter:number){
  const grade=difficulty[level];
  if(chapter===0){
    const crates=[[2,3,1],[6,2,8,4],[21,12,31,13],[48,84,18,81],[215,125,251,152,512],[4125,2541,4512,2415,4215]][grade];
    const solution=crates.map((_,i)=>i).sort((a,b)=>crates[a]-crates[b]).join("");
    return {kind:"crates" as const,crates,solution,prompt:"Tap the crates from smallest to largest.",why:"Smallest to largest · "+[...solution].map(d=>crates[Number(d)]).join(" < ")};
  }
  if(chapter===1){
    const unit=["01","02","012","0012","0121","02112"][grade];
    const solution=unit.slice(0,grade<2?2:grade<4?3:4);
    return {kind:"flags" as const,unit,solution,prompt:"What comes next? Repeat the flags.",why:"The same group of flags repeats in order."};
  }
  if(chapter===2){
    const gems=[[1,2,4],[4,1,2],[2,5,4,8],[4,8,2,1],[9,14,7,3],[16,5,12,9,3]][grade];
    const goal=[3,5,7,11,24,33][grade];
    // Accept any order and every combination that reaches the target.
    return {kind:"gems" as const,gems,goal,prompt:"Choose crystals that add up to "+goal+".",why:"Your crystals make exactly "+goal+" units of light."};
  }
  // Up, right, down, left. Start in the bottom left corner.
  const size=grade<2?3:4;
  const solution=["0011","1010","010110","100101","01120001","10030111"][grade];
  return {kind:"sail" as const,size,solution,prompt:"Follow the arrows in order. Steer the boat.",why:"Every turn followed the chart. We reached the beacon!"};
}
export type Puzzle=ReturnType<typeof puzzle>;
export function boatAt(size:number,trail:string){
  let x=0,y=size-1;
  for(const d of trail){x+=Number(d==="1")-Number(d==="3");y+=Number(d==="2")-Number(d==="0");}
  return {x,y};
}
export function glow(gems:number[],trail:string){
  return [...trail].reduce((sum,d)=>sum+gems[Number(d)],0);
}
export function nextClue(p:Puzzle,trail:string){
  if(p.kind==="gems"){
    const available=p.gems.map((_,i)=>i).filter(i=>!trail.includes(String(i)));
    for(let mask=1;mask<2**available.length;mask++){
      const group=available.filter((_,j)=>mask&(1<<j));
      if(group.reduce((sum,i)=>sum+p.gems[i],glow(p.gems,trail))===p.goal)return "Try the "+p.gems[group[0]]+" crystal next.";
    }
    return "Remove a crystal and try a different sum.";
  }
  const i=Number(p.solution[trail.length]);
  if(p.kind==="flags")return "Look at the first group. Next is the "+["sun","moon","star"][i]+".";
  if(p.kind==="crates")return "The smallest crate left is "+p.crates[i]+".";
  return "Steer "+["up","right","down","left"][i]+" next.";
}
function possible(p:Puzzle,trail:string){
  if(p.kind!=="gems")return p.solution.startsWith(trail);
  return new Set(trail).size===trail.length && [...trail].every(d=>Number(d)<p.gems.length);
}
export function completeStep(state:Voyage):Voyage{
  if(state.marks.length===3)return state;
  return {...state,marks:state.marks+(state.help?"h":"s"),help:false,trail:""};
}
export function puzzleMove(p:Puzzle,state:Voyage,index:number):Voyage{
  if(state.marks.length!==2 || !Number.isInteger(index) || index<0 || index>4)return state;
  const d=String(index);
  const trail=p.kind==="gems" && state.trail.includes(d)?state.trail.replace(d,""):state.trail+d;
  if(!possible(p,trail))return {...state,help:true};
  const done=p.kind==="gems"?glow(p.gems,trail)===p.goal:p.solution===trail;
  return done?completeStep(state):{...state,trail};
}
export function encodeVoyage(v:Voyage){
  return ["1",v.skill,v.tier,v.marks,Number(v.help),v.trail].join(":");
}
export function validVoyage(path:string[],value:string){
  if(path.length!==3 || !isLevel(path[1]) || !/^[0-3]$/.test(path[2]) ||
    !/^1:[0-3]:[0-2]:[sh]{0,3}:[01]:[0-4]{0,8}$/.test(value))return false;
  const [,,,marks,h,trail]=value.split(":");
  if(marks.length!==2)return !trail && (marks.length<3 || h==="0");
  const p=puzzle(path[1],Number(path[2]));
  return possible(p,trail) && (p.kind==="gems"?glow(p.gems,trail)!==p.goal:trail!==p.solution);
}
export function voyageLog(level:Level,entries:Journal){
  const chaptersPlayed:Voyage[]=[];
  const used=new Set<number>();
  for(let i=0;i<chapters.length;i++){
    const key=voyageKey(level,i),value=entries[key]?.value;
    if(!value || !validVoyage(key.split("/"),value))break;
    const [,skill,tier,marks,help,trail]=value.split(":");
    if(used.has(Number(skill)))break;
    used.add(Number(skill));
    chaptersPlayed.push({skill:Number(skill),tier:Number(tier),marks,help:help==="1",trail});
    if(marks.length<3)break;
  }
  return {played:chaptersPlayed,count:chaptersPlayed.filter(c=>c.marks.length===3).length};
}
export function nextVoyage(level:Level,entries:Journal,day:string,completed:string[]):Voyage|undefined{
  const {played,count}=voyageLog(level,entries);
  if(played[count])return played[count];
  const plan=planFor(level,entries,day,completed);
  const choices=plan.rows.filter(row=>!played.some(c=>c.skill===row.index)).map(row=>{
    const badge=readBoard(row.focus,entries).badge;
    const priority=row.priority+(badge==="guided"?-5:badge==="solo"?3:0);
    const tier=plan.check.baseline?row.tier:badge==="guided"?0:1;
    return {index:row.index,priority,tier};
  });
  const pick=choices.sort((a,b)=>a.priority-b.priority)[0];
  if(!pick)return;
  return {skill:pick.index,tier:pick.tier,marks:"",help:false,trail:""};
}
export function voyageQuestion(level:Level,chapter:number,state:Voyage,repeat=false){
  const first=question(level,state.skill,state.tier,"voyage/"+chapter+"/"+repeat);
  if(!state.marks)return first;
  const tier=state.marks[0]==="s"?Math.min(2,state.tier+1):Math.max(0,state.tier-1);
  for(let i=0;;i++){
    const next=question(level,state.skill,tier,"voyage/"+chapter+"/"+repeat+"/"+i);
    if(i>=12 || next.prompt!==first.prompt || JSON.stringify(next.model)!==JSON.stringify(first.model))return next;
  }
}
