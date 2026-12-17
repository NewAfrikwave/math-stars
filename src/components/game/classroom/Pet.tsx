"use client";

import { useState } from "react";
import { Check, Heart, ShoppingBag } from "lucide-react";
import { coats, friends, items, names, purchased, readPet, shop, type Item, type Pet } from "@/lib/classroom-pet";
import type { Journal } from "@/lib/explorer";
import { record } from "../explorer/journal";
import s from "./Classroom.module.css";

function Hat({hat}:{hat:Pet["hat"]}){
  if(hat==="ribbon")return <g transform="translate(134,63) rotate(23)">
    <path d="M0 0Q-37-32-26 5Q-23 21 0 4Q27 24 27 0Q28-28 0 0" fill="#ed5276" stroke="#a3324b" strokeWidth="3"/>
    <circle r="9" fill="#ffc1a6"/>
  </g>;
  if(hat==="pilot")return <g fill="#5bc8cd" stroke="#55364a" strokeWidth="6">
    <path d="M39 100h122" fill="none"/>
    {[72,128].map(x=><g key={x}><rect x={x-25} y="82" width="50" height="40" rx="18" fillOpacity=".28"/><path d={"M"+(x-15)+" 99l9-9"} stroke="white" strokeWidth="4"/></g>)}
  </g>;
  if(hat==="bloom")return <g>{[0,1,2,3,4].map(i=><g key={i} transform={"translate("+(51+i*24.5)+" "+(55+4*(i-2)**2)+")"}>
    {Array.from({length:6},(_,j)=><ellipse key={j} transform={"rotate("+60*j+")"} cy="-9" rx="5" ry="8" fill="#fffbed"/>)}
    <circle r="7" fill="#ffad1c"/>
  </g>)}</g>;
  if(hat==="wizard")return <g transform="rotate(-10 100 65)">
    <path d="M60 62Q95-8 126 12L113 21L136 62Z" fill="#4e408c"/>
    <ellipse cx="100" cy="64" rx="57" ry="9" fill="#7362c4"/>
    <path d="M107 25a14 14 0 1 0 7 23q-18 0-7-23" fill="#ffe073"/>
  </g>;
  return null;
}

export function PetArt({pet}:{pet:Pet}) {
  const {kind,coat,hat}=pet;
  const fur=coats[coat];
  return <svg viewBox="0 0 200 200" className={s.petArt} aria-hidden="true">
    <ellipse cx="100" cy="185" rx="74" ry="10" fill="#3a234e" opacity=".16"/>
    <path className={s.tail} d="M139 166Q181 165 175 129" fill="none" stroke={fur} strokeWidth="24" strokeLinecap="round"/>
    <ellipse cx="100" cy="150" rx="49" ry="39" fill={fur}/>
    <ellipse cx="100" cy="158" rx="30" ry="27" fill="#fff5d9"/>
    {[1,-1].map(side=><g key={side} transform={side===1?"":"translate(200,0) scale(-1,1)"}>
      <ellipse cx="65" cy="179" rx="18" ry="11" fill="#fff5df"/>
      {kind==="rabbit"?<><ellipse cx="64" cy="49" rx="19" ry="46" fill={fur} transform="rotate(-14 64 49)"/><ellipse cx="64" cy="49" rx="10" ry="35" fill="#ffa59c" transform="rotate(-14 64 49)"/></>:
        kind==="kitten"?<><path d="M39 92L40 36Q42 24 56 35L90 61Z" fill={fur}/><path d="M49 75L50 45L73 61Z" fill="#ffaf98"/></>:
        <path d="M65 60C14 40 11 129 34 124Q53 123 65 60" fill="#79503e"/>}
    </g>)}
    <path d="M36 100Q36 48 100 48T164 100Q167 146 100 145Q33 146 36 100" fill={fur}/>
    {kind==="kitten" && <path d="M79 51l6 17 4-19 11 24 7-24 6 19 7-17" fill="#713a2b" opacity=".27"/>}
    <ellipse cx="100" cy="122" rx="37" ry="22" fill="#fff3dd"/>
    {[72,128].map(x=><g key={x}>
      <ellipse cx={x} cy="101" rx="8" ry="10" fill="#352541"/><circle cx={x-2} cy="97" r="3" fill="white"/>
      <ellipse cx={x+(x===72?-14:14)} cy="117" rx="9" ry="5" fill="#fa8984" opacity=".65"/>
    </g>)}
    <path d="M92 114Q100 109 108 114Q100 127 92 114" fill="#553142"/>
    <path d="M89 123q6 8 11-3 6 11 12 3" stroke="#553142" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <Hat hat={hat}/>
  </svg>;
}

