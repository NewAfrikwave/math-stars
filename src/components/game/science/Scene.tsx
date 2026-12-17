import { useEffect, useState } from "react";
import type { Lab } from "@/lib/science-academy";

function useProgress(duration:number){
  const [t,set]=useState(0);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const start=performance.now();
    let frame=requestAnimationFrame(tick);
    function tick(now:number){
      const t=media.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
      set(t);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    return ()=>cancelAnimationFrame(frame);
  },[duration]);
  return t;
}

function Frog({kick=0}:{kick?:number}){
  return <>
    {[-1,1].map(d=><g key={d} transform={"scale("+d+" 1)"} strokeLinecap="round" strokeLinejoin="round">
      <path d={"M22 22 L51 8 L"+(37-kick*8)+" "+(43+kick*33)+" l19 8"} stroke="#428b43" strokeWidth="18" fill="none"/>
      <path d="M22 0L39 -8L48 -23M48 -23l-2 -8m2 8l9 -3" stroke="#79b649" strokeWidth="8" fill="none"/>
    </g>)}
    <ellipse cy="10" rx="37" ry="43" fill="#69ae46"/>
    <ellipse cy="-18" rx="45" ry="32" fill="#85c449"/>
    {[-1,1].map(d=><g key={d} transform={"translate("+d*25+" -37)"}>
      <circle r="15" fill="#65a53d"/><circle r="11" fill="#fff9cf"/><circle cy="-2" r="7" fill="#16382b"/><circle cx="2" cy="-5" r="2.8" fill="white"/>
      <ellipse cy="52" rx="6" ry="9" fill="#468d35"/><circle cx={-12*d} cy="67" r="5" fill="#468d35"/>
    </g>)}
    <path d="M-13 -20 Q0 -10 13 -20" stroke="#255438" strokeWidth="4" fill="none" strokeLinecap="round"/>
  </>;
}
function Pond({hide,b,t}:{hide:boolean;b:boolean;t:number}){
  const wave=Math.sin(6*Math.PI*t);
  return <>
    <rect width="540" height="300" fill="url(#water)"/>
    {Array.from({length:20},(_,i)=><ellipse key={i} cx={(i*73)%540} cy={(i*119)%300} rx={6+i%5*7} ry="2" fill="#a6fff2" opacity=".52"/>)}
    {hide && !b?<><path d="M0 13Q200 53 357 32T540 54V265Q363 243 255 278T0 264" fill="#ffdf9f"/>
      {Array.from({length:38},(_,i)=><circle key={i} cx={(i*71)%540} cy={60+(i*173)%181} r={2+i%4} fill="#dda762"/>)}</>:
      Array.from({length:hide?28:8},(_,i)=>{
        const x=(i%7)*92+(i%3)*12-12,y=Math.floor(i/7)*85+24;
        return <g key={i} transform={"translate("+(hide?x:i*81)+" "+(hide?y:i%2?287:12)+") rotate("+i*117+")"}>
          <path d="M0 0 L60 -18 A63 57 0 1 0 60 18Z" fill={["#74ba46","#519943","#83c549"][i%3]} stroke="#418a43" strokeWidth="3"/>
          <path d="M-55 0H0L-26 -42M-26 42L0 0" fill="none" stroke="#cff391" opacity=".5" strokeWidth="3"/>
        </g>;
      })}
    {hide?<g transform="translate(291 161) rotate(65) scale(.58)"><Frog/></g>:
      <g transform={"translate("+(110+244*t)+" "+(147+wave*8)+") rotate(90)"}>
        {b?<Frog kick={(1-wave)/2}/>:<>
          <path d={"M-18 0Q"+(wave*58-17)+" 68 0 122 Q"+(wave*58+18)+" 52 18 0"} fill="#304753"/>
          <ellipse rx="29" ry="36" fill="#213c40"/>
          {[-16,16].map(x=><g key={x}><circle cx={x} cy="-13" r="8" fill="#dfec9e"/><circle cx={x} cy="-15" r="5" fill="#132227"/></g>)}
        </>}
      </g>}
  </>;
}

