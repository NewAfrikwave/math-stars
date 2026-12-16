import { test } from "node:test";
import assert from "node:assert/strict";
import { KINDERGARTEN_CURRICULUM, KINDERGARTEN_LESSON_IDS, isLessonAvailable } from "../src/lib/kindergarten";
import { generateProblems, checkAnswer } from "../src/lib/generators";
import { domainsForLevel } from "../src/lib/rewards";
import { buildGradePack } from "../src/lib/offline/grade-packs";
import { readingCheck, readingKey, readingBand, recommendReading, suggestedBook, activityLevel } from "../src/lib/reading-placement";
import { mergeJournal, validEntry, dayOffset, type Journal } from "../src/lib/explorer";
import { parseRecall, recordRecall, reviewPlan } from "../src/lib/retention";

test("kindergarten has five independent starting points and ten unique lessons across app and offline pack",()=>{
  assert.equal(KINDERGARTEN_CURRICULUM.length,5);
  assert.equal(new Set(KINDERGARTEN_LESSON_IDS).size,10);
  assert.equal(domainsForLevel("kindergarten"),KINDERGARTEN_CURRICULUM);
  assert.deepEqual(buildGradePack("kindergarten").lessons.map(l=>l.id),KINDERGARTEN_LESSON_IDS);
  assert.equal(isLessonAvailable("unrelated",()=>true),false);
  for(const {lessons:[first,second]} of KINDERGARTEN_CURRICULUM){
    assert.ok(isLessonAvailable(first.id,()=>false));
    assert.ok(!isLessonAvailable(second.id,()=>false));
    assert.ok(isLessonAvailable(second.id,id=>id===first.id));
  }
});

test("kindergarten visuals, answers, hints and controls agree across number ranges",()=>{
  for(const domain of KINDERGARTEN_CURRICULUM) for(const lesson of domain.lessons){
    const problems=generateProblems(lesson,100);
    assert.equal(new Set(problems.map(p=>p.id)).size,100);
    for(const problem of problems){
      assert.ok(problem.answerType==="multiple-choice" && problem.hint && problem.visual && problem.explanation);
      assert.equal(new Set(problem.choices).size,problem.choices.length);
      const answer=problem.choices[problem.correctIndex];
      assert.ok(answer && checkAnswer(problem,problem.correctIndex));
      assert.equal(problem.choices.filter((_,i)=>checkAnswer(problem,i)).length,1);
      const v=problem.visual;
      if(v.kind==="count-row"){
        const removed=Number(problem.prompt.match(/away (\d+)/)?.[1]??0);
        assert.equal(+answer,lesson.id==="k-complete"?10-v.count:v.count-removed);
      }
      if(v.kind==="number-card") assert.equal(+answer,v.value+1);
      if(v.kind==="number-blocks") assert.equal(+answer,v.value);
      if(v.kind==="compare-rows"){
        const a=v.leftCount,b=v.rightCount;
        if(lesson.id==="k-join") assert.equal(+answer,a+b);
        if(lesson.id==="k-less") assert.equal(+answer,Math.min(a,b));
        if(lesson.id==="k-more") assert.equal(answer,a===b?"Same amount":a>b?"Apples":"Pears");
      }
      if(v.kind==="size-shapes") assert.equal(answer,(v.shapes[0].size>v.shapes[1].size)===problem.prompt.includes("taller")?"Left":"Right");
      if(v.kind==="shape") assert.equal(+answer,({circle:0,square:4,rectangle:4,hexagon:6,triangle:3} as Record<string,number>)[v.shape]);
    }
  }
});

test("a separate, reversible reading placement changes book suggestions without changing math",()=>{
  const right=readingCheck.map(q=>q.answer);
  assert.equal(recommendReading(right),"stories");
  assert.equal(recommendReading([-1,...right.slice(1)]),"vowels");
  assert.equal(recommendReading([...right.slice(0,5),-1]),"teams");
  const entry={key:readingKey,value:"teams",at:10};
  assert.ok(validEntry(entry));
  assert.equal(validEntry({...entry,value:"unlisted"}),false);
  const entries=mergeJournal({},[entry]);
  assert.equal(readingBand(entries),"teams");
  assert.equal(activityLevel("kindergarten","sounds",entries),"grade3");
  assert.equal(activityLevel("kindergarten","build",entries),"kindergarten");
  assert.equal(activityLevel("grade4","read",entries),"grade1");
  assert.ok(suggestedBook(entries)?.tiles.includes("sh"));
  const reset=mergeJournal(entries,[{...entry,at:11,value:"auto"}]);
  assert.equal(activityLevel("grade4","read",reset),"grade4");
  assert.equal(suggestedBook(reset)?.id,"cat-mat");
});

test("spaced checks grow from three days to a month, shorten after help and do not cross grades",()=>{
  const dates={"k-count":"2025-12-31T12:00:00","g1-add-to-10":"2025-12-01T12:00:00"};
  let entries:Journal={};
  const next=()=>reviewPlan("kindergarten",dates,entries)[0];
  assert.equal(reviewPlan("kindergarten",dates,entries).length,1);
  assert.equal(next().due,"2026-01-03");
  assert.throws(()=>recordRecall(next(),"2026-01-02","solo"));
  for(const [outcome,interval] of [["solo",7],["solo",14],["solo",30],["solo",30],["hint",1],["miss",1],["solo",3]] as const){
    const day=next().due;
    const [key,value]=recordRecall(next(),day,outcome);
    const entry={key,value,at:Date.parse(day+"T12:00:00")};
    assert.ok(validEntry(entry));
    assert.ok(!validEntry({...entry,key:"recall/unlisted"}));
    entries=mergeJournal(entries,[entry,entry]);
    assert.equal(next().due,dayOffset(day,interval));
  }
  assert.equal(next().previous?.checks,7);
  assert.equal(Object.keys(entries).length,1);
  assert.equal(parseRecall("2026-02-31|solo|3|7|1"),undefined);
  assert.equal(parseRecall("2026-02-01|miss|3|30|1"),undefined);
  assert.equal(reviewPlan("kindergarten",{},entries).length,0);
});
