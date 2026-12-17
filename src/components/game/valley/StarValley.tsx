"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Crown, ChevronRight, House, Map, Star } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { CrownPuzzle } from "./CrownPuzzle";
import { crownKey } from "@/lib/valley-crown";
import { places, earned, hintKey, stops, valleyProgress, visitUpdates, type Stop } from "@/lib/star-valley";
import { useJournal, usePracticeDay, record } from "../explorer/journal";
import { SpeakButton } from "../SpeakButton";
import { HomeBrand } from "../../HomeBrand";
import { Mission } from "./Mission";
import { Clubhouse } from "./Clubhouse";
import s from "./Valley.module.css";

type Area=Stop|"club";
const names={math:"Math Kingdom",reading:"Reading Library",science:"Science Lab",arcade:"Adventure Arcade",club:"My clubhouse"};
const pins:Record<Area,[number,number,string]>={
  math:[16,40,"#1960be"],reading:[50,39,"#7733b7"],science:[84,40,"#05785a"],
  arcade:[24,84,"#bb4317"],club:[76,84,"#8c4320"]
};
const areas:Area[]=[...stops,"club"];

export function StarValley(){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  const day=usePracticeDay();
  return profile && level?<Valley key={profile+day+level} profile={profile} day={day} level={level}/>:null;
}

function Valley({profile,day,level}:{profile:string;day:string;level:import("@/lib/types").Level}){
  const {entries,ready,status,refresh}=useJournal(profile);
  const go=useGameStore(st=>st.setView);
  const sound=useGameStore(st=>st.soundOn);
  const {route,next,count}=valleyProgress(entries,day,level);
  const [area,open]=useState<Area|"bonus">();
  const visit=route.find(stop=>stop.id===area);
  const bonus=route[0].done;
  const title=area==="bonus"?"Crown puzzle":area?names[area]:"Star Valley";
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[area,ready]);
  const tip=next?(next.step?"Pick up at ":"Try ")+names[next.id]+(earned(entries,next.id)?" for a daily star.":" to earn the "+places[next.id].gift.toLowerCase()+"."):"Four stars! Visit your clubhouse to see the night sky.";
  const launch=next?.id??"club";
  return <div className={s.page}>
    <header className={s.head}>
      <button onClick={()=>area?open(undefined):go({name:"home"})}><ArrowLeft size={20}/>{area?"Map":"Home"}</button>
      <HomeBrand/>
      <div className={s.score} aria-label={count+" of 4 stars today"}><Star fill="#ffca32" color="#c87b00" size={22}/>{count} / 4</div>
    </header>
    <div className={s.wrap}>
      <div className={s.title}>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {status==="waiting" || status==="device"?<button onClick={()=>void refresh()}>Sync pending · Retry</button>:ready && <span><Check size={16}/> Saved</span>}
      </div>
      {!ready?<p role="status">Opening your map…</p>:area==="club"?<Clubhouse profile={profile} entries={entries} back={()=>open(undefined)}/>:
        area==="bonus" && bonus?<CrownPuzzle day={day} profile={profile} level={level} entries={entries} back={()=>open(undefined)}/>:
        visit?<Mission key={visit.prefix} visit={visit} day={day} entries={entries} level={level} sound={sound}
          onHint={i=>{
            if(i===visit.step && !entries[hintKey(visit,i)])void record(profile,[[hintKey(visit,i),"seen"]]);
          }}
          bonus={()=>open("bonus")}
          save={(i,helped)=>{
            const updates=visitUpdates(entries,visit,i,helped,count);
            if(updates.length)void record(profile,updates);
          }} back={()=>open(undefined)} next={launch} open={open}/>:
        <div className={s.layout}>
          <div className={s.map} role="group" aria-label="Explore Star Valley">
            <Image src="/home/star-valley.webp" width={1536} height={1024} alt="" priority unoptimized/>
            {areas.map(id=>{
              const [x,y,color]=pins[id];
              const done=route.find(r=>r.id===id)?.done;
              return <button key={id} className={s.pin} onClick={()=>open(id)}
                style={{left:x+"%",top:y+"%","--tone":color} as CSSProperties}
                aria-label={names[id]+(done?", complete":"")} data-current={launch===id}>
                <span>{done?<Star size={18} fill="#ffdf50" color="#ffdf50"/>:id==="club"?<House size={18}/>:null}
                  <b>{names[id]}</b><small>{id==="club"?"Clubhouse":places[id].short}</small>
                </span>
              </button>;
            })}
            <Image className={s.pip} src="/pip-explorer.webp" width={180} height={270} alt="Pip" sizes="160px"/>
          </div>
          <section className={s.route}>
            <h2><Map/> Today’s adventure</h2>
            <p>Collect four stars to light up your clubhouse. Pick any stop.</p>
            <div className={s.stops}>{route.map(({id,step,rounds,done},i)=>
              <button key={id} data-done={done} data-next={launch===id} onClick={()=>open(id)}>
                <b>{done?<Star fill="#ffca32" color="#b36608" size={21}/>:i+1}</b>
                <span>{names[id]}<small>{done?"Complete · Play again":step?"Resume · "+step+" of "+rounds:earned(entries,id)?"Collect today’s star":"Win the "+places[id].gift.toLowerCase()}</small></span>
                <ChevronRight size={18}/>
              </button>)}</div>
            {bonus && <button className={s.bonus} onClick={()=>open("bonus")}><Crown size={20} fill="#ffc142"/>
              {entries[crownKey(day,level)]?"See my crowns":"Crown puzzle unlocked"} <ChevronRight size={17}/></button>}
            <div className={s.note}><p><strong>Pip’s tip</strong> {tip}</p>
              {sound && <SpeakButton text={tip}/>}</div>
            <button className={s.primary} onClick={()=>open(launch)}>{next?next.step?"Continue":"Let’s go":"See my clubhouse"}<ArrowRight size={20}/></button>
          </section>
        </div>}
    </div>
  </div>;
}
