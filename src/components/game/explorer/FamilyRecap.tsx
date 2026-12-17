"use client";
import { dayOffset,outcomes,skillInfo,independentAfterHelp,practiceWeek,pathProgress,trails } from "@/lib/explorer";
import { domainsForLevel } from "@/lib/rewards";
import { studioState } from "@/lib/pip-studio";
import { ArtReport } from "../arts/ArtAcademy";
import { ScienceReport } from "../science/ScienceAcademy";
import { LibraryReport } from "../reading/ReadingAcademy";
import { AcademyReport } from "../academy/Academy";
import { WorkshopReport } from "../whiteboard/Workshop";
import { CompassReport } from "../compass/SkillCompass";
import { FamilyWeek } from "../classroom/Classroom";
import { FamilyPaths } from "../LearningPaths";
import type { PathSnapshot } from "@/lib/learning-paths";
import { WorldReport } from "./Worlds";
import { FamilyMemory } from "../MemoryReview";
import { ReadingSettings } from "./ReadingCheck";
import { postTakeaway } from "@/lib/trading-post";
import { useJournal,usePracticeDay } from "./journal";
import s from "./Explorer.module.css";

export function FamilyRecap({profile,name,level,dates,snapshot}:{snapshot?:PathSnapshot;dates:Record<string,string>;profile:string;name:string;level:string}) {
  const {entries,status,ready,refresh}=useJournal(profile);
  const day=usePracticeDay();
  const start=dayOffset(day,-6);
  const week=practiceWeek(entries,day);
  const path=pathProgress(level,entries,day);
  const improved=independentAfterHelp(entries,day);
  const active=week.filter(d=>d.activities>0).length;
  const studio=domainsForLevel(level).flatMap(domain=>domain.lessons).flatMap(lesson=>{
    const {finish}=studioState(lesson.id,entries);
    return finish?[{title:lesson.title,finish}]:[];
  }).sort((a,b)=>b.finish.at-a.finish.at);
  const post=postTakeaway(entries,start);
  const latest=Object.entries(outcomes(entries,dayOffset(day,1),start)).sort((a,b)=>b[1].at-a[1].at);
  const completed=latest.filter(([,e])=>e.kind==="solo");
  const helped=latest.filter(([,e])=>e.kind==="helped");
  const working=latest.filter(([,e])=>e.kind==="hint");
  const sections=[
    {title:"Did independently",rows:completed},
    {title:"Did with help",rows:helped},
    {title:"Started with a clue",rows:working},
    {title:"Practiced with Pip’s demonstration",rows:latest.filter(([,e])=>e.kind==="guided")}
  ];
  const next=latest.find(([,e])=>e.kind==="helped" || e.kind==="hint");
  return <article className={s.recap}><h2>{name}’s practice recap</h2>
    {!ready?<p role="status">Opening practice records…</p>:<>
      <ArtReport entries={entries} level={level}/>
      <ScienceReport entries={entries} level={level}/>
      <LibraryReport entries={entries} level={level}/>
      <AcademyReport entries={entries} level={level}/>
      <WorkshopReport entries={entries} level={level}/>
      <CompassReport entries={entries} level={level} day={day} completed={snapshot?.completed}/>
      {snapshot && <FamilyPaths snapshot={snapshot} entries={entries} level={level}/>}
      {studio.length>0 && <section className={s.week}>
        <h3>Learn with Pip · {studio.length} reviewed</h3>
        <p>Guided lessons are separate from graded scores. These are the latest results for each lesson.</p>
        <details><summary>See guided lessons</summary>
          {studio.map(({title,finish})=><p key={title}>{title} · {finish.value==="reviewed"?"Read along":finish.value==="solo"?"Final question solved independently":"Final question solved with help"}</p>)}
        </details>
      </section>}
      {snapshot && <FamilyWeek level={level} snapshot={snapshot} dates={dates} entries={entries} day={day}/>}
      <section className={s.week}>
        <h3>Discovery path · {path.completed} of 3 today</h3>
        <p>{path.next?"Next up · "+trails[path.next.trail][0]:"All three stops finished today!"}</p>
        <ol aria-label="Different discovery stops completed each day">
          {week.map(({date,activities})=><li key={date} data-active={activities>0}>
            <time dateTime={date}>{new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"})}</time>
            <strong>{activities}</strong>
          </li>)}
        </ol>
        <p>{active} of 7 days with a finished stop. Includes free choice. Replays count once per day.</p>
      </section>
      <WorldReport level={level} entries={entries}/>
      <FamilyMemory level={level} dates={dates} entries={entries} day={day}/>
      <ReadingSettings profile={profile} entries={entries}/>
      {post && <section><h3>Pip’s Trading Post</h3><p>{post}</p></section>}
      {latest.length>0 && <p>Last seven days in School Practice and explorer activities. Each skill shows the latest attempt, or a demonstration if there was no attempt.</p>}
      {sections.filter(section=>section.rows.length).map(({title,rows})=>{
        return <section key={title}><h3>{title}</h3>{rows.length?<ul>{rows.map(([id])=><li key={id}>{skillInfo(id)?.[0]}{improved.has(id) && <strong className={s.growth}>With help → on their own</strong>}</li>)}</ul>:<p>No attempts in this category yet.</p>}</section>;
      })}
      <section><h3>Try next</h3><p>{next?skillInfo(next[0])?.[1]:latest.length?"Revisit the most recent skill. "+(skillInfo(latest[0][0])?.[1]??"Ask your child to explain their thinking."):"Try a stop on the daily discovery path to see the first skill here."}</p></section>
    </>}
    {status!=="saved" && ready && <p role="status">Showing practice available on this device. <button className={s.back} onClick={()=>void refresh()}>Refresh family progress</button></p>}
  </article>;
}
