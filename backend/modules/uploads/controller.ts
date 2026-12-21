import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/async-handler";
import { storeImage } from "./service";

function getBaseUrl(req: Request): string {
  const configured = process.env.PUBLIC_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return `${req.protocol}://${req.get("host")}`;
}

export const uploadImage = asyncHandler(async (req: Request, res: Response) => {
  const body: unknown = req.body;
  const buffer = Buffer.isBuffer(body) ? body : undefined;
  const image = await storeImage(buffer, getBaseUrl(req));
  res.status(201).json({ image });
});
