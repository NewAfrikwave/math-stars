"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Compass, Lightbulb, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useTTS } from "@/hooks/use-tts";
import type { Level } from "@/lib/types";
import type { Journal } from "@/lib/explorer";
import {
  checkKey, checkSize, checkTier, checkValue, countSolo, isLevel, planFor, results,
  roundSize, roundValue, skills, tiers, type SkillRow
} from "@/lib/skill-compass";
import { practiceQuestion, question, type Model, type Question } from "@/lib/compass-questions";
import { HomeBrand } from "../../HomeBrand";
import { record, useJournal, usePracticeDay } from "../explorer/journal";
import s from "./Compass.module.css";

type Learner={profile:string;level:Level};
const names=["North","East","South","West"];
function usePlan({profile,level}:Learner){
  const journal=useJournal(profile);
  const day=usePracticeDay();
  const progress=useGameStore(st=>st.progress);
  const completed=Object.values(progress).filter(p=>p.status==="completed").map(p=>p.lessonId);
  return {...journal,...planFor(level,journal.entries,day,completed)};
}
export function CompassLink(props:Learner){
  const {ready,pick,check,finished}=usePlan(props);
  const go=useGameStore(st=>st.setView);
  return <button className={s.link} onClick={()=>go({name:"compass"})}>
    <span className={s.seal}><Compass size={31}/></span>
    <span><strong>Skill Compass</strong>
      {!ready?"Find your next skill":check.done?finished===4 && !pick.resume?"All four skills practiced today!":"Pip’s pick · "+pick.focus.title:
        check.answers?"Continue your check · "+check.answers.length+" of 8":"Try 8 quick questions for a practice plan"}</span>
    <span>{check.done?"My plan":"Skill check"} <ArrowRight size={20}/></span>
  </button>;
}

export function CompassReport({entries,level,day,completed}:{entries:Journal;level:string;day:string;completed?:string[]}){
  if(!isLevel(level) || !entries[checkKey(level)])return null;
  const {check,rows,pick}=planFor(level,entries,day,completed);
  return <section className={s.report}>
    <h3>Skill Compass</h3>
    {!check.done && <p>Check in progress · {check.answers.length} of 8 answered. {check.previous && "The last completed check is shown below."}</p>}
    {check.baseline && <>
      <p><b>Suggested practice · {pick.focus.title}</b> — {pick.reason}</p>
      <p>Try at home · {pick.focus.tip}</p>
      <details><summary>See all four skills</summary>
        <p>Each check samples two questions per skill. The second adapts to the first. These are practice suggestions, separate from grades and placement.</p>
        {rows.map(r=><div key={r.key}><b>{r.focus.title} · {tiers[r.tier]}</b>
          <p>Check · {r.score} of 2 correct{check.done && check.previous && " · Previous check "+results(check.previous,r.index)+" of 2"}</p>
          {r.marks && <p>Latest set · {countSolo(r.marks)} independently · {r.marks.split("h").length-1} with a clue · {r.marks.replace(/[1h]/g,"").length} to revisit
            {r.resume?" · In progress":""}</p>}
        </div>)}
        <p>Two independent answers in a row raise the challenge. Using a clue, missing or skipping a question gives more support. Unfinished sets come first, then skills needing practice. Lessons and guided work help break ties.</p>
      </details>
    </>}
  </section>;
}

