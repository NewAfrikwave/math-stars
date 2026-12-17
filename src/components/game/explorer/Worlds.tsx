"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Lightbulb, Pause, Play, RotateCcw, Sparkles, Star } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { dayKey, type Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { advanceWorld, encodeWorld, paceNames, worldKey, worldProgress, worlds, worldTask, type World, type WorldProgress, type WorldTask } from "@/lib/practice-worlds";
import { SpeakButton } from "../SpeakButton";
import { record, useJournal } from "./journal";
import { WorldScene } from "./WorldScene";
import s from "./Worlds.module.css";

const ids:World[]=["grove","sky"];
const starting={solved:0,pace:1,streak:0,help:false,recent:""};

export function WorldPreview() {
  return <WorldScene task={worldTask("sky","grade1",starting)} position={2} reveal/>;
}

export function PracticeWorlds({initial}:{initial?:World}) {
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level)??"grade3";
  return profile?<Hub key={profile+level} profile={profile} level={level} initial={initial}/>:null;
}
function Hub({profile,level,initial}:{profile:string;level:Level;initial?:World}) {
  const [active,setActive]=useState(initial);
  const {entries,ready,status,refresh}=useJournal(profile);
  const go=useGameStore(st=>st.setView);
  const room=()=>go({name:"explorer",room:true});
  const earned=ids.filter(id=>entries["stamp/"+id]).length;
  useEffect(()=>{window.scrollTo(0,0);},[active]);
  return <div className={s.page}>
    <button className={s.back} onClick={()=>active?setActive(undefined):go({name:"home"})}><ArrowLeft size={18}/>{active?"Both worlds":"Back to home"}</button>
    {!ready?<p role="status">Opening the worlds…</p>:active?
      <PlayWorld key={active} profile={profile} world={active} level={level} entries={entries} room={room} switchTo={setActive}/>:
      <>
        <h1>Pip’s math worlds</h1>
        <p>Watch Pip show you how. Solve three puzzles in a world to earn its sticker.</p>
        <div className={s.cards}>
          {ids.map(id=>{
            const saved=worldProgress(entries,level,id);
            const task=worldTask(id,level,saved,true);
            return <button key={id} onClick={()=>setActive(id)} className={s.tile} data-world={id}>
              <WorldScene task={task} position={Math.min(task.steps,2)}/>
              <span><strong>{worlds[id].title}</strong><small>{task.skill} · {saved.solved%3>0?"Continue puzzle "+(saved.solved%3+1):"New puzzles"}</small></span>
              <ChevronRight/>
              {entries["stamp/"+id] && <b><Check size={16}/> Sticker earned</b>}
            </button>;
          })}
        </div>
        <div className={s.reward}>
          <Sparkles/><span><b>{earned===2?"Aurora scarf unlocked!":"Collect both stickers to unlock the Aurora scarf"}</b>
          <small>{earned} of 2 worlds finished</small></span>
          <button onClick={room}>My room <ArrowRight size={17}/></button>
        </div>
      </>}
    {ready && status!=="saved" && <p role="status">{status==="device"?"Keep this page open until your work syncs.":"Family sync pending."} <button onClick={()=>void refresh()}>Try again</button></p>}
  </div>;
}

function countAlong(task:WorldTask,position:number,reveal:boolean) {
  if(task.world==="sky"){
    if(!position)return "At "+task.values[0]+" · Each jump "+task.jump;
    return "Jump "+position+" of "+task.steps+" · "+(reveal?"Now at "+task.values[position]:"Each jump "+task.jump);
  }
  if(!position)return task.group===1?"Light each lantern once.":"Light one lantern at a time.";
  if(task.division && reveal)return task.group+" in each · "+task.values[position]+" shared so far";
  return position+" of "+task.steps+" lit"+(reveal?" · "+task.values[position]+" lights":"");
}

