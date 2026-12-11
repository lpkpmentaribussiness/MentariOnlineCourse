"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyAccountButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="button button-outline copy-account-btn" onClick={copy}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      <span>{copied ? "Tersalin" : "Salin rekening"}</span>
    </button>
  );
}
