"use client";

import { useEffect, useState } from "react";
import { Palette, ArrowLeft, BookOpen, CalendarDays, Check, ChevronRight, FlaskConical, PawPrint, Play, Presentation, Shapes, ShoppingBag, Sparkles } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useJournal, usePracticeDay } from "../explorer/journal";
import type { Journal, Trail } from "@/lib/explorer";
import { completedDates, displayDay } from "@/lib/retention";
import type { PathSnapshot } from "@/lib/learning-paths";
import { places, stops } from "@/lib/star-valley";
import { weeklyPlan, type WeeklyTask } from "@/lib/classroom-plan";
import { readPet, wallet } from "@/lib/classroom-pet";
import { PetArt, PetShop } from "./Pet";
import { ClassroomScene } from "./ClassroomScene";
import { pondBooks, PondScene } from "./PondStories";
import s from "./Classroom.module.css";

export function Classroom(){
  const profile=useGameStore(st=>st.currentProfileId);
  return profile?<Room key={profile} profile={profile}/>:null;
}
function Room({profile}:{profile:string}){
  const {entries,status,ready,refresh}=useJournal(profile);
  const [area,open]=useState<"room"|"shop"|"stories">("room");
  const day=usePracticeDay();
  const level=useGameStore(st=>st.level)??"grade3";
  const go=useGameStore(st=>st.setView);
  const progress=useGameStore(st=>st.progress);
  const checkpoint=useGameStore(st=>st.activeCheckpoint);
  const name=useGameStore(st=>st.studentName);
  const completed=Object.values(progress).filter(row=>row.status==="completed").map(row=>row.lessonId);
  const snapshot={completed,started:Object.values(progress).filter(row=>row.status==="in-progress").map(row=>row.lessonId),checkpoint:checkpoint?.lessonId};
  const plan=weeklyPlan(level,snapshot,completedDates(progress),entries,day);
  const pet=readPet(entries);
  const {balance}=wallet(completed.length,entries);
  useEffect(()=>{window.scrollTo(0,0);},[area]);
  function launch(item:WeeklyTask){
    if(item.subject==="Reading")go({name:"explorer",books:true,bookId:item.id,classroom:true});
    else if(item.subject==="Discovery")go({name:"explorer",start:item.id as Trail});
    else if(checkpoint?.lessonId===item.id)go({name:"practice",lessonId:item.id,difficulty:checkpoint.difficulty});
    else go({name:"lesson",lessonId:item.id});
    window.scrollTo(0,0);
  }
  return <div className={s.page}>
    <header className={s.bar}>
      <button onClick={()=>area==="room"?go({name:"home"}):open("room")}><ArrowLeft size={18}/>{area==="room"?"Back to home":"My classroom"}</button>
      <button className={s.purse} onClick={()=>open("shop")}><ShoppingBag size={18}/>{balance} acorns</button>
    </header>
    {!ready?<p role="status">Opening your classroom…</p>:<>
      {area==="room"?<>
        <div className={s.studio}><h1>{name}’s classroom</h1>
          <button className={s.workshop} onClick={()=>go({name:"workshop"})}><Presentation/> Math workshop</button>
          <button onClick={()=>go({name:"studio",from:"classroom"})}><Play/> Learn with Pip</button>
        </div>
        <div className={s.layout}>
          <div>
            <div className={s.scene}>
              <ClassroomScene/>
              <button className={s.read} onClick={()=>go({name:"paths",subject:"reading"})}><BookOpen/>Reading</button>
              <button className={s.math} onClick={()=>go({name:"paths"})}><Shapes/>Math</button>
              <button className={s.science} onClick={()=>go({name:"science-academy",from:"classroom"})}><FlaskConical/>Science</button>
              <button className={s.friend} onClick={()=>open("shop")}><PetArt pet={pet}/><span><PawPrint size={16}/>{pet.name}</span></button>
            </div>
            <div className={s.stations}>
              <button onClick={()=>go({name:"art-academy",from:"classroom"})}><Palette/> Art studio</button>
              <button onClick={()=>open("stories")}><Play/> Pond stories</button>
              <button onClick={()=>go({name:"worlds"})}><Sparkles/> Math worlds</button>
              <button onClick={()=>open("shop")}><PawPrint/> Pet &amp; shop</button>
            </div>
          </div>
          <section className={s.plan}>
            <h2><CalendarDays/> My week</h2>
            <p>{displayDay(plan.start)} – {displayDay(plan.end)} · {plan.done} of 5 done</p>
            <progress value={plan.done} max={5} aria-label="Weekly activities"/>
            {plan.tasks.map((task,i)=><button key={task.subject+task.id} className={s.step} data-done={task.done} data-next={task===plan.next} onClick={()=>launch(task)}>
              <b>{task.done?<Check size={18}/>:i+1}</b>
              <span><small>{task.subject}{task.done?" · Finished":task===plan.next?" · Up next":""}</small>{task.title}</span>
              <ChevronRight size={17}/>
            </button>)}
            <p className={s.note}>{plan.next?"Any order works. Try two different lessons, two books and a discovery stop.":"Week complete! Pick a favorite to play again."}</p>
          </section>
        </div>
      </>:area==="shop"?<>
        <h1>My classroom pet</h1>
        <PetShop profile={profile} entries={entries} balance={balance} refresh={refresh} online={status==="saved"}/>
      </>:<>
        <h1>Pond stories</h1><p>Build a word, watch the story unfold and find a clue in the words.</p>
        <div className={s.stories}>
          {pondBooks.map((book,i)=><button key={book.id} onClick={()=>go({name:"explorer",books:true,bookId:book.id,classroom:true})}>
            <PondScene id={book.id} frame={i===0?1:i}/>
            <b>{book.title}</b>
            <small>{entries["book/"+book.id+"/evidence"]?"Read again":entries["book/"+book.id+"/word"]?"Continue":book.tiles.join(" · ")}</small>
          </button>)}
        </div>
      </>}
      {status!=="saved" && <p role="status">Sync your progress to buy accessories. <button onClick={()=>void refresh()}>Try again</button></p>}
    </>}
  </div>;
}

export function FamilyWeek({level,snapshot,dates,entries,day}:{level:string;snapshot:PathSnapshot;dates:Record<string,string>;entries:Journal;day:string}){
  const plan=weeklyPlan(level,snapshot,dates,entries,day);
  const today=Object.values(entries).filter(e=>e.key.startsWith("valley/"+day+"/"));
  return <section className={s.family}>
    <h3>Classroom week · {plan.done} of 5</h3>
    <p>{displayDay(plan.start)} – {displayDay(plan.end)} · Two different math lessons, two books and one discovery stop. Replays count once per activity this week.</p>
    {plan.next && <p><b>Suggested next · {plan.next.title}</b><br/>{plan.next.reason}</p>}
    {entries["crown/"+day+"/"+level] && <p>Today’s bonus crown earned in Math Kingdom.</p>}
    {today.length>0 && <details><summary>Star Valley practice today</summary>
      {stops.map(id=>{
        const attempts=today.filter(e=>e.key.split("/")[2]===id);
        const helped=attempts.filter(e=>e.value==="helped").length;
        return attempts.length>0 && <p key={id}>{places[id].title} · {attempts.length} solved · {helped} with help or a retry</p>;
      })}
      <p>Map practice earns clubhouse items. It is separate from lesson and book completion.</p>
    </details>}
    <details><summary>See this week’s activities</summary>
      {plan.tasks.map(task=><p key={task.id}>{task.subject} · {task.title} · {task.done?"Practiced":"Suggested"}</p>)}
    </details>
  </section>;
}
