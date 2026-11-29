import { Icon } from "@/components/ui/Icon"

export function EmptyState({
  title,
  text,
}: {
  title: string
  text: string
}) {
  return (
    <div className="empty compact-empty">
      <span>
        <Icon name="calendar" size={28} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

