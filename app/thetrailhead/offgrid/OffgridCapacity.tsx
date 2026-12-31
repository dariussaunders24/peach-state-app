"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { OFFGRID_RIG_LIMIT, type OffgridAvailability } from "../../lib/offgrid";

export function useOffgridAvailability() {
  const [availability, setAvailability] = useState<OffgridAvailability | null>(null);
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
      const value: OffgridAvailability = await response.json();
      if (value.limit !== OFFGRID_RIG_LIMIT ||
          ![value.confirmed, value.held, value.remaining].every(v => Number.isInteger(v) && v >= 0) ||
          value.confirmed + value.held + value.remaining !== value.limit) throw new Error("Invalid inventory");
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

export function OffgridCapacityReadout({ availability, unavailable }: {
  availability: OffgridAvailability | null;
  unavailable: boolean;
}) {
  const confirmedSoldOut = availability?.confirmed === OFFGRID_RIG_LIMIT;
  const noAvailable = availability?.remaining === 0;
  return (
    <div role="status" aria-live="polite" style={{
      border: "1px solid var(--th-earth)", borderRadius: 12,
      padding: "12px 16px", margin: "14px 0", background: "rgba(0,0,0,0.16)",
    }}>
      <strong style={{ color: "var(--th-cream)", display: "block", fontSize: 19 }}>
        {confirmedSoldOut ? "Sold out: 40 of 40 attendee rigs confirmed" :
          availability ? availability.remaining + " of " + availability.limit + " rig spots left" :
          "Limited to " + OFFGRID_RIG_LIMIT + " attendee rigs"}
      </strong>
      {availability && <progress aria-label="Attendee rig spots booked or held"
        max={availability.limit} value={availability.confirmed + availability.held}
        style={{ display: "block", width: "100%", margin: "8px 0", accentColor: "#db8244" }}/>}
      <p style={{ fontSize: 13, color: "var(--th-muted)", margin: 0 }}>
        {confirmedSoldOut ? "All attendee rig spots have been confirmed." :
          noAvailable ? "All spots are booked or temporarily held in checkout. Check back for openings." :
          unavailable ? "Live availability is temporarily unavailable. The 40-rig limit still applies." :
          availability ? "Updated regularly. Spots are temporarily held during checkout; successful payment confirms your registration." :
          "Checking live availability..."}
      </p>
    </div>
  );
}

export default function OffgridCapacityCounter({ checkoutEnabled = false, preview = false, showAction = false }: {
  checkoutEnabled?: boolean; preview?: boolean; showAction?: boolean;
}) {
  const { availability, unavailable } = useOffgridAvailability();
  const temporarilyFull = availability?.remaining === 0;
  return <>
    <OffgridCapacityReadout availability={availability} unavailable={unavailable}/>
    {showAction && (checkoutEnabled || preview) &&
      (temporarilyFull ? <p className="th-status">No new rig spots are available right now. If you already started payment, return to your original checkout.</p> :
        <div className="th-actions" style={{ marginTop: 16 }}>
          <Link href="/thetrailhead/offgrid/register" className="th-button">
            {checkoutEnabled ? "Register for Offgrid" : "Preview registration"}
          </Link>
        </div>)}
  </>;
}
