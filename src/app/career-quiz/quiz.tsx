"use client";
import { useState,useTransition } from "react";
import Link from "next/link";
import { saveCareerQuiz } from "@/app/actions";
import { courseCatalog } from "@/lib/career-data";

const interests=["technology","design","research","people","writing","leadership","problem-solving"];
type Career={slug:string;name:string;skills:string[]};
export function CareerQuiz({careers,savedSkills,savedCareer}:{careers:Career[];savedSkills:string[];savedCareer:string}){
 const[likes,setLikes]=useState<string[]>([]),[skills,setSkills]=useState(savedSkills),[selected,setSelected]=useState(savedCareer||careers[0]?.slug||""),[careerSearch,setCareerSearch]=useState(""),[result,setResult]=useState<{recommendations:string[];gaps:string[];required:string[]}|null>(null),[error,setError]=useState(""),[pending,start]=useTransition();
 const skillOptions=Array.from(new Set(careers.flatMap(c=>c.skills)));
 const toggle=(list:string[],v:string,set:(n:string[])=>void)=>set(list.includes(v)?list.filter(x=>x!==v):[...list,v]);
 async function submit(e:React.FormEvent){e.preventDefault();setError("");start(async()=>{try{setResult(await saveCareerQuiz({interests:likes,skills,selectedCareer:selected}))}catch(e){setError(e instanceof Error?e.message:"Could not save your results.")}})}
 const selectedName=careers.find(c=>c.slug===selected)?.name??"Career";
 return <div className="feature-grid"><form className="panel form" onSubmit={submit}>
 <h2 className="panel-title">1. What sounds interesting?</h2><p className="muted">Pick any that feel like you.</p><div className="choice-grid">{interests.map(i=><label className={`choice ${likes.includes(i)?"checked":""}`} key={i}><input type="checkbox" checked={likes.includes(i)} onChange={()=>toggle(likes,i,setLikes)}/>{i.replaceAll("-"," ")}</label>)}</div>
 <h2 className="panel-title">2. Skills you already have</h2><p className="muted">It’s fine to start with an empty list.</p><div className="choice-grid">{skillOptions.map(s=><label className={`choice ${skills.includes(s)?"checked":""}`} key={s}><input type="checkbox" checked={skills.includes(s)} onChange={()=>toggle(skills,s,setSkills)}/>{s}</label>)}</div>
 <label>Choose a career to work toward<input list="career-options" value={careerSearch||careers.find(c=>c.slug===selected)?.name||""} onChange={e=>{setCareerSearch(e.target.value);const match=careers.find(c=>c.name.toLowerCase()===e.target.value.toLowerCase());setSelected(match?.slug??"")}} placeholder="Search careers…"/><datalist id="career-options">{careers.map(c=><option key={c.slug} value={c.name}/>)}</datalist></label>
 {error&&<div className="error" role="alert">{error}</div>}<button className="button" disabled={pending||!selected}>{pending?"Building your roadmap…":"Save my results"}</button></form>
 <section className="panel"><div className="eyebrow">Your results</div>{!result?<><h2 className="panel-title">A direction you can shape</h2><p className="muted">Complete the short check-in to see career ideas, skill gaps, and a study roadmap you can return to from Personal Space.</p></>:<>
 <h2 className="panel-title">Your roadmap for {selectedName}</h2><p className="muted">You have {result.required.length-result.gaps.length} of {result.required.length} suggested skills. {result.required.length?Math.round((result.required.length-result.gaps.length)/result.required.length*100):100}% skill coverage.</p>
 <div className="progress"><span style={{width:`${result.required.length?((result.required.length-result.gaps.length)/result.required.length)*100:100}%`}}/></div>
 <div className="career-results"><strong>Recommended careers · select one to explore</strong><div className="chips">{(result.recommendations.length?result.recommendations:[selected]).map(slug=><button className={`chip chip-button ${selected===slug?"selected":""}`} type="button" key={slug} onClick={()=>{setSelected(slug);setCareerSearch(careers.find(c=>c.slug===slug)?.name??"")}}>{careers.find(c=>c.slug===slug)?.name??slug}</button>)}</div></div>
 <strong>Study roadmap</strong>{result.gaps.length?<ol className="roadmap">{result.gaps.map((gap,i)=>{const course=courseCatalog.find(c=>c.skills.includes(gap));return <li key={gap}><span className="roadmap-step">{String(i+1).padStart(2,"0")}</span><div><strong>{gap}</strong><p>{course?.title??`Practice ${gap}`}</p>{course&&<Link className="text-link" href={`/learning#${course.id}`}>Open free resource ↗</Link>}</div></li>})}</ol>:<p className="success">You already have the listed core skills. Keep building projects to show your work.</p>}
 <Link className="text-link" href="/profile">See Personal Space ↗</Link></>}</section></div>
}
