import { Suspense, type ReactNode } from "react";

export const dynamic = "force-dynamic";

export default function CancelLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<p className="th-status">Loading cancellation form...</p>}>
      {children}
    </Suspense>
  );
}
