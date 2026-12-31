"use client";

import { useId, useState } from "react";
import { FileUp, Link2, ExternalLink } from "lucide-react";
import { apiRequest, isStoredDocumentUrl, openProtectedDocument, resolveDocumentUrl } from "@/lib/api";
import Loading from "./Loading";
import { useToast } from "./ToastProvider";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = {
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WebP",
};

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

function isImageUrl(value) {
  if (!value || typeof value !== "string") return false;
  if (isStoredDocumentUrl(value)) return /\.(png|jpe?g|webp)$/i.test(value);
  return /^https?:\/\/.+\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(value) || value.includes("i.ibb.co");
}

export default function DocumentUpload({
  value,
  onChange,
  label = "Document",
  hint = "Upload a PDF, PNG, JPG, or WebP document (max 5 MB), or paste a secure https document URL.",
  required = false,
}) {
  const toast = useToast();
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [opening, setOpening] = useState(false);

  async function handleFile(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!ACCEPTED[file.type]) {
      toast.error("Please choose a PDF, PNG, JPG, or WebP document.");
      input.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Document must be smaller than 5 MB.");
      input.value = "";
      return;
    }

    try {
      setUploading(true);
      const dataUrl = await readAsDataUrl(file);
      const result = await apiRequest("/api/uploads/document", {
        method: "POST",
        body: JSON.stringify({ document: dataUrl, filename: file.name }),
      });
      onChange(result.url);
      toast.success("Document uploaded securely.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleOpen() {
    if (!value) return;
    if (isStoredDocumentUrl(value)) {
      try {
        setOpening(true);
        await openProtectedDocument(value);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setOpening(false);
      }
      return;
    }
    window.open(value, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="form-group">
      <div className="label-row">
        <label htmlFor={inputId}>
          {label} {required ? <span style={{ color: "var(--danger)" }}>*</span> : null}
        </label>
        <button type="button" className="btn-link" onClick={() => setUrlMode((mode) => !mode)}>
          <Link2 size={14} /> {urlMode ? "Upload file instead" : "Use document URL"}
        </button>
      </div>

      {urlMode ? (
        <input
          id={inputId}
          type="url"
          placeholder="https://example.com/license-document.pdf"
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          required={required}
        />
      ) : (
        <div className="upload-box">
          <label htmlFor={inputId} className="upload-drop">
            <FileUp size={18} />
            <span>{uploading ? "Uploading..." : "Choose a document (PDF, PNG, JPG, WebP, max 5 MB)"}</span>
          </label>
          <input
            id={inputId}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={handleFile}
            disabled={uploading}
          />
        </div>
      )}

      <span className="hint">{hint}</span>
      {uploading && <Loading text="Uploading document..." />}
      {value && (
        <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
          <button type="button" className="btn-link" onClick={handleOpen} disabled={opening}>
            <ExternalLink size={14} /> {opening ? "Opening..." : "Open uploaded document"}
          </button>
          {isImageUrl(value) && !isStoredDocumentUrl(value) ? (
            <img src={resolveDocumentUrl(value)} alt="Uploaded document preview" className="upload-preview" style={{ maxHeight: 180, objectFit: "contain" }} />
          ) : null}
          {isStoredDocumentUrl(value) ? (
            <span className="hint">Stored securely. Access is restricted to authorized staff.</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
