import type { Domain, Lesson, Problem, ProblemVisual, ShapeKind } from "./types";

function lesson(id:string, title:string, emoji:string, subtitle:string, example:string, answer:string, tip:string, visual:ProblemVisual):Lesson {
  return {
    id:"k-"+id, generator:"k-"+id, title, emoji, subtitle, practiceCount:5,
    teach:[
      {kind:"text",text:subtitle},
      {kind:"visual",visual},
      {kind:"example",question:example,answer,text:tip},
      {kind:"tip",text:"Try one with your toys. Tell someone how you figured it out."},
    ],
  };
}

const row=(count:number):ProblemVisual=>({kind:"count-row",emoji:"🍎",count});
const pair=(a:number,b:number):ProblemVisual=>({kind:"compare-rows",leftEmoji:"🍎",leftCount:a,rightEmoji:"🍐",rightCount:b});
const blocks=(value:number):ProblemVisual=>({kind:"number-blocks",value});
const sizes=(a:number,b:number):ProblemVisual=>({kind:"size-shapes",shapes:[a,b].map(size=>({shape:"square",color:"blue",size}))});

export const KINDERGARTEN_CURRICULUM:Domain[]=[
  {id:"k-counting",title:"Count with Pip",emoji:"🍎",color:"from-green-500 to-teal-500",description:"Count objects and keep going to twenty.",lessons:[
    lesson("count","Apple picking","🍎","Touch each apple once as you count.","How many apples are here?","6","The last number you say tells how many.",row(6)),
    lesson("next","One more step","🐾","Count on by one, all the way to 20.","What comes after 12?","13","Start with twelve. One more makes thirteen.",{kind:"number-card",value:12}),
  ]},
  {id:"k-compare",title:"Compare collections",emoji:"🍐",color:"from-blue-500 to-indigo-500",description:"Find more, fewer or the same amount.",lessons:[
    lesson("more","Fruit market","🍐","Match one apple to one pear.","Which fruit has more?","Apples","There are two apples left after matching.",pair(5,3)),
    lesson("less","Smaller numbers","🐞","Find the number that comes first when you count.","Which is smaller, 3 or 5?","3","Three comes before five, so it is smaller.",pair(3,5)),
  ]},
  {id:"k-stories",title:"Fruit stories",emoji:"🧺",color:"from-orange-400 to-rose-500",description:"Join groups and take some away.",lessons:[
    lesson("join","Pack a picnic","🧺","Put two small groups together.","How many fruits are there in all?","5","Start at three and count two more. Four, five!",pair(3,2)),
    lesson("take","Share a snack","🥣","Start with all the apples and give some away.","Give away 2 of these 5 apples. How many are left?","3","Cover two apples. Count the ones you can still see.",row(5)),
  ]},
  {id:"k-ten",title:"Ten and some more",emoji:"🧱",color:"from-purple-500 to-pink-500",description:"Make ten, then build teen numbers.",lessons:[
    lesson("complete","Make a ten","🔟","Find the missing part of ten.","How many more apples make ten?","3","Start at seven. Count eight, nine, ten. That took three more.",row(7)),
    lesson("teens","Ten and ones","🧱","A long block is ten. Count the little ones too.","What is one ten and four ones?","14","Ten and four make fourteen.",blocks(14)),
  ]},
  {id:"k-space",title:"Shapes and sizes",emoji:"🔺",color:"from-amber-400 to-orange-500",description:"Look for straight sides and compare heights.",lessons:[
    lesson("sides","Shape hunt","🔺","Trace a shape and count its straight sides.","How many straight sides does a triangle have?","3","Trace one side at a time. Stop when you get back to the start.",{kind:"shape",shape:"triangle"}),
    lesson("height","Tower team","🏙️","Line up the bottoms and look at the tops.","Which square is taller?","Right","The right square reaches higher.",sizes(22,43)),
  ]},
];
export const KINDERGARTEN_LESSON_IDS=KINDERGARTEN_CURRICULUM.flatMap(d=>d.lessons.map(l=>l.id));
export const findKDomain=(id:string)=>KINDERGARTEN_CURRICULUM.find(d=>d.id===id);
export function findKLesson(id:string) {
  for(const domain of KINDERGARTEN_CURRICULUM) {
    const lesson=domain.lessons.find(l=>l.id===id);
    if(lesson) return {lesson,domain};
  }
  return null;
}
export function isLessonAvailable(id:string,done:(id:string)=>boolean) {
  const found=findKLesson(id);
  if(!found) return false;
  const index=found.domain.lessons.indexOf(found.lesson);
  return index===0 || done(found.domain.lessons[index-1].id);
}

