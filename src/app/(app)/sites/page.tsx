"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeader, StatusBadge, ProgressBar, PageWrapper } from "@/components/ui";
import Link from "next/link";
import type { Site } from "@/lib/types";

const SITES: Site[] = [
  { id: "1", name: "Lagos Food Systems (LHP)", location: "Lagos, Ajegunle-Ikorodu Road", manager: "Adebayo Olu", status: "active", progress_percent: 68, created_at: "2025-01-10" },
  { id: "2", name: "MLM Abijo", location: "Abijo GRA, Lekki-Epe Expressway", manager: "Tunde Kamara", status: "active", progress_percent: 45, created_at: "2025-02-14" },
  { id: "3", name: "MLM Opebi", location: "Opebi, Ikeja", manager: "Chidi Nwachukwu", status: "delayed", progress_percent: 32, created_at: "2025-02-20" },
  { id: "4", name: "Igbodu Cattle Feedlot (ICF)", location: "Igbodu, Epe, Lagos", manager: "Emeka Dike", status: "active", progress_percent: 55, created_at: "2025-03-01" },
];

export default function SitesPage() {
  const [search, setSearch] = useState("");

  const filtered = SITES.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrapper>
      <SectionHeader
        title="Sites"
        description="Monitor and manage all operational locations"
        action={
          <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Site
          </button>
        }
      />

      {/* Search */}
      <div style={{ marginBottom: 24, position: "relative", maxWidth: 360 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          className="input-field"
          placeholder="Search sites..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: 38 }}
        />
      </div>

      {/* Sites Table / Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map((site, i) => (
          <motion.div
            key={site.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass"
            style={{ padding: "20px 24px", display: "grid", gridTemplateColumns: "1fr auto auto auto auto", alignItems: "center", gap: 20 }}
          >
            {/* Info */}
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{site.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>📍 {site.location}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>👤 {site.manager}</div>
            </div>

            {/* Status */}
            <StatusBadge status={site.status} />

            {/* Progress */}
            <div style={{ width: 120 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Progress</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--accent-blue)" }}>{site.progress_percent}%</span>
              </div>
              <ProgressBar value={site.progress_percent} />
            </div>

            {/* Added */}
            <div style={{ fontSize: 12, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
              Added {new Date(site.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </div>

            {/* Actions */}
            <Link href={`/sites/${site.id}`} className="btn-ghost" style={{ fontSize: 12, textDecoration: "none", whiteSpace: "nowrap", padding: "7px 14px" }}>
              View →
            </Link>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          No sites match your search.
        </div>
      )}
    </PageWrapper>
  );
}
