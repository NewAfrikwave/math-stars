import type { Journal } from "./explorer";
import { dayKey, dayOffset } from "./calendar";
import { domainsForLevel } from "./rewards";
import type { Lesson, LessonProgressState } from "./types";

const levels=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
const lessonIds=new Set(levels.flatMap(level=>domainsForLevel(level).flatMap(d=>d.lessons.map(l=>l.id))));
const intervals=[1,3,7,14,30];
export type RecallOutcome="solo"|"hint"|"miss";
export interface Recall {
  date:string;
  outcome:RecallOutcome;
  gap:number;
  interval:number;
  checks:number;
}
export type ScheduleItem={lesson:Lesson; last:string; due:string; previous?:Recall};
export type PracticeDates=Record<string,string>;

export function recallKey(id:string) {return "recall/"+id;}

export function parseRecall(value?:string):Recall|undefined {
  if(!value || value.length>64) return;
  const [date,outcome,days,wait,total,...rest]=value.split("|");
  if(rest.length || !/^20\d\d-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) || dayOffset(date,0)!==date) return;
  if(outcome!=="solo" && outcome!=="hint" && outcome!=="miss") return;
  if(![days,wait,total].every(n=>/^[1-9]\d{0,4}$/.test(n)) || !intervals.includes(Number(wait))) return;
  if((outcome==="solo")!==(Number(wait)>1)) return;
  return {date,outcome,gap:Number(days),interval:Number(wait),checks:Number(total)};
}
export function validRecall(id:string,value:string,at:number) {
  const saved=parseRecall(value);
  if(!lessonIds.has(id) || !saved) return false;
  // Keep local calendar dates usable on both sides of the international date line.
  return Math.abs(Date.parse(saved.date)-at)<2*86400000;
}

export function completedDates(progress:Record<string,LessonProgressState>) {
  const dates:PracticeDates={};
  for(const row of Object.values(progress)) {
    const stamp=row.lastPlayedAt??row.completedAt;
    if(row.status==="completed" && stamp) dates[row.lessonId]=stamp;
  }
  return dates;
}

export function reviewPlan(level:string,dates:PracticeDates,entries:Journal):ScheduleItem[] {
  const items:ScheduleItem[]=[];
  for(const domain of domainsForLevel(level)) for(const lesson of domain.lessons) {
    const stamp=Date.parse(dates[lesson.id]);
    if(!Number.isFinite(stamp)) continue;
    const lastPractice=dayKey(new Date(stamp));
    const prior=parseRecall(entries[recallKey(lesson.id)]?.value);
    const previous=prior && prior.date>=lastPractice ? prior:undefined;
    const last=previous?.date??lastPractice;
    items.push({lesson,last,previous,due:dayOffset(last,previous?.interval??3)});
  }
  return items.sort((a,b)=>a.due.localeCompare(b.due) || a.lesson.id.localeCompare(b.lesson.id));
}

// One durable record per completed lesson. Review never awards extra lesson stars.
export function recordRecall(item:ScheduleItem,day:string,outcome:RecallOutcome) {
  if(day<item.due) throw Error("This skill is not due for a check yet.");
  const gap=Math.round((Date.parse(day)-Date.parse(item.last))/86400000);
  const previousInterval=item.previous?.interval??3;
  const interval=outcome==="solo"?intervals.find(n=>n>previousInterval)??30:1;
  return [recallKey(item.lesson.id),[day,outcome,gap,interval,(item.previous?.checks??0)+1].join("|")] as const;
}

export function displayDay(date:string) {
  return new Date(date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"});
}
