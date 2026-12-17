"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, BookmarkCheck, Check, ChevronRight, CloudSun, FlaskConical, Leaf, Lightbulb, Magnet, NotebookPen, Play, Rocket, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { useTTS } from "@/hooks/use-tts";
import type { Level } from "@/lib/types";
import type { Journal } from "@/lib/explorer";
import { advance, comparePrediction, discovery, empty, encode, labKey, question, readLab, stations, type Lab, type Action } from "@/lib/science-academy";
import { HomeBrand } from "../../HomeBrand";
import { record, useJournal } from "../explorer/journal";
import { Scene } from "./Scene";
import s from "./Science.module.css";

type Origin={from?:"classroom"};
type Learner={profile:string;level:Level};
const icons=[Leaf,Rocket,CloudSun,Magnet];
const trials=[0,1] as const;
function Medal({i,earned}:{i:number;earned:boolean}){
  const Icon=icons[i];
  return <span aria-hidden="true" className={s.medal} data-earned={earned}><Icon/></span>;
}
function Landscape({i}:{i:number}){
  return <div aria-hidden="true" className={s.landscape} style={{backgroundPosition:(i%2?"100%":"0%")+" "+(i>1?"100%":"0%")}}/>;
}

export function ScienceAcademy({from}:Origin){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<Academy key={profile+level} profile={profile} level={level} from={from}/>:null;
}

