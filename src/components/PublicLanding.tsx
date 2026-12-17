"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Compass, FlaskConical, Gamepad2, GraduationCap, Heart, Menu, Play, Shapes, Sparkles, Star, Users, X } from "lucide-react";
import { BuilderBoard } from "./game/explorer/BuilderBoard";
import { builderStages } from "./game/explorer/builders";
import { HomeOrchard } from "./HomeOrchard";
import { HomeBrand, PipLandscape } from "./HomeBrand";
import { HomePreview, type Preview } from "./HomePreview";
import s from "./HomePage.module.css";
import styles from "./HomeWorld.module.css";

const levels = [
  { id: "preschool" as const, title: "Preschool", copy: "Count objects, compare groups and spot shapes." },
  { id: "kindergarten" as const, title: "Kindergarten", copy: "Count to 20, compare groups, make ten and explore shapes and sizes." },
  { id: "grade1" as const, title: "Grade 1", copy: "Build number sense and connect addition to objects you can count." },
  { id: "grade2" as const, title: "Grade 2", copy: "Explore tens and ones and choose strategies for adding and subtracting." },
  { id: "grade3" as const, title: "Grade 3", copy: "Make equal groups, trade place-value blocks and explore reading and science in School Practice." },
  { id: "grade4" as const, title: "Grade 4", copy: "Work with larger numbers, fractions and problems with more than one step." }
];
const games = [
  { title: "Rocket Builder", key:"rocket-builder", art:"rocket", skill:"Addition & multiplication" },
  { title: "Treasure Hunt", key:"treasure-match", art:"treasure", skill:"Patterns & comparisons" },
  { title: "Math Race", key:"star-sprint", art:"race", skill:"Counting & math facts" },
  { title: "Bubble Pop", key:"bubble-pop", art:"bubble", skill:"Sequences & place value" },
  { title: "Shape Safari", key:"shape-safari", art:"safari", skill:"Shapes & measurement" },
  { title: "Pizza Party", key:"pizza-party", art:"pizza", skill:"Sharing & fractions" },
] satisfies (Preview & {skill:string})[];
const subjects=[
  {art:"math",title:"Math",icon:Shapes,href:"#levels"},
  {art:"reading",title:"Reading",icon:BookOpen,key:"reading"},
  {art:"science",title:"Science",icon:FlaskConical,key:"science"},
  {art:"games",title:"Games",icon:Gamepad2,href:"#arcade"},
] as const;
const links=[
  ["#explore","Explore",Compass],["#levels","By grade",GraduationCap],["#arcade","Games",Gamepad2],["#parents","For parents",Heart]
] as const;
const questions=[
  ["Can we try Math Stars without an account?","Yes. Try a grade activity, a story, a science experiment or a math game right here. Samples don’t save scores. A free family account saves each learner’s progress."],
  ["Which grade should we choose?","Pick a grade from Preschool through Grade 4 and try a sample. Each learner can also take a short reading check to find a reading starting point separate from math."],
  ["Can siblings use the same family account?","Yes. Give each child a learner profile. Each profile keeps its own lesson history, reading progress, rewards and weekly plan."],
  ["How do I follow my child’s progress?","Open the explorer kit on learner home and choose Grown-ups. Your family PIN opens the report with recent practice, upcoming skills and activities to try together."],
];

function GradeSample({grade}:{grade:number}) {
  const [turn,setTurn]=useState(0);
  const [feedback,setFeedback]=useState("");
  const [solved,setSolved]=useState(false);
  const stage=builderStages(levels[grade].id,1+Math.floor(turn/3))[turn%3];
  if(!stage.build) return null;
  return <div className={styles.sample}>
    <span className={styles.sectionTag}><Star size={16}/> Star Builders · {levels[grade].title}</span>
    <h3>{stage.prompt}</h3>
    <BuilderBoard key={turn} model={stage.build} guided={!!stage.guided} solved={solved} onCheck={value=>{
      setSolved(value===stage.answer);
      setFeedback(value===stage.answer?stage.success:stage.clue);
    }}/>
    <p role="status">{feedback}</p>
    {solved && <button className={styles.inkButton} onClick={()=>{setFeedback("");setSolved(false);setTurn(turn+1);}}>Try another <ArrowRight size={18}/></button>}
  </div>;
}

function Navigation(){
  const [open,toggle]=useState(false);
  const menu=useRef<HTMLButtonElement>(null);
  const header=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open)return;
    const dismiss=(event:PointerEvent)=>{
      if(event.target instanceof Node && !header.current?.contains(event.target))toggle(false);
    };
    document.addEventListener("pointerdown",dismiss);
    return ()=>document.removeEventListener("pointerdown",dismiss);
  },[open]);
  return <header ref={header} className={s.header} onKeyDown={event=>{
    if(event.key==="Escape" && open){toggle(false);menu.current?.focus();}
  }} onBlur={event=>{if(event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))toggle(false);}}>
    <div className={s.wrap}>
      <a href="#top" aria-label="Math Stars home" onClick={()=>toggle(false)}><HomeBrand/></a>
      <button className={s.mobileMenu} ref={menu} aria-label={open?"Close navigation":"Open navigation"}
        aria-expanded={open} aria-controls="home-navigation" onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
      <nav id="home-navigation" aria-label="Main navigation" data-open={open}>
        {links.map(([href,title,Icon])=><a key={href} href={href} onClick={()=>toggle(false)}><Icon size={18}/>{title}</a>)}
        <a href="/privacy" className={s.mobileOnly}>Privacy</a>
      </nav>
      <div className={s.account}>
        <a className={s.signIn} href="/signin">Sign in</a>
        <a className={s.primary} href="/signin?mode=register">Join free <ArrowRight size={17}/></a>
      </div>
    </div>
  </header>;
}


