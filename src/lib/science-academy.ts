import type { Journal } from "./explorer";
import type { Level } from "./types";

export const stations = [
  {title:"Lily Pond", badge:"Pond naturalist"},
  {title:"Space Base", badge:"Space explorer"},
  {title:"Weather Hill", badge:"Weather watcher"},
  {title:"Maker’s Mill", badge:"Forces expert"},
] as const;

// Each check starts with its answer. The player orders the options by lab and level.
type Check = [prompt:string, answer:string, other:string, extra?:string];
type Investigation = {
  id:string; outcome:0|1; station:0|1|2|3; title:string; predict:string; trials:[string,string];
  results:[string,string]; checks:[Check,Check,Check]; clue:string; finding:string; together:string;
};
export const labs = [
  {
    id:"hide",outcome:1,station:0,title:"Hidden in green",predict:"Where will the green frog be harder to spot?",
    trials:["Pale sand","Green leaves"],results:["Green stands out on the pale sand.","Green blends in with the leaves."],
    checks:[
      ["Where did the frog blend in?","On the leaves","On the sand"],
      ["What helped the frog hide?","Its color matched the leaves.","Its legs got shorter.","The leaves turned pale."],
      ["If we used a sand-colored frog, what would we expect?","Better camouflage on sand","Better camouflage on green leaves","Its color would make no difference"]
    ],
    clue:"Compare the color of the frog with the color behind it.",
    finding:"A frog can be harder to see when its color matches its habitat. This is camouflage.",
    together:"Find two objects of the same color. Can you hide one against the other?"
  },
  {
    id:"frog",outcome:0,station:0,title:"From tail to toes",predict:"Which one will use a long tail to swim?",
    trials:["Young tadpole","Adult frog"],results:["A long tail wiggles behind the tadpole.","The frog kicks with two strong back legs."],
    checks:[
      ["What did the frog kick with?","Back legs","A long tail"],
      ["What changed as this animal grew?","It lost its tail and grew legs.","Its tail got longer.","It grew wings."],
      ["A pond animal has a tail and two new back legs. Which stage fits best?","Between young tadpole and adult","Before hatching","Fully grown adult frog"]
    ],
    clue:"Look behind each swimmer. A tadpole can grow legs before its tail disappears.",
    finding:"A young tadpole swims with its tail. As it becomes a frog, legs grow and the tail disappears.",
    together:"Draw the animal halfway between these stages. Which parts might it have?"
  },
  {
    id:"spin",outcome:1,station:1,title:"Chasing daylight",predict:"When will the little red pin be in daylight?",
    trials:["Facing away","Facing the Sun"],results:["The pin is on the dark side.","Sunlight reaches the pin."],
    checks:[
      ["When was it night at the pin?","Facing away","Facing the Sun"],
      ["What moved the pin into daylight?","Earth turned.","The Sun turned off.","Earth got bigger."],
      ["The pin starts at noon. About 12 hours later, where will it be?","On the night side","Still at noon","Back after one full turn"]
    ],
    clue:"Watch the pin as Earth turns. Half a turn takes about 12 hours.",
    finding:"Earth spins once in about 24 hours. The side facing the Sun has day. The other side has night.",
    together:"Use a lamp and a ball. Mark a town on the ball and turn it from day to night."
  },
  {
    id:"jump",outcome:1,station:1,title:"Moon jump",predict:"Where will a ball tossed up at the same speed go higher?",
    trials:["Earth","Moon"],results:["The ball rises 1 block and falls.","The ball rises about 6 blocks and falls."],
    checks:[
      ["Where did the ball go higher?","Moon","Earth"],
      ["What happened in both places?","The ball fell back down.","It rose just one block.","It kept going forever."],
      ["A stronger toss reaches 2 blocks on Earth. Estimate its height on the Moon.","12 blocks","6 blocks","2 blocks"]
    ],
    clue:"For the same starting speed the Moon height is about six times the Earth height.",
    finding:"Gravity pulls the ball back in both places. The Moon’s weaker pull lets it go about six times as high in this model.",
    together:"Stack six blocks beside one block to compare our Moon and Earth heights."
  },
  {
    id:"wind",outcome:0,station:2,title:"Which way, wind?",predict:"Which wind will blow the striped sock to the right?",
    trials:["From the left","From the right"],results:["Air moves right. The sock points right.","Air moves left. The sock points left."],
    checks:[
      ["Which way did air from the right push the sock?","Left","Right"],
      ["A leaf blows right. Where did the wind come from?","The left","The right","Straight below"],
      ["East is to your right. Which way does a wind from the east push the sock?","West","East","North"]
    ],
    clue:"Follow the arrows. The wind comes from one side and pushes the fabric to the other.",
    finding:"Moving air pushes the windsock. Its small end points in the direction the air travels.",
    together:"Find a flag outside. Point to where the wind comes from."
  },
  {
    id:"rain",outcome:1,station:2,title:"Rain collectors",predict:"Which shower will fill the gauge higher in one hour?",
    trials:["Light rain","Heavy rain"],results:["2 millimeters in one hour.","6 millimeters in one hour."],
    checks:[
      ["Which shower filled more of the tube?","Heavy rain","Light rain"],
      ["How much rain fell in the heavy shower?","6 millimeters","2 millimeters","8 millimeters"],
      ["How much more rain fell in the heavy shower?","4 millimeters","8 millimeters","3 millimeters"]
    ],
    clue:"Read both water lines. For the difference, count the marks from 2 up to 6.",
    finding:"A rain gauge measures the depth of rain. Comparing equal times shows which shower was heavier.",
    together:"Draw a gauge and mark the total for one light hour followed by one heavy hour."
  },
  {
    id:"magnet",outcome:1,station:3,title:"Magnet mystery",predict:"Which disc will the magnet lift?",
    trials:["Wooden disc","Iron disc"],results:["The wood stays on the table.","The iron jumps up to the magnet."],
    checks:[
      ["Which disc went up?","Iron","Wood"],
      ["What did the magnet pull?","Iron only","Wood only","Both discs"],
      ["To test material alone, what must stay the same?","Magnet and starting distance","Material but not distance","Size of magnet only"]
    ],
    clue:"Look for the disc that moved. We used the same magnet at the same distance both times.",
    finding:"The magnet pulls iron even across a small gap. It does not pick up the wooden disc.",
    together:"Design a sorting machine for these discs. What would the magnet leave behind?"
  },
  {
    id:"slide",outcome:1,station:3,title:"The sliding sled",predict:"On which track will the sled slide farther?",
    trials:["Rough mat","Smooth ice"],results:["The sled stops at flag 2.","The sled stops at flag 5."],
    checks:[
      ["Where did the sled slide farther?","Smooth ice","Rough mat"],
      ["Which track slowed the sled more quickly?","Rough mat","Smooth ice","They slowed it equally."],
      ["Which evidence suggests less friction on the ice?","Same start speed, 3 spaces farther","Same stop on both tracks","A faster start on the ice"]
    ],
    clue:"Compare flag 2 with flag 5. Both runs start at the same speed.",
    finding:"Friction slows the sled. In our model the ice has less friction, so the sled travels farther.",
    together:"Sketch a track that would stop a sled quickly. Explain your choice of surface."
  }
] as const satisfies readonly Investigation[];