type Props={profile:string;entries:Journal;balance:number;refresh:()=>Promise<void>;online:boolean};
export function PetShop({profile,entries,balance,refresh,online}:Props){
  const pet=readPet(entries);
  const [preview,show]=useState<Item|null>(null);
  const [busy,setBusy]=useState(false);
  const [note,say]=useState("");
  const [jump,play]=useState(0);
  function change(field:keyof Pet,value:string){
    void record(profile,[["pet/"+field,value]]);
    show(null);say("");
  }
  async function buy(id:Item){
    if(busy || !online)return;
    setBusy(true);
    try{
      const response=await fetch("/api/classroom",{method:"POST",headers:{"Content-Type":"application/json","x-profile-id":profile},body:JSON.stringify({item:id})});
      const result=await response.json();
      if(!response.ok){say(result.error||"Please try again.");return;}
      await refresh();
      await record(profile,[["pet/hat",id]]);
      show(null);say(shop[id].title+" is yours!");
    }catch{say("Connect to the internet and check your collection.");}
    finally{setBusy(false);}
  }
  return <div className={s.petShop}>
    <div className={s.studio}>
      <button className={s.petButton} aria-label={"Play with "+pet.name} onClick={()=>{play(jump+1);say(pet.name+" did a happy hop!");}}>
        <span key={jump} className={jump?s.hop:""}><PetArt pet={preview?{...pet,hat:preview}:pet}/></span>
        <b><Heart size={18} fill="#f97974"/> {pet.name}</b>
      </button>
      <p>Tap your friend to play.</p>
      <div className={s.picks} role="group" aria-label="Pet type">{Object.entries(friends).map(([key,label])=>
        <button key={key} aria-pressed={pet.kind===key} onClick={()=>change("kind",key)}>{label}</button>)}</div>
      <div className={s.picks} role="group" aria-label="Fur color">{Object.entries(coats).map(([key,color])=>
        <button key={key} aria-label={key} aria-pressed={pet.coat===key} onClick={()=>change("coat",key)}><i style={{backgroundColor:color}}/></button>)}</div>
      <label>Choose a name <select value={pet.name} onChange={e=>change("name",e.target.value)}>{names.map(name=><option key={name}>{name}</option>)}</select></label>
    </div>
    <div className={s.store}>
      <h2><ShoppingBag/> Acorn shop</h2>
      <p>Earn 2 acorns the first time you finish each book or math lesson. Acorns are only for play.</p>
      <div className={s.items}>{items.map(item=>{
        const owned=purchased(entries,item);
        return <button key={item} disabled={busy} aria-pressed={preview===item || !preview && pet.hat===item}
          onClick={()=>{say("");if(owned)change("hat",item);else show(item);}}>
          <PetArt pet={{...pet,hat:item}}/>
          <b>{shop[item].title}</b><small>{owned?(pet.hat===item?"Wearing":"Wear it"):shop[item].price+" acorns"}</small>
        </button>;
      })}</div>
      <div className={s.checkout}>
        {preview?<><b>Try on · {shop[preview].title}</b>
          <p>{balance>=shop[preview].price?balance+" − "+shop[preview].price+" = "+(balance-shop[preview].price)+" acorns left":"Earn "+(shop[preview].price-balance)+" more acorns."}</p>
          <button className={s.primary} disabled={busy || !online || balance<shop[preview].price} onClick={()=>void buy(preview)}><Check size={18}/> Buy for {shop[preview].price} acorns</button>
          <button disabled={busy} onClick={()=>{show(null);say("");}}>Cancel</button>
        </>:<button disabled={busy || pet.hat==="none"} onClick={()=>change("hat","none")}>Take off accessory</button>}
        <p role="status">{busy?"Saving…":note}</p>
      </div>
    </div>
  </div>;
}
