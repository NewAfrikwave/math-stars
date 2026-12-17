"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, Pause, Play, RotateCcw, Sparkles, Type, Volume2 } from "lucide-react";
import { useTTS } from "@/hooks/use-tts";
import { useGameStore } from "@/store/useGameStore";
import { answerMark, blank, bookmark, challenge, checks, soundLessons, wordChallenge, done, encodeMark, storyKey, wordKey, wordRound, type Bookmark, type Challenge, type Story, type Word } from "@/lib/reading-academy";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { record } from "../explorer/journal";
import s from "./Reading.module.css";

export function Illustration({book,page=0}:{book:Story;page?:number}){
  return <div role="img" aria-label={book.art[page]} className={s.art}
    style={{backgroundImage:"url(/reading/"+book.id+".webp)",backgroundPosition:(page%2?"99%":"1%")+" "+(page>1?"99%":"1%")}}/>;
}

function Listen({text,label}:{text:string;label:string}){
  const sound=useGameStore(st=>st.soundOn);
  const {speakImmediately,stop,speaking}=useTTS();
  const [unavailable,fail]=useState(false);
  useEffect(()=>()=>stop(),[stop,text]);
  return sound?<><button className={s.soft} onClick={()=>speaking?stop():speakImmediately(text,{speed:.87,onFinish:ok=>fail(!ok)})}>
    <Volume2/>{speaking?"Stop":label}</button>{unavailable && <small role="status">No device voice available</small>}</>:null;
}

function Pages({book,page,turn}:{book:Story;page:number;turn:(page:number)=>void}){
  const [large,enlarge]=useState(false);
  const [slow,pace]=useState(false);
  const [playing,play]=useState(false);
  const [failed,fail]=useState(false);
  const [selected,select]=useState("");
  const [line,highlight]=useState(-1);
  const [offset,point]=useState(-1);
  const {speakImmediately,stop}=useTTS();
  const sound=useGameStore(st=>st.soundOn);
  const active=useRef(0);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const word=book.words.find(w=>w.word===selected);
  const text=book.pages[page];
  useEffect(()=>()=>{active.current++;clearTimeout(timer.current);stop();},[stop,sound]);
  function halt(){
    active.current++;clearTimeout(timer.current);stop();
    play(false);highlight(-1);point(-1);
  }
  function speak(value:string,done:()=>void,follow=false){
    const run=++active.current;
    fail(false);
    function finish(ok:boolean){
      if(active.current!==run)return;
      clearTimeout(timer.current);
      if(!ok){halt();fail(true);return;}
      done();
    }
    timer.current=setTimeout(()=>finish(false),25000);
    try {
      speakImmediately(value,{speed:slow ? .7 : .91,onBoundary:i=>{if(follow && active.current===run)point(i);},onFinish:finish});
    }catch{finish(false);}
  }
  function read(p:number,i:number){
    highlight(i);point(-1);
    speak(book.pages[p][i],()=>{
      if(i+1<book.pages[p].length)read(p,i+1);
      else if(p<3){
        turn(p+1);highlight(-1);point(-1);
        timer.current=setTimeout(()=>read(p+1,0),600);
      }else halt();
    },true);
  }
  function change(n:number){halt();select("");turn(n);}
  function tap(token:string){
    halt();select(token);
    if(sound)speak(token,()=>{});
  }
  return <>
    <div className={s.toolbar}>
      {sound && <button className={s.primary} onClick={()=>{
        if(playing){halt();return;}
        halt();select("");play(true);read(page,0);
      }}>{playing?<><Pause/>Stop reading</>:<><Play/>Read to me</>}</button>}
      {sound && <button className={s.soft} aria-pressed={slow} onClick={()=>{halt();pace(!slow);}}>Slow voice</button>}
      <button className={s.soft} aria-pressed={large} onClick={()=>enlarge(!large)}><Type/>Large text</button>
    </div>
    {failed && <p role="status" className={s.notice}>This device couldn’t play the voice. You can still read and tap the underlined words.</p>}
    {!sound && <p className={s.notice}>Sound is off. Turn it on at the top to hear the story.</p>}
    <article className={s.spread}>
      <Illustration book={book} page={page}/>
      <div className={s.paper} data-large={large}>
        <div className={s.folio}>Page {page+1} of 4</div>
        {text.map((sentence,i)=><p key={i} data-current={i===line}>
          {Array.from(sentence.matchAll(/\S+/g)).map(m=>{
            const token=m[0].toLowerCase().replace(/[^a-z]/g,"");
            const defined=book.words.some(w=>w.word===token);
            const lit=line===i && offset>=m.index! && offset<m.index!+m[0].length;
            return <Fragment key={m.index}><button disabled={!sound&&!defined} data-defined={defined}
              data-lit={lit || selected===token} onClick={()=>tap(token)}>{m[0]}</button>{" "}</Fragment>;
          })}
        </p>)}
        {word?<div role="status" className={s.gloss}><b>{word.word}</b> means {word.meaning}. {word.example}</div>:
          <small>{playing?"Follow the highlighted line.":sound?"Tap any word to hear it. Underlined words have meanings.":"Tap an underlined word for its meaning."}</small>}
      </div>
    </article>
    <div className={s.turn}>
      <button disabled={!page} className={s.soft} onClick={()=>change(page-1)}><ArrowLeft/>Back</button>
      <span aria-label={"Page "+(page+1)+" of 4"}>{book.pages.map((_,i)=><i key={i} data-on={i<=page}/>)}</span>
      <button className={s.gold} onClick={()=>change(page+1)}>{page===3?"Story games":"Next page"}<ArrowRight/></button>
    </div>
  </>;
}

