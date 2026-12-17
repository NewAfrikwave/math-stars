import { expect, test } from "bun:test";
import { domainsForLevel } from "../src/lib/rewards";
import { validEntry, mergeJournal, type Journal } from "../src/lib/explorer";
import { dayKey, dayOffset } from "../src/lib/calendar";
import { studioKey } from "../src/lib/pip-studio";
import { checkKey, checkTier, checkValue, nextTier, planFor, roundKey, roundValue, skills } from "../src/lib/skill-compass";
import { question, practiceQuestion } from "../src/lib/compass-questions";
import type { Level } from "../src/lib/types";

const day=dayKey();
const levels=Object.keys(skills) as Level[];
const level="grade2";
const key=checkKey(level);
const at=Date.now();
function add(current:Journal,key:string,value:string,time=at){
  const entry={key,value,at:time};
  expect(validEntry(entry)).toBe(true);
  return mergeJournal(current,[entry]);
}

test("all 24 skills point to real lessons in the learner's own grade",()=>{
  expect(levels).toHaveLength(6);
  for(const grade of levels){
    const ids=domainsForLevel(grade).flatMap(d=>d.lessons.map(l=>l.id));
    const linked=skills[grade].map(r=>r.id);
    expect(new Set(linked).size).toBe(4);
    for(const id of linked)expect(ids).toContain(id);
  }
});
test("question banks are repeatable with distinct choices and accurate visual models",()=>{
  for(const grade of levels)for(let i=0;i<4;i++)for(let tier=0;tier<3;tier++)for(let round=1;round<=80;round++){
    const q=practiceQuestion(grade,i,tier,1,round,"1");
    expect(q).toEqual(practiceQuestion(grade,i,tier,1,round,"1"));
    const first=practiceQuestion(grade,i,tier,1,round,"");
    expect([q.prompt,q.model]).not.toEqual([first.prompt,first.model]);
    expect(q.choices).toContain(q.answer);
    expect(new Set(q.choices).size).toBe(q.choices.length);
    expect(q.choices.every(c=>c && !/NaN|undefined|^-/.test(c))).toBe(true);
    const m=q.model;
    if(m.type==="dots")expect(Number(q.answer)).toBe(m.a);
    if(m.type==="join")expect(Number(q.answer)).toBe(m.a+m.b);
    if(m.type==="remove")expect(Number(q.answer)).toBe(m.a-m.b);
    if(m.type==="grid")expect(Number(q.answer)).toBe(m.a*m.b);
    if(m.type==="compare")expect(q.answer).toBe((m.a>m.b)===q.prompt.includes("more")?"A":"B");
    if(m.type==="bar"){
      const [n,d]=q.answer.split("/").map(Number);
      expect(n*m.b).toBe(m.a*d);
      expect(q.choices.filter(c=>{const [n,d]=c.split("/").map(Number);return n*m.b===m.a*d;})).toHaveLength(1);
    }
  }
});
test("the second pass adapts independently for each skill",()=>{
  expect(["","1","10","10?","10?1","10?10","10?101","10?1010"].map(checkTier)).toEqual([1,1,1,1,2,0,0,2]);
  expect(question(level,0,1,"check/1/0")).not.toEqual(question(level,0,1,"check/2/0"));
});
test("challenge goes up in pairs and help resets the streak, always within bounds",()=>{
  expect(nextTier(0,"1!")).toBe(0);
  expect(nextTier(0,"1111")).toBe(2);
  expect(nextTier(2,"11")).toBe(2);
  expect(nextTier(1,"1h1")).toBe(0);
  expect(nextTier(2,"?0h")).toBe(0);
});
test("check, clues and daily sets resume per grade, preserve recommendations and rotate",()=>{
  const entries=add({},key,checkValue(1,"","0111?111"));
  const first=planFor(level,entries,day);
  expect(first.pick.index).toBe(0);
  expect(first.rows.map(r=>r.tier)).toEqual([0,2,2,2]);
  expect(planFor("grade1",entries,day).check.done).toBe(false);
  const clue=add(entries,roundKey(level,3),roundValue(1,1,2,"0!"));
  const row=planFor(level,clue,day).pick;
  expect([row.index,row.hinted,row.marks,row.tier]).toEqual([3,true,"0",1]);
  const done=add(entries,roundKey(level,0),roundValue(1,1,0,"hh?0"));
  expect(planFor(level,done,day).finished).toBe(1);
  expect(planFor(level,done,day).pick.index).toBe(1);
  const replay=add(done,roundKey(level,0),roundValue(1,2,0,"1",day),at+1);
  expect(planFor(level,replay,day).finished).toBe(1);
  expect(planFor(level,replay,day).pick.resume).toBe(true);
  expect(planFor(level,replay,dayOffset(day,1)).finished).toBe(0);
  const tomorrow=planFor(level,done,dayOffset(day,1));
  expect(tomorrow.finished).toBe(0);
  expect(tomorrow.pick.index).toBe(0);
});
test("a retake preserves the old baseline until done and starts fresh practice",()=>{
  const prior="1111?0?0";
  const entries=add({},roundKey(level,2),roundValue(1,1,1,"1!"));
  const midway=planFor(level,add(entries,key,checkValue(2,prior,"1")),day);
  expect(midway.check.baseline).toBe(prior);
  expect(midway.rows[2].hinted).toBe(true);
  const complete=planFor(level,add(entries,key,checkValue(2,prior,"1?100?01")),day);
  expect(complete.check.previous).toBe(prior);
  expect(complete.rows[2].hinted).toBe(false);
  expect(complete.pick.index).toBe(1);
});
test("guided help and completed lessons inform the next pick",()=>{
  const entries=add({},key,checkValue(1,"","11111111"));
  expect(planFor(level,entries,day,[skills[level][0].id]).pick.index).toBe(1);
  const guided=add(entries,studioKey(skills[level][3].id)+"finish","helped");
  expect(planFor(level,guided,day).pick.index).toBe(3);
});
test("journal rejects malformed keys, versions, hints, scores and oversized records",()=>{
  for(const bad of ["compass/constructor","compass/grade7","compass","compass/grade2/4",key+"/1/0",key+"/01"])
    expect(validEntry({key:bad,value:"1:1::1111",at})).toBe(false);
  for(const value of ["2:1::1","1:0::","1:1::h","1:2::111","1:1::111111111","1:1:11111111:0","1:1::"+"1".repeat(1000)])
    expect(validEntry({key,value,at})).toBe(false);
  for(const value of ["1:1:1:0:1:2026-02-31","1:0:1:0:1","1:1:0:0:1","1:1:1:4:1","1:1:1:1:!1","1:1:1:1:1111!","1:1:1:1:11111"])
    expect(validEntry({key:key+"/0",value,at})).toBe(false);
});
