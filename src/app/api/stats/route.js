import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    // Fetch the last 7 days of journal entries
    const entries = await prisma.journalEntry.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'asc' },
      take: 10, // Get the 10 most recent
    });

    // Map mood labels to numbers for the graph
    const moodMap = { 'Very calm': 5, 'Okay': 4, 'A little stressed': 3, 'Stressed': 2, 'Very stressed': 1 };

    const chartData = entries.map(entry => ({
      date: new Date(entry.createdAt).toLocaleDateString('en-US', { weekday: 'short' }),
      mood: moodMap[entry.moodLabel] || 3,
      label: entry.moodLabel
    }));

    return NextResponse.json(chartData);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}