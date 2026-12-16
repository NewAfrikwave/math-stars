"use client";

import { useState } from "react";
import { ArrowRight, CalendarDays, CheckCircle2, Sprout } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { completedDates, displayDay, recordRecall, reviewPlan, type PracticeDates, type ScheduleItem } from "@/lib/retention";
import { dayKey, type Journal } from "@/lib/explorer";
import { generateProblems } from "@/lib/generators";
import type { Problem } from "@/lib/types";
import { record, useJournal, usePracticeDay } from "./explorer/journal";
import { QuizRunner } from "./QuizRunner";
import s from "./MemoryReview.module.css";

export function MemoryLink({profile}:{profile:string}) {
  const {entries,ready}=useJournal(profile);
  const level=useGameStore(state=>state.level);
  const progress=useGameStore(state=>state.progress);
  const open=useGameStore(state=>state.setView);
  const day=usePracticeDay();
  if(!ready || !level) return null;
  const plan=reviewPlan(level,completedDates(progress),entries);
  const due=plan.filter(row=>row.due<=day);
  if(!plan.length) return null;
  return <button className={s.link} onClick={()=>open({name:"memory"})}>
    <span><Sprout/></span>
    <span><strong>Memory garden</strong>
      {due.length?due.length+" skill"+(due.length===1?"":"s")+" ready to revisit":"Next check · "+displayDay(plan[0].due)}</span>
    <ArrowRight/>
  </button>;
}

type Session={items:ScheduleItem[];problems:Problem[]};
export function MemoryReview() {
  const profile=useGameStore(state=>state.currentProfileId);
  return profile?<Garden key={profile} profile={profile}/>:null;
}

function Garden({profile}:{profile:string}) {
  const level=useGameStore(state=>state.level)??"grade3";
  const progress=useGameStore(state=>state.progress);
  const soundOn=useGameStore(state=>state.soundOn);
  const open=useGameStore(state=>state.setView);
  const {entries,ready,status,refresh}=useJournal(profile);
  const day=usePracticeDay();
  const [session,setSession]=useState<Session|null>(null);
  const [finished,setFinished]=useState<string[]>([]);
  const plan=reviewPlan(level,completedDates(progress),entries);
  const due=plan.filter(row=>row.due<=day);
  const early=["preschool","kindergarten","grade1"].includes(level);
  function start(){
    const items=due.slice(0,3);
    setSession({items,problems:items.map(item=>generateProblems(item.lesson,1)[0])});
    setFinished([]);
    window.scrollTo(0,0);
  }
  if(session) return <QuizRunner problems={session.problems} title="Memory garden" emoji="🌱" preschool={early} soundOn={soundOn}
    onRecall={(lessonId,correct,hint)=>{
      const item=session.items.find(row=>row.lesson.id===lessonId);
      if(!item || finished.includes(lessonId)) return;
      const answer=recordRecall(item,dayKey(),correct?hint?"hint":"solo":"miss");
      void record(profile,[answer]);
      setFinished(ids=>[...ids,lessonId]);
    }} onExit={()=>setSession(null)} onFinish={()=>{setSession(null);window.scrollTo(0,0);}}/>;
  return <div className={s.wrap}>
    <button onClick={()=>open({name:"home"})}>Back to home</button>
    <header className={s.hero}>
      <span><Sprout size={30}/> Smart review</span>
      <h1>Memory garden</h1>
      <p>Try one question from each lesson after a few days away. Hints are always welcome. Your stars are safe.</p>
      {!ready?<p role="status">Checking your lessons…</p>:due.length>0?
        <button onClick={start}>Start {Math.min(due.length,3)} question{due.length===1?"":"s"} <ArrowRight size={18}/></button>:
        <strong>{plan.length?"All caught up! Come back "+displayDay(plan[0].due)+".":"Finish your first lesson to plant a seed."}</strong>}
    </header>
    {finished.length>0 && <p role="status" className={s.done}><CheckCircle2/> You checked {finished.length} skill{finished.length===1?"":"s"} today. See when they come back below.</p>}
    {ready && status!=="saved" && <p role="status">Family sync pending. <button onClick={()=>void refresh()}>Try again</button></p>}
    {ready && plan.length>0 && <section className={s.schedule}><h2><CalendarDays/> My skills</h2>
      {plan.map(({lesson,due:date,previous})=><div key={lesson.id} className={s.row}>
        <span aria-hidden="true">{lesson.emoji}</span>
        <div><strong>{lesson.title}</strong>
          <p>{!previous?"First check":previous.outcome==="solo"?"Remembered after "+previous.gap+" day"+(previous.gap===1?"":"s"):previous.outcome==="hint"?"Solved with a hint":"Let’s try again soon"}</p>
        </div>
        <b>{date<=day?"Ready":displayDay(date)}</b>
      </div>)}
    </section>}
    <button onClick={()=>open({name:"review"})}>Practice more skills <ArrowRight size={16}/></button>
  </div>;
}

export function FamilyMemory({level,dates,day,entries}:{level:string;dates:PracticeDates;day:string;entries:Journal}) {
  const plan=reviewPlan(level,dates,entries);
  const checked=plan.filter(item=>item.previous);
  const solo=checked.filter(item=>item.previous?.outcome==="solo");
  return <section className={s.family}>
    <h3><Sprout size={20}/> Memory garden</h3>
    {plan.length===0?<p>The first check opens three days after a lesson is completed.</p>:<>
      <p>{checked.length?solo.length+" of "+checked.length+" skills answered without a hint at the last check. ":""}
        {plan[0].due<=day?"Ready now": "Next on "+displayDay(plan[0].due)} · {plan[0].lesson.title}</p>
      {checked.length>0 && <details><summary>See the latest check for each skill</summary>
        {checked.map(({lesson,previous,due})=><p key={lesson.id}>
          <strong>{lesson.title}</strong> · {previous!.checks} check{previous!.checks===1?"":"s"} · {previous!.outcome==="solo"?"independent":previous!.outcome==="hint"?"with a hint":"needs practice"} after {previous!.gap} day{previous!.gap===1?"":"s"} · next {due<=day?"now":displayDay(due)}
        </p>)}
      </details>}
      <p>Independent answers gradually extend the wait to 30 days. A hint or a miss schedules another check tomorrow. Regular lesson practice starts a new three-day wait.</p>
    </>}
  </section>;
}
