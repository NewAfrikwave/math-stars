"use client";

import { useState } from "react";
import { RotateCcw, Star } from "lucide-react";
import type { BuildModel } from "./builders";
import s from "./BuilderBoard.module.css";

type Props = {
  model:BuildModel;
  guided:boolean;
  solved:boolean;
  onCheck:(amount:string)=>void;
};

export function BuilderBoard({model,guided,solved,onCheck}:Props) {
  const [retry,setRetry]=useState("");
  const [picked,setPicked]=useState<number[]>([]);
  const count=picked.length;
  const frame=model.type==="frame";
  const fixed=frame?model.filled:0;
  const equivalent=!frame && model.parts!==model.size;
  const goal=frame?model.target-fixed:model.reference*model.size/model.parts;
  const target=frame?model.target:model.size;
  const cells=Array.from({length:model.size},(_,i)=>i);
  const nextSpot=cells.find(i=>i>=fixed && !picked.includes(i));
  function toggle(i:number) {
    setRetry("");
    if(frame) setPicked(picked.includes(i)?picked.filter(n=>n!==i):[...picked,i]);
    else setPicked(cells.slice(0,i===count-1?i:i+1));
  }
  return <div className={s.board}>
    <p>{frame?"Tap an empty spot to add a star. Tap a blue star to take it back.":"Tap the last piece you want to light up. Tap it again to go back one."}</p>
    <div className={frame?s.frame:s.strips}>
      {!frame && (equivalent || guided) && <>
        <div className={s.bar} role="img" aria-label={model.reference+" of "+model.parts+" parts shaded in gold"}>
          {Array.from({length:model.parts},(_,i)=><span key={i} data-gold={i<model.reference}/>)}
        </div>
        <strong>{model.reference}/{model.parts}</strong>
      </>}
      <div className={frame?s.grid:s.bar} role="group" aria-label={frame?"Star frame":"Your fraction strip"}>
        {cells.map(i=>{
          const selected=picked.includes(i);
          const locked=i<fixed;
          const suggest=guided && count<goal && i===nextSpot;
          return <button key={i} aria-pressed={selected || locked} disabled={locked || solved}
            data-gold={locked} data-suggest={suggest}
            aria-label={(frame?"Spot ":"Piece ")+(i+1)+(locked?", starting star":suggest?", try here":"")}
            onClick={()=>toggle(i)}>
            {frame && <Star aria-hidden="true" fill={locked || selected?"currentColor":"none"}/>}
            {!frame && i+1}
          </button>;
        })}
      </div>
      <strong aria-live="polite">{frame?fixed+" + "+count+" = "+(fixed+count):count+"/"+target}</strong>
    </div>
    {guided && !solved && <p>{count===goal?"That fits! Check your work.":count>goal?"A little too much. Take a piece back.":"Try the dotted spot."}</p>}
    {!guided && <p role="status">{retry}</p>}
    {!solved && <div className={s.actions}>
      <button disabled={!count} onClick={()=>{setRetry("");setPicked([]);}}><RotateCcw size={18}/> Reset</button>
      <button disabled={!count} onClick={()=>{
        setRetry(count===goal?"":count<goal?"Add a little more and try again.":"Take a little away and try again.");
        onCheck(String(count));
      }}>Check my work</button>
    </div>}
  </div>;
}
