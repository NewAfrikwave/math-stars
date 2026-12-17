"use client";

import { useState } from "react";
import { RotateCcw, Undo2 } from "lucide-react";
import styles from "./HomeWorld.module.css";

const challenges = [{ rows: 2, each: 3 }, { rows: 3, each: 2 }, { rows: 3, each: 4 }];

function Basket({count}:{count:number}) {
  return <svg viewBox="0 0 144 156" aria-hidden="true">
    <ellipse cx="72" cy="144" rx="63" ry="9" fill="#365622" opacity=".24"/>
    <path d="M14 83L24 137Q72 154 120 137L130 83" fill="#c47528" stroke="#824124" strokeWidth="4"/>
    <path d="M20 97Q72 111 125 97L121 121Q72 135 23 121Z" fill="#ffa93c"/>
    <path d="M38 94l5 46m63-46-5 46M72 97v47" fill="none" stroke="#91461e" strokeWidth="3"/>
    <ellipse cx="72" cy="83" rx="62" ry="15" fill="#733a22" stroke="#fbc060" strokeWidth="6"/>
    {Array.from({length:count},(_,i)=>
      <g key={i} transform={"translate("+(33+(i%3)*39)+" "+(69-Math.floor(i/3)*37)+")"}>
        <g className={styles.apple}>
          <path d="M0-9Q-1-17-7-21" stroke="#6d361c" strokeWidth="4" fill="none"/>
          <path d="M0-12Q1-25 16-23Q15-11 0-12" fill="#4abe5a" stroke="#28783f" strokeWidth="2"/>
          <path d="M0-11C-24-24-21 15-6 17Q0 15 6 17C21 15 24-24 0-11Z" fill="#f53a3c" stroke="#aa2538" strokeWidth="2.4"/>
          <ellipse cx="-9" cy="-5" rx="3.5" ry="5" transform="rotate(30 -9 -5)" fill="#ffdcad"/>
        </g>
      </g>)}
    <path d="M9 82Q72 103 135 82V95Q72 116 9 95Z" fill="#ffc65a" stroke="#88441f" strokeWidth="3"/>
    <circle cx="72" cy="118" r="19" fill="#fff7d9" stroke="#974b1d" strokeWidth="3"/>
    <text x="72" y="127" textAnchor="middle" fontSize="26" fontWeight="650" fill="#613315">{count}</text>
  </svg>;
}

export function HomeOrchard() {
  const [round, setRound] = useState(0);
  const [moves, setMoves] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [solved, setSolved] = useState(false);
  const { rows, each } = challenges[round];
  const counts = Array.from({ length: rows }, (_, basket) => moves.filter(move => move === basket).length);
  const pack = (basket: number) => {
    if (solved) return;
    if (counts[basket] >= 6) { setMessage("This basket is full. Try another basket or undo an apple."); return; }
    setMoves(previous => [...previous, basket]);
    setMessage("");
  };
  const restart = (next: number) => {
    setRound(next); setMoves([]); setSolved(false); setMessage("");
  };
  const check = () => {
    const first = counts.findIndex(count => count !== each);
    if (first >= 0) {
      setMessage(`Basket ${first + 1} has ${counts[first]} apple${counts[first]===1?"":"s"}. It needs ${each}.`);
      return;
    }
    setSolved(true);
    setMessage(`You packed ${rows} equal groups of ${each}. That makes ${rows * each} apples!`);
  };

  return <div className={styles.orchard}>
    <div className={styles.orchardControls}>
      <span className={styles.sectionTag}>Round {round+1} of {challenges.length}</span>
      <h3>Put {each} apples in each basket.</h3>
      <p>Tap a basket to add an apple.</p>
      <div className={styles.field}>
        <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <circle cx="460" cy="36" r="28" fill="#fff5ae"/>
          <path d="M0 90 Q135 24 340 106T600 49V220H0" fill="#70c99a"/>
          <path d="M0 160Q380 15 600 110V220H0" fill="#96d978"/>
          <path d="M0 130Q256 100 600 148V220H0" fill="#b6e574"/>
          {[25,575].map(x=><g key={x} transform={"translate("+x+" 48)"}>
            <path d="M-7 97L-6 0H6L12 97" fill="#a36739"/>
            <circle r="55" fill="#278869"/><circle cy="-12" r="51" fill="#43bc69"/>
            <circle cx="-34" r="8" fill="#ed5146"/><circle cx="28" cy="6" r="8" fill="#ed5146"/>
          </g>)}
        </svg>
        {counts.map((count, index) =>
        <button key={index} disabled={solved} onClick={() => pack(index)} aria-label={`Add an apple to basket ${index + 1}, currently ${count}`}>
          <Basket count={count}/><span>Basket {index+1}</span>
        </button>)}</div>
      <div className={styles.buttons}>
        {solved ? <button className={styles.inkButton} onClick={() => restart((round + 1) % challenges.length)}>Play another round</button> :
          <button className={styles.inkButton} onClick={check}>Check my baskets</button>}
        <button disabled={!moves.length || solved} onClick={() => { setMoves(moves.slice(0, -1)); setMessage(""); }}><Undo2 size={16}/> Undo</button>
        <button onClick={() => restart(round)} aria-label="Restart orchard"><RotateCcw size={16}/></button>
      </div>
      <p role="status" className={styles.answer}>{message}</p>
    </div>
  </div>;
}
