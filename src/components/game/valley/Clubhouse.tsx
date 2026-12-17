import Image from "next/image";
import { Check, Lock, Map, PawPrint, Shirt } from "lucide-react";
import { decor, earned, giftName, places, type Decor } from "@/lib/star-valley";
import { readPet } from "@/lib/classroom-pet";
import type { Journal } from "@/lib/explorer";
import { useGameStore } from "@/store/useGameStore";
import { PetArt } from "../classroom/Pet";
import { record } from "../explorer/journal";
import s from "./Valley.module.css";

function Furniture({show}:{show:(id:Decor)=>boolean}){
  return <svg viewBox="0 0 960 540" aria-hidden="true">
    {show("sky") && <g fill="#fff5a3" className={s.lights}>
      {[75,160,255,342,427,530,620,705,793,875].map((x,i)=>
        <g key={x} transform={"translate("+x+" "+(45+29*(i%3))+")"}>
          <path d="M0 -115V0" stroke="#ffe5ad" strokeWidth="2"/>
          <path d="M0-19L6-6L21-4L10 6L13 20L0 13L-13 20L-10 6L-21-4L-6-6Z"/>
        </g>)}
    </g>}
    {show("math") && <g transform="translate(460 446) scale(1 .32)">
      <ellipse rx="293" ry="212" fill="#592f83"/>
      <ellipse cy="-15" rx="289" ry="207" fill="#8557de" stroke="#ffeda0" strokeWidth="10"/>
      <ellipse cy="-15" rx="258" ry="175" fill="none" stroke="#ffdf68" strokeWidth="10" strokeDasharray="18 11"/>
      <path d="M0-177L55-65L197-55L88 16L115 121L0 64L-125 121L-85 16L-197-55L-55-65Z" fill="#ffe47a"/>
    </g>}
    {show("reading") && <g transform="translate(78 160)">
      <rect width="182" height="224" rx="12" fill="#794430" stroke="#4b3025" strokeWidth="8"/>
      {[0,1,2].map(row=><g key={row} transform={"translate(9 "+(row*70+9)+")"}>
        {["#41c4bd","#ff7488","#fbd55a","#9b81f4","#82aada","#fa8e51","#ffaacf"].map((fill,i)=>{
          const h=44+(row+i*7)%17;
          return <g key={fill} transform={"translate("+(i*22+4)+" "+(62-h)+")"}>
            <rect width="20" height={h} rx="3" fill={fill}/><path d="M3 9h14M3 14h14" stroke="white" strokeWidth="2"/>
          </g>;
        })}
        <rect x="-10" y="61" width="184" height="10" rx="4" fill="#e89642"/>
      </g>)}
      <rect x="-8" y="-8" width="198" height="20" rx="7" fill="#f5ab4c"/>
    </g>}
    {show("science") && <g transform="translate(784 240)" fill="none" strokeLinecap="round">
      <path d="M-70 164L0 2L70 164M0 2V180" stroke="#482f38" strokeWidth="18"/>
      <path d="M-70 161L0 2L70 161M0 2V177" stroke="#cb7733" strokeWidth="9"/>
      <g transform="rotate(-32)" stroke="#32285e" strokeWidth="5">
        <rect x="-109" y="-10" width="90" height="24" fill="#f5ac29" rx="6"/>
        <rect x="-68" y="-22" width="135" height="44" rx="8" fill="#3367bd"/>
        <rect x="5" y="-33" width="105" height="66" rx="12" fill="#618cf4"/>
        <rect x="74" y="-39" width="34" height="78" rx="10" fill="#ffbc30"/>
        <ellipse cx="110" rx="14" ry="31" fill="#82ffff"/>
      </g>
      <circle r="20" fill="#ffbc30" stroke="#844027" strokeWidth="6"/>
    </g>}
    {show("arcade") && <g transform="translate(309 390)" stroke="#972f30" strokeWidth="6">
      <path d="M-65 45Q-80-85 0-140Q76-87 65 45Z" fill="#f95343"/>
      <circle cy="-51" r="42" fill="#69c8eb" stroke="#ffdf72" strokeWidth="9"/>
      <rect x="-72" y="8" width="144" height="59" rx="18" fill="#fa8942"/>
      <rect x="-63" y="0" width="126" height="35" rx="18" fill="#fff0b5"/>
      {[-82,52].map(x=><rect key={x} x={x} y="-21" width="32" height="78" rx="14" fill="#ff5a43"/>)}
    </g>}
  </svg>;
}

export function Clubhouse({entries,profile,back}:{entries:Journal;profile:string;back:()=>void}){
  const go=useGameStore(st=>st.setView);
  const pet=readPet(entries);
  const show=(id:Decor)=>earned(entries,id) && entries["cabin/show/"+id]?.value!=="no";
  return <div className={s.layout}>
    <div>
      <div className={s.room} data-night={show("sky")} role="img" aria-label={"Clubhouse with "+[pet.name,...decor.filter(show).map(giftName)].join(", ")}>
        <Image src="/home/clubhouse.webp" width={1280} height={720} alt="" unoptimized/>
        <Furniture show={show}/>
        <span><PetArt pet={pet}/></span>
      </div>
      <div className={s.actions}>
        <button onClick={()=>go({name:"classroom"})}><PawPrint size={18}/> Visit {pet.name} in class</button>
        <button onClick={()=>go({name:"explorer",room:true})}><Shirt size={18}/> My character &amp; room</button>
      </div>
    </div>
    <div className={s.route}>
      <h2>Decorate with {pet.name}</h2>
      <p>Keep your prizes. Tap an item to put it out or pack it away.</p>
      <div className={s.stops}>{decor.map(id=>{
        const owned=earned(entries,id);
        return <button key={id} disabled={!owned} aria-pressed={show(id)} data-done={show(id)}
          onClick={()=>void record(profile,[["cabin/show/"+id,show(id)?"no":"yes"]])}>
          <b>{owned?show(id)?<Check/>:"+":<Lock size={16}/>}</b>
          <span>{giftName(id)}<small>{owned?show(id)?"On display":"Packed away":id==="sky"?"All four stops in one day":places[id].title}</small></span>
        </button>;
      })}</div>
      <button className={s.primary} onClick={back}><Map size={18}/> Back to map</button>
    </div>
  </div>;
}
