import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { artKey, artTrail, blank, completed, fill, guide, join, numberFor, palette, patterns, projects, repeatPatch, revise, seed, studios, tile, type History, type Mark } from "../src/lib/art-academy";
import { mergeJournal, validEntry, type Journal } from "../src/lib/explorer";
import { buildGradePack, OFFLINE_LEVELS } from "../src/lib/offline/grade-packs";

test("four art studios offer distinct choices and downloadable grade assets",()=>{
  expect(new Set(projects.map(p=>p.id)).size).toBe(12);
  expect(existsSync("public/home/art-studios.webp")).toBe(true);
  studios.forEach((_,i)=>expect(projects.filter(p=>p.studio===i)).toHaveLength(3));
  for(const grade of OFFLINE_LEVELS){
    expect(buildGradePack(grade).assets).toContain("/home/art-studios.webp");
    let entries:Journal={};
    for(let i=0;i<12;i++){
      const {made,next}=artTrail(entries,grade);
      expect(made).toHaveLength(i);
      const entry={key:artKey(next!),value:"made",at:Date.now()};
      expect(validEntry(entry)).toBe(true);
      entries=mergeJournal(entries,[entry,entry]);
    }
    expect(artTrail(entries,grade).next).toBeUndefined();
    expect(artTrail(entries,grade).badges).toEqual([3,3,3,3]);
  }
});
test("the art journal accepts completion flags only",()=>{
  for(const key of ["arts","arts/","arts/missing","arts/rocket/made","arts/toString"])
    expect(validEntry({key,value:"made",at:Date.now()})).toBe(false);
  for(const value of ["complete","<svg>","made ","","data:image/png;base64,"])
    expect(validEntry({key:"arts/rocket",value,at:Date.now()})).toBe(false);
});
test("numbered paint keys agree with the regions, free colors allow a different palette",()=>{
  for(const p of projects){
    if(!p.regions)continue;
    let numbered=blank(p),free={...blank(p),free:true};
    p.regions.forEach((r,i)=>{
      expect(guide(p)[numberFor(p,i)-1]).toBe(r[4]);
      expect(palette[r[4]]).toBeDefined();
      expect(completed(p,numbered)).toBe(false);
      expect(completed(p,free)).toBe(false);
      numbered=fill(numbered,i,r[4]);
      free=fill(free,i,3);
    });
    expect(completed(p,numbered)).toBe(true);
    expect(completed(p,free)).toBe(true);
    expect(completed(p,{...free,free:false})).toBe(false);
  }
});
test("star charts never skip dots, all targets have distinct positions",()=>{
  for(const p of projects){
    if(!p.dots)continue;
    let piece=blank(p);
    for(const [i,[x,y]] of p.dots.entries()){
      for(const [a,b] of p.dots.slice(0,i))expect(Math.hypot(x-a,y-b)).toBeGreaterThan(48);
      expect(join(p,piece,i+1)).toBe(piece);
      expect(completed(p,piece)).toBe(false);
      piece=join(p,piece,i);
    }
    expect(completed(p,piece)).toBe(true);
    expect(join(p,piece,piece.step)).toBe(piece);
  }
});
test("quilt rows begin with a repeating unit and finish only with the correct patches",()=>{
  for(const p of projects){
    if(!p.unit)continue;
    let piece=blank(p);
    for(let i=0;i<24;i++){
      expect(patterns[tile(p,i)]).toBeDefined();
      if(seed(p,i))expect(piece.fills[i]).toBe(tile(p,i));
      else {
        expect(piece.fills[i]).toBe(-1);
        expect(completed(p,fill(piece,i,(tile(p,i)+1)%4))).toBe(false);
        piece=fill(piece,i,tile(p,i));
      }
    }
    expect(completed(p,piece)).toBe(true);
  }
});
test("drawing prompts respond to colors and shapes without grading artistic quality",()=>{
  const [free,garden,city]=projects;
  const mark:Mark={color:0,size:5,tool:"square",points:[[20,20]]};
  const first={...blank(free),marks:[mark]};
  expect(completed(free,first)).toBe(true);
  expect(completed(free,{...first,marks:[{...mark,tool:"erase"}]})).toBe(false);
  expect(completed(city,{...blank(city),marks:[mark]})).toBe(false);
  expect(completed(city,{...blank(city),marks:[mark,{...mark,tool:"triangle"}]})).toBe(true);
  expect(completed(garden,{...blank(garden),marks:[mark,mark,mark]})).toBe(false);
  expect(completed(garden,{...blank(garden),marks:[0,1,2].map(color=>({...mark,color}))})).toBe(true);
});
test("clear is reversible, new edits drop redo, and the history has a limit",()=>{
  const p=projects.find(p=>p.id==="boat")!;
  const base=blank(p),painted=fill(base,1,2);
  const initial:History={now:base,past:[],future:[]};
  const cleared=revise(revise(initial,painted),blank(p));
  expect(revise(cleared,"undo").now).toEqual(painted);
  expect(revise(revise(cleared,"undo"),"redo").now).toEqual(base);
  let h=revise(revise(cleared,"undo"),fill(painted,0,1));
  expect(h.future).toHaveLength(0);
  for(let i=0;i<66;i++)h=revise(h,fill(h.now,0,i%2));
  expect(h.past).toHaveLength(40);
  expect(base.fills.every(c=>c===-1)).toBe(true);
});

test("designing a quilt repeats only the chosen patch in the chosen row",()=>{
  for(const p of projects){
    if(!p.unit)continue;
    let piece={...blank(p),free:true,fills:Array(24).fill(-1)};
    piece=repeatPatch(p,piece,8,3);
    expect(piece.fills[8+p.unit.length]).toBe(3);
    expect(piece.fills[0]).toBe(-1);
    expect(piece.fills[16]).toBe(-1);
    expect(completed(p,piece)).toBe(false);
    for(let row=0;row<3;row++)for(let i=0;i<p.unit.length;i++)
      piece=repeatPatch(p,piece,8*row+i,(row+i)%4);
    expect(completed(p,piece)).toBe(true);
    expect(completed(p,fill(piece,0,3))).toBe(false);
  }
});
