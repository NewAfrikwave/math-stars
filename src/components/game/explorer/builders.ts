import { builderSkill } from "@/lib/explorer";
import type { Stage } from "./activities";

export type BuildModel =
  | { type:"frame"; size:number; filled:number; target:number }
  | { type:"bar"; size:number; reference:number; parts:number };

export function builderStages(level:string, seed:number):Stage[] {
  const skill=builderSkill(level);
  return [0,1,2].map((step):Stage=>{
    const guided=step===0;
    const v=Math.abs(seed+step);
    if(skill==="fraction" || skill==="equivalent") {
      const equivalent=skill==="equivalent";
      const parts=[2,3,4][v%3];
      const reference=1+Math.floor(v/3)%(parts-1);
      const reverse=equivalent && step===2;
      const size=equivalent && !reverse?parts*2:parts;
      const top=reverse?reference*2:reference;
      const bottom=reverse?parts*2:parts;
      const answer=equivalent && !reverse?reference*2:reference;
      const prompt=equivalent
        ? "Match the gold strip. How many "+(reverse?"larger":"smaller")+" pieces cover the same length as "+top+"/"+bottom+"?"
        : step===2?"A trail has "+size+" equal parts. Pip walked "+reference+" of them. Show the fraction Pip walked."
        :"Light up "+reference+" out of "+size+" equal parts of the strip.";
      const clue=equivalent
        ? reverse?"Each big piece covers two little ones. Count pairs in the gold strip.":"Each gold piece lines up with two little pieces. Count by twos."
        :"The bottom number counts all the equal parts. The top counts the parts to light up.";
      return {skill,guided,prompt,answer:String(answer),build:{type:"bar",size,reference:top,parts:bottom},
        clue,success:equivalent?top+"/"+bottom+" and "+answer+"/"+size+" cover the same length.":answer+" out of "+size+" equal parts is "+answer+"/"+size+"."};
    }
    const size=skill==="five"?5:skill==="ten"?10:20;
    const filled=skill==="five"?1+v%4:skill==="ten"?2+v%7:step===2?6+v%4:11+v%8;
    const target=step===2 && size===20?16+v%5:size;
    const answer=target-filled;
    return {skill,guided,prompt:"Pip has "+filled+" stars. Add enough to make "+target+".",
      build:{type:"frame",size,filled,target},answer:String(answer),
      clue:filled<10 && size===20?"Fill the first ten. Then count on to "+target+".":"Start at "+filled+". Tap one empty spot for each number up to "+target+".",
      success:filled+" + "+answer+" = "+target+". You found the missing part!"};
  });
}
