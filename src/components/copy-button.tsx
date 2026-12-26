"use client";

import { Check, Copy, Printer } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";

export function CopyButton({
  value,
  label,
  copiedLabel,
  className = "btn btn-secondary btn-sm",
  iconOnly = false,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const text = label ?? t.common.actions.copy;
  const copiedText = copiedLabel ?? t.common.actions.copied;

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
    <button type="button" onClick={() => void copy()} className={className} aria-label={iconOnly ? text : undefined}>
      {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      {iconOnly ? null : copied ? copiedText : text}
    </button>
  );
}

export function PrintButton({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn-primary btn-sm print:hidden"
    >
      <Printer size={15} aria-hidden />
      {label ?? t.common.actions.printPoster}
    </button>
  );
}
