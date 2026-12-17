import { expect, test } from "bun:test";
import { mergeJournal, validEntry, type Journal } from "../src/lib/explorer";
import { checkKey, checkValue, skills } from "../src/lib/skill-compass";
import { boardKey, encodeBoard, step } from "../src/lib/workshop";
import type { Level } from "../src/lib/types";
import {
  boatAt, completeStep, encodeVoyage, glow, nextClue, nextVoyage, puzzle,
  puzzleMove, voyageKey, voyageLog, voyageQuestion, type Voyage
} from "../src/lib/lantern-voyage";
const levels=Object.keys(skills) as Level[];
const day="2026-12-17";
const start:Voyage={skill:0,tier:1,marks:"",help:false,trail:""};
const at=Date.now();
function save(entries:Journal,key:string,value:string){
  const entry={key,value,at:(entries[key]?.at??at)+1};
  expect(validEntry(entry)).toBe(true);
  return mergeJournal(entries,[entry]);
}

test("all six voyages are solvable, resume after each move and cover four different skills",()=>{
  for(const level of levels){
    let entries:Journal={};
    const visits=new Set<number>();
    for(let i=0;i<4;i++){
      const task=puzzle(level,i);
      const key=voyageKey(level,i);
      let v=nextVoyage(level,entries,day,[])!;
      visits.add(v.skill);
      expect(v.marks).toBe("");
      for(let j=0;j<2;j++){
        const q=voyageQuestion(level,i,v);
        expect(q.choices).toContain(q.answer);
        expect(q.hint).toBeTruthy();
        v=completeStep(v);
        entries=save(entries,key,encodeVoyage(v));
        expect(nextVoyage(level,entries,day,[])).toEqual(v);
      }
      let solution="";
      if(task.kind==="gems"){
        for(let mask=1;mask<2**task.gems.length;mask++){
          const code=task.gems.map((_,j)=>mask&(1<<j)?j:"").join("");
          if(glow(task.gems,code)===task.goal)solution=code;
        }
      }else solution=task.solution;
      expect(solution.length).toBeGreaterThan(1);
      for(const digit of solution){
        expect(nextClue(task,v.trail)).not.toContain("undefined");
        expect(voyageLog(level,entries).count).toBe(i);
        v=puzzleMove(task,v,Number(digit));
        entries=save(entries,key,encodeVoyage(v));
        expect(voyageLog(level,entries).played[i]).toEqual(v);
      }
      expect(v.marks).toBe("sss");
      expect(voyageLog(level,entries).count).toBe(i+1);
      expect(completeStep(v)).toEqual(v);
    }
    expect(visits.size).toBe(4);
    expect(nextVoyage(level,entries,day,[])).toBeUndefined();
  }
});
test("the last route stays in bounds and reaches the lighthouse on the last move",()=>{
  for(const level of levels){
    const p=puzzle(level,3);
    if(p.kind!=="sail")throw Error("missing chart");
    for(let i=0;i<=p.solution.length;i++){
      const pos=boatAt(p.size,p.solution.slice(0,i));
      expect(Math.min(pos.x,pos.y)).toBeGreaterThanOrEqual(0);
      expect(Math.max(pos.x,pos.y)).toBeLessThan(p.size);
      expect(pos.x===p.size-1 && pos.y===0).toBe(i===p.solution.length);
    }
  }
});
test("Compass and workshop evidence choose an unused skill, with the saved skill and level stable through a retake",()=>{
  const grade="grade2";
  const focus=skills[grade][2];
  const coached=save({},boardKey(focus.id),encodeBoard(step(focus,5,"guided")));
  expect(nextVoyage(grade,coached,day,[])).toMatchObject({skill:2,tier:0});
  const result=save({},checkKey(grade),checkValue(1,"","10111011"));
  const chosen=nextVoyage(grade,result,day,[])!;
  expect(chosen).toMatchObject({skill:1,tier:0});
  const saved=save(result,voyageKey(grade,0),encodeVoyage(chosen));
  const retake=save(saved,checkKey(grade),checkValue(2,"10111011","11011101"));
  expect(nextVoyage(grade,retake,day,[])).toEqual(chosen);
  const done=save(retake,voyageKey(grade,0),encodeVoyage({...chosen,marks:"shh"}));
  expect(nextVoyage(grade,done,day,[])).toMatchObject({skill:2,tier:0});
  expect(voyageLog("grade1",done).count).toBe(0);
});
test("help changes question two and is carried through a retry without skipping a move",()=>{
  const level="kindergarten";
  const helped=completeStep({...start,help:true});
  expect(helped.marks).toBe("h");
  expect(helped.help).toBe(false);
  expect(voyageQuestion(level,0,helped)).not.toEqual(voyageQuestion(level,0,completeStep(start)));
  const p=puzzle(level,0);
  const wrong=puzzleMove(p,completeStep(helped),0);
  expect(wrong).toMatchObject({trail:"",help:true});
  const result=[1,3,0,2].reduce((v,n)=>puzzleMove(p,v,n),wrong);
  expect(result.marks).toBe("hsh");
});
test("crystals can be toggled and added in either order",()=>{
  const p=puzzle("kindergarten",2);
  const v={...start,marks:"ss"};
  expect(puzzleMove(p,puzzleMove(p,v,0),0)).toEqual(v);
  for(const [a,b] of [[1,0],[0,1]])expect(puzzleMove(p,puzzleMove(p,v,a),b).marks).toBe("sss");
});
test("journal rejects malformed records, unsolved shortcuts and impossible moves",()=>{
  const key=voyageKey("kindergarten",0);
  for(const value of ["1:4:0::0:","1:0:3:ss:0:","2:0:1:ss:0:","1:0:0:s:0:1","1:0:0:ss:1:0","1:0:1:ss:1:1302","1:0:0:sss:1:","1:0:0:ssss:0:","1:0:0:ss:0:111111111"]){
    expect(validEntry({key,value,at})).toBe(false);
  }
  for(const bad of ["voyage/constructor/0",key+"/pin","voyage/grade3/4","voyage/grade2","voyage/grade7/1"])
    expect(validEntry({key:bad,value:encodeVoyage(start),at})).toBe(false);
  const duplicate=encodeVoyage({...start,marks:"sss"});
  const orphan=save({},"voyage/grade1/1",duplicate);
  expect(voyageLog("grade1",orphan).count).toBe(0);
  const first=save(orphan,"voyage/grade1/0",duplicate);
  expect(voyageLog("grade1",first).count).toBe(1);
});
