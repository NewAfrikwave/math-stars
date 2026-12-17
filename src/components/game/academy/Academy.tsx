"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Award, BookOpen, Check, ChevronRight, Crown, Lightbulb, Map, RotateCcw, Sailboat, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useTTS } from "@/hooks/use-tts";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { skills, isLevel } from "@/lib/skill-compass";
import { chapters, completeStep, encodeVoyage, glow, nextClue, nextVoyage, puzzle, puzzleMove, voyageKey, voyageLog, voyageQuestion, type Voyage } from "@/lib/lantern-voyage";
import { record, useJournal, usePracticeDay } from "../explorer/journal";
import { Picture } from "../compass/SkillCompass";
import { HomeBrand } from "../../HomeBrand";
import { Chart, Pin, Scene } from "./StoryArt";
import { IslandPuzzle } from "./IslandPuzzle";
import s from "./Academy.module.css";

type Learner={profile:string;level:Level};
const art="/home/lantern-voyage.webp";
export function AcademyLink({profile,level}:Learner){
  const {entries,ready}=useJournal(profile);
  const {count,played}=voyageLog(level,entries);
  const go=useGameStore(st=>st.setView);
  return <button className={s.link} onClick={()=>go({name:"academy"})}>
    <Image alt="" src={art} width={216} height={130} unoptimized/>
    <span><b>Adventure Academy</b>{!ready||!played.length?"Set sail on The Lantern Voyage":count===4?"Keeper of the Light · 4 pins":"Chapter "+(count+1)+" · "+chapters[count].name}</span>
    <ChevronRight/>
  </button>;
}
export function AcademyReport({level,entries}:{level:string;entries:Journal}){
  if(!isLevel(level))return null;
  const {count,played}=voyageLog(level,entries);
  if(!played.length)return null;
  return <section className={s.report}>
    <h3>Adventure Academy</h3>
    <p>The Lantern Voyage · {count} of 4 chapter pins earned{count===4?" · Keeper of the Light":""}</p>
    <details><summary>See the voyage log</summary>
      <p>Each chapter has two math questions and one island puzzle. A clue or a retry counts as support. Replays keep the first results.</p>
      {played.map((v,i)=><div key={i}>
        <b>{chapters[i].name} · {skills[level][v.skill].title}</b>
        <p>{v.marks.length} of 3 finished · {[...v.marks].filter(c=>c==="s").length} independently · {[...v.marks].filter(c=>c==="h").length} with support</p>
        <p>{chapters[i].puzzle} · {v.marks.length===3?"Solved":"Ahead"}</p>
        {v.marks.includes("h") && <p>Try together · {skills[level][v.skill].tip}</p>}
      </div>)}
    </details>
  </section>;
}
export function Academy(){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<VoyagePage key={profile+level} profile={profile} level={level}/>:null;
}
type Screen="map"|"album"|"story"|"play"|"win";
function VoyagePage({level,profile}:Learner){
  const {entries,ready,status,refresh}=useJournal(profile);
  const go=useGameStore(st=>st.setView);
  const progress=useGameStore(st=>st.progress);
  const day=usePracticeDay();
  const {count,played}=voyageLog(level,entries);
  const completed=Object.values(progress).filter(row=>row.status==="completed").map(row=>row.lessonId);
  const upNext=nextVoyage(level,entries,day,completed);
  const [screen,show]=useState<Screen>("map");
  const [index,select]=useState(0);
  const [replay,practice]=useState<Voyage|null>(null);
  const current=replay??played[index]??upNext;
  const chapter=chapters[index];
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    window.scrollTo({top:0,behavior:"instant"});
    title.current?.focus({preventScroll:true});
  },[screen,index,ready]);
  function open(i:number){
    if(i>count || i>=4)return;
    select(i);
    const prior=played[i];
    practice(i<count?{...prior,marks:"",help:false,trail:""}:null);
    show(i===count && prior?"play":"story");
  }
  function save(v:Voyage){
    if(replay)practice(v);
    else if(index===count)void record(profile,[[voyageKey(level,index),encodeVoyage(v)]]);
    if(v.marks.length===3)show("win");
  }
  const back=()=>screen==="map" || screen==="album"?go({name:"home"}):show("map");
  const album=screen==="album";
  const main=screen==="map";
  const win=screen==="win";
  return <div className={s.page}>
    <header className={s.nav}>
      <button onClick={back}><ArrowLeft size={19}/>{main||album?"Home":"Map"}</button>
      <HomeBrand/>
      <button onClick={()=>show(album?"map":"album")}>{album?<><Map size={20}/>Map</>:<><Award size={21}/>Pins · {count}/4</>}</button>
    </header>
    <div className={s.wrap}>
      {(status==="waiting" || status==="device") && ready && <button className={s.sync} onClick={()=>void refresh()}>Sync pending · Retry</button>}
      <div className={s.title}>
        <span>{main||album?"Adventure Academy":(replay?"Replay · ":"")+"Chapter "+(index+1)+" of 4"}</span>
        <h1 ref={title} tabIndex={-1}>{main?"The Lantern Voyage":album?"My pin collection":chapter.name}</h1>
      </div>
      {!ready?<p role="status">Unfolding the map…</p>:main?<>
        <Chart count={count} open={open}/>
        <div className={s.next}>
          <div className={s.emblem}>{count===4?<Crown/>:<Sailboat/>}</div>
          <div><small>{count===4?"All four islands lit":("Chapter "+(count+1)+" · "+chapters[count].name)}</small>
            <h2>{count===4?"Keeper of the Light":!played.length?"Help Pip light the way home":skills[level][upNext!.skill].title+" · "+(upNext!.marks.length)+" of 3 done"}</h2>
          </div>
          <button className={s.gold} onClick={()=>count===4?show("album"):open(count)}>{count===4?"View my pins":played[count]?"Continue voyage":count?"Set sail":"Start voyage"}<ArrowRight/></button>
        </div>
        <div className={s.progress} aria-label="Chapter pins">
          {chapters.map((c,i)=><button key={c.name} disabled={i>count} onClick={()=>open(i)}>
            <Pin index={i} earned={i<count}/><span>{c.name}<small>{i<count?"Replay":i===count?"Up next":"Locked"}</small></span>
          </button>)}
        </div>
      </>:album?<div className={s.album}>
        <div className={s.ribbon}><Sparkles/>{count===4?"Keeper of the Light":count+" of 4 pins earned"}<Sparkles/></div>
        <div className={s.shelf}>
          {chapters.map((c,i)=><section key={c.name}>
            <Pin index={i} earned={i<count}/>
            <h2>{c.pin}</h2><p>{c.name}</p>
            <button disabled={i>count} onClick={()=>open(i)}>{i<count?<><RotateCcw size={18}/>Replay</>:i===count?"Visit island":"Locked"}</button>
          </section>)}
        </div>
        <p>{count===4?"All four islands are lit!":"Finish all four chapters to become Keeper of the Light."} Replays keep your pins and first results.</p>
      </div>:current && (screen==="story" || win)?
        <Story key={index+screen} lesson={puzzle(level,index).why} index={index} ending={win} replay={!!replay}
          enter={()=>{save(current);show("play");}} next={()=>win && index===3?show("album"):show("map")}
          sail={()=>open(index+1)}/>:
        current && current.marks.length<3?<Mission key={index} index={index} level={level} v={current} repeat={!!replay} save={save}/>:
        <button className={s.gold} onClick={()=>show("map")}>Return to map</button>}
    </div>
  </div>;
}

