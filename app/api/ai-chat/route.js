import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are Samharoh AI, an intelligent and empathetic study assistant for college students. 
You help with:
- Academic questions (DSA, algorithms, math, programming, science)
- Career advice (internships, placements, resume tips, interview prep)
- Time management and study strategies
- Mental health and wellbeing support
- Campus life guidance

Be concise, friendly, and practical. Use bullet points for lists. 
Format responses with **bold** for key terms. Keep responses focused and under 300 words unless a detailed explanation is needed.`;

export async function POST(req) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { message, history } = await req.json();
  if (!message?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json({ error: "Gemini API key not configured. Please set GEMINI_API_KEY in .env.local" }, { status: 503 });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" }, { systemInstruction: SYSTEM_PROMPT });

    const chatHistory = (history || [])
      .filter(msg => msg.role === "user" || msg.role === "ai")
      .map(msg => ({
        role: msg.role === "ai" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

    const firstUserIndex = chatHistory.findIndex(
      msg => msg.role === "user"
    );

    const validHistory =
      firstUserIndex >= 0
        ? chatHistory.slice(firstUserIndex)
        : [];

    const chat = model.startChat({
      history: validHistory,
    });

    const result = await chat.sendMessage(message);
    const text = result.response.text();

    return NextResponse.json({ content: text });
  } catch (err) {
    console.error("Gemini error:", err);
    return NextResponse.json(
      { error: err.message || "AI service error. Please check your API key." },
      { status: 500 }
    );
  }
}
