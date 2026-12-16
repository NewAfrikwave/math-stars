import { test } from "node:test";
import assert from "node:assert/strict";
import { mathPath, readingPath, restrictToGrade, restorePath } from "../src/lib/learning-paths";
import { domainsForLevel } from "../src/lib/rewards";
import { bookKey, bookSets, pages } from "../src/lib/decodable-books";
import { readingKey, suggestedBook } from "../src/lib/reading-placement";
import { type Journal, mergeJournal } from "../src/lib/explorer";
import { stages } from "../src/components/game/explorer/activities";

const grades=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
const entry=(key:string,value="done")=>({key,value,at:42});

test("every grade walks the full path without skips, with a home activity in every unit",()=>{
  let links=0,lessons=0;
  for(const level of grades){
    const all=domainsForLevel(level).flatMap(domain=>domain.lessons);
    const completed:string[]=[];
    for(const [index,lesson] of all.entries()){
      const progress=restorePath(level,{completed,started:[]});
      const path=mathPath(level,progress);
      assert.equal(path.total,all.length);
      assert.equal(path.done,index);
      assert.equal(path.next?.id,lesson.id);
      assert.ok(path.current?.tip);
      assert.ok(!path.next?.lockedBy);
      if(path.next?.game){
        links++;
        assert.ok(stages(path.next.game,level,1).length>0);
      }
      completed.push(lesson.id);
    }
    lessons+=all.length;
    const path=mathPath(level,restorePath(level,{completed,started:[]}));
    assert.equal(path.next,undefined);
    assert.equal(path.upcoming,undefined);
    assert.equal(path.done,path.total);
  }
  assert.equal(lessons,117);
  assert.equal(links,20);
});

test("family math totals stay within grade and saved practice wins even during a replay",()=>{
  const rows=[{lessonId:"k-count"},{lessonId:"ps-count-1-5"},{lessonId:"unlisted"}];
  assert.deepEqual(restrictToGrade("kindergarten",rows),[rows[0]]);
  const progress=restorePath("kindergarten",{completed:rows.map(row=>row.lessonId),started:["k-join"]});
  const path=mathPath("kindergarten",progress,"k-count");
  assert.equal(path.done,1);
  assert.ok(path.next?.done && path.next.resume);
  assert.equal(path.next?.id,"k-count");
  assert.equal(path.units[0].steps[1].lockedBy,undefined);
  assert.equal(path.units[1].steps[1].lockedBy,path.units[1].steps[0].title);
  assert.equal(mathPath("kindergarten",progress,"ps-count-1-5").next?.id,"k-join");
});

test("reading starts at the selected band, resumes mid-story and counts evidence once",()=>{
  for(const [value,unit] of [["vowels","short-a"],["teams","sh"],["stories","ai"]]){
    const journal=mergeJournal({},[entry(readingKey,value)]);
    const initial=readingPath(journal);
    assert.equal(initial.current?.id,unit);
    assert.equal(initial.total,30);
    assert.equal(initial.next?.id,suggestedBook(journal)?.id);
    const started=mergeJournal(journal,[entry(bookKey("lid","word")),entry(bookKey("lid","meaning"))]);
    const resume=readingPath(started);
    assert.equal(resume.next?.id,"lid");
    assert.ok(resume.next?.resume);
    assert.equal(resume.done,0);
    const done=entry(bookKey("lid","evidence"));
    const finished=readingPath(mergeJournal(started,[done,done]));
    assert.equal(finished.done,1);
    assert.equal(finished.current?.id,unit);
  }
});

test("a complete bookshelf has no outstanding recommendation",()=>{
  const entries:Journal=mergeJournal({},bookSets.flatMap(set=>set.books.flatMap(book=>pages.map(page=>entry(bookKey(book.id,page))))));
  const path=readingPath(entries);
  assert.equal(path.done,30);
  assert.equal(path.current,undefined);
  assert.equal(path.next,undefined);
});
