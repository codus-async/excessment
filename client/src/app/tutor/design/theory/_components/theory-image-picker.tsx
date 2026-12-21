"use client";

import { useState } from "react";
import { useToast } from "@/components/toast";
import { getErrorMessage } from "@/lib/api-client";
import { SpinnerIcon } from "@/components/spinner-icon";
import { uploadService } from "@/lib/uploads/upload-service";

type Props = {
  ariaLabel: string;
  imageUrl: string;
  imageName?: string;
  onImageChange: (imageUrl: string, imageName: string) => void;
};

export function TheoryImagePicker({
  ariaLabel,
  imageUrl,
  imageName = "",
  onImageChange,
}: Props) {
  const { error: showError } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const hasFile = Boolean(imageUrl || imageName);

  async function uploadFile(file: File) {
    setIsUploading(true);
    try {
      const uploaded = await uploadService.uploadImage(file);
      onImageChange(uploaded.url, file.name);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <label
      title="Attach image"
      aria-busy={isUploading}
      className={[
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center transition-colors duration-state-change ease-state-change",
        hasFile
          ? "gap-xxs rounded-md bg-navy-tint px-xs text-academic-navy"
          : "w-8 rounded-md text-slate-400 hover:bg-slate-canvas hover:text-academic-navy",
        isUploading ? "pointer-events-none opacity-70" : "",
      ].join(" ")}
    >
      <input
        type="file"
        accept="image/*"
        aria-label={ariaLabel}
        disabled={isUploading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void uploadFile(file);
          event.target.value = "";
        }}
        className="sr-only"
      />
      {isUploading ? (
        <SpinnerIcon />
      ) : (
        <svg
          aria-hidden="true"
          className="h-[18px] w-[18px] shrink-0"
          fill="none"
          viewBox="0 0 24 24"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
          <path
            d="m21 15-5-5L5 21"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      )}
      {hasFile || isUploading ? (
        <span className="max-w-[120px] truncate font-small text-small">
          {isUploading ? "Uploading…" : imageName || "Image"}
        </span>
      ) : null}
    </label>
  );
}
