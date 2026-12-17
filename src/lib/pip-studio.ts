import type { Lesson, ProblemVisual } from "./types";
import type { Journal } from "./explorer";
import { domainsForLevel } from "./rewards";

type Kind="count"|"join"|"take"|"missing"|"bridge"|"groups"|"split"|"fraction";
type Pair=[number,number];
type ExampleSet=[Kind,Pair,Pair,Pair];
const sequences:Record<string,ExampleSet>={
  "ps-count-1-5":["count",[3,0],[4,0],[5,0]],
  "ps-add-5":["join",[2,1],[2,2],[3,2]],
  "k-count":["count",[6,0],[7,0],[9,0]],
  "k-complete":["missing",[6,4],[7,3],[4,6]],
  "g1-add-to-10":["join",[4,3],[5,3],[6,4]],
  "g1-sub-from-10":["take",[7,2],[9,3],[8,5]],
  "g2-add-20":["bridge",[8,5],[7,6],[9,7]],
  "g2-arrays":["groups",[2,4],[3,3],[4,5]],
  "mult-concept":["groups",[3,4],[4,3],[3,5]],
  "frac-equivalent":["fraction",[1,2],[1,3],[2,3]],
  "g4-mult-2x1":["split",[23,4],[32,3],[45,6]],
  "g4-equiv-frac":["fraction",[2,3],[3,4],[2,5]]
};
export const featured=(id:string)=>Object.hasOwn(sequences,id);
export interface Model {kind:Kind;a:number;b:number;beat:number}
export interface Slide {
  label:string;caption:string;board:string;model?:Model;visual?:ProblemVisual;
  wait?:boolean;
  check?:{choices:string[];answer:string;clue:string;why:string;misread:string;fix:string};
}

function describe(kind:Kind,a:number,b:number){
  const sum=a+b, product=a*b, tens=a-a%10,ones=a%10;
  const texts={
    count:{
      start:"Point to each apple just once.",move:a<=5?"Count from left to right. Say one number for each apple.":"Count from left to right. Start the next row after the first one.",
      why:"The last number tells us how many. There are "+a+" apples.",
      prompt:"How many apples can you count?",answer:a,misread:a-1,fix:"Check the last apple. Did you count it too?",
      board:["How many?","Count along",String(a)]
    },
    join:{
      start:"Start with "+a+" red apples.",move:"Now slide in "+b+" green apples. Keep counting from "+a+".",
      why:"Together there are "+sum+" apples. "+a+" + "+b+" = "+sum+".",
      prompt:"How many apples are there altogether?",answer:sum,misread:a,fix:"You counted the red apples. Add the green ones too.",
      board:[String(a),a+" + "+b,a+" + "+b+" = "+sum]
    },
    take:{
      start:"We have "+a+" apples.",move:"Cross out "+b+" apples. Only count the ones that are left.",
      why:a+" − "+b+" = "+(a-b)+". We have "+(a-b)+" apples left.",
      prompt:"How many apples are left after we take away "+b+"?",answer:a-b,misread:b,fix:"That counts the crossed-out apples. Count the ones we kept.",
      board:[String(a),a+" − "+b,a+" − "+b+" = "+(a-b)]
    },
    missing:{
      start:"There is space for ten apples. We have "+a+".",move:"Fill each empty space with a green apple.",
      why:"We added "+b+" green apples. "+a+" + "+b+" = 10.",
      prompt:"How many more apples will fill the frame?",answer:b,misread:a,fix:"Those apples are already here. Count the empty spaces instead.",
      board:[a+" + ? = 10",a+" + ? = 10",a+" + "+b+" = 10"]
    },
    bridge:{
      start:"Let's make ten to solve "+a+" + "+b+".",move:"Move "+(10-a)+" green apples into the empty spaces. We have ten and "+(sum-10)+" more.",
      why:"10 + "+(sum-10)+" = "+sum+". So "+a+" + "+b+" = "+sum+".",
      prompt:"Make ten first. What is "+a+" + "+b+"?",answer:sum,misread:10,fix:"Ten fills the frame. Add the green apples left outside it.",
      board:[a+" + "+b,"10 + "+(sum-10),a+" + "+b+" = "+sum]
    },
    groups:{
      start:"Look at one row. It has "+b+" stars.",move:"There are "+a+" equal rows. Count by "+b+" each time.",
      why:a+" rows of "+b+" make "+product+" stars.",
      prompt:"How many stars are in "+a+" rows of "+b+"?",answer:product,misread:a+b,fix:"You added the two numbers. Add a whole row each time.",
      board:[String(b),Array(a).fill(b).join(" + "),a+" × "+b+" = "+product]
    },
    split:{
      start:"Break "+a+" into "+tens+" and "+ones+".",move:"Multiply both parts by "+b+". The first part gives "+tens*b+". The second gives "+ones*b+".",
      why:tens*b+" + "+ones*b+" = "+product+". So "+a+" × "+b+" = "+product+".",
      prompt:"Use both parts. What is "+a+" × "+b+"?",answer:product,misread:tens*b,fix:"You multiplied the tens. Multiply the ones too, then add.",
      board:[a+" × "+b,tens*b+" + "+ones*b,a+" × "+b+" = "+product]
    },
    fraction:{
      start:"We shaded "+a+"/"+b+" of this strip.",move:"Split each piece in half. Both strips are the same length.",
      why:a+"/"+b+" = "+a*2+"/"+(b*2)+". More pieces, same amount shaded.",
      prompt:"How many pieces out of "+(2*b)+" cover the same amount as "+a+"/"+b+"?",answer:2*a,misread:a,fix:"Each shaded piece became two smaller pieces. Count the smaller ones.",
      board:[a+"/"+b,a+"/"+b+" = ?/"+(2*b),a+"/"+b+" = "+(2*a)+"/"+(2*b)]
    }
  };
  return texts[kind];
}

