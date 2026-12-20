"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";

export function CopyButton({
  value,
  label = "Copier",
  copiedLabel = "Copié !",
  className = "btn btn-secondary btn-sm",
  iconOnly = false,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <button type="button" onClick={() => void copy()} className={className} aria-label={iconOnly ? label : undefined}>
      {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      {iconOnly ? null : copied ? copiedLabel : label}
    </button>
  );
}

export function PrintButton({ label = "Imprimer l'affiche" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-primary btn-sm print:hidden"
    >
      <Printer size={15} aria-hidden />
      {label}
    </button>
  );
}
