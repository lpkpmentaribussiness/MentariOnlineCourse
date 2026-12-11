"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  UsersRound,
} from "lucide-react";
import type { UserRole } from "@/lib/auth";

type NavItem = {
  href: string;
  label: string;
  icon: "overview" | "courses" | "certs" | "grading" | "manage-courses" | "participants";
  exact?: boolean;
};

const iconMap = {
  overview: LayoutDashboard,
  courses: BookOpen,
  certs: BadgeCheck,
  grading: ClipboardCheck,
  "manage-courses": GraduationCap,
  participants: UsersRound,
} as const;

export function DashboardNav({ role }: { role: UserRole }) {
  const pathname = usePathname();

  const items: NavItem[] =
    role === "participant"
      ? [
          { href: "/dashboard", label: "Ringkasan", icon: "overview", exact: true },
          { href: "/dashboard#kursus-saya", label: "Kursus saya", icon: "courses" },
          { href: "/dashboard#sertifikat", label: "Sertifikat", icon: "certs" },
        ]
      : role === "instructor"
        ? [
            { href: "/dashboard", label: "Ringkasan", icon: "overview", exact: true },
            { href: "/dashboard/penilaian", label: "Penilaian", icon: "grading" },
            { href: "/dashboard/admin/kursus", label: "Kursus & materi", icon: "manage-courses" },
          ]
        : [
            { href: "/dashboard", label: "Ringkasan", icon: "overview", exact: true },
            { href: "/dashboard/admin/peserta", label: "Peserta & akses", icon: "participants" },
            { href: "/dashboard/admin/kursus", label: "Kursus & materi", icon: "manage-courses" },
            { href: "/dashboard/penilaian", label: "Penilaian ujian", icon: "grading" },
            { href: "/dashboard/admin/sertifikat", label: "Sertifikat", icon: "certs" },
          ];

  return (
    <nav aria-label="Navigasi dashboard">
      {items.map(({ href, label, icon, exact }) => {
        const Icon = iconMap[icon];
        const basePath = href.split("#")[0];
        const isActive = exact
          ? pathname === basePath
          : !href.includes("#") && (pathname === basePath || pathname.startsWith(`${basePath}/`));

        return (
          <Link
            key={href}
            href={href}
            className={isActive ? "is-active" : undefined}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
