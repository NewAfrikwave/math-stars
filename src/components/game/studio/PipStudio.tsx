"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, CirclePlay, Lightbulb, Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import type { Level, Lesson } from "@/lib/types";
import type { Journal } from "@/lib/explorer";
import { domainsForLevel } from "@/lib/rewards";
import { featured, slidesFor, studioKey, studioState } from "@/lib/pip-studio";
import { chooseNextMission } from "@/lib/next-mission";
import { useTTS } from "@/hooks/use-tts";
import { record, useJournal } from "../explorer/journal";
import { HomeBrand } from "../../HomeBrand";
import { Chalkboard } from "./Chalkboard";
import s from "./Studio.module.css";

type Source={initial?:string;from?:"home"|"classroom"|"lesson"};
export function PipStudio(props:Source){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<Studio key={profile+level} profile={profile} level={level} {...props}/>:null;
}
function Studio({initial,from,profile,level}:Source & {profile:string;level:Level}){
  const go=useGameStore(st=>st.setView);
  const progress=useGameStore(st=>st.progress);
  const checkpoint=useGameStore(st=>st.activeCheckpoint);
  const {entries,ready,status,refresh}=useJournal(profile);
  const domains=domainsForLevel(level);
  const [id,select]=useState(initial);
  const lessons=domains.flatMap(domain=>domain.lessons);
  const lesson=lessons.find(l=>l.id===id);
  const next=chooseNextMission(domains,progress,checkpoint?.lessonId).lesson;
  const recent=lessons.filter(l=>studioState(l.id,entries).resume)
    .sort((a,b)=>entries[studioKey(b.id)+"step"].at-entries[studioKey(a.id)+"step"].at)[0];
  const pick=recent??next;
  const back=()=>from==="lesson" && initial?go({name:"lesson",lessonId:initial}):lesson?select(undefined):go({name:from==="classroom"?"classroom":"home"});
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[id,ready]);
  return <div className={s.page}>
    <header className={s.header}>
      <button onClick={back}><ArrowLeft size={19}/>{from==="lesson"?"Lesson":lesson?"Library":from==="classroom"?"Class":"Home"}</button>
      <HomeBrand/>
      {status==="waiting" || status==="device"?<button onClick={()=>void refresh()}>Retry sync</button>:
        <span>{ready && <><Check size={16}/>Saved</>}</span>}
    </header>
    <div className={s.wrap}>
      <h1 tabIndex={-1} ref={heading}>{lesson?.title??"Learn with Pip"}</h1>
      {!ready?<p role="status">Getting your lessons ready…</p>:lesson?
        <Player key={id} profile={profile} lesson={lesson} entries={entries} library={()=>from==="lesson"?back():select(undefined)}/>:
        <>
          <div className={s.hero}>
            <Image src="/home/pip-studio.webp" width={1800} height={693} alt="" priority unoptimized/>
            <div><b>{recent?"Pick up where you stopped":"Up next"}</b><h2>{pick.title}</h2>
              <button className={s.sun} onClick={()=>select(pick.id)}><Play size={17} fill="currentColor"/>{recent?"Continue":"Start with Pip"}</button>
            </div>
          </div>
          <section className={s.special}>
            <h2><Sparkles/> Animated lessons</h2>
            <div>{lessons.filter(l=>featured(l.id)).map(l=>
              <button key={l.id} onClick={()=>select(l.id)}><CirclePlay/><span>{l.title}<small>{studioState(l.id,entries).resume?"Continue":studioState(l.id,entries).finish?"Try again":"Watch and try"}</small></span><ArrowRight/></button>
            )}</div>
          </section>
          <div className={s.all}><h2><BookOpen/> My lesson library</h2>
            <p>Explore any topic. Guided lessons are for practice. Your scored lessons stay on your learning path.</p>
            {domains.map(domain=><details key={domain.id}>
              <summary>{domain.title}</summary>
              {domain.lessons.map(l=>{
                const {resume,finish}=studioState(l.id,entries);
                return <button key={l.id} onClick={()=>select(l.id)}><span>{l.title}</span>
                  <small>{resume?"Continue":finish?"Review":featured(l.id)?"Watch & try":"Read along"}</small><ArrowRight size={18}/></button>;
              })}
            </details>)}
          </div>
        </>}
    </div>
  </div>;
}

