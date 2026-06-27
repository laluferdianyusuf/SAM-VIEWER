import { Storage } from "@google-cloud/storage";
import path from "path";

const keyFilename =
  process.env.GCS_KEY_FILE ||
  path.join(__dirname, "..", "..", "config", "gcs-key.json");

const storage = new Storage({
  keyFilename,
  projectId: process.env.GCS_PROJECT_ID || "expo-push-notification-1c962",
});

const bucketName = process.env.GCS_BUCKET_NAME || "raspi_videos";
const bucket = storage.bucket(bucketName);

export async function uploadToGCS(
  localFilePath: string,
  destinationPath: string
): Promise<string> {
  await bucket.upload(localFilePath, {
    destination: destinationPath,
    metadata: { cacheControl: "public, max-age=31536000" },
  });
  const file = bucket.file(destinationPath);
  const [url] = await file.getSignedUrl({
    action: "read",
    expires: "03-01-2100",
  });
  return url;
}
