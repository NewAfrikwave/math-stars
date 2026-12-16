"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Bubbles, Shapes, Pizza, BookOpen, Flag, Headphones, Play, Star, Users } from "lucide-react";
import { BuilderBoard } from "./game/explorer/BuilderBoard";
import { builderStages } from "./game/explorer/builders";
import { HomeOrchard } from "./HomeOrchard";
import styles from "./HomeWorld.module.css";

const levels = [
  { title: "Preschool", copy: "Count objects, compare groups and spot shapes." },
  { title: "Kindergarten", copy: "Count to 20, compare groups, make ten and explore shapes and sizes." },
  { title: "Grade 1", copy: "Build number sense and connect addition to objects you can count." },
  { title: "Grade 2", copy: "Explore tens and ones and choose strategies for adding and subtracting." },
  { title: "Grade 3", copy: "Make equal groups, trade place-value blocks and explore reading and science in School Practice." },
  { title: "Grade 4", copy: "Work with larger numbers, fractions and problems with more than one step." }
];
const games = [
  { title: "Rocket Builder", image: "/arcade-rocket-builder-v2.webp", skill: "Addition and multiplication" },
  { title: "Treasure Hunt", image: "/arcade-treasure-hunt-v2.webp", skill: "Play Treasure Match to spot number patterns" },
  { title: "Math Race", image: "/arcade-math-race-v2.webp", skill: "Practice math facts in Star Sprint" },
  { title: "Bubble Pop", icon: Bubbles, skill: "Number order and missing parts" },
  { title: "Shape Safari", icon: Shapes, skill: "Shapes, area and perimeter" },
  { title: "Pizza Party", icon: Pizza, skill: "Equal shares and fractions" },
];

function GradeSample({grade}:{grade:number}) {
  const [turn,setTurn]=useState(0);
  const [feedback,setFeedback]=useState("");
  const [solved,setSolved]=useState(false);
  const stage=builderStages(["preschool","kindergarten","grade1","grade2","grade3","grade4"][grade],1+Math.floor(turn/3))[turn%3];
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

export function PublicLanding() {
  const [grade, setGrade] = useState(4);
  const selected = levels[grade];
  return <div className={styles.page}>
    <section id="adventure" className={styles.publicHero}>
      <Image src="/landing-hero-world-v3.webp" alt="" fill priority sizes="100vw" className={styles.worldArt}/>
      <div className={styles.heroShade}/>
      <div className={styles.heroInner}>
        <div className={styles.heroText}>
          <span className={styles.gradeLabel}>Preschool through Grade 4</span>
          <h1>Come play math<br/>with <em>Pip.</em></h1>
          <p>Pack apple baskets, build rockets and solve little mysteries. Pick an adventure and learn one move at a time.</p>
          <div className={styles.buttons}><a className={styles.sunButton} href="#journey"><Play size={18} fill="currentColor"/> Try a game</a>
            <a className={styles.glassButton} href="#levels">Try your grade</a>
            <a href="/signin?mode=register" className={styles.glassButton}>Create free account <ArrowRight size={17}/></a></div>
        </div>
        <Image src="/pip-explorer.webp" alt="Pip the explorer fox" width={900} height={1350} priority sizes="(max-width: 650px) 150px, 310px" className={styles.heroPip}/>
      </div>
    </section>
    <div className={styles.wrap}>
      <section id="journey" className={styles.demoSection}>
        <div><span className={styles.sectionTag}><Star size={16}/> Play a sample</span>
          <h2>Pip’s apple orchard</h2><p>Can you give every basket the same number of apples? Play a round together and see how counting becomes multiplication.</p>
          <p className={styles.small}>Three short challenges · No account needed</p></div>
        <HomeOrchard/>
      </section>
      <section id="levels" className={styles.band}>
        <div className={styles.gradePanel}>
          <span className={styles.sectionTag}><BookOpen size={16}/> Learning paths</span>
          <h2>Try your grade</h2>
          <div className={styles.buttons} role="group" aria-label="Choose a grade">{levels.map((level, i) =>
            <button key={level.title} aria-pressed={grade === i} onClick={() => setGrade(i)}>{level.title}</button>)}</div>
          <p aria-live="polite">{selected.copy}</p>
        </div>
        <GradeSample key={grade} grade={grade}/>
      </section>
      <section id="arcade" className={styles.section}>
        <div className={styles.sectionHead}><div><span className={styles.sectionTag}><Flag size={16}/> Math Arcade</span><h2>Explore six grade-aware games</h2></div><a className={styles.textLink} href="/signin">Sign in to play <ArrowRight size={17}/></a></div>
        <div className={styles.gameGrid}>{games.map(game=><a href="/signin" className={styles.gameCard} key={game.title}>
          {game.image!==undefined?<Image src={game.image} width={600} height={360} sizes="(max-width: 650px) 95vw, 32vw" alt=""/>:<span className={styles.arcadeArt}><game.icon aria-hidden="true"/></span>}
          <div><div><h3>{game.title}</h3><p>{game.skill}</p></div><ArrowRight size={20}/></div>
        </a>)}</div>
      </section>
      <section id="parents" className={styles.parents}>
        <div><span className={styles.sectionTag}><Users size={16}/> For grown-ups</span><h2>A place for each learner</h2><p>Give each child a profile, follow their lesson progress and set a family reward they can work toward.</p><a href="/signin?mode=register" className={styles.sunButton}>Create a family account <ArrowRight size={17}/></a></div>
        <ul><li><BookOpen/>Lessons and printable practice</li><li><Headphones/>Read-aloud help when kids need it</li><li><Star/>Progress and personal reward goals</li></ul>
      </section>
      <footer className={styles.footer}><Image src="/brand/math-stars-logo.png" alt="Math Stars" width={150} height={39}/><nav aria-label="Family resources"><a href="/support">Support</a><a href="/transparency">Transparency</a><a href="/privacy">Privacy</a><a href="https://www.norzolabs.com/">NorzoLabs</a></nav></footer>
    </div>
  </div>;
}
