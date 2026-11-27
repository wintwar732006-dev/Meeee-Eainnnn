import { and,eq,isNotNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { posts,savedChecklists } from "@/db/schema";

export const dynamic="force-dynamic";
export async function GET(request:Request){
 const secret=process.env.TELEGRAM_REMINDER_SECRET,token=process.env.TELEGRAM_BOT_TOKEN;
 if(!secret||request.headers.get("authorization")!==`Bearer ${secret}`)return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!token)return NextResponse.json({error:"Telegram bot is not configured."},{status:503});
 const db=getDb(),rows=await db.select({checklist:savedChecklists,title:posts.title,deadline:posts.deadline}).from(savedChecklists).innerJoin(posts,eq(posts.id,savedChecklists.postId)).where(and(eq(savedChecklists.telegramRemind,true),isNotNull(savedChecklists.telegramChatId),isNotNull(posts.deadline)));
 const today=new Date();today.setUTCHours(0,0,0,0);let sent=0;
 for(const row of rows){
  if(!row.deadline||!row.checklist.telegramChatId)continue;
  const end=new Date(`${row.deadline}T00:00:00Z`),days=Math.round((end.getTime()-today.getTime())/86400000);
  if((days!==7&&days!==3)||(row.checklist.telegramSentDays??[]).includes(days))continue;
  const response=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:row.checklist.telegramChatId,text:`Mee-Eain reminder: “${row.title}” is due in ${days} days (${row.deadline}). Check your saved-opportunity checklist in Personal Space.`})});
  if(response.ok){await db.update(savedChecklists).set({telegramSentDays:[...(row.checklist.telegramSentDays??[]),days]}).where(eq(savedChecklists.id,row.checklist.id));sent++}
 }
 return NextResponse.json({sent});
}
