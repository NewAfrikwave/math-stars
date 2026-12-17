import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Hand, Minus, Pencil, Plus, Star, Trash2, Undo2 } from "lucide-react";
import { adjust, polygons, type Build, type Pieces } from "@/lib/workshop";
import s from "./Workshop.module.css";

type BoardProps={previous?:Pieces;task:Build;pieces:Pieces;editable:boolean;change:(next:Pieces)=>void};
function StarTray({count,cross=0,blue=false}:{count:number;cross?:number;blue?:boolean}){
  return <div className={s.stars} data-blue={blue}>
    {Array.from({length:count},(_,i)=><span key={i} data-gone={i>=count-cross}><Star fill="currentColor"/></span>)}
  </div>;
}
function Rods({units,tens,hundreds=0}:{units:number;tens:number;hundreds?:number}){
  return <div className={s.rods}>
    {[hundreds,tens,units].map((value,j)=>value>0 && <div key={j} data-size={j}>
      {Array.from({length:value},(_,i)=><i key={i}/>)}
    </div>)}
  </div>;
}
function Shape({sides}:{sides:number}){
  const n=Math.max(3,sides);
  const vertices=Array.from({length:n},(_,i)=>{
    const angle=2*Math.PI*i/n-Math.PI/2+(sides===4?Math.PI/4:0);
    return [110+90*Math.cos(angle),103+90*Math.sin(angle)];
  });
  return <svg viewBox="0 0 220 210" className={s.shape}>
    <polyline points={(sides===2?vertices:[...vertices,vertices[0]]).map(v=>v.join(",")).join(" ")}
      fill={sides===2?"none":"#aee8ea"} stroke="#138085" strokeWidth="8" strokeLinejoin="round"/>
    {vertices.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="9" fill="#ffbf3f" stroke="#964718" strokeWidth="3"/>)}
  </svg>;
}
function Bar({parts,shaded,set}:{parts:number;shaded:number;set?:(amount:number)=>void}){
  return <div className={s.strip}>
    {Array.from({length:parts},(_,i)=>set?<button key={i} data-fill={i<shaded} aria-label={"Fill through part "+(i+1)} onClick={()=>set(i+1===shaded?i:i+1)}/>:
      <i key={i} data-fill={i<shaded}/>)}
  </div>;
}
function Visual({task:t,pieces,editable,change}:BoardProps){
  function tap(index:number,children:ReactNode,label:string){
    if(!editable)return children;
    const disabled=pieces[index]>=t.controls[index].max;
    return <button className={s.tap} aria-label={label} disabled={disabled}
      onClick={()=>change(adjust(t,pieces,index,pieces[index]+1))}>{children}</button>;
  }
  const [x,y,z]=pieces;
  const size=y+z*10;
  if(t.tool==="blocks")return <Rods units={x} tens={y} hundreds={z}/>;
  if(t.tool==="shape")return tap(0,<Shape sides={x}/>,"Add a side");
  if(t.tool==="fraction")return <div className={s.bars}>
    {t.kind==="equivalent" && <Bar parts={t.b} shaded={t.a}/>}
    <Bar parts={x} shaded={y} set={editable?n=>change(adjust(t,pieces,1,n)):undefined}/>
  </div>;
  if(t.tool==="rows")return tap(1,<div className={s.rows} data-many={x>5}>
    {Array.from({length:x},(_,i)=><div key={i} data-touch={t.kind==="area"}>
      {t.b>=10?<Rods units={y} tens={z}/>:Array.from({length:size},(_,j)=><i key={j}/>)}
    </div>)}
  </div>,"Add one to each row");
  if(t.kind==="subtract")return tap(0,<StarTray count={t.a} cross={x}/>,"Cross out one star");
  return <div className={s.trays} data-compare={t.kind==="compare"}>
    {tap(0,<StarTray count={x}/>,"Add a "+(t.kind==="compare"?"top":"gold")+" star")}
    {t.kind==="add" && <Plus/>}
    {t.controls.length>1 && tap(1,<StarTray count={y} blue/>,"Add a "+(t.kind==="compare"?"bottom":"blue")+" star")}
  </div>;
}
function equation(t:Build,[x,y,z]:Pieces){
  const size=y+10*z;
  switch(t.kind){
    case "add":return x+" + "+y+" = "+(x+y);
    case "subtract":return t.a+" − "+x+" = "+(t.a-x);
    case "compare":return x+(x===y?" = ":x>y?" > ":" < ")+y;
    case "place":return (t.a>=100?z*100+" + ":"")+y*10+" + "+x+" = "+(x+10*y+100*z);
    case "groups":case "area":return x+" × "+size+" = "+x*size+(t.kind==="area"?" square units":"");
    case "share":return x*size+" ÷ "+x+" = "+size;
    case "fraction":return y+" / "+x;
    case "equivalent":return t.a+"/"+t.b+(t.a*x===t.b*y?" = ":" ≠ ")+y+"/"+x;
    case "count":return x+(x===1?" star":" stars");
    case "shape":return x===2?"2 open sides":x+" sides · "+polygons[x];
  }
}

