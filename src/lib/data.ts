import "server-only";
import { desc,eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getDb } from "@/db";
import { courses,posts,savedChecklists,userPostActions,userProjects,userXp,users } from "@/db/schema";
export const demoPosts=[
{id:"00000000-0000-4000-8000-000000000001",title:"Build what matters: Mee-Eain Community Demo Day",category:"announcement" as const,summary:"A showcase of student-built projects, with mentors from across the region. Bring a prototype, a question, or just your curiosity.",organization:"Mee-Eain",locationOrLink:"Yangon Innovation Hub",eventDate:"2026-12-12",deadline:null,isPinned:true,requiredSkills:[] as string[],createdBy:"demo",createdAt:new Date()},
{id:"00000000-0000-4000-8000-000000000002",title:"Portfolio reviews that open doors",category:"webinar" as const,summary:"A practical, live walkthrough of what early-career teams look for in a student portfolio.",organization:"Design For Change",locationOrLink:"Online · Zoom",eventDate:"2026-12-08",deadline:null,isPinned:false,requiredSkills:[] as string[],createdBy:"demo",createdAt:new Date()},
{id:"00000000-0000-4000-8000-000000000003",title:"Mee-Eain study circle: learning in public",category:"meetup" as const,summary:"An informal evening for students to share a current challenge and trade ideas with peers.",organization:"Mee-Eain Student Network",locationOrLink:"The Pansodan, Yangon",eventDate:"2026-12-17",deadline:null,isPinned:false,requiredSkills:[] as string[],createdBy:"demo",createdAt:new Date()},
{id:"00000000-0000-4000-8000-000000000004",title:"Product research intern — 2027 intake",category:"internship" as const,summary:"Help a small product team make education tools more useful through interviews, synthesis, and rapid experiments.",organization:"Thitsa Labs",locationOrLink:"Hybrid · Yangon",eventDate:null,deadline:"2027-01-15",isPinned:false,requiredSkills:["User research","Clear writing"],createdBy:"demo",createdAt:new Date()},
{id:"00000000-0000-4000-8000-000000000005",title:"Volunteer tutors for the next cohort",category:"volunteer" as const,summary:"Support high-school learners with a weekly hour of practical maths, writing, or digital skills mentoring.",organization:"Open Door Learning",locationOrLink:"Online or in person",eventDate:null,deadline:"2026-12-22",isPinned:false,requiredSkills:["Communication","Facilitation"],createdBy:"demo",createdAt:new Date()}
];
export async function getViewer(){if(!auth)return null;const{data}=await auth.getSession();return data?.user??null}
const fallbackHomeData={posts:demoPosts,stats:{users:1248,active:86,upcoming:12},actions:[] as {postId:string;actionType:"saved"|"applied"}[]};
export async function getPublicListings(){
 if(!process.env.DATABASE_URL)return demoPosts;
 try{
  const allPosts=await getDb().select().from(posts).orderBy(desc(posts.isPinned),desc(posts.createdAt));
  const today=new Date().toISOString().slice(0,10);
  return allPosts.filter(post=>{const end=post.deadline??post.eventDate;return !end||end>=today});
 }catch{return demoPosts}
}
export async function getHomeData(viewerId?:string){
 if(!process.env.DATABASE_URL)return {...fallbackHomeData,viewerSkills:[] as string[]};
 const livePosts=await getPublicListings(),db=getDb(),today=new Date().toISOString().slice(0,10);
 const [people,actions,viewer]=await Promise.all([
  db.select({id:users.id}).from(users).catch(()=>null),
  viewerId?db.select({postId:userPostActions.postId,actionType:userPostActions.actionType}).from(userPostActions).where(eq(userPostActions.userId,viewerId)).catch(()=>[]):Promise.resolve([]),
  viewerId?db.select({skills:users.skills}).from(users).where(eq(users.id,viewerId)).limit(1).catch(()=>[]):Promise.resolve([])
 ]);
 return{posts:livePosts,stats:{users:people?.length??fallbackHomeData.stats.users,active:livePosts.length,upcoming:livePosts.filter(post=>post.eventDate&&post.eventDate>=today).length},actions,viewerSkills:viewer[0]?.skills??[]};
}
export async function getProfileData(id:string){
 const db=getDb(),[viewer]=await db.select().from(users).where(eq(users.id,id)).limit(1);if(!viewer)return null;
 const [actions,checklists,xp,projects]=await Promise.all([
  db.select({action:userPostActions,post:posts}).from(userPostActions).innerJoin(posts,eq(posts.id,userPostActions.postId)).where(eq(userPostActions.userId,id)).orderBy(desc(userPostActions.createdAt)),
  db.select({checklist:savedChecklists,post:posts}).from(savedChecklists).innerJoin(posts,eq(posts.id,savedChecklists.postId)).where(eq(savedChecklists.userId,id)).orderBy(desc(savedChecklists.createdAt)),
  db.select().from(userXp).where(eq(userXp.userId,id)).limit(1),
  db.select({project:userProjects,course:courses}).from(userProjects).leftJoin(courses,eq(courses.id,userProjects.courseId)).where(eq(userProjects.userId,id)).orderBy(desc(userProjects.createdAt))
 ]);
 const initialized=new Set(checklists.map(row=>row.post.id)),legacySaved=actions.filter(row=>row.action.actionType==="saved"&&!initialized.has(row.post.id)).map(row=>({checklist:{itemsJson:(row.post.checklistTemplate??["CV","Recommendation Letter","Essay"]).map(label=>({label,done:false})),telegramRemind:false,telegramChatId:null},post:row.post}));
 return{viewer,actions,checklists:[...checklists,...legacySaved],xp:xp[0]??{totalXp:0,level:"Beginner",unlockedPerks:[],activeTheme:"default"},projects};
}
export async function getAdminData(){
 const db=getDb();const[people,listings,actions]=await Promise.all([db.select().from(users).orderBy(desc(users.createdAt)),db.select().from(posts).orderBy(desc(posts.createdAt)),db.select().from(userPostActions)]);
 return{people,listings,applicationCount:actions.filter(a=>a.actionType==="applied").length};
}
