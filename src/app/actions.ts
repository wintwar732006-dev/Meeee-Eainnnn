"use server";
import { and,eq,sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getDb } from "@/db";
import { buddyConnections,communityComments,communityPosts,courses,posts,quizResults,savedChecklists,userPostActions,userProjects,userXp,users } from "@/db/schema";
import { careerCatalog,skillsForCareer } from "@/lib/career-data";
import { ensureCourseCatalog } from "@/db/ensure-courses";
async function currentUser(){if(!auth)throw new Error("Authentication is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET in the deployment environment.");const{data}=await auth.getSession();if(!data?.user)redirect("/auth/sign-in");return data.user}
async function ensureProfile(u:{id:string;name:string;email:string}){
 const db=getDb();await db.insert(users).values({id:u.id,name:u.name,email:u.email}).onConflictDoNothing();
 const[p]=await db.select().from(users).where(eq(users.id,u.id)).limit(1);return p;
}
export async function syncProfile(name:string,university:string,major:string,adminCode?:string){
 if(!auth)throw new Error("Authentication is not configured. Set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET in the deployment environment.");const{data}=await auth.getSession();if(!data?.user)throw new Error("Sign in to finish creating your profile.");
 const db=getDb(),isAdmin=!!adminCode&&!!process.env.DEMO_ADMIN_BOOTSTRAP_CODE&&adminCode===process.env.DEMO_ADMIN_BOOTSTRAP_CODE;
 await db.insert(users).values({id:data.user.id,name:name||data.user.name||"Student",email:data.user.email,university,major,role:isAdmin?"admin":"student"}).onConflictDoUpdate({target:users.id,set:{name:name||data.user.name||"Student",university,major}});
 return{ok:true};
}
export async function togglePostAction(postId:string,kind:"saved"|"applied"){
 const u=await currentUser(),profile=await ensureProfile(u),db=getDb();
 const[existing]=await db.select().from(userPostActions).where(and(eq(userPostActions.userId,profile.id),eq(userPostActions.postId,postId),eq(userPostActions.actionType,kind))).limit(1);
 if(existing){await db.delete(userPostActions).where(eq(userPostActions.id,existing.id));if(kind==="saved")await db.delete(savedChecklists).where(and(eq(savedChecklists.userId,profile.id),eq(savedChecklists.postId,postId)))}else{
  await db.insert(userPostActions).values({userId:profile.id,postId,actionType:kind}).onConflictDoNothing();
  if(kind==="saved"){const[p]=await db.select({template:posts.checklistTemplate}).from(posts).where(eq(posts.id,postId)).limit(1);if(p)await db.insert(savedChecklists).values({userId:profile.id,postId,itemsJson:(p.template??["CV","Recommendation Letter","Essay"]).map(label=>({label,done:false}))}).onConflictDoNothing()}
 }
 revalidatePath("/");revalidatePath("/profile");return{active:!existing};
}
export async function checkInToday(){
 const u=await currentUser(),profile=await ensureProfile(u),db=getDb();
 const today=new Date().toISOString().slice(0,10),yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);
 const result=await db.execute(sql`UPDATE users SET
 current_streak=CASE WHEN checkin_history @> jsonb_build_array(${yesterday}::text) THEN current_streak+1 ELSE 1 END,
 last_checkin_at=now(),checkin_history=checkin_history || jsonb_build_array(${today}::text)
 WHERE id=${profile.id} AND NOT (checkin_history @> jsonb_build_array(${today}::text))
 RETURNING current_streak`);
 const row=result.rows[0] as {current_streak:number}|undefined;
 revalidatePath("/profile");
 if(!row){const[current]=await db.select({streak:users.currentStreak}).from(users).where(eq(users.id,profile.id)).limit(1);return{ok:true,already:true,streak:current?.streak??profile.currentStreak}}
 return{ok:true,already:false,streak:row.current_streak};
}
export async function updateProfile(formData:FormData){
 const u=await currentUser(),profile=await ensureProfile(u);
 const university=z.string().trim().max(160).parse(formData.get("university")??"");
 const major=z.string().trim().max(160).parse(formData.get("major")??"");
 await getDb().update(users).set({university,major}).where(eq(users.id,profile.id));revalidatePath("/profile");
}
const postInput=z.object({title:z.string().trim().min(5).max(120),category:z.enum(["announcement","hackathon","webinar","event","meetup","internship","volunteer"]),summary:z.string().trim().min(15).max(800),organization:z.string().trim().min(2).max(120),locationOrLink:z.string().trim().max(200),requiredSkills:z.array(z.string().trim().min(1).max(60)).max(12),eventDate:z.string().optional(),deadline:z.string().optional(),isPinned:z.boolean()});
export async function publishPost(formData:FormData){
 const u=await currentUser(),p=await ensureProfile(u);if(p.role!=="admin")throw new Error("Admin access required.");
 const v=postInput.parse({title:formData.get("title"),category:formData.get("category"),summary:formData.get("summary"),organization:formData.get("organization"),locationOrLink:formData.get("locationOrLink"),requiredSkills:String(formData.get("requiredSkills")||"").split(",").map(s=>s.trim()).filter(Boolean),eventDate:formData.get("eventDate")||undefined,deadline:formData.get("deadline")||undefined,isPinned:formData.get("isPinned")==="on"});
 if(v.isPinned&&v.category!=="announcement")throw new Error("Only announcements can be pinned.");
 await getDb().insert(posts).values({...v,eventDate:v.eventDate||null,deadline:v.deadline||null,createdBy:p.id});revalidatePath("/");revalidatePath("/admin");revalidatePath("/admin/posts");
}
export async function updatePost(formData:FormData){
 const u=await currentUser(),p=await ensureProfile(u);if(p.role!=="admin")throw new Error("Admin access required.");
 const id=z.string().min(1).max(128).parse(formData.get("postId"));
 const v=postInput.parse({title:formData.get("title"),category:formData.get("category"),summary:formData.get("summary"),organization:formData.get("organization"),locationOrLink:formData.get("locationOrLink"),requiredSkills:String(formData.get("requiredSkills")||"").split(",").map(s=>s.trim()).filter(Boolean),eventDate:formData.get("eventDate")||undefined,deadline:formData.get("deadline")||undefined,isPinned:formData.get("isPinned")==="on"});
 if(v.isPinned&&v.category!=="announcement")throw new Error("Only announcements can be pinned.");
 await getDb().update(posts).set({...v,eventDate:v.eventDate||null,deadline:v.deadline||null}).where(eq(posts.id,id));
 revalidatePath("/");revalidatePath("/admin");revalidatePath("/admin/posts");
}
export async function deletePost(id:string){
 const u=await currentUser(),p=await ensureProfile(u);if(p.role!=="admin")throw new Error("Admin access required.");
 await getDb().delete(posts).where(eq(posts.id,id));revalidatePath("/");revalidatePath("/admin");revalidatePath("/admin/posts");
}
export async function updateUserRole(userId:string,role:"student"|"admin"){
 const u=await currentUser(),p=await ensureProfile(u);if(p.role!=="admin")throw new Error("Admin access required.");
 const id=z.string().min(1).max(128).parse(userId),nextRole=z.enum(["student","admin"]).parse(role);
 if(id===u.id)throw new Error("You cannot change your own role.");
 await getDb().update(users).set({role:nextRole}).where(eq(users.id,id));revalidatePath("/admin");revalidatePath("/admin/users");
}
export async function removeAction(id:string){
 const u=await currentUser(),p=await ensureProfile(u);
 await getDb().delete(userPostActions).where(and(eq(userPostActions.id,id),eq(userPostActions.userId,p.id)));revalidatePath("/profile");
}

