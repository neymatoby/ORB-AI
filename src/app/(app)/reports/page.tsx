"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageWrapper, SectionHeader, LoadingSpinner } from "@/components/ui";

const SITES = [
  { id: "all", name: "All Sites" },
  { id: "1", name: "Lagos Food Systems (LHP)" },
  { id: "2", name: "MLM Abijo" },
  { id: "3", name: "MLM Opebi" },
  { id: "4", name: "Igbodu Cattle Feedlot (ICF)" },
];

interface Report {
  id: string;
  title: string;
  site: string;
  type: "weekly" | "monthly";
  date: string;
  content: string;
}

const DEMO_REPORTS: Report[] = [
  {
    id: "1",
    title: "Weekly Report — All Sites",
    site: "All Sites",
    type: "weekly",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    content: `## Weekly Operational Report — All Sites

### LHP
- High drone activity — 42 images
- Earthworks progressing well
- On track

### MLM Abijo
- Moderate 18 images
- Foundation 30% done
- Steady progress

### MLM Opebi
- ⚠️ Low — 3 images, 9 days stale
- Contractor schedule pending
- Needs attention

### ICF
- 21 drone images
- Pens 55% complete
- On track

**Summary:** Opebi requires urgent review.`,
  },
  {
    id: "2",
    title: "Weekly Report — LHP",
    site: "Lagos Food Systems (LHP)",
    type: "weekly",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    content: `## Weekly Report — Lagos Food Systems (LHP)

Strong activity week. Earthworks and structural work continuing at pace. No major issues.`,
  },
];

function ReportCard({ report, onView }: { report: Report; onView: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass" style={{ padding: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{report.title}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {new Date(report.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {report.site}
          </div>
        </div>
        <span className={`badge ${report.type === "weekly" ? "badge-info" : "badge-active"}`}>
          {report.type === "weekly" ? "Weekly" : "Monthly"}
        </span>
      </div>
      <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16, lineHeight: 1.5 }}>
        {report.content.split("\n").find((l) => l && !l.startsWith("#"))?.slice(0, 120)}...
      </div>
      <button onClick={onView} className="btn-ghost" style={{ fontSize: 12, padding: "7px 14px" }}>
        View Full Report →
      </button>
    </motion.div>
  );
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>(DEMO_REPORTS);
  const [selectedSite, setSelectedSite] = useState("all");
  const [generating, setGenerating] = useState(false);
  const [viewingReport, setViewingReport] = useState<Report | null>(null);

  const filtered = selectedSite === "all" ? reports : reports.filter((r) => r.site === SITES.find((s) => s.id === selectedSite)?.name);

  const generateReport = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2200));

    const siteName = SITES.find((s) => s.id === selectedSite)?.name || "All Sites";
    const newReport: Report = {
      id: Date.now().toString(),
      title: `Weekly Report — ${siteName}`,
      site: siteName,
      type: "weekly",
      date: new Date().toISOString(),
      content: `## Weekly Operational Report — ${siteName}
*Generated ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}*

AI-generated report based on latest uploads and site data. Connect Anthropic API for full intelligence.

### Status
All monitored parameters are within expected range. Continue weekly drone capture schedule.`,
    };
    setReports((prev) => [newReport, ...prev]);
    setViewingReport(newReport);
    setGenerating(false);
  };

  return (
    <PageWrapper>
      <SectionHeader
        title="Reports"
        description="AI-generated weekly and monthly operational summaries"
        action={
          <button className="btn-primary" onClick={generateReport} disabled={generating} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {generating ? <><LoadingSpinner size={16} /> Generating...</> : <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-5"/></svg>
              Generate Weekly Report
            </>}
          </button>
        }
      />

      {/* Filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {SITES.map((s) => (
          <button key={s.id} onClick={() => setSelectedSite(s.id)} className="btn-ghost"
            style={{ fontSize: 12, padding: "6px 14px", background: selectedSite === s.id ? "rgba(56,139,253,0.12)" : "", borderColor: selectedSite === s.id ? "rgba(56,139,253,0.4)" : "", color: selectedSite === s.id ? "var(--accent-blue)" : "" }}>
            {s.name}
          </button>
        ))}
      </div>

      {/* Report cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filtered.map((r) => <ReportCard key={r.id} report={r} onView={() => setViewingReport(r)} />)}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            No reports yet. Click "Generate Weekly Report" to create one.
          </div>
        )}
      </div>

      {/* Report Modal */}
      <AnimatePresence>
        {viewingReport && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
            onClick={() => setViewingReport(null)}
          >
            <motion.div initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="glass-bright"
              style={{ width: "100%", maxWidth: 700, maxHeight: "80vh", padding: 32, overflow: "hidden", display: "flex", flexDirection: "column" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{viewingReport.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(viewingReport.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
                </div>
                <button onClick={() => setViewingReport(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
              <div style={{ overflowY: "auto", flex: 1 }}>
                <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, lineHeight: 1.7, color: "var(--text-primary)" }}>{viewingReport.content}</pre>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
