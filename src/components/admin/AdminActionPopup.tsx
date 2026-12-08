"use client"

import { Icon } from "@/components/ui/Icon"

export interface FeedbackState {
  title: string
  message: string
  variant: "success" | "error"
}

export function AdminConfirmModal({
  open,
  title,
  description,
  details,
  confirmLabel = "Ya, Lanjutkan",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  description: string
  details?: { label: string; value: string }[]
  confirmLabel?: string
  variant?: "primary" | "success" | "danger"
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null

  const btnClass =
    variant === "success"
      ? "bg-[#15925e] hover:bg-[#12794e] text-white"
      : variant === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : "bg-[#2563eb] hover:bg-[#1d4ed8] text-white"

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onMouseDown={() => !loading && onCancel()}
    >
      <div
        className="animate-modal-pop bg-white rounded-md border border-slate-200 shadow-xl max-w-md w-full overflow-hidden"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#142b4a]">
            {title}
          </h2>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">{description}</p>

          {details && details.length > 0 && (
            <div className="p-3.5 rounded-md bg-[#f5f7fa] border border-slate-200/80 space-y-2">
              {details.map((d) => (
                <div key={d.label} className="flex justify-between gap-2">
                  <span className="text-slate-500">{d.label}</span>
                  <b className="text-[#142b4a] text-right">{d.value}</b>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-[#f8fafc] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-colors disabled:opacity-50 ${btnClass}`}
          >
            {loading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export function AdminFeedbackModal({
  feedback,
  onClose,
}: {
  feedback: FeedbackState | null
  onClose: () => void
}) {
  if (!feedback) return null

  const isSuccess = feedback.variant === "success"

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onMouseDown={onClose}
    >
      <div
        className="animate-modal-pop bg-white rounded-md border border-slate-200 shadow-xl max-w-sm w-full p-6 text-center space-y-4"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div
          className={`animate-icon-pop w-12 h-12 rounded-full flex items-center justify-center mx-auto border ${
            isSuccess
              ? "bg-emerald-50 text-[#15925e] border-emerald-200"
              : "bg-rose-50 text-rose-600 border-rose-200"
          }`}
        >
          <Icon name={isSuccess ? "check" : "x"} size={24} />
        </div>

        <div>
          <h3 className="font-serif text-xl font-semibold text-[#142b4a]">
            {feedback.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {feedback.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-md bg-[#142b4a] hover:bg-[#0e213b] text-white text-xs font-medium transition-colors"
        >
          Tutup
        </button>
      </div>
    </div>
  )
}
