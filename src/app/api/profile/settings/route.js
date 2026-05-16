import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    let settings = await prisma.userSettings.findUnique({
      where: { userId }
    });

    if (!settings) {
      settings = await prisma.userSettings.create({
        data: { userId }
      });
    }

    return NextResponse.json(settings, { status: 200 });
  } catch (error) {
    console.error("Settings GET Error:", error);
    return NextResponse.json({ error: "Failed to load preferences" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, name, email, ...preferencesData } = body;

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    // 1. DYNAMIC UPDATE: If name or email strings are explicitly edited, push changes directly to User model
    if (name || email) {
      const userUpdateFields = {};
      if (name) userUpdateFields.name = name;
      if (email) userUpdateFields.email = email;

      await prisma.user.update({
        where: { id: userId },
        data: userUpdateFields
      });
    }

    // 2. PREFERENCES UPDATE: Save or create remaining parameters (birthday, toggles) inside separate table
    const updatedSettings = await prisma.userSettings.upsert({
      where: { userId },
      update: preferencesData,
      create: { userId, ...preferencesData }
    });

    return NextResponse.json(updatedSettings, { status: 200 });
  } catch (error) {
    console.error("Settings POST Error:", error);
    return NextResponse.json({ error: "Failed to update profile settings" }, { status: 500 });
  }
}