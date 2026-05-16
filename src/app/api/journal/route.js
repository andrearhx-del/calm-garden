import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma'; // Imports your database connection

// This handles saving a new entry
export async function POST(req) {
  try {
    const body = await req.json();
    const { title, text, moodEmoji, moodLabel, tags, userId } = body;

    // Tell Prisma to create a new row in the JournalEntry table
    const newEntry = await prisma.journalEntry.create({
      data: {
        title,
        text,
        moodEmoji,
        moodLabel,
        tags,
        userId // This links the journal to the logged-in user!
      }
    });

    return NextResponse.json(newEntry, { status: 201 });
  } catch (error) {
    console.error("Failed to save journal:", error);
    return NextResponse.json({ error: "Failed to save entry" }, { status: 500 });
  }
}

// This handles fetching past entries when the page loads
export async function GET(req) {
  try {
    // Grab the userId from the URL query (e.g., /api/journal?userId=123)
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    // Tell Prisma to find all entries for this user, sorted newest first
    const entries = await prisma.journalEntry.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(entries, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch journal:", error);
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
  }
}