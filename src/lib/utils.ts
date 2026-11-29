export function calculateDays(start: Date, end: Date): number {
  const diffTime = Math.max(0, end.getTime() - start.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= 0 ? 1 : diffDays
}

export function rupiah(value: number): string {
  return `Rp${value.toLocaleString("id-ID")}`
}

