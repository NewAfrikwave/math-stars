import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Gem, Moon, Star, Sun, Undo2 } from "lucide-react";
import { boatAt, glow, type Puzzle } from "@/lib/lantern-voyage";
import { Boat } from "./StoryArt";
import s from "./Academy.module.css";

const symbols=[Sun,Moon,Star],names=["Sun","Moon","Star"];
const arrows=[ArrowUp,ArrowRight,ArrowDown,ArrowLeft],directions=["Up","Right","Down","Left"];
export function IslandPuzzle({p,trail,tap,undo}:{p:Puzzle;trail:string;tap:(i:number)=>void;undo:()=>void}){
  const n=trail.length;
  if(p.kind==="crates")return <div className={s.logic}>
    <div className={s.slots} aria-label="Loaded crates">{p.crates.map((_,i)=><span key={i}>{i<n?p.crates[Number(trail[i])]:"?"}</span>)}</div>
    <div className={s.tiles}>{p.crates.map((value,i)=>
      <button className={s.crate} key={i} disabled={trail.includes(String(i))} onClick={()=>tap(i)}>{value}</button>)}</div>
  </div>;
  if(p.kind==="flags")return <div className={s.logic}>
    <div className={s.bunting}>
      {[p.unit,p.unit,trail.padEnd(p.solution.length,"?")].map((set,j)=><div key={j}>
        {[...set].map((symbol,i)=>{
          const Icon=symbol==="?"?null:symbols[Number(symbol)];
          return <span key={i} data-flag={symbol} role="img" aria-label={Icon?names[Number(symbol)]:"missing"}>{Icon?<Icon/>:"?"}</span>;
        })}
      </div>)}
    </div>
    <div className={s.tiles}>{symbols.map((Icon,i)=><button key={i} data-flag={i} onClick={()=>tap(i)}><Icon/>{names[i]}</button>)}</div>
  </div>;
  if(p.kind==="gems"){
    const total=glow(p.gems,trail);
    return <div className={s.logic}>
      <div className={s.gauge} data-over={total>p.goal}>
        <output aria-live="polite">{trail.length>1?[...trail].map(d=>p.gems[Number(d)]).join(" + ")+" = "+total:total+(total===1?" unit of light":" units of light")}</output>
        <progress value={Math.min(p.goal,total)} max={p.goal} aria-label="Crystal power"/>
      </div>
      <div className={s.tiles}>{p.gems.map((value,i)=><button aria-label={value+" crystal"} aria-pressed={trail.includes(String(i))}
        key={i} className={s.gem} onClick={()=>tap(i)}><Gem/>{value}</button>)}</div>
      <button className={s.undo} onClick={undo} disabled={!trail.length}><Undo2 size={18}/>Undo</button>
    </div>;
  }
  const {x,y}=boatAt(p.size,trail);
  return <div className={s.logic}>
    <div className={s.directions}>{[...p.solution].map((d,i)=>{
      const Arrow=arrows[Number(d)];
      return <span key={i} data-taken={i<n} aria-current={i===n?"step":undefined} role="img" aria-label={directions[Number(d)]}>{i<n?<Check/>:<Arrow/>}</span>;
    })}</div>
    <div className={s.ocean} style={{gridTemplateColumns:"repeat("+p.size+",1fr)"}} role="img" aria-label={"Boat in row "+(y+1)+", column "+(x+1)}>
      {Array.from({length:p.size*p.size},(_,i)=><span key={i}>{i===p.size-1?<Star fill="#ffd452"/>:i===y*p.size+x?<Boat/>:null}</span>)}
    </div>
    <div className={s.tiles}>{arrows.map((Arrow,i)=><button aria-label={"Steer "+directions[i]} key={i} onClick={()=>tap(i)}><Arrow/></button>)}</div>
  </div>;
}
