import type { Metadata } from "next";
import ResumeGoogle from "./resume";
export const metadata:Metadata={robots:{index:false,follow:false},referrer:"no-referrer"};
export default async function GoogleReturn({searchParams}:{searchParams:Promise<{next?:string;error?:string}>}) {
  const {next,error}=await searchParams;
  return <ResumeGoogle destination={next==="leads" ? "leads" : "upload"} failed={error==="signin"}/>;
}
