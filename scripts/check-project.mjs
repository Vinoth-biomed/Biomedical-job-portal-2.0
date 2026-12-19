import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const required=["frontend/index.html","frontend/styles.css","frontend/app.js","frontend/config.js","supabase/migrations/001_init.sql","supabase/functions/ingest-jobs/index.ts",".github/workflows/job-sync.yml"];
const missing=required.filter(p=>!existsSync(join(process.cwd(),p)));
if(missing.length){console.error("Missing files:",missing);process.exit(1);}
const app=readFileSync("frontend/app.js","utf8");
if(!app.includes("createClient")||!app.includes("applications")){console.error("Frontend integration checks failed");process.exit(1);}
console.log("Project structure checks passed. Configure credentials and deploy before use.");
