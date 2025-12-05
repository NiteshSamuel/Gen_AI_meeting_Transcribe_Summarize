// src/ingest.ts
import dotenv from "dotenv";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings } from "@langchain/openai";
//import { Chroma } from "@langchain/community"; // Chroma vectorstore integration
import fs from "fs";

dotenv.config();

export function chunkText(text: string, chunkSize = 1500, overlap = 200) {
  const splitter = new RecursiveCharacterTextSplitter({ chunkSize, chunkOverlap: overlap });
  return splitter.splitText(text); // returns Promise<string[]> or string[] depending on version
}

export async function embedAndPersist(chunks: string[], persistDir = "./.chroma") {
  const embeddings = new OpenAIEmbeddings({ model: "text-embedding-3-large", openAIApiKey: process.env.OPENAI_API_KEY });
  // Create Chroma instance: signature may vary; check the Chroma integration docs for exact params.

  return embeddings;
}
