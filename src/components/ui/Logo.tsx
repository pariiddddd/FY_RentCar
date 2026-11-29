import Link from "next/link"
import { Icon } from "./Icon"

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`logo ${light ? "logo-light" : ""}`}
      aria-label="Beranda FY Rent Car"
    >
      <span>
        <Icon name="car" />
      </span>
      <strong>FY</strong> Rent Car
    </Link>
  )
}

