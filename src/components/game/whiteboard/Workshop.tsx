"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Lightbulb, Pause, Play, RotateCcw, Shapes, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useTTS } from "@/hooks/use-tts";
import { planFor, skills, isLevel, type Focus } from "@/lib/skill-compass";
import { activity, boardKey, encodeBoard, feedback, readBoard, step, suggestedBoard, type BoardState, type Pieces } from "@/lib/workshop";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { record, useJournal, usePracticeDay } from "../explorer/journal";
import { HomeBrand } from "../../HomeBrand";
import { Teacher } from "./Teacher";
import { Whiteboard } from "./Models";
import s from "./Workshop.module.css";

type Origin={index?:number;from?:"classroom"|"compass"|"home"};
const labels=["Watch Pip","Build together","Your turn","Finished"];

export function Workshop(props:Origin){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<Room key={profile+level} profile={profile} level={level} {...props}/>:null;
}
function Room({profile,level,from="classroom",index}:Origin & {profile:string;level:Level}){
  const {entries,ready,status,refresh}=useJournal(profile);
  const progress=useGameStore(st=>st.progress);
  const day=usePracticeDay();
  const go=useGameStore(st=>st.setView);
  const [selection,choose]=useState(index);
  const [free,explore]=useState(false);
  const plan=planFor(level,entries,day,Object.values(progress).filter(row=>row.status==="completed").map(row=>row.lessonId));
  const suggested=suggestedBoard(level,entries,plan.check.done?plan.pick.index:0);
  const current=selection??suggested;
  const focus=skills[level][current];
  const saved=readBoard(focus,entries);
  const next=skills[level].findIndex((f,i)=>i!==current && readBoard(f,entries).badge==="none");
  function save(state:BoardState){
    choose(current);
    void record(profile,[[boardKey(focus.id),encodeBoard(state)]]);
  }
  useEffect(()=>{window.scrollTo(0,0);},[current,free]);
  return <div className={s.room}>
    <header className={s.nav}>
      <button onClick={()=>go({name:from})}><ArrowLeft size={19}/>{from==="home"?"Home":from==="compass"?"Compass":"Classroom"}</button>
      <HomeBrand/>
      {status==="device"||status==="waiting"?<button onClick={()=>void refresh()}>Retry sync</button>:<span>{ready && <><Check size={16}/> Saved</>}</span>}
    </header>
    {!ready?<p role="status">Opening the whiteboard…</p>:<div className={s.wrap}>
      <div className={s.heading}>
        <h1>Pip’s math workshop</h1>
        <div className={s.switch}>
          <button aria-pressed={!free} onClick={()=>explore(false)}><Play size={17}/>Guided</button>
          <button aria-pressed={free} onClick={()=>{choose(current);explore(true);}}><Shapes size={18}/>Explore</button>
        </div>
      </div>
      <div className={s.topics} role="group" aria-label="Choose a skill">
        {skills[level].map((f,i)=>{
          const state=readBoard(f,entries);
          return <button key={f.id} aria-pressed={i===current} onClick={()=>choose(i)}>
            {state.badge!=="none"?<CircleCheck size={19} aria-label="Completed"/>:<b>{i+1}</b>}{f.title}
          </button>;
        })}
      </div>
      <Lesson key={focus.id+free} focus={focus} saved={saved} free={free} save={save}
        next={next>=0?()=>choose(next):()=>explore(true)} more={next>=0}/>
    </div>}
  </div>;
}

