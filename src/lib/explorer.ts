import { validArt } from "./art-academy";
import { validScience } from "./science-academy";
import { validLibrary } from "./reading-academy";
import { validVoyage } from "./lantern-voyage";
import { validWorkshop } from "./workshop";
import { validCompass } from "./skill-compass";
import { validStudio } from "./pip-studio";
import { validValley } from "./star-valley";
import { validPet } from "./classroom-pet";
import { validWorld } from "./practice-worlds";
import { validRecall } from "./retention";
import { dayOffset } from "./calendar";
export { dayKey, dayOffset } from "./calendar";
import { bookSets, pages, type Page } from "./decodable-books";
import { validCharacterPart } from "./explorer-character";
import { postGuides, validPostEntry } from "./trading-post";
import { isBand, readingKey } from "./reading-placement";
import { lessons } from "./school-practice";

export const trails = {
  build: ["Star builders", "🌟"],
  groups: ["Orchard detectives", "🍎"], trade: ["Block trading practice", "🧱"],
  round: ["River landings", "🦊"], count: ["Basket buddies", "🧺"],
  sum: ["Picnic partners", "🍐"], sounds: ["Sound studio", "🎵"],
  read: ["Story detectives", "📚"], field: ["Field notebook", "🔎"],
} as const;
export type Trail = keyof typeof trails;
export const skills = {
  lanterns:["Combine equal groups of lights","Draw three lanterns with four dots each. Count by fours to find the total."],
  sharing:["Share equally","Share twelve objects equally between three plates. Check that each plate has the same number."],
  balloon:["Move in equal jumps","Draw a number line. Choose a start and take three equal jumps, saying each landing number."],
  five: ["Make five", "Put out three spoons. Ask how many more make five."],
  ten: ["Find the missing part of ten", "Show six fingers. Count the fingers still folded down."],
  twenty: ["Find missing parts within twenty", "Start at 13. Count on to 20 and explain how many more you needed."],
  fraction: ["Build a fraction from equal parts", "Fold paper into fourths. Color three parts and name the fraction."],
  equivalent: ["Find equivalent fractions", "Fold two matching strips into halves and fourths. Show how two fourths cover one half."],
  baskets: ["Count equal groups", "Point to each basket once."],
  each: ["Explain the size of a group", "Put a finger on one basket and count only its apples."],
  total: ["Explain the product", "Sweep a finger across every basket, counting by the group size."],
  jumps: ["Subtract on a number line", "Start at the larger number. Jump back in chunks, from the largest place to the ones."],
  exchange: ["Trade one ten for ten ones", "Build 52. Exchange one ten and count the loose ones together."],
  remainder: ["Subtract after a trade", "After the trade, take away the tens and ones separately."],
  transfer: ["Regroup on a fresh subtraction problem", "Build 43 and take away 18. Ask what changed when a ten was traded."],
  hundreds: ["Round to the nearest hundred", "Place 350 between 300 and 400. Explain what to do at the halfway point."],
  nearest: ["Round to the nearest ten", "Mark the two neighboring tens and count the distance to each."],
  counting: ["Count objects one at a time", "Touch each object as you say its number."],
  taking: ["Take away shells and find how many remain", "Count out five objects. Give two away and count what is left."],
  joining: ["Combine two groups", "Count the first group, then count on through the second group."],
  decoding: ["Blend sounds into a word", "Say each sound slowly, then slide them together and read the word."],
  meaning: ["Find meaning in a sentence", "Read the sentence together. Ask who did what."],
  sequence: ["Retell events in order", "Name what happened first, then say what changed at the end."],
  idea: ["Find the main idea or inference", "Ask what the sentences tell you together."],
  evidence: ["Support an answer with a sentence", "Ask your reader to point to the words that helped them decide."],
  predict: ["Predict from observations", "Compare two observations and say what changed."],
} as const;
export type Skill = keyof typeof skills;
export const trailSkills: Record<Trail, Skill[]> = {
  build:["five","ten","twenty","fraction","equivalent"],
  groups:["baskets","each","total"], trade:["jumps","exchange","remainder","transfer"], round:["nearest","hundreds"],
  count:["counting"], sum:["joining"], sounds:["decoding","meaning"], read:["idea","evidence","sequence"], field:["predict","evidence"]
};
export interface Entry { key: string; value: string; at: number }
export type Journal = Record<string,Entry>;
const dateKey = /^\d{4}-\d{2}-\d{2}$/;
const has = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj,key);
export function skillInfo(id:string): readonly [string,string] | undefined {
  const set=bookSets.find(item=>id==="pattern-"+item.id);
  if(set) return ["Build words with "+set.name.toLowerCase(),"Read "+set.example+" together. Find another word in the set with the same sound."];
  if(has(skills,id)) return skills[id as Skill];
  const [lessonId, step] = id.split(".");
  const q = lessons.find(l=>l.id === lessonId)?.checks[Number(step)];
  if(q && id === lessonId+"."+Number(step)) return [q.prompt, q.hint];
}
export function knownStamp(id:string) {
  return id==="grove" || id==="sky" || id==="reef" || id==="workshop" || id==="shell-post" || bookSets.some(set=>id==="bookset-"+set.id) || has(trails,id) || lessons.some(l=>id === "school-"+l.id);
}
export function validEntry(raw:unknown): raw is Entry {
  if(!raw || typeof raw !== "object") return false;
  const e = raw as Entry;
  if(typeof e.key!=="string" || e.key.length>100 || typeof e.value!=="string" || !Number.isSafeInteger(e.at) || e.at<=0 || e.at>Date.now()+86400000) return false;
  if(e.key===readingKey) return isBand(e.value);
  const p=e.key.split("/");
  if(p[0]==="arts")return validArt(p,e.value);
  if(p[0]==="science")return validScience(p,e.value);
  if(p[0]==="library")return validLibrary(p,e.value);
  if(p[0]==="voyage")return validVoyage(p,e.value);
  if(p[0]==="workshop")return validWorkshop(p,e.value);
  if(p[0]==="compass")return validCompass(p,e.value);
  if(p[0]==="studio")return validStudio(p,e.value);
  if(["valley","cabin","crown","valleyhint"].includes(p[0]))return validValley(p,e.value);
  if(p[0]==="pet")return p.length===2 && validPet(p[1],e.value);
  if(p[0]==="world") return validWorld(p,e.value);
  if(p[0]==="recall") return p.length===2 && validRecall(p[1],e.value,e.at);
  if(p[0]==="post-guide") return p.length===2 && postGuides.some(guide=>guide===p[1]) && e.value==="seen";
  if(p[0]==="character") return p.length===2 && validCharacterPart(p[1], e.value);
  if(p[0]==="stamp") return p.length===2 && knownStamp(p[1]) && e.value==="earned";
  if(p[0]==="slot") return p.length===2 && /^[0-3]$/.test(p[1]) && (e.value==="empty" || knownStamp(e.value));
  if(p[0]==="book" || p[0]==="bookhelp") {
    return p.length===3 && bookSets.some(set=>set.books.some(b=>b.id===p[1])) && pages.includes(p[2] as Page)
      && (p[0]==="book"?e.value==="done":["yes","no"].includes(e.value));
  }
  if(!dateKey.test(p[1])) return false;
  if(p[0]==="mission") return p.length===5 && ["preschool","kindergarten","grade1","grade2","grade3","grade4"].includes(p[2])
    && ["workshop","reef"].includes(p[3]) && ["guided","fresh"].includes(p[4]) && e.value==="done";
  if(p[0]==="post") return p.length===4 && validPostEntry(p[2],p[3],e.value);
  if(p[0]==="finish") return p.length===3 && has(trails,p[2]) && e.value==="done";
  if(p[0]==="aid") return p.length===4 && has(trails,p[2]) && /^[0-6]$/.test(p[3]) && ["yes","no"].includes(e.value);
  if(p[0]==="step") return p.length===4 && has(trails,p[2]) && /^[0-6]$/.test(p[3]) && e.value==="done";
  return p[0]==="skill" && p.length===4 && !!skillInfo(p[2]) && ["hint","helped","solo","guided"].includes(p[3]) && e.value==="seen";
}
export function mergeJournal(base:Journal, entries:Entry[]):Journal {
  const next={...base};
  for(const e of entries) {
    const prev=next[e.key];
    if(!prev || prev.at<e.at || (prev.at===e.at && prev.value<e.value)) next[e.key]=e;
  }
  return next;
}
export function outcomes(journal:Journal, before?:string, after?:string) {
  const latest:Record<string,{kind:string;at:number}>={};
  for(const e of Object.values(journal)) {
    const [type,day,id,kind]=e.key.split("/");
    if(type!=="skill" || (before && day>=before) || (after && day<after)) continue;
    const prev=latest[id];
    // A demonstration should never erase evidence from an actual attempt.
    if(prev && kind==="guided" && prev.kind!=="guided") continue;
    if(!prev || (prev.kind==="guided" && kind!=="guided") || prev.at<e.at ||
       (prev.at===e.at && kind>prev.kind)) latest[id]={kind,at:e.at};
  }
  return latest;
}


