import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStudentForRequest } from "@/lib/student";
import { isItem, purchased, shop, wallet } from "@/lib/classroom-pet";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(req:Request) {
  if(!req.headers.get("x-profile-id"))return NextResponse.json({error:"Choose a learner."},{status:400});
  const learner=await getStudentForRequest(req).catch(()=>null);
  if(!learner)return NextResponse.json({error:"Learner unavailable."},{status:403});
  if(!rateLimit(clientKey(req,"classroom-shop"),40,60_000).allowed)
    return NextResponse.json({error:"Please wait a minute and try again."},{status:429});
  const id:unknown=(await req.json().catch(()=>null))?.item;
  if(typeof id!=="string" || !isItem(id))return NextResponse.json({error:"Unknown item."},{status:400});
  const studentId=learner.id;
  // The shop owns purchase keys. They are never accepted by the offline journal POST.
  const result=await db.$transaction(async tx=>{
    const rows=await tx.explorerEntry.findMany({
      where:{studentId,OR:[{key:{startsWith:"book/"}},{key:{startsWith:"purchase/"}}]},
      select:{key:true,value:true,at:true},
    });
    const entries=Object.fromEntries(rows.map(row=>[row.key,{...row,at:row.at.getTime()}]));
    if(purchased(entries,id))return {owned:true};
    const completed=await tx.lessonProgress.count({where:{studentId,status:"completed"}});
    const {balance}=wallet(completed,entries);
    if(balance<shop[id].price)return {error:"Finish a book or lesson and let your progress sync first."};
    await tx.explorerEntry.create({data:{studentId,key:"purchase/"+id,value:String(shop[id].price),at:new Date()}});
    return {owned:true};
  },{isolationLevel:"Serializable"}).catch(()=>null);
  if(!result)return NextResponse.json({error:"Check the shop again before retrying."},{status:503});
  return NextResponse.json(result,{status:"error" in result?409:200});
}
