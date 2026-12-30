"use client";

import { useId, useState } from "react";
import { ImagePlus, Link2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import Loading from "./Loading";
import { useToast } from "./ToastProvider";

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

export default function ImageUpload({ value, onChange, label = "Profile image" }) {
  const toast = useToast();
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);

  async function handleFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please choose a PNG, JPEG, WebP or GIF image.");
      input.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be smaller than 3 MB.");
      input.value = "";
      return;
    }

    try {
      setUploading(true);
      const dataUrl = await readAsDataUrl(file);
      const result = await apiRequest("/api/uploads/image", {
        method: "POST",
        body: JSON.stringify({ image: dataUrl }),
      });
      onChange(result.url);
      toast.success("Image uploaded successfully.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="form-group">
      <div className="label-row">
        <label htmlFor={inputId}>{label}</label>
        <button type="button" className="btn-link" onClick={() => setUrlMode((mode) => !mode)}>
          <Link2 size={14} /> {urlMode ? "Upload file instead" : "Use image URL"}
        </button>
      </div>

      {urlMode ? (
        <input
          id={inputId}
          type="url"
          placeholder="https://example.com/photo.jpg"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <div className="upload-box">
          <label htmlFor={inputId} className="upload-drop">
            <ImagePlus size={18} />
            <span>{uploading ? "Uploading..." : "Choose an image (PNG, JPG, WebP, GIF, max 3 MB)"}</span>
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFile}
            disabled={uploading}
          />
        </div>
      )}

      <span className="hint">File uploads use the server-side ImgBB integration (IMGBB_API_KEY required).</span>
      {uploading && <Loading text="Uploading image..." />}
      {value && <img src={value} alt="Selected preview" className="upload-preview" />}
    </div>
  );
}