function SoundLesson({book}:{book:Story}){
  const lesson=soundLessons[book.id];
  return <div className={s.sounds}>
    <div>{[lesson.word,lesson.example].map(value=>{
      const [start,end]=value.split(lesson.part);
      return <span key={value}>{start}<mark>{lesson.part}</mark>{end}</span>;
    })}</div>
    <p>{lesson.tip}</p>
    <Listen text={lesson.word+". "+lesson.example+"."} label="Hear both words"/>
  </div>;
}

function Question({task,hint,help,correct}:{task:Challenge;hint:boolean;help:()=>void;correct:()=>void}){
  const [miss,choose]=useState("");
  return <>
    <h2>{task.prompt}</h2>
    <Listen label="Hear choices" text={[task.prompt.replace("___"," blank "),...task.options].join(". ")}/>
    <div className={s.answers}>
      {task.options.map(option=><button key={option} onClick={()=>{
        if(option===task.answer)correct();
        else {choose(option);help();}
      }}>{option}</button>)}
    </div>
    {hint?<p className={s.notice} role="status">{miss && "Try again. "}{task.clue}</p>:
      <button className={s.soft} onClick={help}><Lightbulb/>Get a clue</button>}
  </>;
}

type ReaderProps={profile:string;entries:Journal;book:Story;next?:Story;open:(book:Story)=>void;close:()=>void};
export function StoryReader({profile,entries,book,next,open,close}:ReaderProps){
  const sound=useGameStore(st=>st.soundOn);
  const [replay,repeat]=useState<Bookmark|null>(()=>done(book.id,entries)?blank:null);
  const mark=replay??bookmark(book.id,entries);
  const [praise,celebrate]=useState("");
  const [look,peek]=useState<number|null>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const step=mark.marks.length;
  const current=look??mark.page;
  const inStory=current<4;
  useEffect(()=>{
    window.scrollTo(0,0);
    heading.current?.focus({preventScroll:true});
  },[inStory,step,praise]);
  function save(value:Bookmark){
    if(replay)repeat(value);
    else void record(profile,[[storyKey(book.id),encodeMark(value)]]);
  }
  const task=step<4?challenge(book,step):null;
  return <div className={s.reader}>
    <h1 ref={heading} tabIndex={-1}>{book.title}</h1>
    {look!==null && <button className={s.soft} onClick={()=>peek(null)}>Return to game</button>}
    {inStory?<Pages key={String(sound)} book={book} page={current} turn={page=>{
      if(look!==null)peek(page===4?null:page);
      else save({...mark,page});
    }}/>:<section className={s.game}>
      {praise?<div className={s.yes} role="status">
        <Check/><h2>That’s right!</h2><p>{praise}</p>
        <button className={s.gold} onClick={()=>celebrate("")}>{step===4?"Finish book":"Next game"}<ArrowRight/></button>
      </div>:task?<>
        <span className={s.label}>{checks[step]} · {step+1} of 4</span>
        {step===0 && <SoundLesson book={book}/>}
        <Question key={step} task={task} hint={mark.hint} help={()=>save({...mark,hint:true})}
          correct={()=>{celebrate(task.why);save(answerMark(mark));}}/>
        <button className={s.look} onClick={()=>peek(0)}><BookOpen/>Look back at the story</button>
      </>:<div className={s.yes}>
        <Sparkles/><h2>Book finished!</h2>
        <p>You practiced all four skills. You solved {[...mark.marks].filter(m=>m==="s").length} on your own.</p>
        <div className={s.toolbar}>
          {next && <button className={s.gold} onClick={()=>open(next)}>Read {next.title}<ArrowRight/></button>}
          <button className={s.soft} onClick={()=>repeat(blank)}><RotateCcw/>Read again</button>
          <button className={s.soft} onClick={close}>Choose a book</button>
        </div>
      </div>}
    </section>}
  </div>;
}

export function WordGame({profile,entries,level,again,close}:{profile:string;entries:Journal;level:Level;again:()=>void;close:()=>void}){
  const [deck]=useState(()=>wordRound(level,entries).map(word=>({word,task:wordChallenge(word,entries)})));
  const [solved,mark]=useState<string[]>([]);
  const [feedback,show]=useState<Word|null>(null);
  const w=deck[solved.length]?.word;
  const hint=w && entries[wordKey(w.id)]?.value==="hint";
  return <div className={s.reader}>
    <h1>Word Quest</h1>
    <div className={s.game}>
      {feedback?<div className={s.yes}>
        <Check/><h2>{feedback.word} means {feedback.meaning}.</h2>
        <p>{feedback.example}</p>
        <button className={s.gold} onClick={()=>show(null)}>{w?"Next word":"See results"}<ArrowRight/></button>
      </div>:w?<>
        <span className={s.label}>{w.story.title} · {solved.length+1} of 3</span>
        {deck[solved.length].task.prompt.includes("___") && <p>Which word fits in the blank?</p>}
        <Question key={w.id} task={deck[solved.length].task} hint={!!hint}
          help={()=>void record(profile,[[wordKey(w.id),"hint"]])}
          correct={()=>{
            const value=hint?"helped":"solo";
            void record(profile,[[wordKey(w.id),value]]);
            mark([...solved,value]);show(w);
          }}/>
      </>:<div className={s.yes}>
        <Sparkles/><h2>Three words explored!</h2>
        <p>{solved.filter(x=>x==="solo").length} on your own · {solved.filter(x=>x==="helped").length} with help</p>
        <div className={s.toolbar}><button className={s.gold} onClick={again}>Play again</button><button className={s.soft} onClick={close}>Library</button></div>
      </div>}
    </div>
  </div>;
}
