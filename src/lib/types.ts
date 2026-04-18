export type UserRole = "admin" | "management" | "viewer";

export interface SiteUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Site {
  id: string;
  name: string;
  location: string;
  manager: string;
  status: "active" | "delayed" | "completed" | "on-hold";
  progress_percent: number;
  created_at: string;
}

export interface Upload {
  id: string;
  site_id: string;
  image_url: string;
  file_type: "image" | "pdf" | "video";
  source_type: "drone" | "photo" | "report" | "cctv";
  captured_at: string;
  uploaded_at: string;
  uploaded_by: string;
  notes: string | null;
  sites?: Site;
}

export interface Chat {
  id: string;
  user_id: string;
  prompt: string;
  response: string;
  created_at: string;
}

export interface Report {
  id: string;
  site_id: string | null;
  report_type: "weekly" | "monthly" | "incident";
  content: string;
  created_at: string;
  sites?: Site;
}

export interface DashboardStats {
  totalSites: number;
  uploadsThisWeek: number;
  activeAlerts: number;
  sitesWithNoUpdates: string[];
}
