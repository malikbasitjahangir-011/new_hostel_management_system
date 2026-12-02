import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

export const uploadsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "uploads");

mkdirSync(uploadsDirectory, { recursive: true });

export async function removeRoomImage(imagePath) {
  const uploadsPrefix = "/uploads/";
  const filename = typeof imagePath === "string" && imagePath.startsWith(uploadsPrefix)
    ? imagePath.slice(uploadsPrefix.length)
    : "";

  if (!filename || basename(filename) !== filename) {
    return;
  }

  try {
    await unlink(join(uploadsDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

const extensionsByMimeType = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"]
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (_req, file, callback) => {
      callback(null, `${randomUUID()}${extensionsByMimeType.get(file.mimetype)}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!extensionsByMimeType.has(file.mimetype)) {
      callback(new Error("Only JPEG, PNG, WebP, and GIF images are allowed"));
      return;
    }

    callback(null, true);
  }
});

export function uploadRoomImage(req, res, next) {
  upload.single("image")(req, res, (error) => {
    if (error) {
      const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: error.message });
    }

    next();
  });
}
