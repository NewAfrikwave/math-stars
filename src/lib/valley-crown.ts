import type { Level } from "./types";
import { dayOffset } from "./calendar";
import type { Journal } from "./explorer";

export function crownKey(day:string,level:Level) {
  return "crown/"+day+"/"+level;
}
export function crownWeek(entries:Journal,day:string){
  const monday=dayOffset(day,-((new Date(day+"T12:00:00Z").getUTCDay()+6)%7));
  return Array.from({length:7},(_,i)=>{
    const date=dayOffset(monday,i);
    return {date,won:date<=day && Object.keys(entries).some(key=>key.startsWith("crown/"+date+"/"))};
  });
}

// A short transfer problem after building with frames or fraction strips.
export function crownPuzzle(day:string,level:Level) {
  const seed=Math.floor(Date.parse(day+"T12:00:00Z")/86400000);
  const red=1+seed%3;
  const blue=1+Math.floor(seed/3)%2;
  const guests=2+seed%4;
  const each=3+Math.floor(seed/4)%5;
  const total=12+seed%8;
  const full=2+seed%3;
  const needed=1+seed%(full-1);
  const tasks={
    preschool:{
      picture:"🔴".repeat(red)+"  "+"🔵".repeat(blue),
      prompt:"Pip has red and blue gems. How many gems are there in all?",
      hint:"Touch each gem once as you count.",answer:red+blue,why:red+" + "+blue+" = "+(red+blue)
    },
    kindergarten:{
      picture:"⭐".repeat(guests),
      prompt:"Pip wants ten stars. How many more does he need?",
      hint:"Start at "+guests+" and count up to ten.",answer:10-guests,why:guests+" + "+(10-guests)+" = 10"
    },
    grade1:{
      picture:"🏰",
      prompt:"The castle has "+total+" flags. Pip takes down "+each+". How many flags are still up?",
      hint:"Count back "+each+" from "+total+".",answer:total-each,why:total+" − "+each+" = "+(total-each)
    },
    grade2:{
      picture:"🗝️",
      prompt:"Pip has "+total+" keys. He finds "+(each+9)+" more, then gives away "+guests+". How many does he have now?",
      hint:"Add the two groups of keys. Then subtract the keys Pip gave away.",answer:total+each+9-guests,
      why:total+" + "+(each+9)+" − "+guests+" = "+(total+each+9-guests)
    },
    grade3:{
      picture:"🍓",
      prompt:"Pip puts "+each+" berries on each of "+guests+" plates. He has "+blue+" berries left. How many did he start with?",
      hint:"Multiply the plates by the berries on each. Then add the extras.",answer:guests*each+blue,
      why:guests+" × "+each+" + "+blue+" = "+(guests*each+blue)
    },
    grade4:{
      picture:"🧁",
      prompt:"Pip baked "+(full*each)+" muffins. He gave away "+needed+"/"+full+" of them. How many muffins are left?",
      hint:"Divide the muffins into "+full+" equal groups. Keep "+(full-needed)+" of those groups.",
      answer:(full-needed)*each,why:(full-needed)+"/"+full+" of "+(full*each)+" = "+((full-needed)*each)
    }
  };
  const task=tasks[level];
  const position=Math.floor(seed/2)%3;
  const choices=[task.answer-1,task.answer+1];
  choices.splice(position,0,task.answer);
  return {...task,choices};
}
