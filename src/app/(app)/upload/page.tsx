"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageWrapper, SectionHeader, LoadingSpinner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

const SITES = [
  { id: "1", name: "Lagos Food Systems (LHP)" },
  { id: "2", name: "MLM Abijo" },
  { id: "3", name: "MLM Opebi" },
  { id: "4", name: "Igbodu Cattle Feedlot (ICF)" },
];

const CATEGORIES = ["drone", "photo", "report", "cctv"];

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  preview?: string;
}

export default function UploadPage() {
  const [selectedSite, setSelectedSite] = useState(SITES[0].id);
  const [category, setCategory] = useState("drone");
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const processFiles = (fileList: FileList) => {
    const newFiles: UploadedFile[] = Array.from(fileList).map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type,
      preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : undefined,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
    setSuccess(false);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  }, []);

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    // Simulate upload delay (real: upload to Supabase Storage)
    await new Promise((r) => setTimeout(r, 1800));
    setUploading(false);
    setSuccess(true);
    setFiles([]);
    setNotes("");
  };

  const removeFile = (i: number) => setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const formatBytes = (b: number) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / (1024 * 1024)).toFixed(1)} MB`;

  return (
    <PageWrapper>
      <SectionHeader title="Upload Center" description="Add drone imagery, site photos, PDFs, and reports" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
        {/* Left: Main form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Site + Category selectors */}
          <div className="glass" style={{ padding: 24 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 18, color: "var(--text-secondary)" }}>Upload Details</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>Site *</label>
                <select
                  className="input-field"
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  style={{ appearance: "none", cursor: "pointer" }}
                >
                  {SITES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>Source Type *</label>
                <select
                  className="input-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ appearance: "none", cursor: "pointer", textTransform: "capitalize" }}
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--text-muted)", marginBottom: 6 }}>Notes (optional)</label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Add context about this upload..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ resize: "vertical", fontFamily: "inherit" }}
              />
            </div>
          </div>

          {/* Drop zone */}
          <div
            className="glass"
            onDrop={onDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            style={{
              padding: 40,
              textAlign: "center",
              border: `2px dashed ${isDragging ? "var(--accent-blue)" : "var(--border)"}`,
              borderRadius: 12,
              background: isDragging ? "rgba(56,139,253,0.05)" : "var(--bg-card)",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              multiple
              accept="image/*,.pdf,.mp4"
              style={{ display: "none" }}
              onChange={(e) => e.target.files && processFiles(e.target.files)}
            />
            <motion.div animate={{ y: isDragging ? -6 : 0 }} transition={{ duration: 0.15 }}>
              <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(56,139,253,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "1px solid rgba(56,139,253,0.2)" }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Drop files here or click to browse</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Supports: JPG, PNG, PDF, MP4 · Max 50MB each</div>
            </motion.div>
          </div>

          {/* File list */}
          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="glass" style={{ padding: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 14 }}>{files.length} file{files.length !== 1 ? "s" : ""} selected</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {files.map((f, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "rgba(56,139,253,0.05)", borderRadius: 8, border: "1px solid var(--border)" }}>
                      {f.preview
                        ? <img src={f.preview} alt={f.name} style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 6 }} />
                        : <div style={{ width: 44, height: 44, borderRadius: 6, background: "rgba(56,139,253,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                          </div>
                      }
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatBytes(f.size)}</div>
                      </div>
                      <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Upload button */}
          <button
            className="btn-primary"
            onClick={handleUpload}
            disabled={uploading || files.length === 0}
            style={{ padding: "14px 24px", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, opacity: files.length === 0 ? 0.5 : 1 }}
          >
            {uploading ? <><LoadingSpinner size={18} /> Uploading...</> : <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Upload {files.length > 0 ? `${files.length} file${files.length !== 1 ? "s" : ""}` : "Files"}
            </>}
          </button>

          <AnimatePresence>
            {success && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ background: "rgba(63,185,80,0.1)", border: "1px solid rgba(63,185,80,0.3)", borderRadius: 8, padding: "12px 18px", color: "var(--accent-green)", fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Upload complete! Files saved successfully.
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Tips */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="glass" style={{ padding: 22 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 16, color: "var(--text-secondary)" }}>Upload Tips</div>
            {[
              { icon: "🛸", text: "Drone JPGs/PNGs are processed automatically by AI for summaries" },
              { icon: "📋", text: "PDFs get indexed for chat search and report generation" },
              { icon: "🏷️", text: "Always tag the correct site for accurate filtering" },
              { icon: "📅", text: "Capture timestamp is recorded for weekly report tracking" },
            ].map((tip, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: 14 }}>
                <span style={{ fontSize: 18 }}>{tip.icon}</span>
                <span style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{tip.text}</span>
              </div>
            ))}
          </div>

          <div className="glass" style={{ padding: 22 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 14, color: "var(--text-secondary)" }}>Supported Formats</div>
            {[["Images", "JPG, PNG, WEBP, HEIC"], ["Documents", "PDF"], ["Video", "MP4, MOV"]].map(([type, exts]) => (
              <div key={type} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{type}</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono, monospace)" }}>{exts}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
