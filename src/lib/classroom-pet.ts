import { bookSets, bookKey, pages } from "./decodable-books";
import type { Journal } from "./explorer";

export const shop = {
  ribbon: {title:"Berry bow",price:2},
  pilot: {title:"Pilot goggles",price:4},
  bloom: {title:"Daisy crown",price:6},
  wizard: {title:"Moon hat",price:8},
} as const;
export type Item = keyof typeof shop;
export const items = Object.keys(shop) as Item[];
export const isItem = (id:string):id is Item=>Object.hasOwn(shop,id);
export const friends = { kitten:"Kitten", pup:"Puppy", rabbit:"Bunny" };
export const coats = { ginger:"#ec9751", cloud:"#e9e6dc", cocoa:"#ae6e48", lilac:"#b7a2df" };
export const names = ["Maple","Pebble","Nori","Scout","Luna","Sunny"];
export type Pet = {kind:keyof typeof friends; coat:keyof typeof coats; name:string; hat:Item|"none"};
export const firstPet:Pet = {kind:"kitten",coat:"ginger",name:"Maple",hat:"none"};
export function validPet(field:string,value:string){
  switch(field){
    case "kind":return Object.hasOwn(friends,value);
    case "name":return names.includes(value);
    case "coat":return Object.hasOwn(coats,value);
    case "hat":return value==="none" || isItem(value);
    default:return false;
  }
}
export function purchased(entries:Journal,id:Item){
  return !!entries["purchase/"+id];
}
export function readPet(entries:Journal):Pet{
  const pet={...firstPet};
  for(const field of Object.keys(pet) as (keyof Pet)[]){
    const id=entries["pet/"+field]?.value;
    if(id && validPet(field,id))Object.assign(pet,{[field]:id});
  }
  if(pet.hat!=="none" && !purchased(entries,pet.hat))pet.hat="none";
  return pet;
}

// Each distinct lesson and fully finished book earns two acorns. Replaying
// does not mint more. A receipt stores the paid price, even if the catalog changes.
export function wallet(completed:number,entries:Journal) {
  const books=bookSets.flatMap(set=>set.books).filter(book=>pages.every(page=>entries[bookKey(book.id,page)]?.value==="done")).length;
  const earned=2*(completed+books);
  const spent=items.reduce((sum,id)=>sum+Number(entries["purchase/"+id]?.value??0),0);
  return {earned,spent,balance:Math.max(0,earned-spent),books};
}
