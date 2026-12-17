"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Compass, Heart, Library, Search, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";
import type { Journal } from "@/lib/explorer";
import type { Level } from "@/lib/types";
import { bookKey } from "@/lib/decodable-books";
import { readingBands, suggestedBook } from "@/lib/reading-placement";
import { bookmark, checks, done, familyTip, favoriteKey, localBand, phonics, pickStory, stories, storyKey, wordKey, words, type Story } from "@/lib/reading-academy";
import { HomeBrand } from "../../HomeBrand";
import { Reader } from "../explorer/Bookshelf";
import { ReadingCheck } from "../explorer/ReadingCheck";
import { record, useJournal } from "../explorer/journal";
import explorer from "../explorer/Explorer.module.css";
import { Illustration, StoryReader, WordGame } from "./StoryReader";
import s from "./Reading.module.css";

type Origin={from?:"books"|"paths"|"home"};
type Learner={profile:string;level:Level};
const filters=["Storybooks","Phonics books","Favorites","All books"];
const catalog=[
  ...stories.map(b=>({id:b.id,title:b.title,tag:b.genre,terms:[readingBands[b.band],b.blurb,...b.words.map(w=>w.word)].join(" "),story:b,icon:""})),
  ...phonics.map(({book,set})=>({id:book.id,title:book.title,tag:set.name,terms:book.word,story:null,icon:set.icon}))
];

function progress(id:string,entries:Journal){
  if(done(id,entries))return "Read again";
  if(entries[storyKey(id)]){
    const saved=bookmark(id,entries);
    return saved.page===4?"Game "+(saved.marks.length+1)+" of 4":"Page "+(saved.page+1)+" of 4";
  }
  return entries[bookKey(id,"word")]?"Continue":"";
}

export function ReadingAcademy({from}:Origin){
  const profile=useGameStore(st=>st.currentProfileId);
  const level=useGameStore(st=>st.level);
  return profile && level?<LibraryPage key={profile+level} profile={profile} level={level} from={from}/>:null;
}

