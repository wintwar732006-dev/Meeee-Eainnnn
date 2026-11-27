import { redirect } from "next/navigation";
import { desc,eq } from "drizzle-orm";
import { getViewer } from "@/lib/data";
import { getDb } from "@/db";
import { buddyConnections,communityComments,communityPosts,users } from "@/db/schema";
import { CommunityHub } from "./hub";

export const dynamic="force-dynamic";
export default async function CommunityPage(){
 const viewer=await getViewer();if(!viewer)redirect("/auth/sign-in");const db=getDb();
 const [questions,profile,people,myConnections]=await Promise.all([
  db.select({post:communityPosts,author:users.name}).from(communityPosts).leftJoin(users,eq(users.id,communityPosts.userId)).orderBy(desc(communityPosts.createdAt)).limit(50),
  db.select({careerGoal:users.careerGoal,skills:users.skills}).from(users).where(eq(users.id,viewer.id)).limit(1),
  db.select({id:users.id,name:users.name,careerGoal:users.careerGoal,skills:users.skills}).from(users),
  db.select({recipientId:buddyConnections.recipientId}).from(buddyConnections).where(eq(buddyConnections.requesterId,viewer.id))
 ]);
 const comments=await db.select().from(communityComments).orderBy(desc(communityComments.createdAt)).limit(200);
 const own=profile[0],buddies=people.filter(p=>p.id!==viewer.id).map(p=>{const shared=(own?.skills??[]).filter(s=>(p.skills??[]).includes(s));const same=!!own?.careerGoal&&p.careerGoal===own.careerGoal;return{...p,sharedCount:shared.length,sameCareer:same}}).filter(p=>p.sharedCount||p.sameCareer).sort((a,b)=>Number(b.sameCareer)-Number(a.sameCareer)||b.sharedCount-a.sharedCount);
 return <main className="dashboard"><div className="eyebrow"><i/>Learn alongside others</div><h1 className="page-title">Community</h1><p className="muted">Ask a question or find someone working toward a similar goal.</p><CommunityHub questions={questions.map(q=>({id:q.post.id,content:q.post.content,isAnonymous:q.post.isAnonymous,tags:q.post.tags,createdAt:q.post.createdAt.toISOString(),author:q.post.isAnonymous?"Anonymous Learner":q.author??"Learner",comments:comments.filter(c=>c.postId===q.post.id).map(c=>({content:c.content,anonymous:c.isAnonymous,createdAt:c.createdAt.toISOString()}))}))} buddies={buddies.map(({id,name,careerGoal,sharedCount,sameCareer})=>({id,name,career:careerGoal??"Exploring",sharedCount,sameCareer,connected:myConnections.some(c=>c.recipientId===id)}))}/></main>
}
