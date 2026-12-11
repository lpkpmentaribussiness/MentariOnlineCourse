import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { HeaderAuthButton } from "@/components/header-auth-button";

export function SiteHeader({ inverse = false }: { inverse?: boolean }) {
  return (
    <header className={`site-header ${inverse ? "site-header-inverse" : ""}`}>
      <div className="site-header-inner">
        <BrandMark inverse={inverse} />
        <nav className="public-nav" aria-label="Navigasi utama">
          <Link href="/#kursus">Kursus</Link>
          <Link href="/#cara-belajar">Cara belajar</Link>
          <Link href="/cek-sertifikat"><BadgeCheck size={17} /> Cek sertifikat</Link>
        </nav>
        <HeaderAuthButton inverse={inverse} />
      </div>
    </header>
  );
}
