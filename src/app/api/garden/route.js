import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma'; // Using your verified working path!

// The starter seeds for every new user
const DEFAULT_PLANTS = [
  { name: 'Peace Lily', type: 'Flowering', emoji: '🌱', status: 'Fully Grown', locked: false, progress: 100 },
  { name: 'Succulent', type: 'Desert', emoji: '🪴', status: 'Growing', locked: false, progress: 65 },
  { name: 'Lavender', type: 'Herb', emoji: '🌿', status: 'Sprout', locked: false, progress: 20 },
  { name: 'Monstera', type: 'Tropical', emoji: '🍃', status: 'Locked', locked: true, progress: 0 },
  { name: 'Bonsai Tree', type: 'Tree', emoji: '🌳', status: 'Locked', locked: true, progress: 0 },
  { name: 'Orchid', type: 'Flowering', emoji: '🌸', status: 'Locked', locked: true, progress: 0 },
];

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    // 1. Look for this user's plants in the database
    let dbPlants = await prisma.plant.findMany({
      where: { userId: userId },
      orderBy: { id: 'asc' } 
    });

    // 2. If their garden is completely empty, plant the seeds!
    if (dbPlants.length === 0) {
      await prisma.plant.createMany({
        data: DEFAULT_PLANTS.map(plant => ({
          ...plant,
          userId: userId 
        }))
      });
      
      // Re-fetch the newly created plants
      dbPlants = await prisma.plant.findMany({
        where: { userId: userId },
        orderBy: { id: 'asc' }
      });
    }

    // 3. Re-verify current status keywords dynamically based on real database values
    const computedPlants = dbPlants.map(plant => {
      let currentStatus = plant.status;
      
      if (plant.locked) {
        currentStatus = 'Locked';
      } else if (plant.progress >= 90) {
        currentStatus = 'Fully Grown';
      } else if (plant.progress >= 30) {
        currentStatus = 'Growing';
      } else {
        currentStatus = 'Sprout';
      }

      return {
        ...plant,
        status: currentStatus
      };
    });

    // 4. AGGREGATION METRICS LOGIC (For Top Right Banner Cards)
    const userEntries = await prisma.journalEntry.findMany({
      where: { userId: userId },
      select: { createdAt: true, moodLabel: true }
    });

    // Count distinct dates written inside database
    const uniqueDays = new Set(
      userEntries.map(entry => new Date(entry.createdAt).toDateString())
    );

    // Filter down matching peaceful mood milestones
    const greatDaysCount = userEntries.filter(
      entry => entry.moodLabel === 'Very calm' || entry.moodLabel === 'Peaceful' || entry.moodLabel === 'Great'
    ).length;

    // 5. Return both datasets as a single response payload object
    return NextResponse.json({
      plants: computedPlants,
      stats: {
        totalDays: uniqueDays.size || 0,
        checkIns: userEntries.length || 0,
        greatDays: greatDaysCount || 0
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Garden fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch garden data" }, { status: 500 });
  }
}