export function slidesFor(lesson:Lesson):Slide[]{
  if(!featured(lesson.id)){
    return lesson.teach.flatMap((block,index):Slide[]=>{
      if(block.kind==="example")return [
        {label:"Your prediction",caption:block.question!,board:"What do you think?",visual:lesson.teach[index-1]?.visual,wait:true},
        {label:"Check with Pip",caption:[block.answer,block.text].filter(Boolean).join(". "),board:block.answer!.length>34?"See how it works":block.answer!}
      ];
      return [{label:block.kind==="tip"?"Remember":"Learn with Pip",caption:block.text??"Look closely at the picture. What can you see?",
        board:lesson.title,visual:block.visual}];
    });
  }
  const [kind,example,guided,solo]=sequences[lesson.id];
  const [a,b]=example;
  const demo=describe(kind,a,b);
  const slides:Slide[]=[demo.start,demo.move,demo.why].map((caption,beat)=>({
    label:"Watch Pip",caption,board:demo.board[beat],model:{kind,a,b,beat}
  }));
  for(const [index,[a,b]] of [guided,solo].entries()){
    const {answer,misread,fix,prompt,board,move,why}=describe(kind,a,b);
    const other=answer>1 && misread!==answer-1?answer-1:answer+1;
    const choices=[misread,other].map(String);
    choices.splice((a+b+index+lesson.id.length)%3,0,String(answer));
    const beat=kind==="count" || kind==="missing" || kind==="bridge" || kind==="split"?0:1;
    slides.push({label:index?"On your own":"Try together",caption:prompt,board:kind==="count"?"How many?":board[beat],
      model:{kind,a,b,beat},check:{answer:String(answer),misread:String(misread),clue:move,why,fix,choices}});
  }
  return slides;
}
const catalog=new Map(["preschool","kindergarten","grade1","grade2","grade3","grade4"].flatMap(level=>
  domainsForLevel(level).flatMap(domain=>domain.lessons.map(lesson=>[lesson.id,lesson] as const))));
export function validStudio(parts:string[],value:string){
  const [,id,field]=parts;
  const lesson=catalog.get(id);
  if(parts.length!==3 || parts[0]!=="studio" || !lesson)return false;
  if(field==="step")return /^[0-9]$/.test(value) && Number(value)<slidesFor(lesson).length;
  if(field==="finish")return featured(id)?["solo","helped"].includes(value):value==="reviewed";
  return featured(id) && ["hint3","hint4"].includes(field) && value==="seen";
}
export const studioKey=(id:string)=>"studio/"+id+"/";
export function studioState(id:string,entries:Journal){
  const prefix=studioKey(id);
  const finish=entries[prefix+"finish"];
  const step=entries[prefix+"step"];
  const resume=step && (!finish || step.at>finish.at)?Number(step.value):0;
  return {finish,resume};
}
