"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { Palette, ArrowRight, BookOpen, Calculator, ChevronRight, CloudDownload, Flame, Gift, PlayCircle, FlaskConical, Gamepad2, GraduationCap, Shapes, Map, Menu, Printer, RefreshCcw, Settings, ShieldQuestion, Sparkles, Star, Trophy, Users, Volume2, VolumeX, X } from "lucide-react";
import { CURRICULUM } from "@/lib/curriculum";
import { PRESCHOOL_CURRICULUM } from "@/lib/preschool";
import { KINDERGARTEN_CURRICULUM } from "@/lib/kindergarten";
import { GRADE1_CURRICULUM } from "@/lib/grade1";
import { GRADE2_CURRICULUM } from "@/lib/grade2";
import { GRADE4_CURRICULUM } from "@/lib/grade4";
import { chooseNextMission } from "@/lib/next-mission";
import { clearOfflineDeviceData } from "@/lib/offline/database";
import { useGameStore, useOverallProgress } from "@/store/useGameStore";
import { pathProgress, trails } from "@/lib/explorer";
import { usePracticeDay, useJournal } from "./explorer/journal";
import { HomeBrand, PipLandscape } from "../HomeBrand";
import home from "../HomePage.module.css";
import { valleyProgress } from "@/lib/star-valley";
import type { Level } from "@/lib/types";
import { weeklyPlan } from "@/lib/classroom-plan";
import { completedDates } from "@/lib/retention";
import { readPet } from "@/lib/classroom-pet";
import { PetArt } from "./classroom/Pet";
import { AcademyLink } from "./academy/Academy";
import { CompassLink } from "./compass/SkillCompass";
import { MemoryLink } from "./MemoryReview";
import { HomeCharacter } from "./explorer/CharacterStudio";
import styles from "../HomeWorld.module.css";

const curricula = { preschool: PRESCHOOL_CURRICULUM, kindergarten: KINDERGARTEN_CURRICULUM, grade1: GRADE1_CURRICULUM, grade2: GRADE2_CURRICULUM, grade3: CURRICULUM, grade4: GRADE4_CURRICULUM };
const gradeLabels = { preschool: "Preschool", kindergarten: "Kindergarten", grade1: "Grade 1", grade2: "Grade 2", grade3: "Grade 3", grade4: "Grade 4" };

