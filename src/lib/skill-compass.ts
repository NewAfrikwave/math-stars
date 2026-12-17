import type { Level } from "./types";
import type { Journal } from "./explorer";
import { studioState } from "./pip-studio";
import { dayKey } from "./calendar";

type Kind="count"|"compare"|"shape"|"add"|"subtract"|"place"|"groups"|"share"|"fraction"|"equivalent"|"area";
function skill(id:string,title:string,kind:Kind,tip:string) {return {id,title,kind,tip};}
export type Focus=ReturnType<typeof skill>;
export const skills:Record<Level,Focus[]>={
  preschool:[
    skill("ps-count-1-5","Counting","count","Touch one spoon at a time as you count to five."),
    skill("ps-more-less","Comparing","compare","Make two rows of toys. Pair them up to see which has more."),
    skill("ps-shapes","Shapes","shape","Find a triangle and trace its three straight sides."),
    skill("ps-add-5","Joining sets","add","Join two groups of buttons and count them together.")
  ],
  kindergarten:[
    skill("k-count","Counting","count","Count ten objects, move them around and count again."),
    skill("k-more","Comparing","compare","Build two towers and decide which has more blocks."),
    skill("k-join","Adding","add","Add two crayons to a small pile. Count on from the first pile."),
    skill("k-take","Taking away","subtract","Hide two of five toys. How many are still showing?")
  ],
  grade1:[
    skill("g1-add-to-10","Adding to 10","add","Roll a die. How many more dots would make ten?"),
    skill("g1-sub-from-10","Subtracting","subtract","Start with ten coins. Cover a few and count what is left."),
    skill("g1-tens-ones","Tens and ones","place","Bundle ten straws. Count the bundles and the loose straws."),
    skill("g1-compare-num","Comparing","compare","Compare two house numbers. Look at the tens first.")
  ],
  grade2:[
    skill("g2-add-20","Adding to 20","add","Make ten with some of the second group, then count on."),
    skill("g2-sub-20","Subtracting","subtract","Start at 16 and count back to 10. Take away two more."),
    skill("g2-hundreds","Place value","place","Take turns building a three-digit number from hundreds, tens and ones."),
    skill("g2-arrays","Arrays","groups","Line up toys in equal rows. Count by the size of each row.")
  ],
  grade3:[
    skill("mult-concept","Equal groups","groups","Arrange socks into pairs and count by twos."),
    skill("div-concept","Sharing equally","share","Deal 12 cards evenly to three people. Count one hand."),
    skill("place-value-basics","Place value","place","Swap two digits in a three-digit number. How did the value change?"),
    skill("frac-concept","Fractions","fraction","Fold a paper into four equal parts and shade three.")
  ],
  grade4:[
    skill("g4-mult-2x1","Multiplication","groups","Split 24 into 20 and 4. Triple both parts and combine."),
    skill("g4-long-division","Division","share","Share 84 counters among four players. Try sharing 80 first."),
    skill("g4-equiv-frac","Equal fractions","equivalent","Fold two paper strips to compare one half and two fourths."),
    skill("g4-area-perim","Area","area","Measure a book in whole squares. Multiply rows by columns.")
  ]
};
export const checkKey=(level:Level)=>"compass/"+level;
export const roundKey=(level:Level,index:number)=>checkKey(level)+"/"+index;
export const isLevel=(level:string):level is Level=>Object.prototype.hasOwnProperty.call(skills,level);
export const tiers=["Warm-up","On track","Challenge"];
export const checkSize=8, roundSize=4;
// One check and four rolling practice records per grade. A fresh check replaces
// the baseline only after all eight answers. The prior baseline remains for comparison.
export function validCompass(path:string[],value:string){
  if(!isLevel(path[1]) || value.length>45)return false;
  if(path.length===2){
    if(!/^1:[1-9]\d{0,6}:(?:[01?]{8})?:[01?]{0,8}$/.test(value))return false;
    const [,attempt,previous]=value.split(":");
    return (attempt==="1")===(!previous);
  }
  if(path.length!==3 || !/^[0-3]$/.test(path[2]))return false;
  if(!/^1:[1-9]\d{0,6}:[1-9]\d{0,6}:[012]:(?:[01h?]{0,3}!?(?::20\d\d-\d\d-\d\d)?|[01h?]{4})$/.test(value))return false;
  const replay=value.split(":")[5];
  return !replay || dayKey(new Date(replay+"T12:00:00"))===replay;
}
export function checkState(level:Level,entries:Journal){
  const key=checkKey(level);
  const raw=entries[key]?.value;
  const [,n,previous,answers]=(raw && validCompass(key.split("/"),raw)?raw:"1:1::").split(":");
  const attempt=Number(n);
  const done=answers.length===checkSize;
  return {attempt,answers,previous,done,baseline:done?answers:previous,version:done?attempt:attempt-1};
}
export function checkValue(attempt:number,previous:string,answers:string){
  return ["1",attempt,previous,answers].join(":");
}
export function checkTier(answers:string){
  return answers.length<4?1:answers[answers.length-4]==="1"?2:0;
}
export function countSolo(marks:string){return marks.split("1").length-1;}
export function nextTier(start:number,marks:string){
  let tier=start,streak=0;
  for(const mark of marks.replace("!","")){
    if(mark==="1"){
      if(++streak===2){tier=Math.min(2,tier+1);streak=0;}
    }else{tier=Math.max(0,tier-1);streak=0;}
  }
  return tier;
}
export function roundValue(version:number,round:number,start:number,marks:string,replay=""){
  const value=["1",version,round,start,marks].join(":");
  return replay && marks.replace("!","").length<roundSize?value+":"+replay:value;
}
export function results(baseline:string,index:number){
  return countSolo(baseline.charAt(index)+baseline.charAt(index+4));
}
export function planFor(level:Level,entries:Journal,day:string,completed:string[]=[]){
  const check=checkState(level,entries);
  const rows=skills[level].map((focus,index)=>{
    const score=results(check.baseline,index);
    const key=roundKey(level,index);
    const entry=entries[key];
    const [,version,round,initial,raw,replay]=entry && validCompass(key.split("/"),entry.value)?entry.value.split(":"):[];
    const valid=Number(version)===check.version;
    const marks=valid?raw.replace("!",""):"";
    const hinted=valid && raw.endsWith("!");
    const done=marks.length===roundSize;
    const resume=!done && (marks.length>0 || hinted);
    const at=valid?entry.at:0;
    const today=done?dayKey(new Date(at))===day:valid && replay===day;
    const guided=studioState(focus.id,entries).finish;
    const needsHelp=guided?.value==="helped" && guided.at>at && guided.at>=(entries[checkKey(level)]?.at??0);
    const start=valid?Number(initial):needsHelp?Math.min(1,score):score;
    const tier=nextTier(start,marks);
    const number=valid?Number(round):1;
    // Resume before starting new work. Rotate completed sets out for today,
    // then prefer skills needing support and break ties with lesson evidence.
    const priority=(resume?-100:today?100:0)+tier*10+(needsHelp?-2:0)
      +(completed.includes(focus.id)?2:0)+(guided?.value==="solo"?1:0)+(done?3:0);
    const reason=resume?"Pick up where you left off.":needsHelp?"Let’s revisit a skill you tried with Pip’s help.":
      done?tier===2?"You’re ready to try harder questions.":"Let’s build on your last practice.":
      ["Let’s try this one together.","You got one of two. Let’s practice the next step.","You got both. Try a challenge!"][score];
    return {focus,index,score,key,marks,hinted,start,done,resume,today,tier,number,priority,reason};
  });
  const pick=rows.reduce((a,b)=>a.priority<=b.priority?a:b);
  return {check,rows,pick,day,finished:rows.filter(r=>r.today).length};
}
export type SkillRow=ReturnType<typeof planFor>["pick"];
