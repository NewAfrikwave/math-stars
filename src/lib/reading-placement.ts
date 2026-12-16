import { bookKey, bookSets } from "./decodable-books";
import type { Journal, Trail } from "./explorer";

export const readingBands = {
  auto: "Follow math grade",
  vowels: "Short vowels",
  teams: "Letter teams",
  stories: "Story clues",
} as const;
export type Band = keyof typeof readingBands;
export type Placement = Exclude<Band,"auto">;
export const readingKey = "reading/placement";
export const isBand = (value:string):value is Band => Object.hasOwn(readingBands,value);

export const readingCheck = [
  { prompt:"Which word goes with the picture?", picture:"🐈", words:["cap","cat","cot"], answer:1 },
  { prompt:"Find the word for this picture.", picture:"☀️", words:["sun","sit","run"], answer:0 },
  { prompt:"Which word starts with the same sound as shop?", words:["sock","chop","ship"], answer:2 },
  { prompt:"Which word ends with the same sound as duck?", words:["dust","rock","rush"], answer:1 },
  { prompt:"Why did Mia open her umbrella?", line:"Rain tapped the path. Mia opened her umbrella and walked on.", words:["To stay dry","To find a path","To look for the sun"], answer:0 },
  { prompt:"What happened before Sam ate?", line:"Sam put a pear in his bag. He rode to the park. There he ate the pear.", words:["He went home","He picked a plum","He rode to the park"], answer:2 },
];

export function recommendReading(answers:number[]):Placement {
  const right=readingCheck.map((q,i)=>answers[i]===q.answer);
  if(!right[0] || !right[1]) return "vowels";
  if(!right.slice(2).every(Boolean)) return "teams";
  return "stories";
}
export function readingBand(entries:Journal):Band {
  const value=entries[readingKey]?.value;
  return value && isBand(value)?value:"auto";
}
export function activityLevel(level:string,trail:Trail,entries:Journal) {
  const band=readingBand(entries);
  if(band==="auto" || (trail!=="read" && trail!=="sounds")) return level;
  return band==="stories" || (band==="teams" && trail==="sounds") ? "grade3":"grade1";
}
export function readingOrder(entries:Journal) {
  const band=readingBand(entries);
  const start=band==="stories"?"ai":band==="teams"?"sh":"short-a";
  const index=bookSets.findIndex(set=>set.id===start);
  return bookSets.slice(index).concat(bookSets.slice(0,index));
}
export function suggestedBook(entries:Journal) {
  const books=readingOrder(entries).flatMap(set=>set.books);
  const unfinished=books.filter(book=>!entries[bookKey(book.id,"evidence")]);
  return unfinished.find(book=>entries[bookKey(book.id,"word")]) ?? unfinished[0];
}
