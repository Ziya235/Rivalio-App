-- League roster tracking: a roster snapshot per team per league, pending
-- approval for players added after the team joined, and an append-only history.

-- CreateEnum
CREATE TYPE "LeagueRosterStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "LeagueRosterOrigin" AS ENUM ('INITIAL', 'ADDED');

-- CreateEnum
CREATE TYPE "LeagueRosterChangeType" AS ENUM ('INITIAL_REGISTRATION', 'PLAYER_ADDED', 'PLAYER_REMOVED', 'PLAYER_APPROVED', 'PLAYER_REJECTED');

-- CreateTable
CREATE TABLE "LeagueRosterEntry" (
    "id" SERIAL NOT NULL,
    "leagueId" INTEGER NOT NULL,
    "teamId" INTEGER NOT NULL,
    "playerId" INTEGER,
    "userId" INTEGER,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "position" TEXT,
    "shirtNumber" INTEGER,
    "photo" TEXT,
    "origin" "LeagueRosterOrigin" NOT NULL,
    "status" "LeagueRosterStatus" NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "addedById" INTEGER,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" INTEGER,
    "removedAt" TIMESTAMP(3),
    "removedById" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LeagueRosterEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LeagueRosterChange" (
    "id" SERIAL NOT NULL,
    "leagueId" INTEGER NOT NULL,
    "teamId" INTEGER NOT NULL,
    "entryId" INTEGER,
    "type" "LeagueRosterChangeType" NOT NULL,
    "playerName" TEXT,
    "actorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LeagueRosterChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LeagueRosterEntry_leagueId_status_idx" ON "LeagueRosterEntry"("leagueId", "status");

-- CreateIndex
CREATE INDEX "LeagueRosterEntry_playerId_idx" ON "LeagueRosterEntry"("playerId");

-- CreateIndex
CREATE UNIQUE INDEX "LeagueRosterEntry_leagueId_teamId_playerId_key" ON "LeagueRosterEntry"("leagueId", "teamId", "playerId");

-- CreateIndex
CREATE INDEX "LeagueRosterChange_leagueId_teamId_createdAt_idx" ON "LeagueRosterChange"("leagueId", "teamId", "createdAt");

-- CreateIndex
CREATE INDEX "LeagueRosterChange_entryId_idx" ON "LeagueRosterChange"("entryId");

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "League"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterEntry" ADD CONSTRAINT "LeagueRosterEntry_removedById_fkey" FOREIGN KEY ("removedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterChange" ADD CONSTRAINT "LeagueRosterChange_leagueId_fkey" FOREIGN KEY ("leagueId") REFERENCES "League"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterChange" ADD CONSTRAINT "LeagueRosterChange_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterChange" ADD CONSTRAINT "LeagueRosterChange_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "LeagueRosterEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LeagueRosterChange" ADD CONSTRAINT "LeagueRosterChange_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Backfill: teams already in a league keep their whole current roster as the
-- approved initial roster, so existing leagues and matches keep working.
INSERT INTO "LeagueRosterEntry" (
    "leagueId", "teamId", "playerId", "userId", "firstName", "lastName",
    "position", "shirtNumber", "photo", "origin", "status", "addedAt", "updatedAt"
)
SELECT lt."leagueId", lt."teamId", p."id", p."userId", p."firstName", p."lastName",
       p."position", p."shirtNumber", p."photo", 'INITIAL', 'APPROVED', lt."joinedAt", CURRENT_TIMESTAMP
FROM "LeagueTeam" lt
JOIN "Player" p ON p."teamId" = lt."teamId";

INSERT INTO "LeagueRosterChange" ("leagueId", "teamId", "entryId", "type", "playerName", "createdAt")
SELECT e."leagueId", e."teamId", e."id", 'INITIAL_REGISTRATION',
       TRIM(e."firstName" || ' ' || e."lastName"), e."addedAt"
FROM "LeagueRosterEntry" e;
