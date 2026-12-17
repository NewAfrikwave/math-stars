import { useId } from "react";
import s from "./Workshop.module.css";

// Separate joints let Pip point to the model, blink, talk and celebrate.
export function Teacher({talking,happy}:{talking:boolean;happy:boolean}){
  const key=useId();
  const tint=(name:string)=>"url(#"+key+name+")";
  return <svg aria-hidden="true" viewBox="0 0 290 332" className={s.teacher} data-happy={happy} data-talk={talking}>
    <defs>
      <linearGradient id={key+"fur"} x2=".3" y2="1">
        <stop stopColor="#ffc051"/><stop offset=".46" stopColor="#fb7821"/><stop offset="1" stopColor="#d54816"/>
      </linearGradient>
      <linearGradient id={key+"cream"} x2="0" y2="1"><stop stopColor="#fffef1"/><stop offset="1" stopColor="#ffdaa1"/></linearGradient>
      <linearGradient id={key+"green"} x2=".3" y2="1"><stop stopColor="#3fc280"/><stop offset=".56" stopColor="#118159"/><stop offset="1" stopColor="#155346"/></linearGradient>
      <linearGradient id={key+"feet"} x2="0" y2="1"><stop stopColor="#95401a"/><stop offset="1" stopColor="#482037"/></linearGradient>
      <path id={key+"star"} d="M0-17 5-6 17-5 8 3 11 15 0 9-11 15-8 3-17-5-5-6Z" strokeLinejoin="round" stroke="#bd691a" strokeWidth="3" fill="#ffd94b"/>
    </defs>
    <ellipse cx="124" cy="316" rx="105" ry="11" fill="#52270e" opacity=".23"/>
    <g className={s.tail}>
      <path d="M121 291Q4 330 15 218Q23 188 4 171Q72 174 79 247Q86 273 122 258Z" fill={tint("fur")} stroke="#a64418" strokeWidth="4"/>
      <path d="M16 235Q27 191 8 174Q49 182 61 208L45 205 51 224 31 216 35 234Z" fill={tint("cream")}/>
    </g>
    <path d="M95 175Q60 210 50 280Q110 270 179 283L153 171" fill={tint("green")} stroke="#145146" strokeWidth="5"/>
    <g fill={tint("feet")} stroke="#53252a" strokeWidth="4">
      <path d="M96 259 91 293Q56 310 82 316H119L129 265Z"/><path d="M140 263 145 315H185Q208 307 174 292L165 250Z"/>
    </g>
    <path d="M97 171Q28 286 126 285Q212 287 156 172Z" fill={tint("fur")} stroke="#9b3b15" strokeWidth="4"/>
    <ellipse cx="132" cy="238" rx="32" ry="41" fill={tint("cream")}/>
    <path d="M82 249Q128 263 177 249" fill="none" stroke="#773723" strokeWidth="15"/>
    <rect x="121" y="248" width="25" height="17" rx="5" fill="#7c4523" stroke="#ffc944" strokeWidth="5"/>
    <path d="M96 192Q50 191 73 235L94 222" fill={tint("fur")} stroke="#a7441b" strokeWidth="4"/>
    <ellipse cx="86" cy="234" rx="17" ry="15" fill={tint("feet")}/>
    <g className={s.paw}>
      <path d="M156 186Q180 207 211 169" stroke="#9a4119" strokeWidth="31" strokeLinecap="round" fill="none"/>
      <path d="M156 184Q180 202 211 168" stroke="#ff8724" strokeWidth="23" strokeLinecap="round" fill="none"/>
      <path d="M201 191 266 70" stroke="#6c351d" strokeWidth="9" strokeLinecap="round"/>
      <path d="M201 191 266 70" stroke="#ffd076" strokeWidth="4"/>
      <use href={"#"+key+"star"} transform="translate(266 68) rotate(15)"/>
      <path d="M207 187Q189 177 198 162Q200 151 208 160Q225 147 230 163Q235 177 219 186Z" fill={tint("feet")} stroke="#5c251e" strokeWidth="3"/>
    </g>
    <path d="M76 162Q114 181 170 163L177 185Q130 216 69 183Z" fill={tint("green")} stroke="#155846" strokeWidth="4"/>
    <use href={"#"+key+"star"} transform="translate(133 193)"/>
    <g className={s.face}>
      <path d="M49 101Q26 50 41 12Q53 4 100 48Q110 39 125 37L114 26Q142 26 153 46Q189 4 211 9Q228 37 208 103L224 126 211 128 217 141Q174 184 126 180Q63 180 27 142L39 134 26 130Z" fill={tint("fur")} stroke="#8f3519" strokeLinejoin="round" strokeWidth="5"/>
      <path d="M56 83Q41 48 48 26Q73 41 82 61ZM175 56Q189 36 205 24Q214 50 196 84Z" fill="#743239"/>
      <path d="M57 76 55 43 77 64ZM185 59 201 40 195 76Z" fill="#ffb099"/>
      <path d="M32 134Q61 105 109 126Q132 100 154 125Q186 109 216 135Q183 179 128 178Q75 176 32 134Z" fill={tint("cream")}/>
      <g className={s.eyes}>
        {[93,165].map(x=><g key={x}>
          <ellipse cx={x} cy="102" rx="20" ry="25" fill="white"/>
          <ellipse cx={x+5} cy="104" rx="14" ry="20" fill="#61311e"/>
          <ellipse cx={x+6} cy="101" rx="11" ry="15" fill="#201624"/>
          <circle cx={x+10} cy="94" r="5" fill="white"/><circle cx={x+1} cy="108" r="2" fill="white"/>
        </g>)}
      </g>
      <path d="M75 71Q90 59 101 68M151 66Q163 58 178 67" fill="none" stroke="#79341d" strokeWidth="6" strokeLinecap="round"/>
      <path d="M113 125Q131 117 146 125Q146 137 130 139Q117 138 113 125" fill="#38212a"/>
      <path d="M122 126 131 125" stroke="#bc8871" strokeWidth="3" strokeLinecap="round"/>
      <g className={s.mouth}>
        <path d="M106 143Q130 150 155 142Q131 185 106 143Z" fill="#4a1c20"/>
        <path d="M118 156Q130 148 143 155Q132 169 118 156Z" fill="#fb816c"/>
      </g>
      <g fill="#ff9e80"><ellipse cx="69" cy="134" rx="12" ry="5"/><ellipse cx="189" cy="134" rx="12" ry="5"/></g>
    </g>
  </svg>;
}