function Space({spin,b,t}:{spin:boolean;b:boolean;t:number}){
  const angle=(b?t:1-t)*180;
  const height=b?186:31;
  const y=245-4*height*t*(1-t);
  return <>
    <rect width="540" height="300" fill="url(#night)"/>
    {Array.from({length:65},(_,i)=><circle key={i} cx={(i*97)%540} cy={(i*i*23)%300} r={i%3*.8+.7} fill="white" opacity=".8"/>)}
    {spin?<g>
      <circle cx="18" cy="150" r="103" fill="#ffab35" opacity=".18"/>
      <circle cx="18" cy="150" r="82" fill="#ffce40" stroke="#ff9532" strokeWidth="9"/>
      {[96,150,204].map(y=><path key={y} transform={"translate(133 "+y+")"} d="M0 0H100L87 -9M100 0L87 9" fill="none" stroke="#ffeb7c" strokeWidth="5"/>)}
      <g transform="translate(377 150)">
        <circle r="116" fill="#33b9ff" stroke="#87ebff" strokeWidth="5"/>
        <g transform={"rotate("+angle+")"}>
          <path d="M-67 -88L-19 -105L31 -86L0 -51L14 -29L-53 1L-68 -20L-96 -36Z M12 25L63 3L99 21L58 39L59 74L30 102L24 61L1 52Z M-97 25L-47 25L-41 68L-67 74Z" fill="#76d575"/>
        </g>
        <path d="M0 -116A116 116 0 0 1 0 116Z" fill="#101445" opacity=".82"/>
        <g transform={"rotate("+angle+") translate(78 0)"}>
          <circle r="17" fill="#fe4858" stroke="#fff" strokeWidth="5"/><circle r="6" fill="#fff"/>
        </g>
      </g>
    </g>:<>
      <path d="M0 281Q270 231 540 281V300H0" fill={b?"#bcc4df":"#6cd59f"}/>
      <path d="M275 245V59" stroke="white" strokeDasharray="4 7" strokeWidth="3"/>
      {Array.from({length:6},(_,i)=><g key={i} transform={"translate(145 "+(214-31*i)+")"}>
        <rect width="31" height="29" rx="5" fill={(i+1)*31<=height?"#54d3d6":"#624f99"}/>
        <text x="-9" y="13" fill="white" fontSize="20" textAnchor="end">{i+1}</text>
      </g>)}
      <circle cx="275" cy={245-height} r="16" fill="none" stroke="#fff" strokeDasharray="4 4" strokeWidth="3"/>
      <path d={"M186 "+(245-height)+"h65"} stroke="#7df5eb" strokeWidth="3"/>
      <circle cx="275" cy={y} r="16" fill="#ff9341" stroke="#ffdb4f" strokeWidth="4"/>
      <text x="420" y="158" textAnchor="middle" fontSize="30" fontWeight="600" fill="white">{b?"Moon":"Earth"}</text>
    </>}
  </>;
}

function Weather({rain,b,t}:{rain:boolean;b:boolean;t:number}){
  const gust=Math.sin(t*Math.PI*6)*6;
  const depth=(b?6:2)*26*t;
  return <>
    <rect width="540" height="300" fill="url(#sky)"/>
    <path d="M0 203Q98 128 268 206T540 177V300H0" fill="#63b996"/>
    <path d="M0 203Q149 256 270 213T540 221V300H0" fill="#aad968"/>
    {rain?<g>
      {Array.from({length:b?78:22},(_,i)=><path key={i} d={"M"+((i*107)%490+25)+" "+(44+(i*77+t*670)%179)+"v12"} stroke="#2078c5" opacity=".67" strokeLinecap="round" strokeWidth="4"/>)}
      <path d="M90 55Q77 20 142 18Q194 -20 246 17Q305 -22 359 16Q438 3 460 55Z" fill={b?"#587194":"#f7ffff"}/>
      <rect x="216" y="72" width="108" height="188" fill="#fff" opacity=".86"/>
      <rect x="216" y={260-depth} width="108" height={depth} fill="#1abbed"/>
      <path d="M216 72V260H324V72" fill="none" stroke="#264973" strokeWidth="6"/>
      {Array.from({length:7},(_,i)=><g key={i} transform={"translate(216 "+(260-i*26)+")"}>
        <path d="M0 0H26" stroke="#264973" strokeWidth="4"/><text x="-10" y="7" textAnchor="end" fill="#0c3551" fontWeight="600" fontSize="21">{i}</text>
      </g>)}
      <text x="340" y="260" fill="#173952" fontSize="23">mm</text>
    </g>:<>
      <path d="M270 100V270" stroke="#4f6784" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="270" cy="100" r="12" fill="#ffd263"/>
      <g transform={"translate(270 100) scale("+(b?-1:1)+" 1)"}>
        {[0,1,2].map(i=><path key={i} transform={"translate("+(-236+18*(i%2)+t*36)+" "+(51*i-51)+")"} d="M0 0H121L104 -14M121 0L104 14" fill="none" stroke="#174b83" strokeLinecap="round" strokeWidth="7"/>)}
        <path d="M0 0L44 -34V34Z" fill="none" stroke="#4f6784" strokeWidth="4"/>
        {Array.from({length:5},(_,i)=>{
          const edge=(n:number)=>[44+36*n,n*4+gust*n/5,39-n*4];
          const [x,y,r]=edge(i),[u,v,w]=edge(i+1);
          return <path key={i} d={"M"+x+" "+(y-r)+"L"+u+" "+(v-w)+"V"+(v+w)+"L"+x+" "+(y+r)+"Z"} fill={i%2?"white":"#fa512d"}/>;
        })}
      </g>
    </>}
  </>;
}

