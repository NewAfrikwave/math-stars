import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Crown, Lightbulb, Star } from "lucide-react";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { arcadeFor, dayNumber, hintKey, labFor, places, storyFor, type Visit, type Stop } from "@/lib/star-valley";
import { SpeakButton } from "../SpeakButton";
import { BuilderBoard } from "../explorer/BuilderBoard";
import { builderStages, type BuildModel } from "../explorer/builders";
import { useGameStore } from "@/store/useGameStore";
import s from "./Valley.module.css";

type Task={
  title:string; prompt:string; choices?:string[]; answer:string; clue:string; why:string;
  build?:BuildModel; passage?:string[]; visual?:string; art?:string;
};
function tasksFor(id:Stop,day:string,level:Level,entries:Journal):Task[]{
  if(id==="math")return builderStages(level,dayNumber(day)).map(task=>({
    ...task,title:"Star builders",why:task.success
  }));
  if(id==="reading"){
    const b=storyFor(day,level,entries);
    const story={title:b.title,passage:b.lines,clue:"Read the story again. Which line gives you the answer?"};
    return [
      {...story,prompt:b.question,choices:b.options,answer:b.choices[0],why:b.lines[b.proof]},
      {...story,prompt:"Which line proves your answer?",choices:b.lines,answer:b.lines[b.proof],why:"That line gives the clue for “"+b.choices[0]+".”"}
    ];
  }
  if(id==="science"){
    const lab=labFor(day);
    return lab.questions.map((prompt,i)=>({title:lab.title,prompt,choices:[...lab.options[i]],answer:lab.options[i][lab.answers[i]],clue:lab.clue,why:lab.explanations[i]}));
  }
  const {game,questions}=arcadeFor(day,level);
  const art={"star-sprint":"race","treasure-match":"treasure","rocket-builder":"rocket","shape-safari":"safari","bubble-pop":"bubble","pizza-party":"pizza"}[game.key];
  return questions.map(q=>({title:game.title,art,prompt:q.prompt,visual:q.visual,answer:q.choices[q.answerIndex],choices:q.choices,
    clue:q.pizza?q.pizza.mode==="share"?"Give everyone one slice at a time.":"Use the fraction to count the slices.":q.helper??"Read the question again.",
    why:"You found it! The answer is "+q.choices[q.answerIndex]+"."}));
}

function Lab({day,tested,run}:{day:string;tested:number[];run:(i:number)=>void}){
  const lab=labFor(day);
  const sun=lab.title==="Chase a shadow";
  const pos=tested.at(-1);
  const distance=pos===undefined?0:parseInt(lab.results[pos]);
  const x=130+distance*54;
  const high=pos===1;
  return <div className={s.lab}>
    <svg viewBox="0 0 560 182" aria-hidden="true">
      <rect width="560" height="182" fill="#ccf0ff"/>
      <path d="M0 110Q70 37 238 90T560 61V150H0" fill="#85ce99"/>
      <rect y="134" width="560" height="48" fill="#ffe8b1"/>
      {Array.from({length:8},(_,i)=><g key={i}>
        <rect x={130+i*54} y="137" width="52" height="39" rx="5" fill={i<distance?"#ffd16a":"#fffbef"}/>
        <text x={156+i*54} y="164" fontSize="20" fontWeight="600" fill="#503737" textAnchor="middle">{i+1}</text>
      </g>)}
      {sun?<g>
        {pos!==undefined && <><circle cx={high?40:32} cy={high?24:56} r="18" fill="#ffc53e" stroke="#f59914" strokeWidth="3"/>
        <path d={"M"+(high?40:32)+" "+(high?24:56)+"L130 74L"+x+" 134"} stroke="#efa100" fill="none" strokeDasharray="6 5" strokeWidth="3"/></>}
        <rect x="130" y="125" width={distance*54} height="10" rx="4" fill="#345685"/>
        <rect x="119" y="74" width="11" height="61" rx="4" fill="#a75339"/>
      </g>:<g>
        <path d={"M17 134V"+(high?44:92)+"L130 134Z"} stroke="#805633" strokeWidth="4" fill="#f7a64b"/>
        <circle key={tested.join()} className={pos!==undefined?s.roll:undefined} style={{"--start":(33-x)+"px","--edge":(143-x)+"px","--height":high?"-90px":"-42px"} as React.CSSProperties} cx={pos===undefined?20:x-13} cy={pos===undefined?78:121} r="13" fill="#cb315a" stroke="#922151" strokeWidth="3"/>
      </g>}
    </svg>
    <p aria-live="polite">{pos===undefined?"Run both tests. Watch what changes.":lab.controls[pos]+" · "+lab.results[pos]}</p>
    <div>{lab.controls.map((label,i)=><button key={label} aria-label={"Test "+label} aria-pressed={i===pos} onClick={()=>run(i)}>
      {label} {tested.includes(i) && <b> · {lab.results[i]}</b>}
    </button>)}</div>
  </div>;
}