export function SkillCompass(){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<CompassPage key={profile+level} profile={profile} level={level}/>:null;
}
type Screen="plan"|"check"|number;
function CompassPage({profile,level}:Learner){
  const {ready,status,refresh,check,pick,rows,finished,day}=usePlan({profile,level});
  const go=useGameStore(st=>st.setView);
  const [screen,show]=useState<Screen>("plan");
  const [celebrate,finish]=useState("");
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    window.scrollTo(0,0);
    title.current?.focus({preventScroll:true});
  },[ready,screen]);
  function open(target:Screen,message=""){finish(message);show(target);}
  const intro=!check.done;
  const row=typeof screen==="number"?rows[screen]:null;
  const label=row?.focus.title??(screen==="check"?"Skill check":"Skill Compass");
  const action=(r:SkillRow)=>r.resume?"Continue":r.done?"Play again":"Practice";
  return <div className={s.page}>
    <header className={s.nav}>
      <button onClick={()=>screen==="plan"?go({name:"home"}):open("plan")}><ArrowLeft size={18}/>{screen==="plan"?"Home":"Back"}</button>
      <HomeBrand/>
      {status==="waiting" || status==="device"?<button onClick={()=>void refresh()}>Retry sync</button>:
        <span>{ready && <><Check size={17}/> Saved</>}</span>}
    </header>
    <div className={s.wrap}>
      <h1 tabIndex={-1} ref={title} className={s.heading}><Compass/>{label}</h1>
      {!ready?<p role="status">Getting ready…</p>:screen!=="plan"?
        <Session day={day} profile={profile} level={level} check={check} row={row} end={msg=>open("plan",msg)}/>:<>
        {celebrate && <p role="status" className={s.success}><Sparkles size={20}/>{celebrate}</p>}
        <section className={s.hero}>
          <Image alt="" src="/home/pip-hills.webp" fill priority unoptimized/>
          <div>
            <b className={s.badge}>{intro?"8 questions · No timer":"Pip’s pick · "+tiers[pick.tier]}</b>
            <h2>{intro?"Find your next skill":pick.focus.title}</h2>
            <p>{intro?check.answers?check.answers.length+" of 8 done. Let’s pick up where you left off.":"Try four math skills with Pip. Your answers help us choose what to practice.":pick.reason}</p>
            {intro?<button className={s.primary} onClick={()=>open("check")}>{check.answers?"Continue check":"Start skill check"} <ArrowRight/></button>:
              <button className={s.primary} onClick={()=>open(pick.index)}>{action(pick)} · {pick.resume?4-pick.marks.length+" left":"4 questions"} <ArrowRight/></button>}
          </div>
        </section>
        <div className={s.line}>
          <h2>{intro?"Skills to explore":"My practice plan"}</h2>
          <b>{intro?check.answers.length+" / 8":finished+" of 4 today"}</b>
        </div>
        <div className={s.cards}>
          {rows.map(r=><section key={r.key} data-index={r.index} className={s.card}>
            <div className={s.symbol} aria-hidden="true"><Compass style={{transform:"rotate("+(r.index*90-45)+"deg)"}}/>{names[r.index]}</div>
            <h3>{r.focus.title}</h3>
            {intro?<p>{check.answers.length>r.index+4?"✓ Both done":check.answers.length>r.index?"One more to go":"2 questions"}</p>:<>
              <p>{r.resume?r.marks.length+" of 4 done":r.today?"✓ Practiced today":tiers[r.tier]}</p>
              <button aria-label={action(r)+" "+r.focus.title} onClick={()=>open(r.index)}>{action(r)} <ChevronRight size={18}/></button>
              <button onClick={()=>go({name:"workshop",index:r.index,from:"compass"})} aria-label={"Build "+r.focus.title+" on the whiteboard"}>Whiteboard</button>
              <button onClick={()=>go({name:"studio",lessonId:r.focus.id})} aria-label={"Learn "+r.focus.title+" with Pip"}><BookOpen size={18}/> Learn with Pip</button>
            </>}
          </section>)}
        </div>
        <footer className={s.foot}>
          {intro?"No grades or stars here. It’s okay to say “Not sure.”":"Practice changes as you play. Your grade and stars stay the same."}
          {!intro && <button onClick={()=>open("check")}><RotateCcw size={16}/> Retake skill check</button>}
        </footer>
      </>}
    </div>
  </div>;
}

