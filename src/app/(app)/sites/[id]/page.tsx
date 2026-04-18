"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { StatusBadge, ProgressBar, PageWrapper, LoadingSpinner } from "@/components/ui";
import Link from "next/link";
import type { Site } from "@/lib/types";

const SITES: Record<string, Site & { activity: string[]; images: string[] }> = {
  "1": {
    id: "1", name: "Lagos Food Systems (LHP)", location: "Lagos, Ajegunle-Ikorodu Road",
    manager: "Adebayo Olu", status: "active", progress_percent: 68, created_at: "2025-01-10",
    activity: [
      "Drone survey completed — 42 images captured",
      "Earthworks Phase 2 progressing well",
      "Structural steel delivery confirmed",
      "Engineer's report submitted",
    ],
    images: [],
  },
  "2": {
    id: "2", name: "MLM Abijo", location: "Abijo GRA, Lekki-Epe Expressway",
    manager: "Tunde Kamara", status: "active", progress_percent: 45, created_at: "2025-02-14",
    activity: ["Site cleared and levelled", "Foundation work 30% complete", "Perimeter fencing installed"],
    images: [],
  },
  "3": {
    id: "3", name: "MLM Opebi", location: "Opebi, Ikeja",
    manager: "Chidi Nwachukwu", status: "delayed", progress_percent: 32, created_at: "2025-02-20",
    activity: ["⚠️ No drone updates in 9 days", "Awaiting contractor schedule", "Permit renewal pending"],
    images: [],
  },
  "4": {
    id: "4", name: "Igbodu Cattle Feedlot (ICF)", location: "Igbodu, Epe, Lagos",
    manager: "Emeka Dike", status: "active", progress_percent: 55, created_at: "2025-03-01",
    activity: ["Pen structures 55% complete", "Water system installed", "Ground movement visible in latest drone run"],
    images: [],
  },
};

export default function SiteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const site = SITES[id];

  if (!site) {
    return (
      <PageWrapper>
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏗️</div>
          <h2 style={{ color: "var(--text-secondary)" }}>Site not found</h2>
          <Link href="/sites" style={{ color: "var(--accent-blue)", marginTop: 16, display: "inline-block" }}>← Back to Sites</Link>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24, fontSize: 13, color: "var(--text-muted)" }}>
        <Link href="/sites" style={{ color: "var(--accent-blue)", textDecoration: "none" }}>Sites</Link>
        <span>›</span>
        <span>{site.name}</span>
      </div>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>{site.name}</h1>
            <StatusBadge status={site.status} />
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>📍 {site.location} · 👤 {site.manager}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href={`/upload?site=${site.id}`} className="btn-primary" style={{ textDecoration: "none", fontSize: 13 }}>+ Upload</Link>
          <Link href={`/chat?q=Give report of ${site.name}`} className="btn-ghost" style={{ textDecoration: "none", fontSize: 13 }}>Ask AI →</Link>
        </div>
      </div>

      {/* Details grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginBottom: 28 }}>
        {/* Progress card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass" style={{ padding: 22 }}>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 14, fontWeight: 600 }}>Construction Progress</div>
          <div style={{ fontSize: 48, fontWeight: 800, marginBottom: 12 }} className="gradient-text">{site.progress_percent}%</div>
          <ProgressBar value={site.progress_percent} />
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 10 }}>Target completion: Q4 2025</div>
        </motion.div>

        {/* Activity feed */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="glass" style={{ padding: 22, gridColumn: "span 2" }}>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16, fontWeight: 600 }}>Recent Activity</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {site.activity.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent-blue)", marginTop: 5, flexShrink: 0 }} />
                <div style={{ fontSize: 14, color: "var(--text-primary)" }}>{item}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Image Gallery placeholder */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }} className="glass" style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>Latest Drone Images</div>
          <Link href="/upload" className="btn-ghost" style={{ textDecoration: "none", fontSize: 12, padding: "6px 12px" }}>Upload new</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ aspectRatio: "4/3", borderRadius: 8, background: "rgba(56,139,253,0.06)", border: "1px dashed var(--border)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
              </svg>
              <span style={{ fontSize: 10, color: "var(--text-muted)" }}>No image</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, textAlign: "center" }}>
          <Link href={`/upload?site=${site.id}`} className="btn-primary" style={{ textDecoration: "none", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Upload Drone Images
          </Link>
        </div>
      </motion.div>
    </PageWrapper>
  );
}
