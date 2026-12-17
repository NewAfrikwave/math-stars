import { test } from "node:test";
import assert from "node:assert/strict";
import { dayOffset } from "../src/lib/calendar";
import { weekStart, weeklyPlan } from "../src/lib/classroom-plan";
import { firstPet, items, readPet, shop, wallet } from "../src/lib/classroom-pet";
import { bookKey, bookSets, pages } from "../src/lib/decodable-books";
import { mergeJournal, validEntry } from "../src/lib/explorer";
import { domainsForLevel } from "../src/lib/rewards";

const today="2026-12-16";
const when=Date.parse(today+"T13:00:00");
const row=(key:string,value="done",at=when)=>({key,value,at});
const grades=["preschool","kindergarten","grade1","grade2","grade3","grade4"];
const empty={completed:[],started:[]};

test("weekly plans start on Monday, stay within level and offer five different activities at any completion stage",()=>{
  assert.equal(weekStart("2027-01-03"),"2026-12-28");
  assert.equal(weekStart("2027-01-04"),"2027-01-04");
  for(const level of grades){
    const lessons=domainsForLevel(level).flatMap(d=>d.lessons.map(l=>l.id));
    for(let n=0;n<=lessons.length;n++){
      const snapshot={...empty,completed:lessons.slice(0,n)};
      const plan=weeklyPlan(level,snapshot,{}, {},today);
      assert.equal(plan.done,0);
      assert.equal(new Set(plan.tasks.map(t=>t.id)).size,5);
      assert.ok(plan.tasks.filter(t=>t.subject==="Math").every(t=>lessons.includes(t.id)));
      if(n<lessons.length)assert.equal(plan.next?.id,lessons[n]);
    }
  }
});

test("plans resume active work and respond to reading placement",()=>{
  const journal=mergeJournal({},[row("reading/placement","stories")]);
  const plan=weeklyPlan("kindergarten",{...empty,checkpoint:"k-join"}, {},journal,today);
  assert.equal(plan.next?.id,"k-join");
  assert.equal(plan.tasks[1].id,"late-train");
  const reading=mergeJournal(journal,[row(bookKey("duck","word"))]);
  assert.equal(weeklyPlan("kindergarten",empty,{},reading,today).tasks[1].id,"duck");
});

test("only this week's distinct lessons, completed books and discovery stops meet the goal",()=>{
  const snapshot={...empty,completed:["k-count","k-next","ps-count-1-5"]};
  const dates=Object.fromEntries(snapshot.completed.map(id=>[id,today+"T10:00:00"]));
  const evidence=[row("book/fin/evidence"),row("book/fin/evidence"),row("book/duck/word"),row("finish/2026-12-13/field")];
  const partial=weeklyPlan("kindergarten",snapshot,dates,mergeJournal({},evidence),today);
  assert.equal(partial.done,3);
  const journal=mergeJournal({},[...evidence,row("book/duck/evidence"),row("finish/"+today+"/field")]);
  const full=weeklyPlan("kindergarten",snapshot,dates,journal,today);
  assert.equal(full.done,5);
  assert.equal(full.next,undefined);
  assert.equal(weeklyPlan("kindergarten",snapshot,dates,journal,dayOffset(today,7)).done,0);
});

test("pet options require known choices and receipts cannot be written by the journal client",()=>{
  for(const [key,val] of [["kind","rabbit"],["name","Luna"],["coat","cloud"],["hat","none"]])
    assert.ok(validEntry(row("pet/"+key,val)));
  for(const key of ["pet/name","pet/hat","pet/coat","pet/kind","pet/coat/bad","purchase/pilot"])
    assert.ok(!validEntry(row(key,"constructor")));
  assert.ok(!validEntry(row("purchase/pilot","4")));
  for(const id of items){
    const trying=mergeJournal({},[row("pet/hat",id)]);
    assert.equal(readPet(trying).hat,firstPet.hat);
    assert.equal(readPet(mergeJournal(trying,[row("purchase/"+id,String(shop[id].price))])).hat,id);
  }
});

test("acorns accrue once per complete book and lesson and subtract recorded spending once",()=>{
  const all=bookSets.flatMap(set=>set.books.flatMap(book=>pages.map(page=>row(bookKey(book.id,page)))));
  const receipt=row("purchase/pilot","4");
  assert.equal(wallet(0,mergeJournal({},all.slice(0,2))).earned,0);
  const account=wallet(1,mergeJournal({},[...all,...all,receipt,receipt]));
  assert.deepEqual(account,{balance:58,spent:4,books:30,earned:62});
});