function Academy({profile,level,from}:Origin & Learner){
  const {entries,ready,status,refresh}=useJournal(profile);
  const go=useGameStore(st=>st.setView);
  const sound=useGameStore(st=>st.soundOn);
  const mute=useGameStore(st=>st.setSoundOn);
  const [active,visit]=useState<Lab|null>(null);
  const [notebook,show]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const {sites,next,count,badges,trail}=discovery(entries,level);
  const home=()=>{visit(null);show(false);};
  function back(){
    if(active)visit(null);
    else if(notebook)show(false);
    else go({name:from??"home"});
  }
  useEffect(()=>{
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[active,notebook,ready]);
  return <div className={s.page}>
    <header className={s.nav}>
      <button onClick={back}><ArrowLeft/>{active && notebook?"Notes":active||notebook?"Labs":from?"Classroom":"Home"}</button>
      <HomeBrand/>
      <div><span><Award/>{badges} / 4 badges</span>
        <button aria-label={sound?"Mute sound":"Enable sound"} onClick={()=>mute(!sound)}>{sound?<Volume2/>:<VolumeX/>}</button></div>
    </header>
    {ready && (status==="waiting"||status==="device") && <button className={s.sync} onClick={()=>void refresh()}>Sync pending · Retry</button>}
    <div className={s.wrap}>
      {!ready?<p role="status">Gathering your field notes…</p>:active?
        <Experiment key={active.id} profile={profile} level={level} entries={entries} lab={active}
          open={visit} home={home} notes={()=>{show(true);visit(null);}}/>:
        <>
          <div className={s.title}>
            <h1 ref={heading} tabIndex={-1}>{notebook?"My science notebook":"Science Discovery Academy"}</h1>
            <button onClick={()=>show(!notebook)}>{notebook?<><FlaskConical/>All labs</>:<><NotebookPen/>My notebook</>}</button>
          </div>
          {!notebook?<section className={s.next}>
            <div>
              <small>{next?next.at?"Pick up where you left off":"Next investigation":"All four badges earned!"} · {count} of 8 complete</small>
              <h2>{next?.lab.title??"You’re a science star!"}</h2>
              <p>{next?.lab.predict??"Look back at your discoveries or run another test."}</p>
            </div>
            <button className={s.gold} onClick={()=>next?visit(next.lab):show(true)}>{next?next.at?"Continue lab":"Start lab":"See discoveries"}<ArrowRight/></button>
          </section>:<section className={s.collection}>
            {sites.map((site,i)=><div key={site.title} data-site={i}>
              <Medal i={i} earned={site.earned}/><b>{site.badge}</b>
              <small>{site.earned?"Earned":site.tasks.filter(t=>t.state.done).length+" of 2 labs"}</small>
            </div>)}
          </section>}
          {notebook?<div className={s.journal}>
            {!trail.some(t=>t.at) && <p>Choose a lab and make a prediction. Your first note will appear here.</p>}
            {trail.filter(t=>t.at).map(({lab,state})=><article key={lab.id} data-site={lab.station}>
              <small>{stations[lab.station].title}</small><h2>{lab.title}</h2>
              <p>{lab.predict}</p><p><b>My prediction</b> · {lab.trials[state.prediction??0]}</p>
              {trials.map(i=>!!(state.tested&(1<<i)) && <p key={i}><b>{lab.trials[i]}</b> · {lab.results[i]}</p>)}
              {state.done && <p className={s.note}><b>{state.prediction===lab.outcome?"My prediction matched!":"I was surprised!"}</b> {lab.finding}</p>}
              <button onClick={()=>visit(lab)}>{state.done?"Replay":"Continue"} {lab.title}<ChevronRight/></button>
            </article>)}
          </div>:<div className={s.sites}>
            {sites.map((site,i)=><section key={site.title} data-site={i}>
              <Landscape i={i}/>
              <h2><Medal i={i} earned={site.earned}/>{site.title}</h2>
              {site.tasks.map(({lab,state,at})=><button key={lab.id} onClick={()=>visit(lab)} aria-label={(state.done?"Replay ":at?"Continue ":"Open ")+lab.title}>
                {state.done?<Check/>:at?<BookmarkCheck/>:<Play/>}{lab.title}<ChevronRight/>
              </button>)}
            </section>)}
          </div>}
          <div className={s.links}>
            <button onClick={()=>go({name:"explorer",start:"field"})}><FlaskConical/>Field notebook · Push a car</button>
            <button onClick={()=>go({name:"reading-academy"})}>Reading Academy<ArrowRight/></button>
          </div>
        </>}
    </div>
  </div>;
}

type Props=Learner & {entries:Journal;lab:Lab;open:(lab:Lab)=>void;home:()=>void;notes:()=>void};
function Experiment({entries,profile,level,lab,open,home,notes}:Props){
  const saved=readLab(entries,level,lab);
  const [replay,practice]=useState(saved.done);
  const [local,change]=useState(empty);
  const state=replay?local:saved;
  const [current,select]=useState<0|1|null>(null);
  const [run,rerun]=useState(0);
  const [wrong,miss]=useState("");
  const [noVoice,warn]=useState(false);
  const sound=useGameStore(st=>st.soundOn);
  const {speakImmediately,stop,speaking}=useTTS();
  const heading=useRef<HTMLHeadingElement>(null);
  const {sites,next}=discovery(entries,level);
  const site=sites[lab.station];
  const check=question(lab,level);
  const {prediction,tested,done,help}=state;
  const trial=current??(tested&2?1:tested?0:null);
  const stage=done?3:prediction===null?0:tested===3?2:1;
  const prompt=[lab.predict,tested?"Now try the other test.":"Try both tests. What changes?",check.prompt,lab.finding][stage];
  const note=trials.filter(i=>tested&(1<<i)).map(i=>lab.trials[i]+". "+lab.results[i]).join(" ");
  const comparison=done && prediction!==null?comparePrediction(lab,prediction):"";
  const voice=[stage===2?note:comparison,prompt,...(stage<2?lab.trials:stage===2?check.choices:[]),stage===1?note:"",stage===2 && help?lab.clue:""].filter(Boolean).join(". ");
  useEffect(()=>()=>stop(),[stop,sound,voice]);
  useEffect(()=>{
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[stage,lab]);
  function act(action:Action){
    const updated=advance(state,action);
    if(updated===state)return;
    if(replay)change(updated);
    else void record(profile,[[labKey(level,lab),encode(updated)]]);
  }
  function test(i:0|1){
    select(i);rerun(run+1);act(i);
  }
  function reset(){
    practice(true);change(empty);select(null);miss("");
  }
  return <section className={s.experiment} data-site={lab.station}>
    <div className={s.title}>
      <div><small>{site.title}{replay?" · Replay":""}</small><h1 ref={heading} tabIndex={-1}>{lab.title}</h1></div>
      {sound && <button onClick={()=>{
        warn(false);
        if(speaking)stop();
        else {
          try {speakImmediately(voice,{speed:.88,onFinish:ok=>warn(!ok)});}
          catch {stop();warn(true);}
        }
      }}><Volume2/>{speaking?"Stop":"Read aloud"}</button>}
    </div>
    {noVoice && sound && <p role="status">This device couldn’t read aloud. You can still use the pictures and words.</p>}
    <ol className={s.steps}>{["Predict","Test","Explain","Discover"].map((word,i)=>
      <li key={word} aria-current={i===stage?"step":undefined} data-complete={i<stage}>{i<stage?<Check/>:i+1} {word}</li>)}</ol>
    <div className={s.bench}>
      <div>
        <div className={s.screen}>
          {trial===null?<Landscape i={lab.station}/>:<Scene key={run} lab={lab} trial={trial}/>}
        </div>
        {prediction!==null && !done && <div className={s.controls}>
          {trials.map(i=><button key={i} aria-pressed={trial===i} onClick={()=>test(i)} aria-label={"Test "+lab.trials[i]}>
            {tested&(1<<i)?<RotateCcw/>:<Play/>}{lab.trials[i]}
          </button>)}
        </div>}
        {prediction!==null && <p className={s.prediction}>My prediction · <b>{lab.trials[prediction]}</b></p>}
        {done && <p className={s.compare}>{comparison}</p>}
      </div>
      <div className={s.task}>
        {done?<div className={s.finish}>
          <Medal i={lab.station} earned/>
          <small>{site.earned?site.badge+" badge":"Lab complete"}</small>
          <h2>{replay?"Experiment complete!":"Discovery recorded!"}</h2><p>{lab.finding}</p>
          <div className={s.note}><b>Try together</b><p>{lab.together}</p></div>
          {next && <button className={s.primary} onClick={()=>open(next.lab)}>Next · {next.lab.title}<ArrowRight/></button>}
          <div className={s.links}><button onClick={notes}>My notebook</button><button onClick={reset}><RotateCcw/>Replay</button></div>
        </div>:<>
          <div aria-live="polite">{tested!==0 && <div className={s.results}>
            {trials.map(i=>!!(tested&(1<<i)) && <p key={i}><b>{lab.trials[i]}</b> · {lab.results[i]}</p>)}
          </div>}</div>
          <h2 aria-live="polite">{prompt}</h2>
          {stage===0 && <>
            <p>Make a guess. Then test your idea!</p>
            {trials.map(i=><button key={i} className={s.option} onClick={()=>act(i)}>{lab.trials[i]}<ChevronRight/></button>)}
          </>}
          {stage===1 && <p>Tap a test button under the picture.</p>}
          {stage===2 && <>
            {check.choices.map(choice=><button key={choice} className={s.option} data-missed={choice===wrong} onClick={()=>{
              if(choice===check.answer)act("finish");
              else{miss(choice);act("help");}
            }}>{choice}<ChevronRight/></button>)}
            {help?<p className={s.note} role="status">{wrong && "Try again. "}{lab.clue}</p>:
              <button className={s.hint} onClick={()=>act("help")}><Lightbulb/>Get a clue</button>}
          </>}
        </>}
      </div>
    </div>
    {done && <div className={s.links}><button onClick={home}>All labs</button></div>}
  </section>;
}

export function ScienceReport({entries,level}:{entries:Journal;level:string}){
  const {trail,next,count,badges}=discovery(entries,level as Level);
  const started=trail.filter(t=>t.at);
  if(!started.length)return null;
  return <section className={s.report}>
    <h3>Science Discovery Academy</h3>
    <p>{count} of 8 investigations complete · {badges} of 4 badges</p>
    {next && <p>Next investigation · <b>{next.lab.title}</b></p>}
    <details><summary>See science notes</summary>
      <p>Predictions are for exploring. Only the first explanation is recorded. Clues and retries count as support.</p>
      {started.map(({lab,state})=><div key={lab.id}>
        <b>{lab.title}</b> · {state.done?state.help?"Explained with support":"Explained independently":state.tested===3?"Compared both tests":"Exploring"}
        <p>{lab.together}</p>
      </div>)}
    </details>
  </section>;
}
