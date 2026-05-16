import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Double check this path matches your structure
import { prisma } from "@/lib/prisma"; // Adjust this to point to where your global Prisma Client instance is defined
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    // 1. Authenticate the security layer request using active session cookies
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized access detected." }, { status: 401 });
    }

    // 2. Parse out the request body parameters safely
    const { userId, currentPassword, newPassword } = await req.json();

    // Safety check: ensure the session identity matches the requested userId target parameters
    if (session.user.id !== userId) {
      return NextResponse.json({ error: "Access denied. Identity mismatch." }, { status: 403 });
    }

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "All password fields are strictly required." }, { status: 400 });
    }

    // 3. Look up the specific user record parameters straight from the Prisma DB
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      return NextResponse.json({ error: "User account records could not be resolved." }, { status: 404 });
    }

    // 4. Verify the incoming currentPassword string against the stored bcrypt hash records
    const isPasswordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordMatch) {
      return NextResponse.json({ error: "The current password you provided is incorrect." }, { status: 400 });
    }

    // 5. Generate a secure salt ring and hash the new password string value securely
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // 6. Update your persistent Prisma user table record model values seamlessly
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    return NextResponse.json({ success: true, message: "Password updated successfully!" }, { status: 200 });

  } catch (error) {
    console.error("CRITICAL PASSWORD UPDATE EXCEPTION API LOOP:", error);
    return NextResponse.json(
      { error: "An internal database connection or encryption error occurred. Please try again." }, 
      { status: 500 }
    );
  }
}