function Forces({slide,b,t}:{slide:boolean;b:boolean;t:number}){
  const x=52+83*(b?5:2)*(2*t-t*t);
  const lift=b?82*Math.pow(Math.min(1,1.5*t),2):0;
  return <>
    <rect width="540" height="300" fill="url(#sky)"/>
    {slide?<g>
      <path d="M0 115L123 14L225 114L369 28L540 136V196H0" fill="#84b4d7"/>
      <path d="M74 54L123 14L169 58L126 43L102 59Z M304 67L369 28L437 71L367 54L340 74Z" fill="white"/>
      <rect y="192" width="540" height="108" fill={b?"#9be6fc":"#cf8748"}/>
      {Array.from({length:26},(_,i)=><path key={i} d={"M"+21*i+" 196l12 15"} stroke={b?"#fff":"#985a33"} strokeWidth="6"/>)}
      {Array.from({length:6},(_,i)=><g key={i} transform={"translate("+(52+83*i)+" 0)"}>
        <path d="M0 190V94h39l-9 15 9 15H0" stroke="#314667" fill="#ff7063" strokeWidth="3"/>
        <text textAnchor="middle" fontSize="29" y="259" fill="#173252" fontWeight="600">{i}</text>
      </g>)}
      <g transform={"translate("+x+" 184)"}>
        <path d="M-27 0H23Q39 0 39 -14M-18 0V-17M18 0V-17" fill="none" stroke="#253056" strokeWidth="9" strokeLinecap="round"/>
        <rect x="-34" y="-31" width="68" height="18" rx="5" fill="#ea4430" stroke="#ad3424" strokeWidth="4"/>
        <rect x="-22" y="-62" width="44" height="31" rx="6" fill="#ffbd37"/>
      </g>
    </g>:<g>
      <rect y="220" width="540" height="80" fill="#dfa061"/><path d="M0 261H540" stroke="#ab6f43" strokeWidth="6"/>
      <path d="M222 146V88A48 48 0 0 1 318 88V146" fill="none" stroke="#ef4943" strokeWidth="43"/>
      {[222,318].map(cx=><rect key={cx} x={cx-22} y="116" width="44" height="30" fill="#8291ac"/>)}
      <g transform={"translate(270 "+(240-lift)+")"}>
        <path d="M-79 -12V1A79 15 0 0 0 79 1V-12" fill={b?"#425980":"#97572e"}/>
        <ellipse cy="-12" rx="79" ry="12" fill={b?"#9aacca":"#ffcc7e"}/>
        {!b && <ellipse cy="-12" rx="59" ry="7" fill="none" stroke="#c9944d" strokeWidth="3"/>}
      </g>
    </g>}
  </>;
}

export function Scene({lab,trial}:{lab:Lab;trial:0|1}){
  const b=trial===1;
  const t=useProgress(lab.id==="jump"?(b?2400:400):lab.id==="slide"?(b?1800:720):1600);
  return <svg viewBox="0 0 540 300" role="img" aria-label={lab.trials[trial]+". "+lab.results[trial]}>
    <defs>
      {[
        ["sky","#67c6fc","#f4ffed"],["water","#198c9c","#64dfcd"],["night","#111343","#493288"]
      ].map(([id,top,bottom])=><linearGradient key={id} id={id} x2="0" y2="100%"><stop stopColor={top}/><stop offset="1" stopColor={bottom}/></linearGradient>)}
    </defs>
    {lab.station===0?<Pond hide={lab.id==="hide"} b={b} t={t}/>:
      lab.station===1?<Space spin={lab.id==="spin"} b={b} t={t}/>:
      lab.station===2?<Weather rain={lab.id==="rain"} b={b} t={t}/>:
      <Forces slide={lab.id==="slide"} b={b} t={t}/>}
  </svg>;
}
