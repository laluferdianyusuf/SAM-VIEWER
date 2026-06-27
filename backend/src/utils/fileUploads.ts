import multer from "multer";

const storage = multer.memoryStorage();

const ALLOWED_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/avi",
  "video/x-msvideo",
  "video/quicktime",
]);

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error("Only video files are allowed (mp4, webm, avi)"));
  },
});

export default upload;
