import { useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { palette, patterns, seed, numberFor, type Piece, type Project, type Point, type Mark } from "@/lib/art-academy";
import s from "./Arts.module.css";

const color=(id:number)=>palette[id]?.[1]??"#ffffff";
const ink="#203354";
const star="M0 -28L8 -9L29 -8L13 6L18 27L0 16L-18 27L-13 6L-29 -8L-8 -9Z";
function patch(i:number){
  if(i===0)return <path d="M0 24C-56 -6 -15 -39 0 -16C15 -39 56 -6 0 24Z"/>;
  if(i===1)return <><circle r="15"/>{Array.from({length:8},(_,n)=><path key={n} d="M0 -20V-25" transform={"rotate("+45*n+")"} stroke="white" strokeWidth="5" strokeLinecap="round"/>)}</>;
  if(i===2)return <path d={star}/>;
  return <path d="M-17 22Q-34 -16 21 -24Q34 14 -9 23L9 -9Z"/>;
}
export function Patch({index}:{index:number}){
  return <svg viewBox="-35 -35 70 70" aria-hidden="true"><rect x="-35" y="-35" width="70" height="70" rx="10" fill={color(patterns[index].ink)}/><g fill="white">{patch(index)}</g></svg>;
}
function Stroke({mark}:{mark:Mark}){
  const {tool,size,points}=mark;
  const [x,y]=points[0],paint=tool==="erase"?"white":color(mark.color);
  if(tool==="brush"||tool==="erase"){
    if(points.length===1)return <circle cx={x} cy={y} r={size/2} fill={paint}/>;
    return <polyline points={points.join(" ")} fill="none" stroke={paint} strokeLinecap="round" strokeLinejoin="round" strokeWidth={size}/>;
  }
  return <g transform={"translate("+x+" "+y+") scale("+size/10+")"} fill={paint}>
    {tool==="circle"?<circle r="27"/>:tool==="square"?<rect x="-25" y="-25" width="50" height="50" rx="4"/>:
      <path d={tool==="star"?star:"M0 -30 L30 25 H-30 Z"}/>}
  </g>;
}

type CanvasProps={
  project:Project;piece:Piece;choose?:(index:number)=>void;
  pen?:Omit<Mark,"points">;draw?:(mark:Mark)=>void;hint?:boolean;
};
export function Canvas({project:p,piece,choose,pen,draw,hint}:CanvasProps){
  const [live,setLive]=useState<Mark|null>(null);
  const active=useRef<number|null>(null);
  const [cursor,move]=useState<Point>([300,200]);
  const [keyboard,show]=useState(false);
  const dots=p.dots;
  const revealed=dots && piece.step===dots.length;
  const freehand=!!pen && !!draw;
  function point(e:PointerEvent<SVGSVGElement>):Point{
    const r=e.currentTarget.getBoundingClientRect();
    return [Math.round(600*(e.clientX-r.left)/r.width),Math.round(400*(e.clientY-r.top)/r.height)];
  }
  function down(e:PointerEvent<SVGSVGElement>){
    if(!pen || e.button!==0 || active.current!==null)return;
    show(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    active.current=e.pointerId;
    setLive({...pen,points:[point(e)]});
  }
  function drag(e:PointerEvent<SVGSVGElement>){
    if(e.pointerId!==active.current)return;
    const pt=point(e);
    setLive(m=>{
      if(!m)return null;
      const last=m.points.at(-1)!;
      if(Math.hypot(last[0]-pt[0],last[1]-pt[1])<2)return m;
      return {...m,points:m.tool==="brush" || m.tool==="erase"?[...m.points,pt]:[pt]};
    });
  }
  function end(e:PointerEvent<SVGSVGElement>){
    if(active.current!==e.pointerId)return;
    active.current=null;
    if(live)draw?.(live);
    setLive(null);
  }
  function key(e:KeyboardEvent){
    if(!pen || !draw)return;
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(e.key))return;
    e.preventDefault();show(true);
    const [x,y]=cursor;
    if(e.key==="Enter" || e.key===" ")draw({...pen,points:[cursor]});
    else move([Math.min(590,Math.max(10,x+(e.key==="ArrowRight"?10:e.key==="ArrowLeft"?-10:0))),
      Math.min(390,Math.max(10,y+(e.key==="ArrowDown"?10:e.key==="ArrowUp"?-10:0)))]);
  }
  function target(i:number,label:string){
    if(!choose)return {};
    return {role:"button",tabIndex:0,"aria-label":label,onClick:()=>choose(i),
      onKeyDown:(e:KeyboardEvent)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(i);}}};
  }
  return <svg viewBox="0 0 600 400" className={s.canvas} data-draw={freehand} aria-label={freehand?"Drawing paper. Move with arrows and press Space to stamp.":p.title}
    tabIndex={freehand?0:undefined} onPointerDown={down} onPointerMove={drag} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
    onKeyDown={key} onBlur={()=>show(false)} onFocus={e=>{if(freehand && e.target.matches(":focus-visible"))show(true);}}>
    <rect width="600" height="400" fill={dots?"#202153":p.unit?"#fff4df":"white"}/>
    {p.regions?.map(([label,path,x,y,expected],i)=>{
      const mark=piece.fills[i],n=numberFor(p,i);
      return <g key={label} {...target(i,"Paint "+label+(piece.free?"":" "+n)+(mark>=0?", "+palette[mark][0]:""))}>
        <path d={path} fill={color(mark)} stroke={ink} strokeWidth="5" strokeLinejoin="round"/>
        {choose && !piece.free && mark!==expected && <text x={x} y={y+9} fontWeight="600" textAnchor="middle" fontSize="27" fill={ink}>{n}</text>}
      </g>;
    })}
    {p.id==="wings" && <g pointerEvents="none">
      <path d="M297 135Q286 74 251 65M303 135Q314 74 349 65" stroke={ink} strokeWidth="5" fill="none"/>
      <circle cx="251" cy="65" r="8" fill={ink}/><circle cx="349" cy="65" r="8" fill={ink}/>
      <circle cx="300" cy="130" r="27" fill={ink}/><circle cx="290" cy="126" r="4" fill="white"/><circle cx="310" cy="126" r="4" fill="white"/>
      <path d="M292 138Q300 146 308 138" stroke="white" strokeWidth="3" fill="none"/>
    </g>}
    {dots && <g>
      {Array.from({length:85},(_,i)=><circle key={i} cx={(i*167)%600} cy={i*i*13%400} r={i%3+.4} fill="#d3c6ff" opacity=".6"/>)}
      {revealed?<g>
        <polygon points={dots.join(" ")} fill={p.id==="star"?"#ffba39":p.id==="rocket"?"#8be6ff":"#ff7d85"} stroke="#fff2ab" strokeWidth="6" strokeLinejoin="round"/>
        {p.id==="rocket" && <><circle cx="300" cy="175" r="44" fill="#514fbc" stroke="white" strokeWidth="10"/><path d="M242 293H358M249 119H351" stroke="#ed4459" strokeWidth="21"/></>}
        {p.id==="fish" && <path d="M188 125Q248 202 180 267M270 126Q330 202 270 267M359 155Q389 205 359 246" fill="none" stroke="#ffdf64" strokeWidth="22" strokeLinecap="round"/>}
        {[-1,1].map(d=><circle key={d} cx={p.id==="fish"?135:300+32*d} cy={p.id==="fish"?184:218} r="9" fill={ink}/>)}
        <path d={p.id==="fish"?"M110 214Q128 238 149 213":"M284 240Q300 258 316 240"} fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round"/>
      </g>:<>
        <polyline points={dots.slice(0,piece.step).join(" ")} stroke="#ffd15c" strokeWidth="7" fill="none" strokeLinejoin="round"/>
        {dots.map(([x,y],i)=><g key={i} {...(i>=piece.step?target(i,"Dot "+(i+1)): {})}>
          <circle cx={x} cy={y} r="30" fill="transparent"/>
          <circle cx={x} cy={y} r={i<piece.step?12:24} fill={i<piece.step || hint && i===piece.step?"#ffcf51":"white"}/>
          {i>=piece.step && <text x={x} y={y+8} textAnchor="middle" fontSize="24" fontWeight="650" fill={ink}>{i+1}</text>}
        </g>)}
      </>}
    </g>}
    {p.unit && <g>
      <rect x="7" y="53" width="586" height="294" rx="20" fill="#815233"/>
      {piece.fills.map((v,i)=>{
        const given=!piece.free && seed(p,i);
        return <g key={i} transform={"translate("+(48+i%8*72)+" "+(102+Math.floor(i/8)*98)+")"}
          {...(!given?target(i,"Row "+(Math.floor(i/8)+1)+" patch "+(i%8+1)+(v<0?", blank":", "+patterns[v].name)): {})}>
          <rect x="-35" y="-48" width="70" height="96" rx="7" fill={v<0?"#fffdf4":color(patterns[v].ink)}/>
          <rect x="-30" y="-43" width="60" height="86" rx="4" stroke={v<0?"#a78478":"white"} fill="none" strokeWidth="2" strokeDasharray="5 5"/>
          {v>=0 && <g fill="white">{patch(v)}</g>}
        </g>;
      })}
    </g>}
    {piece.marks.map((m,i)=><Stroke key={i} mark={m}/>)}
    {live && <Stroke mark={live}/>}
    {keyboard && <circle cx={cursor[0]} cy={cursor[1]} r="16" stroke={ink} strokeWidth="3" strokeDasharray="4 4" fill="none"/>}
  </svg>;
}

// Export only our own vector shapes. No image requests or learner identifiers.
export async function download(svg:SVGSVGElement,id:string){
  const copy=svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width","1800");copy.setAttribute("height","1200");
  const xml=new XMLSerializer().serializeToString(copy);
  const url=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml"}));
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement("canvas");
    canvas.width=1800;canvas.height=1200;
    const ctx=canvas.getContext("2d");
    if(!ctx)throw Error("No canvas");
    ctx.drawImage(image,0,0);
    const link=document.createElement("a");
    link.href=canvas.toDataURL("image/png");link.download="math-stars-"+id+".png";link.click();
  }finally{URL.revokeObjectURL(url);}
}
