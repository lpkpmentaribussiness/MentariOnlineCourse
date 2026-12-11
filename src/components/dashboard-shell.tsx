import Link from "next/link";
import { LogOut, Settings2 } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { DashboardNav } from "@/components/dashboard-nav";
import type { UserRole } from "@/lib/auth";

const roleLabels: Record<UserRole, string> = { admin: "Admin", instructor: "Pengajar", participant: "Peserta" };

export function DashboardShell({ children, profile }: { children: React.ReactNode; profile: { full_name: string; email: string; role: UserRole } }) {
  return (
    <div className="dashboard-frame">
      <aside className="dashboard-sidebar">
        <BrandMark inverse />
        <DashboardNav role={profile.role} />
        <div className="sidebar-bottom">
          <div className="profile-chip">
            <span>{profile.full_name.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{profile.full_name}</strong>
              <small>{roleLabels[profile.role]}</small>
            </div>
          </div>
          <form action="/auth/signout" method="post">
            <button title="Keluar" aria-label="Keluar"><LogOut size={18} /></button>
          </form>
        </div>
      </aside>
      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <span>{roleLabels[profile.role]}</span>
            <strong>{profile.email}</strong>
          </div>
          <Link href="/" className="icon-link" title="Lihat website">
            <Settings2 size={18} />
            <span>Website</span>
          </Link>
        </header>
        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}