export function PublicLanding(){
  const [grade,select]=useState(1);
  const [preview,open]=useState<Preview|null>(null);
  return <div className={s.page} id="top">
    <Navigation/>
    <section className={s.hero} id="adventure" aria-labelledby="welcome">
      <PipLandscape/>
      <div className={s.wrap}>
        <div className={s.heroText}>
          <span className={s.flag}><Star size={18} fill="#ffbd27"/> Preschool through Grade 4</span>
          <h1 id="welcome">Learn &amp; play<br/>with <em>Pip!<svg viewBox="0 0 190 22" aria-hidden="true"><path d="M6 17Q74 -3 181 11Q109 6 69 19"/></svg></em></h1>
          <p>Explore math, reading and science with games, stories and hands-on adventures.</p>
          <div className={s.ctas}>
            <a className={s.primary} href="#journey"><Play size={19} fill="currentColor"/> Try a game</a>
            <a className={s.secondary} href="#levels">Choose a grade <ChevronDown size={20}/></a>
          </div>
        </div>
      </div>
      <svg className={s.wave} viewBox="0 0 1440 52" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 12Q190 53 432 26T902 23T1440 9V53H0Z"/>
      </svg>
    </section>
    <div className={s.wrap}>
      <section className={s.explore} id="explore" aria-labelledby="explore-title">
        <h2 id="explore-title"><Star fill="#ffcd46"/>Choose an adventure<Star fill="#ffcd46"/></h2>
        <div className={s.subjects}>{subjects.map(item=>{
          const content=<><Image src={"/home/"+item.art+".webp"} alt="" width={680} height={375} unoptimized/>
            <span><item.icon size={25}/>{item.title}<ChevronRight strokeWidth={3} size={19}/></span></>;
          return "href" in item?<a key={item.art} data-art={item.art} href={item.href}>{content}</a>:
            <button key={item.art} data-art={item.art} aria-haspopup="dialog" onClick={()=>open(item)}>{content}</button>;
        })}</div>
      </section>
      <section id="levels" className={s.grade}>
        <div>
          <span className={s.tag}><GraduationCap/> Learning paths</span>
          <h2>Try your grade</h2>
          <p>Pick a level to try a short math challenge. Switch grades whenever you like.</p>
          <div className={s.grades} role="group" aria-label="Choose a grade">{levels.map((level,i)=>
            <button key={level.id} aria-pressed={grade===i} onClick={()=>select(i)}>{level.title}</button>)}</div>
          <p aria-live="polite" className={s.skill}>{levels[grade].copy}</p>
        </div>
        <GradeSample grade={grade} key={grade}/>
      </section>
      <section id="journey" className={s.orchard}>
        <div><span className={s.tag}><Sparkles/> Play together</span>
          <h2>Pip’s apple orchard</h2>
          <p>Can you pack the same number of apples in every basket? Count them one by one, then try counting in groups.</p>
          <b><Check size={18}/> Three rounds · No sign-in needed</b>
        </div>
        <HomeOrchard/>
      </section>
    </div>
    <section id="arcade" className={s.arcade}>
      <div className={s.wrap}>
        <span className={s.tag}><Gamepad2/> Math Arcade</span>
        <div className={s.sectionTop}>
          <h2>Ready, set, play!</h2>
          <p>Try three questions from each of these six grade-aware games. Pick a level as you play.</p>
        </div>
        <div className={s.games}>{games.map(game=>
          <button key={game.art} aria-haspopup="dialog" onClick={()=>open(game)}>
            <Image src={"/home/"+game.art+".webp"} width={550} height={348} unoptimized alt=""/>
            <span><strong>{game.title}</strong><small>{game.skill}</small></span><i><Play fill="currentColor" size={18}/></i>
          </button>)}</div>
      </div>
    </section>
    <div className={s.wrap}>
      <section id="parents" className={s.parents}>
        <div>
          <span className={s.tag}><Users/> For parents</span>
          <h2>One family, a path for every child</h2>
          <p>Give each learner a profile. See what they tried, where they used a clue and what to practice together next.</p>
          <a className={s.primary} href="/signin?mode=register">Create a free family account <ArrowRight size={19}/></a>
        </div>
        <div className={s.example} aria-label="Example weekly plan">
          <small>Example weekly plan</small>
          <h3>Sam’s week <span>3 of 5</span></h3>
          <progress value={3} max={5} aria-label="Example weekly progress"/>
          {["Apple picking","A Duck at the Dock","Picnic partners","One more step","A Mat for Cat"].map((title,i)=><div key={title}>
            <b data-done={i<3}>{i<3?<Check size={17} aria-label="Completed"/>:i+1}</b>{title}{i===3 && <small>Up next</small>}
          </div>)}
        </div>
      </section>
      <section className={s.faq}>
        <h2>Questions from families</h2>
        {questions.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={19}/></summary><p>{a}</p></details>)}
      </section>
      <footer className={s.footer}><a href="#top" aria-label="Math Stars home"><HomeBrand/></a>
        <nav aria-label="Family resources"><a href="/support">Support</a><a href="/transparency">Transparency</a><a href="/privacy">Privacy</a><a href="https://www.norzolabs.com/">NorzoLabs</a></nav>
      </footer>
    </div>
    {preview && <HomePreview preview={preview} grade={grade} levels={levels} close={()=>open(null)}/>}
  </div>;
}
