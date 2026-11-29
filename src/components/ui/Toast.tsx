"use client"

import { useEffect } from "react"
import { Icon } from "./Icon"

export function Toast({
  text,
  onClose,
  duration = 4000,
}: {
  text: string
  onClose: () => void
  duration?: number
}) {
  useEffect(() => {
    if (!text) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [text, onClose, duration])

  if (!text) return null

  return (
    <div className="toast" role="alert">
      <span className="icon">
        <Icon name="check" size={16} />
      </span>
      <span>{text}</span>
      <button onClick={onClose} aria-label="Tutup notifikasi">
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}