interface Props {
  day:string;level:Level;entries:Journal;visit:Visit;sound:boolean;
  onHint:(index:number)=>void;bonus:()=>void;save:(index:number,helped:boolean)=>void;back:()=>void;next:Stop|"club";open:(area:Stop|"club")=>void;
}
export function Mission({day,level,entries,visit,sound,save,back,next,open,onHint,bonus}:Props){
  const go=useGameStore(st=>st.setView);
  const id=visit.id;
  const [tasks]=useState(()=>tasksFor(id,day,level,entries));
  const [index,move]=useState(visit.done?0:visit.step);
  const [replay]=useState(visit.done);
  const [guess,pick]=useState<string>();
  const [helped,hint]=useState(()=>!visit.done && !!entries[hintKey(visit,visit.step)]);
  function help(){
    if(!helped)onHint(index);
    hint(true);
  }
  const [tested,test]=useState<number[]>([]);
  const heading=useRef<HTMLHeadingElement>(null);
  const advance=useRef<HTMLButtonElement>(null);
  const task=tasks[index];
  const correct=!!task && guess===task.answer;
  const needsTests=id==="science" && new Set(tested).size<2;
  const item=places[id];
  useEffect(()=>{
    if(correct)advance.current?.focus();
    else heading.current?.focus({preventScroll:true});
  },[index,correct]);
  function choose(value:string){
    if(correct)return;
    pick(value);
    if(value===task.answer)save(index,helped);
    else help();
  }
  const more={
    math:()=>go({name:"paths",subject:"math"}),reading:()=>go({name:"explorer",books:true}),
    science:()=>go({name:"explorer",start:"field"}),arcade:()=>go({name:"arcade"})
  };
  if(!task)return <section className={s.finish}>
    <Star size={74} fill="#ffd24a" color="#e48811"/>
    <h2 ref={heading} tabIndex={-1}>{replay?"Great practice!":"Star collected!"}</h2>
    <p>{replay?"You already earned today’s star here.":item.gift+" is ready in your clubhouse."}</p>
    {next==="club" && <p>All four stars! Your starlight ceiling is ready.</p>}
    <button className={s.primary} onClick={()=>open(next)}>{next==="club"?"My clubhouse":"Next · "+places[next].title}<ArrowRight size={18}/></button>
    {id==="math" && <button onClick={bonus}><Crown size={20}/> Crown puzzle</button>}
    <button onClick={back}>Back to map</button>
    <button onClick={more[id]}>{({math:"My math path",reading:"More books",science:"Field notebook",arcade:"Full Arcade"})[id]}</button>
  </section>;
  return <section className={s.task}>
    <div className={s.step}><strong>{task.title}</strong><span>{replay?"Replay · ":""}{index+1} of {tasks.length}</span></div>
    {task.passage && <div className={s.story}>{task.passage.map(line=><p key={line}>{line}</p>)}</div>}
    {id==="science" && <Lab day={day} tested={tested} run={i=>test(prev=>[...prev.filter(n=>n!==i),i])}/>}
    {id==="arcade" && <div className={s.flight}>
      <Image src={"/home/"+task.art+".webp"} width={550} height={348} alt="" unoptimized/>
      {task.visual && <p>{task.visual}</p>}
    </div>}
    <h2 tabIndex={-1} ref={heading}>{task.prompt}</h2>
    {task.build?<BuilderBoard key={index} model={task.build} guided={index===0} solved={correct} onCheck={choose}/>:
      needsTests?<p>Try each button above to unlock the question.</p>:
      <div className={s.answers} data-short={id==="arcade"}>{task.choices?.map(value=>
        <button key={value} onClick={()=>choose(value)} disabled={correct} data-result={guess===value?correct?"yes":"no":undefined}>
          {value}{guess===value && correct && <Check size={19}/>}
        </button>)}</div>}
    <p className={s.feedback} role="status">{correct?task.why:helped?(guess!==undefined?"Try again. ":"")+task.clue:""}</p>
    <div className={s.actions}>
      {correct?<button ref={advance} className={s.primary} onClick={()=>{pick(undefined);hint(false);move(index+1);window.scrollTo(0,0);}}>
        {index===tasks.length-1?"Finish":"Next challenge"}<ArrowRight size={18}/></button>:
        <button onClick={help}><Lightbulb size={19}/> Pip’s hint</button>}
      {sound && <SpeakButton label="Read aloud" text={[...(task.passage??[]),task.prompt,...(needsTests?[]:task.choices??[]),correct?task.why:helped?task.clue:""].join(". ")}/>}
    </div>
  </section>;
}
