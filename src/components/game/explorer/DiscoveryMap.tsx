"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Apple, ArrowRight, BookOpen, Boxes, Check, ChevronRight, Compass, Flag,
  House, Microscope, Search, Shell, Sparkles, Star, Telescope, Volume2, Waves,
} from "lucide-react";
import { builderSkill, pathProgress, skills, trails, type Trail, type Journal } from "@/lib/explorer";
import { characterRewards } from "@/lib/explorer-character";
import { discoveries, type Discovery } from "@/lib/discovery-games";
import { useGameStore } from "@/store/useGameStore";
import { SpeakButton } from "../SpeakButton";
import s from "./DiscoveryMap.module.css";

const library = {
  build: [Sparkles, "Math", ""],
  count: [Apple, "Math", "Count apples one by one"],
  sum: [Boxes, "Math", "Add two baskets of apples"],
  groups: [Apple, "Math", "Multiply equal groups"],
  trade: [Boxes, "Math", "Trade tens to subtract"],
  round: [Flag, "Math", "Round to the nearest ten"],
  sounds: [Volume2, "Reading", "Blend sounds into words"],
  read: [Search, "Reading", "Find clues in a story"],
  field: [Microscope, "Science", "Predict how a car will move"],
} as const;
const subjects=["All","Math","Reading","Science"];
const labels=["Warm up","Skill practice","Discover"];

type Props={
  entries:Journal; day:string; level:string; finished:Trail|null;
  go:(trail:Trail)=>void; play:(game:Discovery)=>void;
  books:()=>void; room:()=>void; post:()=>void;
};

export function DiscoveryMap({entries,day,level,finished,go,play,books,room,post}:Props) {
  const [subject,setSubject]=useState("All");
  const open=useGameStore(state=>state.setView);
  const sound=useGameStore(state=>state.soundOn);
  const {stops,next,completed}=pathProgress(level,entries,day);
  const crown=characterRewards(entries,0).crown;
  const early=level==="preschool" || level==="kindergarten" || level==="grade1";
  const topic=(id:Trail)=>id==="build"?skills[builderSkill(level)][0]:id==="round" && level==="grade4"?skills.hundreds[0]:library[id][2];
  const title=next?trails[next.trail][0]:"Path complete!";
  const note=next?topic(next.trail):crown.available?"You finished all three stops. Try on your Trail crown in your room!":"You finished all three stops. Visit your explorer room!";
  const launch=next?next.started?"Keep going":completed?"Next adventure":"Let’s start":"Visit my room";
  const items:Array<{id:string;icon:typeof Star;category:string;title:string;note:string;action:()=>void}>=(Object.keys(library) as Trail[])
    .filter(id=>!early || !["groups","trade","round"].includes(id))
    .map(id=>({id,icon:library[id][0],category:library[id][1],title:trails[id][0],
      note:topic(id),action:()=>go(id)}));
  items.push(
    {id:"grove",icon:Sparkles,category:"Math",title:"Firefly Grove",note:"Light the lanterns in equal groups",action:()=>open({name:"worlds",world:"grove"})},
    {id:"sky",icon:Compass,category:"Math",title:"Sky Harbor",note:"Jump along a number line",action:()=>open({name:"worlds",world:"sky"})},
    {id:"workshop",icon:Shell,category:"Math",title:discoveries.workshop.title,note:"Pack a shell order",action:()=>play("workshop")},
    {id:"shell-post",icon:Compass,category:"Math",title:"Pip’s Trading Post",note:"Trade shells and read a delivery note",action:post},
    {id:"books",icon:BookOpen,category:"Reading",title:"My bookshelf",note:"Read a book with Pip",action:books},
    {id:"reef",icon:Waves,category:"Science",title:discoveries.reef.title,note:"Look for evidence underwater",action:()=>play("reef")},
  );

  return <div className={s.content}>
    <header className={s.map}>
      <div className={s.scene}>
        <Image src="/landing-hero-world-v2.webp" alt="" fill priority sizes="(max-width: 1080px) 100vw, 1080px"/>
        <ol className={s.route} aria-label="Today’s three stops">
          {stops.map(({trail,done,started},i)=>{
            const current=trail===next?.trail;
            return <li key={trail} data-current={current} data-done={done}>
              <button onClick={()=>go(trail)} aria-current={current?"step":undefined}
                aria-label={labels[i]+", "+trails[trail][0]+(done?", finished, play again":started?", resume":"")}>
                <b>{done?<Check strokeWidth={4}/>:i+1}</b>
                <span>{trails[trail][0]}</span>
              </button>
            </li>;
          })}
        </ol>
      </div>
      <div className={s.plan}>
        <h1>My discovery path</h1>
        <div className={s.progress} aria-label={completed+" of 3 stops complete"}>
          {stops.map(stop=><Star key={stop.trail} size={24} data-earned={stop.done} aria-hidden="true"/>)}
          {completed} of 3 today
        </div>
        <div className={s.next}>
          <small>{next?labels[stops.indexOf(next)]:"All stars collected"}</small>
          <h2>{title}</h2><p>{note}</p>
          <button className={s.launch} onClick={()=>next?go(next.trail):room()}>{launch} <ArrowRight size={20}/></button>
          {sound && <SpeakButton text={title+". "+note} label="Listen" className={s.listen}/>}
        </div>
      </div>
    </header>
    {finished && <div className={s.earned} role="status">
      <span>{trails[finished][1]} {trails[finished][0]} sticker collected! {!crown.available && <small>{crown.goal} for a crown.</small>}</span>
      <button onClick={room}>Put it in my room <ChevronRight size={18}/></button>
    </div>}
    <div className={s.head}>
      <h2><Telescope/> Explore activities</h2>
      <button onClick={room}><House size={18}/> My room</button>
    </div>
    <div className={s.filters} role="group" aria-label="Filter activities">
      {subjects.map(name=><button key={name} aria-pressed={subject===name} onClick={()=>setSubject(name)}>{name}</button>)}
    </div>
    <div className={s.library}>
      {items.filter(item=>subject==="All" || item.category===subject).map(({id,icon:Icon,category,title,note,action})=>
        <button key={id} data-subject={category} onClick={action}>
          <span className={s.icon}><Icon size={26}/>{entries["stamp/"+id] && <Check aria-label="Sticker earned" size={18}/>}</span>
          <span><strong>{title}</strong>{note}</span><ChevronRight size={18}/>
        </button>)}
    </div>
  </div>;
}