export type Lab = typeof labs[number];
const levels:Level[]=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
export function question(lab:Lab,level:Level){
  const band=Math.floor(levels.indexOf(level)/2);
  const [prompt,answer,...others]=lab.checks[band];
  const choices=[...others,answer];
  const turn=(labs.indexOf(lab)+band)%choices.length;
  return {prompt,answer,choices:choices.slice(turn).concat(choices.slice(0,turn))};
}

export function comparePrediction(lab:Lab,prediction:0|1){
  const label=prediction===lab.outcome?"Your prediction matched!":"A surprise!";
  return label+" "+lab.results[lab.outcome];
}

export type Experiment = {
  prediction:0|1|null; tested:number; help:boolean; done:boolean;
};
export const empty:Experiment={prediction:null,tested:0,help:false,done:false};
export type Action = "help"|"finish"|0|1;
export function advance(state:Experiment,action:Action):Experiment {
  if(state.done)return state;
  if(typeof action==="number"){
    if(state.prediction===null)return {...state,prediction:action};
    return {...state,tested:state.tested | (1<<action)};
  }
  if(state.tested!==3)return state;
  return action==="help"?{...state,help:true}:{...state,done:true};
}

export const labKey=(level:Level,lab:Lab)=>"science/"+level+"/"+lab.id;
export function encode(state:Experiment){
  return ""+state.prediction+state.tested+(state.done?state.help?"h":"s":state.help?"c":"p");
}
function validCode(value:string){
  return /^[01]([012]p|3[pcsh])$/.test(value);
}
export function validScience(parts:string[],value:string){
  return parts.length===3 && parts[0]==="science" && levels.some(l=>l===parts[1]) &&
    labs.some(l=>l.id===parts[2]) && validCode(value);
}
export function readLab(entries:Journal,level:Level,lab:Lab):Experiment{
  const raw=entries[labKey(level,lab)]?.value;
  if(!raw || !validCode(raw))return empty;
  return {prediction:raw[0]==="0"?0:1,tested:Number(raw[1]),help:"ch".includes(raw[2]),done:"sh".includes(raw[2])};
}
export function discovery(entries:Journal,level:Level){
  const trail=labs.map(lab=>({lab,state:readLab(entries,level,lab),at:entries[labKey(level,lab)]?.at??0}));
  const next=trail.filter(t=>!t.state.done && t.at).sort((a,b)=>b.at-a.at)[0]??trail.find(t=>!t.state.done);
  const sites=stations.map((site,i)=>{
    const tasks=trail.filter(t=>t.lab.station===i);
    return {...site,tasks,earned:tasks.every(t=>t.state.done)};
  });
  return {trail,sites,next,count:trail.filter(t=>t.state.done).length,badges:sites.filter(site=>site.earned).length};
}
