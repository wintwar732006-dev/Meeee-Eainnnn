import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { getViewer } from "@/lib/data";
import { getDb } from "@/db";
import { posts } from "@/db/schema";
import { MockInterview } from "./mock-interview";

export const dynamic="force-dynamic";
export default async function InterviewPage(){
 const viewer=await getViewer();if(!viewer)redirect("/auth/sign-in");
 const opportunities=await getDb().select({id:posts.id,title:posts.title,organization:posts.organization,category:posts.category}).from(posts).orderBy(desc(posts.createdAt)).limit(50);
 return <main className="dashboard"><div className="eyebrow"><i/>Practice in a safe space</div><h1 className="page-title">Mock interview</h1><p className="muted">Text practice · five questions · your answers stay in this session.</p><MockInterview opportunities={opportunities.map(p=>({id:p.id,title:p.title,organization:p.organization}))}/></main>;
}
