"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Calculator, Check, ChevronRight, Gamepad2, Lock, Play, Star, Trophy } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { trails, type Journal } from "@/lib/explorer";
import { mathPath, readingPath, restorePath, type LearningPath, type PathSnapshot, type PathStep, type PathUnit, type Subject } from "@/lib/learning-paths";
import { useJournal } from "./explorer/journal";
import s from "./LearningPaths.module.css";

function SubjectPicker({subject,select}:{subject:Subject;select:(subject:Subject)=>void}) {
  return <div role="group" aria-label="Choose a learning path" className={s.switcher}>
    <button aria-pressed={subject==="math"} onClick={()=>select("math")}><Calculator size={19}/> Math</button>
    <button aria-pressed={subject==="reading"} onClick={()=>select("reading")}><BookOpen size={19}/> Reading</button>
  </div>;
}

const count=(unit:PathUnit)=>unit.steps.filter(step=>step.done).length;
const noun=(path:LearningPath)=>path.subject==="math"?"lessons":"books";
const label=(path:LearningPath)=>path.done+" of "+path.total+" "+noun(path)+" complete";
const grade=(level:string)=>level.startsWith("grade")?"Grade "+level.slice(5):level.charAt(0).toUpperCase()+level.slice(1);
function stage(step:PathStep) {
  if(step.resume)return step.done?"Continue replay":"Continue";
  if(step.done)return "Replay";
  return "Start";
}

export function LearningPaths({initial="math"}:{initial?:Subject}) {
  const profile=useGameStore(state=>state.currentProfileId);
  return profile?<Learner key={profile} profile={profile} initial={initial}/>:null;
}

function Learner({profile,initial}:{profile:string;initial:Subject}) {
  const level=useGameStore(state=>state.level)??"grade3";
  const progress=useGameStore(state=>state.progress);
  const checkpoint=useGameStore(state=>state.activeCheckpoint);
  const go=useGameStore(state=>state.setView);
  const {entries,ready,status,refresh}=useJournal(profile);
  const [subject,select]=useState(initial);
  const [chosen,choose]=useState("");
  const reading=subject==="reading";
  const path=reading?readingPath(entries):mathPath(level,progress,checkpoint?.lessonId);
  const unit=path.units.find(item=>item.id===chosen)??path.current??path.units[0];
  const focus=unit.steps.find(step=>step.id===path.next?.id)??unit.steps.find(step=>!step.done && !step.lockedBy);
  const game=focus?.game;
  function launch(step:PathStep) {
    if(step.lockedBy)return;
    window.scrollTo(0,0);
    if(reading)go({name:"explorer",books:true,bookId:step.id});
    else if(checkpoint?.lessonId===step.id)go({name:"practice",lessonId:step.id,difficulty:checkpoint.difficulty});
    else go({name:"lesson",lessonId:step.id});
  }
  useEffect(()=>{window.scrollTo(0,0);},[]);
  return <div className={s.wrap} data-reading={reading}>
    <div className={s.controls}>
      <button className={s.back} onClick={()=>go({name:"home"})}><ArrowLeft size={18}/> Back to home</button>
      <SubjectPicker subject={subject} select={value=>{select(value);choose("");}}/>
    </div>
    {reading && !ready?<p role="status">Opening your books…</p>:<>
      <header className={s.hero}>
        <Image className={s.art} src={reading?"/journey-activity.webp":"/explorer-study-bg.webp"} alt="" fill sizes="(max-width: 980px) 100vw, 980px" priority/>
        <div>
          <strong><Star size={18} fill="#ffcf58"/> {label(path)}</strong>
          <h1>{reading?"My reading path":grade(level)+" math path"}</h1>
          <progress aria-label="Path completion" value={path.done} max={path.total}/>
          {path.next?<button className={s.primary} onClick={()=>launch(path.next!)}>{stage(path.next)} · {path.next.title} <ArrowRight size={19}/></button>:
            <p>Every stop finished! Pick a favorite to try again.</p>}
        </div>
      </header>
      <div className={s.layout}>
        <nav className={s.nav} aria-label="Path units">
          <h2>{reading?"Sound sets":"Math topics"}</h2>
          {path.units.map(item=><button key={item.id} aria-pressed={unit===item} onClick={()=>choose(item.id)}>
            <span aria-hidden="true">{item.icon}</span><span>{item.title}<small>{count(item)} of {item.steps.length}{path.current===item?" · Up next":""}</small></span>
            {count(item)===item.steps.length?<Trophy size={18}/>:<ChevronRight size={18}/>}
          </button>)}
        </nav>
        <div className={s.mobile}>
          <label htmlFor="unit-menu">{reading?"Choose a sound set":"Choose a topic"}</label>
          <select id="unit-menu" value={unit.id} onChange={e=>choose(e.target.value)}>
            {path.units.map(item=><option key={item.id} value={item.id}>{item.icon} {item.title} ({count(item)}/{item.steps.length})</option>)}
          </select>
        </div>
        <section className={s.unit} aria-label="Selected unit">
          <div className={s.heading} aria-live="polite">
            <span aria-hidden="true">{unit.icon}</span>
            <div><h2>{unit.title}</h2>
              <p>{count(unit)===unit.steps.length?"Unit complete!":count(unit)+" of "+unit.steps.length+" "+noun(path)+" complete"}</p>
            </div>
          </div>
          <ol className={s.steps}>
            {unit.steps.map((step,i)=><li key={step.id}>
              <button disabled={!!step.lockedBy} data-focus={step===focus} data-done={step.done} onClick={()=>launch(step)}>
                <span className={s.marker}>{step.done?<Check/>:step.lockedBy?<Lock size={17}/>:i+1}</span>
                <span><b>{step.title}</b><small>{step.lockedBy?"Finish “"+step.lockedBy+"” first":step.detail}</small></span>
                {!step.lockedBy && <strong>{stage(step)} <Play size={14} fill="currentColor"/></strong>}
              </button>
            </li>)}
          </ol>
          <div className={s.extras}>
            {game && <button onClick={()=>go({name:"explorer",start:game})}><Gamepad2/> Practice in {trails[game][0]}</button>}
            {reading && <button onClick={()=>go({name:"reading-academy",from:"paths"})}><BookOpen/> Reading Academy</button>}
            {reading?<button onClick={()=>go({name:"explorer",books:true})}><BookOpen/> Open bookshelf</button>:
              <button onClick={()=>go({name:"domain",domainId:unit.id})}>View topic <ChevronRight size={16}/></button>}
          </div>
        </section>
      </div>
      {reading && status!=="saved" && <p role="status">Showing the books saved here. <button onClick={()=>void refresh()}>Try sync again</button></p>}
    </>}
  </div>;
}

