"use client";

import { useState } from "react";
import { FileText, X, ArrowRight, RotateCcw } from "lucide-react";

type Props = {
  open: boolean;
  onContinue: () => void;
  onStartNew: () => void;
  loading?: boolean;
};

export default function ContinueDraftDialog({
  open,
  onContinue,
  onStartNew,
  loading = false,
}: Props) {
  const [confirmNew, setConfirmNew] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-[#102B4D]/55 p-4 backdrop-blur-[3px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="continue-draft-title"
        aria-describedby="continue-draft-description"
        className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="mb-5 flex justify-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-[#FBF4E6]">
            <FileText className="size-8 text-[#B58A2A]" />
          </div>
        </div>

        <h2
          id="continue-draft-title"
          className="text-center text-xl font-bold tracking-tight text-[#102B4D]"
        >
          {confirmNew
            ? "Start a new listing?"
            : "Continue your draft listing?"}
        </h2>

        <p
          id="continue-draft-description"
          className="mx-auto mt-3 max-w-sm text-center text-sm leading-6 text-slate-500"
        >
          {confirmNew
            ? "Your unfinished draft may be discarded. This action cannot be undone."
            : "You have an unfinished property listing. Continue where you left off, or start a new listing."}
        </p>

        {confirmNew ? (
          <div className="mt-7 flex gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => setConfirmNew(false)}
              className="flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#102B4D] hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onStartNew}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-3 text-sm font-semibold text-white hover:bg-[#1C4169] disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Start New
            </button>
          </div>
        ) : (
          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={onContinue}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1C4169] disabled:opacity-50"
            >
              Continue Draft
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => setConfirmNew(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <X size={16} />
              Start New Listing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
