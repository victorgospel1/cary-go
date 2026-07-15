"use client";

import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/components/AuthProvider";
import { Id } from "@/convex/_generated/dataModel";

export default function PhotoSection() {
  const { user } = useAuth();
  const photos = useQuery(
    api.photos.listAll,
    user ? { userId: user.userId as any } : "skip"
  );
  const addPhoto = useMutation(api.photos.add);
  const removePhoto = useMutation(api.photos.remove);

  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [viewPhoto, setViewPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      setUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      setUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function handleAdd() {
    setError("");
    if (!url.trim()) {
      setError("Provide an image URL or upload a file.");
      return;
    }
    if (!user) return;

    setUploading(true);
    try {
      await addPhoto({
        userId: user.userId as any,
        url: url.trim(),
        label: label.trim() || undefined,
      });
      setUrl("");
      setLabel("");
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      setError("Couldn't save photo. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: Id<"photos">) {
    if (!user) return;
    try {
      await removePhoto({ id, userId: user.userId as any });
    } catch {
      // silent
    }
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl gradient-cyan flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 001.5-1.5V5.25a1.5 1.5 0 00-1.5-1.5H3.75a1.5 1.5 0 00-1.5 1.5v14.25a1.5 1.5 0 001.5 1.5z" />
            </svg>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-surface-900">Receipts & Photos</h3>
            <p className="text-xs text-surface-400">Upload receipts or paste image URLs</p>
          </div>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-surface-200 rounded-2xl p-8 text-center cursor-pointer hover:border-brand-400 hover:bg-brand-50/30 transition-all duration-200"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          {preview ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={preview}
                alt="Preview"
                className="w-24 h-24 object-cover rounded-xl border border-surface-200"
              />
              <p className="text-sm text-emerald-600 font-medium">Image ready to upload</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-surface-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <p className="text-sm text-surface-500 font-medium">
                Drop an image here or click to browse
              </p>
              <p className="text-xs text-surface-400">PNG, JPG up to 5MB</p>
            </div>
          )}
        </div>

        {/* URL Input */}
        <div className="mt-4 flex gap-3">
          <input
            type="url"
            placeholder="Or paste an image URL..."
            value={preview ? "" : url}
            onChange={(e) => { setUrl(e.target.value); setPreview(null); }}
            disabled={!!preview}
            className="input-field flex-1"
          />
          <input
            type="text"
            placeholder="Label (optional)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="input-field w-36"
          />
          <button
            onClick={handleAdd}
            disabled={uploading || (!url && !preview)}
            className="btn-primary w-auto px-6"
          >
            {uploading ? "..." : "Add"}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-rose-600 text-sm bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 mt-3 animate-slide-down">
            {error}
          </div>
        )}
      </div>

      {/* Photo Grid */}
      {photos && photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {photos.map((photo) => (
            <div
              key={photo._id}
              className="glass-card overflow-hidden group cursor-pointer"
              onClick={() => setViewPhoto(photo.url)}
            >
              <div className="aspect-square relative overflow-hidden bg-surface-100">
                <img
                  src={photo.url}
                  alt={photo.label || "Receipt"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(photo._id); }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-rose-500"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {photo.label && (
                <div className="px-3 py-2">
                  <p className="text-xs text-surface-500 font-medium truncate">{photo.label}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {viewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setViewPhoto(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] animate-scale-in">
            <img
              src={viewPhoto}
              alt="Full size"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
            <button
              onClick={() => setViewPhoto(null)}
              className="absolute -top-3 -right-3 w-10 h-10 rounded-2xl bg-white shadow-glass flex items-center justify-center text-surface-500 hover:text-surface-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