function Player({lesson,entries,profile,library}:{lesson:Lesson;entries:Journal;profile:string;library:()=>void}){
  const go=useGameStore(st=>st.setView);
  const progress=useGameStore(st=>st.progress[lesson.id]);
  const checkpoint=useGameStore(st=>st.activeCheckpoint);
  const sound=useGameStore(st=>st.soundOn);
  const [slides]=useState(()=>slidesFor(lesson));
  const {resume,finish}=studioState(lesson.id,entries);
  const prefix=studioKey(lesson.id);
  const [step,setStep]=useState(()=>Math.min(resume,slides.length-1));
  const [playing,play]=useState(false);
  const [single,oneStep]=useState(false);
  const [voice,enable]=useState(sound);
  const [slow,pace]=useState(false);
  const [failed,fail]=useState(false);
  const [guess,pick]=useState("");
  const [asked,setHint]=useState(false);
  const hint=asked || (!!slides[step]?.check && (entries[prefix+"hint"+step]?.at??0)>(finish?.at??0));
  const [run,restart]=useState(0);
  const {speakImmediately,stop}=useTTS();
  const focus=useRef<HTMLHeadingElement>(null);
  const forward=useRef<HTMLButtonElement>(null);
  const slide=slides[step];
  const check=slide?.check;
  const solved=!!check && guess===check.answer;
  const last=step===slides.length-1;
  const words=solved?check.why:hint && check?(guess===check.misread?check.fix:check.clue):slide?.caption;
  const read=[words,...(check && !solved?check.choices:[])].join(". ");
  const canAdvance=!single && !check && !slide?.wait && !last;
  const locked=!progress || progress.status==="locked" || !!(checkpoint && checkpoint.lessonId!==lesson.id);
  const [result,report]=useState("");
  function jump(i:number){
    play(false);
    pick("");
    setHint((entries[prefix+"hint"+i]?.at??0)>(entries[prefix+"finish"]?.at??0));
    setStep(i);
    restart(n=>n+1);
    if(i<slides.length)void record(profile,[[prefix+"step",String(i)]]);
    else if(!featured(lesson.id))void record(profile,[[prefix+"finish","reviewed"]]);
  }
  function help(value=""){
    if(!hint)void record(profile,[[prefix+"hint"+step,"seen"]]);
    setHint(true);
    pick(value);
    play(voice && sound);
    restart(n=>n+1);
  }
  function choose(value:string){
    if(!check || solved)return;
    if(value!==check.answer){help(value);return;}
    pick(value);
    play(voice && sound);
    restart(n=>n+1);
    if(last){
      report(hint?"With Pip’s help":"On your own");
      void record(profile,[[prefix+"finish",hint?"helped":"solo"]]);
    }
  }
  useEffect(()=>{
    if(solved)forward.current?.focus();
    if(!slide){window.scrollTo(0,0);focus.current?.focus({preventScroll:true});}
  },[solved,slide]);
  useEffect(()=>{
    if(!playing || !slide)return;
    let active=true,settled=false;
    let timer:number;
    const silentDelay=Math.max(3500,read.split(/\s+/).length*(slow?620:430));
    const done=(spoken:boolean)=>{
      if(!active || settled)return;
      settled=true;
      window.clearTimeout(timer);
      if(!spoken && voice && sound)fail(true);
      timer=window.setTimeout(()=>{
        if(!active)return;
        if(!canAdvance){play(false);return;}
        const i=step+1;
        setStep(i);
        void record(profile,[[prefix+"step",String(i)]]);
      },spoken?500:silentDelay);
    };
    if(voice && sound){
      timer=window.setTimeout(()=>done(false),Math.max(12000,silentDelay*2));
      try { speakImmediately(read,{speed:slow ? .72 : .92,onFinish:done}); }
      catch { done(false); }
    }else done(false);
    const pause=()=>{if(document.hidden)play(false);};
    document.addEventListener("visibilitychange",pause);
    return ()=>{
      active=false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange",pause);
      stop();
    };
  },[playing,slide,voice,sound,slow,read,canAdvance,profile,prefix,step,speakImmediately,stop,run]);

  if(!slide)return <section className={s.summary}>
    <Sparkles size={50} color="#db8417"/>
    <h2 tabIndex={-1} ref={focus}>{result?"You solved it!":"Lesson reviewed"}</h2>
    <p>{result?"Final challenge · "+result:"Try explaining one step to someone at home."}</p>
    <p>Your guided lesson is saved separately from scored practice.</p>
    {locked && <button className={s.primary} onClick={()=>go({name:"paths",subject:"math"})}>Go to my math path <ArrowRight size={18}/></button>}
    {!locked && <button className={s.primary} onClick={()=>go({name:"practice",lessonId:lesson.id,difficulty:checkpoint?.difficulty})}>
      {checkpoint?"Continue practice":"Start practice"}<ArrowRight size={19}/></button>}
    <button onClick={()=>jump(0)}><RotateCcw/>Watch again</button>
    <button onClick={library}>Back</button>
  </section>;

  return <section className={s.player}>
    <div className={s.top}>
      <span>{slide.label} · {step+1} of {slides.length}</span>
      <div className={s.dots} aria-hidden="true">{slides.map((_,i)=><i key={i} data-filled={i<=step}/>)}</div>
      <div className={s.switches}>
        <button aria-label="Slow narration" aria-pressed={slow} onClick={()=>pace(!slow)}>{slow?"Slow":"Normal"}</button>
        <button disabled={!sound} aria-label="Lesson voice" aria-pressed={voice && sound} onClick={()=>{enable(!voice);fail(false);}}>
          {voice && sound?<Volume2 size={19}/>:<VolumeX size={19}/>} {voice && sound?"Voice on":"Voice off"}
        </button>
      </div>
    </div>
    <Chalkboard key={step+"-"+run} slide={slide} solved={solved} showStep={hint}/>
    <div className={s.controls}>
      <button onClick={()=>jump(Math.max(0,step-1))} disabled={!step} aria-label="Previous step"><ChevronLeft/></button>
      <button className={s.primary} onClick={()=>{oneStep(false);if(!playing){restart(n=>n+1);fail(false);}play(!playing);}}>
        {playing?<><Pause size={18}/>Pause</>:<><Play size={18} fill="currentColor"/>{check || slide.wait || last?(sound && voice?"Read step":"Play step"):step?"Play from here":"Play lesson"}</>}
      </button>
      <button aria-label="Replay step" onClick={()=>{oneStep(true);restart(n=>n+1);play(true);}}><RotateCcw size={19}/></button>
      {(!check || solved) && <button ref={forward} className={s.next} onClick={()=>jump(step+1)}>{last?"Finish":slide.wait?"Show answer":"Next"} <ArrowRight size={18}/></button>}
    </div>
    {(!sound || failed) && <p className={s.notice} role="status">{!sound?"Sound is muted on learner home. Follow the captions.":"Voice unavailable. Follow the captions or replay this step."}</p>}
    <div className={s.caption} aria-live="polite">
      <b>{solved?"You got it!":hint?"Pip’s clue":slide.label}</b>
      <p>{words}</p>
      {hint && !solved && <small>{slide.caption}</small>}
    </div>
    {check && !solved && <div className={s.practice}>
      <div>{check.choices.map(value=><button key={value} data-wrong={guess===value} onClick={()=>choose(value)}>{value}</button>)}</div>
      <button onClick={()=>help()}><Lightbulb size={18}/> Show me a step</button>
    </div>}
    {step>0 && <button className={s.restart} onClick={()=>jump(0)}>Start over</button>}
  </section>;
}
