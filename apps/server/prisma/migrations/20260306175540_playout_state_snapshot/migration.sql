-- CreateTable
CREATE TABLE "PlayoutState" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "currentItem" TEXT NOT NULL,
    "nextItem" TEXT NOT NULL,
    "isLive" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" DATETIME NOT NULL
);
