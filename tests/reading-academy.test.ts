import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import {
  answerMark, blank, bookmark, challenge, checks, definition, done, encodeMark, familyTip, favoriteKey, localBand,
  phonics, pickStory, soundLessons, stories, storyKey, validLibrary, wordChallenge, wordKey, wordRound, words
} from "../src/lib/reading-academy";
import { bookKey } from "../src/lib/decodable-books";
import { mergeJournal, validEntry, type Journal } from "../src/lib/explorer";
import { readingKey } from "../src/lib/reading-placement";
import { buildGradePack } from "../src/lib/offline/grade-packs";

const at=Date.now();
function add(entries:Journal,key:string,value:string,time=at){
  const entry={key,value,at:time};
  expect(validEntry(entry)).toBe(true);
  return mergeJournal(entries,[entry]);
}
test("the illustrated books and phonics shelf have distinct identities and grade pack art",()=>{
  expect(stories.length).toBe(6);
  expect(phonics.length).toBe(30);
  const ids=[...stories,...phonics.map(p=>p.book)].map(b=>b.id);
  expect(new Set(ids).size).toBe(36);
  for(const id of ids)expect(validLibrary(favoriteKey(id).split("/"),"yes")).toBe(true);
  for(const b of stories){
    expect(b.pages).toHaveLength(4);
    expect(b.art).toHaveLength(4);
    expect(b.pages.every(lines=>lines.length>=2)).toBe(true);
    const path="/reading/"+b.id+".webp";
    expect(existsSync("public"+path)).toBe(true);
    expect(buildGradePack("kindergarten").assets).toContain(path);
  }
});
test("every game has a unique answer, a clue and evidence quoted from the same story",()=>{
  for(const b of stories){
    const lesson=soundLessons[b.id];
    expect(b.pages.flat().join(" ").toLowerCase()).toContain(lesson.word);
    expect(lesson.word).toContain(lesson.part);
    expect(lesson.example).toContain(lesson.part);
    for(let i=0;i<checks.length;i++){
      const task=challenge(b,i);
      expect(task.options.filter(x=>x===task.answer)).toHaveLength(1);
      expect(new Set(task.options).size).toBe(task.options.length);
      expect(task.clue).toBeTruthy();
      expect(task.why).toBeTruthy();
      if(i===3)expect(b.pages[b.evidence[0]][b.evidence[1]]).toBe(task.answer);
    }
  }
});
test("saved page, support and completion survive reload without affecting math or phonics",()=>{
  const {id}=stories[0];
  let entries=add({},storyKey(id),"1:2::0");
  expect(bookmark(id,entries).page).toBe(2);
  expect(answerMark(blank)).toEqual(blank);
  entries=add(entries,storyKey(id),"1:4::1",at+1);
  for(let i=0;i<4;i++){
    expect(done(id,entries)).toBe(false);
    entries=add(entries,storyKey(id),encodeMark(answerMark(bookmark(id,entries))),at+i+2);
  }
  expect(bookmark(id,entries).marks).toBe("hsss");
  expect(familyTip(id,entries)).toContain("cap");
  expect(done(id,entries)).toBe(true);
  expect(done("cap",entries)).toBe(false);
  entries=add(entries,bookKey("cap","evidence"),"done");
  expect(done("cap",entries)).toBe(true);
  expect(bookmark(id,entries).marks).toBe("hsss");
});
test("reading placement overrides grade while a partial book keeps its place",()=>{
  expect(localBand("preschool",{})).toBe("vowels");
  expect(localBand("grade1",{})).toBe("teams");
  expect(localBand("grade4",{})).toBe("stories");
  const override=add({},readingKey,"teams");
  expect(pickStory("kindergarten",override)?.id).toBe("shell");
  const first=add(override,storyKey("kip"),"1:1::0");
  const second=add(first,storyKey("night"),"1:4:ss:0",at+1);
  expect(pickStory("grade3",second)?.id).toBe("night");
  let journal=add(second,storyKey("night"),"1:4:ssss:0",at+2);
  expect(pickStory("grade4",journal)?.id).toBe("kip");
  for(const b of stories)journal=add(journal,storyKey(b.id),"1:4:ssss:0",at+3);
  expect(pickStory("grade4",journal)).toBeUndefined();
});
test("vocabulary appears in the books, moves from meaning to context and prioritizes support",()=>{
  expect(new Set(words.map(w=>w.word)).size).toBe(12);
  let all:Journal={};
  for(const [i,w] of words.entries()){
    expect(w.story.pages.flat().join(" ").toLowerCase()).toMatch(new RegExp("\\b"+w.word+"\\b"));
    expect(wordChallenge(w,{})).toEqual(definition(w));
    const coached=add({},wordKey(w.id),"helped");
    expect(wordRound("grade1",coached)[0].id).toBe(w.id);
    const task=wordChallenge(w,coached);
    expect(task.prompt).toContain("___");
    expect(task.answer).toBe(w.word);
    expect(task.options).toContain(w.word);
    expect(new Set(task.options).size).toBe(3);
    all=add(all,wordKey(w.id),"solo",at+i);
  }
  expect(wordRound("grade4",all).map(w=>w.id)).toEqual(words.slice(0,3).map(w=>w.id));
  expect(wordRound("grade2",add({},storyKey("night"),"1:4:sh:0"))[0].word).toBe("faint");
});
test("journal refuses invalid book, word, hint, page and replay data",()=>{
  for(const key of ["library","library/story/constructor","library/story/cap","library/story/kip/3","library/word/kip-9","library/heart/other"])
    expect(validEntry({key,value:"1:0::0",at})).toBe(false);
  for(const value of ["1:5::0","1:1::1","1:4:ssss:1","1:4:ssssh:0","2:0::0","1:3:ss:0","1:4:?:0","yes","1:4:ss:4"])
    expect(validEntry({key:storyKey("kip"),value,at})).toBe(false);
  expect(validEntry({key:favoriteKey("kip"),value:"solo",at})).toBe(false);
  expect(validEntry({key:wordKey("kip-1"),value:"free",at})).toBe(false);
});
