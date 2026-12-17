"use client";

import { useId } from "react";
import type { WorldTask } from "@/lib/practice-worlds";
import s from "./Worlds.module.css";

function Pines({x,y,size}:{x:number;y:number;size:number}) {
  return <g transform={"translate("+x+" "+y+") scale("+size+")"}>
    <path fill="#112743" d="M-7 0v-56h14V0z"/>
    <path fill="#124454" d="M0-173l-39 70h15l-30 55h18l-28 33H64L36-48h18l-30-55h15Z"/>
    <path fill="#0e3549" d="M0-173L-7-95l12-8-13 61 10-6L-7-15H64L36-48h18l-30-55h15Z"/>
  </g>;
}

function Backdrop({night,id}:{night:boolean;id:string}) {
  const sky=night?["#121b4a","#414980","#e99a89"]:["#40a9db","#a2e6f6","#ffdb92"];
  return <>
    <defs>
      <linearGradient id={id+"sky"} x2="0" y2="1">
        <stop stopColor={sky[0]}/><stop offset=".68" stopColor={sky[1]}/><stop offset="1" stopColor={sky[2]}/>
      </linearGradient>
      <radialGradient id={id+"halo"}><stop stopColor="#fff7a0" stopOpacity=".9"/><stop offset="1" stopColor="#ffd458" stopOpacity="0"/></radialGradient>
      <linearGradient id={id+"silk"} x1="0" x2=".9" y2=".3">
        <stop stopColor="#ff9670"/><stop offset=".5" stopColor="#ef564c"/><stop offset="1" stopColor="#b42b50"/>
      </linearGradient>
      <linearGradient id={id+"glass"} x2=".7" y2="1">
        <stop stopColor="#fda62a"/><stop offset="1" stopColor="#bd4615"/>
      </linearGradient>
    </defs>
    <rect width="720" height="340" fill={"url(#"+id+"sky)"}/>
    <circle cx="592" cy="57" r="109" fill={"url(#"+id+"halo)"}/>
    <circle cx="592" cy="57" r="33" fill={night?"#fff6d3":"#fff4a2"}/>
    {night?<>
      {[[-8,0],[8,14],[16,-7]].map(([x,y])=><circle key={x} cx={592+x} cy={57+y} r="6" fill="#f6dfa9"/>)}
      {Array.from({length:38},(_,i)=><circle key={i} cx={10+i*137%705} cy={6+i*73%194} r={i%4===0?2.4:1.2} fill="#fffbe6" opacity=".72"/>)}
    </>:<g fill="#fff" opacity=".78">
      {[[-25,67,1],[275,93,.64],[500,74,.9],[152,132,.55],[655,125,.7]].map(([x,y,scale])=>
        <path key={x} transform={"translate("+x+" "+y+") scale("+scale+")"} d="M0 0a25 25 0 0 1 29-24 38 38 0 0 1 72 3 20 20 0 0 1 24 10 21 21 0 0 1 29 11Z"/>)}
    </g>}
    <path fill={night?"#41406e":"#76a6ba"} d="M0 194l83-61 109 89 127-100 125 93 76-62 112 77 88-77v187H0Z"/>
    {!night && <path fill="#fff5ee" d="M255 172l64-50 69 51-41-15-19 14-24-20-19 17-7-9Z"/>}
    <path fill={night?"#26305a":"#5398a0"} d="M0 177Q130 274 310 222T720 184v156H0Z"/>
    <path fill={night?"#145065":"#55af8a"} d="M0 200Q180 215 328 289Q610 201 720 228v112H0Z"/>
    <path fill={night?"#13364e":"#237c71"} d="M0 240Q88 255 304 290T720 242v98H0Z"/>
    <path fill={night?"#5895b2":"#86dadd"} d="M346 268q142 8 69 21t78 51H175q31-25 155-38t16-34Z"/>
    <path fill="none" stroke="#ffffff80" strokeWidth="3" strokeLinecap="round" d="M345 277h43m-46 36h55m-110 14h45m45-42h21"/>
    {night && <>
      {[[34,299,1.7],[87,311,.85],[705,314,1.65],[631,313,.82],[567,312,.48],[156,304,.42]].map(([x,y,size])=><Pines key={x} x={x} y={y} size={size}/>)}
      <path d="M0 277q84 13 252 63H0ZM720 276Q581 280 462 340h258Z" fill="#082539"/>
    </>}
    {Array.from({length:18},(_,i)=>{
      const x=i%2?524+((i*71)%194):14+((i*41)%185);
      const y=260+(i*37)%75;
      return <g key={i} transform={"translate("+x+" "+y+")"}>
        {night && <circle r="12" fill={"url(#"+id+"halo)"}/>}
        <circle r="2.7" fill={night?"#fff9b1":"#fff3cc"}/>
      </g>;
    })}
  </>;
}

