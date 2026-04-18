"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { StatCard, SectionHeader, StatusBadge, ProgressBar, PageWrapper, LoadingSpinner } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import type { Site, Upload } from "@/lib/types";

function AlertIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  );
}

const DEMO_SITES: Site[] = [
  { id: "1", name: "Lagos Food Systems (LHP)", location: "Lagos, Nigeria", manager: "Adebayo O.", status: "active", progress_percent: 68, created_at: "" },
  { id: "2", name: "MLM Abijo", location: "Abijo, Lagos", manager: "Tunde K.", status: "active", progress_percent: 45, created_at: "" },
  { id: "3", name: "MLM Opebi", location: "Opebi, Lagos", manager: "Chidi N.", status: "delayed", progress_percent: 32, created_at: "" },
  { id: "4", name: "Igbodu Cattle Feedlot (ICF)", location: "Igbodu, Lagos", manager: "Emeka D.", status: "active", progress_percent: 55, created_at: "" },
];

export default function DashboardPage() {
  const [sites, setSites] = useState<Site[]>(DEMO_SITES);
  const [uploadsThisWeek, setUploadsThisWeek] = useState(24);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const staleCount = sites.filter((s) => s.status === "delayed").length;

  if (!mounted) return null;

  return (
    <PageWrapper>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 4 }}>
            {time.toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · {time.toLocaleTimeString("en-GB")}
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>
            Good {time.getHours() < 12 ? "morning" : time.getHours() < 17 ? "afternoon" : "evening"} 👋
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: 4 }}>Here's what's happening across your sites today.</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/chat" className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-5"/>
            </svg>
            Ask AI
          </Link>
          <Link href="/reports" className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            Weekly Report
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        <StatCard label="Total Sites" value={sites.length} accent="#388bfd" delay={0}
          sub="All monitored locations"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
        />
        <StatCard label="Uploads This Week" value={uploadsThisWeek} accent="#58e6d9" delay={0.08}
          sub="Images, reports & docs"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>}
        />
        <StatCard label="Active Alerts" value={staleCount} accent="#f0883e" delay={0.16}
          sub="Sites needing attention"
          icon={<AlertIcon />}
        />
        <StatCard label="Avg Progress" value={`${Math.round(sites.reduce((acc, s) => acc + s.progress_percent, 0) / sites.length)}%`} accent="#3fb950" delay={0.24}
          sub="Across all sites"
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
        />
      </div>

      {/* Sites Grid */}
      <SectionHeader
        title="Site Overview"
        description="Live status across all monitored locations"
        action={<Link href="/sites" className="btn-ghost" style={{ textDecoration: "none", fontSize: 13 }}>View all →</Link>}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16, marginBottom: 32 }}>
        {sites.map((site, i) => (
          <motion.div
            key={site.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="glass"
            style={{ padding: 22, cursor: "pointer", transition: "border-color 0.2s, box-shadow 0.2s" }}
            whileHover={{ scale: 1.01, boxShadow: "0 0 24px rgba(56,139,253,0.15)" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{site.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>📍 {site.location}</div>
              </div>
              <StatusBadge status={site.status} />
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Progress</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--accent-blue)" }}>{site.progress_percent}%</span>
              </div>
              <ProgressBar value={site.progress_percent} />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>👤 {site.manager}</div>
              <Link href={`/sites/${site.id}`} style={{ fontSize: 12, color: "var(--accent-blue)", textDecoration: "none", fontWeight: 600 }}>
                View details →
              </Link>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Ask */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-bright"
        style={{ padding: 28, display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}
      >
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
            <span className="gradient-text">Ask AI anything</span> about your sites
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Try: "Show latest images of LHP" · "Which sites had no updates this week?"
          </div>
        </div>
        <Link href="/chat" className="btn-primary" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Open AI Chat
        </Link>
      </motion.div>
    </PageWrapper>
  );
}