export function builderSkill(level:string):Skill {
  switch(level) {
    case "preschool": return "five";
    case "kindergarten":
    case "grade1": return "ten";
    case "grade2": return "twenty";
    case "grade4": return "equivalent";
    default: return "fraction";
  }
}

const related:Partial<Record<Trail,string[]>>={
  groups:["groups","facts"], trade:["subtract"], round:["round"], sum:["addition"],
  sounds:["blend-1","blend-2","blend-3"], read:["ocean-words","reef","reef-sequence","caption"],
  field:["motion-data","fair-test","pushes"]
};

export function dailyPath(level:string, journal:Journal, day:string):Trail[] {
  const early=level==="preschool" || level==="kindergarten" || level==="grade1";
  const math:Trail[]=early?["count","build","sum"]:level==="grade2"?["build","round","trade","sum"]:["groups","build","round","trade"];
  const discovery:Trail[]=early?["sounds","read","field"]:["read","sounds","field"];
  // Only completed calendar days influence the plan, including when playing out of order.
  const prior=Object.entries(outcomes(journal,day,dayOffset(day,-7)));
  const index=Math.floor(Date.parse(day+"T12:00:00Z")/86400000);
  function recent(track:Trail, independent:boolean) {
    const ids=track==="build"?[builderSkill(level)]:trailSkills[track];
    let time=0;
    for(const [id,result] of prior) {
      if(result.kind==="guided" || (result.kind==="solo")!==independent) continue;
      if(ids.includes(id as Skill) || related[track]?.includes(id.split(".")[0])) time=Math.max(time,result.at);
    }
    return time;
  }
  function focusFor(pool:Trail[]) {
    const weakest=[...pool].sort((a,b)=>recent(b,false)-recent(a,false))[0];
    return recent(weakest,false)>0 ? weakest : pool[index%pool.length];
  }
  const focus=focusFor(math);
  const others=math.filter(t=>t!==focus);
  // Revisit a secure skill that has had time to rest. Rotate unseen skills too.
  const rotated=others.slice(index%others.length).concat(others.slice(0,index%others.length));
  const warm=rotated.sort((a,b)=>recent(a,false)-recent(b,false) || recent(a,true)-recent(b,true))[0];
  return [warm,focus,index%2===0?focusFor(discovery):discovery[index%discovery.length]];
}

