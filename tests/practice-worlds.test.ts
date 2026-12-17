import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceWorld, encodeWorld, worldKey, worldProgress, worldTask, type World } from "../src/lib/practice-worlds";
import { mergeJournal, validEntry } from "../src/lib/explorer";
import { characterRewards, readCharacter, starter } from "../src/lib/explorer-character";
import type { Level } from "../src/lib/types";

const grades:Level[]=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
const worlds:World[]=["grove","sky"];
const fresh=worldProgress({},"grade2","sky");
const entry=(key:string,value:string,at=1)=>({key,value,at});

test("the illustrated groups and number line agree with one unique choice at every grade and pace",()=>{
  for(const level of grades)for(const world of worlds)for(const pace of [0,1,2])for(let solved=0;solved<60;solved++){
    const state={...fresh,pace,solved};
    const question=worldTask(world,level,state);
    const example=worldTask(world,level,state,true);
    assert.notDeepEqual(example.values,question.values);
    for(const demo of [true,false]){
      const q=worldTask(world,level,state,demo);
      assert.ok(q.steps>=2 && q.steps<=6);
      assert.equal(q.choices.length,3);
      assert.equal(new Set(q.choices).size,3);
      assert.ok(q.choices.every(n=>Number(n)>=0 && Number.isFinite(Number(n))));
      assert.ok(q.choices.includes(q.answer));
      assert.equal(q.values.length,q.steps+1);
      if(world==="grove"){
        assert.ok(q.group>=1 && q.group<=9);
        assert.equal(Number(q.values.at(-1)),q.steps*q.group);
        assert.equal(Number(q.answer),level==="grade4"?q.group:q.steps*q.group);
      }else{
        const scale=level==="grade4"?10:1;
        assert.equal(q.answer,q.values.at(-1));
        for(let i=1;i<q.values.length;i++){
          assert.equal(Math.round(scale*(Number(q.values[i])-Number(q.values[i-1]))),q.group);
        }
      }
    }
  }
});

test("only two consecutive independent solves raise difficulty and help is reversible",()=>{
  const once=advanceWorld(fresh);
  assert.equal(once.pace,1);
  const twice=advanceWorld(once);
  assert.equal(twice.pace,2);
  const retry=advanceWorld({...twice,help:true});
  assert.deepEqual(retry,{solved:3,streak:0,pace:1,help:false,recent:"SSH"});
  const easier=advanceWorld({...retry,help:true});
  assert.equal(easier.recent,"H");
  assert.equal(easier.pace,0);
  assert.equal(advanceWorld({...easier,help:true}).pace,0);
  assert.equal(advanceWorld(advanceWorld(easier)).pace,1);
  assert.equal(advanceWorld(advanceWorld(twice)).pace,2);
});

test("assistance and completed puzzles survive reload independently by grade and world",()=>{
  const key=worldKey("grade2","sky");
  const progress={...advanceWorld(fresh),help:true};
  const saved=entry(key,encodeWorld(progress),3);
  assert.ok(validEntry(saved));
  const journal=mergeJournal({},[saved,entry(key,encodeWorld(fresh),2)]);
  assert.deepEqual(worldProgress(journal,"grade2","sky"),progress);
  assert.deepEqual(worldProgress(journal,"grade2","grove"),fresh);
  assert.deepEqual(worldProgress(journal,"grade3","sky"),fresh);
  for(const invalid of ["","3|1|0|0|S","1|1|1|0|H","3|4|0|1|SSH","-1|0|0|0|","3|1|0|0|SSS|1"])
    assert.ok(!validEntry(entry(key,invalid)));
  for(const invalid of ["world/grade5/sky","world/grade2/prototype","world/grade2/sky/extra"])
    assert.ok(!validEntry(entry(invalid,saved.value)));
});

test("two distinct world stickers unlock the scarf and each can be displayed",()=>{
  const one=entry("stamp/grove","earned");
  const both=mergeJournal({},[entry("character/gear","aurora"),one,one]);
  assert.equal(readCharacter(both,0).gear,starter.gear);
  assert.ok(!characterRewards(both,0).aurora.available);
  const unlocked=mergeJournal(both,[entry("stamp/sky","earned")]);
  assert.equal(readCharacter(unlocked,0).gear,"aurora");
  for(const id of worlds){
    assert.ok(validEntry(entry("stamp/"+id,"earned")));
    assert.ok(validEntry(entry("slot/0",id)));
  }
});
