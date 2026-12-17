"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, CarFront, Check, RotateCcw, Star, X } from "lucide-react";
import { createArcadeQuestions, type ArcadeGameKey } from "@/lib/arcade";
import type { Level } from "@/lib/types";
import { pondBooks, PondPlayer } from "./game/classroom/PondStories";
import s from "./HomePage.module.css";

export type Preview = {title:string;key:ArcadeGameKey|"reading"|"science";art:string};
type Round = {prompt:string;choices:string[];answerIndex:number;helper?:string;visual?:string;success?:string};

function readingRounds(grade:number):Round[]{
  const book=pondBooks[grade<2?0:grade<4?1:2];
  const shift=1+grade%2;
  return [
    {prompt:book.question,choices:book.choices.slice(shift).concat(book.choices.slice(0,shift)),answerIndex:book.choices.length-shift,helper:"Watch again and look for the clue.",success:book.lines[book.proof]},
    {prompt:"Which sentence gives you the clue?",choices:book.lines,answerIndex:book.proof,helper:"Find the sentence that supports your answer.",success:"You found the evidence in the story!"}
  ];
}

const science:Round[]=[
  {prompt:"Which push sent the car farther?",choices:["Gentle push","Strong push","Both went the same distance"],answerIndex:1,helper:"Compare how many spaces the car moved.",success:"The strong push moved the car five spaces."},
  {prompt:"How much farther did it roll with the strong push?",choices:["3 spaces","5 spaces","7 spaces"],answerIndex:0,helper:"Count on from 2 to 5.",success:"5 − 2 = 3. That’s three more spaces!"}
];
function Experiment(){
  const [distance,set]=useState(0);
  return <div className={s.experiment}>
    <p>Test two pushes on the same track.</p>
    <div className={s.track} aria-hidden="true">
      <CarFront style={{left:(distance*100/6)+"%"}}/>
      {[0,1,2,3,4,5].map(i=><b key={i}>{i}</b>)}
    </div>
    <p role="status">{distance?"The car moved "+distance+" spaces.":"The car is at the start."}</p>
    <div><button aria-label="Test gentle push" onClick={()=>set(2)}>Gentle push</button><button aria-label="Test strong push" onClick={()=>set(5)}>Strong push</button>
      <button aria-label="Reset car" onClick={()=>set(0)}><RotateCcw size={17}/></button></div>
  </div>;
}

function PlaySample({preview,grade,level}:{preview:Preview;grade:number;level:Level}){
  const reading=preview.key==="reading";
  const field=preview.key==="science";
  const book=pondBooks[grade<2?0:grade<4?1:2];
  const [rounds]=useState<Round[]>(()=>preview.key==="reading"?readingRounds(grade):preview.key==="science"?science:createArcadeQuestions(preview.key,level,5).slice(0,3).map(q=>q.pizza?{
    ...q,helper:q.pizza.mode==="share"?"Count out one slice per friend until all the slices are gone.":"Find the fraction you need, then count that many slices."
  }:q));
  const [index,move]=useState(0);
  const [choice,pick]=useState<number>();
  const proceed=useRef<HTMLButtonElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const task=rounds[index];
  const correct=!!task && choice===task.answerIndex;
  useEffect(()=>{
    if(correct)proceed.current?.focus();
    else if(index>0)heading.current?.focus();
  },[correct,index]);
  if(!task)return <div className={s.complete} role="status">
    <Star fill="#ffcf49" size={64} stroke="#e58c0b"/>
    <h3 ref={heading} tabIndex={-1}>Great work!</h3><p>You solved all {rounds.length} challenges. Create a free family account to save future progress.</p>
    <a className={s.primary} href="/signin?mode=register">Create free account <ArrowRight size={19}/></a>
    <button className={s.inline} onClick={()=>{move(0);pick(undefined);}}>Play again <RotateCcw size={17}/></button>
  </div>;
  return <>
    {reading && index===0?<PondPlayer book={book}/>:field?<Experiment/>:
      <Image className={s.banner} src={"/home/"+preview.art+".webp"} width={550} height={348} alt="" unoptimized/>}
    <div className={s.quiz}>
      <small>{reading?book.title:field?"Forces and motion":"Practice round"} · {index+1} of {rounds.length}</small>
      {task.visual && <p className={s.visual}>{task.visual}</p>}
      <h3 ref={heading} tabIndex={-1}>{task.prompt}</h3>
      <div className={s.choices} data-stack={reading || field}>
        {task.choices.map((text,i)=><button key={i} disabled={correct} aria-pressed={choice===i}
          data-correct={choice===i && correct} onClick={()=>{pick(i);}}>{text}{choice===i && correct && <Check size={18}/>}</button>)}
      </div>
      <p role="status">{correct?task.success??"You got it!":choice!==undefined?"Try again. "+(task.helper??"Look carefully at the question."):""}</p>
      {correct && <button ref={proceed} className={s.primary} onClick={()=>{move(index+1);pick(undefined);}}>{index===rounds.length-1?"Finish":"Next question"} <ArrowRight size={18}/></button>}
    </div>
  </>;
}

export function HomePreview({preview,grade,levels,close}:{preview:Preview;grade:number;levels:{id:Level;title:string}[];close:()=>void}){
  const modal=useRef<HTMLDialogElement>(null);
  const [selected,select]=useState(grade);
  useEffect(()=>{
    const dialog=modal.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={modal} className={s.modal} aria-labelledby="sample-title" onClose={event=>{if(!event.currentTarget.open)close();}}
    onClick={event=>{if(event.target===modal.current)modal.current.close();}}>
    <div>
      <header><h2 id="sample-title">{preview.title}</h2><button aria-label="Close activity" onClick={()=>modal.current?.close()}><X/></button></header>
      {preview.key!=="science" && <label>Choose a grade
        <select value={selected} onChange={e=>select(Number(e.target.value))}>
          {levels.map((level,i)=><option value={i} key={level.id}>{level.title}</option>)}
        </select></label>}
      <PlaySample key={selected} grade={selected} level={levels[selected].id} preview={preview}/>
    </div>
  </dialog>;
}