export async function saveCareerQuiz(input:{interests:string[];skills:string[];selectedCareer:string}){
 const u=await currentUser(),p=await ensureProfile(u);
 const interests=z.array(z.string().max(40)).max(8).parse(input.interests),skills=z.array(z.string().max(60)).max(30).parse(input.skills);
 const selectedCareer=z.enum(careerCatalog.map(c=>c.slug) as [string,...string[]]).parse(input.selectedCareer);
 const recommendations=careerCatalog.filter(c=>interests.some(i=>c.interests.includes(i))).slice(0,3).map(c=>c.slug);
 const gaps=skillsForCareer(selectedCareer).filter(s=>!skills.some(x=>x.toLowerCase()===s.toLowerCase()));
 const db=getDb();await db.update(users).set({careerGoal:selectedCareer,skills}).where(eq(users.id,p.id));
 await db.insert(quizResults).values({userId:p.id,recommendedCareers:recommendations,selectedCareer,skillGaps:gaps});
 revalidatePath("/profile");revalidatePath("/career-quiz");revalidatePath("/");
 return{recommendations,gaps,required:skillsForCareer(selectedCareer)};
}

export async function saveChecklistItem(postId:string,label:string,done:boolean){
 const u=await currentUser(),p=await ensureProfile(u),id=z.string().uuid().parse(postId),item=z.string().trim().min(1).max(100).parse(label);
 const db=getDb(),[post]=await db.select({template:posts.checklistTemplate}).from(posts).where(eq(posts.id,id)).limit(1);
 if(!post)throw new Error("Opportunity not found.");
 const[existing]=await db.select().from(savedChecklists).where(and(eq(savedChecklists.userId,p.id),eq(savedChecklists.postId,id))).limit(1);
 const source=existing?.itemsJson??(post.template??["CV","Recommendation Letter","Essay"]).map(label=>({label,done:false}));
 const items=source.map(entry=>entry.label===item?{...entry,done}:entry);
 await db.insert(savedChecklists).values({userId:p.id,postId:id,itemsJson:items}).onConflictDoUpdate({target:[savedChecklists.userId,savedChecklists.postId],set:{itemsJson:items}});
 revalidatePath("/profile");return{items};
}

