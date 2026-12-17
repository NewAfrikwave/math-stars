import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { advance, comparePrediction, discovery, empty, encode, labKey, labs, question, readLab, stations } from "../src/lib/science-academy";
import { mergeJournal, validEntry, type Journal } from "../src/lib/explorer";
import { OFFLINE_LEVELS, buildGradePack } from "../src/lib/offline/grade-packs";

const at=Date.now();
const level="grade2";
function note(index:number,value:string){
  return {key:labKey(level,labs[index]),value,at:at+index};
}

test("each science station has two labs, three question bands and offline art",()=>{
  expect(new Set(labs.map(l=>l.id)).size).toBe(8);
  expect(existsSync("public/science.webp")).toBe(true);
  for(const grade of OFFLINE_LEVELS){
    expect(buildGradePack(grade).assets).toContain("/science.webp");
    for(const lab of labs){
      const q=question(lab,grade);
      expect(q.choices.filter(c=>c===q.answer)).toHaveLength(1);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices).toHaveLength(["preschool","kindergarten"].includes(grade)?2:3);
      expect(lab.trials[0]).not.toBe(lab.trials[1]);
      expect(new Set(OFFLINE_LEVELS.map(g=>question(lab,g).prompt)).size).toBe(3);
    }
  }
  for(let i=0;i<stations.length;i++)expect(labs.filter(l=>l.station===i)).toHaveLength(2);
});

test("a guess alone cannot earn credit and both trials must be distinct",()=>{
  for(const choice of [0,1] as const){
    const guess=advance(empty,choice);
    const once=advance(guess,choice);
    expect(advance(once,choice)).toEqual(once);
    for(const state of [empty,guess,once]){
      expect(advance(state,"finish")).toEqual(state);
      expect(advance(state,"help")).toEqual(state);
    }
    const both=advance(once,choice===0?1:0);
    expect(both.tested).toBe(3);
    expect(both.prediction).toBe(choice);
    const solo=advance(both,"finish");
    expect(solo.help).toBe(false);
    expect(advance(solo,"help")).toEqual(solo);
    const supported=advance(advance(both,"help"),"finish");
    expect(supported.help).toBe(true);
    expect(supported.done).toBe(true);
  }
});

test("each valid checkpoint round trips in both test orders, across every grade",()=>{
  for(const grade of OFFLINE_LEVELS)for(const lab of labs)for(const choice of [0,1] as const){
    const key=labKey(grade,lab);
    const guess=advance(empty,choice);
    const a=advance(guess,0),b=advance(guess,1);
    const both=advance(a,1);
    expect(both).toEqual(advance(b,0));
    const clue=advance(both,"help");
    for(const state of [guess,a,b,both,clue,advance(clue,"finish"),advance(both,"finish")]){
      const entry={key,value:encode(state),at};
      expect(validEntry(entry)).toBe(true);
      expect(readLab({[key]:entry},grade,lab)).toEqual(state);
    }
  }
});

test("science journal rejects malformed, unknown and impossible states",()=>{
  for(const value of ["","13s ","23h","03z","00s","02c","04p","-1","03ss","13h\n","constructor"])
    expect(validEntry(note(0,value))).toBe(false);
  for(const key of ["science","science/grade5/jump","science/grade2/toString","science/grade2/spin/bonus","science/grade2/"])
    expect(validEntry({key,value:"13h",at})).toBe(false);
});

test("last started lab comes first and finishing all labs unlocks all badges",()=>{
  let entries:Journal=mergeJournal({},[note(1,"01p"),note(4,"12p")]);
  expect(discovery(entries,level).next?.lab).toBe(labs[4]);
  labs.forEach((lab,i)=>{
    const e=note(i,i%2?"13h":"03s");
    entries=mergeJournal(entries,[{...e,at:at+100+i},e]);
    const summary=discovery(entries,level);
    expect(summary.count).toBe(i+1);
    expect(summary.badges).toBe(Math.floor((i+1)/2));
  });
  expect(discovery(entries,level).next).toBeUndefined();
  expect(discovery(entries,"grade1").count).toBe(0);
  expect(discovery(entries,"grade1").next?.lab).toBe(labs[0]);
});

test("prediction feedback compares each guess to the observed outcome",()=>{
  for(const lab of labs){
    for(const i of [0,1] as const){
      const feedback=comparePrediction(lab,i);
      expect(feedback).toContain(lab.results[lab.outcome]);
      expect(feedback.startsWith("Your prediction matched!")).toBe(i===lab.outcome);
    }
  }
});