type Stroke={ink:string;points:string};
const pens=[["Navy","#214380"],["Berry","#bc3461"],["Green","#088268"]];
export function Whiteboard(props:BoardProps){
  const {task,pieces,editable,change}=props;
  const [pen,pick]=useState("");
  const [frame,advance]=useState(0);
  const previous=props.previous;
  const distance=previous?Math.max(...pieces.map((v,i)=>Math.abs(v-previous[i]))):0;
  useEffect(()=>{
    if(!distance)return;
    const timer=setInterval(()=>{
      advance(f=>Math.min(f+1,distance));
    },Math.min(380,1550/distance));
    const finish=setTimeout(()=>{clearInterval(timer);advance(distance);},1900);
    return ()=>{clearInterval(timer);clearTimeout(finish);};
  },[distance]);
  const animating=previous && frame<distance && typeof window!=="undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shown:Pieces=animating?pieces.map((n,i)=>Math.round(previous[i]+(n-previous[i])*frame/distance)) as Pieces:pieces;
  const [lines,set]=useState<Stroke[]>([]);
  const pointer=useRef<number|null>(null);
  const lastPoint=useRef<[number,number]>([0,0]);
  function draw(e:PointerEvent<SVGSVGElement>,start=false){
    if(!e.isPrimary || !pen)return;
    const el=e.currentTarget;
    if(start){
      if(e.button!==0)return;
      el.setPointerCapture(e.pointerId);
      pointer.current=e.pointerId;
    }else if(pointer.current!==e.pointerId)return;
    const box=el.getBoundingClientRect();
    const x=Math.round(1000*(e.clientX-box.left)/box.width),y=Math.round(400*(e.clientY-box.top)/box.height);
    if(!start && Math.abs(lastPoint.current[0]-x)+Math.abs(lastPoint.current[1]-y)<3)return;
    lastPoint.current=[x,y];
    const point=x+","+y;
    set(old=>{
      if(start)return [...old.slice(-79),{ink:pen,points:point+" "+point}];
      const last=old.at(-1);
      if(!last || last.points.length>=18000)return old;
      return [...old.slice(0,-1),{...last,points:last.points+" "+point}];
    });
  }
  return <>
    <div className={s.paper}>
      <div className={s.model} data-tool={task.tool}><Visual {...props} pieces={shown}/></div>
      <output aria-live={animating?"off":"polite"}>{equation(task,shown)}</output>
      <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className={s.ink} data-draw={!!pen}
        aria-label="Drawing space" onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e)}
        onLostPointerCapture={()=>{pointer.current=null;}}>
        {lines.map((line,i)=><polyline key={i} points={line.points} fill="none" stroke={line.ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>)}
      </svg>
    </div>
    {editable && <div className={s.controls}>
      {task.controls.map((c,i)=>{
        const index=task.tool==="blocks"?task.controls.length-1-i:i;
        const field=task.controls[index];
        const n=pieces[index];
        const limit=task.tool==="fraction" && index===1?pieces[0]:field.max;
        const update=(value:number)=>change(adjust(task,pieces,index,value));
        return <div key={c.label}>
          <span>{field.label}</span>
          <div>
            <button aria-label={"Decrease "+field.label} disabled={n<=field.min} onClick={()=>update(n-1)}><Minus/></button>
            <select value={n} aria-label={field.label} onChange={e=>update(Number(e.target.value))}>
              {Array.from({length:limit-field.min+1},(_,j)=><option key={j}>{field.min+j}</option>)}
            </select>
            <button aria-label={"Increase "+field.label} disabled={n>=limit} onClick={()=>update(n+1)}><Plus/></button>
          </div>
        </div>;
      })}
    </div>}
    <div className={s.pens} role="group" aria-label="Whiteboard tools">
      <button aria-label="Move pieces" aria-pressed={!pen} onClick={()=>pick("")}><Hand size={20}/></button>
      {pens.map(([name,color])=><button key={color} aria-label={name+" pen"} aria-pressed={pen===color}
        style={{color}} onClick={()=>pick(pen===color?"":color)}><Pencil size={21} fill={color}/></button>)}
      <button aria-label="Undo stroke" disabled={!lines.length} onClick={()=>set(lines.slice(0,-1))}><Undo2 size={20}/></button>
      <button aria-label="Clear drawing" disabled={!lines.length} onClick={()=>set([])}><Trash2 size={19}/></button>
      <small>{pen?"Draw on the board":"Sketch here"} · clears on next step</small>
    </div>
  </>;
}
