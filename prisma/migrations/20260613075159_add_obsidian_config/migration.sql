-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "obsidianKey" TEXT;

-- CreateTable
CREATE TABLE "ObsidianConfig" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "vaultPath" TEXT NOT NULL,
    "dailyNoteFolder" TEXT NOT NULL DEFAULT '',
    "dateFormat" TEXT NOT NULL DEFAULT 'yyyy-MM-dd',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ObsidianConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ObsidianConfig_workspaceId_idx" ON "ObsidianConfig"("workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "ObsidianConfig_userId_workspaceId_key" ON "ObsidianConfig"("userId", "workspaceId");

-- AddForeignKey
ALTER TABLE "ObsidianConfig" ADD CONSTRAINT "ObsidianConfig_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObsidianConfig" ADD CONSTRAINT "ObsidianConfig_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
