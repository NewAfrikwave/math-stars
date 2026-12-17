import { useState } from "react";
import { Crown } from "lucide-react";
import type { Level } from "@/lib/types";
import type { Journal } from "@/lib/explorer";
import { crownKey, crownWeek, crownPuzzle } from "@/lib/valley-crown";
import { record } from "../explorer/journal";
import { SpeakButton } from "../SpeakButton";
import { useGameStore } from "@/store/useGameStore";
import s from "./Valley.module.css";

export function CrownPuzzle({day,level,profile,entries,back}:{day:string;level:Level;profile:string;entries:Journal;back:()=>void}){
  const task=crownPuzzle(day,level);
  const [wrong,retry]=useState(false);
  const key=crownKey(day,level);
  const sound=useGameStore(st=>st.soundOn);
  const won=!!entries[key];
  const week=crownWeek(entries,day);
  return <section className={s.task}>
    <div className={s.step}><strong>Bonus level</strong><span>{week.filter(d=>d.won).length} crowns this week</span></div>
    <div className={s.week}>{week.map(({date,won},i)=><span key={date} aria-current={day===date?"date":undefined}>
      <Crown aria-label={won?"Earned":"Empty"} color={won?"#bb6900":"#8998b8"} fill={won?"#ffd053":"none"}/>
      {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}
    </span>)}</div>
    <p className={s.gems}>{task.picture}</p>
    <h2>{task.prompt}</h2>
    {won?<div className={s.finishNote} role="status"><p>{task.why}</p><p>You earned today’s crown!</p>
      <button className={s.primary} onClick={back}>Back to map</button></div>:
      <div className={s.answers}>{task.choices.map(value=><button key={value} onClick={()=>{
        if(value===task.answer)void record(profile,[[key,wrong?"helped":"solo"]]);
        else retry(true);
      }}>{value}</button>)}</div>}
    {wrong && !won && <p role="status" className={s.feedback}>{task.hint}</p>}
    {sound && <div className={s.actions}><SpeakButton label="Read aloud" text={task.prompt}/></div>}
  </section>;
}
