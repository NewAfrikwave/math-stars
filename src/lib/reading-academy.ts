import { bookKey, bookSets } from "./decodable-books";
import { readingBand, type Placement } from "./reading-placement";
import type { Level } from "./types";
import type { Journal } from "./explorer";

export type WordCard={word:string;meaning:string;example:string};
export type Challenge={prompt:string;options:string[];answer:string;clue:string;why:string};
export type Story={
  id:string;title:string;band:Placement;genre:string;blurb:string;
  pages:string[][];art:string[];words:WordCard[];sound:Challenge;meaning:Challenge;evidence:[number,number];
};
const card=(word:string,meaning:string,example:string):WordCard=>({word,meaning,example});
function ask(prompt:string,options:string[],correct:number,clue:string,why:string):Challenge{
  return {prompt,options,answer:options[correct],clue,why};
}
export const stories:Story[]=[
  {
    id:"cap-day",title:"A Cap in the Wind",band:"vowels",genre:"Animal story",
    blurb:"A gust, a red cap and a very helpful pup.",
    pages:[
      ["Cat has a red cap.","It fits just right."],
      ["A gust of wind lifts the cap.","Cat jumps up. Miss!"],
      ["The cap lands on a bush.","A pup gets it for Cat."],
      ["Cat and Pup sit by the cap.","It is time for a nap."]
    ],
    art:["A ginger kitten wears a red cap in the grass.","The cap blows into the air above the kitten.","A puppy finds the cap on a bush.","The two friends rest together beside the cap."],
    words:[card("gust","a quick rush of wind","A gust shook the leaves."),card("nap","a short sleep","I took a nap after lunch.")],
    sound:ask("Which word has the same middle sound as cap?",["cup","map","tip"],1,"Say cap slowly. Listen for the sound between c and p.","Cap and map share the short a sound."),
    meaning:ask("How does Pup help Cat?",["Pup gets the cap.","Pup jumps up.","Pup takes a nap."],0,"Look at what happens by the bush.","Pup gets the lost cap and the two become friends."),
    evidence:[2,1]
  },
  {
    id:"kip",title:"Kip Can Dig",band:"vowels",genre:"Animal story",
    blurb:"Kip digs a little hole. What will grow there?",
    pages:[
      ["Kip is a pup.","He can dig a pit."],
      ["A squirrel sits by the pit.","It has an acorn."],
      ["The squirrel puts the acorn in the pit.","It hides the acorn under the dirt."],
      ["Spring comes. A sprout pops up.","Kip gives it a sniff."]
    ],
    art:["A puppy digs in an autumn garden.","A squirrel brings an acorn to the hole.","The squirrel hides the acorn in the soil.","Kip sniffs a tiny green oak in spring."],
    words:[card("pit","a hole in the ground","We dug a pit in the sand."),card("sprout","a new plant just starting to grow","A green sprout grew from the seed.")],
    sound:ask("Which word has the same middle sound as dig?",["dog","bag","fin"],2,"Say dig and listen for the short i sound.","Dig and fin both have a short i."),
    meaning:ask("What did the squirrel do with the acorn?",["It ate it.","It buried it.","It gave it to Kip."],1,"Read the part just before spring comes.","The squirrel hid the acorn in the dirt. A plant grew from it."),
    evidence:[2,1]
  },
  {
    id:"shell",title:"A Shell to Share",band:"teams",genre:"Ocean tale",
    blurb:"When Chip outgrows his shell, someone else moves in.",
    pages:[
      ["Chip the hermit crab carries his home on his back.","His blue shell is getting snug."],
      ["On the sand, Chip spots a pink shell with stripes.","He checks inside. It is empty!"],
      ["Chip slips into the pink shell.","Now he has room to tuck his tail inside."],
      ["A tiny crab moves into the blue shell.","Two crabs set off with homes that fit."]
    ],
    art:["An orange hermit crab in a small blue shell.","Chip inspects an empty striped shell.","Chip now wears the larger pink shell.","Two crabs walk together in their shells."],
    words:[card("snug","fitting closely or tightly","My shoes felt snug as my feet grew."),card("empty","with nothing inside","The cup was empty after I drank the water.")],
    sound:ask("Which word starts with the sound you hear at the start of shell?",["ship","chip","sell"],0,"The two letters sh make one sound.","Ship and shell start with sh. Chip begins with ch."),
    meaning:ask("Why did Chip change homes?",["To hide from a fish","To get more room","To find something to eat"],1,"Look for a clue about the size of the blue shell.","Chip had grown too big for the blue shell."),
    evidence:[0,1]
  },
  {
    id:"rain",title:"The Rain Train",band:"teams",genre:"Railway tale",
    blurb:"A train slows down for some very small travelers.",
    pages:[
      ["Rain taps on the bright red train.","The train rolls past a field beside a pond."],
      ["Jo peers through the wet window.","She spots little shapes ahead and slows the train to a stop."],
      ["A duck and her ducklings march across the tracks.","Jo waits as the last little duck waddles by."],
      ["The ducks swim away in the pond.","The train rolls on under a rainbow."]
    ],
    art:["A red train passes a meadow in the rain.","The driver looks out through a wet window.","A duck family crosses as the train waits.","Ducklings swim and a rainbow shines over the train."],
    words:[card("peers","looks closely","He peers through the leaves to see a nest."),card("waddles","walks with short steps from side to side","A penguin waddles on the ice.")],
    sound:ask("Which word uses ai to make the long a sound in train?",["tree","tail","town"],1,"Look for the letters a and i together.","Tail, train and rain all use ai for the long a sound."),
    meaning:ask("Why does Jo wait before moving the train again?",["The rain has stopped.","She wants to see a rainbow.","The ducks need time to cross."],2,"Who was still on the tracks?","Jo waits until the whole duck family is safely across."),
    evidence:[2,1]
  },
  {
    id:"night",title:"A Pocket of Night",band:"stories",genre:"Family story",
    blurb:"Nia and Gran discover a light that only darkness can reveal.",
    pages:[
      ["Nia and Gran sat on the porch waiting for the fireflies.","The lamp above them lit the steps like a little sun. The garden seemed empty."],
      ["Then Nia spotted a faint flicker under a leaf.","It flashed twice, vanished, then flashed again. Why could she see it only in the shade?"],
      ["“Let’s give the dark a chance,” Gran whispered.","Nia reached for the switch. The porch light went out, and they sat very still."],
      ["Tiny flashes appeared all across the garden.","The fireflies had been there all along. Nia smiled. The brightest light had hidden the smallest ones."]
    ],
    art:["Nia and Gran sit on a porch with a bright lamp.","Nia spots a firefly beneath a leaf.","The porch lamp goes dark.","Nia and Gran watch fireflies in the garden."],
    words:[card("faint","hard to see or hear","I could just hear a faint knock."),card("vanished","disappeared from sight","The moon vanished behind a cloud.")],
    sound:ask("Which word has the same ending sound and spelling as light?",["leaf","kite","night"],2,"Find the letters ight together.","In light and night, igh makes the long i sound. Kite rhymes but uses a different spelling."),
    meaning:ask("Why did turning off the lamp help Nia?",["She could see the smaller lights.","It woke the fireflies up.","It made the garden warmer."],0,"Look at the contrast between the lamp and the tiny flashes.","The bright porch lamp made the fireflies harder to see."),
    evidence:[3,1]
  },
  {
    id:"beavers",title:"How Beavers Build",band:"stories",genre:"Nature facts",
    blurb:"Follow a forest engineer from one branch to a whole wetland.",
    pages:[
      ["A beaver needs more than strong paws to build a dam.","Its sharp front teeth can cut through young trees. Those teeth keep growing as the beaver uses them."],
      ["The beaver tows a branch through the stream.","It weaves branches together across the shallow water, forming a barrier."],
      ["Water still slips between the sticks.","The beaver presses mud and small twigs into the gaps. Now less water can pass through."],
      ["As the stream slows, water collects behind the dam and forms a pond.","A new habitat takes shape. Ducks can paddle in the pond, and herons can hunt along its edges."]
    ],
    art:["A beaver gnaws through a young tree.","A beaver moves a branch through a stream.","Beavers work on the gaps between sticks.","A pond attracts ducks and a heron."],
    words:[card("barrier","something that blocks the way","A fence is a barrier around the garden."),card("habitat","the place where a living thing finds what it needs","A coral reef is a habitat for many fish.")],
    sound:ask("Which word begins with the same blend as stream?",["steam","street","spring"],1,"Say the first three sounds in stream. Listen for the r.","Stream and street begin with the three sounds in str."),
    meaning:ask("How does a dam help a pond form?",["It makes the water move faster.","It pulls water out of trees.","It slows the stream so water collects."],2,"Find the change in the water after the beaver fills the gaps.","Slower water builds up behind the dam."),
    evidence:[3,0]
  }
];
export const soundLessons:Record<string,{word:string;part:string;example:string;tip:string}>={
  "cap-day":{word:"cap",part:"a",example:"sat",tip:"Listen for short a in the middle of both words."},
  kip:{word:"dig",part:"i",example:"sit",tip:"Listen for short i between the first and last sounds."},
  shell:{word:"shell",part:"sh",example:"shop",tip:"The letters sh work together to make one sound."},
  rain:{word:"rain",part:"ai",example:"sail",tip:"Together, ai spells the long a sound."},
  night:{word:"light",part:"igh",example:"high",tip:"Three letters, igh, make one long i sound."},
  beavers:{word:"stream",part:"str",example:"strong",tip:"Blend the three starting sounds. Keep the s, t and r."}
};
export const words=stories.flatMap(story=>story.words.map((w,i)=>({...w,id:story.id+"-"+i,story})));
export type Word=typeof words[number];
export const phonics=bookSets.flatMap(set=>set.books.map(book=>({set,book})));
export const storyKey=(id:string)=>"library/story/"+id;
export const favoriteKey=(id:string)=>"library/heart/"+id;
export const wordKey=(id:string)=>"library/word/"+id;
export const checks=["Sounds","Word meaning","Story question","Find the clue"];
export const localBand=(level:Level,entries:Journal):Placement=>{
  const band=readingBand(entries);
  if(band!=="auto")return band;
  if(level==="preschool" || level==="kindergarten")return "vowels";
  if(level==="grade1" || level==="grade2")return "teams";
  return "stories";
};
export type Bookmark={page:number;marks:string;hint:boolean};
export const blank:Bookmark={page:0,marks:"",hint:false};
export function encodeMark({page,marks,hint}:Bookmark){return ["1",page,marks,Number(hint)].join(":");}
export function validLibrary(p:string[],value:string){
  if(p.length!==3 || value.length>10)return false;
  if(p[1]==="word")return words.some(w=>w.id===p[2]) && ["solo","helped","hint"].includes(value);
  if(!stories.some(b=>b.id===p[2]) && !(p[1]==="heart" && phonics.some(x=>x.book.id===p[2])))return false;
  if(p[1]==="heart")return value==="yes" || value==="no";
  if(p[1]!=="story" || !/^1:[0-4]:[sh]{0,4}:[01]$/.test(value))return false;
  const [,page,marks,hint]=value.split(":");
  if(page!=="4")return !marks && hint==="0";
  return marks.length<checks.length || hint==="0";
}
export function bookmark(id:string,entries:Journal):Bookmark{
  const key=storyKey(id),raw=entries[key]?.value;
  if(!raw || !validLibrary(key.split("/"),raw))return blank;
  const [,page,marks,hint]=raw.split(":");
  return {page:Number(page),marks,hint:hint==="1"};
}
export function answerMark(mark:Bookmark):Bookmark{
  if(mark.page!==4 || mark.marks.length>=checks.length)return mark;
  return {...mark,marks:mark.marks+(mark.hint?"h":"s"),hint:false};
}
export function done(id:string,entries:Journal):boolean{
  return bookmark(id,entries).marks.length===checks.length || !!entries[bookKey(id,"evidence")];
}
export function pickStory(level:Level,entries:Journal){
  const band=localBand(level,entries);
  const unfinished=stories.filter(b=>!done(b.id,entries));
  const recent=unfinished.filter(b=>entries[storyKey(b.id)]).sort((a,b)=>entries[storyKey(b.id)].at-entries[storyKey(a.id)].at)[0];
  if(recent)return recent;
  const order:Placement[]=["vowels","teams","stories"];
  const first=order.indexOf(band);
  const sorted=order.slice(first).concat(order.slice(0,first)).flatMap(k=>unfinished.filter(b=>b.band===k));
  return sorted[0];
}
export function definition(w:WordCard):Challenge{
  const i=words.findIndex(item=>item.word===w.word);
  const options=[w.meaning,words[(i+3)%words.length].meaning,words[(i+7)%words.length].meaning];
  const offset=(i+1)%3;
  return {prompt:"What does “"+w.word+"” mean?",options:options.slice(offset).concat(options.slice(0,offset)),answer:w.meaning,clue:w.example,why:w.word+" means "+w.meaning+"."};
}
export function challenge(story:Story,step:number):Challenge{
  if(step===0)return story.sound;
  if(step===1)return definition(story.words[0]);
  if(step===2)return story.meaning;
  const [page,line]=story.evidence;
  return {prompt:"Which line supports this answer? “"+story.meaning.answer+"”",options:story.pages.map((lines,i)=>lines[i===page?line:0]),
    answer:story.pages[page][line],clue:"Look back at page "+(page+1)+".",why:story.meaning.why};
}
export function wordRound(level:Level,entries:Journal){
  const band=localBand(level,entries);
  function score(w:Word){
    const entry=entries[wordKey(w.id)];
    const rank=entry?.value==="hint"?0:entry?.value==="helped"?1:!entry?2:3;
    const helped=bookmark(w.story.id,entries).marks[1]==="h" && w.word===w.story.words[0].word;
    return rank*10+(w.story.band===band?0:2)+(entries[storyKey(w.story.id)]?0:1)-(helped?4:0);
  }
  return [...words].sort((a,b)=>{
    const first=entries[wordKey(a.id)],second=entries[wordKey(b.id)];
    if(first?.value==="solo" && second?.value==="solo")return first.at-second.at;
    return score(a)-score(b)||(first?.at??0)-(second?.at??0);
  }).slice(0,3);
}


