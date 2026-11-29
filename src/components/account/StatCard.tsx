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
    <article className="stat-card">
      <div>
        <span>
          <Icon name={icon} />
        </span>
        <small>{label}</small>
      </div>
      <b>{value}</b>
      <p>{note}</p>
    </article>
  )
}

