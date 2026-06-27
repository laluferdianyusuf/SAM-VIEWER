-- Speed calibration per device + raw speed audit on data records
ALTER TABLE "devices" ADD COLUMN IF NOT EXISTS "speed_cal_factor" DOUBLE PRECISION DEFAULT 1;
ALTER TABLE "devices" ADD COLUMN IF NOT EXISTS "speed_cal_offset" DOUBLE PRECISION DEFAULT 0;
ALTER TABLE "devices" ADD COLUMN IF NOT EXISTS "speed_cal_updated_at" TIMESTAMP(3);

ALTER TABLE "data" ADD COLUMN IF NOT EXISTS "speed_raw" DOUBLE PRECISION;

UPDATE "data" SET "speed_raw" = "speed" WHERE "speed_raw" IS NULL AND "speed" IS NOT NULL;