const contexts:Record<string,[string,string,string]>={
  gust:["A ___ sent my kite soaring.","nap","pit"],
  nap:["The tired baby took a ___.","gust","sprout"],
  pit:["We filled the ___ with soil.","gust","nap"],
  sprout:["A green ___ pushed through the soil.","pit","barrier"],
  snug:["My mittens felt ___ on my hands.","faint","empty"],
  empty:["We poured out all the juice. The jug was ___.","snug","faint"],
  peers:["Raj ___ through a telescope at the moon.","waddles","vanished"],
  waddles:["A duck ___ along the path, rocking from side to side.","peers","vanished"],
  faint:["The whisper was so ___ that I could barely hear it.","empty","snug"],
  vanished:["The rabbit ___ from sight as it slipped into its burrow.","peers","waddles"],
  barrier:["We put up a ___ to keep balls out of the road.","habitat","nap"],
  habitat:["A pond is a good ___ for a frog.","barrier","gust"]
};
export function wordChallenge(w:Word,entries:Journal):Challenge{
  const last=entries[wordKey(w.id)]?.value;
  if(!last || last==="hint")return definition(w);
  const [prompt,one,two]=contexts[w.word];
  const options=[one,two];
  options.splice(words.indexOf(w)%3,0,w.word);
  return {prompt,options,answer:w.word,clue:w.meaning,why:prompt.replace("___",w.word)};
}

export function familyTip(id:string,entries:Journal){
  const mark=bookmark(id,entries);
  const i=mark.marks.indexOf("h");
  const lesson=soundLessons[id];
  const story=stories.find(s=>s.id===id)!;
  if(i===0)return "Say "+lesson.word+" and "+lesson.example+" together. "+lesson.tip;
  if(i===1)return "Ask for a new sentence with “"+story.words[0].word+".”";
  if(i>1)return "Open page "+(story.evidence[0]+1)+" and find a clue together. "+story.meaning.prompt;
  return mark.marks.length===4?"Ask your reader to retell the book in three sentences.":"Read the next page together and predict what will happen.";
}
