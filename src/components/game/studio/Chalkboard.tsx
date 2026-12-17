import Image from "next/image";
import type { CSSProperties } from "react";
import type { Model, Slide } from "@/lib/pip-studio";
import { ProblemVisualRenderer } from "@/components/visuals/ProblemVisualRenderer";
import s from "./Studio.module.css";

const delay=(index:number)=>({"--delay":index+"ms"} as CSSProperties);

function Apple({green}:{green:boolean}){
  return <g>
    <path d="M0-15Q-2-29-11-30" stroke="#ffc887" strokeWidth="5" fill="none"/>
    <path d="M0-16Q-1-34 23-33Q21-18 0-16" fill="#66e49c"/>
    <path d="M0-14C-33-31-30 22-9 25Q0 22 9 25C30 22 33-31 0-14Z" fill={green?"#b1e646":"#ff5d52"} stroke={green?"#dfffa0":"#ffc295"} strokeWidth="2"/>
    <ellipse cx="-13" cy="-6" rx="4" ry="7" transform="rotate(28 -13 -6)" fill="white" opacity=".8"/>
  </g>;
}

function Counters({kind,a,b,beat}:Model){
  const frame=kind==="missing" || kind==="bridge";
  const count=kind==="take" || kind==="count" || (!beat && kind==="join") || (!beat && kind==="missing")?a:a+b;
  const cols=frame?5:Math.min(5,count);
  const box=(i:number)=>[55+(i%cols)*72,61+Math.floor(i/cols)*77];
  const width=frame?680:cols*72+38;
  const height=frame || count>5?196:130;
  return <svg viewBox={"0 0 "+width+" "+height} aria-hidden="true">
    {frame && Array.from({length:10},(_,i)=>{
      const [x,y]=box(i);
      return <rect key={i} x={x-33} y={y-36} width="66" height="72" rx="11" stroke="#c7eee1" strokeWidth="2" fill="#fff" fillOpacity=".09"/>;
    })}
    {Array.from({length:count},(_,i)=>{
      const extra=kind==="bridge" && i>=(beat?10:a);
      const j=i-(beat?10:a);
      const [x,y]=extra?[456+j%4*61,61+Math.floor(j/4)*77]:box(i);
      const removed=kind==="take" && i>=a-b && beat>0;
      const number=kind==="count" && beat>0;
      // Move the same green counters into the ten frame, leaving the extras outside.
      const bridge=kind==="bridge" && i>=a && beat===1;
      const fromX=456+(i-a)%4*61,fromY=61+Math.floor((i-a)/4)*77;
      return <g key={i} transform={"translate("+x+" "+y+")"}>
        <g className={bridge?s.slide:s.counter} style={bridge?{
          ...delay((i-a)*230),"--dx":(fromX-x)+"px","--dy":(fromY-y)+"px"
        } as CSSProperties:delay(i*(number?275:110))}>
          <g opacity={removed ? .38 : 1}><Apple green={i>=a}/></g>
          {removed && <path d="M-22-22L22 22M22-22L-22 22" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>}
          {number && <text textAnchor="middle" y="11" fontSize="25" fontWeight="650" fill="#44142b">{i+1}</text>}
        </g>
      </g>;
    })}
  </svg>;
}

function Diagram({model}:{model:Model}){
  const {kind,a,b,beat}=model;
  if(kind==="groups")return <svg viewBox={"0 0 "+(b*55+30)+" "+(a*48+16)} aria-hidden="true">
    {Array.from({length:beat?a:1},(_,i)=><g key={i} transform={"translate(15 "+(8+i*48)+")"}>
      <g className={s.counter} style={delay(i*430)}>
        <rect width={b*55} height="44" rx="12" fill="#63cfa4" fillOpacity=".19" stroke="#8fe1cd"/>
        {Array.from({length:b},(_,j)=><path key={j} transform={"translate("+(28+55*j)+" 22)"} d="M0-17L5-6L18-5L9 4L11 16L0 10L-11 16L-9 4L-18-5L-5-6Z" fill="#ffda54" stroke="#fff4a4" strokeWidth="2"/>)}
      </g>
    </g>)}
  </svg>;
  if(kind==="fraction")return <svg viewBox="0 0 552 156" aria-hidden="true">
    {[1,2].slice(0,beat?2:1).map(row=><g key={row} transform={"translate(6 "+(row===1?8:90)+")"}>
      {Array.from({length:b*row},(_,j)=>
        <rect key={j} className={s.counter} style={delay(j*95)} x={540*j/(b*row)} width={540/(b*row)-3} height="58" rx="6"
          fill={j<row*a?row===1?"#ffcd4f":"#5cdec8":"#216858"} stroke="#edfef1" strokeWidth="2"/>)}
    </g>)}
  </svg>;
  if(kind==="split")return <svg viewBox="0 0 536 180" aria-hidden="true">
    {[a-a%10,a%10].map((n,i)=><g key={n} transform={"translate("+(i?317:35)+" 6)"}>
      <g className={s.counter} style={delay(380*i)}>
        <rect width={i?210:279} height="163" rx="14" fill={i?"#ffdb68":"#8eecd6"}/>
        <text x={i?105:139} y={beat?65:96} fill="#153858" fontSize="39" textAnchor="middle">{n} × {b}</text>
        {beat>0 && <text x={i?105:139} y="127" fill="#153858" fontSize="48" textAnchor="middle" fontWeight="650">{n*b}</text>}
      </g>
    </g>)}
  </svg>;
  return <Counters {...model}/>;
}

export function Chalkboard({slide,solved,showStep}:{slide:Slide;solved:boolean;showStep:boolean}){
  const model=slide.model;
  const beat=solved?2:showStep?1:model?.beat;
  const label=solved?slide.check?.answer:slide.board;
  const items=model?.kind==="count" || model?.kind==="join" || model?.kind==="missing" || model?.kind==="take"
    ? Array.from({length:model.a},()=>"apple").join(", ")+(model.kind==="join" && beat?", "+Array.from({length:model.b},()=>"green apple").join(", "):""):"";
  return <>
    <div className={s.stage}>
      <Image src="/home/pip-studio.webp" alt="" width={1800} height={693} priority unoptimized/>
      <div className={s.board}>
        {items && <span className="sr-only">{items}</span>}
        {model && <Diagram model={{...model,beat:beat??0}}/>}
        <strong data-long={!model && (label?.length??0)>22}>{solved?"✓ ":""}{label}</strong>
      </div>
    </div>
    {slide.visual && <div className={s.visual}><ProblemVisualRenderer visual={slide.visual}/></div>}
  </>;
}