function Balloon({id}:{id:string}) {
  return <g>
    <path d="M-21-48l8 42h26l8-42" stroke="#673f3d" strokeWidth="4" fill="none"/>
    <path d="M-16-43C-29-63-56-78-56-110a56 53 0 0 1 112 0c0 32-27 47-40 67Z" fill={"url(#"+id+"silk)"} stroke="#ac4140" strokeWidth="2"/>
    <path d="M0-163C-53-149-31-85-8-43H8C31-85 53-149 0-163Z" fill="#ffdb79"/>
    <path d="M0-163C-17-130-12-100 0-43C12-100 17-130 0-163" fill="#fff2be"/>
    <path stroke="#fff3cf" strokeWidth="4" fill="none" d="M-56-110q14 34 29 3 27 37 54 0 15 31 29-3"/>
    <path d="M-17-42H17M-16-22H16" strokeLinecap="round" stroke="#803e35" strokeWidth="8"/>
    <path d="M-15-19h30l-3 17h-24Z" fill="#d98439"/><path d="M-12-12h24" stroke="#ffbe60" strokeWidth="3"/>
  </g>;
}

function Lantern({lit,n,id}:{lit:boolean;n:number;id:string}) {
  const cols=n===1?1:n<=4?2:3;
  const rows=Math.ceil(n/cols);
  return <g>
    <path d="M-14 5v-9a14 14 0 0 1 28 0V5M0 119v23" fill="none" stroke="#d18c50" strokeWidth="5"/>
    <path d="M-7 146l4-17H3l4 17Z" fill="#f96845"/>
    <rect x="-45" y="0" width="90" height="118" rx="32" stroke={lit?"#ffe074":"#88a7ba"} strokeWidth="4" fill={lit?"url(#"+id+"glass)":"#182d4d"}/>
    <path d="M-30 0h60M-30 118h60" stroke="#723633" strokeWidth="15" strokeLinecap="round"/>
    <path d="M-30-3h60M-30 115h60" stroke="#ffbd51" strokeWidth="5" strokeLinecap="round"/>
    {Array.from({length:n},(_,i)=>{
      const cx=(i%cols-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2)*24;
      const cy=59+(Math.floor(i/cols)-(rows-1)/2)*28;
      return <circle className={s.light} key={i} cx={cx} cy={cy} r={n===1?17:10} fill={lit?"#fffe9d":"#b8d6e9"} stroke={lit?"#fffbd7":"#7191a9"} strokeWidth="2"/>;
    })}
  </g>;
}

export function WorldScene({task,position,reveal=false}:{task:WorldTask;position:number;reveal?:boolean}) {
  const id="world"+useId().replace(/[^a-zA-Z0-9]/g,"");
  const night=task.world==="grove";
  const {steps,group,values}=task;
  // On a number line, smaller values are always on the left.
  const spacing=(group<0?-564:564)/steps;
  const start=group<0?642:78;
  return <svg className={s.art} viewBox="0 0 720 340" aria-hidden="true">
    <Backdrop night={night} id={id}/>
    {night?<g>
      <path d="M-10 18Q360 103 730 18" fill="none" stroke="#1f1928" strokeWidth="7"/>
      {Array.from({length:steps},(_,i)=>{
        const x=360+(i-(steps-1)/2)*Math.min(158,656/steps);
        const y=96-36*((x-360)/360)**2;
        return <g key={i} transform={"translate("+x+" "+y+")"}>
          <path d="M0-39V-14" stroke="#eaa055" strokeWidth="4"/>
          {i<position && <circle cx="0" cy="60" r="98" fill={"url(#"+id+"halo)"}/>}
          <g className={i<position?s.lit:undefined}><Lantern lit={i<position} n={group} id={id}/></g>
          {reveal && i<position && <text className={s.lanternNumber} y="182">{task.division?group:values[i+1]}</text>}
        </g>;
      })}
    </g>:<g>
      <path d="M78 216H642" stroke="#25445e" strokeWidth="6" strokeLinecap="round"/>
      {values.map((n,i)=><g key={i} transform={"translate("+(start+i*spacing)+" 216)"}>
        {i>0 && <path d={"M"+(-spacing)+" -12q"+spacing/2+" -45 "+spacing+" 0"} fill="none" stroke={i<=position?"#ffd253":"#f6fcff"} strokeDasharray={i<=position?"none":"6 6"} strokeWidth="6"/>}
        <circle r="11" fill={i<=position?"#ffe059":"white"} stroke="#1e3b52" strokeWidth="5"/>
        <rect x="-42" y="22" width="84" height="48" rx="14" fill={i===position?"#ffda61":"#fffaf0"}/>
        <text y="58">{i===0 || reveal && i<=position?n:"?"}</text>
      </g>)}
      <g className={s.balloon} style={{transform:"translate("+(start+spacing*position)+"px, 190px)"}}>
        <g key={position} className={position?s.lift:undefined}><Balloon id={id}/></g>
      </g>
    </g>}
  </svg>;
}
