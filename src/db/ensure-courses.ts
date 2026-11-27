import { getDb } from "@/db";
import { courses } from "@/db/schema";
import { courseCatalog } from "@/lib/career-data";

export async function ensureCourseCatalog(){
 const db=getDb();
 for(const c of courseCatalog){
  await db.insert(courses).values({id:c.id,title:c.title,description:c.description,skillTags:c.skills,resourceUrl:c.url,miniTaskPrompt:c.task}).onConflictDoUpdate({target:courses.id,set:{title:c.title,description:c.description,skillTags:c.skills,resourceUrl:c.url,miniTaskPrompt:c.task}});
 }
 return db.select().from(courses);
}