export function pathProgress(level:string, entries:Journal, day:string) {
  const stops=dailyPath(level,entries,day).map(trail=>{
    const done=!!entries["finish/"+day+"/"+trail];
    const started=!!entries["step/"+day+"/"+trail+"/0"] || entries["aid/"+day+"/"+trail+"/0"]?.value==="yes";
    return {trail,done,started};
  });
  const next=stops.find(stop=>!stop.done && stop.started) ?? stops.find(stop=>!stop.done);
  return {stops,next,completed:stops.filter(stop=>stop.done).length};
}

export function independentAfterHelp(entries:Journal, today:string) {
  const start=dayOffset(today,-6);
  const recent=outcomes(entries,dayOffset(today,1),start);
  const improved=new Set<string>();
  for(const e of Object.values(entries)) {
    const [kind,day,skill,result]=e.key.split("/");
    if(kind!=="skill" || day<start || day>today || (result!=="helped" && result!=="hint")) continue;
    if(recent[skill]?.kind==="solo" && recent[skill].at>e.at) improved.add(skill);
  }
  return improved;
}

export function practiceWeek(entries:Journal, today:string) {
  const days=Array.from({length:7},(_,i)=>({date:dayOffset(today,i-6),activities:0}));
  for(const key of Object.keys(entries)) {
    const [kind,date]=key.split("/");
    if(kind!=="finish") continue;
    const slot=days.find(d=>d.date===date);
    if(slot) slot.activities++;
  }
  return days;
}
