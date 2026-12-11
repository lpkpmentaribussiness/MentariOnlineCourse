"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function HeaderAuthButton({ inverse = false }: { inverse?: boolean }) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) setSignedIn(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Link
      className={inverse ? "button button-light" : "button button-dark"}
      href={signedIn ? "/dashboard" : "/login"}
    >
      {signedIn ? (
        <>Dashboard <ArrowRight size={17} /></>
      ) : (
        <><LogIn size={17} /> Masuk</>
      )}
    </Link>
  );
}
