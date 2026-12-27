"use client";

import { RefreshCw } from "lucide-react";

export function OfflineRetry({ label }: { label: string }) {
  return (
    <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
      <RefreshCw size={15} aria-hidden />
      {label}
    </button>
  );
}
