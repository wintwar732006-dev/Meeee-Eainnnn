import { redirect } from "next/navigation";
import { getViewer } from "@/lib/data";
import { AIReview } from "./review";
export default async function ProfileReviewPage(){const viewer=await getViewer();if(!viewer)redirect("/auth/sign-in");return <main className="dashboard"><div className="eyebrow"><i/>My Profile</div><h1 className="page-title">AI CV &amp; essay review</h1><p className="muted">Choose a PDF for a private local preview, then paste its text for structured feedback. The file itself is not uploaded or stored.</p><AIReview/></main>}
