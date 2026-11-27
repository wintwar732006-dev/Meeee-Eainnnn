"use client";
import { useState,useTransition } from "react";
import { submitMiniTask } from "@/app/actions";

export function MiniTaskForm({courseId,title}:{courseId:string;title:string}){
 const[open,setOpen]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(""),[pending,start]=useTransition();
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setError("");setMessage("");const form=e.currentTarget,f=new FormData(form),url=String(f.get("url")||"");start(async()=>{try{const r=await submitMiniTask(courseId,title,url);setMessage(`Added to My Projects · +100 XP (${r.level})`);form.reset()}catch(e){setError(e instanceof Error?e.message:"Could not save this project.")}})}
 return <div className="task-submit"><button className="small-btn" type="button" onClick={()=>setOpen(v=>!v)}>{open?"Close":"Complete mini-task"}</button>{open&&<form className="form" onSubmit={submit}><label>Project URL<input name="url" type="url" placeholder="https://…" required/></label><button className="button" disabled={pending}>{pending?"Saving…":"Add to My Projects"}</button></form>}{message&&<p className="success" role="status">{message}</p>}{error&&<p className="error" role="alert">{error}</p>}</div>
}