export function HomeView() {
  const setView = useGameStore(s => s.setView);
  const level = useGameStore(s => s.level) ?? "grade3";
  const name = useGameStore(s => s.studentName);
  const profile = useGameStore(s => s.currentProfileId);
  const stars = useGameStore(s => s.totalStars);
  const streak = useGameStore(s => s.streak);
  const reward = useGameStore(s => s.reward);
  const checkpoint = useGameStore(s => s.activeCheckpoint);
  const progress = useGameStore(s => s.progress);
  const soundOn = useGameStore(s => s.soundOn);
  const setSoundOn = useGameStore(s => s.setSoundOn);
  const setCurrentProfile = useGameStore(s => s.setCurrentProfile);
  const settings = useGameStore(s => s.siteSettings);
  const overall = useOverallProgress();
  const dialog = useRef<HTMLDialogElement>(null);
  const [logoutError, setLogoutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const curriculum = curricula[level];
  const next = chooseNextMission(curriculum, progress, checkpoint?.lessonId);
  const resume = checkpoint?.lessonId === next.lesson.id ? checkpoint : null;
  const openMission = () => setView(resume
    ? { name: "practice", lessonId: next.lesson.id, difficulty: resume.difficulty }
    : { name: "lesson", lessonId: next.lesson.id });
  function switchLearner() {
    setCurrentProfile(null);
    setView({ name: "landing" });
  }
  async function signOut() {
    setSigningOut(true);
    try {
      const result = await fetch("/api/auth/logout", { method: "POST" });
      if (!result.ok) throw Error();
      await clearOfflineDeviceData().catch(() => {});
      window.location.assign("/");
    } catch {
      setLogoutError("Could not sign out. Check your connection and try again.");
      setSigningOut(false);
    }
  }

  return <div className={styles.page}>
    <div className={styles.wrap}>
      <header className={styles.learnerHeader}>
        <HomeBrand/>
        <div className={styles.tools}>
          <span aria-label={stars+" stars"}><Star size={19} fill="#ffd058"/>{stars}</span>
          <button onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? "Mute sound" : "Enable sound"}>{soundOn ? <Volume2/> : <VolumeX/>}</button>
          <button onClick={() => dialog.current?.showModal()} aria-label="Open explorer kit"><Menu/></button>
        </div>
      </header>
      <section className={styles.mission}>
        <PipLandscape/>
        <div className={styles.missionText}>
          <span className={styles.gradeLabel}>{gradeLabels[level]} · {name}</span>
          <h1>{next.lesson.title}</h1>
          <p>{resume ? (resume.nextIndex >= resume.total ? "Your answers are saved. Open your results." : `Pick up at question ${resume.nextIndex + 1} of ${resume.total}.`)
            : next.gradeComplete ? "You finished this grade. Revisit this skill for extra practice." : next.lesson.subtitle}</p>
          <div className={styles.missionActions}>
          <button className={styles.sunButton} onClick={openMission}>
            {resume && resume.nextIndex >= resume.total ? "See my results" : next.returning ? "Continue my lesson" : next.gradeComplete ? "Practice this skill" : "Start my lesson"} <ArrowRight size={18}/></button>
          <button className={styles.glassButton} onClick={()=>setView({name:"paths"})}><Map size={18}/> My learning paths</button>
          </div>
        </div>
      </section>
      {profile && <div className={styles.adventureLinks}>
        <CompassLink key={profile+level} profile={profile} level={level}/>
        <AcademyLink key={"voyage-"+profile+level} profile={profile} level={level}/>
      </div>}
      {profile && <LearningLinks key={profile} profile={profile} level={level}/>}
      {profile && <MemoryLink key={"memory-"+profile} profile={profile}/>}
      <section className={styles.section}>
        <h2>Choose an adventure</h2>
        <div className={home.subjects}>
          <Adventure art="math" icon={<Shapes/>} title="Pip’s math worlds" action={()=>setView({name:"worlds"})}/>
          <Adventure art="reading" icon={<BookOpen/>} title="Reading Academy" action={()=>setView({name:"reading-academy"})}/>
          <Adventure art="science" icon={<FlaskConical/>} title="Science Academy" action={()=>setView({name:"science-academy"})}/>
          <Adventure art="games" icon={<Gamepad2/>} title="Math Arcade" action={()=>setView({name:"arcade"})}/>
        </div>
        <button className={styles.artStudio} onClick={()=>setView({name:"art-academy"})}>
          <i aria-hidden="true"/><span><strong><Palette/> Creative Arts Academy</strong>Draw, paint and make patterns</span><ChevronRight/>
        </button>
        <div className={styles.extras}>
          <Kit label="Learn with Pip" icon={<PlayCircle/>} action={()=>setView({name:"studio"})}/>
          <Kit label="My character & room" icon={profile && <span className={styles.portrait}><HomeCharacter key={profile} profile={profile}/></span>} action={()=>setView({name:"explorer",room:true})}/>
          <Kit label="Times Table Lab" icon={<Calculator/>} action={()=>setView({name:"times-tables"})}/>
          {settings?.dailyChallengeEnabled !== false && <Kit label="Daily Challenge" icon={<Sparkles/>} action={()=>setView({name:"daily"})}/>}
          {level==="grade3" && <Kit label="School Practice" icon={<GraduationCap/>} action={()=>setView({name:"school-practice"})}/>}
        </div>
      </section>
      <div className={styles.dashboard}>
        <section id="journey-board" className={styles.mapPanel}>
          <span className={styles.sectionTag}><Map size={16}/> {gradeLabels[level]}</span><h2>Your adventure map</h2>
          <p>{overall.completed} of {overall.total} lessons complete</p>
          <progress aria-label="Grade progress" value={overall.percent} max={100}/>
          <div>{curriculum.map((domain, i) => {
            const finished = domain.lessons.filter(lesson => progress[lesson.id]?.status === "completed").length;
            return <button key={domain.id} className={styles.mapRow} onClick={() => setView({ name: "domain", domainId: domain.id })}>
              <span className={styles.mapIcon}>{[<Calculator key="a"/>, <BookOpen key="b"/>, <Sparkles key="c"/>][i%3]}</span>
              <span><strong>{domain.title}</strong><small>{finished} of {domain.lessons.length} lessons</small></span><ChevronRight size={18}/>
            </button>;
          })}</div>
        </section>
        <aside className={styles.side}>
          <section className={styles.statPanel}><h2>Your progress</h2><p><Star/> {stars} stars</p><p><Flame/> {streak} day{streak === 1 ? "" : "s"} in your streak</p>
            <button className={styles.textLink} onClick={() => setView({ name: "achievements" })}>See my badges <ArrowRight size={16}/></button>
          </section>
          {reward && <section className={styles.reward}><Gift/><h3>{reward.emoji} {reward.title}</h3>
            <p>{reward.status === "earned" ? "You earned your reward!" : `${reward.currentValue} of ${reward.targetValue} ${reward.targetType === "topic" ? (reward.domainTitle ?? "topic") + " lessons" : reward.targetType}`}</p>
            <progress aria-label="Family reward progress" value={reward.percent} max={100}/>
          </section>}
          {settings?.aiTutorEnabled !== false && <button className={styles.pipLink} onClick={() => setView({ name: "tutor" })}><ShieldQuestion/> Ask Pip for help <ArrowRight size={16}/></button>}
        </aside>
      </div>
      <footer className={styles.footer}><a href="/privacy">Family privacy</a><button onClick={() => dialog.current?.showModal()}>Explorer kit</button></footer>
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="explorer-kit-title">
      <div className={styles.sectionHead}><h2 id="explorer-kit-title">Explorer kit</h2><button aria-label="Close explorer kit" onClick={() => dialog.current?.close()}><X/></button></div>
      <div className={styles.kitGrid}>
        <Kit icon={<Trophy/>} label="My badges" action={() => setView({ name: "achievements" })}/>
        {settings?.worksheetsEnabled !== false && <Kit icon={<Printer/>} label="Worksheets" action={() => setView({ name: "worksheet" })}/>}
        <Kit icon={<Users/>} label="Grown-ups" action={() => setView({ name: "parent" })}/>
        <Kit icon={<CloudDownload/>} label="Offline packs" action={() => setView({ name: "offline" })}/>
        <Kit icon={<Settings/>} label="Install app" action={() => { dialog.current?.close(); window.dispatchEvent(new Event("mathstars-open-install")); }}/>
        <Kit icon={<RefreshCcw/>} label="Switch learner" action={switchLearner}/>
      </div>
      <button className={styles.textLink} disabled={signingOut} onClick={signOut}>Sign out to welcome page</button>
      {logoutError && <p role="alert">{logoutError}</p>}
    </dialog>
  </div>;
}