type SessionProps=Learner & {day:string;row:SkillRow|null;check:ReturnType<typeof planFor>["check"];end:(message:string)=>void};
function Session({profile,level,row,check,end,day}:SessionProps){
  const attempt=check.attempt+Number(check.done);
  const previous=check.done?check.answers:check.previous;
  const marks=row?row.done?"":row.marks:check.done?"":check.answers;
  const pos=marks.length;
  const index=row?.index??pos%4;
  const number=row?row.number+Number(row.done):0;
  const tier=row?.tier??checkTier(marks);
  const [feedback,setFeedback]=useState<{q:Question;correct:boolean;choice:string|null;last:boolean;pos:number;index:number;tier:number;marks:string}|null>(null);
  const total=row?roundSize:checkSize;
  const q=feedback?.q??(row?practiceQuestion(level,index,row.done?row.tier:row.start,check.version,number,marks):
    question(level,index,tier,"check/"+attempt+"/"+pos));
  const {stop,speakImmediately,error}=useTTS();
  const sound=useGameStore(st=>st.soundOn);
  const [silent,setSilent]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const next=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(feedback)next.current?.focus();
    else heading.current?.focus();
    window.scrollTo(0,0);
  },[feedback]);
  useEffect(()=>()=>stop(),[stop]);
  function save(value:string){
    const pair:[string,string]=row?[row.key,roundValue(check.version,number,row.done?row.tier:row.start,value,row.today?day:"")]:
      [checkKey(level),checkValue(attempt,previous,value)];
    void record(profile,[pair]);
  }
  function answer(choice:string|null){
    if(feedback)return;
    stop();
    const correct=choice===q.answer;
    const updated=marks+(correct?row?.hinted?"h":"1":choice===null?"?":"0");
    setFeedback({q,correct,choice,pos,index,tier,last:pos+1===total,marks:updated});
    save(updated);
  }
  const current=feedback?.pos??pos;
  const focus=skills[level][feedback?.index??index];
  function advance(){
    stop();
    if(feedback?.last)end(row?focus.title+" complete! You solved "+countSolo(feedback.marks)+" of 4 on your own.":"Check complete! Your practice plan is ready.");
    else {setFeedback(null);setSilent(false);}
  }
  const spoken=[q.prompt,q.model.type==="text"?q.model.text:"",row?.hinted && !feedback?q.hint:"",feedback?q.why:"Choose "+q.choices.join(", or ")].join(" ");
  return <section className={s.board}>
    <div className={s.line}><b>{row?tiers[feedback?.tier??tier]:focus.title}</b>
      <span>Question {current+1} of {total}</span></div>
    <div className={s.meter} aria-hidden="true">{Array.from({length:total},(_,i)=>
      <i key={i} data-state={i<current || (i===current && feedback)?"done":i===current?"now":""}/>)}</div>
    <div className={s.prompt}>
      <h2 ref={heading} tabIndex={-1}>{q.prompt}</h2>
      {sound && <button aria-label="Read aloud" onClick={()=>speakImmediately(spoken,{speed:.85,onFinish:played=>setSilent(!played)})}><Volume2/></button>}
    </div>
    {(silent || error) && <p role="status">Read aloud is unavailable on this device.</p>}
    <Picture model={q.model}/>
    {!feedback?<div className={s.interact} key={current}>
      <div className={s.choices}>{q.choices.map(c=><button onClick={()=>answer(c)} key={c}>{c}</button>)}</div>
      {row?.hinted && <p role="status" className={s.hint}>{q.hint}</p>}
      <div className={s.actions}>
        {row && !row.hinted && <button onClick={()=>save(marks+"!")}><Lightbulb size={19}/> Get a clue</button>}
        <button onClick={()=>answer(null)}>Not sure</button>
      </div>
    </div>:<div className={s.feedback}>
      <div role="status"><h3>{feedback.correct?"You got it!":"Let’s look together"}</h3>
        {!feedback.correct && feedback.choice && <p>You chose {feedback.choice}. The answer is {q.answer}.</p>}
        <p>{q.why}</p></div>
      <button ref={next} className={s.primary} onClick={advance}>{feedback.last?"See my plan":"Next question"} <ArrowRight/></button>
    </div>}
  </section>;
}

export function Picture({model:m}:{model:Model}){
  function stars(n:number,remove=0){
    return <span className={s.stars} role="img" aria-label={n+" stars"+(remove?", "+remove+" crossed out":"")}>{Array.from({length:n},(_,i)=><i key={i} data-cross={i>=n-remove}>★</i>)}</span>;
  }
  return <div className={s.model}>
    {m.type==="text"?<span>{m.text}</span>:m.type==="shape"?
      <svg width="120" height="120" viewBox="0 0 100 100" role="img" aria-label={m.sides?"Outline with "+m.sides+" straight edges":"Round outline with no corners"} fill="#ffbd41" stroke="#a85310" strokeWidth="4" strokeLinejoin="round">
        {!m.sides?<circle cx="50" cy="50" r="43"/>:<polygon points={m.sides===3?"50,5 96,90 4,90":m.sides===4?"8,8 92,8 92,92 8,92":"50,4 96,39 78,94 22,94 4,39"}/>}
      </svg>:m.type==="grid" || m.type==="bar"?
      <div className={m.type==="grid"?s.grid:s.bar} role="img" aria-label={m.type==="grid"?m.a+" rows of "+m.b+" squares":m.a+" shaded parts, "+(m.b-m.a)+" empty parts"} style={{gridTemplateColumns:"repeat("+m.b+",1fr)",maxWidth:m.type==="grid"?m.b*40:undefined}}>
        {Array.from({length:m.type==="grid"?m.a*m.b:m.b},(_,i)=><i key={i} data-filled={m.type==="grid"||i<m.a}/>)}
      </div>:m.type==="compare"?<div className={s.rows}><span>A {stars(m.a)}</span><span>B {stars(m.b)}</span></div>:
      <div className={s.join}>{stars(m.a,m.type==="remove"?m.b:0)}{m.type==="join" && <> + {stars(m.b)}</>}</div>}
  </div>;
}
