import { Anchor, Check, Crown, Fan, Gem, LockKeyhole } from "lucide-react";
import { chapters } from "@/lib/lantern-voyage";
import s from "./Academy.module.css";

export function Pin({index,earned=true}:{index:number;earned?:boolean}){
  const Icon=[Anchor,Fan,Gem,Crown][index];
  return <span className={s.pin} data-id={index} data-earned={earned} aria-hidden="true">
    {index===3?<svg viewBox="0 0 50 50" fill="currentColor">
      <path d="M16 17h18l-3-5-6-4-6 4Zm3 3h12v6H19Zm-3 8h18v3h-2l3 13H15l3-13h-2Zm-8-7-6-3v9l6-3Zm34 0 6-3v9l-6-3Z"/>
    </svg>:<Icon strokeWidth={2.4}/>}
  </span>;
}

export function Boat(){
  return <svg viewBox="0 0 120 118" className={s.boat} aria-hidden="true">
    <path d="M5 103Q16 97 29 102T59 102T89 102T117 102M24 111Q35 107 47 111T72 111T99 111" stroke="#cbf9ff" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <g className={s.hull}>
      <path d="M55 87V8" stroke="#512833" strokeWidth="7" strokeLinecap="round"/>
      <path d="M55 87V8" stroke="#e49042" strokeWidth="3"/>
      <path className={s.flag} d="M57 7Q71 0 87 12L73 13 78 20 57 18Z" stroke="#a82c43" strokeWidth="2" fill="#ff524d"/>
      <path d="M49 21Q23 45 15 76Q33 68 49 75Z" stroke="#9e4b2a" strokeWidth="3" fill="#ffcd48"/>
      <path d="M61 21Q99 36 104 72Q81 62 61 75Z" fill="#fff4c7" stroke="#ac5930" strokeWidth="3"/>
      <path d="M78 39 81 47 90 47 83 53 86 61 78 56 71 61 73 52 67 47 75 47Z" fill="#f89020"/>
      <path d="M10 81Q69 88 112 76L98 97Q64 106 28 99Z" fill="#a94935" stroke="#582433" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M12 82Q69 89 110 77" stroke="#ffc359" strokeWidth="5"/>
      {[35,57,79].map(x=><circle key={x} cx={x} cy={92} r="4" fill="#ffe5a9"/>)}
    </g>
  </svg>;
}

const ports=[[14,78],[41,44],[65,83],[87,39]];
export function Chart({count,open}:{count:number;open:(i:number)=>void}){
  return <div className={s.chart}>
    <svg viewBox="0 0 1000 563" className={s.route} aria-hidden="true">
      {["M140 440C270 446 333 402 321 326Q319 251 410 248","M410 248C463 309 344 366 429 466Q510 529 650 468","M650 468C878 553 1075 310 870 220"].map((d,i)=>
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke="#07376e" strokeOpacity=".55" strokeWidth="9"/>
          <path d={d} stroke={i<count?"#ffdc64":"white"} strokeWidth="5" strokeDasharray="4 13"/>
        </g>)}
    </svg>
    <div className={s.ship} data-stop={count}><Boat/></div>
    {ports.map(([x,y],i)=><button key={i} className={s.port} style={{left:x+"%",top:y+"%"}}
      disabled={i>count} aria-label={"Chapter "+(i+1)+" "+chapters[i].name+(i<count?" completed":i>count?" locked":" available")}
      aria-current={i===count?"step":undefined} onClick={()=>open(i)}>
      <b>{i<count?<Check/>:i>count?<LockKeyhole/>:i+1}</b><span>{chapters[i].name}</span>
    </button>)}
    {count===4 && <div className={s.beam}/>}
  </div>;
}

export function Scene({index,ending}:{index:number;ending:boolean}){
  return <div className={s.scene} data-id={index} data-end={ending} aria-hidden="true">
    <div className={s.lights}>
      {Array.from({length:12},(_,i)=><i key={i} style={{left:(i*37%97)+"%",animationDelay:-(i*1.3)+"s",bottom:(i*11%67)+"%"}}/>)}
    </div>
    <svg viewBox="0 0 120 50" className={s.birds} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round">
      {[0,1,2].map(i=><g key={i} transform={"translate("+i*39+" "+[21,4,28][i]+")"}>
        <path className={s.wings} d="M0 0Q10 0 15 9Q20 0 30 0"/>
      </g>)}
    </svg>
    <div className={s.sailing}><Boat/></div>
    {index===3 && ending && <div className={s.beam}/>}
  </div>;
}
