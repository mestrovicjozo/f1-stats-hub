// Generates a single HTML file that displays sample documents from each
// collection in a MongoDB Compass-like dark theme. Open the file in a
// browser and screenshot each card for the seminar (Slike 1–4).
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB, disconnectDB } from "../config/db.js";
import User from "../models/User.js";
import Driver from "../models/Driver.js";
import Race from "../models/Race.js";
import Result from "../models/Result.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const escape = (s) =>
  String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function formatValue(v) {
  if (v === null) return `<span class="null">null</span>`;
  if (typeof v === "boolean") return `<span class="bool">${v}</span>`;
  if (typeof v === "number") return `<span class="num">${v}</span>`;
  if (v instanceof Date)
    return `<span class="date">${escape(v.toISOString())}</span>`;
  if (Array.isArray(v)) {
    if (v.length === 0) return `[]`;
    return (
      `<span class="muted">Array (${v.length})</span>\n` +
      v
        .map(
          (x, i) =>
            `  <span class="key">${i}</span>: ${formatValue(x).replace(
              /\n/g,
              "\n  "
            )}`
        )
        .join(",\n")
    );
  }
  if (typeof v === "object") {
    const oid = v._bsontype === "ObjectID" || v._bsontype === "ObjectId";
    if (oid || (v.toString && /^[0-9a-f]{24}$/.test(String(v))))
      return `<span class="oid">ObjectId('${escape(String(v))}')</span>`;
    const entries = Object.entries(v);
    if (entries.length === 0) return `{}`;
    return (
      `{\n` +
      entries
        .map(
          ([k, val]) =>
            `  <span class="key">"${escape(k)}"</span>: ${formatValue(val).replace(
              /\n/g,
              "\n  "
            )}`
        )
        .join(",\n") +
      `\n}`
    );
  }
  return `<span class="str">"${escape(v)}"</span>`;
}

function renderDoc(doc) {
  const obj = doc.toObject ? doc.toObject({ depopulate: true }) : doc;
  // Reorder _id first
  const ordered = {};
  if (obj._id != null) ordered._id = obj._id;
  for (const k of Object.keys(obj)) if (k !== "_id") ordered[k] = obj[k];
  return formatValue(ordered);
}

function card(title, subtitle, docs) {
  const items = docs
    .map(
      (d, idx) =>
        `<div class="doc">
           <div class="doc-head">
             <span class="badge">{ }</span>
             <span class="doc-title">${escape(title.toLowerCase())}.${idx + 1}</span>
           </div>
           <pre>${renderDoc(d)}</pre>
         </div>`
    )
    .join("\n");
  return `
    <section class="card">
      <div class="head">
        <div>
          <div class="title">${escape(title)}</div>
          <div class="sub">${escape(subtitle)}</div>
        </div>
        <div class="meta">${docs.length} dokumenata</div>
      </div>
      ${items}
    </section>`;
}

async function run() {
  await connectDB();

  const users = await User.find().limit(2).lean({ getters: false });
  // Strip password hash partially for nicer display (keep first 24 chars)
  for (const u of users) {
    if (typeof u.password === "string") {
      u.password = u.password.slice(0, 28) + "…";
    }
  }

  const drivers = await Driver.find({
    driverId: { $in: ["hamilton", "verstappen"] },
  }).limit(2);
  const drvDocs = drivers.length
    ? drivers
    : await Driver.find().limit(2);

  const race = await Race.findOne({ season: 2024, round: 1 });
  const races = race ? [race] : await Race.find().limit(1);

  const result = await Result.findOne({
    season: 2024,
    round: 1,
    driverId: "verstappen",
  });
  const results = result ? [result] : await Result.find().limit(1);

  const html = `<!doctype html>
<html lang="hr">
<head>
  <meta charset="utf-8">
  <title>F1 Stats Hub — Pregled kolekcija</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&family=Inter:wght@500;700&display=swap');
    body {
      margin: 0;
      padding: 28px;
      background: #0d1117;
      color: #e6edf3;
      font-family: 'Inter', sans-serif;
    }
    h1 {
      font-size: 22px;
      margin: 0 0 22px;
      color: #f5f5f5;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    h1::before {
      content: '';
      width: 10px;
      height: 22px;
      background: #00ed64;
      border-radius: 3px;
    }
    .card {
      background: #161b22;
      border: 1px solid #30363d;
      border-radius: 8px;
      margin-bottom: 26px;
      overflow: hidden;
    }
    .head {
      padding: 14px 20px;
      background: #1c2128;
      border-bottom: 1px solid #30363d;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .title {
      font-weight: 700;
      font-size: 15px;
    }
    .sub {
      font-size: 12px;
      color: #8b949e;
      margin-top: 2px;
    }
    .meta {
      font-size: 12px;
      color: #8b949e;
    }
    .doc {
      border-top: 1px solid #21262d;
    }
    .doc:first-of-type { border-top: none; }
    .doc-head {
      padding: 8px 20px;
      background: #0d1117;
      display: flex;
      gap: 10px;
      align-items: center;
      border-bottom: 1px solid #21262d;
    }
    .badge {
      font-family: 'JetBrains Mono', monospace;
      background: #00ed64;
      color: #001e2b;
      padding: 1px 7px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
    }
    .doc-title {
      font-size: 12px;
      color: #8b949e;
      font-family: 'JetBrains Mono', monospace;
    }
    pre {
      margin: 0;
      padding: 16px 22px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      line-height: 1.55;
      color: #e6edf3;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .key { color: #79c0ff; }
    .str { color: #a5d6ff; }
    .num { color: #ffa657; }
    .bool { color: #ff7b72; }
    .null { color: #8b949e; font-style: italic; }
    .date { color: #d2a8ff; }
    .oid  { color: #ffa657; }
    .muted { color: #8b949e; font-style: italic; }
    @media print {
      body { background: white; color: black; }
    }
  </style>
</head>
<body>
  <h1>F1 Stats Hub — Pregled kolekcija (MongoDB)</h1>
  ${card("users", "korisnički računi (lozinka je prikazana skraćeno)", users)}
  ${card("drivers", "povijesni popis F1 vozača", drvDocs)}
  ${card("races", "utrke s ugrađenim podatkom o stazi", races)}
  ${card("results", "rezultat jednog vozača u jednoj utrci", results)}
</body>
</html>`;

  const out = path.join(__dirname, "..", "..", "seminar", "compass-preview.html");
  await fs.writeFile(out, html, "utf8");
  console.log(`Saved: ${out}`);
  await disconnectDB();
}

run().catch(async (e) => {
  console.error(e);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
