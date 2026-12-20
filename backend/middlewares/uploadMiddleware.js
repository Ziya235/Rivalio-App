import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { isImageContent } from "../utils/imageContent.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
      ? ext
      : ".jpg";
    cb(null, `img-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    cb(new Error("Only image files are allowed"));
    return;
  }
  cb(null, true);
};

const receiveImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single("image");

const HEADER_BYTES = 16;

async function readHeader(filePath) {
  const file = await fs.promises.open(filePath, "r");
  try {
    const { buffer, bytesRead } = await file.read(
      Buffer.alloc(HEADER_BYTES),
      0,
      HEADER_BYTES,
      0,
    );
    return buffer.subarray(0, bytesRead);
  } finally {
    await file.close();
  }
}

/**
 * The client controls the MIME type, so the saved file's own bytes decide
 * whether it is an image. Anything else is deleted again.
 */
export const uploadUserImage = (req, res, next) => {
  receiveImage(req, res, async (err) => {
    if (err || !req.file) return next(err);

    let failure = null;
    try {
      if (!isImageContent(await readHeader(req.file.path))) {
        failure = new Error("Fayl şəkil deyil (JPG, PNG, WEBP və ya GIF seçin)");
      }
    } catch (readError) {
      failure = readError;
    }
    if (!failure) return next();

    await fs.promises.unlink(req.file.path).catch(() => {});
    return next(failure);
  });
};

export const uploadImage = uploadUserImage;
