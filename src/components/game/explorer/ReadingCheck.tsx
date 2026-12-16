"use client";

import { useState } from "react";
import { BookOpen, Check, Compass } from "lucide-react";
import { readingBands, readingCheck, recommendReading, readingKey, readingBand } from "@/lib/reading-placement";
import type { Journal } from "@/lib/explorer";
import { record } from "./journal";
import s from "./Explorer.module.css";
import styles from "./ReadingCheck.module.css";

export function ReadingCheck({profile,close}:{profile:string;close:()=>void}) {
  const [answers,setAnswers]=useState<number[]>([]);
  const question=readingCheck[answers.length];
  const suggestion=recommendReading(answers);
  return <section className={styles.check}>
    <span className={styles.tag}><Compass/> Reading check</span>
    {question ? <div key={answers.length}>
      <progress max={readingCheck.length} value={answers.length} aria-label="Reading questions answered"/>
      <p>Question {answers.length+1} of {readingCheck.length} · Read on your own or choose “Not sure”.</p>
      <div aria-live="polite">
        {"picture" in question && <span className={styles.picture} role="img" aria-label={question.picture==="🐈"?"A cat":"The sun"}>{question.picture}</span>}
        {"line" in question && <p className={styles.line}>{question.line}</p>}
        <h2 tabIndex={-1} ref={node=>{node?.focus({preventScroll:true});}}>{question.prompt}</h2>
      </div>
      <div className={styles.answers}>
        {question.words.map((word,i)=><button className={s.choice} key={word} onClick={()=>setAnswers([...answers,i])}>{word}</button>)}
      </div>
      <button className={s.back} onClick={()=>setAnswers([...answers,-1])}>Not sure</button>
      {answers.length>0 && <button className={s.back} onClick={()=>setAnswers(answers.slice(0,-1))}>Go back</button>}
    </div> : <div role="status">
      <h1>Try {readingBands[suggestion].toLowerCase()}</h1>
      <p>{suggestion==="stories"?"Read a story and find the words that prove your answer.":suggestion==="teams"?"Explore pairs of letters that make one sound, like sh in ship.":"Start with the sounds in short words like cat and sit."}</p>
      <p>This changes your reading suggestions. Your math grade and finished books stay the same.</p>
      <button className={s.main} onClick={()=>{void record(profile,[[readingKey,suggestion]]);close();}}>Use this starting point</button>
    </div>}
    <button className={styles.cancel} onClick={close}>Return to bookshelf without saving</button>
  </section>;
}

export function ReadingSettings({profile,entries}:{profile:string;entries:Journal}) {
  const band=readingBand(entries);
  return <section className={styles.settings}>
    <h3><BookOpen size={20}/> Reading starting point</h3>
    <p>Choose where to begin on the bookshelf and in reading games. The six-question check on the bookshelf can also suggest a starting point.</p>
    <div role="group" aria-label="Reading starting point">
      {Object.entries(readingBands).map(([id,name])=>
        <button key={id} aria-pressed={id===band} onClick={()=>void record(profile,[[readingKey,id]])}>
          {id===band && <Check size={16}/>}{name}
        </button>)}
    </div>
  </section>;
}