type Props={profile:string;level:Level;world:World;entries:Journal;room:()=>void;switchTo:(id:World)=>void};
function PlayWorld({profile,level,world,entries,room,switchTo}:Props) {
  const sound=useGameStore(st=>st.soundOn);
  const [progress,save]=useState(()=>worldProgress(entries,level,world));
  const [demo,setDemo]=useState(!progress.solved && !progress.help);
  const [running,run]=useState(()=>demo && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [position,move]=useState(0);
  const [wrong,miss]=useState<string[]>([]);
  const [result,finish]=useState<WorldProgress|null>(null);
  const task=worldTask(world,level,progress,demo);
  const {steps}=task;
  const key=worldKey(level,world);
  const setDone=result && result.solved%3===0;
  const other=world==="grove"?"sky":"grove";
  const end=position===steps;
  const text=countAlong(task,position,demo || progress.help || !!result);
  const description=world==="grove" && task.group===1?Array(steps).fill("Lantern.").join(" "):"";
  const spoken=task.prompt+" "+description+" "+(result || demo && end?task.explanation:text);
  const [owned,setOwned]=useState(()=>!!entries["stamp/"+world]);
  const round=progress.solved%3;
  useEffect(()=>{
    if(!demo || !running || end)return;
    const timer=window.setTimeout(()=>move(n=>Math.min(n+1,steps)),1450);
    return ()=>window.clearTimeout(timer);
  },[running,demo,position,end,steps]);
  function startExample(){
    move(0);setDemo(true);run(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function practice(){
    if(result)save(result);
    if(setDone)setOwned(true);
    setDemo(false);finish(null);run(false);move(0);miss([]);
  }
  function help(){
    if(progress.help || result || demo)return;
    const next={...progress,help:true};
    save(next);void record(profile,[[key,encodeWorld(next)]]);
  }
  function answer(value:string){
    if(demo || result || wrong.includes(value))return;
    if(value!==task.answer){
      help();miss([...wrong,value]);move(0);return;
    }
    const next=advanceWorld(progress);
    const writes:[string,string][]=[[key,encodeWorld(next)],["skill/"+dayKey()+"/"+(world==="sky"?"balloon":task.division?"sharing":task.group===1?"counting":"lanterns")+"/"+(progress.help?"helped":"solo"),"seen"]];
    if(next.solved%3===0)writes.push(["stamp/"+world,"earned"]);
    void record(profile,writes);
    move(steps);finish(next);
  }
  return <section className={s.game} data-world={world}>
    <div className={s.top}>
      <h1>{worlds[world].title}</h1>
      <div className={s.stars} aria-label={(round+Number(!!result))+" of 3 puzzles finished"}>
        {[0,1,2].map(i=><Star key={i} size={22} fill={i<round+Number(!!result)?"#ffcd45":"none"}/>)}
      </div>
    </div>
    <div className={s.board}>
      <div className={s.visual}>
        <WorldScene key={String(demo)+progress.solved} task={task} position={position} reveal={demo || progress.help || !!result}/>
        <div className={s.counter} role="status">{text}</div>
      </div>
      <div className={s.panel}>
        <div className={s.eyebrow}>
          <b>{demo?"Pip’s example":result?"You got it!":"Puzzle "+(round+1)+" of 3"} · {task.skill}</b>
          {sound && <SpeakButton text={spoken} label="Listen to Pip"/>}
        </div>
        <h2>{task.prompt}</h2>
        {description && <span className="sr-only">{description}</span>}
        {result?<div role="status">
          <p className={s.success}>{task.explanation}</p>
          {setDone?<div>
            <h3>{worlds[world].icon} {owned?"Three more puzzles solved!":worlds[world].sticker+" sticker earned!"}</h3>
            <p>{result.recent.split("S").length-1} of 3 solved without clues or retries.</p>
            <p>{entries["stamp/"+other]?"Your Aurora scarf is ready in Accessories.":"Finish "+worlds[other].title+" to unlock the Aurora scarf."}</p>
            <div className={s.actions}>
              <button className={s.primary} onClick={room}>Visit my room <ArrowRight size={18}/></button>
              <button onClick={()=>switchTo(other)}>{worlds[other].title}</button>
              <button onClick={practice}>Play again</button>
            </div>
          </div>:<>
            {progress.pace!==result.pace && <p>{result.pace>progress.pace?"Two on your own! Try a bigger challenge.":"Let’s practice with smaller steps."}</p>}
            <button className={s.primary} onClick={practice}>Next puzzle <ArrowRight size={18}/></button>
          </>}
        </div>:demo?<div>
          <p aria-live="polite">{end?task.explanation:task.hint}</p>
          <div className={s.actions}>
            {end?<button onClick={startExample}><RotateCcw size={17}/> Replay</button>:
              <><button onClick={()=>run(!running)}>{running?<><Pause size={17}/> Pause</>:<><Play size={17}/> Play</>}</button>
              <button onClick={()=>{run(false);move(position+1);}}>Step</button></>}
            <button className={s.primary} onClick={practice}>My turn <ArrowRight size={18}/></button>
          </div>
        </div>:<>
          <div className={s.actions}>
            <button className={s.primary} onClick={()=>move(end?0:position+1)}>{end?<><RotateCcw size={18}/> Start over</>:worlds[world].action}</button>
            {!progress.help && <button onClick={help}><Lightbulb size={18}/> Clue</button>}
          </div>
          {progress.help && <p role="status" className={s.hint}>{wrong.length>0?"Try again. ":""}{task.hint}</p>}
          <div className={s.answers} role="group" aria-label="Choose your answer">
            {task.choices.map(choice=><button key={choice} disabled={wrong.includes(choice)} onClick={()=>answer(choice)}>{choice}</button>)}
          </div>
          <button className={s.example} onClick={startExample}><Play size={16}/> Watch Pip’s example</button>
        </>}
      </div>
    </div>
  </section>;
}

export function WorldReport({entries,level}:{entries:Journal;level:string}) {
  const rows=ids.map(world=>({world,progress:worldProgress(entries,level as Level,world)})).filter(row=>row.progress.solved>0);
  if(!rows.length)return null;
  return <section className={s.report}><h3>Pip’s math worlds</h3>
    {rows.map(({world,progress})=><div key={world}>
      <b>{worlds[world].title} · {progress.solved} solved</b>
      <p>{progress.recent.split("S").length-1} of {progress.recent.length} in the latest set without a clue or retry. Next difficulty · {paceNames[progress.pace]}</p>
    </div>)}
    <small>Two independent answers raise the challenge. A clue or retry lowers it by one step within the current grade.</small>
  </section>;
}
