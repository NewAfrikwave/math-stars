"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { bookSets, type LittleBook } from "@/lib/decodable-books";
import s from "./Classroom.module.css";

export const pondBooks=["fin","duck","boat"].map(id=>bookSets.flatMap(set=>set.books).find(book=>book.id===id)!);

function Child({girl,fan}:{girl:boolean;fan:boolean}) {
  return <g transform="translate(74 79)">
    <path d="M-5 76h52l19 15v46H49v-30H-5" fill="#3d567f"/>
    <path d="M48 135h20l11 10H48Z" fill="#ef8443"/>
    <path d="M-9 50q0-19 15-20h15q16 4 18 52h-48Z" fill={girl?"#f59250":"#6b56ad"}/>
    <circle cy="4" cx="10" r="29" fill={girl?"#a85e43":"#e69e65"}/>
    <path d="M-17 21Q-40-29 6-30T40-6L23-16Q18-3-9 0v17Z" fill="#503133"/>
    {girl && <circle cx="-16" cy="-24" r="16" fill="#503133"/>}
    <circle cx="24" cy="1" r="3" fill="#242139"/>
    <path d="M25 15q6 1 9-6" fill="none" stroke="#502c2d" strokeWidth="2"/>
    <g className={fan?s.fan:undefined}>
      <path d="M6 49l11 16 31-7" fill="none" stroke={girl?"#a85e43":"#e69e65"} strokeWidth="12" strokeLinecap="round"/>
      {fan && <path d="M52 58l1-39q38-2 40 34Z" fill="#fbea9c" stroke="#ac5340" strokeWidth="3"/>}
    </g>
  </g>;
}
export function PondScene({id,frame}:{id:string;frame:number}){
  const duck=id==="duck";
  const boat=id==="boat";
  return <svg className={s.pond} viewBox="0 0 520 240" aria-hidden="true">
    <rect width="520" height="240" fill="#a6e3ec"/><circle cx="420" cy="49" r="28" fill="#ffed9b"/>
    <path d="M0 83Q101 14 250 90Q374 34 520 71V142H0Z" fill="#68a887"/>
    <path d="M0 112Q271 95 520 117V240H0Z" fill="#3a99ad"/>
    <path d="M0 168q285 49 520-23v95H0Z" fill="#57bdc3"/>
    <g stroke="#b7ebe1" strokeWidth="4" strokeLinecap="round">
      <path d="M228 136h34m18 8h42m114 17h38M329 210h40m-172 0h49m-221 12h68"/>
    </g>
    <path fill="#653f34" d="M126 157h19v65h-19ZM18 157h19v58H18Z"/>
    <path fill="#9f543a" d="M0 150h171v23H0Z"/>
    <path fill="#e3984c" d="M0 138h152l20 18H0Z"/>
    {duck?<>
      {frame>0 && <g className={s.pup}>
        <ellipse cx="38" cy="122" rx="28" ry="18" fill="#e7a059"/>
        <path d="M17 120Q4 118 7 101M23 129v17m27-16v17" stroke="#d88e4a" strokeWidth="10" fill="none" strokeLinecap="round"/>
        <circle cx="61" cy="104" r="21" fill="#edac69"/><ellipse cx="49" cy="110" rx="9" ry="18" fill="#935443"/>
        <circle cx="70" cy="100" r="3"/><circle cx="81" cy="108" r="5"/>
      </g>}
      <g className={frame===2?s.duckJump:undefined}>
        <path d="M96 113q30 7 47-7 18 39-21 36-19-1-26-29Z" fill="#ffe277"/>
        <circle cx="140" cy="97" r="17" fill="#ffda57"/><path d="M152 97l18 5-18 4Z" fill="#ec7321"/>
        <circle cx="146" cy="94" r="2.6"/><ellipse cx="122" cy="124" rx="12" ry="7" fill="#f7ac42"/>
      </g>
    </>:<Child girl={boat} fan={boat && frame===2}/>}
    {id==="fin" && frame>0 && <g className={s.fin}>
      <path d="M310 183q0-33-25-46 39-8 68 46Z" fill="#3b5779"/>
      <path d="M290 183h80" stroke="#dcfaf1" strokeWidth="5" strokeLinecap="round"/>
      {frame===2 && <path d="M326 115v-17m21 25 13-14m-55 12-12-15" stroke="#fff6ad" strokeWidth="5" strokeLinecap="round"/>}
    </g>}
    {boat && <g className={s.boat} style={{transform:"translate("+[169,304,402,151][frame]+"px,185px)"}}>
      <path fill="#ffecd4" d="M0 0l-17-27 42 12 8-33 12 32 31-12L59 0Z"/>
      <path fill="#d9825c" d="M-17-27l43 12 34 15H0Z"/>
      <path fill="#fcab70" d="M11 0l65-28L59 0Z"/>
    </g>}
    {boat && frame>=2 && <path d={frame===2?"M160 117h80q22 0 10-12":"M480 90H335q-27 0-14-12"} stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" className={s.wind}/>}
    <g fill="#236d58"><path d="M520 240h-67l-13-30 32 23-10-70 21 58 23-75-4 64 18-29Z"/><ellipse cx="399" cy="224" rx="29" ry="7"/></g>
  </svg>;
}

export function PondPlayer({book}:{book:LittleBook}){
  const [frame,set]=useState(0);
  const [playing,play]=useState(()=>typeof window!=="undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const end=frame===book.lines.length-1;
  useEffect(()=>{
    if(end || !playing)return;
    const timer=window.setTimeout(()=>set(frame+1),4200);
    return ()=>window.clearTimeout(timer);
  },[frame,playing,end]);
  return <div className={s.player}>
    <PondScene id={book.id} frame={frame}/>
    <p aria-live="polite">{book.lines[frame]}</p>
    <div className={s.picks}>
      <button onClick={()=>{if(end){set(0);play(true);}else play(!playing);}}>
        {end?<><RotateCcw size={16}/> Replay story</>:playing?<><Pause size={16}/> Pause</>:<><Play size={16}/> Play story</>}
      </button>
      <button disabled={end} onClick={()=>{play(false);set(frame+1);}}><SkipForward size={16}/> Next scene</button>
    </div>
  </div>;
}
