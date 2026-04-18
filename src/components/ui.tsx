"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent?: string;
  sub?: string;
  delay?: number;
}

export function StatCard({ label, value, icon, accent = "#388bfd", sub, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass"
      style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 500 }}>{label}</span>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: `${accent}18`, display: "flex", alignItems: "center", justifyContent: "center", color: accent }}>
          {icon}
        </div>
      </div>
      <div>
        <div style={{ fontSize: 32, fontWeight: 800, color: "var(--text-primary)", lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>{sub}</div>}
      </div>
    </motion.div>
  );
}

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)" }}>{title}</h1>
        {description && <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 4 }}>{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "32px 36px", maxWidth: "100%" }}>
      {children}
    </div>
  );
}

interface BadgeProps {
  status: "active" | "delayed" | "completed" | "on-hold";
}

const statusConfig: Record<string, { label: string; cls: string }> = {
  active: { label: "Active", cls: "badge-active" },
  delayed: { label: "Delayed", cls: "badge-warning" },
  completed: { label: "Completed", cls: "badge-info" },
  "on-hold": { label: "On Hold", cls: "badge-danger" },
};

export function StatusBadge({ status }: BadgeProps) {
  const cfg = statusConfig[status] || { label: status, cls: "badge-info" };
  return <span className={cn("badge", cfg.cls)}><span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }} />{cfg.label}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-track" style={{ width: "100%" }}>
      <div className="progress-fill" style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function LoadingSpinner({ size = 20 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size, border: `2px solid rgba(255,255,255,0.1)`, borderTopColor: "var(--accent-blue)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
