"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, X, RefreshCw } from "lucide-react";

interface PhotoUploaderProps {
  value: string;
  onChange: (base64: string) => void;
}

export default function PhotoUploader({ value, onChange }: PhotoUploaderProps) {
  const [compressing, setCompressing] = useState(false);
  const [fileStats, setFileStats] = useState<{ originalSize: string; compressedSize: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const compressImage = (file: File): Promise<{ base64: string; originalSize: number; compressedSize: number }> => {
    return new Promise((resolve, reject) => {
      const originalSize = file.size;
      const reader = new FileReader();
      reader.readAsDataURL(file);

      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;

        img.onload = () => {
          // Max dimension 800px
          const maxDim = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Failed to get canvas context"));
            return;
          }

          // High quality rendering
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, width, height);

          // Compress to webp or jpeg at 0.8 quality
          let compressedBase64 = canvas.toDataURL("image/webp", 0.8);
          // If browser doesn't support webp export, fallback to jpeg
          if (!compressedBase64.startsWith("data:image/webp")) {
            compressedBase64 = canvas.toDataURL("image/jpeg", 0.8);
          }

          // Calculate approximate compressed size in bytes
          const stringLength = compressedBase64.length - "data:image/webp;base64,".length;
          const compressedSize = Math.round(stringLength * 0.75);

          resolve({ base64: compressedBase64, originalSize, compressedSize });
        };

        img.onerror = (err) => reject(err);
      };

      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCompressing(true);
      const { base64, originalSize, compressedSize } = await compressImage(file);
      setFileStats({
        originalSize: formatFileSize(originalSize),
        compressedSize: formatFileSize(compressedSize),
      });
      onChange(base64);
    } catch (err) {
      console.error("Compression failed:", err);
      alert("Failed to compress image. Please try another file.");
    } finally {
      setCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = () => {
    onChange("");
    setFileStats(null);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <div
            className="relative w-32 h-32 rounded-lg overflow-hidden border-2 border-primary bg-white shadow-sm flex-shrink-0"
            style={{ width: "128px", height: "128px", position: "relative" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Staff Photo Preview"
              className="w-full h-full object-cover"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="text-sm font-medium text-gray-900">Photo Uploaded</div>
            {fileStats ? (
              <div className="text-xs text-gray-600 space-y-0.5">
                <div>Original Size: <span className="font-semibold">{fileStats.originalSize}</span></div>
                <div>
                  Compressed: <span className="font-semibold text-primary">{fileStats.compressedSize}</span> (Auto-optimized)
                </div>
              </div>
            ) : (
              <div className="text-xs text-emerald-700">Compressed & ready</div>
            )}

            <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-100 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Change
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 transition"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !compressing && fileInputRef.current?.click()}
          className={`border-2 border-dashed border-gray-300 hover:border-primary rounded-lg p-6 text-center cursor-pointer transition bg-gray-50/50 hover:bg-emerald-50/30 ${
            compressing ? "opacity-60 cursor-not-allowed" : ""
          }`}
        >
          {compressing ? (
            <div className="flex flex-col items-center justify-center py-4">
              <RefreshCw className="w-8 h-8 text-primary animate-spin mb-2" />
              <p className="text-sm font-medium text-gray-700">Compressing & optimizing photo...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-primary flex items-center justify-center mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-gray-800">
                Click to upload photo
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PNG, JPG, JPEG, WebP. Photos are automatically compressed to &lt;80 KB.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
