import { redirect } from "next/navigation";
import { getViewer } from "@/lib/data";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { CareerQuiz } from "./quiz";
import { careerCatalog } from "@/lib/career-data";

export const dynamic="force-dynamic";
export default async function CareerQuizPage(){
 const viewer=await getViewer();if(!viewer)redirect("/auth/sign-in");
 const [profile]=await getDb().select({skills:users.skills,careerGoal:users.careerGoal}).from(users).where(eq(users.id,viewer.id)).limit(1);
 return <main className="dashboard"><div className="eyebrow"><i/>Explore what fits you</div><h1 className="page-title">Career quiz</h1><p className="muted">Choose what interests you and the skills you already have. You can change your direction any time.</p><CareerQuiz careers={careerCatalog.map(c=>({slug:c.slug,name:c.name,skills:c.skills}))} savedSkills={profile?.skills??[]} savedCareer={profile?.careerGoal??""}/></main>;
}
