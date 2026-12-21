import { apiRequest } from "@/lib/api-client";

export type UploadedImage = {
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
};

export const uploadService = {
  async uploadImage(file: File) {
    const payload = await apiRequest<{ image: UploadedImage }>(
      "/uploads/images",
      {
        method: "POST",
        rawBody: file,
        contentType: file.type || "application/octet-stream",
      },
    );
    return payload.image;
  },
};
