import { redirect } from "next/navigation";
import { desc,eq } from "drizzle-orm";
import { getViewer } from "@/lib/data";
import { getDb } from "@/db";
import { mentorMessages } from "@/db/schema";
import { MentorChat } from "./chat";

export const dynamic="force-dynamic";
export default async function MentorPage(){
 const viewer=await getViewer();if(!viewer)redirect("/auth/sign-in");const db=getDb();
 const messages=await db.select({role:mentorMessages.role,content:mentorMessages.content}).from(mentorMessages).where(eq(mentorMessages.userId,viewer.id)).orderBy(desc(mentorMessages.createdAt)).limit(40);
 return <main className="dashboard"><div className="eyebrow"><i/>Personal Space</div><h1 className="page-title">AI career mentor</h1><p className="muted">Get next steps based on your saved career goal and skills. Avoid sharing private contact or account details.</p><MentorChat initial={messages.reverse().map(m=>({role:m.role as "user"|"assistant",content:m.content}))}/></main>;
}
