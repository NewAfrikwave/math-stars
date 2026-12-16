import type { Journal, Trail } from "./explorer";
import { bookKey } from "./decodable-books";
import { readingOrder, suggestedBook } from "./reading-placement";
import { chooseNextMission } from "./next-mission";
import { domainsForLevel } from "./rewards";
import type { LessonStatus } from "./types";

export type Subject = "math" | "reading";
export interface PathSnapshot {
  completed: string[];
  started: string[];
  checkpoint?: string;
}
type Progress = Record<string, {status: LessonStatus}>;
export interface PathStep {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  resume: boolean;
  lockedBy?: string;
  game?: Trail;
}
export interface PathUnit {
  id: string;
  title: string;
  icon: string;
  tip: string;
  steps: PathStep[];
}
export interface LearningPath {
  subject: Subject;
  units: PathUnit[];
  done: number;
  total: number;
  current?: PathUnit;
  next?: PathStep;
  upcoming?: PathUnit;
}

// These are optional ways to practice the same concept. A game never passes a lesson.
const connections: Partial<Record<string,Trail>> = {
  "ps-count-1-5":"count", "ps-count-1-10":"count", "ps-add-5":"sum",
  "k-count":"count", "k-join":"sum", "k-complete":"build",
  "g1-add-to-10":"sum", "g1-word-add":"sum", "g1-make-10":"build",
  "g1-missing-addend":"build", "g2-add-20":"sum", "g2-sub-20":"build",
  "g2-sub-2digit":"trade", "g2-arrays":"groups", "mult-concept":"groups",
  "mult-3-4":"groups", rounding:"round", "sub-1000":"trade", "frac-concept":"build",
  "g4-equiv-frac":"build"
};
const tips: Record<string,string> = {
  "ps-counting":"Line up five spoons. Touch each spoon once while counting, then spread them out and count again.",
  "ps-shapes-colors":"Find a circle and a rectangle in the room. Name their colors and trace the edges in the air.",
  "ps-patterns":"Clap, tap, clap, tap. Pause and ask which sound comes next.",
  "ps-comparing":"Make two rows of socks and match them in pairs. Which row has a sock left over?",
  "ps-first-math":"Show two fingers, then one more. Ask how many fingers are up now.",
  "k-counting":"Count ten steps together. Stop at seven and let your child finish counting.",
  "k-compare":"Place three spoons beside five forks. Match them one to one and ask which group has more.",
  "k-stories":"Start with four toy animals. Let one walk away, then bring two back. Retell what changed.",
  "k-ten":"Show seven fingers. Ask how many are still folded down and how the two parts make ten.",
  "k-space":"Trace the sides of a book, then stand two books side by side and compare their heights.",
  "g1-add-sub":"Hide part of a group of ten objects. Ask how many are hiding and how your child can check.",
  "g1-place":"Draw 23 dots and circle groups of ten. Name the tens and the ones left over.",
  "g1-measure":"Measure a book in paper clips. Line them up end to end with no gaps.",
  "g1-geometry":"Fold a paper rectangle into two equal shares. Try a second way to make halves.",
  "g1-logic":"Draw a number line to 12. Cover two labels and ask how the neighbors help find them.",
  "g2-add-sub":"Make 15 as a ten and five ones. Trade the ten for ones to show how to take away eight.",
  "g2-place":"Write 352. Ask which digit changes if you add one hundred and why.",
  "g2-money-data":"Draw a price tag for 65 cents. Find two different ways to pay with coins.",
  "g2-time":"Mark 3 o’clock on a paper clock. Move the minute hand forward 15 minutes and read the new time.",
  "g2-geometry":"Draw two rows of four windows. Split each window into equal halves.",
  "mult-div":"Arrange twelve objects into equal groups. Ask how the same groups show multiplication and division.",
  "place-value":"Write 348 between 340 and 350. Ask which ten is nearer and how far away it is.",
  fractions:"Fold two identical paper strips into halves and fourths. Match one half to two fourths.",
  measurement:"Draw a 3 by 4 rectangle on squared paper. Count the inside squares, then count the outside edges.",
  geometry:"Sketch two different four-sided shapes. Name something they share and something that differs.",
  "g4-mult-div":"Plan how to share 53 cards among four players. Explain what to do with the leftover card.",
  "g4-fractions":"Fold matching strips into thirds and sixths. Find how many sixths cover two thirds.",
  "g4-decimals":"Compare $1.05 and $1.50. Ask what the 5 is worth in each price.",
  "g4-measure":"Design two rectangles with the same area on squared paper. Compare their perimeters.",
  "g4-geometry":"Find a line of symmetry on a folded paper shape. Predict where a dot will land when folded."
};

export function restrictToGrade<T extends {lessonId:string}>(level:string, rows:T[]) {
  const ids = new Set(domainsForLevel(level).flatMap(d=>d.lessons.map(l=>l.id)));
  return rows.filter(row=>ids.has(row.lessonId));
}

export function restorePath(level:string, snapshot:PathSnapshot):Progress {
  const done=new Set(snapshot.completed);
  const started=new Set(snapshot.started);
  const progress:Progress={};
  for(const {lessons} of domainsForLevel(level)) lessons.forEach(({id},index)=>{
    const available=index===0 || done.has(lessons[index-1].id);
    progress[id]={status:done.has(id)?"completed":started.has(id)?"in-progress":available?"available":"locked"};
  });
  return progress;
}

function summarize(subject:Subject, units:PathUnit[], nextId?:string):LearningPath {
  const items=units.flatMap(unit=>unit.steps);
  const current=units.find(unit=>unit.steps.some(step=>step.id===nextId));
  const next=current?.steps.find(step=>step.id===nextId);
  const upcoming=units.find(unit=>unit!==current && unit.steps.some(step=>!step.done));
  return {subject,units,done:items.filter(step=>step.done).length,total:items.length,current,next,upcoming};
}

export function mathPath(level:string, progress:Progress, checkpoint?:string) {
  const curriculum=domainsForLevel(level);
  const mission=chooseNextMission(curriculum,progress,checkpoint);
  const units=curriculum.map(domain=>({
    id:domain.id,title:domain.title,icon:domain.emoji,tip:tips[domain.id],
    steps:domain.lessons.map(({id,title,subtitle},i)=>{
      const status=progress[id]?.status;
      const resume=checkpoint===id || status==="in-progress";
      const previous=domain.lessons[i-1];
      return {id,title,detail:subtitle,done:status==="completed",resume,game:connections[id],
        lockedBy:!resume && status==="locked" ? previous?.title : undefined};
    })
  }));
  return summarize("math",units,mission.gradeComplete?undefined:mission.lesson.id);
}

export function readingPath(entries:Journal) {
  const units=readingOrder(entries).map(set=>({
    id:set.id,title:set.name,icon:set.icon,
    tip:"Read “"+set.example+"” together. Find “"+set.mark+"” in another word, then ask which sentence gives the best clue to the story question.",
    steps:set.books.map(({id,title,word})=>{
      const done=!!entries[bookKey(id,"evidence")];
      const resume=!done && !!entries[bookKey(id,"word")];
      const detail=done?"Story clue found":entries[bookKey(id,"meaning")]?"Find the sentence that proves it":resume?"Read and answer the question":"Build the word “"+word+"”";
      return {id,title,detail,done,resume};
    })
  }));
  return summarize("reading",units,suggestedBook(entries)?.id);
}