type LessonProps={focus:Focus;saved:BoardState;free:boolean;save:(b:BoardState)=>void;next:()=>void;more:boolean};
function Lesson({focus,saved,free,save,next,more}:LessonProps){
  const [sandbox,set]=useState<Pieces>(activity(focus,2).start);
  const [result,report]=useState("");
  const [together,solved]=useState(false);
  const [playing,play]=useState(false);
  const [noVoice,silent]=useState(false);
  const sound=useGameStore(st=>st.soundOn);
  const {speakImmediately,stop,speaking}=useTTS();
  const stage=free?4:saved.stage;
  const task=activity(focus,stage<3?0:stage===3?1:2);
  const pieces=free?sandbox:saved.pieces;
  const previous=stage===2?task.example:stage===1?step(focus,0).pieces:undefined;
  const done=stage===5;
  const watching=stage<3;
  const caption=free?"Try your own numbers. See how the model changes.":done?"You built it! "+task.why:together?"That’s it! "+task.why:
    watching?[task.ask,task.explain,task.why][stage]:task.ask;
  const clue=!free && !together && !done && !watching && (stage===3||saved.help)?task.hint:"";
  const message=[caption,clue,result].filter(Boolean).join(" ");
  const heading=useRef<HTMLHeadingElement>(null);
  function move(to:number,badge=saved.badge){
    stop();play(false);report("");solved(false);save(step(focus,to,badge));
  }
  function change(values:Pieces){
    report("");
    if(free)set(values);
    else save({...saved,pieces:values});
  }
  function check(){
    const tip=feedback(task,pieces);
    if(tip){
      save({...saved,help:true});report(tip);return;
    }
    if(stage===3){solved(true);report("");}
    else move(5,saved.help?"guided":"solo");
  }
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
  },[stage]);
  useEffect(()=>()=>stop(),[stop]);
  // A bounded fallback lets the demo finish even on devices without a voice.
  const demo=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!playing || !watching)return;
    let live=true;
    const advance=()=>{if(live)demo.current?.click();};
    let timer=setTimeout(advance,sound?12000:3600);
    if(sound)speakImmediately(caption,{speed:.85,onFinish:played=>{
      if(!live)return;
      clearTimeout(timer);
      if(!played)silent(true);
      timer=setTimeout(advance,played?1200:3600);
    }});
    return ()=>{live=false;clearTimeout(timer);stop();};
  },[caption,playing,watching,sound,speakImmediately,stop,stage]);
  function forward(){
    if(stage===2)move(3);
    else {stop();save(step(focus,stage+1,saved.badge));}
  }
  function read(){
    if(playing || speaking){play(false);stop();return;}
    speakImmediately(message,{speed:.85,onFinish:ok=>silent(!ok)});
  }
  return <section className={s.classroom}>
    <div className={s.teacherSpot}>
      <div className={s.window} aria-hidden="true"><i/><i/></div>
      <Teacher talking={speaking||playing} happy={done||together}/>
      <div className={s.plaque}>Pip’s classroom</div>
    </div>
    <div className={s.frame}>
      <div className={s.board}>
        {!free?<ol className={s.steps} aria-label="Workshop progress">
          {labels.map((label,i)=>{
            const current=Math.max(0,stage-2);
            return <li key={label} aria-current={i===current?"step":undefined} data-done={i<current}>
              {i<current?<Check size={15}/>:<b>{i+1}</b>}{label}
            </li>;
          })}
        </ol>:<p className={s.sandbox}>Free play · No scores or saved changes</p>}
        <div className={s.prompt}>
          <h2 ref={heading} tabIndex={-1} aria-live="polite">{caption}</h2>
          {sound && <button aria-label={playing?"Pause narration":speaking?"Stop reading":"Read aloud"} onClick={read}>{speaking?<VolumeX/>:<Volume2/>}</button>}
        </div>
        {noVoice && <small role="status">Device voice unavailable. Follow the words on the board.</small>}
        <Whiteboard key={stage} previous={previous} task={task} pieces={pieces} editable={!watching && !done && !together} change={change}/>
        <div className={s.coach} role="status">
          {result && <strong>{result} </strong>}{clue || (watching?"Example "+(stage+1)+" of 3":done?saved.badge==="solo"?"Final build · On your own":"Final build · With help":free?"Choose Guided to return to your saved lesson.":together?"Ready to try one on your own?":"Build it your way, then check.")}
        </div>
        <div className={s.controlsBar}>
          {free?<button onClick={()=>set(task.start)}><RotateCcw/>Reset model</button>:watching?<>
            <button onClick={()=>{stop();play(!playing);}}>{playing?<><Pause/>Pause</>:<><Play/>Play demo</>}</button>
            {stage>0 && <button aria-label="Restart demo" onClick={()=>move(0)}><RotateCcw/></button>}
            <button className={s.sun} ref={demo} onClick={forward}>{stage===2?"Build together":"Next step"}<ArrowRight/></button>
          </>:done?<>
            <button onClick={()=>move(0)}><RotateCcw/>Replay</button>
            <button className={s.sun} onClick={next}>{more?"Next skill":"Explore freely"}<ArrowRight/></button>
          </>:together?<button className={s.sun} onClick={()=>move(4)}>My turn<ArrowRight/></button>:<>
            <button aria-label="Reset model" onClick={()=>change(task.start)}><RotateCcw/></button>
            {stage===4 && !saved.help && <button onClick={()=>save({...saved,help:true})}><Lightbulb/>Clue</button>}
            <button className={s.sun} onClick={check}><Check/>Check my work</button>
          </>}
        </div>
      </div>
    </div>
  </section>;
}
export function WorkshopReport({level,entries}:{level:string;entries:Journal}){
  if(!isLevel(level))return null;
  const rows=skills[level].filter(f=>entries[boardKey(f.id)]).map(f=>({f,...readBoard(f,entries)}));
  if(!rows.length)return null;
  return <section className={s.report}>
    <h3>Pip’s math workshop</h3>
    <p>{rows.filter(r=>r.badge!=="none").length} of 4 builds finished. This practice is separate from graded lessons.</p>
    {rows.map(r=><p key={r.f.id}><b>{r.f.title}</b> · {r.badge==="solo"?"Final model built independently":r.badge==="guided"?"Final model built with support":"Started"}
      {r.stage!==5 && " · "+labels[Math.max(0,r.stage-2)]}</p>)}
  </section>;
}
