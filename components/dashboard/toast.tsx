"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { AlertOctagon, CheckCircle, X } from "lucide-react";

export type Toast = {
  id: string;
  message: string;
  type: "success" | "danger" | "info";
};

export function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: Toast[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const styles = {
    success: "bg-emerald-900/90 border-emerald-700 text-emerald-200",
    danger: "bg-red-900/90 border-red-700 text-red-200",
    info: "bg-zinc-900/90 border-zinc-700 text-zinc-200",
  };

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl pointer-events-auto animate-in slide-in-from-right-4",
        styles[toast.type]
      )}
    >
      {toast.type === "danger" ? (
        <AlertOctagon className="w-4 h-4 shrink-0" />
      ) : (
        <CheckCircle className="w-4 h-4 shrink-0" />
      )}
      <span className="text-sm">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="ml-2 opacity-60 hover:opacity-100">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
