"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Brush, Check, ChevronRight, Download, Images, PaintBucket, Pencil, Sparkles, Stars, Trash2, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import { artKey, artTrail, blank, projects, studios, type Piece, type Project } from "@/lib/art-academy";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { listSnapshotsWithPrefix, removeSnapshot, saveSnapshot } from "@/lib/offline/database";
import { HomeBrand } from "../../HomeBrand";
import { record, useJournal } from "../explorer/journal";
import { Canvas, download } from "./Canvas";
import { Editor } from "./Editor";
import s from "./Arts.module.css";

type Origin={from?:"classroom"};
type Item={key:string;value:Piece;savedAt:string};
const icons=[Brush,PaintBucket,Stars,Sparkles];
const find=(piece:Piece)=>projects.find(p=>p.id===piece.id)!;
const storageNote="Pictures stay on this device. Download your favorites before signing out or clearing site data.";

export function ArtAcademy({from}:Origin){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<Studio key={profile} profile={profile} level={level} from={from}/>:null;
}
function Studio({profile,level,from}:Origin & {profile:string;level:Level}){
  const go=useGameStore(st=>st.setView);
  const sound=useGameStore(st=>st.soundOn);
  const mute=useGameStore(st=>st.setSoundOn);
  const {ready,entries,status,refresh}=useJournal(profile);
  const [gallery,view]=useState(false);
  const [list,update]=useState<Item[]>([]);
  const [loaded,show]=useState(false);
  const [fault,error]=useState("");
  const [active,open]=useState<Piece|null>(null);
  const [saved,celebrate]=useState("");
  const [pending,confirm]=useState("");
  const queue=useRef(Promise.resolve());
  const region=useRef<HTMLDivElement>(null);
  const prefix="artwork:"+profile+":";
  const drafts=list.filter(item=>item.key.startsWith(prefix+"draft:"));
  const pictures=list.filter(item=>item.key.startsWith(prefix+"picture:"));
  const {made,next,badges}=artTrail(entries,level);
  const recent=drafts.find(d=>!made.includes(find(d.value)));
  const pick=recent?find(recent.value):next;
  useEffect(()=>{
    let current=true;
    void listSnapshotsWithPrefix<Piece>(prefix).then(rows=>{
      if(current)update(rows.filter(row=>find(row.value)).sort((a,b)=>b.savedAt.localeCompare(a.savedAt)));
    }).catch(()=>{if(current)error("This browser couldn’t open your saved pictures.");}).finally(()=>{if(current)show(true);});
    return ()=>{current=false;};
  },[prefix]);
  useEffect(()=>{
    window.scrollTo(0,0);
    region.current?.querySelector("h1")?.focus({preventScroll:true});
  },[active,gallery,ready,loaded]);
  function back(){
    confirm("");celebrate("");
    if(active)open(null);
    else if(gallery)view(false);
    else go({name:from??"home"});
  }
  function start(p:Project){
    celebrate("");confirm("");
    open(drafts.find(d=>d.value.id===p.id)?.value??blank(p));
  }
  function track(key:string,value:Piece){
    const row={key,value,savedAt:new Date().toISOString()};
    update(items=>[row,...items.filter(item=>item.key!==key)]);
  }
  function draft(value:Piece){
    const key=prefix+"draft:"+value.id;
    track(key,value);
    queue.current=queue.current.then(()=>saveSnapshot(key,value)).catch(()=>error("Your draft is only in memory. Check storage before leaving."));
  }
  async function save(value:Piece){
    const key=prefix+"picture:"+crypto.randomUUID();
    await queue.current;
    await saveSnapshot(key,value);
    track(key,value);
    const project=find(value);
    if(!made.includes(project))void record(profile,[[artKey(project),"made"]]);
    celebrate(key);view(true);open(null);
  }
  async function remove(key:string){
    try{
      await removeSnapshot(key);
      update(rows=>rows.filter(r=>r.key!==key));confirm("");celebrate("");
    }catch{error("Couldn’t remove this picture. Try again.");}
  }
  return <div className={s.page}>
    <header className={s.nav}>
      <button onClick={back}><ArrowLeft/>{active && gallery?"Gallery":active||gallery?"Studios":from?"Classroom":"Home"}</button>
      <HomeBrand/>
      <div><span><Sparkles/>{made.length} / 12 projects</span>
        <button aria-label={sound?"Mute sound":"Enable sound"} onClick={()=>mute(!sound)}>{sound?<Volume2/>:<VolumeX/>}</button>
      </div>
    </header>
    <div className={s.wrap} ref={region}>
      {fault && <p className={s.alert} role="alert">{fault}</p>}
      {ready && (status==="waiting" || status==="device") && <button className={s.retry} onClick={()=>void refresh()}>Progress sync pending · Retry</button>}
      {!ready || !loaded?<p role="status">Setting out the paints…</p>:
      active?<Editor initial={active} project={find(active)} draft={draft} save={save} sound={sound}/>:
      gallery?<div>
        <div className={s.heading}><h1 tabIndex={-1}>My gallery</h1><button onClick={back}><Pencil/>All studios</button></div>
        {saved && <div className={s.win} role="status"><div><b>Picture saved!</b> You’ve tried {made.length} of 12 projects.</div>
          {next && <button onClick={()=>{view(false);start(next);}}>Next · {next.title}<ArrowRight/></button>}</div>}
        <p className={s.notice}>{storageNote}</p>
        {!pictures.length?<div className={s.empty}><Images/><h2>Your first picture goes here</h2>
          <button className={s.primary} onClick={()=>{view(false);start(projects[0]);}}>Start drawing<Brush/></button></div>:
        <div className={s.gallery}>{pictures.map(({value,key,savedAt})=>{
          const project=find(value);
          return <article key={key}>
            <Canvas project={project} piece={value}/>
            <h2>{project.title}</h2>
            <small>{new Date(savedAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</small>
            {pending===key?<div className={s.remove}>
              <b>Remove this gallery copy?</b>
              <button onClick={()=>confirm("")}>Keep</button><button onClick={()=>void remove(key)}>Remove</button>
            </div>:<div className={s.buttons}>
              <button onClick={e=>{
                const svg=e.currentTarget.closest("article")?.querySelector("svg");
                if(svg)void download(svg,project.id).catch(()=>error("This browser couldn’t download the picture."));
              }}><Download/>PNG</button>
              <button onClick={()=>{celebrate("");open(value);}}><Pencil/>Edit copy</button>
              <button aria-label={"Remove "+project.title} onClick={()=>confirm(key)}><Trash2/></button>
            </div>}
          </article>;
        })}</div>}
      </div>:<>
        <div className={s.heading}>
          <h1 tabIndex={-1}>Creative Arts Academy</h1>
          <button onClick={()=>view(true)}><Images/>My gallery · {pictures.length}</button>
        </div>
        <section className={s.banner}>
          <div>
            <small>{pick?recent?"In progress":"Try this project":"All studios explored"} · {made.length} of 12 projects</small>
            <h2>{pick?.title??"Your gallery is growing!"}</h2>
            <p>{pick?.prompt??"Try a new color or turn a favorite drawing into a new picture."}</p>
          </div>
          <button onClick={()=>pick?start(pick):view(true)}>{pick?recent?"Continue":"Start creating":"See gallery"}<ArrowRight/></button>
        </section>
        <div className={s.studios}>{studios.map((studio,i)=>{
          const Icon=icons[i];
          return <section key={i} data-studio={i}>
            <div className={s.cover}><i style={{backgroundPosition:(i%2?"100%":"0%")+" "+(i>1?"100%":"0%")}}/></div>
            <div className={s.choices}>
              <h2><Icon/>{studio.title}</h2>
              <small>{badges[i]===3?"All 3 projects finished":badges[i]+" of 3 finished"}</small>
              {projects.filter(p=>p.studio===i).map(p=>
                <button key={p.id} onClick={()=>start(p)}>
                  {made.includes(p)?<Check/>:drafts.some(d=>d.value.id===p.id)?<Pencil/>:null}
                  {p.title}<ChevronRight/>
                </button>)}
            </div>
          </section>;
        })}</div>
        <p className={s.notice}>{storageNote}</p>
      </>}
    </div>
  </div>;
}

export function ArtReport({entries,level}:{entries:Journal;level:string}){
  const {made,badges,next}=artTrail(entries,level as Level);
  if(!made.length)return null;
  return <section className={s.report}>
    <h3>Creative Arts Academy</h3>
    <p>{made.length} of 12 projects tried. Artwork stays in the learner’s gallery on the device used.</p>
    {next && <p>Try next · <b>{next.title}</b></p>}
    <details><summary>Art skills and conversation starters</summary>
      {studios.map((studio,i)=>badges[i]>0 && <div key={i}>
        <b>{studio.skill}</b> · {badges[i]} of 3 projects<p>{studio.tip}</p>
      </div>)}
    </details>
  </section>;
}
