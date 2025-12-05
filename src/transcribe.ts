// src/transcribe.ts
import fs from "fs";
import dotenv from "dotenv";
import OpenAI from "openai";
dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribeAudio(filePath: string): Promise<string> {
  const file = fs.createReadStream(filePath);
  // The exact method name may differ by SDK version; check OpenAI docs.
  const resp = await client.audio.transcriptions.create({
    file,
    model: "gpt-4o-transcribe" /* or "whisper-1" depending on your access */,
  });
  // resp.text or resp?.text depending on SDK
  // adjust to the shape returned by your SDK version
  return (resp as any).text ?? JSON.stringify(resp);
}