function LibraryPage({profile,level,from}:Learner & Origin){
  const {entries,ready,status,refresh}=useJournal(profile);
  const go=useGameStore(st=>st.setView);
  const sound=useGameStore(st=>st.soundOn);
  const mute=useGameStore(st=>st.setSoundOn);
  const [screen,show]=useState<"shelf"|"book"|"words"|"check">("shelf");
  const [id,select]=useState("");
  const [filter,choose]=useState(0);
  const [query,search]=useState("");
  const [round,play]=useState(0);
  const heading=useRef<HTMLHeadingElement>(null);
  const next=pickStory(level,entries);
  const band=localBand(level,entries);
  const featured=next??stories.find(item=>item.band===band)!;
  const book=stories.find(item=>item.id===id);
  const little=phonics.find(item=>item.book.id===id);
  const suggestion=suggestedBook(entries);
  const count=catalog.filter(item=>done(item.id,entries)).length;
  const heart=(key:string)=>entries[favoriteKey(key)]?.value==="yes";
  const visible=catalog.filter(item=>{
    if(query.trim())return [item.title,item.tag,item.terms].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    return filter===0?!!item.story:filter===1?!item.story:filter===2?heart(item.id):true;
  });
  function open(key:string){
    select(key);show("book");
    if(stories.some(item=>item.id===key) && !entries[storyKey(key)])
      void record(profile,[[storyKey(key),"1:0::0"]]);
  }
  function shelf(){show("shelf");}
  function back(){
    if(screen!=="shelf"){shelf();return;}
    if(from==="paths")go({name:"paths",subject:"reading"});
    else if(from==="books")go({name:"explorer",books:true});
    else go({name:"home"});
  }
  useEffect(()=>{
    window.scrollTo(0,0);
    if(screen==="shelf")heading.current?.focus({preventScroll:true});
  },[screen,id,round]);
  return <div className={s.page}>
    <header className={s.nav}>
      <button className={s.soft} onClick={back}><ArrowLeft/>{screen!=="shelf"?"Library":from==="paths"?"Path":from==="books"?"Bookshelf":"Home"}</button>
      <HomeBrand/>
      <div>
        {ready && <span className={s.total}><BookOpen/>{count} / {catalog.length}</span>}
        <button className={s.soft} aria-label={sound?"Mute sound":"Enable sound"} onClick={()=>mute(!sound)}>{sound?<Volume2/>:<VolumeX/>}</button>
      </div>
    </header>
    {ready && (status==="waiting"||status==="device") && <button className={s.retry} onClick={()=>void refresh()}>Sync pending · Retry</button>}
    <div className={s.wrap}>
      {!ready?<p role="status">Opening the library…</p>:screen==="check"?<div className={explorer.page}><ReadingCheck profile={profile} close={shelf}/></div>:
        screen==="words"?<WordGame key={round} profile={profile} entries={entries} level={level} close={shelf} again={()=>play(round+1)}/>:
        screen==="book" && book?<StoryReader key={id} book={book} profile={profile} entries={entries} next={next} open={b=>open(b.id)} close={shelf}/>:
        screen==="book" && little?<div className={explorer.page}>
          <Reader key={id} book={little.book} set={little.set} profile={profile} entries={entries} close={shelf}
            advance={suggestion && suggestion.id!==id?()=>open(suggestion.id):undefined}/>
        </div>:<>
          <div className={s.heading}>
            <h1 tabIndex={-1} ref={heading}>Reading Academy</h1>
            <div className={s.tools}>
              <button className={s.soft} onClick={()=>show("check")}><Compass/>Reading check</button>
              <button className={s.primary} onClick={()=>show("words")}><Sparkles/>Word Quest</button>
            </div>
          </div>
          <section className={s.hero}>
            <Illustration book={featured} page={Math.min(bookmark(featured.id,entries).page,3)}/>
            <div className={s.feature}>
              <span className={s.label}>{!next?"Read again":progress(featured.id,entries)?"Continue · "+progress(featured.id,entries):"Next for you · "+readingBands[featured.band]}</span>
              <h2>{featured.title}</h2><p>{featured.blurb}</p>
              <button className={s.gold} onClick={()=>open(featured.id)}>{next && progress(featured.id,entries)?"Continue book":"Open book"} <ArrowRight/></button>
            </div>
          </section>
          <div className={s.filters}>
            <div role="group" aria-label="Library shelves">{filters.map((name,i)=>
              <button key={name} aria-pressed={i===filter && !query.trim()} onClick={()=>{choose(i);search("");}}>{i===2 && <Heart/>}{name}</button>)}</div>
            <label><Search/><input type="search" aria-label="Search all books" value={query} placeholder={"Search all "+catalog.length+" books"} onChange={e=>search(e.target.value)}/></label>
          </div>
          {!!query.trim() && <p role="status">{visible.length} {visible.length===1?"match":"matches"} across all shelves</p>}
          {filter===1 && !query.trim() && suggestion && <div className={s.phonicNext}>
            <span>{progress(suggestion.id,entries)?"Pick up where you left off":"Next on your reading path"}</span>
            <button className={s.soft} onClick={()=>open(suggestion.id)}>Read {suggestion.title}<ArrowRight/></button>
          </div>}
          <div className={s.catalog}>
            {visible.map(item=><article key={item.id} className={s.card}>
              <button className={s.cover} onClick={()=>open(item.id)} aria-label={"Open "+item.title}>
                {item.story?<Illustration book={item.story}/>:<span className={s.phonics} aria-hidden="true">{item.icon}</span>}
                <span className={s.cardTitle}>{item.title}<ChevronRight/></span>
                <small>{done(item.id,entries) && <Check/>}{progress(item.id,entries)||item.tag}</small>
              </button>
              <button className={s.heart} aria-label={"Favorite "+item.title} aria-pressed={heart(item.id)}
                onClick={()=>void record(profile,[[favoriteKey(item.id),heart(item.id)?"no":"yes"]])}>
                <Heart fill={heart(item.id)?"currentColor":"none"}/></button>
            </article>)}
          </div>
          {!visible.length && <div className={s.empty}><Library/>
            <p>{query.trim()?"No books match that search. Try a title or a word.":"Tap the heart on a book to keep it here."}</p>
            <button className={s.soft} onClick={()=>{choose(3);search("");}}>Show all books</button></div>}
          <div className={s.links}>
            <button className={s.soft} onClick={()=>go({name:"paths",subject:"reading"})}>My reading path</button>
            <button className={s.soft} onClick={()=>go({name:"explorer",books:true})}>My little bookshelf</button>
            <button className={s.soft} onClick={()=>go({name:"explorer",start:"sounds"})}>Sound Studio</button>
          </div>
        </>}
    </div>
  </div>;
}

export function LibraryReport({entries,level}:{entries:Journal;level:string}){
  const opened=stories.filter(b=>entries[storyKey(b.id)]);
  const tried=words.filter(w=>entries[wordKey(w.id)]);
  if(!opened.length && !tried.length)return null;
  const next=pickStory(level as Level,entries);
  const review=tried.filter(w=>entries[wordKey(w.id)].value!=="solo");
  return <section className={s.report}>
    <h3>Reading Academy</h3>
    <p>{opened.filter(b=>done(b.id,entries)).length} of 6 illustrated books finished · {tried.length} of 12 words practiced in Word Quest</p>
    {next && <p>Suggested next book · <b>{next.title}</b></p>}
    <details><summary>See reading skills</summary>
      <p>These results reflect the first story games. Clues and retries count as support. Listening and looking back at the story are always available.</p>
      {opened.map(b=>{
        const state=bookmark(b.id,entries);
        return <div key={b.id}><b>{b.title}</b> · {progress(b.id,entries)==="Read again"?"Finished":progress(b.id,entries)}
          <p>{[...state.marks].map((m,i)=>checks[i]+(m==="s"?" on their own":" with support")).join(" · ")}</p>
          <p>{familyTip(b.id,entries)}</p>
        </div>;
      })}
      {review.length>0 && <p>Try these words together · {review.map(w=>w.word).join(", ")}</p>}
    </details>
  </section>;
}
