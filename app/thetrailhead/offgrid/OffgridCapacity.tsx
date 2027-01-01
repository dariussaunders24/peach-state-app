"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { type OffgridPublicStatus } from "../../lib/offgrid";

export function useOffgridAvailability() {
  const [availability, setAvailability] = useState<OffgridPublicStatus | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const active = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    try {
      const response = await fetch("/api/offgrid/availability", {
        cache: "no-store", signal: controller.signal,
      });
      if (!response.ok) throw new Error("Unavailable");
      const { status: value } = await response.json();
      if (value !== "available" && value !== "temporarily_full" && value !== "sold_out") throw new Error("Invalid availability status");
      if (!controller.signal.aborted) { setAvailability(value); setUnavailable(false); }
    } catch {
      if (!controller.signal.aborted) { setAvailability(null); setUnavailable(true); }
    }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15_000);
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active.current?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);
  return { availability, unavailable, refresh };
}

export function OffgridRegistrationStatus({ availability }: {
  availability: OffgridPublicStatus | null;
}) {
  if (availability === "sold_out") return <p role="status" className="th-status">Registration is full.</p>;
  if (availability === "temporarily_full") return <p role="status" className="th-status">New registrations are temporarily unavailable. Please check back later. If you already started checkout, return to your original checkout.</p>;
  return null;
}

export default function OffgridRegistrationAction({ checkoutEnabled = false, preview = false }: {
  checkoutEnabled?: boolean; preview?: boolean;
}) {
  const { availability } = useOffgridAvailability();
  if (!checkoutEnabled && !preview) return null;
  return <>
    <OffgridRegistrationStatus availability={availability}/>
    {availability !== "sold_out" && availability !== "temporarily_full" &&
      <div className="th-actions" style={{ marginTop: 16 }}>
        <Link href="/thetrailhead/offgrid/register" className="th-button">
          {checkoutEnabled ? "Register for Offgrid" : "Preview registration"}
        </Link>
      </div>}
  </>;
}
