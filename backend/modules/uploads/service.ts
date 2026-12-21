import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { HttpError } from "../../utils/http-error";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const imageTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
} as const;

type SupportedImageMime = keyof typeof imageTypes;

export const uploadsDirectory = path.resolve(process.cwd(), "uploads");

function detectImageMime(buffer: Buffer): SupportedImageMime | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString("ascii") === "GIF87a" ||
      buffer.subarray(0, 6).toString("ascii") === "GIF89a")
  ) {
    return "image/gif";
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export interface StoredImage {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
}

export async function storeImage(
  buffer: Buffer | undefined,
  baseUrl: string,
): Promise<StoredImage> {
  if (!buffer || buffer.length === 0) {
    throw HttpError.badRequest("Choose an image file to upload");
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    throw HttpError.badRequest("Image must be 5 MB or smaller");
  }

  const mimeType = detectImageMime(buffer);

  if (!mimeType) {
    throw HttpError.badRequest(
      "Unsupported image format. Use JPEG, PNG, GIF, or WebP.",
    );
  }

  const fileName = `${randomUUID()}${imageTypes[mimeType]}`;

  await mkdir(uploadsDirectory, { recursive: true });
  await writeFile(path.join(uploadsDirectory, fileName), buffer);

  return {
    url: `${baseUrl}/uploads/${fileName}`,
    fileName,
    mimeType,
    size: buffer.length,
  };
}
