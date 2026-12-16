import { test } from "node:test";
import assert from "node:assert/strict";
import {
  builderSkill, dailyPath, dayOffset, independentAfterHelp, mergeJournal, outcomes,
  pathProgress, practiceWeek, validEntry, type Entry,
} from "../src/lib/explorer";
import { stages } from "../src/components/game/explorer/activities";
import { characterRewards } from "../src/lib/explorer-character";

const levels=["preschool","grade1","grade2","grade3","grade4"];
const day="2026-01-02";
const event=(key:string,at:number,value="seen"):Entry=>({key,at,value});

test("each grade rotates through math and discovery with a stable plan within the day",()=>{
  for(const level of levels) {
    const math=new Set<string>(), discovery=new Set<string>();
    for(let i=0;i<14;i++) {
      const date=dayOffset(day,i);
      const path=dailyPath(level,{},date);
      assert.equal(new Set(path).size,3);
      math.add(path[1]);
      discovery.add(path[2]);
      const entries=mergeJournal({},[event("skill/"+date+"/"+builderSkill(level)+"/hint",1)]);
      assert.deepEqual(dailyPath(level,entries,date),path);
    }
    assert.ok(math.has("build"));
    assert.equal(math.size,level==="preschool" || level==="grade1"?3:4);
    assert.equal(discovery.size,3);
    if(level==="preschool" || level==="grade1") assert.ok(!math.has("trade") && !math.has("round"));
  }
});

test("only recent, grade-appropriate evidence of need changes tomorrow's skill",()=>{
  for(const level of levels) {
    const skill=builderSkill(level);
    const date=[day,dayOffset(day,1)].find(d=>dailyPath(level,{},d)[1]!=="build")!;
    const previous="skill/"+dayOffset(date,-1)+"/"+skill+"/";
    const baseline=dailyPath(level,{},date);
    const events=[event(previous+"guided",4),event("skill/"+dayOffset(date,-8)+"/"+skill+"/hint",2)];
    assert.deepEqual(dailyPath(level,mergeJournal({},events),date),baseline);
    events.push(event(previous+"helped",3));
    assert.equal(dailyPath(level,mergeJournal({},events),date)[1],"build");
    events.push(event(previous+"solo",5));
    assert.equal(dailyPath(level,mergeJournal({},events),date)[1],baseline[1]);
    assert.ok(events.every(validEntry));
  }
});

test("order-independent syncing keeps actual attempts ahead of guided examples",()=>{
  const prefix="skill/2026-01-01/equivalent/";
  const entries=[event(prefix+"guided",5),event(prefix+"helped",1),event(prefix+"solo",3)];
  for(const list of [entries,[...entries].reverse()]) {
    const journal=mergeJournal({},list);
    assert.equal(outcomes(journal).equivalent.kind,"solo");
    assert.ok(independentAfterHelp(journal,day).has("equivalent"));
    assert.equal(independentAfterHelp(journal,"2026-01-08").size,0);
    assert.equal(independentAfterHelp(mergeJournal(journal,[event(prefix+"hint",7)]),day).size,0);
  }
  assert.equal(validEntry(event(prefix+"unknown",4)),false);
});

test("resume an unfinished stop first, earn a crown, ignore repeats and start fresh tomorrow",()=>{
  const paths=dailyPath("grade3",{},day);
  const start=event("step/"+day+"/"+paths[2]+"/0",1,"done");
  const partial=mergeJournal({},[start]);
  assert.equal(pathProgress("grade3",partial,day).next?.trail,paths[2]);
  const earned=paths.flatMap(id=>[event("finish/"+day+"/"+id,2,"done"),event("stamp/"+id,2,"earned")]);
  assert.ok([start,...earned].every(validEntry));
  const entries=mergeJournal(partial,[...earned,...earned]);
  const path=pathProgress("grade3",entries,day);
  assert.equal(path.next,undefined);
  assert.equal(path.completed,3);
  assert.equal(pathProgress("grade3",entries,dayOffset(day,1)).completed,0);
  assert.ok(characterRewards(entries,0).crown.available);
  assert.deepEqual(practiceWeek(entries,day).map(d=>d.activities),[0,0,0,0,0,0,3]);
  assert.equal(practiceWeek(entries,day)[0].date,"2025-12-27");
  assert.equal(dayOffset("2024-03-01",-1),"2024-02-29");
});

test("Star builders always has an attainable answer, a model, and new independent practice",()=>{
  for(const level of levels) for(let seed=0;seed<90;seed++) {
    const steps=stages("build",level,seed);
    assert.deepEqual(steps.map(s=>s.guided),[true,false,false]);
    for(const [i,stage] of steps.entries()) {
      const model=stage.build;
      assert.ok(model);
      assert.equal(stage.skill,builderSkill(level));
      const answer=Number(stage.answer);
      assert.ok(Number.isInteger(answer) && answer>0);
      if(model.type==="frame") {
        assert.equal(model.filled+answer,model.target);
        assert.ok(model.target<=model.size);
        assert.equal(model.size,level==="preschool"?5:level==="grade1"?10:20);
      } else {
        assert.equal(answer*model.parts,model.size*model.reference);
        assert.ok(answer<model.size);
        if(level==="grade4") assert.equal(i===2?model.parts/model.size:model.size/model.parts,2);
      }
      if(i>0) assert.notEqual(stage.prompt,stages("build",level,seed+5)[i].prompt);
    }
  }
});


test("grade-specific number ranges stay consistent with the visual models",()=>{
  for(let seed=0;seed<12;seed++) {
    const [jump]=stages("trade","grade2",seed);
    const [origin,a,b,c]=jump.prompt.match(/\d+/g)!.map(Number);
    assert.ok(origin<100);
    assert.equal(origin-a-b-c,Number(jump.answer));
    const transfer=stages("trade","grade4",seed)[3];
    const [start,take]=transfer.prompt.match(/\d+/g)!.map(Number);
    assert.ok(take>=100);
    assert.equal(start-take,Number(transfer.answer));
    const groups=stages("groups","grade4",seed);
    assert.equal(groups[0].points!*groups[1].points!,Number(groups[2].answer));
    for(const stage of stages("sum","grade2",seed)) {
      assert.equal(stage.scene!.model.counts!.reduce((a,b)=>a+b),Number(stage.answer));
      assert.ok(Number(stage.answer)>10);
    }
    for(const level of ["grade3","grade4"]) for(const stage of stages("round",level,seed)) {
      const unit=level==="grade4"?100:10;
      const n=Number(stage.scene!.model.labels![3]);
      assert.equal(Number(stage.answer),Math.round(n/unit)*unit);
      assert.equal(stage.choices![stage.scene!.after!.position!],stage.answer);
    }
  }
});
