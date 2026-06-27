-- CreateTable
CREATE TABLE "users" (
    "userId" TEXT NOT NULL,
    "username" TEXT,
    "password" TEXT,
    "credential" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "devices" (
    "deviceId" TEXT NOT NULL,
    "samId" TEXT,
    "deviceIP" TEXT,
    "deviceRootFolder" TEXT,
    "cameraIP" TEXT,
    "cameraRootFolder" TEXT,
    "cameraType" TEXT,
    "location" TEXT,
    "utc" BOOLEAN,
    "timezone" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("deviceId")
);

CREATE TABLE "data" (
    "id" SERIAL NOT NULL,
    "speed" DOUBLE PRECISION,
    "video" TEXT,
    "localVideo" TEXT,
    "deviceId" TEXT,
    "samId" TEXT,
    "category" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "data_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "schedules" (
    "id" SERIAL NOT NULL,
    "samIds" TEXT NOT NULL,
    "startTime" TIME(6) NOT NULL,
    "type" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "schedules_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "emails" (
    "id" SERIAL NOT NULL,
    "emailName" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "emails_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "logs" (
    "id" SERIAL NOT NULL,
    "activity" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "locations" (
    "id" SERIAL NOT NULL,
    "location" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "locations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_devices" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_devices_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "data" ADD CONSTRAINT "data_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("deviceId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_devices" ADD CONSTRAINT "user_devices_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "user_devices" ADD CONSTRAINT "user_devices_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("deviceId") ON DELETE CASCADE ON UPDATE CASCADE;
