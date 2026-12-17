import { useId } from "react";

export function ClassroomScene(){
  const id=useId().replace(/[^a-z0-9]/gi,"");
  const paint=(name:string)=>"url(#"+id+name+")";
  const spines=["#dc6950","#33898f","#ffb750","#6e68b7","#6a9d65","#f9dfad"];
  return <svg viewBox="0 0 800 520" aria-hidden="true">
    <defs>
      <linearGradient id={id+"wall"} x2="0" y2="1"><stop stopColor="#f4b775"/><stop offset=".42" stopColor="#ffe6b5"/><stop offset="1" stopColor="#eeb778"/></linearGradient>
      <linearGradient id={id+"floor"} x2="0" y2="1"><stop stopColor="#ae653d"/><stop offset="1" stopColor="#f1b167"/></linearGradient>
      <linearGradient id={id+"sky"} x2="0" y2="1"><stop stopColor="#76d9ee"/><stop offset="1" stopColor="#e5f4c6"/></linearGradient>
      <clipPath id={id+"window"}><path d="M586 250V132a84 84 0 0 1 168 0V250Z"/></clipPath>
    </defs>
    <rect width="800" height="520" fill={paint("wall")}/>
    <path fill="#c77b50" d="M0 293h800v90H0z"/>
    {Array.from({length:23},(_,i)=><path key={i} d={"M"+i*36+" 293v90"} stroke="#ae633f" strokeWidth="3"/>)}
    <path d="M0 292H800M0 374H800" stroke="#85472f" strokeWidth="13"/>
    <path fill={paint("floor")} d="M0 380h800v140H0z"/>
    <g stroke="#a65b33" strokeWidth="3" opacity=".7">
      {[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i=><path key={i} d={"M"+(400+77*i)+" 380l"+(i*46)+" 140"}/>)}
      <path d="M0 411h800M0 459h800"/>
    </g>
    <ellipse cx="395" cy="455" rx="274" ry="57" fill="#a65c37"/>
    <ellipse cx="395" cy="449" rx="274" ry="57" fill="#53a8a0" stroke="#286e77" strokeWidth="7"/>
    <ellipse cx="395" cy="449" rx="247" ry="45" fill="none" stroke="#f9d97f" strokeDasharray="10 8" strokeWidth="5"/>
    <path d="M586 250V132a84 84 0 0 1 168 0V250Z" fill={paint("sky")} stroke="#9a542d" strokeWidth="20"/>
    <g clipPath={paint("window")}>
      <circle cx="701" cy="108" r="30" fill="#fff7b2"/>
      <path d="M570 183Q620 136 712 196L774 132V263H570" fill="#70b881"/>
      <path d="M560 205Q674 157 791 228V260H560" fill="#3d9c80"/>
      <path d="M585 73h170v180H585Z" fill="none" stroke="#ffe6ab" strokeWidth="6"/>
      <path d="M670 36v220M580 149h190" stroke="#fff4cd" strokeWidth="10"/>
    </g>
    <rect x="565" y="248" width="210" height="17" rx="8" fill="#8e4e31"/>
    <rect x="231" y="82" width="313" height="191" rx="10" fill="#b96d41"/>
    <rect x="226" y="74" width="313" height="191" rx="10" fill="#145650" stroke="#844127" strokeWidth="8"/>
    <rect x="235" y="83" width="295" height="173" rx="5" fill="none" stroke="#f6bf6d" strokeWidth="8"/>
    <path d="M258 105l4 11 12 1-10 8 2 12-9-7-11 5 4-11-7-8 11 1Z" fill="#ffe488"/>
    <g fill="none" stroke="#e0f5d3" strokeWidth="6" strokeLinecap="round">
      <text x="390" y="174" textAnchor="middle" fill="#eaffdd" stroke="none" fontSize="60" fontWeight="700">1 + 2 = 3</text>
      <path d="M285 192q77 7 213-3" strokeWidth="3" opacity=".5"/>
    </g>
    <rect x="37" y="129" width="159" height="246" rx="7" fill="#80432e" stroke="#a25a36" strokeWidth="12"/>
    {[0,1,2].map(r=><g key={r} transform={"translate(0 "+r*76+")"}>
      {[0,1,2,3,4,5,6].map(i=>{
        const height=37+(i*7+r*13)%25;
        return <g key={i} transform={"translate("+(49+i*19)+" "+(199-height)+")"}>
          <rect width="17" height={height} rx="3" fill={spines[(i+2*r)%6]}/>
          <path d="M4 9h9M4 14h9" stroke="#ffedc7" strokeWidth="2"/>
        </g>;
      })}
      <rect x="27" y="197" width="179" height="12" rx="4" fill="#da8c50"/>
    </g>)}
    <circle cx="111" cy="86" r="38" fill="#73cace" stroke="#e69b50" strokeWidth="6"/>
    <path d="M78 82q6-29 35-29l6 14-15 8 3 11-18 4Zm36 15l20-14 8 17-19 17Z" fill="#328c70"/>
    <path d="M79 124h65" strokeWidth="8" strokeLinecap="round" stroke="#80402f"/>
    <path d="M558 260h22v131h-22ZM738 260h22v131h-22Z" fill="#813d2a"/>
    <rect x="541" y="244" width="235" height="94" rx="8" fill="#aa5b33"/>
    <rect x="552" y="254" width="212" height="66" rx="6" fill="#cd7b40"/>
    <rect x="528" y="231" width="262" height="25" rx="8" fill="#80432f"/>
    <rect x="528" y="227" width="262" height="15" rx="7" fill="#efb666"/>
    <path d="M596 150v29l-18 32q-8 16 10 16h45q14-1 6-16l-22-32v-29Z" stroke="#36869f" strokeWidth="4" fill="#dffaf3"/>
    <path d="M592 194h30l14 23q2 6-4 6h-46q-7 0-4-8Z" fill="#8f61cc"/>
    <path d="M694 204q-4-50 34-81M695 193l-23-38" stroke="#337752" strokeWidth="6" fill="none"/>
    {[[712,144,-38],[679,160,34],[710,178,-20]].map(([x,y,r])=><ellipse key={x} cx={x} cy={y} transform={"rotate("+r+" "+x+" "+y+")"} fill="#4ea562" rx="22" ry="12"/>)}
    <path d="M668 188h58l-7 39h-43Z" fill="#e16b4c"/><path d="M669 191h56" stroke="#a4412a" strokeWidth="8"/>
    <path d="M0 0q400 101 800 0" fill="none" stroke="#824337" strokeWidth="4"/>
    {Array.from({length:17},(_,i)=><path key={i} transform={"translate("+(i*47+3)+" "+(51-50*((i-8)/8)**2)+") rotate("+(10-i*1.25)+")"} d="M0 0h35L17 32Z" fill={["#d85555","#118e92","#edac23","#7663b8"][i%4]}/>)}
  </svg>;
}
