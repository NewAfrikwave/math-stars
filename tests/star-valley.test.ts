import { expect, test } from "bun:test";
import { dayOffset, mergeJournal, validEntry, type Journal } from "../src/lib/explorer";
import { arcadeFor, decor, earned, hintKey, labFor, storyFor, valleyProgress, visitUpdates } from "../src/lib/star-valley";
import { crownKey, crownPuzzle, crownWeek } from "../src/lib/valley-crown";
import { wallet } from "../src/lib/classroom-pet";
import { readingKey } from "../src/lib/reading-placement";
import { builderStages } from "../src/components/game/explorer/builders";

const day="2026-12-16";
function write(entries:Journal,pairs:[string,string][]){
  const rows=pairs.map(([key,value])=>({key,value,at:100}));
  expect(rows.every(validEntry)).toBe(true);
  return mergeJournal(entries,rows);
}

test("a saved hint follows a resumed challenge, skips are ignored, replays never pay again",()=>{
  let entries:Journal={};
  const progress=()=>valleyProgress(entries,day,"grade2");
  for(const i of [2,0,3,1]){
    const start=progress().route[i];
    expect(visitUpdates(entries,start,1,false,progress().count)).toHaveLength(0);
    entries=write(entries,[[hintKey(start,0),"seen"]]);
    for(let j=0;j<start.rounds;j++){
      entries=write(entries,visitUpdates(entries,progress().route[i],j,false,progress().count));
      if(j===0)expect(progress().next?.id).toBe(start.id);
    }
    expect(entries[start.prefix+"0"].value).toBe("helped");
    expect(visitUpdates(entries,progress().route[i],0,false,progress().count)).toHaveLength(0);
    expect(earned(entries,"sky")).toBe(progress().count===4);
  }
  expect(progress().count).toBe(4);
  expect(valleyProgress(entries,dayOffset(day,1),"grade2").count).toBe(0);
  expect(decor.every(id=>earned(entries,id))).toBe(true);
  expect(wallet(0,entries).earned).toBe(0);
});

test("map entries validate dates, keys, level, choices and step boundaries",()=>{
  const ok=(key:string,value="solo")=>validEntry({key,value,at:1});
  for(const key of ["valley/2026-02-30/math/grade4/1","valley/"+day+"/reading/teams/2","valley/"+day+"/science/stories/0",
    "valley/"+day+"/__proto__/grade2/0","valley/"+day+"/math/grade2/02","crown/"+day+"/bogus","crown/"+day+"/grade3/x"])expect(ok(key)).toBe(false);
  expect(ok("cabin/gift/pilot","earned")).toBe(false);
  expect(ok("cabin/show/sky","no")).toBe(true);
  expect(ok("cabin/show/sky","earned")).toBe(false);
  expect(ok("purchase/bloom","6")).toBe(false);
});

test("reading band overrides math level without inheriting partial progress for another story",()=>{
  const start=valleyProgress({},day,"preschool").route[1];
  const saved=write({},[[start.prefix+"0","solo"],[readingKey,"stories"]]);
  expect(valleyProgress(saved,day,"preschool").route[1].step).toBe(0);
  expect(storyFor(day,"preschool",saved).id).toEqual(storyFor(day,"grade4",{}).id);
});

test("every grade has stable arcade rounds, answerable word problems and math boards",()=>{
  for(const level of ["preschool","kindergarten","grade1","grade2","grade3","grade4"] as const){
    const games=new Set<string>();
    for(let i=0;i<30;i++){
      const date=dayOffset(day,i);
      const arcade=arcadeFor(date,level);
      games.add(arcade.game.key);
      expect(arcade.questions).toEqual(arcadeFor(date,level).questions);
      const task=crownPuzzle(date,level);
      expect(new Set(task.choices).size).toBe(3);
      expect(task.choices).toContain(task.answer);
      const book=storyFor(date,level,{});
      expect(book.options).toContain(book.choices[0]);
      expect(book.lines[book.proof]).toBeTruthy();
      for(const stage of builderStages(level,i))expect(stage.build).toBeDefined();
    }
    expect(games.size).toBe(6);
  }
  expect(labFor(day).title).not.toBe(labFor(dayOffset(day,1)).title);
});

test("one bonus crown per calendar day even if grades change, reset on Monday",()=>{
  const entries=write({},[[crownKey(day,"grade1"),"solo"],[crownKey(day,"grade2"),"helped"]]);
  expect(crownWeek(entries,day).filter(d=>d.won)).toHaveLength(1);
  expect(crownWeek(entries,"2026-12-21").some(d=>d.won)).toBe(false);
});
