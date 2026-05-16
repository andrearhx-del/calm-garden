import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, earnedXP } = body;

    // 1. Add the new XP to the user's total in the database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { xp: { increment: earnedXP } }
    });

    // 2. Fetch all of this user's currently locked plants
    const lockedPlants = await prisma.plant.findMany({
      where: { userId: userId, locked: true }
    });

    const newlyUnlocked = [];

    // 3. The Leveling Logic! Check if they have enough XP to unlock anything
    for (const plant of lockedPlants) {
      let shouldUnlock = false;
      
      // Level 1: Monstera unlocks at 50 XP
      if (plant.name === 'Monstera' && updatedUser.xp >= 50) shouldUnlock = true;
      // Level 2: Bonsai unlocks at 150 XP
      if (plant.name === 'Bonsai Tree' && updatedUser.xp >= 150) shouldUnlock = true;
      // Level 3: Orchid unlocks at 300 XP
      if (plant.name === 'Orchid' && updatedUser.xp >= 300) shouldUnlock = true;

      // If they passed the threshold, update the database to unlock the plant!
      if (shouldUnlock) {
        await prisma.plant.update({
          where: { id: plant.id },
          data: { 
            locked: false, 
            status: 'Sprout', // It starts as a tiny sprout!
            progress: 10 
          }
        });
        newlyUnlocked.push(plant.name);
      }
    }

    // Return the results to the frontend so we can show an alert
    return NextResponse.json({
      totalXP: updatedUser.xp,
      unlocked: newlyUnlocked
    }, { status: 200 });

  } catch (error) {
    console.error("XP Error:", error);
    return NextResponse.json({ error: "Failed to process XP" }, { status: 500 });
  }
}