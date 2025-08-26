import { NextResponse } from "next/server";
import OpenAI from "openai";
import { searchSimilarChunks } from "@/lib/document-processor";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage?.content) {
      return new Response("Message content is required", { status: 400 });
    }
    const SYSTEM_PROMPT = `
    You are an helpful assistant.
    `

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      stream: false, 
      temperature: 0.7,
      max_tokens: 1500,
    });

    // Get full assistant message content
    const assistantMessage = response.choices[0].message;

    return new Response(JSON.stringify({ assistantMessage }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Chat error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
