import { expect, test } from "bun:test";
import { domainsForLevel } from "../src/lib/rewards";
import { featured, slidesFor, studioKey, studioState } from "../src/lib/pip-studio";
import { validEntry, mergeJournal } from "../src/lib/explorer";
import { speakableText } from "../src/lib/speech";

const grades=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
test("every curriculum lesson has a readable script and a deliberate stop for learners",()=>{
  const ids=new Set<string>();
  for(const level of grades){
    const lessons=domainsForLevel(level).flatMap(d=>d.lessons);
    expect(lessons.filter(l=>featured(l.id))).toHaveLength(2);
    for(const lesson of lessons){
      ids.add(lesson.id);
      const slides=slidesFor(lesson);
      expect(slides.some(s=>s.wait || s.check)).toBe(true);
      for(const [i,slide] of slides.entries()){
        expect(slide.caption.trim().length).toBeGreaterThan(0);
        expect(slide.board).toBeTruthy();
        expect(validEntry({key:studioKey(lesson.id)+"step",value:String(i),at:1})).toBe(true);
        if(slide.wait)expect(slides[i+1].label).toBe("Check with Pip");
      }
    }
  }
  expect(ids.size).toBe(117);
});

test("all 24 challenges have distinct answers and a specific misconception explanation",()=>{
  const expected:Record<string,string[]>={
    "ps-count-1-5":["4","5"],"ps-add-5":["4","5"],"k-count":["7","9"],"k-complete":["3","6"],
    "g1-add-to-10":["8","10"],"g1-sub-from-10":["6","3"],"g2-add-20":["13","16"],"g2-arrays":["9","20"],
    "mult-concept":["12","15"],"frac-equivalent":["2","4"],"g4-mult-2x1":["96","270"],"g4-equiv-frac":["6","4"]
  };
  for(const level of grades){
    const lessons=domainsForLevel(level).flatMap(d=>d.lessons);
    for(const lesson of lessons.filter(l=>featured(l.id))){
      const slides=slidesFor(lesson);
      expect(slides.slice(0,3).every(s=>!!s.model && !s.check)).toBe(true);
      expect(slides.slice(3).map(s=>s.check?.answer)).toEqual(expected[lesson.id]);
      for(const slide of slides.slice(3)){
        const check=slide.check!;
        expect(new Set(check.choices).size).toBe(3);
        expect(check.choices).toContain(check.answer);
        expect(check.choices).toContain(check.misread);
        expect(check.fix).not.toBe(check.clue);
      }
    }
  }
});

test("studio progress rejects invalid checkpoints and cannot set graded lesson progress",()=>{
  const key=studioKey("k-count");
  for(const [k,value] of [[key+"step","5"],[key+"step","-1"],[key+"finish","completed"],[key+"finish","reviewed"],
    ["studio/unknown/step","0"],[key+"hint0","seen"],["studio/g1-length/finish","solo"],[key+"step/extra","1"]]){
    expect(validEntry({key:k,value,at:1})).toBe(false);
  }
  const saved=mergeJournal({},[{key:key+"step",value:"4",at:4}]);
  expect(studioState("k-count",saved).resume).toBe(4);
  const done=mergeJournal(saved,[{key:key+"finish",value:"helped",at:5}]);
  expect(studioState("k-count",done).resume).toBe(0);
  expect(studioState("k-count",mergeJournal(done,[{key:key+"step",value:"1",at:7}])).resume).toBe(1);
});

test("speech keeps compound words and reads subtraction and fractions",()=>{
  expect(speakableText("two-digit numbers")).toBe("two-digit numbers");
  expect(speakableText("8 − 5 = 3")).toBe("8 minus 5 equals 3");
  expect(speakableText("9-4")).toBe("9 minus 4");
  expect(speakableText("1/2 and 2/2")).toBe("one half and two halves");
});