export function FamilyPaths({snapshot,entries,level}:{snapshot:PathSnapshot;entries:Journal;level:string}) {
  const [subject,select]=useState<Subject>("math");
  const path=subject==="math"?mathPath(level,restorePath(level,snapshot),snapshot.checkpoint):readingPath(entries);
  const current=path.current;
  return <section className={s.report} aria-label="Learning paths" data-reading={subject==="reading"}>
    <div className={s.controls}>
      <h3>Learning paths</h3>
      <SubjectPicker subject={subject} select={select}/>
    </div>
    <p aria-live="polite">{subject==="math"?grade(level)+" · ":""}{label(path)}</p>
    <progress aria-label="Subject progress" value={path.done} max={path.total}/>
    <div className={s.tip}>
      {current && path.next?<>
        <b>{path.next.resume?"In progress":"Up next"} · {path.next.title}</b>
        <p>{current.title} · {path.next.detail}</p>
        {path.upcoming && <p>Next unit · {path.upcoming.title}</p>}
        <b>Try together</b><p>{current.tip}</p>
      </>:<b>All {noun(path)} finished. Ask your child to show you a favorite.</b>}
    </div>
    <details key={subject} className={s.outline}><summary>See all {path.units.length} units</summary>
      {path.units.map(unit=><details key={unit.id} open={unit===current || undefined}>
        <summary>{unit.icon} {unit.title} · {count(unit)}/{unit.steps.length}</summary>
        {unit.steps.map(step=><div key={step.id}><span>{step.title}</span><b>{step.resume?step.done?"Replaying":"In progress":step.done?"Finished":step.lockedBy?"Later":"Ready"}</b></div>)}
      </details>)}
    </details>
  </section>;
}
