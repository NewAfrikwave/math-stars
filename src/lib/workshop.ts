import { skills, type Focus } from "./skill-compass";
import type { Journal } from "./explorer";
import type { Level } from "./types";

type Pair=[number,number];
// Each row supplies a worked example, a guided build and an independent build.
// Pairs represent operands, dimensions, or shaded parts and total parts.
const builds:Record<string,[Pair,Pair,Pair]>={
  "ps-count-1-5":[[3,0],[4,0],[5,0]], "ps-more-less":[[2,3],[3,4],[3,2]],
  "ps-shapes":[[3,0],[4,0],[5,0]], "ps-add-5":[[1,2],[2,2],[2,3]],
  "k-count":[[5,0],[7,0],[9,0]], "k-more":[[3,5],[4,6],[7,5]],
  "k-join":[[2,3],[4,2],[5,3]], "k-take":[[5,2],[6,4],[9,3]],
  "g1-add-to-10":[[4,3],[5,4],[3,7]], "g1-sub-from-10":[[7,3],[9,5],[10,4]],
  "g1-tens-ones":[[23,0],[41,0],[56,0]], "g1-compare-num":[[13,15],[15,18],[19,16]],
  "g2-add-20":[[8,4],[7,6],[9,8]], "g2-sub-20":[[13,4],[16,7],[18,6]],
  "g2-hundreds":[[123,0],[204,0],[352,0]], "g2-arrays":[[2,3],[3,4],[4,5]],
  "mult-concept":[[3,4],[4,5],[5,6]], "div-concept":[[3,5],[4,6],[6,4]],
  "place-value-basics":[[241,0],[406,0],[583,0]], "frac-concept":[[1,3],[2,5],[3,8]],
  "g4-mult-2x1":[[3,12],[4,15],[5,23]], "g4-long-division":[[3,34],[4,31],[6,22]],
  "g4-equiv-frac":[[1,2],[2,3],[3,4]], "g4-area-perim":[[3,5],[4,6],[5,8]]
};
export type Pieces=[number,number,number];
type Tool="stars"|"shape"|"blocks"|"rows"|"fraction";
export interface Control {label:string;min:number;max:number}
const control=(label:string,max:number,min=0):Control=>({label,min,max});
const blank:Pieces=[0,0,0];
export const polygons=["","","","triangle","square","pentagon","hexagon","heptagon","octagon"];
export function activity(focus:Focus,part:number){
  const [a,b]=builds[focus.id][part];
  const k=focus.kind;
  const pair:Pieces=[a,b,0];
  function build(tool:Tool,controls:Control[],target:Pieces,start:Pieces,example:Pieces,
    explain:string,ask:string,hint:string,why:string){
    return {tool,controls,start,target,example,explain,ask,hint,why,a,b,kind:k};
  }
  switch(k){
    case "count":return build("stars",[control("Stars",10)],[a,0,0],blank,[a-1,0,0],
      "Count each star once. I’ll add one more.","Put "+a+" stars on the board.","Tap plus once for each star.","Count to "+a+". The last number tells how many.");
    case "shape":return build("shape",[control("Sides",8,2)],[a,0,0],[2,0,0],[a-1,0,0],
      "Two sides are open. One more closes the shape.","Make a "+polygons[a]+".","Look for "+a+" straight sides.","A "+polygons[a]+" has "+a+" sides and "+a+" corners.");
    case "compare":{
      const delta=Math.abs(a-b),more=b>a;
      return build("stars",[control("Top",20),control("Bottom",20)],pair,[a,0,0],[a,a,0],
        "Match the rows first. Then change the bottom row.","Start with "+a+" on top. Put "+delta+(more?" more":" fewer")+" below.",
        "Match "+a+" first. Then "+(more?"add ":"take away ")+delta+" below.",b+" is "+delta+(more?" more":" fewer")+" than "+a+".");
    }
    case "add":return build("stars",[control("Gold",10),control("Blue",10)],pair,[a,0,0],[a,0,0],
      "Keep the gold stars. Count on as the blue stars join.","Start with "+a+" gold. Add "+b+" blue stars.",
      "Leave "+a+" gold and count "+b+" more in blue.",a+" + "+b+" = "+(a+b)+". We count both groups.");
    case "subtract":return build("stars",[control("Take away",a)],[b,0,0],blank,[1,0,0],
      "Cross out the stars we take away.","Take "+b+" stars away from "+a+".","Cross out "+b+". Count only the bright stars.",a+" − "+b+" = "+(a-b)+". Count the stars left.");
    case "place":{
      const digits:Pieces=[a%10,Math.floor(a/10)%10,Math.floor(a/100)];
      const fields=[control("Ones",9),control("Tens",9),control("Hundreds",9)].slice(0,a<100?2:3);
      const expansion=(a>=100?digits[2]*100+" + ":"")+digits[1]*10+" + "+digits[0];
      return build("blocks",fields,digits,blank,[0,digits[1],digits[2]],
        "A rod is ten cubes. A square is ten rods.","Build "+a+" with blocks.","Read the places from the right. Ones, tens, then hundreds.",expansion+" = "+a+".");
    }
    case "groups":case "area":case "share":{
      const area=k==="area",share=k==="share",large=b>=10;
      const equation=share?a*b+" ÷ "+a+" = "+b:a+" × "+b+" = "+a*b;
      const target:Pieces=large?[a,b%10,Math.floor(b/10)]:pair;
      const fields=[control("Rows",8,1),control(large?"Ones":"In each",large?9:10),...(large?[control("Tens",5)]:[])];
      return build("rows",fields,target,[share?a:1,0,0],[a,large?0:1,large?Math.floor(b/10):0],
        share?"Make one row for each friend. Give everyone the same amount.":area?"Cover the rectangle with equal rows of squares.":"Make equal rows. Each row has the same number.",
        share?"Share "+a*b+" equally among "+a+" friends. Make "+a+" rows.":"Build "+a+" rows of "+b+(area?" squares.":"."),
        share?"Keep "+a+" rows. Change each row until the total is "+a*b+".":large?"Each row needs "+Math.floor(b/10)+" tens and "+b%10+" ones.":"Set the rows to "+a+". Put "+b+" in each row.",
        equation+(area?" square units.":share?" in each row.":" altogether."));
    }
    case "fraction":case "equivalent":{
      const factor=k==="equivalent"?2:1;
      return build("fraction",[control("Parts",12,2),control("Shaded",12)],[b*factor,a*factor,0],[b*factor,0,0],[b*factor,0,0],
        factor===2?"Split every part into two equal pieces. The length stays the same.":"The bottom number counts all equal parts.",
        factor===2?"Match "+a+"/"+b+" using "+b*2+" equal parts.":"Shade "+a+" of "+b+" equal parts.",
        factor===2?"Shade two pieces for each shaded piece above.":"Tap part "+a+" to fill the strip up to it.",
        factor===2?a+"/"+b+" = "+a*2+"/"+b*2+". Both strips show the same amount.":a+" out of "+b+" is "+a+"/"+b+".");
    }
  }
}
export type Build=ReturnType<typeof activity>;
export function adjust(task:Build,pieces:Pieces,index:number,value:number):Pieces{
  const next:Pieces=[...pieces];
  const field=task.controls[index];
  next[index]=Math.min(field.max,Math.max(field.min,value));
  if(task.tool==="fraction")next[1]=Math.min(next[0],next[1]);
  return next;
}
export function feedback(task:Build,pieces:Pieces){
  const i=task.controls.findIndex((_,index)=>pieces[index]!==task.target[index]);
  if(i<0)return "";
  return task.controls[i].label+" · Try "+(pieces[i]<task.target[i]?"a little more.":"a little less.");
}
export type BoardState={stage:number;pieces:Pieces;help:boolean;badge:"none"|"solo"|"guided"};
export const boardKey=(id:string)=>"workshop/"+id;
export function step(focus:Focus,stage:number,badge:BoardState["badge"]="none"):BoardState{
  const build=activity(focus,stage<3?0:stage===3?1:2);
  const pieces=stage===1?build.example:stage===2||stage===5?build.target:build.start;
  // Begin the addition demo with both trays empty.
  if(stage===0 && focus.kind==="add")return {stage,pieces:[0,0,0],help:false,badge};
  return {stage,pieces,help:false,badge};
}
export function encodeBoard(state:BoardState){
  return ["1",state.stage,...state.pieces,Number(state.help),state.badge].join(":");
}
const all=Object.values(skills).flat();
function parseBoard(focus:Focus,value:string){
  if(value.length>32 || !/^1:[0-5]:\d{1,2}:\d{1,2}:\d{1,2}:[01]:(none|solo|guided)$/.test(value))return;
  const [,s,x,y,z,h,badge]=value.split(":");
  const state=step(focus,Number(s),badge as BoardState["badge"]);
  if(state.stage===5 && badge==="none")return;
  if(state.stage===3||state.stage===4){
    const task=activity(focus,state.stage-2);
    state.help=h==="1";
    [x,y,z].forEach((n,i)=>{if(task.controls[i])state.pieces=adjust(task,state.pieces,i,Number(n));});
  }
  if(encodeBoard(state)===value)return state;
}
export function validWorkshop(path:string[],value:string){
  const focus=all.find(f=>f.id===path[1]);
  return path.length===2 && !!focus && !!parseBoard(focus,value);
}
export function readBoard(focus:Focus,entries:Journal){
  const entry=entries[boardKey(focus.id)];
  return (entry && parseBoard(focus,entry.value))||step(focus,0);
}
export function suggestedBoard(level:Level,entries:Journal,pick:number){
  const list=skills[level].map((focus,i)=>({i,at:entries[boardKey(focus.id)]?.at??0,stage:readBoard(focus,entries).stage}));
  const recent=list.filter(r=>r.stage>0 && r.stage<5).sort((a,b)=>b.at-a.at)[0];
  return recent?.i??(list[pick].stage!==5?pick:list.find(r=>r.stage!==5)?.i??pick);
}
