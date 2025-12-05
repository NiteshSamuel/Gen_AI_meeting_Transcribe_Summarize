// src/summarizer.ts
import dotenv from "dotenv";
dotenv.config();

import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage, HumanMessage } from "langchain";
//import { loadSummarizationChain } from "langchain"; // pseudoname; verify in your LangChain version
import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";

const llm = new ChatOpenAI({ temperature: 1, modelName: "gpt-5" });

export async function summarizeChunks(chunks: string[]) {
  // Map-reduce style: summarize each chunk, then combine.
  // Implementation: many LangChain.js versions provide helper chains; here's a manual fallback:
  const partials: string[] = [];
  for (const c of chunks) {
    const resp = await llm.invoke([
      new SystemMessage("You are a concise meeting summarizer."),
      new HumanMessage(`Summarize this chunk in 2-4 sentences:\n\n${c}`),
    ]);
    partials.push((resp as any).content ?? JSON.stringify(resp));
  }
  // Combine partials
  const combineResp = await llm.invoke([
    new SystemMessage("You are an assistant that combines short summaries into a final summary."),
    new HumanMessage(`Combine these chunk summaries into a coherent 4-6 sentence meeting summary:\n\n${partials.join("\n\n")}`),
  ]);
  return (combineResp as any).content ?? String(combineResp);
}

/* Structured extraction: request strict JSON with a known schema */
const extractionPrompt = new PromptTemplate({
  // Use doubled braces for literal JSON braces and a single-brace placeholder for the variable
  template: `You are a meeting extraction assistant.
Given the transcript below, return ONLY valid JSON matching the schema exactly (no extra text):
{{
  "title": "string",
  "summary": "string",
  "attendees": ["string"],
  "decisions": [{{ "decision": "string", "by": "string (optional)", "timestamp": "string (optional)" }}],
  "action_items": [{{ "task": "string", "owner": "string (optional)", "due": "string (optional)", "timestamp": "string (optional)" }}],
  "important_timestamps": [{{ "time": "string", "note": "string" }}]
}}
Transcript:
{transcript}
`,
  inputVariables: ["transcript"],
});

export async function extractStructured(transcript: string) {
 // console.log("Extracting structured data from transcript...:",transcript);
  const prompt = await extractionPrompt.format({ transcript }) ;
  const resp = await llm.invoke([
    new SystemMessage("You extract structured meeting info from transcripts."),
    new HumanMessage(prompt),
  ]);
  const text = (resp as any).content ?? String(resp);
console.log("LLM extraction response:", text);
  // Try to parse JSON safely
  try {
    const data = JSON.parse(text);
    // Validate shape with zod
    const Schema = z.object({
      title: z.string(),
      summary: z.string(),
      attendees: z.array(z.string()).optional(),
      decisions: z.array(z.object({ decision: z.string(), by: z.string().optional(), timestamp: z.string().optional() })).optional(),
      action_items: z.array(z.object({ task: z.string(), owner: z.string().optional(), due: z.string().optional(), timestamp: z.string().optional() })).optional(),
      important_timestamps: z.array(z.object({ time: z.string(), note: z.string() })).optional(),
    });
  
    const parsed = Schema.parse(data);
    console.log("Extracted structured data:", parsed);
    return parsed;
  } catch (err) {
    return { error: "parse_failed", raw: text, details: String(err) };
  }
}
