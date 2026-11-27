import Link from "next/link";
import { getViewer } from "@/lib/data";
import { courseCatalog } from "@/lib/career-data";
import { MiniTaskForm } from "./task-form";

export default async function LearningPage(){
 const viewer=await getViewer();
 return <main className="dashboard"><div className="eyebrow"><i/>Learn by doing</div><h1 className="page-title">Learning Hub</h1><p className="muted">Free, short resources connected to common early-career skills. Share a project link after each mini-task to add it to your portfolio.</p>
 <div className="course-grid">{courseCatalog.map(c=><article id={c.id} className="panel course-card" key={c.id}><div className="eyebrow">{c.skills.join(" · ")}</div><h2>{c.title}</h2><p className="muted">{c.description}</p><p className="task-prompt"><strong>Mini-task</strong><br/>{c.task}</p><a className="text-link" href={c.url} target="_blank" rel="noreferrer">Open free resource ↗</a>{viewer?<MiniTaskForm courseId={c.id} title={c.title}/>:<Link className="button" href="/auth/sign-in">Sign in to submit</Link>}</article>)}</div></main>
}
