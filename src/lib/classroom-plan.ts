import { dayKey, dayOffset } from "./calendar";
import { bookKey } from "./decodable-books";
import { dailyPath, trails, type Journal, type Trail } from "./explorer";
import { mathPath, readingPath, restorePath, type PathSnapshot, type PathStep } from "./learning-paths";
import type { PracticeDates } from "./retention";

export type WeeklyTask = {
  subject:"Math"|"Reading"|"Discovery";
  id:string;
  title:string;
  done:boolean;
  reason:string;
};

export function weekStart(day:string) {
  const weekday=new Date(day+"T12:00:00Z").getUTCDay();
  return dayOffset(day,-((weekday+6)%7));
}

export function weeklyPlan(level:string,snapshot:PathSnapshot,dates:PracticeDates,entries:Journal,day:string){
  const start=weekStart(day);
  const end=dayOffset(start,6);
  function thisWeek(time?:string|number) {
    if(!time)return false;
    const date=dayKey(new Date(time));
    return date>=start && date<=day;
  }
  const math=mathPath(level,restorePath(level,snapshot),snapshot.checkpoint);
  const reading=readingPath(entries);
  function pair(subject:"Math"|"Reading",steps:PathStep[],upNext?:PathStep) {
    const when=(id:string)=>subject==="Math"?Date.parse(dates[id]):entries[bookKey(id,"evidence")]?.at;
    const already=(step:PathStep)=>step.done && thisWeek(when(step.id));
    const ranked=(step:PathStep)=>step===upNext?0:step.resume?1:!step.done?2:3;
    const available=steps.filter(step=>!step.lockedBy && !already(step)).sort((a,b)=>ranked(a)-ranked(b));
    const finished=steps.filter(already).sort((a,b)=>when(a.id)-when(b.id));
    return [...finished,...available].slice(0,2).map((step):WeeklyTask=>({
      subject,id:step.id,title:step.title,done:already(step),
      reason:already(step)?"Practiced this week":step.resume?"Continue where you stopped":step.done?"Try this favorite again":step.detail,
    }));
  }
  const lessons=pair("Math",math.units.flatMap(u=>u.steps),math.next);
  const books=pair("Reading",reading.units.flatMap(u=>u.steps),reading.next);
  // Keep the weekly suggestion tied to last week's practice. Any completed
  // discovery trail during this week can satisfy the exploration goal.
  const planned=dailyPath(level,entries,start)[1];
  const completed=Object.keys(entries).filter(key=>{
    const [type,date,id]=key.split("/");
    return type==="finish" && date>=start && date<=day && Object.hasOwn(trails,id);
  }).sort()[0]?.split("/")[2] as Trail|undefined;
  const trail=completed??planned;
  const game:WeeklyTask={subject:"Discovery",id:trail,title:trails[trail][0],done:!!completed,
    reason:completed?"Finished this week":"Try this game or finish another discovery stop."};
  const tasks=[lessons[0],books[0],game,lessons[1],books[1]];
  const done=tasks.filter(task=>task.done).length;
  return {start,end,tasks,done,next:tasks.find(task=>!task.done)};
}