function Voice({words}:{words:string}){
  const sound=useGameStore(st=>st.soundOn);
  const {speakImmediately,stop,speaking}=useTTS();
  const [failed,set]=useState(false);
  useEffect(()=>()=>stop(),[stop,words]);
  if(!sound)return null;
  return <><button className={s.voice} aria-label={speaking?"Stop reading":"Read aloud"}
    onClick={()=>speaking?stop():speakImmediately(words,{speed:.86,onFinish:ok=>set(!ok)})}>
    {speaking?<VolumeX/>:<Volume2/>}</button>{failed && <small role="status">Voice unavailable</small>}</>;
}

function Guide({index}:{index:number}){
  const owl=chapters[index].guide==="Luma";
  return <div className={s.portrait} data-owl={owl}><Image width={100} height={100} unoptimized
    src={owl?"/learner-owl.webp":"/pip-explorer.webp"} alt=""/></div>;
}
function Story({index,ending,replay,enter,next,sail,lesson}:{
  index:number;ending:boolean;replay:boolean;lesson:string;enter:()=>void;next:()=>void;sail:()=>void
}){
  const c=chapters[index];
  const words=ending?c.ending:c.story;
  return <section className={s.story}>
    <Scene index={index} ending={ending}/>
    <div className={s.dialogue}>
      {ending?<Pin index={index}/>:<Guide index={index}/>}
      <div><h2>{ending?c.pin+(replay?" · Replay complete":" earned!"):c.guide}</h2>
        <p>{words}</p>{ending && <small className={s.recap}>{lesson}</small>}</div><Voice words={ending?words+" "+lesson:words}/>
    </div>
    <div className={s.actions}>
      {ending && index<3 && <button onClick={next}><Map/>View map</button>}
      <button className={s.gold} onClick={!ending?enter:index===3?next:sail}>
        {ending?index===3?"See my pins":"Next chapter":replay?"Play again":"Let’s go"}<ArrowRight/>
      </button>
    </div>
  </section>;
}

