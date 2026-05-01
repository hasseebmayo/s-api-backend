-- CreateTable
CREATE TABLE "config" (
    "id" SERIAL NOT NULL,
    "primaryStoreDomain" TEXT NOT NULL,
    "excludedVendors" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "matchingKeys" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "config_pkey" PRIMARY KEY ("id")
);
