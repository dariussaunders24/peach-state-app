"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "../lib/supabase";

const publicPaths = new Set([
  "/login",
  "/register",
  "/signup",
  "/banned",
  "/thetrailhead",
  "/thetrailhead/event",
  "/thetrailhead/featured-rigs",
  "/thetrailhead/vendors",
  "/thetrailhead/gallery",
  "/thetrailhead/faq",
  "/thetrailhead/little-explorers",
  "/thetrailhead/cancel",
  "/thetrailhead/offgrid",
  "/thetrailhead/offgrid/register",
  "/thetrailhead/offgrid/confirmation",
  "/thetrailhead/offgrid/rules",
  "/thetrailhead/offgrid/waiver",
]);

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const [approvedPath, setApprovedPath] = useState<string | null>(null);

  useEffect(() => {
    if (!pathname || publicPaths.has(pathname)) {
      setApprovedPath(null);
      return;
    }
    let cancelled = false;
    setApprovedPath(null);
    async function checkAccess() {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!data.user) {
        window.location.href = "/login";
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("name, vehicle, is_banned")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) console.error("Profile check error:", error.message);
      if (profile?.is_banned) {
        window.location.href = "/banned";
        return;
      }

      const profileIncomplete = !profile || !profile.name?.trim() || !profile.vehicle?.trim();
      if (profileIncomplete && pathname !== "/profiles/setup") {
        window.location.href = `/profiles/setup?redirect=${encodeURIComponent(pathname)}`;
        return;
      }
      if (!profileIncomplete && pathname === "/profiles/setup") {
        window.location.href = "/";
        return;
      }

      setApprovedPath(pathname);
    }
    void checkAccess();
    return () => { cancelled = true; };
  }, [pathname]);

  // Allow only these exact public routes; a public page never grants access to a member/admin route.
  if (!publicPaths.has(pathname) && approvedPath !== pathname) return <p>Checking access...</p>;
  return <>{children}</>;
}