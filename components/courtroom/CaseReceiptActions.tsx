"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function CaseReceiptActions({ caseId }: { caseId: string }) {
  const [notice, setNotice] = useState<string | undefined>();
  const receiptPath = `/case/${caseId}`;
  const receiptUrl = useMemo(() => {
    if (typeof window === "undefined") return receiptPath;
    return new URL(receiptPath, window.location.origin).toString();
  }, [receiptPath]);

  async function copyReceipt() {
    try {
      await navigator.clipboard.writeText(receiptUrl);
      setNotice("Receipt link copied");
    } catch {
      setNotice("Receipt link ready in browser URL");
    }
  }

  async function shareReceipt() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Wallet Court Case Receipt",
          text: "The onchain court has spoken.",
          url: receiptUrl,
        });
        setNotice("Share sheet opened");
        return;
      } catch {
        setNotice("Share cancelled");
        return;
      }
    }
    await copyReceipt();
  }

  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="court-panel flex min-h-10 items-center justify-center gap-2 rounded-[6px] px-3 py-2 text-sm font-black transition hover:bg-white/[0.055]"
          onClick={copyReceipt}
        >
          <Copy className="h-4 w-4" />
          Copy Link
        </button>
        <button
          type="button"
          className="flex min-h-10 items-center justify-center gap-2 rounded-[6px] bg-[var(--amber)] px-3 py-2 text-sm font-black text-[#1b1206] transition hover:brightness-110"
          onClick={shareReceipt}
        >
          <Share2 className="h-4 w-4" />
          Share
        </button>
      </div>
      <p className="min-h-5 text-center text-xs text-[#9daab5]" role="status">
        {notice ? (
          <span className="inline-flex items-center gap-1 text-[var(--green)]">
            <Check className="h-3.5 w-3.5" />
            {notice}
          </span>
        ) : (
          "Shareable receipt, no fake transaction hash."
        )}
      </p>
    </div>
  );
}
