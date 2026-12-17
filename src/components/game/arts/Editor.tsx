import { useEffect, useState } from "react";
import { Brush, Check, Circle, Eraser, ImagePlus, Lightbulb, Redo2, RotateCcw, Square, Star, Triangle, Undo2, Volume2 } from "lucide-react";
import { blank, completed, fill, guide, join, numberFor, palette, patterns, progress, repeatPatch, revise, studios, tile, type History, type Piece, type Project, type Tool } from "@/lib/art-academy";
import { useTTS } from "@/hooks/use-tts";
import { Canvas, Patch } from "./Canvas";
import s from "./Arts.module.css";

const tools=[
  ["brush","Brush",Brush],["erase","Eraser",Eraser],["circle","Circle",Circle],
  ["square","Square",Square],["triangle","Triangle",Triangle],["star","Star",Star]
] as const;
type Props={project:Project;initial:Piece;draft:(piece:Piece)=>void;save:(piece:Piece)=>Promise<void>;sound:boolean};
export function Editor({project:p,initial,draft,save,sound}:Props){
  const [history,set]=useState<History>({now:initial,past:[],future:[]});
  const [tool,pick]=useState<Tool>("brush");
  const [size,resize]=useState(11);
  const [ink,paint]=useState(guide(p)[0]??0);
  const [note,say]=useState("");
  const [busy,wait]=useState(false);
  const [hint,help]=useState(false);
  const [silent,failed]=useState(false);
  const {speakImmediately,speaking,stop}=useTTS();
  const item=history.now;
  const done=completed(p,item);
  const draw=p.studio===0;
  const swatches=p.regions && !item.free?guide(p):palette.map((_,i)=>i);
  const selected=swatches.includes(ink)?ink:swatches[0];
  const prompt=p.unit && item.free?"Design a quilt. Your patch repeats every "+p.unit.length+" spaces in this row.":p.prompt;
  const instruction=p.dots?done?"Your picture has appeared!":"Find dot "+(item.step+1)+".":
    p.unit && item.free?"Pick a patch and tap any square. Each row can be different.":p.unit?"Choose a patch. Tap an empty space to repeat the pattern.":
    p.regions?item.free?"Choose any color and tap a space.":"Pick a color and tap its matching number.":
    tool==="brush"?"Drag on the paper to draw.":tool==="erase"?"Rub over a line to erase it.":"Tap the paper to stamp a shape.";
  useEffect(()=>()=>stop(),[stop,sound,item]);
  function edit(change:Piece|"undo"|"redo"){
    const next=revise(history,change);
    if(next!==history){set(next);draft(next.now);}
    say("");help(false);
  }
  function choose(i:number){
    if(p.regions){
      if(!item.free && p.regions[i][4]!==selected){
        say("Look for paint "+numberFor(p,i)+" to fill this space.");return;
      }
      edit(fill(item,i,selected));
    }else if(p.dots){
      if(i!==item.step){say("Try dot "+(item.step+1)+" first.");help(true);return;}
      edit(join(p,item,i));
    }else if(p.unit){
      if(item.free){edit(repeatPatch(p,item,i,ink));return;}
      if(ink!==tile(p,i)){say("Look at the start of this row. Try "+patterns[tile(p,i)].name.toLowerCase()+" here.");return;}
      edit(fill(item,i,ink));
    }
  }
  function clue(){
    if(p.unit){
      const i=item.fills.indexOf(-1);
      if(i>=0)say("Row "+(Math.floor(i/8)+1)+", patch "+(i%8+1)+" needs a "+patterns[tile(p,i)].name.toLowerCase()+".");
    }
    if(p.dots){help(true);say("Find the golden dot marked "+(item.step+1)+".");}
    if(p.regions){
      const i=p.regions.findIndex((r,i)=>item.fills[i]!==r[4]);
      if(i>=0)say("Try "+palette[p.regions[i][4]][0]+" for the "+p.regions[i][0].toLowerCase()+".");
    }
  }
  function listen(){
    if(speaking){stop();return;}
    failed(false);
    try{
      speakImmediately([prompt,instruction,note].join(" "),{speed:.88,onFinish:ok=>failed(!ok)});
    }catch{stop();failed(true);}
  }
  return <>
    <div className={s.heading}>
      <div><small>{studios[p.studio].title}</small><h1 tabIndex={-1}>{p.title}</h1></div>
      {sound && <button onClick={listen}><Volume2/>{speaking?"Stop":"Read aloud"}</button>}
    </div>
    {silent && sound && <p role="status">This device couldn’t read aloud. Follow the words and pictures below.</p>}
    <div className={s.desk}>
      <div className={s.paper}>
        <div className={s.actions}>
          <button aria-label="Undo" title="Undo" disabled={!history.past.length} onClick={()=>edit("undo")}><Undo2/></button>
          <button aria-label="Redo" title="Redo" disabled={!history.future.length} onClick={()=>edit("redo")}><Redo2/></button>
          <b>{progress(p,item)}</b>
          <button title="Start over" aria-label="Start over" onClick={()=>{edit(p.unit && item.free?{...blank(p),free:true,fills:Array(24).fill(-1)}:blank(p));say("Fresh page! Undo brings your work back.");}}><RotateCcw/></button>
        </div>
        <Canvas project={p} piece={item} choose={choose} hint={hint} pen={draw?{tool,size:tool==="erase"?size*2:size,color:selected}:undefined}
          draw={mark=>edit({...item,marks:[...item.marks,mark]})}/>
        <p className={s.feedback} role="status">{note || (done && p.id!=="sketch"?"Picture complete! Save it to your gallery.":instruction)}</p>
      </div>
      <div className={s.panel}>
        <h2>{prompt}</h2>
        {draw && <>
          <div className={s.tools}>{tools.map(([id,label,Icon])=>
            <button key={id} aria-pressed={tool===id} onClick={()=>{pick(id);say("");}}><Icon/>{label}</button>)}</div>
          <div className={s.sizes} role="group" aria-label="Tool size">
            {[5,11,19].map((n,i)=><button key={n} aria-label={["Small","Medium","Large"][i]} aria-pressed={size===n} onClick={()=>resize(n)}>
              <i style={{width:n,height:n}}/></button>)}
          </div>
        </>}
        {p.regions && <div className={s.sizes}>
          <button aria-pressed={!item.free} onClick={()=>edit({...item,free:false})}>Numbers</button>
          <button aria-pressed={item.free} onClick={()=>edit({...item,free:true})}>Free colors</button>
        </div>}
        {(draw || p.regions) && <>
          <div className={s.swatches} data-guide={p.regions && !item.free}>
            {swatches.map((c,i)=><button key={c} aria-label={palette[c][0]+(p.regions && !item.free?" "+(i+1):"")} title={palette[c][0]}
              style={{backgroundColor:palette[c][1]}} aria-pressed={selected===c && tool!=="erase"}
              onClick={()=>{paint(c);say("");if(tool==="erase")pick("brush");}}>
              {p.regions && !item.free?<span>{i+1}</span>:selected===c && tool!=="erase"?<span><Check/></span>:null}
            </button>)}
          </div>
          <p>{tool==="erase"?"Eraser":palette[selected][0]}</p>
        </>}
        {p.dots && <div className={s.counter}>{done?<Check/>:<><small>Next dot</small><strong>{item.step+1}</strong></>}</div>}
        {p.unit && <>
          <div className={s.sizes}>
            <button aria-pressed={!item.free} onClick={()=>{if(item.free)edit(blank(p));}}>Follow</button>
            <button aria-pressed={item.free} onClick={()=>{if(!item.free)edit({...blank(p),free:true,fills:Array(24).fill(-1)});}}>Design</button>
          </div>
          {!item.free && <div className={s.repeat}><small>Repeat this part</small>{p.unit.map((index,i)=><Patch key={i} index={index}/>)}</div>}
          <div className={s.patches}>{patterns.map(({name},i)=>
            <button key={name} aria-pressed={ink===i} onClick={()=>{paint(i);say("");}}><Patch index={i}/>{name}</button>)}</div>
        </>}
        {!draw && !done && !item.free && <button className={s.clue} onClick={clue}><Lightbulb/>Get a clue</button>}
        <button disabled={!done || busy} className={s.primary} onClick={async()=>{
          wait(true);
          try {await save(item);}catch{wait(false);say("Couldn’t save this picture. Check device storage and try again.");}
        }}><ImagePlus/>{busy?"Saving…":"Save to gallery"}</button>
      </div>
    </div>
  </>;
}
