import { Icon } from "@/components/ui/Icon"

export function EmptyState({
  title,
  text,
}: {
  title: string
  text: string
}) {
  return (
    <div className="py-12 px-6 text-center">
      <div className="w-12 h-12 rounded-full bg-[#f5f7fa] border border-slate-200/80 text-[#142b4a] flex items-center justify-center mx-auto mb-3">
        <Icon name="calendar" size={22} />
      </div>
      <h3 className="font-serif text-lg font-semibold text-[#142b4a]">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">{text}</p>
    </div>
  )
}
