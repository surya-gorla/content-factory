#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ledgerPath = path.resolve(__dirname, "../queue/ledger.json");

function load() {
  if (!fs.existsSync(ledgerPath)) return { version: 1, jobs: [] };
  return JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
}

function save(data) {
  fs.writeFileSync(ledgerPath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw.trim());
    if (u.hostname.includes("youtu.be")) return "https://www.youtube.com/watch?v=" + u.pathname.replace(/^\//, "");
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return "https://www.youtube.com/watch?v=" + u.searchParams.get("v");
    }
    return raw.trim();
  } catch {
    return raw.trim();
  }
}

function parseFlags(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      const k = args[i].slice(2);
      const v = args[i + 1] && !args[i + 1].startsWith("--") ? args[++i] : "true";
      out[k] = v;
    }
  }
  return out;
}

const [cmd, ...rest] = process.argv.slice(2);
const data = load();

if (cmd === "check") {
  const url = normalizeUrl(rest[0] || "");
  const matches = data.jobs.filter((j) => normalizeUrl(j.url) === url);
  console.log(JSON.stringify({ url, exists: matches.length > 0, matches }, null, 2));
} else if (cmd === "record") {
  const f = parseFlags(rest);
  if (!f.url || !f["job-id"]) {
    console.error("Usage: node scripts/ledger.mjs record --url <url> --job-id <id> [--profile <id>] [--status <status>] [--bundle <path>]");
    process.exit(1);
  }
  const existing = data.jobs.find((j) => j.job_id === f["job-id"]);
  const entry = {
    job_id: f["job-id"],
    url: normalizeUrl(f.url),
    profile: f.profile || "default",
    status: f.status || "ready",
    bundle: f.bundle || null,
    created_at: existing?.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    scheduled: existing?.scheduled || []
  };
  if (existing) Object.assign(existing, entry);
  else data.jobs.push(entry);
  save(data);
  console.log(JSON.stringify({ ok: true, entry }, null, 2));
} else if (cmd === "mark-scheduled") {
  const f = parseFlags(rest);
  const job = data.jobs.find((j) => j.job_id === f["job-id"]);
  if (!job) {
    console.error("Job not found in ledger:", f["job-id"]);
    process.exit(1);
  }
  job.status = "scheduled";
  job.updated_at = new Date().toISOString();
  job.scheduled.push({ at: new Date().toISOString(), details: f.details || "" });
  save(data);
  console.log(JSON.stringify({ ok: true, job }, null, 2));
} else if (cmd === "list") {
  console.log(JSON.stringify(data.jobs, null, 2));
} else {
  console.log("Usage: node scripts/ledger.mjs <check <url> | record ... | mark-scheduled --job-id <id> --details <text> | list>");
}
