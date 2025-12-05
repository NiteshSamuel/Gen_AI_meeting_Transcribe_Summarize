// src/main.ts
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

import { transcribeAudio } from "./transcribe.js";
import { chunkText, embedAndPersist } from "./ingest.js";
import { summarizeChunks, extractStructured } from "./summarizer.js";

async function runFromTranscriptText(text: string) {
  const chunks = await chunkText(text);
  const summary = await summarizeChunks(chunks);
  const structured = await extractStructured(text);
  return { summary, structured };
}

async function main() {
  const mode = process.argv[2] ?? "sample";
  if (mode === "audio") {
    const out = await transcribeAudio("sample/sample.txt");
    const res = await runFromTranscriptText(out);

    console.log("SUMMARY:", res.summary);
    console.log("STRUCTURED:", JSON.stringify(res.structured, null, 2));
  } else {
    const t = fs.readFileSync("sample/sample.txt", "utf-8");
    console.log("Using sample transcript text...",t.slice(0,100),"...");
    const res = await runFromTranscriptText(t);
    console.log("SUMMARY:", res.summary);
    console.log("STRUCTURED:", JSON.stringify(res.structured, null, 2));
    fs.writeFileSync("./output/summary.txt", res.summary);
    fs.writeFileSync("./output/structured.json", JSON.stringify(res.structured, null, 2));
  }
}

main().catch((err) => {
  // Provide a more detailed error print to aid debugging when running under ts-node/esm
  try {
    console.error("Uncaught error:", err);
    if (err && typeof err === "object") {
      console.error("error.stack:", (err as any).stack);
      console.error("error.message:", (err as any).message);
    }
  } catch (e) {
    console.error("Failed to print error details:", e);
  }
  process.exit(1);
});