let counter=0;
export function generateKindergartenProblems(lesson:Lesson,count:number):Problem[] {
  const offset=Math.floor(Math.random()*90);
  return Array.from({length:count},(_,i):Problem=>{
    const n=i+offset;
    const id=lesson.id+"-"+(++counter);
    function ask(prompt:string,answer:number|string,visual:ProblemVisual,hint:string,explanation:string,options?:string[]):Problem {
      const values=options??[String(answer),String(Number(answer)+1),String(Number(answer)===0?2:Number(answer)-1)];
      const start=Math.floor(Math.random()*values.length);
      const choices=values.slice(start).concat(values.slice(0,start));
      return {id,lessonId:lesson.id,answerType:"multiple-choice",prompt,visual,hint,explanation,choices,correctIndex:choices.indexOf(String(answer))};
    }
    const a=1+n%5,b=1+(n*3)%5;
    switch(lesson.id) {
      case "k-count": {
        const total=1+n%10;
        return ask("How many apples?",total,row(total),"Point to each apple once.","You counted "+total+".");
      }
      case "k-next": {
        const start=n%20;
        return ask("What comes just after "+start+"?",start+1,{kind:"number-card",value:start},"Count one step forward.",start+" and one more make "+(start+1)+".");
      }
      case "k-more":
        return ask("Which group has more?",a===b?"Same amount":a>b?"Apples":"Pears",pair(a,b),"Match one apple with one pear.",a+" in the apple group and "+b+" in the pear group.",["Apples","Pears","Same amount"]);
      case "k-less": {
        const x=1+n%8,y=x+1+Math.floor(n/8)%(10-x);
        const [left,right]=n%2?[x,y]:[y,x];
        return ask("Which number is smaller, "+left+" or "+right+"?",x,pair(left,right),"Think about which comes first when counting.",x+" comes before "+y+".",[String(x),String(y)]);
      }
      case "k-join":return ask("How many fruits in all?",a+b,pair(a,b),"Count both groups together.",a+" + "+b+" = "+(a+b)+".");
      case "k-take": {
        const total=3+n%8,take=1+(Math.floor(n/8)%total);
        return ask("Pip gives away "+take+". How many apples are left?",total-take,row(total),"Cover the apples Pip gives away.",total+" − "+take+" = "+(total-take)+".");
      }
      case "k-complete": {
        const start=1+n%9;
        return ask("How many more make 10?",10-start,row(start),"Count from "+start+" to ten on your fingers.",start+" + "+(10-start)+" = 10.");
      }
      case "k-teens": {
        const ones=1+n%9;
        return ask("What number do the blocks show?",10+ones,blocks(10+ones),"Start at ten and count the little blocks.","10 + "+ones+" = "+(10+ones)+".");
      }
      case "k-sides": {
        const shapes:[ShapeKind,number][]=[["circle",0],["triangle",3],["square",4],["rectangle",4],["hexagon",6]];
        const [shape,sides]=shapes[n%shapes.length];
        return ask("How many straight sides does this "+shape+" have?",sides,{kind:"shape",shape},"Trace the outside with your finger.","A "+shape+" has "+sides+" straight sides.");
      }
      case "k-height": {
        const left=20+n%5,right=left+17,swap=n%2===0,tall=n%3!==0;
        return ask(tall?"Which square is taller?":"Which square is shorter?",swap===tall?"Left":"Right",swap?sizes(right,left):sizes(left,right),"Look at the tops.","The "+(swap?"left":"right")+" square reaches higher.",["Left","Right"]);
      }
      default:throw Error("Unknown kindergarten lesson "+lesson.id);
    }
  });
}
