"use client";

import { worlds } from "@/lib/practice-worlds";
import { AnswerCheer } from "@/components/game/AnswerCheer";
import { useEffect,useRef,useState,type CSSProperties,type ReactNode } from "react";
import { useGameStore } from "@/store/useGameStore";
import { trails,type Trail,type Journal } from "@/lib/explorer";
import { activityLevel } from "@/lib/reading-placement";
import { lessons } from "@/lib/school-practice";
import { ToyWorld } from "../workshop/ToyWorld";
import { activityFor,stickers } from "../workshop/Adventure";
import { SpeakButton } from "../SpeakButton";
import { DiscoveryMap } from "./DiscoveryMap";
import { BuilderBoard } from "./BuilderBoard";
import { record,useJournal,usePracticeDay } from "./journal";
import { DiscoveryGame } from "./DiscoveryGame";
import {discoveries,type Discovery} from "@/lib/discovery-games";
import { TradingPost } from "./TradingPost";
import { CharacterStudio } from "./CharacterStudio";
import { Bookshelf } from "./Bookshelf";
import { bookSets, setFinished } from "@/lib/decodable-books";
import { stages,type Stage } from "./activities";
import s from "./Explorer.module.css";

export function Explorer({start,room=false,books=false,bookId,classroom}:{classroom?:boolean;bookId?:string;start?:Trail;room?:boolean;books?:boolean}) {
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level)??"grade3";
  return profile?<Hub key={profile} profile={profile} level={level} classroom={classroom} bookId={bookId} start={start} room={room} books={books}/>:null;
}
function Hub({profile,level,start,room,books,bookId,classroom}:{classroom?:boolean;bookId?:string;profile:string;level:string;start?:Trail;room:boolean;books:boolean}) {
  const home=useGameStore(st=>st.setView);
  const {entries,ready,status,refresh}=useJournal(profile);
  const [trail,setTrail]=useState<Trail|undefined>(start);
  const [mission,setMission]=useState<Discovery|null>(null);
  const [inPost,setPost]=useState(false);
  const [inRoom,setRoom]=useState(room);
  const [inBooks,setBooks]=useState(books);
  const [initialBook,setInitialBook]=useState(bookId);
  const day=usePracticeDay();
  const [finished,setFinished]=useState<Trail|null>(null);
  const go=(t:Trail)=>{setTrail(t);setFinished(null);};
  const back=()=>{if(inBooks && bookId){home(classroom?{name:"classroom"}:{name:"paths",subject:"reading"});return;}if(mission || trail || inRoom || inBooks || inPost){setMission(null);setPost(false);setBooks(false);setTrail(undefined);setRoom(false);setFinished(null);}else home({name:"home"});};
  const onMap=!(mission||trail||inRoom||inBooks||inPost);
  const top=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    window.scrollTo(0,0);
    top.current?.focus({preventScroll:true});
  },[mission,trail,inRoom,inBooks,inPost,ready]);
  return <div ref={top} tabIndex={-1} className={onMap?s.mapPage:s.page}>
    <button className={s.back} onClick={back}>{inBooks && classroom?"Back to classroom":inBooks && bookId?"Back to reading path":!onMap?"Back to my path":"Back to home"}</button>
    {!ready?<section className={s.card} role="status">Opening your explorer notebook…</section>:
      mission?<DiscoveryGame key={[profile,day,level,mission].join("/")} game={mission} profile={profile} day={day} level={level} entries={entries} onRoom={()=>{setMission(null);setRoom(true);}}/>:
      inPost?<TradingPost key={profile+day+level} profile={profile} day={day} level={level} entries={entries} onRoom={()=>{setPost(false);setRoom(true);}}/>:
      inBooks?<Bookshelf initialBook={initialBook} profile={profile} entries={entries} openActivity={t=>{setInitialBook(undefined);setBooks(false);go(t);}}/>:
      inRoom?<Room profile={profile} entries={entries} onFind={()=>setRoom(false)} onTrade={()=>setPost(true)}/>:
      trail?<TrailGame key={day+activityLevel(level,trail,entries)+trail} day={day} level={activityLevel(level,trail,entries)} trail={trail} profile={profile} entries={entries} finish={()=>{
        void record(profile,[["finish/"+day+"/"+trail,"done"],["stamp/"+trail,"earned"]]);
        setFinished(trail);setTrail(undefined);
      }}/>:
      <DiscoveryMap day={day} entries={entries} finished={finished} level={level} go={go}
        room={()=>setRoom(true)} books={()=>setBooks(true)} post={()=>setPost(true)} play={setMission}/>}

    {status==="waiting" && <p className={s.note} role="status">Family sync is pending. <button onClick={()=>void refresh()}>Try sync again</button></p>}
    {status==="device" && <p role="status">Device storage is unavailable. Keep this page open until your work syncs.</p>}
  </div>;
}
function TrailGame({profile,trail,day,level,entries,finish}:{profile:string;trail:Trail;day:string;level:string;entries:Journal;finish:()=>void}) {
  const dayNumber=Math.floor(Date.parse(day+"T12:00:00Z")/86400000);
  const seed=trail==="trade" && !entries["stamp/trade"]?0:dayNumber+Math.floor(dayNumber/3);
  const [steps]=useState(()=>stages(trail,level,seed));
  const [index,setIndex]=useState(()=>{
    if(entries["finish/"+day+"/"+trail]) return 0;
    const missing=steps.findIndex((_,i)=>!entries["step/"+day+"/"+trail+"/"+i]);
    return missing<0?0:missing;
  });
  const [fresh,setFresh]=useState(false);
  const [neededHelp,setNeededHelp]=useState(false);
  const variant=stages(trail,level,seed+(trail==="build"?5:1))[index];
  const stage=fresh?variant:steps[index];
  const followUp=!fresh && neededHelp && !stage.guided && !stage.evidence && stage.skill!=="sequence"
    && (variant.answer!==stage.answer || variant.prompt!==stage.prompt);
  const aid="aid/"+day+"/"+trail+"/"+index;
  return <><header className={s.banner}><span className={s.tag}>Step {index+1} of {steps.length}</span><h1>{trails[trail][0]}</h1></header>
    <Challenge key={index+":"+fresh} stage={stage} seed={seed+index} previousHelp={!fresh && entries[aid]?.value==="yes"} assist={()=>void record(profile,[[aid,"yes"],["skill/"+day+"/"+stage.skill+"/hint","seen"]])}
      solved={help=>{setNeededHelp(help);void record(profile,[["skill/"+day+"/"+stage.skill+"/"+(stage.guided?"guided":help?"helped":"solo"),"seen"]]);}}
      practiceAgain={followUp}
      next={()=>{
        if(followUp) {
          setFresh(true);setNeededHelp(false);return;
        }
        setFresh(false);setNeededHelp(false);void record(profile,[[aid,"no"],["step/"+day+"/"+trail+"/"+index,"done"]]);if(index===steps.length-1) finish();else setIndex(index+1);}} last={index===steps.length-1}/></>;
}
function Challenge({stage,seed,previousHelp,practiceAgain,assist,solved,next,last}:{stage:Stage;practiceAgain:boolean;previousHelp:boolean;seed:number;assist:()=>void;solved:(help:boolean)=>void;next:()=>void;last:boolean}) {
  const sound=useGameStore(st=>st.soundOn);
  const models=useGameStore(st=>st.siteSettings?.manipulativesEnabled!==false);
  const [hint,setHint]=useState(!!stage.guided || previousHelp);
  const [ok,setOk]=useState(false);
  const [entry,setEntry]=useState("");
  const [points,setPoints]=useState<number[]>([]);
  const [scaffold,setScaffold]=useState(false);
  const [message,setMessage]=useState<ReactNode>("");
  const audio=useRef<HTMLAudioElement>(null);
  const nextButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(ok) {
      nextButton.current?.focus({preventScroll:true});
      nextButton.current?.scrollIntoView({block:"nearest"});
    }
  },[ok]);
  const question=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    window.scrollTo(0,0);
    question.current?.focus({preventScroll:true});
  },[]);
  const choices=stage.choices??[];
  const offset=(seed+1)%Math.max(1,choices.length);
  const ordered=stage.evidence?choices:[...choices.slice(offset),...choices.slice(0,offset)];
  function help() {if(!hint) assist();setHint(true);}
  function answer(value:string) {
    if(ok) return;
    if(value.trim()===stage.answer){setOk(true);setMessage(stage.success);solved(hint);}
    else {
      help();
      if(!stage.build) setMessage("Let’s try that step again.");
    }
  }
  function point(i:number) {
    if(ok || points.includes(i)) return;
    const chosen=[...points,i];setPoints(chosen);
    if(chosen.length===stage.points) answer(String(chosen.length));
  }
  return <section className={s.card}>
    <h2 ref={question} tabIndex={-1}>{stage.prompt}</h2>
    {sound && <SpeakButton text={stage.prompt} label="Hear the question"/>}
    {stage.sounds && <div className={s.passage}><p aria-label={"Letters "+stage.sounds.split("").join(", ")}><strong>{stage.sounds.split("").join("　")}</strong></p>
      <audio ref={audio} src={"/explorer/"+stage.sounds+".mp3"} preload="none"/>
      <button className={s.choice} onClick={()=>{if(audio.current){audio.current.currentTime=0;void audio.current.play().catch(()=>setMessage("Use the letter tiles to blend the word."));}}}>Hear the sounds</button>
      {ok && sound && <SpeakButton text={stage.sounds} label="Hear the whole word"/>}</div>}
    {stage.passage && !stage.evidence && <div className={s.passage}>{stage.passage.map(text=><p key={text}>{text}</p>)}
      {sound && <span onClickCapture={()=>{if(!ok)help();}}><SpeakButton text={stage.passage.join(" ")} label="Read it with me"/></span>}</div>}
    {stage.scene && (models?<ToyWorld world={stage.scene.world} model={ok&&stage.scene.after?stage.scene.after:stage.scene.model} active={!ok} spinKey={ok?1:0}
      pointMode={stage.point} touched={points} description={ok?stage.success:stage.scene.description}
      onPick={stage.point?point:stage.scene.world==="blocks"&&choices.length?i=>answer(["Hundreds","Tens","Ones"][i]):stage.scene.world==="river"&&choices.length?i=>answer(choices[i]):undefined}/>:<p className={s.passage}>{ok?stage.success:stage.scene.description}</p>)}
    {stage.build?<BuilderBoard model={stage.build} guided={!!stage.guided} solved={ok} onCheck={answer}/>:stage.point?<div className={s.choices}>{Array.from({length:stage.points!},(_,i)=><button className={s.choice} key={i} disabled={ok} aria-pressed={points.includes(i)} onClick={()=>point(i)}>{stage.point==="baskets"?"Basket":"Apple"} {i+1} {points.includes(i)?"✓":""}</button>)}</div>:
      choices.length?<div className={stage.evidence?s.proof:s.choices}>{ordered.map(item=><button className={s.choice} key={item} disabled={ok} onClick={()=>answer(item)}>{item}</button>)}</div>:
      <form className={s.choices} onSubmit={e=>{e.preventDefault();if(entry.trim())answer(entry);}}><input aria-label="My answer" className={s.input} inputMode="numeric" autoComplete="off" value={entry} disabled={ok} onChange={e=>setEntry(e.target.value)}/><button className={s.main} disabled={ok || !entry.trim()}>Check</button></form>}
    {!ok && !hint && <button className={s.back} onClick={help}>Give me a clue</button>}
    {hint&&!ok&&<div className={s.feedback}><p>{stage.clue}</p>{stage.scaffold&&!scaffold&&<><strong>{stage.scaffold.prompt}</strong><div className={s.choices}>
      {stage.scaffold.choices.map(c=><button className={s.choice} key={c} onClick={()=>{const right=c===stage.scaffold!.answer;setScaffold(right);setMessage(right?<AnswerCheer turn={seed}>Use that step to try the original question.</AnswerCheer>:"Count again with Pip’s clue.");}}>{c}</button>)}</div></>}</div>}
    <p role="status">{ok ? <AnswerCheer turn={seed}>{message}</AnswerCheer> : message}</p>{ok && <button ref={nextButton} className={s.main} onClick={next}>{practiceAgain?"Try a fresh example":last?"Collect my sticker":"Next step"}</button>}
  </section>;
}
function stamp(id:string):readonly [string,string] {
  if(id==="grove" || id==="sky")return [worlds[id].sticker,worlds[id].icon];
  if(id==="reef" || id==="workshop") return [discoveries[id].sticker,discoveries[id].icon];
  if(id==="shell-post") return ["Pip’s shell sticker","🐚"];
  const set=bookSets.find(item=>id==="bookset-"+item.id);
  if(set) return [set.name,set.icon];
  if(!id.startsWith("school-"))return trails[id as Trail]??["Explorer sticker","⭐"];
  const lesson=lessons.find(l=>l.id===id.slice(7));
  const activity=activityFor(id.slice(7));
  return [lesson?.title??"School sticker",activity?stickers[activity.world]:"⭐"];
}
function Room({profile,entries,onFind,onTrade}:{profile:string;entries:Journal;onFind:()=>void;onTrade:()=>void}) {
  const [choice,setChoice]=useState("");
  const [turn,setTurn]=useState(0);
  const [note,setNote]=useState("");
  const owned=Object.keys(entries).filter(k=>k.startsWith("stamp/")).map(k=>k.slice(6)).sort();
  for(const set of bookSets) if(setFinished(set,key=>!!entries[key])) owned.push("bookset-"+set.id);
  const places=["Window shelf","Reading nook","Work table","Treasure shelf"];
  return <><header className={s.banner}><span className={s.tag}>My collection</span><h1>Explorer room</h1><p>Create your explorer and give your stickers a home.</p></header>
    <CharacterStudio profile={profile} entries={entries}/>
    <button className={s.main} onClick={onTrade}>Take my explorer to Pip’s Trading Post</button>
    <div className={s.scene}><div className={s.room} style={{"--turn":turn+"deg"} as CSSProperties}>{places.map((label,i)=>{
      const current=entries["slot/"+i]?.value;const item=current&&current!=="empty"?stamp(current):null;
      return <button key={label} className={s.place} aria-label={label+", "+(item?.[0]??"empty")} onClick={()=>{
        if(!choice){setNote("Choose a sticker or choose Clear a spot first.");return;}
        void record(profile,[["slot/"+i,choice]]);setNote(choice==="empty"?label+" cleared.":stamp(choice)[0]+" placed on the "+label.toLowerCase()+".");
      }}><span aria-hidden="true">{item?.[1]??"·"}</span>{label}</button>;
    })}</div></div><div className={s.choices}><button className={s.back} onClick={()=>setTurn(Math.max(-18,turn-9))}>Turn room left</button><button className={s.back} onClick={()=>setTurn(Math.min(18,turn+9))}>Turn room right</button></div>
    <section className={s.card}><h2>My stickers</h2>{owned.length?<div className={s.rack}>{owned.map(id=><button className={s.token} key={id} aria-pressed={choice===id} onClick={()=>{setChoice(id);setNote("Now choose a shelf.");}}>{stamp(id)[1]} {stamp(id)[0]}</button>)}
      <button className={s.token} aria-pressed={choice==="empty"} onClick={()=>setChoice("empty")}>Clear a spot</button></div>:<p>Your first finished adventure earns a sticker for this room.</p>}
      <p role="status">{note}</p><button className={s.main} onClick={onFind}>Explore activities</button></section></>;
}
