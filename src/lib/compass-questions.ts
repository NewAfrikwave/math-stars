import type { Level } from "./types";
import { nextTier, skills } from "./skill-compass";

export type Model =
  | {type:"dots"|"remove"|"join"|"compare"|"grid"|"bar";a:number;b:number}
  | {type:"shape";sides:number}
  | {type:"text";text:string};
export interface Question {
  prompt:string;model:Model;choices:string[];answer:string;hint:string;why:string;
}

// Recreate the exact same item after a pause without persisting the prompt.
export function question(level:Level,index:number,tier:number,seed:string):Question {
  let state=1779033703;
  for(const c of [level,index,tier,seed].join("/"))state=Math.imul(state^c.charCodeAt(0),16777619);
  function roll(min:number,max:number){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return min+Math.floor((state/4294967296)*(max-min+1));
  }
  function item(prompt:string,model:Model,result:string|number,hint:string,why:string,options?:string[]):Question{
    const answer=String(result);
    const first=Math.max(0,Number(result)-roll(0,2));
    const choices=options??[first,first+1,first+2].map(String);
    for(let i=choices.length-1;i>0;i--){
      const j=roll(0,i);
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return {prompt,model,answer,choices,hint,why};
  }
  const label=(text:string):Model=>({type:"text",text});
  const pre=level==="preschool",k=level==="kindergarten",g4=level==="grade4";
  const kind=skills[level][index].kind;
  switch(kind){
    case "count":{
      const a=pre?roll(1+tier,3+tier):roll(2+3*tier,4+3*tier);
      return item("How many stars can you see?",{type:"dots",a,b:0},a,"Touch each star once as you count.","The last number you say is the total. There "+(a===1?"is 1 star.":"are "+a+" stars."));
    }
    case "shape":{
      const shapes=["circle","triangle","square","pentagon"];
      const i=roll(tier===2?1:0,tier===2?3:2);
      const sides=[0,3,4,5][i];
      if(tier===0)return item("What shape is this?",{type:"shape",sides},shapes[i],"Look for corners.","A "+shapes[i]+" has "+sides+" corners.",shapes.slice(0,3));
      return item(tier===1?"How many straight sides?":"How many corners?",{type:"shape",sides},sides,"Trace the outside with your finger.","A "+shapes[i]+" has "+sides+" straight sides and "+sides+" corners.",tier===1?["0","3","4"]:["3","4","5"]);
    }
    case "compare":{
      const large=pre?roll(3,5):k?roll(4+2*tier,6+2*tier):roll(11+30*tier,35+30*tier);
      const small=large-(tier===2?1:roll(2,Math.min(large-1,pre?3:k?4:10)));
      const [a,b]=roll(0,1)?[large,small]:[small,large];
      const more=tier!==2;
      if(pre||k)return item(more?"Which row has more?":"Which row has fewer?",{type:"compare",a,b},
        (a>b)===more?"A":"B","Pair up the stars in the two rows.","A has "+a+". B has "+b+". "+large+" is more than "+small+".",["A","B"]);
      return item(more?"Which number is greater?":"Which number is smaller?",label(a+"  or  "+b),more?large:small,
        "Compare the tens first. If they match, compare the ones.",large+" is "+(large-small)+" more than "+small+".",[String(a),String(b)]);
    }
    case "add": case "subtract":{
      const add=kind==="add";
      const max=pre?3+tier:level==="grade2"?10+5*tier:6+2*tier;
      const total=roll(Math.max(2,max-2),max);
      const b=roll(1,total-1),a=add?total-b:total;
      const answer=add?total:total-b;
      const equation=a+(add?" + ":" − ")+b;
      const dots=pre||k||tier===0;
      return item(dots?(add?"How many stars altogether?":"How many stars are left?"):"What is the answer?",
        dots?{type:add?"join":"remove",a,b}:label(equation+" = ?"),answer,
        add?"Start at "+a+" and count up "+b+".":"Start at "+a+" and count back "+b+".",
        equation+" = "+answer+". "+(add?"Join both parts.":"Take away "+b+" from "+a+"."));
    }
    case "place":{
      const hundreds=level!=="grade1";
      const a=roll(1,9),b=roll(1,9),c=roll(1,9);
      const n=(hundreds?a*100:0)+10*b+c;
      const parts=(hundreds?a*100+" + ":"")+b*10+" + "+c;
      const model=(hundreds?a+" hundreds, ":"")+b+" tens, "+c+" ones";
      if(tier===0)return item("Which number is this?",label(model),n,"Write one digit for each place.",parts+" = "+n+".",[n,n+10,n-10].map(String));
      const unit=tier===2?"tens":hundreds?"hundreds":"tens";
      const digit=unit==="tens"?b:a;
      return item(tier===2?"What is the value of the tens digit?":"How many "+unit+" are in the "+unit+" place?",label(String(n)),
        tier===2?digit*10:digit,"Read from the right. Ones, then tens"+(hundreds?", then hundreds.":"."),n+" = "+parts+".",
        tier===2?[digit,digit*10,digit*10+10].map(String):undefined);
    }
    case "groups": case "share":{
      const share=kind==="share";
      const rows=roll(2,level==="grade2"?3+tier:4+2*tier);
      const size=g4?share?(tier===0?roll(6,16):roll(50,65+tier*25)):roll(11,19+tier*36):roll(2+tier,4+2*tier);
      const total=rows*size;
      const times=rows+" × "+size+" = "+total;
      if(share)return item("Share "+total+" equally among "+rows+" friends. How many each?",label(total+" ÷ "+rows+" = ?"),size,
        "What number times "+rows+" makes "+total+"?",times+". Each friend gets "+size+".");
      return item("How many in "+rows+" rows of "+size+"?",g4?label(size+" × "+rows+" = ?"):{type:"grid",a:rows,b:size},total,
        g4?"Multiply the tens first, then the ones.":"Count by "+size+"s, once per row.",times+".",
        [total,total-size,total+rows].map(String));
    }
    case "fraction": case "equivalent":{
      const d=roll(2+tier,3+2*tier),n=roll(1,d-1);
      const factor=kind==="fraction"?1:2+tier;
      const target=d*factor;
      return item(factor===1?"What fraction is shaded?":"Which fraction equals "+n+"/"+d+"?",{type:"bar",a:n,b:d},
        n*factor+"/"+target,factor===1?"Count all the parts, then the shaded parts.":"Split each part into "+factor+" equal pieces.",
        factor===1?n+" of "+d+" equal parts are shaded.":"Multiply both numbers by "+factor+". "+n+"/"+d+" = "+n*factor+"/"+target+".",
        [n*factor+"/"+target,(n*factor+1)+"/"+target,n*factor+"/"+(target+1)]);
    }
    case "area":{
      const a=roll(2+tier,4+tier),b=roll(4+2*tier,6+2*tier);
      return item("What is the area in square units?",tier===2?label(a+" units by "+b+" units"):{type:"grid",a,b},a*b,
        "Count the rows and columns. Multiply them together.",a+" rows of "+b+" squares cover "+a*b+" square units.",
        [a*b,a*b+a,a*b-b].map(String));
    }
  }
}

// Rebuild at most four items. Avoid back-to-back copies, including when
// the learner moves into another tier with overlapping number ranges.
export function practiceQuestion(level:Level,index:number,start:number,version:number,round:number,marks:string){
  let current=question(level,index,start,["practice",version,round,0].join("/"));
  for(let position=1;position<=marks.length;position++){
    const tier=nextTier(start,marks.slice(0,position));
    const previous=current;
    const seed=["practice",version,round,position].join("/");
    for(let retry=0;retry<20;retry++){
      current=question(level,index,tier,retry?seed+"/"+retry:seed);
      if(current.prompt!==previous.prompt || JSON.stringify(current.model)!==JSON.stringify(previous.model))break;
    }
  }
  return current;
}
