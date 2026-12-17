import { expect, test } from "bun:test";
import { validEntry, mergeJournal } from "../src/lib/explorer";
import { skills } from "../src/lib/skill-compass";
import { activity, adjust, feedback, step, boardKey, encodeBoard, readBoard, suggestedBoard, type BoardState } from "../src/lib/workshop";

const all=Object.values(skills).flat();
const at=Date.now();

test("each of 24 skills has a worked example and two achievable, distinct builds",()=>{
  expect(all.length).toBe(24);
  for(const focus of all){
    const prompts=new Set<string>();
    for(const part of [0,1,2]){
      const task=activity(focus,part);
      prompts.add(task.ask);
      expect(feedback(task,task.start)).not.toBe("");
      let model=task.start;
      for(const [i,control] of task.controls.entries()){
        expect(task.target[i]).toBeGreaterThanOrEqual(control.min);
        expect(task.target[i]).toBeLessThanOrEqual(control.max);
        model=adjust(task,model,i,task.target[i]);
      }
      expect(feedback(task,model)).toBe("");
      expect(model).toEqual(task.target);
      expect(task.hint.length).toBeGreaterThan(5);
    }
    expect(prompts.size).toBe(3);
  }
});
test("all finished models express the numbers in the prompt",()=>{
  for(const focus of all)for(const part of [0,1,2]){
    const {a,b,target:[x,y,z]}=activity(focus,part);
    switch(focus.kind){
      case "fraction":case "equivalent":
        expect(x*a).toBe(y*b);
        expect(y).toBeLessThan(x);
        if(focus.kind==="equivalent")expect(x).toBe(2*b);
        break;
      case "place":expect(z*100+y*10+x).toBe(a);break;
      case "groups":case "area":case "share":
        expect(x).toBe(a);
        expect(x*(10*z+y)).toBe(a*b);break;
      case "subtract":expect(a-x).toBe(a-b);expect(x).toBeLessThan(a);break;
      case "add":case "compare":expect([x,y]).toEqual([a,b]);break;
      default:expect(x).toBe(a);
    }
  }
});
test("changing partitions never leaves too many filled pieces",()=>{
  const task=activity(skills.grade4[2],2);
  expect(adjust(task,task.target,0,3)).toEqual([3,3,0]);
  expect(adjust(task,task.target,1,100)).toEqual([8,8,0]);
  expect(adjust(task,task.target,1,-2)).toEqual([8,0,0]);
});
test("steps, independent work, previous completions and support flags survive reload",()=>{
  for(const f of all)for(let stage=0;stage<6;stage++){
    const state:BoardState=step(f,stage,stage===5?"solo":"guided");
    if(stage===3||stage===4){
      state.pieces=activity(f,stage-2).target;
      state.help=true;
    }
    const entry={key:boardKey(f.id),value:encodeBoard(state),at};
    expect(validEntry(entry)).toBe(true);
    expect(readBoard(f,mergeJournal({},[entry]))).toEqual(state);
  }
});
test("invalid models, prompts, skills and completion flags cannot enter the journal",()=>{
  for(const value of ["1:4:4:7:0:0:none","1:4:8:0:1:0:none","1:3:1:0:0:1:none","1:4:08:0:0:1:none","1:5:8:6:0:0:none","1:5:8:6:0:1:solo","1:6:8:6:0:0:solo","1:4:8:6:0:0:stars","9".repeat(1000)]){
    expect(validEntry({key:"workshop/g4-equiv-frac",value,at})).toBe(false);
  }
  for(const key of ["workshop","workshop/constructor","workshop/k-count/finish","workshop/k-next"])
    expect(validEntry({key,value:"1:0:0:0:0:0:none",at})).toBe(false);
});
test("an unfinished board takes precedence over a Compass pick within its grade",()=>{
  const entry=(i:number,stage:number,time:number)=>{
    const f=skills.grade1[i];
    return {key:boardKey(f.id),value:encodeBoard(step(f,stage,stage===5?"solo":"none")),at:time};
  };
  const entries=mergeJournal({},[entry(3,3,at-1),entry(2,4,at),entry(2,1,at-10)]);
  expect(suggestedBoard("grade1",entries,0)).toBe(2);
  expect(suggestedBoard("grade2",entries,1)).toBe(1);
  expect(suggestedBoard("grade1",mergeJournal({},[entry(1,5,at)]),1)).toBe(0);
});