export async function setTelegramReminder(postId:string,enabled:boolean,chatId:string){
 const u=await currentUser(),p=await ensureProfile(u),id=z.string().uuid().parse(postId);
 const chat=z.string().trim().max(80).parse(chatId);if(enabled&&!chat)throw new Error("Add your Telegram chat ID before enabling reminders.");
 const db=getDb(),[post]=await db.select({template:posts.checklistTemplate}).from(posts).where(eq(posts.id,id)).limit(1);
 if(!post)throw new Error("Opportunity not found.");
 const[existing]=await db.select().from(savedChecklists).where(and(eq(savedChecklists.userId,p.id),eq(savedChecklists.postId,id))).limit(1);
 await db.insert(savedChecklists).values({userId:p.id,postId:id,itemsJson:existing?.itemsJson??(post.template??[]).map(label=>({label,done:false})),telegramRemind:enabled,telegramChatId:chat||null}).onConflictDoUpdate({target:[savedChecklists.userId,savedChecklists.postId],set:{telegramRemind:enabled,telegramChatId:chat||null}});
 revalidatePath("/profile");return{enabled};
}

export async function submitMiniTask(courseId:string,title:string,submissionUrl:string){
 const u=await currentUser(),p=await ensureProfile(u),cId=z.string().uuid().parse(courseId),projectTitle=z.string().trim().min(3).max(120).parse(title),url=z.string().url().max(1000).refine(value=>/^https?:\/\//i.test(value),"Project links must use http or https.").parse(submissionUrl);
 await ensureCourseCatalog();const db=getDb(),[course]=await db.select({id:courses.id}).from(courses).where(eq(courses.id,cId)).limit(1);if(!course)throw new Error("Course not found.");
 await db.insert(userProjects).values({userId:p.id,courseId:cId,title:projectTitle,submissionUrl:url});
 const[oldXp]=await db.select().from(userXp).where(eq(userXp.userId,p.id)).limit(1),total=(oldXp?.totalXp??0)+100,level=total>=1000?"Career-Ready":total>=300?"Explorer":"Beginner",perks=[...(total>=300?["sage-frame","extra-interview"]:[]),...(total>=1000?["gold-frame"]:[])];
 await db.insert(userXp).values({userId:p.id,totalXp:total,level,unlockedPerks:perks,activeTheme:oldXp?.activeTheme??"default"}).onConflictDoUpdate({target:userXp.userId,set:{totalXp:total,level,unlockedPerks:perks}});
 revalidatePath("/learning");revalidatePath("/profile");return{totalXp:total,level};
}

export async function publishQuestion(content:string,tags:string[],anonymous:boolean){
 const u=await currentUser(),p=await ensureProfile(u),body=z.string().trim().min(10).max(2000).parse(content),labels=z.array(z.string().trim().min(1).max(32)).max(5).parse(tags);
 await getDb().insert(communityPosts).values({userId:p.id,content:body,tags:labels,isAnonymous:anonymous});revalidatePath("/community");
}

export async function commentOnQuestion(postId:string,content:string,anonymous:boolean){
 const u=await currentUser(),p=await ensureProfile(u),id=z.string().uuid().parse(postId),body=z.string().trim().min(2).max(1000).parse(content);
 await getDb().insert(communityComments).values({postId:id,userId:p.id,content:body,isAnonymous:anonymous});revalidatePath("/community");
}

export async function connectStudyBuddy(recipientId:string){
 const u=await currentUser(),p=await ensureProfile(u),id=z.string().min(1).max(128).parse(recipientId);if(id===p.id)throw new Error("You cannot connect with yourself.");
 await getDb().insert(buddyConnections).values({requesterId:p.id,recipientId:id}).onConflictDoNothing();revalidatePath("/community");return{ok:true};
}

export async function setProfileTheme(theme:string){
 const u=await currentUser(),p=await ensureProfile(u),selected=z.enum(["default","sage-frame","gold-frame"]).parse(theme),[record]=await getDb().select().from(userXp).where(eq(userXp.userId,p.id)).limit(1);
 if(selected!=="default"&&!(record?.unlockedPerks??[]).includes(selected))throw new Error("Complete more mini-tasks to unlock this theme.");
 await getDb().insert(userXp).values({userId:p.id,activeTheme:selected}).onConflictDoUpdate({target:userXp.userId,set:{activeTheme:selected}});revalidatePath("/profile");return{theme:selected};
}