function Adventure({title, art, icon, action}: {title:string; art:string; icon:ReactNode; action:()=>void}) {
  return <button data-art={art} onClick={action}>
    <Image src={"/home/"+art+".webp"} width={680} height={375} alt="" unoptimized/>
    <span>{icon}{title}<ChevronRight size={18}/></span>
  </button>;
}
function Kit({ icon, label, action }: {icon:ReactNode; label:string; action:()=>void}) {
  return <button onClick={action}>{icon}{label}</button>;
}

function LearningLinks({profile,level}:{profile:string;level:Level}) {
  const {entries,ready}=useJournal(profile);
  const day=usePracticeDay();
  const setView=useGameStore(state=>state.setView);
  const progress=useGameStore(state=>state.progress);
  const checkpoint=useGameStore(state=>state.activeCheckpoint);
  const {completed,next,stops}=pathProgress(level,entries,day);
  const rows=Object.values(progress);
  const plan=weeklyPlan(level,{
    completed:rows.filter(row=>row.status==="completed").map(row=>row.lessonId),
    started:rows.filter(row=>row.status==="in-progress").map(row=>row.lessonId),
    checkpoint:checkpoint?.lessonId
  },completedDates(progress),entries,day);
  const pet=readPet(entries);
  const valley=valleyProgress(entries,day,level);
  return <div className={styles.quick}>
    <button className={styles.valley} aria-label="Explore Star Valley" aria-describedby="valley-today" onClick={()=>setView({name:"valley"})}>
      <Image alt="" src="/home/star-valley.webp" width={240} height={180} sizes="130px"/>
      <span><strong>Star Valley</strong>
        <span id="valley-today">Explore my world
          {ready && <span className={styles.pathStars}>{valley.route.map(stop=>
            <Star key={stop.id} aria-hidden="true" fill={stop.done?"#ffca40":"none"}/>)}{valley.count} of 4 today</span>}
        </span>
      </span>
      <ChevronRight/>
    </button>
    <button onClick={()=>setView({name:"explorer"})}>
      <Image alt="" src="/journey-activity.webp" width={240} height={180} sizes="130px"/>
      <span><strong>My discovery path</strong>
        {ready && next?(next.started?"Continue with ":"Up next · ")+trails[next.trail][0]:ready?"All three stops complete!":"Three adventures for today"}
        {ready && <span className={styles.pathStars}>{stops.map(stop=>
          <Star key={stop.trail} aria-hidden="true" fill={stop.done?"#ffca40":"none"}/>)}{completed} of 3 today</span>}
      </span>
      <ChevronRight/>
    </button>
    <button aria-label="My classroom" aria-describedby="week-summary" onClick={()=>setView({name:"classroom"})}>
      <span className={styles.pet}><PetArt pet={pet}/></span>
      <span><strong>My classroom</strong>
        <span id="week-summary">Math workshop &amp; {pet.name}’s pet shop
          {ready && <span className={styles.pathStars}>{plan.tasks.map(task=>
            <Star key={task.subject+task.id} aria-hidden="true" fill={task.done?"#ffca40":"none"}/>)}{plan.done} of {plan.tasks.length} this week</span>}
        </span>
      </span>
      <ChevronRight/>
    </button>
  </div>;
}
