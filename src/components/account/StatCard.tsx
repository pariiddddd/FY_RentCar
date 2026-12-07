import { Icon, IconName } from "@/components/ui/Icon"

export function StatCard({
  icon,
  label,
  value,
  note,
}: {
  icon: IconName
  label: string
  value: string
  note: string
}) {
  return (
    <article className="bg-white p-5 rounded-md border border-slate-200/80">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
          {label}
        </span>
        <span className="w-8 h-8 rounded-md bg-[#f5f7fa] border border-slate-200/80 text-[#142b4a] flex items-center justify-center">
          <Icon name={icon} size={15} />
        </span>
      </div>
      <b className="block text-2xl font-bold text-[#142b4a] mt-3">{value}</b>
      <p className="text-[11px] text-slate-400 mt-1">{note}</p>
    </article>
  )
}
