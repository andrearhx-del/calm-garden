import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma'; // Verify this match path

// 1. SAFE EDIT HANDLER
export async function PUT(req, { params }) {
  try {
    // Await params to ensure Next.js reads it correctly
    const { id } = await params; 
    const body = await req.json();
    const { text, moodEmoji, moodLabel, tags } = body;

    if (!id) {
      return NextResponse.json({ error: "Entry ID required" }, { status: 400 });
    }

    // Auto-generate a safe title from the string text slice
    const cleanTitle = text.split('.')[0].substring(0, 40) || 'Updated Reflection';

    const updatedEntry = await prisma.journalEntry.update({
      where: { id: id },
      data: {
        title: cleanTitle,
        text: text,
        moodEmoji: moodEmoji,
        moodLabel: moodLabel,
        tags: tags ? tags.toLowerCase().trim() : ''
      }
    });

    return NextResponse.json(updatedEntry, { status: 200 });
  } catch (error) {
    console.error("CRITICAL EDIT ROUTE ERROR:", error);
    return NextResponse.json({ error: "Failed to edit database record" }, { status: 500 });
  }
}

// 2. SAFE DELETE HANDLER
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Entry ID required" }, { status: 400 });
    }

    await prisma.journalEntry.delete({
      where: { id: id }
    });

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("CRITICAL DELETE ROUTE ERROR:", error);
    return NextResponse.json({ error: "Failed to delete database record" }, { status: 500 });
  }
}