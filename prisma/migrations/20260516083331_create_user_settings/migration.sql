-- CreateTable
CREATE TABLE "UserSettings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "birthday" TEXT,
    "timeZone" TEXT NOT NULL DEFAULT 'GMT+0 Greenwich Mean Time',
    "reminderTime" TEXT NOT NULL DEFAULT 'Daily at 8:00 AM',
    "theme" TEXT NOT NULL DEFAULT 'Light Green',
    "dailyReminder" BOOLEAN NOT NULL DEFAULT true,
    "motivationalNotifs" BOOLEAN NOT NULL DEFAULT true,
    "weeklySummary" BOOLEAN NOT NULL DEFAULT false,
    "soundEffects" BOOLEAN NOT NULL DEFAULT false,
    "language" TEXT NOT NULL DEFAULT 'English',
    CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "UserSettings_userId_key" ON "UserSettings"("userId");
