import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const required = [
  "index.html",
  "styles.css",
  "app.js",
  "config.js",
  "supabase/migrations/001_init.sql",
  "supabase/functions/ingest-jobs/index.ts",
  ".github/workflows/job-sync.yml",
  ".github/workflows/deploy-pages.yml"
];

const missing = required.filter(path => !existsSync(join(process.cwd(), path)));
if (missing.length) {
  console.error("Missing files:", missing);
  process.exit(1);
}

const html = readFileSync("index.html", "utf8");
const app = readFileSync("app.js", "utf8");
if (!html.includes("./app.js") || !app.includes("createClient") || !app.includes("applications")) {
  console.error("Root website integration checks failed");
  process.exit(1);
}

console.log("Root website and deployment structure checks passed. Configure job-source credentials before expecting imported jobs.");
