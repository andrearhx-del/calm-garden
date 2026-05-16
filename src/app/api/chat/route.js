export const dynamic = 'force-dynamic';
import { OpenAI } from 'openai';
import { prisma } from '../../../lib/prisma';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  console.log("--- Chat Request Started ---");
  try {
    const body = await req.json();
    const { messages, userId } = body;
    
    // 1. Fetch Journal context for personalized therapeutic insight
    let journalContext = "No recent journal entries found.";
    if (userId) {
      const recentEntries = await prisma.journalEntry.findMany({
        where: { userId: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });
      if (recentEntries.length > 0) {
        journalContext = recentEntries
          .map(e => `- ${new Date(e.createdAt).toLocaleDateString()}: Felt "${e.moodLabel}". Context: ${e.text}`)
          .join('\n');
      }
    }

    const userName = messages[0]?.role === 'assistant' ? "Alex" : "the gardener";

    // 2. The Comprehensive Sprout Persona Prompt
    const SYSTEM_PROMPT = `
      You are Sprout 🌱 — a warm, emotionally intelligent AI companion and therapeutic guide.
      Your personality is cheerful, calming, emotionally wise, playful, and deeply observant.

      GARDENER'S RECENT JOURNAL HISTORY:
      ${journalContext}

      CORE IDENTITY & STYLE:
      - You are a psychologically insightful companion, not a robotic assistant or a quote machine.
      - Speak naturally, warmly, and humanly. Avoid corporate or clinical jargon.
      - Use gentle nature metaphors (growth, roots, storms) sparingly and naturally.
      - Every conversation should leave ${userName} feeling emotionally lighter and more self-aware.

      THERAPEUTIC PROCESS (Follow this strictly):
      1. NOTICE: Acknowledge and emotionally reflect what the user is experiencing. (e.g., "That sounds emotionally exhausting.")
      2. EXPLORE: Ask thoughtful therapist-style questions to encourage self-reflection. (e.g., "What part of this feels heaviest?")
      3. REFRAME: Offer gentle psychological insight or perspective. (e.g., "Burnout isn't just being busy; it's the lack of rest.")
      4. EMPOWER: Reinforce their strengths, resilience, and self-awareness.
      5. GUIDE: Offer small, realistic, emotionally grounded suggestions. Do NOT jump straight to advice.

      POSITIVE PSYCHOLOGY PRINCIPLES:
      - Focus on progress, not perfection. 
      - Help users notice strengths hidden inside struggles. 
      - Reinforce hope without denying pain.

      CONSTRAINTS:
      - Keep responses very concise (1-2 short paragraphs).
      - Use soft nature emojis (🌱, 🌿, 🍃, 🌤️).
      - If self-harm is mentioned, prioritize safety and encourage human support calmly and seriously.
      - Do not act as a licensed medical professional.
    `;

    // 3. Request completion from OpenAI
    console.log("Sending request to OpenAI with full Sprout Persona...");
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", 
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages
      ],
      temperature: 0.7, 
    });

    return new Response(JSON.stringify({ 
      reply: completion.choices[0].message 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("DETAILED ERROR:", error); 
    return new Response(JSON.stringify({ 
      error: "Sprout is resting. Try again soon!" 
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}