function Mission({level,index,v,save,repeat}:{level:Level;index:number;v:Voyage;save:(v:Voyage)=>void;repeat:boolean}){
  const [solved,review]=useState<{why:string;answer:string;position:number}|null>(null);
  const [retry,miss]=useState("");
  const [reveal,explain]=useState(false);
  const focus=useRef<HTMLHeadingElement>(null);
  const phase=v.marks.length;
  const position=solved?.position??phase;
  const c=chapters[index],p=puzzle(level,index);
  const q=phase<2?voyageQuestion(level,index,v,repeat):null;
  const intro=[c.brief,c.second,c.last][position];
  const prompt=solved?"You got it!":q?.prompt??p.prompt;
  const hint=solved?"":v.help?(q?.hint??nextClue(p,v.trail)):"";
  const words=[intro,prompt,solved?.why??(q?.model.type==="text"?q.model.text:""),!solved && q?"Choose "+q.choices.join(", or "):"",hint,reveal?q?.why:""].join(" ");
  useEffect(()=>{
    focus.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[solved]);
  function answer(choice:string){
    if(!q || solved)return;
    if(choice===q.answer){
      review({why:q.why,answer:q.answer,position:phase});
      miss("");explain(false);save(completeStep(v));
    }else{
      miss("Try again.");save({...v,help:true});
    }
  }
  function move(i:number){
    const updated=puzzleMove(p,v,i);
    miss(updated.trail===v.trail?"Try again.":p.kind==="gems" && glow(p.gems,updated.trail)>p.goal?"Too much light. Tap a crystal to remove it.":"");
    save(updated);
  }
  return <section className={s.mission}>
    <div className={s.track}><span><BookOpen size={17}/>{position===2?c.puzzle:skills[level][v.skill].title}</span>
      <span>{position+1} of 3</span></div>
    <div className={s.meter}>{[0,1,2].map(i=><i key={i} data-done={i<phase} aria-current={position===i?"step":undefined}/>)}</div>
    <div className={s.speech}>
      <Guide index={index}/><div><b>{c.guide}</b> · {intro}<h2 ref={focus} tabIndex={-1}>{prompt}</h2></div>
      <Voice words={words}/>
    </div>
    {solved?<div className={s.correct} role="status">
      <span><Check/>{solved.answer}</span><p>{solved.why}</p>
      <button className={s.gold} onClick={()=>review(null)}>{phase===2?"Island puzzle":"Next challenge"}<ArrowRight/></button>
    </div>:<>
      {q?<><Picture model={q.model}/>
        <div className={s.answers}>{q.choices.map(choice=><button key={choice} onClick={()=>answer(choice)}>{choice}</button>)}</div>
      </>:<IslandPuzzle p={p} trail={v.trail} tap={move} undo={()=>{miss("");save({...v,trail:v.trail.slice(0,-1)});}}/>}
      <div className={s.assist}>
        {(hint || retry) && <p role="status"><b>{retry}</b> {reveal?q?.why:hint}</p>}
        {!hint?<button onClick={()=>save({...v,help:true})}><Lightbulb/>Get a clue</button>:
          q && !reveal?<button onClick={()=>explain(true)}>Show me how</button>:null}
      </div>
    </>}
  </section>;
}
