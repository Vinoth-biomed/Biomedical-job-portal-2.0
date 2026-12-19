import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type, x-ingest-secret"};
serve(async(req)=>{
 if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
 if(req.method!=="POST") return new Response("POST only",{status:405,headers:cors});
 const secret=Deno.env.get("INGEST_SECRET");
 if(!secret || req.headers.get("x-ingest-secret")!==secret) return new Response("Unauthorized",{status:401,headers:cors});
 const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
 const db=createClient(url,key); const terms=["biomedical engineer","biomedical technician","clinical engineer","medical device engineer"];
 const results:any[]=[]; const errors:string[]=[];
 const adzId=Deno.env.get("ADZUNA_APP_ID"), adzKey=Deno.env.get("ADZUNA_APP_KEY");
 if(adzId&&adzKey){
  for(const country of ["gb","us","in","au","ca","za"]){
   for(const term of terms.slice(0,2)){
    try{const u=new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);u.searchParams.set("app_id",adzId);u.searchParams.set("app_key",adzKey);u.searchParams.set("what",term);u.searchParams.set("results_per_page","50");
     const r=await fetch(u);if(!r.ok)throw new Error(`Adzuna ${country}: ${r.status}`);const data=await r.json();
     for(const x of data.results||[])results.push({source:"adzuna",external_id:String(x.id),title:x.title,company:x.company?.display_name,country,location:x.location?.display_name,description:x.description, salary:x.salary_min&&x.salary_max?`${x.salary_min}-${x.salary_max}`:null,posted_at:x.created,source_url:x.redirect_url,apply_url:x.redirect_url});
    }catch(e){errors.push(String(e));}
   }
  }
 } else errors.push("Adzuna credentials not configured");
 const jooble=Deno.env.get("JOOBLE_API_KEY");
 if(jooble){try{const r=await fetch(`https://jooble.org/api/${jooble}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({keywords:"biomedical engineer",location:""})});if(!r.ok)throw new Error(`Jooble ${r.status}`);const d=await r.json();for(const x of d.jobs||[])results.push({source:"jooble",external_id:String(x.id||x.link),title:x.title,company:x.company,country:x.location,location:x.location,description:x.snippet,posted_at:x.updated,source_url:x.link,apply_url:x.link});}catch(e){errors.push(String(e));}}
 let inserted=0;
 for(const j of results){if(!j.external_id||!j.title||!j.source_url)continue;const {error}=await db.from("jobs").upsert(j,{onConflict:"source,external_id",ignoreDuplicates:true});if(!error)inserted++;else errors.push(error.message);}
 return new Response(JSON.stringify({fetched:results.length,upserted:inserted,errors:errors.slice(0,20),note:"Only configured API sources were queried; coverage is not exhaustive."}),{headers:{...cors,"Content-Type":"application/json"}});
});
